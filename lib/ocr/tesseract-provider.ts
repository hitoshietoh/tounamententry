import { createWorker } from "tesseract.js";
import type { OCRProvider, OCRResult } from "./types";

/** Runs entirely in the browser (WASM); no server round-trip or API key needed. */
export class TesseractOCRProvider implements OCRProvider {
  async recognize(image: Blob): Promise<OCRResult> {
    const worker = await createWorker("eng");
    try {
      await worker.setParameters({ tessedit_char_whitelist: "0123456789" });
      const {
        data: { text, confidence },
      } = await worker.recognize(image);
      return { text, confidence };
    } finally {
      await worker.terminate();
    }
  }
}
