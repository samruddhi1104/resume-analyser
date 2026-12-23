
import { PDFParse } from "pdf-parse";

export async function extractText(data) {
  const parser = new PDFParse({ data: new Uint8Array(data) });

  try {
    const result = await parser.getText({ pageJoiner: "" });

    const text = result.text
      .replace(/[ \t]+/g, " ")
      .replace(/\n\s*\n+/g, "\n\n")
      .trim();

    // Image-only PDFs give almost no text
    return {
      text,
      pages: result.pages.length,
      scanned: text.replace(/\s/g, "").length < 100
    };
  } finally {
    await parser.destroy();
  }
}
