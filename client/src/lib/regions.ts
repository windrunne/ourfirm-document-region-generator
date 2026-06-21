import { FileSignature, PenLine, Stamp, type LucideIcon } from "lucide-react";
import type { RegionType } from "../types/api";

export interface RegionMeta {
  label: string;
  description: string;
  icon: LucideIcon;
  accent: string;
  accentBg: string;
  accentText: string;
}

export const REGION_META: Record<RegionType, RegionMeta> = {
  letterhead: {
    label: "Letterhead",
    description: "Company name, logo and contact block at the top of the first page.",
    icon: Stamp,
    accent: "#7c3aed",
    accentBg: "bg-violet-50",
    accentText: "text-violet-700",
  },
  footer: {
    label: "Footer",
    description: "The small print and page-number band at the bottom of the last page.",
    icon: FileSignature,
    accent: "#0891b2",
    accentBg: "bg-cyan-50",
    accentText: "text-cyan-700",
  },
  signature: {
    label: "Signature",
    description: "Handwritten or stylised signature mark in the lower part of the last page.",
    icon: PenLine,
    accent: "#ea580c",
    accentBg: "bg-orange-50",
    accentText: "text-orange-700",
  },
};

export const REGION_ORDER: RegionType[] = ["letterhead", "footer", "signature"];
