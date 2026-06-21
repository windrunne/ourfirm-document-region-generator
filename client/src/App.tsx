import { useState } from "react";
import { Dropzone } from "./components/Dropzone";
import { Header } from "./components/Header";
import { HistoryPanel } from "./components/HistoryPanel";
import { OptionsBar } from "./components/OptionsBar";
import { ResultsPanel } from "./components/ResultsPanel";
import { SamplePicker } from "./components/SamplePicker";
import { EmptyState, ErrorState, LoadingState } from "./components/States";
import { useExtraction } from "./hooks/useExtraction";
import { useCatalog } from "./hooks/useStrategies";
import type { ExtractionOptions } from "./types/api";

const DEFAULT_OPTIONS: ExtractionOptions = {
  strategy: "heuristic",
  format: "png",
  useOcr: false,
};

export default function App() {
  const catalog = useCatalog();
  const extraction = useExtraction();
  const [options, setOptions] = useState<ExtractionOptions>(DEFAULT_OPTIONS);

  const busy = extraction.status === "loading";

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[20rem_1fr]">
        <aside className="flex flex-col gap-5">
          <Dropzone onFile={(file) => extraction.runFile(file, options)} disabled={busy} />
          <OptionsBar
            options={options}
            strategies={catalog.strategies}
            onChange={setOptions}
            disabled={busy}
          />
          <SamplePicker
            samples={catalog.samples}
            onPick={(name) => extraction.runSample(name, options)}
            disabled={busy}
          />
          <HistoryPanel
            history={extraction.history}
            activeId={extraction.result?.id}
            onSelect={extraction.selectHistory}
          />
          {catalog.error && (
            <p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">
              Could not reach the API: {catalog.error}
            </p>
          )}
        </aside>

        <section className="min-w-0">
          {busy && <LoadingState />}
          {!busy && extraction.status === "error" && extraction.error && (
            <ErrorState message={extraction.error.message} onRetry={extraction.reset} />
          )}
          {!busy && extraction.status === "success" && extraction.result && (
            <ResultsPanel result={extraction.result} />
          )}
          {!busy && extraction.status === "idle" && <EmptyState />}
        </section>
      </main>
      <footer className="mx-auto max-w-6xl px-4 py-8 text-center text-xs text-ink-400 sm:px-6">
        Document Region Extractor · heuristic, hosted-vision and LLM strategies · TypeScript end to end
      </footer>
    </div>
  );
}
