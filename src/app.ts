import './styles.css'
import {
  layoutNextLine,
  prepareWithSegments,
  type LayoutCursor,
  type PreparedTextWithSegments,
} from '@chenglou/pretext'
import { DEMO_CONFIG } from './core/demoConfig'
import { carveTextLineSlots } from './core/textFlow'
import { intervalsForBand, maskFromLuma, type FrameRect } from './core/videoMask'

type PositionedLine = {
  left: number
  top: number
  text: string
}

const app = document.querySelector<HTMLDivElement>('#app')

if (app === null) {
  throw new Error('App root not found')
}

document.documentElement.dataset.theme = DEMO_CONFIG.theme.surfaceMode
document.documentElement.style.setProperty('--motion-font-family', DEMO_CONFIG.typography.bodyFontFamily)
document.documentElement.style.setProperty('--motion-font-size', `${DEMO_CONFIG.typography.bodyFontSize}px`)
document.documentElement.style.setProperty('--motion-line-height', `${DEMO_CONFIG.typography.lineHeight}px`)
document.documentElement.style.setProperty('--stage-min-height', `${DEMO_CONFIG.stage.minHeight}px`)

app.innerHTML = `
  <main class="shell">
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">${DEMO_CONFIG.copy.eyebrow}</p>
        <h1>${DEMO_CONFIG.copy.heroTitle}</h1>
        <p class="hero-body">${DEMO_CONFIG.copy.heroBody}</p>
        <div class="chip-row">
          ${DEMO_CONFIG.copy.capabilityBullets
            .map(item => `<span class="info-chip">${item}</span>`)
            .join('')}
        </div>
      </div>
      <div class="hero-meta">
        <div class="status-pill" id="mode-pill">Booting</div>
        <div class="info-panel">
          <p class="info-panel-label">${DEMO_CONFIG.preview.stageLabel}</p>
          <ul class="info-list">
            ${DEMO_CONFIG.preview.notes.map(item => `<li>${item}</li>`).join('')}
          </ul>
        </div>
      </div>
    </section>

    <section class="preview-grid">
      <section class="chat">
        <div class="chat-header">
          <div>
            <p class="eyebrow">Skill Prototype</p>
            <h2>Pretext Motion Bubble</h2>
          </div>
        </div>

        <article class="message user-message">
          <div class="avatar user-avatar">U</div>
          <div class="bubble user-bubble">
            ${DEMO_CONFIG.prompt}
          </div>
        </article>

        <article class="message assistant-message">
          <div class="avatar assistant-avatar">A</div>
          <div class="bubble assistant-bubble">
            <div class="bubble-head">
              <div>
                <p class="bubble-label">assistant</p>
                <p class="bubble-title">${DEMO_CONFIG.copy.title}</p>
              </div>
              <div class="stream-indicator">
                <span class="stream-dot"></span>
                <span id="status-text">Preparing text metrics…</span>
              </div>
            </div>

            <p class="assistant-summary">${DEMO_CONFIG.copy.subtitle}</p>

            <div class="reflow-frame">
              <div class="reflow-stage" id="reflow-stage">
                <canvas class="subject-canvas" id="subject-canvas"></canvas>
                <div class="line-layer" id="line-layer"></div>
              </div>
            </div>

            <div class="bubble-foot">
              <div class="stats-grid">
                <div class="stat-chip"><span class="stat-key">mode</span><span class="stat-value" id="stat-mode">booting</span></div>
                <div class="stat-chip"><span class="stat-key">lines</span><span class="stat-value" id="stat-lines">0</span></div>
                <div class="stat-chip"><span class="stat-key">reflow</span><span class="stat-value" id="stat-reflow">0ms</span></div>
                <div class="stat-chip"><span class="stat-key">source</span><span class="stat-value">${DEMO_CONFIG.asset.label}</span></div>
              </div>
            </div>
          </div>
        </article>
      </section>

      <aside class="sidebar">
        <div class="info-panel sidebar-panel">
          <p class="info-panel-label">What This Proves</p>
          <ul class="info-list strong-list">
            <li>视频主体可以直接成为正文排版的动态障碍物。</li>
            <li>文字每一帧都在重新分配行内可用空间。</li>
            <li>这套引擎之后可以接到真实消息气泡渲染层。</li>
          </ul>
        </div>

        <div class="info-panel sidebar-panel">
          <p class="info-panel-label">Next Track</p>
          <ul class="info-list">
            <li>把当前 reflow engine 抽成独立模块。</li>
            <li>在你的项目里只对指定 agent 助手启用特殊消息渲染。</li>
            <li>保留普通 bubble 作为失败回退。</li>
          </ul>
        </div>
      </aside>
    </section>
  </main>
`

