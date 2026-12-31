import { originalImage } from "@/lib/image-props";
import { buildPdf, type PdfPage } from "@/lib/pdf-file";

type Block = { text: string; style: keyof typeof STYLES } | { image: string };

// A4 at 150 dots per inch.
const PAGE = { width: 1240, height: 1754, margin: 110, bottom: 1620 };
const STYLES = {
  label: { size: 22, weight: 700, line: 32, before: 0, color: "#9b2d23", indent: 0 },
  title: { size: 50, weight: 700, line: 62, before: 8, color: "#10212e", indent: 0 },
  heading: { size: 32, weight: 700, line: 44, before: 34, color: "#10212e", indent: 0 },
  body: { size: 25, weight: 400, line: 39, before: 20, color: "#26323b", indent: 0 },
  item: { size: 25, weight: 400, line: 39, before: 10, color: "#26323b", indent: 32 },
  note: { size: 20, weight: 400, line: 30, before: 14, color: "#5b6872", indent: 0 },
};
/** Parts of the page that are not the article itself. */
const SKIP =
  ".crumbs, .article-tags, .story-credit a, .telaqua-inline-ad, .telaqua-side-ad, .rule-section, .sign-up, form, button, nav, script, style, noscript, svg, iframe, video, audio, [hidden], [aria-hidden='true']";

const clean = (text: string | null) => (text || "").replace(/\s+/g, " ").trim();

/** Reads the open article in page order: headings, paragraphs, list items, table rows, photos. */
function readArticle(root: Element): Block[] {
  const blocks: Block[] = [];
  const styleFor = (element: Element): keyof typeof STYLES => {
    if (element.closest(".article-heading .label")) return "label";
    if (element.matches("h1, .article-heading h2")) return "title";
    if (element.closest("h2, h3, h4, h5, h6")) return "heading";
    if (element.closest(".story-credit, figcaption")) return "note";
    return element.closest("li") ? "item" : "body";
  };
  const push = (value: string | null, element: Element) => {
    const text = clean(value);
    if (text) blocks.push({ text, style: styleFor(element) });
  };
  const visit = (element: Element) => {
    if (element.matches(SKIP) || getComputedStyle(element).display === "none") return;
    if (element instanceof HTMLImageElement) {
      if (element.currentSrc || element.src) blocks.push({ image: element.currentSrc || element.src });
      return;
    }
    if (element.tagName === "TR") {
      push([...element.children].map((cell) => clean((cell as HTMLElement).innerText)).join("  |  "), element);
      return;
    }
    const hasBlocks = [...element.querySelectorAll("*")].some(
      (child) => child.tagName === "IMG" || !/^(inline|contents|none)/.test(getComputedStyle(child).display),
    );
    if (!hasBlocks) {
      push((element as HTMLElement).innerText, element);
      return;
    }
    let loose = "";
    for (const node of element.childNodes) {
      const inline =
        node instanceof Element && !node.querySelector("img") && node.tagName !== "IMG" && getComputedStyle(node).display === "inline";
      if (node.nodeType === Node.TEXT_NODE || inline) {
        loose += node.textContent;
        continue;
      }
      push(loose, element);
      loose = "";
      if (node instanceof Element) visit(node);
    }
    push(loose, element);
  };
  visit(root);
  return blocks;
}

/** Photos are stored on another host, so they are read through this site's own image route. */
async function loadImage(source: string): Promise<ImageBitmap | null> {
  try {
    const url = new URL(source, window.location.href);
    // The page may show a small copy of the photo; the PDF takes a larger one.
    const original = originalImage(url.href);
    const photo = original ?? url.href;
    const direct = !original && (url.origin === window.location.origin || !url.protocol.startsWith("http"));
    const response = await fetch(direct ? photo : `/_next/image?url=${encodeURIComponent(photo)}&w=1200&q=75`);
    return response.ok ? await createImageBitmap(await response.blob()) : null;
  } catch {
    return null; // A missing photo must not stop the download.
  }
}

