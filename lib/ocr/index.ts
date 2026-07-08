import { TesseractOCRProvider } from "./tesseract-provider";

export * from "./types";
export * from "./crop";

export const ocrProvider = new TesseractOCRProvider();
