import clsx from "clsx";
import { FileUp, UploadCloud } from "lucide-react";
import { useCallback } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";

const ACCEPT = {
  "application/pdf": [".pdf"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
};

const MAX_BYTES = 20 * 1024 * 1024;

export function Dropzone({
  onFile,
  disabled,
}: {
  onFile: (file: File) => void;
  disabled?: boolean;
}) {
  const onDrop = useCallback(
    (accepted: File[], rejections: FileRejection[]) => {
      if (accepted[0]) {
        onFile(accepted[0]);
        return;
      }
      if (rejections[0]) {
        const message = rejections[0].errors[0]?.message ?? "File rejected.";
        window.alert(`Could not accept that file: ${message}`);
      }
    },
    [onFile],
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: ACCEPT,
    maxFiles: 1,
    maxSize: MAX_BYTES,
    disabled,
    noClick: true,
    noKeyboard: true,
  });

  return (
    <div
      {...getRootProps()}
      className={clsx(
        "card flex flex-col items-center justify-center gap-3 border-2 border-dashed px-6 py-10 text-center transition",
        isDragActive ? "border-brand-500 bg-brand-50" : "border-ink-200 hover:border-brand-300",
        disabled && "pointer-events-none opacity-60",
      )}
    >
      <input {...getInputProps()} aria-label="Upload document" />
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <UploadCloud className="h-7 w-7" aria-hidden />
      </span>
      <div>
        <p className="text-sm font-semibold text-ink-800">
          {isDragActive ? "Drop the document to extract" : "Drag & drop a PDF or DOCX"}
        </p>
        <p className="mt-1 text-xs text-ink-500">PDF and Word .docx up to 20 MB</p>
      </div>
      <button type="button" className="btn-primary" onClick={open} disabled={disabled}>
        <FileUp className="h-4 w-4" aria-hidden />
        Choose a file
      </button>
    </div>
  );
}
