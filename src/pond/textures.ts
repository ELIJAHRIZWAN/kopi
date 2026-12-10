import * as THREE from 'three';
import { KOI_SPRITE_CROPS } from './koiSimulation';

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Loads the reference pond background and slices the 4 transparent koi sprites
 * into individual GPU-ready CanvasTextures with SRGB color space.
 */
export async function loadPondAssets(maxAnisotropy: number): Promise<{
  pondTexture: THREE.Texture;
  koiTextures: THREE.CanvasTexture[];
  petalTexture: THREE.CanvasTexture;
}> {
  const [pondImg, koiSheetImg] = await Promise.all([
    loadHtmlImage('/assets/aistudio/image_dbbd0818.png'),
    loadHtmlImage('/assets/aistudio/image_12328888.png'),
  ]);

  const pondTexture = new THREE.Texture(pondImg);
  pondTexture.colorSpace = THREE.SRGBColorSpace;
  pondTexture.wrapS = THREE.ClampToEdgeWrapping;
  pondTexture.wrapT = THREE.ClampToEdgeWrapping;
  pondTexture.minFilter = THREE.LinearMipmapLinearFilter;
  pondTexture.magFilter = THREE.LinearFilter;
  pondTexture.anisotropy = maxAnisotropy;
  pondTexture.needsUpdate = true;

  const koiTextures = KOI_SPRITE_CROPS.map((crop) => {
    const canvas = document.createElement('canvas');
    canvas.width = crop.width;
    canvas.height = crop.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, crop.width, crop.height);
      ctx.drawImage(
        koiSheetImg,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        crop.width,
        crop.height,
      );
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = maxAnisotropy;
    tex.needsUpdate = true;
    return tex;
  });

  const petalTexture = createLotusPetalTexture(maxAnisotropy);

  return { pondTexture, koiTextures, petalTexture };
}

function createLotusPetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size * 0.5, size * 0.5);

    // Organic teardrop lotus petal silhouette
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.42);
    ctx.bezierCurveTo(size * 0.25, -size * 0.22, size * 0.28, size * 0.20, 0, size * 0.42);
    ctx.bezierCurveTo(-size * 0.28, size * 0.20, -size * 0.25, -size * 0.22, 0, -size * 0.42);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, -size * 0.42, 0, size * 0.42);
    grad.addColorStop(0, 'rgba(246, 198, 196, 0.96)');
    grad.addColorStop(0.55, 'rgba(252, 232, 224, 0.94)');
    grad.addColorStop(1, 'rgba(255, 246, 238, 0.90)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Delicate central petal vein
    ctx.strokeStyle = 'rgba(218, 148, 148, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.34);
    ctx.lineTo(0, size * 0.34);
    ctx.stroke();

    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}
