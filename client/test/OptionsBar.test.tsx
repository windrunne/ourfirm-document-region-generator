import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { OptionsBar } from "../src/components/OptionsBar";
import type { ExtractionOptions, StrategyDescriptor } from "../src/types/api";

const strategies: StrategyDescriptor[] = [
  { name: "heuristic", label: "Heuristic", description: "Built-in", available: true },
  { name: "vision", label: "Hosted Vision", description: "OCR.space", available: true },
  { name: "llm", label: "LLM Vision", description: "OpenAI", available: false, reason: "No API key" },
];

const options: ExtractionOptions = { strategy: "heuristic", format: "png", useOcr: false };

describe("OptionsBar", () => {
  it("disables strategies that are unavailable", () => {
    render(<OptionsBar options={options} strategies={strategies} onChange={() => {}} />);
    expect(screen.getByRole("button", { name: /LLM Vision/ })).toBeDisabled();
    expect(screen.getByText("Unavailable")).toBeInTheDocument();
  });

  it("emits a strategy change when an available engine is picked", async () => {
    const onChange = vi.fn();
    render(<OptionsBar options={options} strategies={strategies} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: /Hosted Vision/ }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ strategy: "vision" }));
  });

  it("switches the output format", async () => {
    const onChange = vi.fn();
    render(<OptionsBar options={options} strategies={strategies} onChange={onChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "JPEG" }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ format: "jpeg" }));
  });
});
