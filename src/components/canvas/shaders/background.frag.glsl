uniform float uTime;
uniform vec2 uMouse;
uniform float uScroll;

varying vec3 vNormal;
varying vec3 vPosition;
varying float vElevation;

void main() {
  vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));
  float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.4);

  // Sculptural charcoal-to-mist palette harmonizing with #28282b and #f0f4f1
  vec3 deepCharcoal = vec3(0.115, 0.118, 0.128);
  vec3 slateStone   = vec3(0.220, 0.235, 0.232);
  vec3 mistHighlight = vec3(0.840, 0.875, 0.855);
  vec3 subtleAccent = vec3(0.240, 0.380, 0.720);

  float band = smoothstep(-0.35, 0.45, vElevation);
  vec3 baseColor = mix(deepCharcoal, slateStone, band);
  baseColor = mix(baseColor, subtleAccent, fresnel * 0.22 + (sin(uScroll * 6.2831) * 0.5 + 0.5) * 0.08);
  baseColor = mix(baseColor, mistHighlight, fresnel * 0.55);

  gl_FragColor = vec4(baseColor, 0.96);
}
