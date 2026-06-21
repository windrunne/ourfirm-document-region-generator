import clsx from "clsx";
import { useState } from "react";
import { REGION_META } from "../lib/regions";
import type { PreviewImage, RegionResult } from "../types/api";

export function DocumentPreview({
  previews,
  regions,
  fileName,
}: {
  previews: PreviewImage[];
  regions: RegionResult[];
  fileName: string;
}) {
  const [page, setPage] = useState(0);
  if (previews.length === 0) return null;
  const current = previews[Math.min(page, previews.length - 1)];
  const overlays = regions.filter((region) => region.detected && region.box && region.pageNumber === current.pageNumber);

  return (
    <div className="card flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink-800">Document preview</h2>
        <span className="chip bg-ink-100 text-ink-500">{previews.length} page{previews.length > 1 ? "s" : ""}</span>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-ink-200 bg-ink-50">
        <img src={current.dataUrl} alt={`${fileName} page ${current.pageNumber}`} className="w-full" />
        {overlays.map((region) => {
          const meta = REGION_META[region.type];
          const box = region.box!;
          return (
            <div
              key={region.type}
              className="pointer-events-none absolute rounded-sm"
              style={{
                left: `${box.x * 100}%`,
                top: `${box.y * 100}%`,
                width: `${box.width * 100}%`,
                height: `${box.height * 100}%`,
                border: `2px solid ${meta.accent}`,
                boxShadow: `0 0 0 9999px ${meta.accent}08`,
              }}
            >
              <span
                className="absolute -top-5 left-0 rounded px-1.5 py-0.5 text-[10px] font-semibold text-white"
                style={{ backgroundColor: meta.accent }}
              >
                {meta.label}
              </span>
            </div>
          );
        })}
      </div>

      {previews.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {previews.map((preview, index) => (
            <button
              key={preview.pageNumber}
              type="button"
              onClick={() => setPage(index)}
              className={clsx(
                "shrink-0 overflow-hidden rounded-lg border-2 transition",
                index === page ? "border-brand-500" : "border-transparent hover:border-ink-300",
              )}
            >
              <img src={preview.dataUrl} alt={`Page ${preview.pageNumber}`} className="h-20 w-auto" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
