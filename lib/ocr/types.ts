export interface OCRResult {
  text: string;
  confidence: number;
}

/**
 * Adapter interface for ID recognition. The default implementation runs
 * fully on-device via Tesseract.js; a server-side provider (Google Cloud
 * Vision, etc.) can be swapped in later by implementing this interface and
 * posting the Blob to an API route instead of running in the browser.
 */
export interface OCRProvider {
  recognize(image: Blob): Promise<OCRResult>;
}
