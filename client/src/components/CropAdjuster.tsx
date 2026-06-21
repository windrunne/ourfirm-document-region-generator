import { Check, Download, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cropFromImage } from "../lib/crop";
import { downloadImage } from "../lib/download";
import type { ImageFormat, NormRect } from "../types/api";

type DragMode = "move" | "nw" | "ne" | "sw" | "se" | null;

const MIN_SIZE = 0.02;

function clamp(value: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, value));
}

export function CropAdjuster({
  previewDataUrl,
  initialBox,
  format,
  fileBaseName,
  regionLabel,
  onClose,
}: {
  previewDataUrl: string;
  initialBox: NormRect;
  format: ImageFormat;
  fileBaseName: string;
  regionLabel: string;
  onClose: () => void;
}) {
  const [box, setBox] = useState<NormRect>(initialBox);
  const [busy, setBusy] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ mode: DragMode; startX: number; startY: number; origin: NormRect }>({
    mode: null,
    startX: 0,
    startY: 0,
    origin: initialBox,
  });

  const pointerToNorm = useCallback((event: PointerEvent | React.PointerEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: clamp((event.clientX - rect.left) / rect.width),
      y: clamp((event.clientY - rect.top) / rect.height),
    };
  }, []);

  const startDrag = (mode: DragMode) => (event: React.PointerEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const point = pointerToNorm(event);
    drag.current = { mode, startX: point.x, startY: point.y, origin: box };
  };

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (!drag.current.mode) return;
      const point = pointerToNorm(event);
      const dx = point.x - drag.current.startX;
      const dy = point.y - drag.current.startY;
      const origin = drag.current.origin;
      setBox(() => applyDrag(drag.current.mode, origin, dx, dy));
    };
    const onUp = () => {
      drag.current.mode = null;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [pointerToNorm]);

  const handleDownload = async () => {
    setBusy(true);
    try {
      const cropped = await cropFromImage(previewDataUrl, box, format);
      downloadImage(cropped.dataUrl, `${fileBaseName}-${regionLabel.toLowerCase()}-adjusted.${format === "jpeg" ? "jpg" : "png"}`);
    } finally {
      setBusy(false);
    }
  };

  const handles: { mode: Exclude<DragMode, "move" | null>; className: string }[] = [
    { mode: "nw", className: "left-0 top-0 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize" },
    { mode: "ne", className: "right-0 top-0 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize" },
    { mode: "sw", className: "bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize" },
    { mode: "se", className: "bottom-0 right-0 translate-x-1/2 translate-y-1/2 cursor-nwse-resize" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4" role="dialog" aria-modal>
      <div className="card flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-ink-200 px-5 py-3">
          <h3 className="text-sm font-semibold text-ink-800">Adjust {regionLabel} crop</h3>
          <button type="button" onClick={onClose} className="btn-ghost px-2 py-1" aria-label="Close">
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-5">
          <div ref={containerRef} className="relative select-none overflow-hidden rounded-xl border border-ink-200 bg-ink-50">
            <img src={previewDataUrl} alt="Page preview" className="w-full" draggable={false} />
            <div
              className="absolute cursor-move rounded-sm border-2 border-brand-500 bg-brand-500/10"
              style={{
                left: `${box.x * 100}%`,
                top: `${box.y * 100}%`,
                width: `${box.width * 100}%`,
                height: `${box.height * 100}%`,
              }}
              onPointerDown={startDrag("move")}
            >
              {handles.map((handle) => (
                <span
                  key={handle.mode}
                  onPointerDown={startDrag(handle.mode)}
                  className={`absolute h-3 w-3 rounded-full border-2 border-brand-600 bg-white ${handle.className}`}
                />
              ))}
            </div>
          </div>
          <p className="mt-3 text-xs text-ink-500">
            Drag the box or its corners to refine the region, then download the adjusted crop. Adjustment uses the
            on-screen preview resolution.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-ink-200 px-5 py-3">
          <button type="button" className="btn-secondary" onClick={() => setBox(initialBox)}>
            <Check className="h-4 w-4" aria-hidden />
            Reset
          </button>
          <button type="button" className="btn-primary" onClick={handleDownload} disabled={busy}>
            <Download className="h-4 w-4" aria-hidden />
            {busy ? "Preparing…" : "Download adjusted"}
          </button>
        </div>
      </div>
    </div>
  );
}

function applyDrag(mode: DragMode, origin: NormRect, dx: number, dy: number): NormRect {
  if (mode === "move") {
    return {
      ...origin,
      x: clamp(origin.x + dx, 0, 1 - origin.width),
      y: clamp(origin.y + dy, 0, 1 - origin.height),
    };
  }
  let { x, y, width, height } = origin;
  const right = origin.x + origin.width;
  const bottom = origin.y + origin.height;

  if (mode === "nw") {
    x = clamp(Math.min(origin.x + dx, right - MIN_SIZE), 0, 1);
    y = clamp(Math.min(origin.y + dy, bottom - MIN_SIZE), 0, 1);
    width = right - x;
    height = bottom - y;
  } else if (mode === "ne") {
    y = clamp(Math.min(origin.y + dy, bottom - MIN_SIZE), 0, 1);
    width = clamp(Math.max(origin.width + dx, MIN_SIZE), MIN_SIZE, 1 - origin.x);
    height = bottom - y;
  } else if (mode === "sw") {
    x = clamp(Math.min(origin.x + dx, right - MIN_SIZE), 0, 1);
    width = right - x;
    height = clamp(Math.max(origin.height + dy, MIN_SIZE), MIN_SIZE, 1 - origin.y);
  } else if (mode === "se") {
    width = clamp(Math.max(origin.width + dx, MIN_SIZE), MIN_SIZE, 1 - origin.x);
    height = clamp(Math.max(origin.height + dy, MIN_SIZE), MIN_SIZE, 1 - origin.y);
  }
  return { x, y, width, height };
}
