import { describe, expect, it } from 'vitest'

import { sampleBrightnessGrid } from './frameSampling'

function rgba(...values: number[]): Uint8ClampedArray {
  return new Uint8ClampedArray(values)
}

describe('sampleBrightnessGrid', () => {
  it('preserves per-cell brightness when image and grid dimensions match', () => {
    const result = sampleBrightnessGrid(
      {
        width: 2,
        height: 2,
        data: rgba(
          0, 0, 0, 255,
          255, 255, 255, 255,
          255, 0, 0, 255,
          0, 0, 255, 255,
        ),
      },
      { rows: 2, cols: 2 },
    )

    expect(result).toHaveLength(4)
    expect(result[0]).toBeCloseTo(0, 5)
    expect(result[1]).toBeCloseTo(1, 5)
    expect(result[2]).toBeCloseTo(0.2126, 4)
    expect(result[3]).toBeCloseTo(0.0722, 4)
  })

  it('averages source pixels when downsampling into a smaller grid', () => {
    const result = sampleBrightnessGrid(
      {
        width: 2,
        height: 2,
        data: rgba(
          0, 0, 0, 255,
          255, 255, 255, 255,
          255, 255, 255, 255,
          255, 255, 255, 255,
        ),
      },
      { rows: 1, cols: 1 },
    )

    expect(result).toEqual([0.75])
  })
})
