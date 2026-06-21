import { Info } from "lucide-react";
import { Segmented, Toggle } from "./ui";
import type { ExtractionOptions, ImageFormat, StrategyDescriptor, StrategyName } from "../types/api";

export function OptionsBar({
  options,
  strategies,
  onChange,
  disabled,
}: {
  options: ExtractionOptions;
  strategies: StrategyDescriptor[];
  onChange: (next: ExtractionOptions) => void;
  disabled?: boolean;
}) {
  const active = strategies.find((item) => item.name === options.strategy);

  return (
    <div className="card flex flex-col gap-5 p-5">
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-ink-500">
          Extraction engine
        </label>
        <div className="flex flex-wrap gap-2">
          {strategies.map((strategy) => (
            <button
              key={strategy.name}
              type="button"
              disabled={disabled || !strategy.available}
              onClick={() => onChange({ ...options, strategy: strategy.name as StrategyName })}
              title={strategy.available ? strategy.description : strategy.reason}
              className={[
                "rounded-xl border px-3 py-2 text-left text-sm transition",
                options.strategy === strategy.name
                  ? "border-brand-500 bg-brand-50 text-brand-800"
                  : "border-ink-200 bg-white text-ink-700 hover:border-brand-300",
                !strategy.available && "cursor-not-allowed opacity-50",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span className="block font-semibold">{strategy.label}</span>
              {!strategy.available && (
                <span className="text-[11px] font-medium text-ink-400">Unavailable</span>
              )}
            </button>
          ))}
        </div>
        {active && (
          <p className="flex items-start gap-1.5 text-xs text-ink-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            {active.available ? active.description : active.reason}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-500">Output format</span>
          <Segmented<ImageFormat>
            ariaLabel="Output format"
            value={options.format}
            onChange={(format) => onChange({ ...options, format })}
            options={[
              { value: "png", label: "PNG" },
              { value: "jpeg", label: "JPEG" },
            ]}
          />
        </div>
        <Toggle
          label="OCR fallback"
          description="Recover regions a strategy misses (slower)"
          checked={options.useOcr}
          onChange={(useOcr) => onChange({ ...options, useOcr })}
          disabled={disabled}
        />
      </div>
    </div>
  );
}
