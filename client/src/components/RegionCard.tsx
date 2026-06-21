import { Crop, Download, ImageOff } from "lucide-react";
import { useState } from "react";
import { downloadImage, regionFileName } from "../lib/download";
import { formatBytes } from "../lib/format";
import { REGION_META } from "../lib/regions";
import type { ImageFormat, PreviewImage, RegionResult } from "../types/api";
import { Chip } from "./ui";
import { CropAdjuster } from "./CropAdjuster";

function confidenceTone(confidence: number): string {
  if (confidence >= 0.66) return "bg-emerald-50 text-emerald-700";
  if (confidence >= 0.4) return "bg-amber-50 text-amber-700";
  return "bg-rose-50 text-rose-700";
}

export function RegionCard({
  region,
  pagePreview,
  fileName,
  format,
}: {
  region: RegionResult;
  pagePreview?: PreviewImage;
  fileName: string;
  format: ImageFormat;
}) {
  const [adjusting, setAdjusting] = useState(false);
  const meta = REGION_META[region.type];
  const Icon = meta.icon;

  return (
    <div className="card flex flex-col overflow-hidden">
      <div className="flex items-center gap-3 border-b border-ink-100 px-4 py-3">
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${meta.accentBg} ${meta.accentText}`}>
          <Icon className="h-4 w-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-ink-900">{meta.label}</h3>
          <p className="truncate text-xs text-ink-500">Page {region.pageNumber}</p>
        </div>
        {region.detected ? (
          <Chip className={confidenceTone(region.confidence)} title="Detection confidence">
            {Math.round(region.confidence * 100)}%
          </Chip>
        ) : (
          <Chip className="bg-ink-100 text-ink-500">Not found</Chip>
        )}
      </div>

      <div className="flex flex-1 flex-col">
        {region.detected && region.image ? (
          <>
            <div className="flex min-h-[8rem] items-center justify-center bg-[linear-gradient(45deg,#f1f3f7_25%,transparent_25%),linear-gradient(-45deg,#f1f3f7_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#f1f3f7_75%),linear-gradient(-45deg,transparent_75%,#f1f3f7_75%)] bg-[length:16px_16px] bg-[position:0_0,0_8px,8px_-8px,-8px_0] p-4">
              <img
                src={region.image.dataUrl}
                alt={`${meta.label} region`}
                className="max-h-48 max-w-full rounded shadow-card"
              />
            </div>
            <div className="flex items-center justify-between gap-2 px-4 py-2 text-xs text-ink-500">
              <span>
                {region.image.width}×{region.image.height}px · {formatBytes(region.image.sizeBytes)}
              </span>
              <span className="uppercase">{region.image.format}</span>
            </div>
            <div className="mt-auto flex gap-2 border-t border-ink-100 px-4 py-3">
              <button
                type="button"
                className="btn-primary flex-1"
                onClick={() =>
                  downloadImage(region.image!.dataUrl, regionFileName(fileName, region.type, region.image!))
                }
              >
                <Download className="h-4 w-4" aria-hidden />
                Download
              </button>
              {pagePreview && region.box && (
                <button type="button" className="btn-secondary" onClick={() => setAdjusting(true)}>
                  <Crop className="h-4 w-4" aria-hidden />
                  Adjust
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-10 text-center">
            <ImageOff className="h-8 w-8 text-ink-300" aria-hidden />
            <p className="text-sm font-medium text-ink-600">No {meta.label.toLowerCase()} detected</p>
            <p className="max-w-xs text-xs text-ink-400">{region.note ?? meta.description}</p>
          </div>
        )}
      </div>

      {adjusting && pagePreview && region.box && (
        <CropAdjuster
          previewDataUrl={pagePreview.dataUrl}
          initialBox={region.box}
          format={format}
          fileBaseName={fileName.replace(/\.[^.]+$/, "")}
          regionLabel={meta.label}
          onClose={() => setAdjusting(false)}
        />
      )}
    </div>
  );
}
