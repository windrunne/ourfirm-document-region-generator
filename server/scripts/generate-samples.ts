import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import PDFDocument from "pdfkit";
import { createCanvas } from "@napi-rs/canvas";
import {
  AlignmentType,
  Document,
  Footer,
  ImageRun,
  Packer,
  Paragraph,
  TextRun,
} from "docx";

const here = path.dirname(fileURLToPath(import.meta.url));
const samplesDir = path.resolve(here, "../../samples");

function ensureDir(): void {
  fs.mkdirSync(samplesDir, { recursive: true });
}

function signaturePng(name: string): Buffer {
  const width = 360;
  const height = 120;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = "#0b1640";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(16, 70);
  let x = 16;
  for (let i = 0; i < 6; i += 1) {
    ctx.bezierCurveTo(x + 12, 24, x + 26, 104, x + 44, 64);
    x += 44;
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(30, 92);
  ctx.lineTo(300, 88);
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.fillStyle = "#0b1640";
  ctx.font = "italic 20px sans-serif";
  ctx.fillText(name, 60, 50);
  return canvas.toBuffer("image/png");
}

function drawSquiggle(doc: PDFKit.PDFDocument, x: number, y: number): void {
  doc.moveTo(x, y);
  for (let i = 0; i < 7; i += 1) {
    doc.bezierCurveTo(x + i * 26 + 8, y - 20, x + i * 26 + 16, y + 20, x + i * 26 + 26, y);
  }
  doc.lineWidth(1.6).strokeColor("#0b1640").stroke();
}

function buildPdf(): Promise<void> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 56 });
    const target = path.join(samplesDir, "acme-offer-letter.pdf");
    const out = fs.createWriteStream(target);
    doc.pipe(out);

    doc.fontSize(24).fillColor("#1742f5").text("ACME CORPORATION", 56, 56, { align: "center" });
    doc
      .fontSize(9)
      .fillColor("#666")
      .text("123 Market Street  •  Springfield  •  +1 (555) 010-2030  •  hello@acme.test", { align: "center" });
    doc.moveTo(56, 108).lineTo(539, 108).lineWidth(1).strokeColor("#1742f5").stroke();

    doc.fontSize(11).fillColor("#111").text("June 21, 2026", 56, 140);
    doc.moveDown(1);
    doc.text(
      "Dear Ms. Rivera,\n\nWe are delighted to extend an offer for the position of Senior Engineer at ACME Corporation. " +
        "This letter confirms the terms we discussed, including your start date, compensation, and reporting structure. " +
        "We were thoroughly impressed by your background and are confident you will make a strong impact on the team.\n\n" +
        "Please review the enclosed details. Should you have any questions, do not hesitate to reach out to People Operations. " +
        "We look forward to welcoming you aboard and to a long and successful partnership.",
      { align: "left", lineGap: 3 },
    );

    doc.text("Sincerely,", 56, 560);
    drawSquiggle(doc, 60, 596);
    doc.fontSize(11).fillColor("#111").text("Jane Doe", 56, 612);
    doc.fontSize(9).fillColor("#555").text("Director, People Operations", 56, 628);

    doc.moveTo(56, 760).lineTo(539, 760).lineWidth(0.8).strokeColor("#cccccc").stroke();
    doc
      .fontSize(8)
      .fillColor("#888")
      .text("ACME Corporation  •  Confidential  •  Page 1 of 1", 56, 768, { align: "center" });

    doc.end();
    out.on("finish", resolve);
    out.on("error", reject);
  });
}

async function buildDocx(): Promise<void> {
  const signature = signaturePng("Avery Chen");
  const body =
    "Dear Partner, this Master Services Agreement sets out the terms under which Blue Harbor Studio will " +
    "provide design and engineering services. Each statement of work will reference this agreement and incorporate " +
    "its terms by reference.";
  const para = (text: string, opts: { bold?: boolean; size?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType] } = {}) =>
    new Paragraph({
      alignment: opts.align,
      spacing: { after: 180 },
      children: [new TextRun({ text, bold: opts.bold, size: opts.size ?? 22 })],
    });

  const doc = new Document({
    sections: [
      {
        properties: {},
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: "Blue Harbor Studio  •  Confidential  •  contracts@blueharbor.test", size: 16, color: "888888" }),
                ],
              }),
            ],
          }),
        },
        children: [
          para("BLUE HARBOR STUDIO", { bold: true, size: 40, align: AlignmentType.CENTER }),
          para("48 Coastal Avenue  •  Portland  •  blueharbor.test", { size: 16, align: AlignmentType.CENTER }),
          para("Master Services Agreement", { bold: true, size: 28 }),
          para(body),
          para(body),
          para(body),
          para("Sincerely,"),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new ImageRun({
                data: signature,
                transformation: { width: 220, height: 74 },
                type: "png",
              }),
            ],
          }),
          para("Avery Chen, Managing Partner", { size: 20 }),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(path.join(samplesDir, "blue-harbor-agreement.docx"), buffer);
}

function buildScannedPdf(): Promise<void> {
  return new Promise((resolve, reject) => {
    const scale = 2;
    const width = 595 * scale;
    const height = 842 * scale;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fbfaf7";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#1c1c1c";
    ctx.font = `bold ${26 * scale}px serif`;
    ctx.fillText("NORTHWIND TRADING CO.", 90 * scale, 90 * scale);
    ctx.font = `${11 * scale}px serif`;
    ctx.fillStyle = "#444";
    ctx.fillText("Public Notice of Annual General Meeting", 90 * scale, 120 * scale);
    ctx.fillStyle = "#222";
    ctx.font = `${12 * scale}px serif`;
    const lines = [
      "Notice is hereby given that the Annual General Meeting of",
      "Northwind Trading Co. will be held on July 14, 2026 at the",
      "registered office. Shareholders are invited to attend and vote",
      "on the resolutions set out in the accompanying circular.",
    ];
    lines.forEach((line, i) => ctx.fillText(line, 90 * scale, (180 + i * 26) * scale));

    ctx.strokeStyle = "#0b1640";
    ctx.lineWidth = 2 * scale;
    ctx.lineCap = "round";
    ctx.beginPath();
    let x = 95 * scale;
    const y = 560 * scale;
    ctx.moveTo(x, y);
    for (let i = 0; i < 6; i += 1) {
      ctx.bezierCurveTo(x + 12 * scale, y - 30 * scale, x + 26 * scale, y + 30 * scale, x + 44 * scale, y);
      x += 44 * scale;
    }
    ctx.stroke();
    ctx.fillStyle = "#222";
    ctx.font = `${11 * scale}px serif`;
    ctx.fillText("Secretary to the Board", 95 * scale, 600 * scale);
    ctx.fillStyle = "#777";
    ctx.font = `${9 * scale}px serif`;
    ctx.fillText("Northwind Trading Co.  •  Registered No. 4815162  •  Page 1", 90 * scale, 800 * scale);

    const image = canvas.toBuffer("image/png");
    const doc = new PDFDocument({ size: "A4", margin: 0 });
    const target = path.join(samplesDir, "northwind-scanned-notice.pdf");
    const stream = fs.createWriteStream(target);
    doc.pipe(stream);
    doc.image(image, 0, 0, { width: 595, height: 842 });
    doc.end();
    stream.on("finish", resolve);
    stream.on("error", reject);
  });
}

async function main(): Promise<void> {
  ensureDir();
  await buildPdf();
  await buildDocx();
  await buildScannedPdf();
  console.log("Samples written to", samplesDir);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
