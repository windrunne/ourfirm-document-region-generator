import { ScanText } from "lucide-react";

export function Header() {
  return (
    <header className="border-b border-ink-200/70 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-card">
            <ScanText className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h1 className="text-lg font-semibold leading-tight text-ink-900">Document Region Extractor</h1>
            <p className="text-xs text-ink-500">Signature · Letterhead · Footer — as downloadable images</p>
          </div>
        </div>
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          className="btn-secondary hidden sm:inline-flex"
        >
          Source
        </a>
      </div>
    </header>
  );
}
