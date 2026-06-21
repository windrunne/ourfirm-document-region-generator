import { describe, expect, it } from "vitest";
import { formatBytes, regionLabel, slugify } from "../src/lib/format";
import { regionFileName } from "../src/lib/download";
import type { RegionImage } from "../src/types/api";

describe("formatBytes", () => {
  it("formats bytes, kilobytes and megabytes", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2.0 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.00 MB");
  });
});

describe("slugify", () => {
  it("strips the extension and normalises separators", () => {
    expect(slugify("ACME Offer Letter.PDF")).toBe("acme-offer-letter");
    expect(slugify("blue_harbor agreement.docx")).toBe("blue-harbor-agreement");
  });
});

describe("regionLabel", () => {
  it("maps known region types to friendly labels", () => {
    expect(regionLabel("letterhead")).toBe("Letterhead");
    expect(regionLabel("signature")).toBe("Signature");
  });
});

describe("regionFileName", () => {
  it("builds a download file name with the correct extension", () => {
    const png: RegionImage = { format: "png", width: 1, height: 1, sizeBytes: 1, dataUrl: "" };
    const jpeg: RegionImage = { ...png, format: "jpeg" };
    expect(regionFileName("My Doc.pdf", "footer", png)).toBe("my-doc-footer.png");
    expect(regionFileName("My Doc.pdf", "signature", jpeg)).toBe("my-doc-signature.jpg");
  });
});
