import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RegionCard } from "../src/components/RegionCard";
import type { RegionResult } from "../src/types/api";

const detected: RegionResult = {
  type: "signature",
  detected: true,
  pageIndex: 0,
  pageNumber: 1,
  confidence: 0.82,
  box: { x: 0.1, y: 0.7, width: 0.4, height: 0.1 },
  image: {
    format: "png",
    width: 400,
    height: 120,
    sizeBytes: 4096,
    dataUrl: "data:image/png;base64,iVBORw0KGgo=",
  },
};

const missing: RegionResult = {
  type: "footer",
  detected: false,
  pageIndex: 0,
  pageNumber: 1,
  confidence: 0,
  box: null,
  note: "No footer content found in the bottom band of the page.",
  image: null,
};

describe("RegionCard", () => {
  it("renders a detected region with download affordance and metadata", () => {
    render(<RegionCard region={detected} fileName="acme.pdf" format="png" />);
    expect(screen.getByText("Signature")).toBeInTheDocument();
    expect(screen.getByText("82%")).toBeInTheDocument();
    expect(screen.getByText(/400×120px/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /download/i })).toBeInTheDocument();
  });

  it("renders an explanatory empty state when a region is missing", () => {
    render(<RegionCard region={missing} fileName="acme.pdf" format="png" />);
    expect(screen.getByText(/No footer detected/i)).toBeInTheDocument();
    expect(screen.getByText(/bottom band/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /download/i })).not.toBeInTheDocument();
  });
});
