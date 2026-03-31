import { describe, expect, it } from 'vitest'

import { intervalsForBand, maskFromLuma } from './videoMask'

describe('maskFromLuma', () => {
  it('treats darker pixels as stronger occupancy', () => {
    const mask = maskFromLuma(
      new Uint8ClampedArray([
        0, 0, 0, 255,
        255, 255, 255, 255,
      ]),
      0.72,
    )

    expect(mask[0]).toBeGreaterThan(200)
    expect(mask[1]).toBe(0)
  })
})

describe('intervalsForBand', () => {
  it('extracts horizontal intervals for occupied pixels within a band', () => {
    const mask = new Uint8ClampedArray([
      0, 255, 255, 0,
      0, 255, 255, 0,
      0, 0, 0, 0,
      255, 255, 0, 0,
    ])

    const intervals = intervalsForBand(
      {
        width: 4,
        height: 4,
        alpha: mask,
      },
      {
        left: 100,
        top: 50,
        width: 80,
        height: 80,
      },
      50,
      90,
      64,
      1,
    )

    expect(intervals).toEqual([
      { left: 120, right: 160 },
    ])
  })

  it('returns no intervals when the band is outside the mask frame', () => {
    const intervals = intervalsForBand(
      {
        width: 4,
        height: 4,
        alpha: new Uint8ClampedArray(16),
      },
      {
        left: 100,
        top: 50,
        width: 80,
        height: 80,
      },
      150,
      180,
      32,
      1,
    )

    expect(intervals).toEqual([])
  })
})
