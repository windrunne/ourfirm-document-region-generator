export type RegionType = "letterhead" | "footer" | "signature";
export type StrategyName = "heuristic" | "vision" | "llm";
export type ImageFormat = "png" | "jpeg";

export interface NormRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RegionImage {
  format: ImageFormat;
  width: number;
  height: number;
  sizeBytes: number;
  dataUrl: string;
}

export interface RegionResult {
  type: RegionType;
  detected: boolean;
  pageIndex: number;
  pageNumber: number;
  confidence: number;
  box: NormRect | null;
  note?: string;
  image: RegionImage | null;
}

export interface PreviewImage {
  pageNumber: number;
  width: number;
  height: number;
  dataUrl: string;
}

export interface ExtractionMeta {
  strategyRequested: StrategyName;
  strategyUsed: StrategyName;
  ocrUsed: boolean;
  processingMs: number;
  warnings: string[];
}

export interface ExtractionResult {
  id: string;
  fileName: string;
  sourceKind: "pdf" | "docx";
  format: ImageFormat;
  pageCount: number;
  previews: PreviewImage[];
  regions: RegionResult[];
  meta: ExtractionMeta;
}

export interface StrategyDescriptor {
  name: StrategyName;
  label: string;
  description: string;
  available: boolean;
  reason?: string;
}

export interface SampleInfo {
  name: string;
  sizeBytes: number;
  kind: "pdf" | "docx";
  description: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export interface ExtractionOptions {
  strategy: StrategyName;
  format: ImageFormat;
  useOcr: boolean;
}
