import JSZip from "jszip";
import type { ExtractionResult, RegionImage } from "../types/api";
import { slugify } from "./format";

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",");
  const mime = header.match(/data:([^;]+);/)?.[1] ?? "application/octet-stream";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

function triggerDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function downloadImage(dataUrl: string, fileName: string): void {
  triggerDownload(dataUrlToBlob(dataUrl), fileName);
}

export function regionFileName(base: string, region: string, image: RegionImage): string {
  return `${slugify(base)}-${region}.${image.format === "jpeg" ? "jpg" : "png"}`;
}

export async function downloadAllAsZip(result: ExtractionResult): Promise<number> {
  const zip = new JSZip();
  const detected = result.regions.filter((region) => region.detected && region.image);
  for (const region of detected) {
    const name = regionFileName(result.fileName, region.type, region.image as RegionImage);
    zip.file(name, dataUrlToBlob((region.image as RegionImage).dataUrl));
  }
  if (detected.length === 0) return 0;
  const blob = await zip.generateAsync({ type: "blob" });
  triggerDownload(blob, `${slugify(result.fileName)}-regions.zip`);
  return detected.length;
}
