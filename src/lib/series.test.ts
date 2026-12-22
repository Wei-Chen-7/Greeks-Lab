import { describe, expect, it } from 'vitest'
import { blackScholes } from '../math/blackScholes'
import { buildLegs } from './position'
import { axisRange, buildSeries } from './series'
import type { AxisKey, Params } from './types'

const market: Params = { S: 100, K: 100, T: 1, sigma: 0.2, r: 0.05, q: 0 }

function sweep(params: Params, axis: AxisKey = 'S', K2?: number) {
  const legs = buildLegs(K2 === undefined ? 'single' : 'vertical', 'call', params.K, K2 ?? 0)
  return buildSeries(legs, params, axis, axisRange(axis, params, legs.map((l) => l.K)), 200)
}

describe('buildSeries', () => {
  it('is a plain 200-point sweep when the grid resolves the curves', () => {
    for (const axis of ['S', 'sigma', 'T'] as const) expect(sweep(market, axis)).toHaveLength(200)
  })

  it('plots the full gamma and vega peaks at low vol near expiry', () => {
    for (const sigma of [0.01, 0.05, 0.1]) {
      const params = { ...market, sigma, T: 0.01 }
      const atm = blackScholes(params, 'call')
      const data = sweep(params)
      expect(Math.max(...data.map((p) => p.gamma))).toBeGreaterThan(0.99 * atm.gamma)
      expect(Math.max(...data.map((p) => p.vega))).toBeGreaterThan((0.99 * atm.vega) / 100)
    }
  })

  it('resolves the spike of each spread leg', () => {
    const params = { ...market, sigma: 0.01, T: 0.01 }
    const gammas = sweep(params, 'S', 120).map((p) => p.gamma)
    const at = (K: number) => blackScholes({ ...params, S: K, K }, 'call').gamma
    expect(Math.max(...gammas)).toBeGreaterThan(0.99 * at(100))
    expect(Math.min(...gammas)).toBeLessThan(-0.99 * at(120))
  })

  it('keeps x strictly increasing and inside the range, even with equal strikes', () => {
    const data = sweep({ ...market, sigma: 0.01, T: 0.01 }, 'S', 100)
    expect(data[0].x).toBe(40)
    expect(data[data.length - 1].x).toBeCloseTo(160, 10)
    for (let i = 1; i < data.length; i++) expect(data[i].x).toBeGreaterThan(data[i - 1].x)
  })
})
