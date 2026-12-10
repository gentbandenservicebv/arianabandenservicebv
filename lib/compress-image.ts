export interface CompressImageOptions {
  maxDimension?: number;
  quality?: number;
  maxBytesBeforeSkip?: number;
}

export interface CompressedResult {
  file: File;
  originalBytes: number;
  compressedBytes: number;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

async function loadImageSource(
  file: File
): Promise<{ width: number; height: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; cleanup: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  const objectUrl = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Could not decode image"));
    el.src = objectUrl;
  });

  return {
    width: img.naturalWidth || img.width,
    height: img.naturalHeight || img.height,
    draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
    cleanup: () => URL.revokeObjectURL(objectUrl),
  };
}

export async function compressImageFile(
  file: File,
  options: CompressImageOptions = {}
): Promise<CompressedResult> {
  const {
    maxDimension = 1600,
    quality = 0.82,
    maxBytesBeforeSkip = 350 * 1024,
  } = options;

  const originalBytes = file.size;

  // Skip SVGs, GIFs, or already-small PNG/WebP files
  if (
    file.type === "image/svg+xml" ||
    file.type === "image/gif" ||
    (originalBytes <= maxBytesBeforeSkip &&
      (file.type === "image/png" || file.type === "image/webp"))
  ) {
    return { file, originalBytes, compressedBytes: originalBytes };
  }

  let source: Awaited<ReturnType<typeof loadImageSource>> | null = null;
  try {
    source = await loadImageSource(file);
    const { width, height } = source;
    if (!width || !height) {
      return { file, originalBytes, compressedBytes: originalBytes };
    }

    const scale = Math.min(1, maxDimension / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { file, originalBytes, compressedBytes: originalBytes };
    }

    source.draw(ctx, targetW, targetH);

    // Keep PNG for PNG inputs if small enough, otherwise prefer WebP/JPEG
    const targetMime =
      file.type === "image/png" ? "image/webp" : "image/jpeg";
    let blob = await canvasToBlob(canvas, targetMime, quality);

    if (!blob && targetMime !== "image/jpeg") {
      blob = await canvasToBlob(canvas, "image/jpeg", quality);
    }

    // If still larger than 1.2 MB, try a slightly lower quality pass
    if (blob && blob.size > 1.2 * 1024 * 1024) {
      const smallerBlob = await canvasToBlob(canvas, targetMime, 0.7);
      if (smallerBlob && smallerBlob.size < blob.size) {
        blob = smallerBlob;
      }
    }

    if (!blob || blob.size >= originalBytes) {
      return { file, originalBytes, compressedBytes: originalBytes };
    }

    const ext = blob.type === "image/webp" ? "webp" : "jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
    const compressedFile = new File([blob], `${baseName}.${ext}`, {
      type: blob.type,
      lastModified: Date.now(),
    });

    return {
      file: compressedFile,
      originalBytes,
      compressedBytes: compressedFile.size,
    };
  } catch {
    return { file, originalBytes, compressedBytes: originalBytes };
  } finally {
    source?.cleanup();
  }
}

export async function compressImages(
  files: File[],
  options: CompressImageOptions = {}
): Promise<{
  files: File[];
  totalOriginalBytes: number;
  totalCompressedBytes: number;
}> {
  const results = await Promise.all(
    files.map((f) => compressImageFile(f, options))
  );
  return {
    files: results.map((r) => r.file),
    totalOriginalBytes: results.reduce((sum, r) => sum + r.originalBytes, 0),
    totalCompressedBytes: results.reduce((sum, r) => sum + r.compressedBytes, 0),
  };
}
