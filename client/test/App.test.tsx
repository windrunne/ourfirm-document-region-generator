import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ExtractionResult, SampleInfo, StrategyDescriptor } from "../src/types/api";

const strategies: StrategyDescriptor[] = [
  { name: "heuristic", label: "Heuristic", description: "Built-in", available: true },
];
const samples: SampleInfo[] = [
  { name: "acme-offer-letter.pdf", sizeBytes: 2048, kind: "pdf", description: "Sample letter." },
];

const result: ExtractionResult = {
  id: "abc",
  fileName: "acme-offer-letter.pdf",
  sourceKind: "pdf",
  format: "png",
  pageCount: 1,
  previews: [{ pageNumber: 1, width: 100, height: 140, dataUrl: "data:image/png;base64,iVBORw0KGgo=" }],
  regions: [
    { type: "letterhead", detected: true, pageIndex: 0, pageNumber: 1, confidence: 0.8, box: { x: 0, y: 0, width: 1, height: 0.2 }, image: { format: "png", width: 800, height: 160, sizeBytes: 9000, dataUrl: "data:image/png;base64,iVBORw0KGgo=" } },
    { type: "footer", detected: false, pageIndex: 0, pageNumber: 1, confidence: 0, box: null, note: "No footer", image: null },
    { type: "signature", detected: true, pageIndex: 0, pageNumber: 1, confidence: 0.5, box: { x: 0.1, y: 0.7, width: 0.4, height: 0.1 }, image: { format: "png", width: 400, height: 120, sizeBytes: 4000, dataUrl: "data:image/png;base64,iVBORw0KGgo=" } },
  ],
  meta: { strategyRequested: "heuristic", strategyUsed: "heuristic", ocrUsed: false, processingMs: 210, warnings: [] },
};

const extractSample = vi.fn().mockResolvedValue(result);

vi.mock("../src/lib/api", () => ({
  fetchStrategies: () => Promise.resolve(strategies),
  fetchSamples: () => Promise.resolve(samples),
  extractFile: vi.fn(),
  extractSample: (...args: unknown[]) => extractSample(...args),
  ApiRequestError: class extends Error {},
}));

import App from "../src/App";

afterEach(() => {
  vi.clearAllMocks();
});

describe("App", () => {
  it("shows the empty state and then renders results after running a sample", async () => {
    render(<App />);
    expect(screen.getByText(/Upload a document to begin/i)).toBeInTheDocument();

    const sampleButton = await screen.findByRole("button", { name: /acme-offer-letter\.pdf/ });
    await userEvent.click(sampleButton);

    await waitFor(() => expect(extractSample).toHaveBeenCalledWith("acme-offer-letter.pdf", expect.any(Object)));
    expect(await screen.findByText(/2 of 3 regions detected/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Letterhead" })).toBeInTheDocument();
    expect(screen.getByText(/No footer detected/i)).toBeInTheDocument();
    expect(screen.getByText("Recent extractions")).toBeInTheDocument();
  });
});
