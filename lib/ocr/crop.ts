/**
 * Region of the captured photo that contains the player ID, as ratios of
 * the full image. Kept slightly inset from the frame edges — a crop that
 * touches the top/right border tends to catch partial glyphs or the card's
 * edge, which Tesseract (digit-whitelisted) misreads as extra digits.
 */
export const ID_CROP_REGION = { xRatio: 0.56, yRatio: 0.03, widthRatio: 0.4, heightRatio: 0.16 };

/** Player IDs on this tournament's cards are always exactly this many digits. */
export const PLAYER_ID_LENGTH = 9;

export function cropTopRight(source: HTMLCanvasElement): HTMLCanvasElement {
  const { xRatio, yRatio, widthRatio, heightRatio } = ID_CROP_REGION;
  const sx = source.width * xRatio;
  const sy = source.height * yRatio;
  const sw = source.width * widthRatio;
  const sh = source.height * heightRatio;

  const cropped = document.createElement("canvas");
  cropped.width = sw;
  cropped.height = sh;

  const ctx = cropped.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is not available");
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);

  return cropped;
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Canvasから画像を生成できませんでした"));
    }, "image/png");
  });
}

/**
 * Strips everything but digits (and whitespace, to keep separate numbers
 * from merging) and returns the first exact PLAYER_ID_LENGTH-digit run
 * found, or null. Matching a fixed length (rather than a range) means a
 * stray misread digit tacked onto the end of the real ID no longer gets
 * absorbed into the result.
 */
export function extractPlayerId(rawText: string): string | null {
  const digitsAndSpaces = rawText.replace(/[^\d\s]/g, " ");
  const match = digitsAndSpaces.match(new RegExp(`\\d{${PLAYER_ID_LENGTH}}`));
  return match?.[0] ?? null;
}
