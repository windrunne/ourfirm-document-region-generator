# Document Region Extractor

Upload a document (PDF or Word `.docx`) and extract three regions — **letterhead**, **footer**, and **signature** — each returned as a downloadable **PNG or JPEG**.

The project is a TypeScript monorepo: an Express API that rasterizes and analyses documents, and a React + Vite + Tailwind front end for upload, preview, and download.
<img width="1247" height="836" alt="image" src="https://github.com/user-attachments/assets/c7161b09-f2d1-4570-b872-ae37d2ab1348" />
<img width="1235" height="807" alt="image" src="https://github.com/user-attachments/assets/1c85b04f-5629-4c72-bd4b-3910c9dac638" />

---

## Quick start

### Option A — Docker (single command)

```bash
docker compose up --build
# then open http://localhost:4000
```

The container builds the client, builds the server, and serves both from a single Node process on port `4000`.

### Option B — local dev

Requires Node 20+.

```bash
npm install
npm run dev
# API on http://localhost:4000, UI on http://localhost:5173
```

`npm run dev` starts the API and the Vite dev server together (the dev server proxies `/api` to the backend).

### Other useful commands

```bash
npm test            # run server + client test suites
npm run build       # build server and client for production
npm run samples     # regenerate the demo documents in ./samples
```

