import type { HorizontalInterval } from './textFlow'

export type VideoMask = {
  width: number
  height: number
  alpha: Uint8ClampedArray
}

export type FrameRect = {
  left: number
  top: number
  width: number
  height: number
}

export function maskFromLuma(
  rgba: Uint8ClampedArray,
  lumaThreshold: number,
): Uint8ClampedArray {
  const alpha = new Uint8ClampedArray(rgba.length / 4)

  for (let index = 0; index < alpha.length; index++) {
    const pixelIndex = index * 4
    const r = rgba[pixelIndex] ?? 0
    const g = rgba[pixelIndex + 1] ?? 0
    const b = rgba[pixelIndex + 2] ?? 0
    const a = (rgba[pixelIndex + 3] ?? 0) / 255
    const luma = ((0.2126 * r) + (0.7152 * g) + (0.0722 * b)) / 255
    const occupancy = Math.max(0, (lumaThreshold - luma) / Math.max(lumaThreshold, 0.0001))
    alpha[index] = Math.round(occupancy * a * 255)
  }

  return alpha
}

export function intervalsForBand(
  mask: VideoMask,
  frame: FrameRect,
  bandTop: number,
  bandBottom: number,
  alphaThreshold: number,
  minColumns: number,
): HorizontalInterval[] {
  const bandStart = Math.max(frame.top, bandTop)
  const bandEnd = Math.min(frame.top + frame.height, bandBottom)

  if (bandEnd <= bandStart || frame.width <= 0 || frame.height <= 0) {
    return []
  }

  const startY = Math.max(0, Math.floor(((bandStart - frame.top) / frame.height) * mask.height))
  const endY = Math.min(mask.height, Math.ceil(((bandEnd - frame.top) / frame.height) * mask.height))

  if (endY <= startY) {
    return []
  }

  const occupied = new Array<boolean>(mask.width).fill(false)

  for (let y = startY; y < endY; y++) {
    const rowOffset = y * mask.width
    for (let x = 0; x < mask.width; x++) {
      if ((mask.alpha[rowOffset + x] ?? 0) >= alphaThreshold) {
        occupied[x] = true
      }
    }
  }

  const intervals: HorizontalInterval[] = []
  let runStart = -1

  for (let x = 0; x < occupied.length; x++) {
    const current = occupied[x] ?? false

    if (current && runStart === -1) {
      runStart = x
      continue
    }

    if (!current && runStart !== -1) {
      if (x - runStart >= minColumns) {
        intervals.push(scaleInterval(runStart, x, mask.width, frame))
      }
      runStart = -1
    }
  }

  if (runStart !== -1 && occupied.length - runStart >= minColumns) {
    intervals.push(scaleInterval(runStart, occupied.length, mask.width, frame))
  }

  return intervals
}

function scaleInterval(
  startColumn: number,
  endColumn: number,
  totalColumns: number,
  frame: FrameRect,
): HorizontalInterval {
  return {
    left: frame.left + (startColumn / totalColumns) * frame.width,
    right: frame.left + (endColumn / totalColumns) * frame.width,
  }
}
