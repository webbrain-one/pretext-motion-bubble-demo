import { describe, expect, it } from 'vitest'

import { carveTextLineSlots, circleIntervalForBand } from './textFlow'

describe('circleIntervalForBand', () => {
  it('returns the blocked horizontal interval when a circular obstacle intersects a line band', () => {
    const interval = circleIntervalForBand(
      { cx: 100, cy: 100, r: 40, hPad: 10, vPad: 4 },
      90,
      110,
    )

    expect(interval).not.toBeNull()
    expect(interval?.left).toBeLessThan(70)
    expect(interval?.right).toBeGreaterThan(130)
  })

  it('returns null when the band does not intersect the obstacle', () => {
    const interval = circleIntervalForBand(
      { cx: 100, cy: 100, r: 20, hPad: 0, vPad: 0 },
      150,
      170,
    )

    expect(interval).toBeNull()
  })
})

describe('carveTextLineSlots', () => {
  it('subtracts blocked intervals from a base slot and keeps only usable widths', () => {
    const slots = carveTextLineSlots(
      { left: 0, right: 300 },
      [
        { left: 60, right: 120 },
        { left: 180, right: 240 },
      ],
      30,
    )

    expect(slots).toEqual([
      { left: 0, right: 60 },
      { left: 120, right: 180 },
      { left: 240, right: 300 },
    ])
  })

  it('drops narrow fragments after carving', () => {
    const slots = carveTextLineSlots(
      { left: 0, right: 120 },
      [{ left: 20, right: 100 }],
      25,
    )

    expect(slots).toEqual([])
  })
})
