/** Region of the captured photo that contains the player ID, as ratios of the full image. */
export const ID_CROP_REGION = { xRatio: 0.55, yRatio: 0, widthRatio: 0.45, heightRatio: 0.22 };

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
 * from merging) and returns the longest 9-12 digit run found, or null.
 */
export function extractPlayerId(rawText: string): string | null {
  const digitsAndSpaces = rawText.replace(/[^\d\s]/g, " ");
  const matches = digitsAndSpaces.match(/\d{9,12}/g);
  if (!matches || matches.length === 0) return null;

  return matches.reduce((longest, current) =>
    current.length > longest.length ? current : longest,
  );
}
