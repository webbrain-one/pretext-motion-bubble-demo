export type FramePixels = {
  width: number
  height: number
  data: Uint8ClampedArray
}

export type GridSize = {
  rows: number
  cols: number
}

export function sampleBrightnessGrid(frame: FramePixels, grid: GridSize): number[] {
  const { width, height, data } = frame
  const { rows, cols } = grid

  if (width <= 0 || height <= 0 || rows <= 0 || cols <= 0) {
    return []
  }

  const sums = new Array<number>(rows * cols).fill(0)
  const counts = new Array<number>(rows * cols).fill(0)

  for (let y = 0; y < height; y++) {
    const row = Math.min(rows - 1, Math.floor((y / height) * rows))
    for (let x = 0; x < width; x++) {
      const col = Math.min(cols - 1, Math.floor((x / width) * cols))
      const cellIndex = row * cols + col
      const pixelIndex = (y * width + x) * 4
      const r = data[pixelIndex] ?? 0
      const g = data[pixelIndex + 1] ?? 0
      const b = data[pixelIndex + 2] ?? 0
      const alpha = (data[pixelIndex + 3] ?? 0) / 255
      const brightness = ((0.2126 * r) + (0.7152 * g) + (0.0722 * b)) / 255 * alpha

      sums[cellIndex] += brightness
      counts[cellIndex] += 1
    }
  }

  return sums.map((sum, index) => {
    const count = counts[index]
    const value = count === 0 ? 0 : sum / count
    return Math.round(value * 1_000_000) / 1_000_000
  })
}
