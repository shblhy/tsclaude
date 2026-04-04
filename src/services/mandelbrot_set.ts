/**
 * Mandelbrot Set and Julia Set fractal computation
 * z_{n+1} = z_n^2 + c, diverges if |z| > 2
 */

/**
 * Compute number of iterations before escape for Mandelbrot set
 * c = (cx, cy), starting from z = 0
 * Returns maxIter if point is in the set
 */
export function mandelbrotIterations(cx: number, cy: number, maxIter = 256): number {
  let zx = 0, zy = 0;
  for (let i = 0; i < maxIter; i++) {
    const zx2 = zx * zx, zy2 = zy * zy;
    if (zx2 + zy2 > 4) return i;
    zy = 2 * zx * zy + cy;
    zx = zx2 - zy2 + cx;
  }
  return maxIter;
}

/**
 * Test if a complex number c = (cx, cy) is in the Mandelbrot set
 */
export function isMandelbrot(cx: number, cy: number, maxIter = 256): boolean {
  return mandelbrotIterations(cx, cy, maxIter) === maxIter;
}

/**
 * Generate ASCII art of Mandelbrot set
 * @param width - number of columns
 * @param height - number of rows
 * @param xMin - real axis minimum (default -2.5)
 * @param xMax - real axis maximum (default 1.0)
 * @param yMin - imaginary axis minimum (default -1.2)
 * @param yMax - imaginary axis maximum (default 1.2)
 */
export function mandelbrotAscii(
  width: number,
  height: number,
  xMin = -2.5,
  xMax = 1.0,
  yMin = -1.2,
  yMax = 1.2,
  maxIter = 64,
  chars = " .:-=+*#@"
): string[] {
  const rows: string[] = [];
  for (let row = 0; row < height; row++) {
    const cy = yMin + (row / (height - 1)) * (yMax - yMin);
    let line = "";
    for (let col = 0; col < width; col++) {
      const cx = xMin + (col / (width - 1)) * (xMax - xMin);
      const iters = mandelbrotIterations(cx, cy, maxIter);
      const idx = iters === maxIter ? chars.length - 1 : Math.floor((iters / maxIter) * (chars.length - 1));
      line += chars[idx];
    }
    rows.push(line);
  }
  return rows;
}

/**
 * Julia set iteration count for z = (zx, zy) with constant c = (cx, cy)
 * z_{n+1} = z_n^2 + c
 */
export function juliaIterations(
  zx: number, zy: number,
  cx: number, cy: number,
  maxIter = 256
): number {
  for (let i = 0; i < maxIter; i++) {
    const zx2 = zx * zx, zy2 = zy * zy;
    if (zx2 + zy2 > 4) return i;
    zy = 2 * zx * zy + cy;
    zx = zx2 - zy2 + cx;
  }
  return maxIter;
}
