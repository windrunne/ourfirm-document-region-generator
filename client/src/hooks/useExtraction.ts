import { useCallback, useState } from "react";
import { ApiRequestError, extractFile, extractSample } from "../lib/api";
import type { ExtractionOptions, ExtractionResult } from "../types/api";

export type ExtractionStatus = "idle" | "loading" | "success" | "error";

export interface HistoryEntry {
  result: ExtractionResult;
  at: number;
  source: "upload" | "sample";
}

export interface ExtractionState {
  status: ExtractionStatus;
  result: ExtractionResult | null;
  error: { code: string; message: string } | null;
  history: HistoryEntry[];
  runFile: (file: File, options: ExtractionOptions) => Promise<void>;
  runSample: (name: string, options: ExtractionOptions) => Promise<void>;
  selectHistory: (id: string) => void;
  reset: () => void;
}

const MAX_HISTORY = 12;

export function useExtraction(): ExtractionState {
  const [status, setStatus] = useState<ExtractionStatus>("idle");
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const run = useCallback(
    async (task: () => Promise<ExtractionResult>, source: "upload" | "sample") => {
      setStatus("loading");
      setError(null);
      try {
        const extraction = await task();
        setResult(extraction);
        setStatus("success");
        setHistory((previous) =>
          [{ result: extraction, at: Date.now(), source }, ...previous].slice(0, MAX_HISTORY),
        );
      } catch (caught) {
        const apiError =
          caught instanceof ApiRequestError
            ? { code: caught.code, message: caught.message }
            : { code: "UNKNOWN", message: caught instanceof Error ? caught.message : "Unexpected error." };
        setError(apiError);
        setStatus("error");
      }
    },
    [],
  );

  const runFile = useCallback(
    (file: File, options: ExtractionOptions) => run(() => extractFile(file, options), "upload"),
    [run],
  );

  const runSample = useCallback(
    (name: string, options: ExtractionOptions) => run(() => extractSample(name, options), "sample"),
    [run],
  );

  const selectHistory = useCallback(
    (id: string) => {
      setHistory((previous) => {
        const entry = previous.find((item) => item.result.id === id);
        if (entry) {
          setResult(entry.result);
          setStatus("success");
          setError(null);
        }
        return previous;
      });
    },
    [],
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setResult(null);
    setError(null);
  }, []);

  return { status, result, error, history, runFile, runSample, selectHistory, reset };
}
