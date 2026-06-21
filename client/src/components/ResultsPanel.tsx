import { AlertTriangle, Clock, Cpu, Download, ScanLine } from "lucide-react";
import { useState } from "react";
import { downloadAllAsZip } from "../lib/download";
import { REGION_ORDER } from "../lib/regions";
import type { ExtractionResult } from "../types/api";
import { DocumentPreview } from "./DocumentPreview";
import { RegionCard } from "./RegionCard";
import { Chip } from "./ui";

const STRATEGY_LABELS: Record<string, string> = {
  heuristic: "Heuristic engine",
  vision: "Hosted vision OCR",
  llm: "LLM vision",
};

export function ResultsPanel({ result }: { result: ExtractionResult }) {
  const [zipping, setZipping] = useState(false);
  const previewByPage = new Map(result.previews.map((preview) => [preview.pageNumber, preview]));
  const detectedCount = result.regions.filter((region) => region.detected).length;

  const handleZip = async () => {
    setZipping(true);
    try {
      const count = await downloadAllAsZip(result);
      if (count === 0) window.alert("There are no detected regions to download.");
    } finally {
      setZipping(false);
    }
  };

  return (
    <section className="flex flex-col gap-5">
      <div className="card flex flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-ink-900">{result.fileName}</h2>
            <p className="text-sm text-ink-500">
              {detectedCount} of {result.regions.length} regions detected
            </p>
          </div>
          <button type="button" className="btn-primary" onClick={handleZip} disabled={zipping || detectedCount === 0}>
            <Download className="h-4 w-4" aria-hidden />
            {zipping ? "Zipping…" : "Download all (ZIP)"}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip className="bg-brand-50 text-brand-700">
            <Cpu className="h-3.5 w-3.5" aria-hidden />
            {STRATEGY_LABELS[result.meta.strategyUsed] ?? result.meta.strategyUsed}
          </Chip>
          {result.meta.strategyUsed !== result.meta.strategyRequested && (
            <Chip className="bg-amber-50 text-amber-700">fell back from {result.meta.strategyRequested}</Chip>
          )}
          {result.meta.ocrUsed && (
            <Chip className="bg-cyan-50 text-cyan-700">
              <ScanLine className="h-3.5 w-3.5" aria-hidden />
              OCR fallback
            </Chip>
          )}
          <Chip className="bg-ink-100 text-ink-600">
            <Clock className="h-3.5 w-3.5" aria-hidden />
            {result.meta.processingMs} ms
          </Chip>
        </div>
        {result.meta.warnings.length > 0 && (
          <ul className="flex flex-col gap-1 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
            {result.meta.warnings.map((warning) => (
              <li key={warning} className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                {warning}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <DocumentPreview previews={result.previews} regions={result.regions} fileName={result.fileName} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-1 xl:grid-cols-1">
          {REGION_ORDER.map((type) => {
            const region = result.regions.find((item) => item.type === type);
            if (!region) return null;
            return (
              <RegionCard
                key={type}
                region={region}
                pagePreview={previewByPage.get(region.pageNumber)}
                fileName={result.fileName}
                format={result.format}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
