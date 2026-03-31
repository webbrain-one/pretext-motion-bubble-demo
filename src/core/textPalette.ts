import type { GridSize } from './frameSampling'
import { prepareWithSegments } from '@chenglou/pretext'

export type TextGridOptions = GridSize & {
  ramp: string
}

export type FontStyleVariant = 'normal' | 'italic'

export type MeasuredGlyph = {
  char: string
  width: number
  brightness: number
  className: string
}

export type MeasuredPaletteOptions = {
  charset: string
  fontSize: number
  fontFamily: string
  fontWeights: number[]
  fontStyles: FontStyleVariant[]
}

export function pickRampCharacter(brightness: number, ramp: string): string {
  if (ramp.length === 0) {
    return ' '
  }

  const clamped = Math.max(0, Math.min(1, brightness))
  const index = Math.min(ramp.length - 1, Math.floor(clamped * ramp.length))
  return ramp[index] ?? ' '
}

export function buildTextRows(brightnessGrid: number[], options: TextGridOptions): string[] {
  const { rows, cols, ramp } = options
  const textRows: string[] = []

  for (let row = 0; row < rows; row++) {
    let text = ''
    for (let col = 0; col < cols; col++) {
      text += pickRampCharacter(brightnessGrid[row * cols + col] ?? 0, ramp)
    }
    textRows.push(text)
  }

  return textRows
}

export function selectBestGlyph(
  glyphs: MeasuredGlyph[],
  input: {
    targetBrightness: number
    targetWidth: number
  },
): MeasuredGlyph {
  const { targetBrightness, targetWidth } = input

  let best = glyphs[0]
  let bestScore = Number.POSITIVE_INFINITY

  for (const glyph of glyphs) {
    const brightnessError = Math.abs(glyph.brightness - targetBrightness) * 2.5
    const widthError = targetWidth <= 0 ? 0 : Math.abs(glyph.width - targetWidth) / targetWidth
    const score = brightnessError + widthError

    if (score < bestScore) {
      bestScore = score
      best = glyph
    }
  }

  if (best === undefined) {
    throw new Error('No glyphs available')
  }

  return best
}

export function createMeasuredGlyphPalette(options: MeasuredPaletteOptions): MeasuredGlyph[] {
  const { charset, fontSize, fontFamily, fontWeights, fontStyles } = options
  const brightnessCanvas = document.createElement('canvas')
  brightnessCanvas.width = 32
  brightnessCanvas.height = 32
  const context = brightnessCanvas.getContext('2d', { willReadFrequently: true })

  if (context === null) {
    throw new Error('Canvas 2D context not available')
  }

  const glyphs: MeasuredGlyph[] = []

  for (const fontStyle of fontStyles) {
    for (const fontWeight of fontWeights) {
      const font = formatFont(fontSize, fontFamily, fontWeight, fontStyle)
      for (const char of charset) {
        if (char === ' ') {
          continue
        }

        const prepared = prepareWithSegments(char, font)
        const width = prepared.widths[0] ?? 0

        if (width <= 0) {
          continue
        }

        glyphs.push({
          char,
          width,
          brightness: estimateGlyphBrightness(context, char, font),
          className: `${weightClass(fontWeight)}${fontStyle === 'italic' ? ' it' : ''}`,
        })
      }
    }
  }

  const maxBrightness = Math.max(...glyphs.map(glyph => glyph.brightness), 1)

  return glyphs.map(glyph => ({
    ...glyph,
    brightness: glyph.brightness / maxBrightness,
  }))
}

export function createBrightnessHtmlLookup(
  glyphs: MeasuredGlyph[],
  options: {
    targetWidth: number
    blankThreshold?: number
    alphaSteps?: number
  },
): string[] {
  const { targetWidth, blankThreshold = 0.035, alphaSteps = 10 } = options
  const lookup: string[] = []

  for (let brightnessByte = 0; brightnessByte < 256; brightnessByte++) {
    const brightness = brightnessByte / 255

    if (brightness < blankThreshold) {
      lookup.push(' ')
      continue
    }

    const glyph = selectBestGlyph(glyphs, {
      targetBrightness: brightness,
      targetWidth,
    })

    const alphaIndex = Math.max(1, Math.min(alphaSteps, Math.round(brightness * alphaSteps)))
    lookup.push(
      `<span class="${glyph.className} a${alphaIndex}">${escapeHtml(glyph.char)}</span>`,
    )
  }

  return lookup
}

export function buildMarkupRows(
  brightnessGrid: number[],
  options: GridSize & {
    lookup: string[]
  },
): string[] {
  const { rows, cols, lookup } = options
  const markupRows: string[] = []

  for (let row = 0; row < rows; row++) {
    let html = ''
    for (let col = 0; col < cols; col++) {
      const brightness = Math.max(0, Math.min(1, brightnessGrid[row * cols + col] ?? 0))
      html += lookup[Math.min(255, Math.round(brightness * 255))] ?? ' '
    }
    markupRows.push(html)
  }

  return markupRows
}

function formatFont(
  fontSize: number,
  fontFamily: string,
  fontWeight: number,
  fontStyle: FontStyleVariant,
): string {
  const italic = fontStyle === 'italic' ? 'italic ' : ''
  return `${italic}${fontWeight} ${fontSize}px ${fontFamily}`
}

function estimateGlyphBrightness(
  context: CanvasRenderingContext2D,
  char: string,
  font: string,
): number {
  const size = context.canvas.width
  context.clearRect(0, 0, size, size)
  context.font = font
  context.fillStyle = '#ffffff'
  context.textBaseline = 'middle'
  context.fillText(char, 1, size / 2)

  const data = context.getImageData(0, 0, size, size).data
  let sum = 0

  for (let index = 3; index < data.length; index += 4) {
    sum += data[index] ?? 0
  }

  return sum / (255 * size * size)
}

function weightClass(weight: number): string {
  if (weight <= 300) {
    return 'w3'
  }

  if (weight <= 600) {
    return 'w6'
  }

  return 'w8'
}

function escapeHtml(char: string): string {
  if (char === '<') {
    return '&lt;'
  }

  if (char === '>') {
    return '&gt;'
  }

  if (char === '&') {
    return '&amp;'
  }

  if (char === '"') {
    return '&quot;'
  }

  return char
}
