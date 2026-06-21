import type {
  ExtractionOptions,
  ExtractionResult,
  SampleInfo,
  StrategyDescriptor,
} from "../types/api";

const BASE = (import.meta.env.VITE_API_BASE ?? "/api").replace(/\/+$/, "");

export class ApiRequestError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "ApiRequestError";
    this.code = code;
  }
}

async function parseError(response: Response): Promise<never> {
  let code = `HTTP_${response.status}`;
  let message = `Request failed with status ${response.status}.`;
  try {
    const body = await response.json();
    if (body?.error) {
      code = body.error.code ?? code;
      message = body.error.message ?? message;
    }
  } catch {
    console.error(await response.text());
  }
  throw new ApiRequestError(code, message);
}

export async function fetchStrategies(): Promise<StrategyDescriptor[]> {
  const response = await fetch(`${BASE}/strategies`);
  if (!response.ok) return parseError(response);
  return (await response.json()).strategies;
}

export async function fetchSamples(): Promise<SampleInfo[]> {
  const response = await fetch(`${BASE}/samples`);
  if (!response.ok) return parseError(response);
  return (await response.json()).samples;
}

export async function extractFile(
  file: File,
  options: ExtractionOptions,
): Promise<ExtractionResult> {
  const form = new FormData();
  form.append("file", file);
  form.append("strategy", options.strategy);
  form.append("format", options.format);
  form.append("useOcr", String(options.useOcr));

  const response = await fetch(`${BASE}/extract`, { method: "POST", body: form });
  if (!response.ok) return parseError(response);
  return response.json();
}

export async function extractSample(
  name: string,
  options: ExtractionOptions,
): Promise<ExtractionResult> {
  const response = await fetch(`${BASE}/extract/sample`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, ...options }),
  });
  if (!response.ok) return parseError(response);
  return response.json();
}
