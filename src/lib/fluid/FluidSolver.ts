import {
  ADVECTION_SHADER,
  BASE_VERTEX_SHADER,
  CLEAR_SHADER,
  DISPLAY_SHADER,
  DIVERGENCE_SHADER,
  GRADIENT_SUBTRACT_SHADER,
  PRESSURE_SHADER,
  SPLAT_SHADER,
} from './shaders';

interface FBO {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  attach: (id: number) => number;
}

interface DoubleFBO {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: FBO;
  write: FBO;
  swap: () => void;
}

interface ProgramHandle {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
}

export interface FluidConfig {
  simScale: number;
  dyeScale: number;
  pressureIterations: number;
  velocityDissipation: number;
  dyeDissipation: number;
  splatRadius: number;
}

export class FluidSolver {
  private gl: WebGLRenderingContext | WebGL2RenderingContext;
  private isWebGL2: boolean;
  private texType: number;
  private internalFormat: number;
  private format: number;
  private filtering: number;
  private config: FluidConfig;

  private vertexBuffer: WebGLBuffer | null = null;
  private programs: ProgramHandle[] = [];

  private splatProgram!: ProgramHandle;
  private advectionProgram!: ProgramHandle;
  private divergenceProgram!: ProgramHandle;
  private clearProgram!: ProgramHandle;
  private pressureProgram!: ProgramHandle;
  private gradientSubtractProgram!: ProgramHandle;
  private displayProgram!: ProgramHandle;

  private velocity!: DoubleFBO;
  private dye!: DoubleFBO;
  private divergence!: FBO;
  private pressure!: DoubleFBO;

  constructor(canvas: HTMLCanvasElement, config: FluidConfig) {
    this.config = config;

    const params: WebGLContextAttributes = {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: false,
      preserveDrawingBuffer: false,
    };

    const gl2 = canvas.getContext('webgl2', params);
    const gl = gl2 || canvas.getContext('webgl', params);
    if (!gl) {
      throw new Error('WebGL unavailable for fluid simulation');
    }

    this.gl = gl;
    this.isWebGL2 = Boolean(gl2);

    if (this.isWebGL2 && gl2) {
      gl2.getExtension('EXT_color_buffer_float');
      gl2.getExtension('OES_texture_float_linear');
      this.texType = gl2.HALF_FLOAT;
      this.internalFormat = gl2.RGBA16F;
      this.format = gl2.RGBA;
      // HALF_FLOAT linear texture filtering is core in WebGL2
      this.filtering = gl.LINEAR;
    } else {
      const halfFloat = gl.getExtension('OES_texture_half_float');
      const linear = gl.getExtension('OES_texture_half_float_linear');
      this.texType = halfFloat ? halfFloat.HALF_FLOAT_OES : gl.UNSIGNED_BYTE;
      this.internalFormat = gl.RGBA;
      this.format = gl.RGBA;
      this.filtering = linear ? gl.LINEAR : gl.NEAREST;
    }

    this.initGeometry();
    this.initPrograms();
    this.initFramebuffers();
  }

