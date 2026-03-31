export type HorizontalInterval = {
  left: number
  right: number
}

export type CircleObstacle = {
  cx: number
  cy: number
  r: number
  hPad: number
  vPad: number
}

export function circleIntervalForBand(
  obstacle: CircleObstacle,
  bandTop: number,
  bandBottom: number,
): HorizontalInterval | null {
  const top = bandTop - obstacle.vPad
  const bottom = bandBottom + obstacle.vPad

  if (top >= obstacle.cy + obstacle.r || bottom <= obstacle.cy - obstacle.r) {
    return null
  }

  const minDy = obstacle.cy >= top && obstacle.cy <= bottom
    ? 0
    : obstacle.cy < top
      ? top - obstacle.cy
      : obstacle.cy - bottom

  if (minDy >= obstacle.r) {
    return null
  }

  const maxDx = Math.sqrt((obstacle.r * obstacle.r) - (minDy * minDy))
  return {
    left: obstacle.cx - maxDx - obstacle.hPad,
    right: obstacle.cx + maxDx + obstacle.hPad,
  }
}

export function carveTextLineSlots(
  base: HorizontalInterval,
  blocked: HorizontalInterval[],
  minSlotWidth: number,
): HorizontalInterval[] {
  let slots: HorizontalInterval[] = [base]

  for (const interval of blocked) {
    const next: HorizontalInterval[] = []

    for (const slot of slots) {
      if (interval.right <= slot.left || interval.left >= slot.right) {
        next.push(slot)
        continue
      }

      if (interval.left > slot.left) {
        next.push({ left: slot.left, right: interval.left })
      }

      if (interval.right < slot.right) {
        next.push({ left: interval.right, right: slot.right })
      }
    }

    slots = next
  }

  return slots.filter(slot => slot.right - slot.left >= minSlotWidth)
}
