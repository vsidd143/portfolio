(function () {
  'use strict';

  var CONFIG = {
    desktopParticles: 4500,
    mobileParticles: 3000,
    minAdaptiveParticles: 1600,
    mobileBreakpoint: 600,
    morphInterval: 5500,
    morphDuration: 1200,
    words: ['WEBSITES', 'AUTOMATION', 'BRANDS'],
    shapes: ['SPHERE', 'DNA HELIX', 'GALAXY', 'TORUS'],
    colors: {
      cobalt: '#1D4ED8',
      cyan: '#00E5FF',
      violet: '#8B5CF6',
      magenta: '#EC4899',
      gold: '#FFDDA0',
    },
    maxDPR: 2,
    targetFPS: 60,
    minimumFPS: 40,
  };

  var ALL_STATES = CONFIG.words.concat(CONFIG.shapes);
  var TOTAL_STATES = ALL_STATES.length;

  function createSprite(hexColor) {
    var size = 32;
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    var g = c.getContext('2d');
    var half = size / 2;
    var grad = g.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.22, hexColor);
    grad.addColorStop(0.55, hexColor + '66');
    grad.addColorStop(1, hexColor + '00');
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  }

  function initHeroParticles(container) {
    if (!container || container.__heroParticlesInstance) {
      return container && container.__heroParticlesInstance
        ? container.__heroParticlesInstance
        : { destroy: function () {} };
    }

    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.position = 'absolute';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'pan-y';
    container.insertBefore(canvas, container.firstChild);

    var ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      return { destroy: function () {} };
    }

    var counterEl = container.querySelector('[data-hp-counter]');
    var labelEl = container.querySelector('[data-hp-label]');
    var progressEl = container.querySelector('[data-hp-progress]');

    var reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Pre-rendered radial-gradient particle sprites (cobalt prioritized + cyan/violet/magenta + gold)
    var sprites = [
      createSprite(CONFIG.colors.cobalt),
      createSprite(CONFIG.colors.cobalt),
      createSprite(CONFIG.colors.cyan),
      createSprite(CONFIG.colors.violet),
      createSprite(CONFIG.colors.magenta),
    ];
    var goldSprite = createSprite(CONFIG.colors.gold);

    var width = Math.max(1, container.clientWidth);
    var height = Math.max(1, container.clientHeight);
    var dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDPR);

    var isMobileViewport = window.innerWidth < CONFIG.mobileBreakpoint;
    var maxCount = isMobileViewport ? CONFIG.mobileParticles : CONFIG.desktopParticles;
    var activeCount = maxCount;

    var px = new Float32Array(maxCount);
    var py = new Float32Array(maxCount);
    var pz = new Float32Array(maxCount);
    var vx = new Float32Array(maxCount);
    var vy = new Float32Array(maxCount);
    var vz = new Float32Array(maxCount);
    var tx = new Float32Array(maxCount);
    var ty = new Float32Array(maxCount);
    var tz = new Float32Array(maxCount);
    var spriteIdx = new Uint8Array(maxCount);
    var randSeed = new Float32Array(maxCount);

    for (var i = 0; i < maxCount; i++) {
      px[i] = (Math.random() - 0.5) * 320;
      py[i] = (Math.random() - 0.5) * 200;
      pz[i] = (Math.random() - 0.5) * 140;
      spriteIdx[i] = i % sprites.length;
      randSeed[i] = Math.random();
    }

    var offscreen = document.createElement('canvas');
    var offCtx = offscreen.getContext('2d');

    var currentStateIndex = 0;
    var lastMorphTime = performance.now();
    var vortexBoostUntil = 0;

    // Pointer state (local to hero visual rectangle)
    var pointer = {
      active: false,
      x: 0,
      y: 0,
    };

    // Click / tap shockwave state
    var shockwave = {
      active: false,
      x: 0,
      y: 0,
      radius: 0,
      alpha: 0,
      maxRadius: 260,
    };

    var isOffscreen = false;
    var isTabHidden = typeof document !== 'undefined' ? document.hidden : false;
    var rafId = 0;
    var destroyed = false;

    // FPS tracking for adaptive particle scaling
    var fpsFrames = 0;
    var fpsLastCheck = performance.now();
    var lowFpsStreak = 0;

    function updateOverlayMeta() {
      var numStr = String(currentStateIndex + 1);
      if (numStr.length < 2) numStr = '0' + numStr;
      if (counterEl) counterEl.textContent = numStr + ' / 0' + TOTAL_STATES;
      if (labelEl) labelEl.textContent = ALL_STATES[currentStateIndex];
    }

    function sampleWordTargets(word) {
      if (!offCtx) return;
      var sampleW = Math.max(240, Math.floor(width));
      var sampleH = Math.max(150, Math.floor(height));
      offscreen.width = sampleW;
      offscreen.height = sampleH;

      offCtx.clearRect(0, 0, sampleW, sampleH);
      offCtx.fillStyle = '#FFFFFF';
      offCtx.textAlign = 'center';
      offCtx.textBaseline = 'middle';

      // Fit word cleanly inside 78% of width and 52% of height
      var fontSize = Math.floor(Math.min(sampleW * 0.16, sampleH * 0.46));
      offCtx.font = '800 ' + fontSize + 'px "Plus Jakarta Sans", -apple-system, sans-serif';
      var measured = offCtx.measureText(word).width;
      var maxTextW = sampleW * 0.78;
      if (measured > maxTextW && measured > 0) {
        fontSize = Math.floor(fontSize * (maxTextW / measured));
        offCtx.font = '800 ' + fontSize + 'px "Plus Jakarta Sans", -apple-system, sans-serif';
      }

      offCtx.fillText(word, sampleW / 2, sampleH / 2);

      var imgData = offCtx.getImageData(0, 0, sampleW, sampleH).data;
      var pts = [];
      var step = sampleW < 420 ? 2 : 3;
      for (var y = 0; y < sampleH; y += step) {
        for (var x = 0; x < sampleW; x += step) {
          var alpha = imgData[(y * sampleW + x) * 4 + 3];
          if (alpha > 110) {
            pts.push(x - sampleW / 2, y - sampleH / 2);
          }
        }
      }

      var ptCount = pts.length / 2;
      if (ptCount === 0) return;

      for (var i = 0; i < maxCount; i++) {
        var pick = Math.floor((i / maxCount) * ptCount) % ptCount;
        var base = pick * 2;
        tx[i] = pts[base] + (randSeed[i] - 0.5) * 2.2;
        ty[i] = pts[base + 1] + (randSeed[(i * 7) % maxCount] - 0.5) * 2.2;
        tz[i] = (randSeed[(i * 13) % maxCount] - 0.5) * 26;
      }
    }

    function generateGeometryTargets(shapeName) {
      var minDim = Math.min(width, height);
      var radius = minDim * 0.34;
      var i, phi, theta, r, u, v, angle, arm;

      if (shapeName === 'SPHERE') {
        var goldenAngle = Math.PI * (3 - Math.sqrt(5));
        for (i = 0; i < maxCount; i++) {
          var yNorm = 1 - (i / (maxCount - 1)) * 2;
          var rAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
          theta = goldenAngle * i;
          tx[i] = Math.cos(theta) * rAtY * radius;
          ty[i] = yNorm * radius;
          tz[i] = Math.sin(theta) * rAtY * radius;
        }
      } else if (shapeName === 'DNA HELIX') {
        var helixH = minDim * 0.66;
        var helixR = minDim * 0.17;
        for (i = 0; i < maxCount; i++) {
          var t = (i / maxCount) * Math.PI * 5 - Math.PI * 2.5;
          var yPos = ((i / maxCount) - 0.5) * helixH;
          if (i % 7 === 0) {
            // Connecting base-pair rungs
            var rung = (randSeed[i] - 0.5) * 2;
            tx[i] = Math.cos(t) * helixR * rung;
            ty[i] = yPos;
            tz[i] = Math.sin(t) * helixR * rung;
          } else {
            var strand = i % 2 === 0 ? 0 : Math.PI;
            tx[i] = Math.cos(t + strand) * helixR + (randSeed[i] - 0.5) * 4;
            ty[i] = yPos;
            tz[i] = Math.sin(t + strand) * helixR + (randSeed[(i * 3) % maxCount] - 0.5) * 4;
          }
        }
      } else if (shapeName === 'GALAXY') {
        var galR = minDim * 0.42;
        var arms = 3;
        for (i = 0; i < maxCount; i++) {
          arm = i % arms;
          var frac = Math.pow(randSeed[i], 0.65);
          r = frac * galR;
          angle = (arm / arms) * Math.PI * 2 + frac * 4.2;
          var scatter = (1 - frac * 0.45) * (minDim * 0.06);
          tx[i] = Math.cos(angle) * r + (randSeed[(i * 5) % maxCount] - 0.5) * scatter;
          ty[i] = (randSeed[(i * 11) % maxCount] - 0.5) * scatter * 0.45;
          tz[i] = Math.sin(angle) * r + (randSeed[(i * 17) % maxCount] - 0.5) * scatter;
        }
      } else {
        // TORUS
        var majorR = minDim * 0.27;
        var minorR = minDim * 0.11;
        for (i = 0; i < maxCount; i++) {
          u = (i / maxCount) * Math.PI * 2 * 37;
          v = randSeed[i] * Math.PI * 2;
          var cosV = Math.cos(v);
          tx[i] = (majorR + minorR * cosV) * Math.cos(u);
          ty[i] = minorR * Math.sin(v);
          tz[i] = (majorR + minorR * cosV) * Math.sin(u);
        }
      }
    }

    function applyStateTargets(index) {
      var name = ALL_STATES[index];
      if (index < CONFIG.words.length) {
        sampleWordTargets(name);
      } else {
        generateGeometryTargets(name);
      }
      updateOverlayMeta();
    }

    function triggerNextState(now) {
      currentStateIndex = (currentStateIndex + 1) % TOTAL_STATES;
      lastMorphTime = now;
      vortexBoostUntil = now + CONFIG.morphDuration;
      applyStateTargets(currentStateIndex);
    }

    function resize() {
      if (destroyed) return;
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDPR);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var shouldMobile = window.innerWidth < CONFIG.mobileBreakpoint;
      activeCount = shouldMobile
        ? Math.min(activeCount, CONFIG.mobileParticles)
        : maxCount;

      applyStateTargets(currentStateIndex);
      if (reducedMotion) {
        renderStaticFrame();
      }
    }

    function renderStaticFrame() {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#0d0d10';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';
      var cx = width / 2;
      var cy = height / 2;
      for (var i = 0; i < activeCount; i++) {
        var s = 4.2;
        ctx.globalAlpha = 0.72;
        ctx.drawImage(sprites[spriteIdx[i]], cx + tx[i] - s * 0.5, cy + ty[i] - s * 0.5, s, s);
      }
      ctx.globalAlpha = 1;
      if (progressEl) progressEl.style.transform = 'scaleX(1)';
    }

    function onPointerMove(e) {
      var rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    }

    function onPointerLeave() {
      pointer.active = false;
    }

    function onClickOrTap(e) {
      if (reducedMotion) return;
      var rect = canvas.getBoundingClientRect();
      var cx = e.clientX - rect.left;
      var cy = e.clientY - rect.top;

      shockwave.active = true;
      shockwave.x = cx;
      shockwave.y = cy;
      shockwave.radius = 6;
      shockwave.alpha = 0.85;
      shockwave.maxRadius = Math.max(width, height) * 0.72;

      var relX = cx - width / 2;
      var relY = cy - height / 2;
      for (var i = 0; i < activeCount; i++) {
        var dx = px[i] - relX;
        var dy = py[i] - relY;
        var d2 = dx * dx + dy * dy + 16;
        if (d2 < 32000) {
          var invD = 1 / Math.sqrt(d2);
          var push = 160 * invD;
          vx[i] += dx * invD * push;
          vy[i] += dy * invD * push;
        }
      }

      triggerNextState(performance.now());
    }

    function step(now) {
      if (destroyed) return;
      rafId = window.requestAnimationFrame(step);

      if (isOffscreen || isTabHidden) {
        lastMorphTime += 16;
        return;
      }

      // Adaptive FPS check
      fpsFrames++;
      if (now - fpsLastCheck >= 1000) {
        var fps = (fpsFrames * 1000) / (now - fpsLastCheck);
        fpsFrames = 0;
        fpsLastCheck = now;
        if (fps < CONFIG.minimumFPS) {
          lowFpsStreak++;
          if (lowFpsStreak >= 2 && activeCount > CONFIG.minimumFPS * 40) {
            activeCount = Math.max(CONFIG.minAdaptiveParticles, Math.floor(activeCount * 0.82));
          }
        } else {
          lowFpsStreak = 0;
        }
      }

      // Auto-morph timer
      var elapsed = now - lastMorphTime;
      if (elapsed >= CONFIG.morphInterval) {
        triggerNextState(now);
        elapsed = 0;
      }
      if (progressEl) {
        progressEl.style.transform = 'scaleX(' + Math.min(1, elapsed / CONFIG.morphInterval).toFixed(3) + ')';
      }

      // Translucent trail clear
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(13, 13, 16, 0.26)';
      ctx.fillRect(0, 0, width, height);

      var cx = width / 2;
      var cy = height / 2;

      // Subtle cyan/cobalt pointer glow behind cursor
      if (pointer.active) {
        var pGrad = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 90);
        pGrad.addColorStop(0, 'rgba(0, 229, 255, 0.14)');
        pGrad.addColorStop(0.5, 'rgba(139, 92, 246, 0.08)');
        pGrad.addColorStop(1, 'rgba(13, 13, 16, 0)');
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 90, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'lighter';

      var isGeom = currentStateIndex >= CONFIG.words.length;
      var rotY = isGeom ? now * 0.00045 : Math.sin(now * 0.00035) * 0.09;
      var rotX = isGeom ? (currentStateIndex === 5 ? 0.58 : Math.sin(now * 0.00028) * 0.25) : 0;
      var cosY = Math.cos(rotY);
      var sinY = Math.sin(rotY);
      var cosX = Math.cos(rotX);
      var sinX = Math.sin(rotX);

      var vortexActive = now < vortexBoostUntil;
      var vortexStrength = vortexActive ? ((vortexBoostUntil - now) / CONFIG.morphDuration) * 0.65 : 0;

      var pointerRelX = pointer.x - cx;
      var pointerRelY = pointer.y - cy;
      var fov = 340;
      var spring = 0.065;
      var damping = 0.84;

      for (var i = 0; i < activeCount; i++) {
        // Rotate target in 3D
        var rx = tx[i] * cosY - tz[i] * sinY;
        var rz1 = tx[i] * sinY + tz[i] * cosY;
        var ry = ty[i] * cosX - rz1 * sinX;
        var rz = ty[i] * sinX + rz1 * cosX;

        // Spring towards target
        vx[i] += (rx - px[i]) * spring;
        vy[i] += (ry - py[i]) * spring;
        vz[i] += (rz - pz[i]) * spring;

        // Vortex swirl during transitions
        if (vortexActive) {
          vx[i] += -py[i] * 0.018 * vortexStrength;
          vy[i] += px[i] * 0.018 * vortexStrength;
        }

        // Pointer repulsion + tangential swirl
        if (pointer.active) {
          var dx = px[i] - pointerRelX;
          var dy = py[i] - pointerRelY;
          var distSq = dx * dx + dy * dy;
          if (distSq < 5800 && distSq > 1) {
            var dist = Math.sqrt(distSq);
            var force = (1 - dist / 76) * 4.8;
            var nx = dx / dist;
            var ny = dy / dist;
            vx[i] += nx * force - ny * force * 0.65;
            vy[i] += ny * force + nx * force * 0.65;
          }
        }

        vx[i] *= damping;
        vy[i] *= damping;
        vz[i] *= damping;

        px[i] += vx[i];
        py[i] += vy[i];
        pz[i] += vz[i];

        // Perspective projection
        var depth = fov / Math.max(80, fov + pz[i]);
        var sx = cx + px[i] * depth;
        var sy = cy + py[i] * depth;

        var speedSq = vx[i] * vx[i] + vy[i] * vy[i];
        var drawSize = (3.4 + depth * 1.4) * (speedSq > 12 ? 1.25 : 1);
        var alpha = Math.min(0.95, Math.max(0.22, 0.38 + (depth - 0.7) * 0.9));

        var sprite = speedSq > 16 ? goldSprite : sprites[spriteIdx[i]];
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, sx - drawSize * 0.5, sy - drawSize * 0.5, drawSize, drawSize);
      }

      // Expanding shockwave ring
      if (shockwave.active) {
        shockwave.radius += 11;
        shockwave.alpha *= 0.91;
        ctx.globalAlpha = shockwave.alpha;
        ctx.strokeStyle = CONFIG.colors.cyan;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(shockwave.x, shockwave.y, shockwave.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (shockwave.alpha < 0.03 || shockwave.radius > shockwave.maxRadius) {
          shockwave.active = false;
        }
      }

      ctx.globalAlpha = 1;
    }

    function onVisibilityChange() {
      isTabHidden = document.hidden;
      if (!isTabHidden) {
        lastMorphTime = performance.now();
      }
    }

    var resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    var intersectionObserver = new IntersectionObserver(
      function (entries) {
        if (entries[0]) {
          isOffscreen = !entries[0].isIntersecting;
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
    canvas.addEventListener('click', onClickOrTap);
    document.addEventListener('visibilitychange', onVisibilityChange);

    resize();

    if (reducedMotion) {
      renderStaticFrame();
    } else {
      rafId = window.requestAnimationFrame(step);
    }

    var instance = {
      destroy: function () {
        destroyed = true;
        if (rafId) window.cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerleave', onPointerLeave);
        canvas.removeEventListener('click', onClickOrTap);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        if (canvas.parentNode === container) {
          container.removeChild(canvas);
        }
        delete container.__heroParticlesInstance;
      },
    };

    container.__heroParticlesInstance = instance;
    return instance;
  }

  window.initHeroParticles = initHeroParticles;
})();
