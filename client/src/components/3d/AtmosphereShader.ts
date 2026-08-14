import * as THREE from 'three';

// Realistic Rayleigh atmospheric scattering rim shader matching reference image
export const AtmosphereVertexShader = `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const AtmosphereFragmentShader = `
  varying vec3 vNormal;
  uniform vec3 color;
  void main() {
    float dotProd = dot(vNormal, vec3(0.0, 0.0, 1.0));
    // Soft atmospheric scattering limb haze
    float intensity = pow(max(0.0, 0.6 - dotProd), 3.0);
    gl_FragColor = vec4(color, intensity * 0.6);
  }
`;

export function createAtmosphereMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      color: { value: new THREE.Color(0x38bdf8) },
    },
    vertexShader: AtmosphereVertexShader,
    fragmentShader: AtmosphereFragmentShader,
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
  });
}
