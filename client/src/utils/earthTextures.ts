import * as THREE from 'three';

/**
 * Realistic Earth texture set.
 *
 * These are the standard, widely-used NASA-derived Earth texture assets
 * shipped with the three.js examples repo (threejs.org), with unpkg's
 * three-globe Blue Marble image as a fallback CDN if the first fails.
 * Both are CORS-enabled and safe to load from the browser.
 */
const TEXTURE_SOURCES = {
  day: [
    'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg',
    'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
  ],
  normal: ['https://threejs.org/examples/textures/planets/earth_normal_2048.jpg'],
  clouds: ['https://threejs.org/examples/textures/planets/earth_clouds_1024.png'],
  night: ['https://threejs.org/examples/textures/planets/earth_lights_2048.png'],
};

export interface EarthTextureSet {
  day: THREE.Texture;
  normal: THREE.Texture | null;
  clouds: THREE.Texture | null;
  night: THREE.Texture | null;
}

// Module-level cache so textures are fetched exactly once for the whole app lifetime,
// no matter how many times EarthGlobe mounts/remounts.
let cachedAssetsPromise: Promise<EarthTextureSet> | null = null;

function loadTextureWithFallbacks(urls: string[]): Promise<THREE.Texture | null> {
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');

  const tryLoad = (index: number): Promise<THREE.Texture | null> => {
    if (index >= urls.length) return Promise.resolve(null);
    return new Promise((resolve) => {
      loader.load(
        urls[index],
        (texture) => {
          texture.wrapS = THREE.RepeatWrapping;
          texture.wrapT = THREE.ClampToEdgeWrapping;
          texture.colorSpace = THREE.SRGBColorSpace;
          resolve(texture);
        },
        undefined,
        () => resolve(tryLoad(index + 1))
      );
    });
  };

  return tryLoad(0);
}

/**
 * Flat, non-faceted, non-cartoonish fallback: a soft blue/green gradient
 * with zero drawn continents. Used ONLY if every real texture source fails
 * to load (e.g. fully offline). Deliberately abstract so it never reads as
 * "wrong geography" or "low-poly" -- it reads as an out-of-focus ocean.
 */
function createAbstractFallbackTexture(): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#0a1a2f');
  grad.addColorStop(0.5, '#123a5e');
  grad.addColorStop(1, '#0a1a2f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Preloads the full realistic Earth texture set (day/normal/clouds/night lights)
 * exactly once. Callers should wait on this before mounting the Earth mesh so
 * there is never a flash of a placeholder globe.
 */
export function preloadEarthAssets(): Promise<EarthTextureSet> {
  if (cachedAssetsPromise) return cachedAssetsPromise;

  cachedAssetsPromise = Promise.all([
    loadTextureWithFallbacks(TEXTURE_SOURCES.day),
    loadTextureWithFallbacks(TEXTURE_SOURCES.normal),
    loadTextureWithFallbacks(TEXTURE_SOURCES.clouds),
    loadTextureWithFallbacks(TEXTURE_SOURCES.night),
  ]).then(([day, normal, clouds, night]) => ({
    day: day ?? createAbstractFallbackTexture(),
    normal,
    clouds,
    night,
  }));

  return cachedAssetsPromise;
}
