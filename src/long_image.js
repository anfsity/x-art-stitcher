export const LONG_IMAGE_MIN_RATIO = 2.3;
export const LONG_IMAGE_MIN_HEIGHT = 360;

/**
 * Determine whether an image has a tall vertical aspect ratio that benefits
 * from top-aligned previewing and width-fitted vertical reading mode.
 */
export function isLongVerticalImage(width, height) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return false;
  }
  return height >= LONG_IMAGE_MIN_HEIGHT && height / width >= LONG_IMAGE_MIN_RATIO;
}

export function computeFitScale(imgW, imgH, viewW, viewH, padX = 48, padY = 32) {
  const availW = Math.max(100, (Number(viewW) || 1000) - padX);
  const availH = Math.max(100, (Number(viewH) || 700) - padY);
  const w = Math.max(1, Number(imgW) || 1);
  const h = Math.max(1, Number(imgH) || 1);
  return Math.min(1, availW / w, availH / h);
}

/**
 * Compute a comfortable initial reading scale for tall vertical images:
 * - Narrow mobile screenshots stay at 1:1 (never upscaled past 1.0 to avoid blur).
 * - Wide high-resolution strips scale into a centered reading column that fits
 *   horizontally without panning while keeping generous vertical context.
 */
export function computeSmartReadScale(imgW, imgH, viewW, viewH, padX = 48) {
  const safeImgW = Math.max(1, Number(imgW) || 1);
  const safeViewW = Math.max(240, Number(viewW) || 1200);
  const usableW = Math.max(200, safeViewW - padX);
  const comfortableMaxW = Math.min(
    usableW,
    Math.max(920, Math.min(1280, Math.round(safeViewW * 0.72))),
  );
  return Math.min(1, comfortableMaxW / safeImgW);
}

/**
 * Auto-enter Reading Mode only for tall images whose smart reading scale
 * meaningfully enlarges them past whole-screen fit and overflows vertically.
 */
export function shouldAutoOpenReadMode(imgW, imgH, viewW, viewH) {
  if (!isLongVerticalImage(imgW, imgH)) return false;
  const readScale = computeSmartReadScale(imgW, imgH, viewW, viewH);
  const fitScale = computeFitScale(imgW, imgH, viewW, viewH);
  return readScale > fitScale * 1.15 && imgH * readScale > viewH * 1.05;
}

/**
 * Convert a viewport-local point (anchorX, anchorY) into normalized image
 * coordinates (relX, relY) so zooming can preserve the exact focal point.
 */
export function computeImageFocalRatio({
  imgLeftInContent,
  imgTopInContent,
  imgWidth,
  imgHeight,
  scrollLeft,
  scrollTop,
  anchorX,
  anchorY,
}) {
  return {
    relX: (scrollLeft + anchorX - imgLeftInContent) / Math.max(1, imgWidth),
    relY: (scrollTop + anchorY - imgTopInContent) / Math.max(1, imgHeight),
  };
}

export function computeAnchoredScrollPosition({
  imgLeftInContent,
  imgTopInContent,
  imgWidth,
  imgHeight,
  relX,
  relY,
  anchorX,
  anchorY,
}) {
  return {
    scrollLeft: imgLeftInContent + relX * imgWidth - anchorX,
    scrollTop: imgTopInContent + relY * imgHeight - anchorY,
  };
}
