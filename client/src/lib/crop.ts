import type { ImageFormat, NormRect } from "../types/api";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Failed to load image for cropping."));
    image.src = src;
  });
}

export interface CroppedImage {
  dataUrl: string;
  width: number;
  height: number;
}

export async function cropFromImage(
  src: string,
  box: NormRect,
  format: ImageFormat,
): Promise<CroppedImage> {
  const image = await loadImage(src);
  const left = Math.max(0, Math.round(box.x * image.naturalWidth));
  const top = Math.max(0, Math.round(box.y * image.naturalHeight));
  const width = Math.max(1, Math.round(box.width * image.naturalWidth));
  const height = Math.max(1, Math.round(box.height * image.naturalHeight));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(image, left, top, width, height, 0, 0, width, height);

  const mime = format === "jpeg" ? "image/jpeg" : "image/png";
  return { dataUrl: canvas.toDataURL(mime, 0.92), width, height };
}
