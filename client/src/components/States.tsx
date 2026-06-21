import { FileWarning, ScanText } from "lucide-react";

export function LoadingState() {
  return (
    <section className="flex flex-col gap-5">
      <div className="card h-24 skeleton rounded-2xl" />
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="card h-96 skeleton rounded-2xl" />
        </div>
        <div className="grid gap-4 lg:col-span-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="card h-40 skeleton rounded-2xl" />
          ))}
        </div>
      </div>
    </section>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <FileWarning className="h-7 w-7" aria-hidden />
      </span>
      <h2 className="text-base font-semibold text-ink-900">We couldn’t process that document</h2>
      <p className="max-w-md text-sm text-ink-500">{message}</p>
      <button type="button" className="btn-secondary" onClick={onRetry}>
        Try another document
      </button>
    </div>
  );
}

export function EmptyState() {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <ScanText className="h-7 w-7" aria-hidden />
      </span>
      <h2 className="text-base font-semibold text-ink-900">Upload a document to begin</h2>
      <p className="max-w-md text-sm text-ink-500">
        Extract the letterhead, footer and signature from a PDF or Word document. Each region is returned as a
        downloadable PNG or JPEG image.
      </p>
    </div>
  );
}
