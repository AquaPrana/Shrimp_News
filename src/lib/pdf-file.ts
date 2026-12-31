export type PdfPage = { jpeg: Uint8Array; width: number; height: number };

const A4 = { width: 595.28, height: 841.89 };

/** Builds an A4 PDF in which every page is one full-page JPEG. No library is needed. */
export function buildPdf(pages: PdfPage[], title: string): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const add = (part: string | Uint8Array) => {
    const bytes = typeof part === "string" ? encoder.encode(part) : part;
    chunks.push(bytes);
    length += bytes.length;
  };
  const object = (id: number, ...parts: (string | Uint8Array)[]) => {
    offsets[id] = length;
    add(`${id} 0 obj\n`);
    parts.forEach(add);
    add("\nendobj\n");
  };
  // UTF-16 hex keeps ₹, quotes and Telugu/Hindi letters safe in the document title.
  const titleHex = Array.from({ length: title.length }, (_, i) => title.charCodeAt(i).toString(16).padStart(4, "0")).join("");

  add("%PDF-1.4\n");
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${4 + i * 3} 0 R`).join(" ")}] >>`);
  object(3, `<< /Title <feff${titleHex}> /Producer (Shrimp.News) >>`);
  pages.forEach((page, i) => {
    const id = 4 + i * 3;
    const draw = `q ${A4.width} 0 0 ${A4.height} 0 0 cm /Im Do Q`;
    object(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4.width} ${A4.height}] /Contents ${id + 1} 0 R /Resources << /XObject << /Im ${id + 2} 0 R >> >> >>`);
    object(id + 1, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
    object(
      id + 2,
      `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>\nstream\n`,
      page.jpeg,
      "\nendstream",
    );
  });
  const size = 4 + pages.length * 3;
  const xref = length;
  add(`xref\n0 ${size}\n0000000000 65535 f \n`);
  for (let id = 1; id < size; id++) add(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  add(`trailer\n<< /Size ${size} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);

  const file = new Uint8Array(length);
  let at = 0;
  for (const chunk of chunks) {
    file.set(chunk, at);
    at += chunk.length;
  }
  return file;
}
