import { toDisplayGreeks } from '../math/blackScholes'
import { positionGreeks, type Leg } from './position'
import type { AxisKey, Params, SeriesPoint } from './types'

/**
 * The span swept by each axis. The default windows follow the spec (spot is
 * 0.4K–1.6K, etc.), but each is widened just enough to always contain the current
 * parameter value — and, for spot, every strike — so the reference markers never
 * slide off the chart.
 */
export function axisRange(axis: AxisKey, params: Params, strikes: number[]): [number, number] {
  switch (axis) {
    case 'S': {
      // A sensible window around the strikes, expanded to keep the markers visible.
      const minK = Math.min(...strikes)
      const maxK = Math.max(...strikes)
      const lo = Math.min(0.4 * minK, 0.9 * params.S)
      const hi = Math.max(1.6 * maxK, 1.1 * params.S)
      return [lo, hi]
    }
    case 'sigma':
      return [0.01, Math.max(1.0, params.sigma * 1.1)]
    case 'T':
      return [1 / 365, Math.max(2, params.T * 1.05)]
  }
}

/**
 * Extra spot samples around each strike, for when the even grid is too coarse.
 *
 * Gamma and vega are bumps centred where d1 = 0, about K·σ·√T wide. At low vol near
 * expiry that is narrower than one grid step, so an even sweep steps right over the
 * peak and the chart shows a fraction of the true height. Returns nothing when the
 * grid already resolves every bump.
 */
function spikeSamples(legs: Leg[], params: Params, [min, max]: [number, number], step: number) {
  const { T, sigma, r, q } = params
  const width = sigma * Math.sqrt(T)
  const out: number[] = []
  for (const { K } of legs) {
    if (step <= (K * width) / 4) continue
    const centre = K * Math.exp(-(r - q + 0.5 * sigma * sigma) * T)
    for (let z = -4; z <= 4; z += 0.25) {
      const x = centre * Math.exp(z * width)
      if (x > min && x < max) out.push(x)
    }
  }
  return out
}

/**
 * Build the chart series by sweeping `axis` across [min, max] in `points` steps,
 * holding every other parameter fixed. Each point carries all metrics for the whole
 * position, already scaled to display conventions, so a single sweep feeds every
 * chart. (The sweep never touches strike, so the legs stay fixed across it.) A spot
 * sweep gains a few extra points when a strike's spike would fall between steps.
 */
export function buildSeries(
  legs: Leg[],
  params: Params,
  axis: AxisKey,
  range: [number, number],
  points = 200,
): SeriesPoint[] {
  const [min, max] = range
  const step = (max - min) / (points - 1)
  const xs = Array.from({ length: points }, (_, i) => min + step * i)
  if (axis === 'S') {
    xs.push(...spikeSamples(legs, params, range, step))
    xs.sort((a, b) => a - b)
  }

  return [...new Set(xs)].map((x) => ({
    x,
    ...toDisplayGreeks(positionGreeks(legs, { ...params, [axis]: x })),
  }))
}