const stage = required<HTMLDivElement>('#reflow-stage')
const subjectCanvas = required<HTMLCanvasElement>('#subject-canvas')
const lineLayer = required<HTMLDivElement>('#line-layer')
const statusText = required<HTMLSpanElement>('#status-text')
const modePill = required<HTMLDivElement>('#mode-pill')
const statMode = required<HTMLSpanElement>('#stat-mode')
const statLines = required<HTMLSpanElement>('#stat-lines')
const statReflow = required<HTMLSpanElement>('#stat-reflow')

const linePool: HTMLDivElement[] = []
ensureLinePool(96)

let stageWidth = 0
let stageHeight = 0
let preparedBody: PreparedTextWithSegments | null = null
let lastSignature = ''

const bodyFont = `${DEMO_CONFIG.typography.bodyFontSize}px ${DEMO_CONFIG.typography.bodyFontFamily}`
const sourceVideo = document.createElement('video')
sourceVideo.src = DEMO_CONFIG.asset.src
sourceVideo.muted = true
sourceVideo.loop = true
sourceVideo.playsInline = true
sourceVideo.autoplay = true
sourceVideo.preload = 'auto'

const sourceCanvas = document.createElement('canvas')
sourceCanvas.width = DEMO_CONFIG.video.maskWidth
sourceCanvas.height = DEMO_CONFIG.video.maskHeight
const sourceContext = requiredCanvasContext(sourceCanvas)

subjectCanvas.width = DEMO_CONFIG.video.maskWidth
subjectCanvas.height = DEMO_CONFIG.video.maskHeight
const subjectContext = requiredCanvasContext(subjectCanvas)

const resizeObserver = new ResizeObserver(entries => {
  const entry = entries[0]
  if (entry === undefined) {
    return
  }

  stageWidth = Math.round(entry.contentRect.width)
  stageHeight = Math.round(entry.contentRect.height)
})
resizeObserver.observe(stage)

void boot()

async function boot(): Promise<void> {
  await document.fonts.ready
  await loadVideo(sourceVideo)
  preparedBody = prepareWithSegments(DEMO_CONFIG.copy.body, bodyFont)
  sourceVideo.defaultPlaybackRate = DEMO_CONFIG.video.playbackRate
  sourceVideo.playbackRate = DEMO_CONFIG.video.playbackRate
  await sourceVideo.play()
  modePill.textContent = 'video silhouette reflow'
  statMode.textContent = 'pretext + video mask'
  statusText.textContent = 'Animating CXK squeeze field…'
  requestAnimationFrame(tick)
}

function tick(): void {
  requestAnimationFrame(tick)

  if (
    preparedBody === null ||
    stageWidth === 0 ||
    stageHeight === 0 ||
    sourceVideo.readyState < HTMLMediaElement.HAVE_CURRENT_DATA
  ) {
    return
  }

  const frameRect = computeVideoFrameRect(stageWidth, stageHeight)
  const mask = sampleVideoMask()
  const startedAt = performance.now()
  const lines = layoutBody(preparedBody, stageWidth, stageHeight, mask, frameRect)
  const reflowTime = performance.now() - startedAt

  renderSubjectFrame(frameRect)
  renderLines(lines)
  statLines.textContent = String(lines.length)
  statReflow.textContent = `${reflowTime.toFixed(2)}ms`
}

function layoutBody(
  prepared: PreparedTextWithSegments,
  width: number,
  height: number,
  mask: Uint8ClampedArray,
  frameRect: FrameRect,
): PositionedLine[] {
  let cursor: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 }
  let lineTop = DEMO_CONFIG.stage.paddingTop
  let exhausted = false
  const lines: PositionedLine[] = []

  while (lineTop + DEMO_CONFIG.typography.lineHeight <= height - DEMO_CONFIG.stage.paddingBottom && !exhausted) {
    const blocked = intervalsForBand(
      {
        width: DEMO_CONFIG.video.maskWidth,
        height: DEMO_CONFIG.video.maskHeight,
        alpha: mask,
      },
      frameRect,
      lineTop,
      lineTop + DEMO_CONFIG.typography.lineHeight,
      DEMO_CONFIG.video.alphaThreshold,
      DEMO_CONFIG.video.minColumns,
    )

    const slots = carveTextLineSlots(
      {
        left: DEMO_CONFIG.stage.paddingX,
        right: width - DEMO_CONFIG.stage.paddingX,
      },
      blocked,
      DEMO_CONFIG.stage.minSlotWidth,
    ).sort((left, right) => left.left - right.left)

    if (slots.length === 0) {
      lineTop += DEMO_CONFIG.typography.lineHeight
      continue
    }

    for (const slot of slots) {
      const line = layoutNextLine(prepared, cursor, slot.right - slot.left)
      if (line === null) {
        exhausted = true
        break
      }

      lines.push({
        left: Math.round(slot.left),
        top: Math.round(lineTop),
        text: line.text,
      })
      cursor = line.end
    }

    lineTop += DEMO_CONFIG.typography.lineHeight
  }

  return lines
}

