import { describe, expect, it } from 'vitest'

import {
  buildTextRows,
  pickRampCharacter,
  selectBestGlyph,
  type MeasuredGlyph,
} from './textPalette'

describe('pickRampCharacter', () => {
  it('maps darker values to lighter glyphs and brighter values to denser glyphs', () => {
    const ramp = ' .#'

    expect(pickRampCharacter(0, ramp)).toBe(' ')
    expect(pickRampCharacter(0.49, ramp)).toBe('.')
    expect(pickRampCharacter(1, ramp)).toBe('#')
  })
})

describe('buildTextRows', () => {
  it('converts a flat brightness grid into fixed-width text rows', () => {
    const rows = buildTextRows([0, 0.5, 1, 0.25], {
      rows: 2,
      cols: 2,
      ramp: ' .#',
    })

    expect(rows).toEqual([' .', '# '])
  })
})

describe('selectBestGlyph', () => {
  it('balances brightness match with width match', () => {
    const glyphs: MeasuredGlyph[] = [
      { char: '.', width: 5, brightness: 0.5, className: 'mid' },
      { char: '&', width: 10, brightness: 0.55, className: 'wide' },
      { char: '#', width: 10, brightness: 1, className: 'dense' },
    ]

    const glyph = selectBestGlyph(glyphs, {
      targetBrightness: 0.55,
      targetWidth: 10,
    })

    expect(glyph.char).toBe('&')
  })
})