No keys are required. The heuristic engine and the hosted-vision engine (OCR.space public key) work out of the box; set `OPENAI_API_KEY` to enable the LLM engine (see [Configuration](#configuration)).

---

## What you can do

1. Open the site and drag in a PDF or `.docx` (or click a bundled **sample**).
2. Choose an extraction **engine**, an output **format** (PNG/JPEG), and optionally enable the **OCR fallback**.
3. See a **page preview** with the detected regions outlined.
4. Review each region as an image with a **confidence** score, or a clear "not detected" message with the reason.
5. **Download** a single region, **adjust** its crop before downloading, or download **all regions as a ZIP**.
6. Revisit recent extractions from the **history** panel.

### Sample documents (`./samples`)

| File | Demonstrates |
| --- | --- |
| `acme-offer-letter.pdf` | A normal PDF letter — letterhead, footer, and a vector signature. |
| `blue-harbor-agreement.docx` | A Word document with a letterhead, an **embedded signature image**, and a real Word **section footer**. |
| `northwind-scanned-notice.pdf` | An **image-only (scanned) PDF** with no text layer, to exercise the OCR path. |

---

## How extraction works

Every document is first **rasterized** to per-page bitmaps, then a **strategy** locates each region as a normalized bounding box, then a shared cropper produces the output images. Regions are positionally defined:

- **Letterhead** — the content band at the **top of the first page**.
- **Footer** — the content band at the **bottom of the last page**.
- **Signature** — a handwriting-like ink cluster in the **lower portion of the last page** (the most open-ended region).

### Three interchangeable strategies

| Engine | Mechanism | Needs network / key |
| --- | --- | --- |
| **Heuristic** (default) | Pure pixel analysis — my own logic, fully offline. | No |
| **Hosted Vision** | OCR.space hosted API for word boxes, then text-layout reasoning. | Free hosted API |
| **LLM Vision** | OpenAI vision model decides which regions are present; exact boxes are grounded in document geometry. | `OPENAI_API_KEY` |

All three return the same normalized-rectangle contract, so they are fully interchangeable and the cropping/encoding code is shared.

#### The heuristic engine (own logic)

This is the part that demonstrates the actual document-processing reasoning rather than delegating to a model:

- **Letterhead / footer** — crop the top/bottom band, measure the ratio of non-white pixels, and if there is enough content, tighten the box to the actual ink bounding box.
- **Signature** — a small computer-vision pipeline in [`ink-detection.ts`](server/src/services/extraction/ink-detection.ts):
  1. **Binarize** the lower band of the last page (ink vs. background).
  2. **Dilate** the ink mask so individual strokes merge into blobs.
  3. **Connected-component labelling** to find candidate clusters (bounding boxes measured from real ink pixels, not the dilated mask).
  4. **Score** each candidate — favouring wide, sparse, stroke-like clusters and rejecting full-width rule lines and tiny noise.
  5. Return the best candidate's box, or report "not detected".
- For **DOCX**, the renderer records the exact position of every embedded image, so a picture-based signature is located precisely from that hint instead of from pixels.
- **Box refinement** — after a region is located by any strategy, a final pass trims it to the actual content: letterhead snaps to the top header block (stopping at the first whitespace gap), and the signature box is re-tightened to the dominant ink cluster. This removes whitespace slack and keeps the crops tight regardless of which engine produced them.

#### The hosted-vision engine

Uses OCR.space to get per-word bounding boxes, then derives regions from **text layout** ([`layout-locator.ts`](server/src/services/extraction/layout-locator.ts)): letterhead = union of words in the top band, footer = union of words in the bottom band, signature = the area anchored just below a closing salutation ("Sincerely", "Regards", …). This is a deliberately different mechanism from the pixel heuristic.

#### The LLM engine

Vision LLMs are good at *semantics* ("is there a signature here?") but unreliable at returning *precise pixel coordinates*. So the LLM engine is a **hybrid**: the model decides which regions are present, and the exact crop is grounded in document geometry (the same ink detection, embedded-image hints, and band logic as the heuristic engine). The model's own box is kept only as a fallback when geometry can't localise the region. This keeps the model's strength (semantic presence) while avoiding its weakness (imprecise boxes), and it satisfies the brief's "don't let the LLM be the only mechanism".

#### OCR fallback

When **OCR fallback** is enabled and the chosen engine misses a region, the server runs Tesseract on the first/last page and tries to recover the missing region from the OCR text layout. This is the path that helps scanned PDFs that lack a text layer.

#### Graceful degradation

If a strategy is unavailable (e.g. LLM without a key) or fails (e.g. the hosted API is unreachable), the request automatically **falls back to the heuristic engine** and surfaces a warning in the response and UI rather than erroring.

---

## API

Base URL `…/api`.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Liveness check. |
| `GET` | `/strategies` | Available engines and whether each is configured. |
| `GET` | `/samples` | Bundled sample documents. |
| `GET` | `/samples/:name` | Download a sample file. |
| `POST` | `/extract` | `multipart/form-data` with `file`, `strategy`, `format`, `useOcr`. |
| `POST` | `/extract/sample` | JSON `{ name, strategy, format, useOcr }` to run a bundled sample. |

`POST /extract` returns the document metadata, page previews, and for each region a detection flag, confidence, bounding box, an optional note, and the cropped image as a data URL. Errors return `{ error: { code, message } }` with an appropriate status (`415` unsupported, `413` too large, `422` corrupt/unreadable, `400` validation).

---

## Architecture

```
server/                      Express + TypeScript API
  src/
    config.ts                env-driven runtime settings only
    constants/               fixed tuning values, grouped by domain
                             (mime, rasterization, extraction, image, strategy)
    services/
      rasterizer/            PDF (mupdf) and DOCX (canvas) -> page bitmaps
      extraction/            strategies, geometry, ink detection, orchestrator
      ocr/                   Tesseract worker
      image/                 sharp crop / preview / ink helpers
    routes/ middleware/      REST API, upload, error handling
  test/                      vitest unit + supertest integration
client/                      React + Vite + Tailwind UI
  src/
    components/ hooks/ lib/  upload, preview, region cards, crop adjuster, ZIP
    test/                    vitest + testing-library
samples/                     demo PDF/DOCX
Dockerfile, docker-compose.yml
```

Separation of concerns is deliberate: **rasterization**, **region location** (per strategy), and **image production** are independent and individually testable; strategies implement a single `RegionLocator` interface and are resolved from a registry.

---

## Technology choices & trade-offs

- **TypeScript everywhere**, strict mode — one language and shared mental model across the stack.
- **Express** — minimal, ubiquitous, easy to read. A larger app might prefer Fastify/Nest, but Express keeps the surface small and obvious for a focused service.
- **MuPDF (WASM)** for PDF rasterization — bundles its own fonts and renders text **and** vector graphics correctly with **no native dependencies**, so it works identically on macOS and in a slim Docker image. (I started with `pdf-to-img`/`pdfjs` + node-canvas and hit broken base-14 font and `Path2D` rendering in Node — MuPDF avoids both classes of problem.)
- **`@napi-rs/canvas`** for the **DOCX renderer** — there is no LibreOffice/headless-Chrome dependency. `mammoth` extracts the document as HTML blocks, the real Word **section footer** is read from the `.docx` XML, and a small layout engine paints paginated bitmaps. This is more work than shelling out to LibreOffice, but it is self-contained and cross-platform.
- **`sharp`** for cropping/encoding — fast libvips bindings, prebuilt binaries.
- **`tesseract.js`** for OCR — pure WASM, no system Tesseract required.
- **OCR.space** as the "hosted vision API" — genuinely free, returns word-level bounding boxes, and exercises a non-pixel code path.
- **React + Vite + Tailwind** — fast dev loop, small bundle, and Tailwind theme tokens (brand/region colors) keep styling consistent and responsive.
- **Data URLs** for region/preview images — keeps the server stateless (no temp-file storage or cleanup) at the cost of a larger JSON payload, which is fine at this scale.

---

## Assumptions

- "Letterhead" is the top of the **first** page; "footer" is the bottom of the **last** page; "signature" is in the lower part of the **last** page.
- A document has at most one of each region; multi-signature documents return the strongest candidate.
- PDFs are not password protected; rendering is capped at 30 pages and previews at the first 8 pages to bound payloads.
- Word `.doc` (legacy binary) is intentionally rejected with a helpful message — `.docx` and PDF are supported.

---

## Known limitations & what I'd improve with more time

- **Signature detection is heuristic by design.** It finds the strongest stroke-like ink cluster (or an embedded image in DOCX), not a verified signature. On unusual layouts it can still pick the wrong cluster. Next step: train/host a small detector, or use stroke-curvature features to separate handwriting from print more robustly.
- **Heuristic letterhead is positional.** On dense documents with no whitespace gap below the header, it can include the first line or two of the body (the height is capped to a sensible default); the vision/LLM engines handle semantic letterheads better.
- **DOCX rendering is an approximation**, not a pixel-perfect Word layout (fonts, tables, and complex styling are simplified). A LibreOffice-backed converter would be more faithful where that dependency is acceptable.
- **History is in-session only.** Persisting to IndexedDB/localStorage and a server-side job store would survive reloads.
- **Crop adjustment uses the on-screen preview resolution.** Re-cropping server-side from the full-resolution page would yield sharper adjusted output.
- **No authentication or rate limiting** — appropriate for the exercise, required before exposing the hosted/LLM engines publicly.
- **Large/scanned multi-page PDFs** are slower (OCR is the bottleneck); a background queue with progress would improve UX.

---

## Testing

- **Server** (`vitest` + `supertest`): geometry math, the ink-detection pipeline, the text-layout locator, source resolution, the LLM strategy (with a mocked client), and end-to-end API behaviour including the real sample documents and error cases.
- **Client** (`vitest` + Testing Library): formatting/util logic, region cards (detected and empty states), the options bar, and an App-level flow that runs a sample and renders results.

```bash
npm test
```

---

## Deployment

**Single container (simplest).** `docker compose up --build` serves the UI and API together on one origin, so no API URL is needed — the frontend's default `/api` just works.

**Split deploy (frontend and backend on different hosts).** Two settings connect them:

- **Frontend** — set the backend URL at *build time* (Vite inlines it). See [`client/.env.example`](client/.env.example):
  ```bash
  VITE_API_BASE=https://your-backend.example.com/api
  npm run build --workspace client
  ```
- **Backend** — allow the frontend origin via CORS:
  ```bash
  CORS_ORIGIN=https://your-frontend.example.com
  ```

## Configuration

All variables are optional; see [`.env.example`](.env.example).

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4000` | API port. |
| `MAX_UPLOAD_MB` | `20` | Upload size limit. |
| `RENDER_SCALE` | `2` | Rasterization scale (quality vs. speed). |
| `OPENAI_API_KEY` | — | Enables the LLM Vision engine. |
| `OPENAI_MODEL` | `gpt-4o-mini` | Vision model for the LLM engine. |
| `OCR_SPACE_API_KEY` | `helloworld` | Hosted-vision key (public free key by default). |
| `CORS_ORIGIN` | `*` | Allowed frontend origin (set to your UI URL for split deploys). |
| `VITE_API_BASE` | `/api` | **Frontend, build-time:** backend API base URL for split deploys. |