  private compileShader(type: number, source: string): WebGLShader {
    const shader = this.gl.createShader(type);
    if (!shader) throw new Error('Failed to create shader');
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);
    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      const info = this.gl.getShaderInfoLog(shader);
      this.gl.deleteShader(shader);
      throw new Error(`Shader compile error: ${info}`);
    }
    return shader;
  }

  private createProgram(fragmentSource: string): ProgramHandle {
    const vs = this.compileShader(this.gl.VERTEX_SHADER, BASE_VERTEX_SHADER);
    const fs = this.compileShader(this.gl.FRAGMENT_SHADER, fragmentSource);
    const program = this.gl.createProgram();
    if (!program) throw new Error('Failed to create program');

    this.gl.attachShader(program, vs);
    this.gl.attachShader(program, fs);
    this.gl.bindAttribLocation(program, 0, 'aPosition');
    this.gl.linkProgram(program);

    this.gl.deleteShader(vs);
    this.gl.deleteShader(fs);

    if (!this.gl.getProgramParameter(program, this.gl.LINK_STATUS)) {
      const info = this.gl.getProgramInfoLog(program);
      this.gl.deleteProgram(program);
      throw new Error(`Program link error: ${info}`);
    }

    const uniforms: Record<string, WebGLUniformLocation | null> = {};
    const count = this.gl.getProgramParameter(program, this.gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < count; i += 1) {
      const info = this.gl.getActiveUniform(program, i);
      if (info) {
        uniforms[info.name] = this.gl.getUniformLocation(program, info.name);
      }
    }

    const handle = { program, uniforms };
    this.programs.push(handle);
    return handle;
  }

  private initGeometry(): void {
    const buffer = this.gl.createBuffer();
    if (!buffer) throw new Error('Failed to create vertex buffer');
    this.vertexBuffer = buffer;
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, buffer);
    this.gl.bufferData(
      this.gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
      this.gl.STATIC_DRAW
    );
    this.gl.vertexAttribPointer(0, 2, this.gl.FLOAT, false, 0, 0);
    this.gl.enableVertexAttribArray(0);
  }

  private initPrograms(): void {
    this.splatProgram = this.createProgram(SPLAT_SHADER);
    this.advectionProgram = this.createProgram(ADVECTION_SHADER);
    this.divergenceProgram = this.createProgram(DIVERGENCE_SHADER);
    this.clearProgram = this.createProgram(CLEAR_SHADER);
    this.pressureProgram = this.createProgram(PRESSURE_SHADER);
    this.gradientSubtractProgram = this.createProgram(GRADIENT_SUBTRACT_SHADER);
    this.displayProgram = this.createProgram(DISPLAY_SHADER);
  }

  private createFBO(width: number, height: number): FBO {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    const texture = gl.createTexture();
    const fbo = gl.createFramebuffer();
    if (!texture || !fbo) throw new Error('Failed to allocate FBO');

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, this.filtering);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, this.filtering);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      this.internalFormat,
      width,
      height,
      0,
      this.format,
      this.texType,
      null
    );

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT);

    return {
      texture,
      fbo,
      width,
      height,
      texelSizeX: 1 / width,
      texelSizeY: 1 / height,
      attach(id: number) {
        gl.activeTexture(gl.TEXTURE0 + id);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        return id;
      },
    };
  }

  private createDoubleFBO(width: number, height: number): DoubleFBO {
    let fbo1 = this.createFBO(width, height);
    let fbo2 = this.createFBO(width, height);
    return {
      width,
      height,
      texelSizeX: fbo1.texelSizeX,
      texelSizeY: fbo1.texelSizeY,
      get read() {
        return fbo1;
      },
      set read(v: FBO) {
        fbo1 = v;
      },
      get write() {
        return fbo2;
      },
      set write(v: FBO) {
        fbo2 = v;
      },
      swap() {
        const temp = fbo1;
        fbo1 = fbo2;
        fbo2 = temp;
      },
    };
  }

  private destroyFBO(fbo: FBO | undefined): void {
    if (!fbo) return;
    this.gl.deleteTexture(fbo.texture);
    this.gl.deleteFramebuffer(fbo.fbo);
  }

  private destroyDoubleFBO(doubleFbo: DoubleFBO | undefined): void {
    if (!doubleFbo) return;
    this.destroyFBO(doubleFbo.read);
    this.destroyFBO(doubleFbo.write);
  }

  public initFramebuffers(): void {
    this.destroyDoubleFBO(this.velocity);
    this.destroyDoubleFBO(this.dye);
    this.destroyFBO(this.divergence);
    this.destroyDoubleFBO(this.pressure);

    const w = Math.max(64, Math.floor(this.gl.drawingBufferWidth * this.config.simScale));
    const h = Math.max(64, Math.floor(this.gl.drawingBufferHeight * this.config.simScale));
    const dw = Math.max(96, Math.floor(this.gl.drawingBufferWidth * this.config.dyeScale));
    const dh = Math.max(96, Math.floor(this.gl.drawingBufferHeight * this.config.dyeScale));

    this.velocity = this.createDoubleFBO(w, h);
    this.dye = this.createDoubleFBO(dw, dh);
    this.divergence = this.createFBO(w, h);
    this.pressure = this.createDoubleFBO(w, h);
  }

  private blit(target: FBO | null): void {
    const gl = this.gl;
    if (target === null) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } else {
      gl.viewport(0, 0, target.width, target.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    }
    gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);
  }

  public splat(x: number, y: number, dx: number, dy: number, color: [number, number, number]): void {
    const gl = this.gl;
    const aspectRatio = gl.drawingBufferWidth / Math.max(1, gl.drawingBufferHeight);

    gl.useProgram(this.splatProgram.program);
    gl.uniform1i(this.splatProgram.uniforms.uTarget ?? null, this.velocity.read.attach(0));
    gl.uniform1f(this.splatProgram.uniforms.aspectRatio ?? null, aspectRatio);
    gl.uniform2f(this.splatProgram.uniforms.point ?? null, x, y);
    gl.uniform3f(this.splatProgram.uniforms.color ?? null, dx, dy, 0);
    gl.uniform1f(this.splatProgram.uniforms.radius ?? null, this.config.splatRadius);
    this.blit(this.velocity.write);
    this.velocity.swap();

    gl.uniform1i(this.splatProgram.uniforms.uTarget ?? null, this.dye.read.attach(0));
    gl.uniform3f(this.splatProgram.uniforms.color ?? null, color[0], color[1], color[2]);
    this.blit(this.dye.write);
    this.dye.swap();
  }

  public step(dt: number): void {
    const gl = this.gl;
    gl.disable(gl.BLEND);

    // 1. Divergence
    gl.useProgram(this.divergenceProgram.program);
    gl.uniform2f(
      this.divergenceProgram.uniforms.texelSize ?? null,
      this.velocity.texelSizeX,
      this.velocity.texelSizeY
    );
    gl.uniform1i(this.divergenceProgram.uniforms.uVelocity ?? null, this.velocity.read.attach(0));
    this.blit(this.divergence);

    // 2. Clear pressure
    gl.useProgram(this.clearProgram.program);
    gl.uniform1i(this.clearProgram.uniforms.uTexture ?? null, this.pressure.read.attach(0));
    gl.uniform1f(this.clearProgram.uniforms.value ?? null, 0.8);
    this.blit(this.pressure.write);
    this.pressure.swap();

    // 3. Pressure Jacobi iterations
    gl.useProgram(this.pressureProgram.program);
    gl.uniform2f(
      this.pressureProgram.uniforms.texelSize ?? null,
      this.velocity.texelSizeX,
      this.velocity.texelSizeY
    );
    gl.uniform1i(this.pressureProgram.uniforms.uDivergence ?? null, this.divergence.attach(0));
    for (let i = 0; i < this.config.pressureIterations; i += 1) {
      gl.uniform1i(this.pressureProgram.uniforms.uPressure ?? null, this.pressure.read.attach(1));
      this.blit(this.pressure.write);
      this.pressure.swap();
    }

    // 4. Gradient subtract
    gl.useProgram(this.gradientSubtractProgram.program);
    gl.uniform2f(
      this.gradientSubtractProgram.uniforms.texelSize ?? null,
      this.velocity.texelSizeX,
      this.velocity.texelSizeY
    );
    gl.uniform1i(this.gradientSubtractProgram.uniforms.uPressure ?? null, this.pressure.read.attach(0));
    gl.uniform1i(this.gradientSubtractProgram.uniforms.uVelocity ?? null, this.velocity.read.attach(1));
    this.blit(this.velocity.write);
    this.velocity.swap();

    // 5. Advect velocity
    gl.useProgram(this.advectionProgram.program);
    gl.uniform2f(
      this.advectionProgram.uniforms.texelSize ?? null,
      this.velocity.texelSizeX,
      this.velocity.texelSizeY
    );
    const velId = this.velocity.read.attach(0);
    gl.uniform1i(this.advectionProgram.uniforms.uVelocity ?? null, velId);
    gl.uniform1i(this.advectionProgram.uniforms.uSource ?? null, velId);
    gl.uniform1f(this.advectionProgram.uniforms.dt ?? null, dt);
    gl.uniform1f(this.advectionProgram.uniforms.dissipation ?? null, this.config.velocityDissipation);
    this.blit(this.velocity.write);
    this.velocity.swap();

    // 6. Advect dye
    gl.uniform2f(
      this.advectionProgram.uniforms.texelSize ?? null,
      this.dye.texelSizeX,
      this.dye.texelSizeY
    );
    gl.uniform1i(this.advectionProgram.uniforms.uVelocity ?? null, this.velocity.read.attach(0));
    gl.uniform1i(this.advectionProgram.uniforms.uSource ?? null, this.dye.read.attach(1));
    gl.uniform1f(this.advectionProgram.uniforms.dissipation ?? null, this.config.dyeDissipation);
    this.blit(this.dye.write);
    this.dye.swap();

    // 7. Render display pass
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.displayProgram.program);
    gl.uniform1i(this.displayProgram.uniforms.uTexture ?? null, this.dye.read.attach(0));
    this.blit(null);
  }

  public dispose(): void {
    this.destroyDoubleFBO(this.velocity);
    this.destroyDoubleFBO(this.dye);
    this.destroyFBO(this.divergence);
    this.destroyDoubleFBO(this.pressure);

    for (const handle of this.programs) {
      this.gl.deleteProgram(handle.program);
    }
    this.programs = [];

    if (this.vertexBuffer) {
      this.gl.deleteBuffer(this.vertexBuffer);
      this.vertexBuffer = null;
    }
  }
}
