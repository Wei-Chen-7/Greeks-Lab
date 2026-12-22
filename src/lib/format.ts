/** Format a number to a fixed precision, rendering tiny magnitudes as a clean 0. */
export function fmt(value: number, precision: number): string {
  if (!Number.isFinite(value)) return '—'
  if (Math.abs(value) < Math.pow(10, -precision) / 2) return (0).toFixed(precision)
  return value.toFixed(precision)
}

/**
 * Compact axis tick label for numeric values that can span a wide range. Digits are
 * added only when the short form would misstate the tick (0.0015 is not "2e-3").
 */
export function fmtTick(value: number): string {
  const abs = Math.abs(value)
  const faithful = (label: string) => Math.abs(Number(label) - value) <= abs * 0.005
  if (abs !== 0 && abs < 0.01) {
    const short = [0, 1].map((d) => value.toExponential(d)).find(faithful)
    return short ?? value.toExponential(2)
  }
  if (abs >= 1000) return value.toFixed(0)
  if (abs >= 1) return value.toFixed(2)
  const short = value.toFixed(3)
  return faithful(short) ? short : value.toFixed(4)
}
