import { createWorker, PSM, type Worker } from "tesseract.js";
import type { OCRProvider, OCRResult } from "./types";

/**
 * Runs entirely in the browser (WASM); no server round-trip or API key
 * needed. The worker is created lazily and reused across calls — the entry
 * screen scans continuously while the camera is live, and re-creating a
 * worker per frame (WASM + language data init) would be far too slow.
 */
export class TesseractOCRProvider implements OCRProvider {
  private workerPromise: Promise<Worker> | null = null;

  private getWorker(): Promise<Worker> {
    if (!this.workerPromise) {
      this.workerPromise = createWorker("eng").then(async (worker) => {
        await worker.setParameters({
          tessedit_char_whitelist: "0123456789",
          // The crop is a single short line of digits; the default
          // full-page segmentation tends to pick up border/edge artifacts
          // as spurious extra "digits" once whitelisted to digits only.
          tessedit_pageseg_mode: PSM.SINGLE_LINE,
        });
        return worker;
      });
    }
    return this.workerPromise;
  }

  async recognize(image: Blob): Promise<OCRResult> {
    const worker = await this.getWorker();
    const {
      data: { text, confidence },
    } = await worker.recognize(image);
    return { text, confidence };
  }

  async terminate(): Promise<void> {
    if (!this.workerPromise) return;
    const worker = await this.workerPromise;
    this.workerPromise = null;
    await worker.terminate();
  }
}
