import { History } from "lucide-react";
import { formatRelativeTime } from "../lib/format";
import type { HistoryEntry } from "../hooks/useExtraction";

export function HistoryPanel({
  history,
  activeId,
  onSelect,
}: {
  history: HistoryEntry[];
  activeId?: string;
  onSelect: (id: string) => void;
}) {
  if (history.length === 0) return null;

  return (
    <div className="card p-5">
      <div className="mb-3 flex items-center gap-2">
        <History className="h-4 w-4 text-brand-600" aria-hidden />
        <h2 className="text-sm font-semibold text-ink-800">Recent extractions</h2>
      </div>
      <ul className="flex flex-col gap-1.5">
        {history.map((entry) => {
          const detected = entry.result.regions.filter((region) => region.detected).length;
          const isActive = entry.result.id === activeId;
          return (
            <li key={entry.result.id}>
              <button
                type="button"
                onClick={() => onSelect(entry.result.id)}
                className={[
                  "flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition",
                  isActive ? "border-brand-400 bg-brand-50" : "border-transparent hover:bg-ink-50",
                ].join(" ")}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-[10px] font-semibold uppercase text-ink-500">
                  {entry.result.sourceKind}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink-800">{entry.result.fileName}</span>
                  <span className="block text-[11px] text-ink-400">
                    {detected}/3 regions · {formatRelativeTime(entry.at)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
