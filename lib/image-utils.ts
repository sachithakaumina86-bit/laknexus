export interface OptimizedImageResult {
  dataUrl: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
}

const OPTIMIZED_REMOTE_HOSTS = new Set([
  'lh3.googleusercontent.com',
  'picsum.photos',
]);

/**
 * Checks whether a source URL can safely be served through the Next.js `<Image>`
 * optimization pipeline without failing domain validation or crashing on data URIs.
 */
export function isNextOptimizedUrl(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && OPTIMIZED_REMOTE_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64 = dataUrl.slice(commaIdx + 1);
  return Math.ceil((base64.length * 3) / 4);
}

/**
 * Compresses and resizes an uploaded image in the browser to WebP (with JPEG fallback)
 * while preserving the aspect ratio and guaranteeing the payload fits inside Firestore's
 * document size budget (< 600 KB).
 */
export async function optimizeImageFile(
  file: File,
  options?: { maxDimension?: number; maxBytes?: number }
): Promise<OptimizedImageResult> {
  const maxDimension = options?.maxDimension ?? 1400;
  const maxBytes = options?.maxBytes ?? 580_000;

  if (!file.type.startsWith('image/')) {
    throw new Error('Selected file is not a valid image.');
  }

  // SVGs don't need raster compression; read directly if small enough
  if (file.type === 'image/svg+xml') {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () =>
        typeof reader.result === 'string'
          ? resolve(reader.result)
          : reject(new Error('Failed to read SVG image.'));
      reader.onerror = () => reject(new Error('Failed to read SVG image.'));
      reader.readAsDataURL(file);
    });
    if (estimateDataUrlBytes(dataUrl) > maxBytes) {
      throw new Error('SVG asset exceeds size limit. Provide an optimized asset under 580 KB.');
    }
    return {
      dataUrl,
      mimeType: 'image/svg+xml',
      sizeBytes: estimateDataUrlBytes(dataUrl),
      width: 0,
      height: 0,
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unable to decode uploaded image file.'));
      el.src = objectUrl;
    });

    const naturalW = img.naturalWidth || 1200;
    const naturalH = img.naturalHeight || 900;
    const scale = Math.min(1, maxDimension / Math.max(naturalW, naturalH));
    let targetW = Math.max(1, Math.round(naturalW * scale));
    let targetH = Math.max(1, Math.round(naturalH * scale));

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable for image optimization.');
    }

    const qualitySteps = [0.86, 0.78, 0.68, 0.56];
    let bestDataUrl = '';
    let bestMime = 'image/webp';
    let bestBytes = Number.MAX_SAFE_INTEGER;

    for (let shrinkPass = 0; shrinkPass < 2; shrinkPass++) {
      canvas.width = targetW;
      canvas.height = targetH;
      ctx.clearRect(0, 0, targetW, targetH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, targetW, targetH);

      for (const quality of qualitySteps) {
        let candidate = canvas.toDataURL('image/webp', quality);
        let mime = 'image/webp';
        if (!candidate.startsWith('data:image/webp')) {
          candidate = canvas.toDataURL('image/jpeg', quality);
          mime = 'image/jpeg';
        }
        const bytes = estimateDataUrlBytes(candidate);
        bestDataUrl = candidate;
        bestMime = mime;
        bestBytes = bytes;
        if (bytes <= maxBytes) {
          return {
            dataUrl: candidate,
            mimeType: mime,
            sizeBytes: bytes,
            width: targetW,
            height: targetH,
          };
        }
      }

      targetW = Math.max(320, Math.round(targetW * 0.72));
      targetH = Math.max(240, Math.round(targetH * 0.72));
    }

    if (bestBytes > maxBytes) {
      throw new Error('Image could not be compressed under 580 KB. Please choose a smaller asset.');
    }

    return {
      dataUrl: bestDataUrl,
      mimeType: bestMime,
      sizeBytes: bestBytes,
      width: targetW,
      height: targetH,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