function renderLines(lines: PositionedLine[]): void {
  ensureLinePool(lines.length)

  const signature = lines.map(line => `${line.left}:${line.top}:${line.text}`).join('|')
  if (signature === lastSignature) {
    return
  }

  lastSignature = signature

  for (let index = 0; index < linePool.length; index++) {
    const element = linePool[index]
    const line = lines[index]

    if (element === undefined) {
      continue
    }

    if (line === undefined) {
      element.style.display = 'none'
      continue
    }

    element.style.display = 'block'
    element.style.transform = `translate(${line.left}px, ${line.top}px)`
    if (element.textContent !== line.text) {
      element.textContent = line.text
    }
  }
}

function ensureLinePool(count: number): void {
  while (linePool.length < count) {
    const line = document.createElement('div')
    line.className = 'reflow-line'
    lineLayer.appendChild(line)
    linePool.push(line)
  }
}

function required<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector)
  if (element === null) {
    throw new Error(`Missing element: ${selector}`)
  }
  return element
}

function requiredCanvasContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (context === null) {
    throw new Error('Canvas 2D context not available')
  }
  return context
}

function computeVideoFrameRect(width: number, height: number): FrameRect {
  const crop = DEMO_CONFIG.video.crop
  const croppedAspect = (sourceVideo.videoWidth * crop.width) / (sourceVideo.videoHeight * crop.height)
  const frameHeight = height * DEMO_CONFIG.video.frameHeightRatio
  const frameWidth = frameHeight * croppedAspect

  return {
    left: Math.round((width - frameWidth) * 0.5 + (width * DEMO_CONFIG.video.offsetX)),
    top: Math.round((height - frameHeight) * 0.5 + (height * DEMO_CONFIG.video.offsetY)),
    width: Math.round(frameWidth),
    height: Math.round(frameHeight),
  }
}

function sampleVideoMask(): Uint8ClampedArray {
  const crop = DEMO_CONFIG.video.crop
  const sourceX = sourceVideo.videoWidth * crop.x
  const sourceY = sourceVideo.videoHeight * crop.y
  const sourceWidth = sourceVideo.videoWidth * crop.width
  const sourceHeight = sourceVideo.videoHeight * crop.height

  sourceContext.clearRect(0, 0, sourceCanvas.width, sourceCanvas.height)
  sourceContext.drawImage(
    sourceVideo,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    sourceCanvas.width,
    sourceCanvas.height,
  )

  const imageData = sourceContext.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height)
  const mask = maskFromLuma(imageData.data, DEMO_CONFIG.video.lumaThreshold)
  const display = new ImageData(sourceCanvas.width, sourceCanvas.height)

  for (let index = 0; index < mask.length; index++) {
    const alpha = mask[index] ?? 0
    const pixelIndex = index * 4
    display.data[pixelIndex] = imageData.data[pixelIndex] ?? 0
    display.data[pixelIndex + 1] = imageData.data[pixelIndex + 1] ?? 0
    display.data[pixelIndex + 2] = imageData.data[pixelIndex + 2] ?? 0
    display.data[pixelIndex + 3] = Math.min(255, Math.round(alpha * 1.1))
  }

  subjectContext.putImageData(display, 0, 0)
  return mask
}

function renderSubjectFrame(frameRect: FrameRect): void {
  subjectCanvas.style.width = `${frameRect.width}px`
  subjectCanvas.style.height = `${frameRect.height}px`
  subjectCanvas.style.transform = `translate(${frameRect.left}px, ${frameRect.top}px)`
}

function loadVideo(video: HTMLVideoElement): Promise<void> {
  if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
    return Promise.resolve()
  }

  return new Promise((resolve, reject) => {
    const onLoaded = () => {
      cleanup()
      resolve()
    }
    const onError = () => {
      cleanup()
      reject(new Error('Video failed to load'))
    }
    const cleanup = () => {
      video.removeEventListener('loadedmetadata', onLoaded)
      video.removeEventListener('error', onError)
    }

    video.addEventListener('loadedmetadata', onLoaded)
    video.addEventListener('error', onError)
    video.load()
  })
}
