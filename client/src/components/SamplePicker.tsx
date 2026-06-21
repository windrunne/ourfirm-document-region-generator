import { FileText, Sparkles } from "lucide-react";
import { formatBytes } from "../lib/format";
import type { SampleInfo } from "../types/api";

export function SamplePicker({
  samples,
  onPick,
  disabled,
}: {
  samples: SampleInfo[];
  onPick: (name: string) => void;
  disabled?: boolean;
}) {
  if (samples.length === 0) return null;

  return (
    <div className="card p-5">
      <div className="mb-3 flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-brand-600" aria-hidden />
        <h2 className="text-sm font-semibold text-ink-800">Try a sample document</h2>
      </div>
      <ul className="flex flex-col gap-2">
        {samples.map((sample) => (
          <li key={sample.name}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(sample.name)}
              className="flex w-full items-start gap-3 rounded-xl border border-ink-200 bg-white p-3 text-left transition hover:border-brand-300 hover:bg-brand-50/40 disabled:opacity-50"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-ink-600">
                <FileText className="h-4 w-4" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium text-ink-800">{sample.name}</span>
                  <span className="chip bg-ink-100 uppercase text-ink-500">{sample.kind}</span>
                </span>
                <span className="mt-0.5 block text-xs text-ink-500">{sample.description}</span>
                <span className="mt-0.5 block text-[11px] text-ink-400">{formatBytes(sample.sizeBytes)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