function wrap(context: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let line = "";
  for (let word of text.split(" ")) {
    if (line && context.measureText(`${line} ${word}`).width > width) {
      lines.push(line);
      line = "";
    }
    // Break anything wider than the page, such as a long web address.
    while (!line && context.measureText(word).width > width) {
      let end = word.length - 1;
      while (end > 1 && context.measureText(word.slice(0, end)).width > width) end--;
      lines.push(word.slice(0, end));
      word = word.slice(end);
    }
    line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

/** Saves the open article as a PDF file. Returns false when this page has no article. */
export async function downloadArticlePdf(title: string, url: string): Promise<boolean> {
  const root = document.querySelector(".site-content .article-column");
  if (!root) return false;
  const blocks = readArticle(root);
  if (!blocks.some((block) => "text" in block)) return false;
  // Use the site font when it is loaded, but never let it hold up the download.
  await Promise.race([document.fonts.ready, new Promise((resolve) => window.setTimeout(resolve, 2000))]);
  const photos = new Map<string, ImageBitmap | null>();
  await Promise.all(
    blocks.map(async (block) => {
      if ("image" in block) photos.set(block.image, await loadImage(block.image));
    }),
  );

  const family = getComputedStyle(root).fontFamily || "sans-serif";
  const width = PAGE.width - PAGE.margin * 2;
  const canvases: HTMLCanvasElement[] = [];
  let context!: CanvasRenderingContext2D;
  let y = 0;
  const newPage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = PAGE.width;
    canvas.height = PAGE.height;
    const next = canvas.getContext("2d");
    if (!next) throw new Error("Canvas is not available");
    context = next;
    context.fillStyle = "#fff";
    context.fillRect(0, 0, PAGE.width, PAGE.height);
    context.textBaseline = "top";
    canvases.push(canvas);
    y = PAGE.margin;
  };
  newPage();

  blocks.forEach((block, index) => {
    if ("image" in block) {
      const photo = photos.get(block.image);
      if (!photo || photo.width < 80) return;
      const scale = Math.min(width / photo.width, 760 / photo.height);
      const height = photo.height * scale;
      if (y + 24 + height > PAGE.bottom) newPage();
      else y += 24;
      context.drawImage(photo, PAGE.margin + (width - photo.width * scale) / 2, y, photo.width * scale, height);
      y += height + 10;
      return;
    }
    const style = STYLES[block.style];
    const applyStyle = () => {
      context.font = `${style.weight} ${style.size}px ${family}`;
      context.fillStyle = style.color;
    };
    applyStyle();
    const lines = wrap(context, block.text, width - style.indent);
    if (y > PAGE.margin) y += style.before;
    // Keep a heading together with the first lines of the text below it.
    if (block.style === "heading" && index < blocks.length - 1 && y + lines.length * style.line + 100 > PAGE.bottom) newPage();
    lines.forEach((line, i) => {
      if (y + style.line > PAGE.bottom) newPage();
      applyStyle();
      if (block.style === "item" && i === 0) context.fillText("•", PAGE.margin + 6, y);
      context.fillText(line, PAGE.margin + style.indent, y);
      y += style.line;
    });
  });

  const pages: PdfPage[] = [];
  for (const [i, canvas] of canvases.entries()) {
    const footer = canvas.getContext("2d")!;
    footer.font = `400 18px ${family}`;
    footer.fillStyle = "#5b6872";
    const count = `${i + 1} / ${canvases.length}`;
    footer.fillText(count, PAGE.width - PAGE.margin - footer.measureText(count).width, 1665);
    wrap(footer, url, width - 120).slice(0, 2).forEach((line, n) => footer.fillText(line, PAGE.margin, 1665 + n * 24));
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
    if (!blob) throw new Error("The page could not be created");
    pages.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), width: canvas.width, height: canvas.height });
  }

  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([buildPdf(pages, title)], { type: "application/pdf" }));
  link.download = `${window.location.pathname.split("/").filter(Boolean).pop() || "shrimp-news"}.pdf`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  return true;
}
