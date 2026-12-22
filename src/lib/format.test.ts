import { describe, expect, it } from 'vitest'
import { fmtTick } from './format'
import { axisMeta } from './metrics'

describe('fmtTick', () => {
  it('keeps the short form when it is exact', () => {
    expect([0, 0.005, 0.25, 0.011, 1, 20, 1500].map(fmtTick)).toEqual([
      '0.000', '5e-3', '0.250', '0.011', '1.00', '20.00', '1500',
    ])
  })

  it('adds digits when the short form would misstate the tick', () => {
    expect([0.0015, 0.0045, -0.00135, 0.0165].map(fmtTick)).toEqual([
      '1.5e-3', '4.5e-3', '-1.35e-3', '0.0165',
    ])
  })
})

describe('spot axis format', () => {
  it('stays whole for typical spots and distinguishes low ones', () => {
    const { format } = axisMeta('S')
    expect([40, 65, 160, 0.8, 1.3, 32.5].map(format)).toEqual(['40', '65', '160', '0.8', '1.3', '32.5'])
  })
})
