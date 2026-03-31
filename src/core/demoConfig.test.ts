import { describe, expect, it } from 'vitest'

import { DEMO_CONFIG } from './demoConfig'

describe('DEMO_CONFIG', () => {
  it('uses light inspection mode for easier reading', () => {
    expect(DEMO_CONFIG.theme.surfaceMode).toBe('light')
  })

  it('slows the source clip so reflow changes are easier to inspect', () => {
    expect(DEMO_CONFIG.video.playbackRate).toBeLessThan(1)
  })

  it('uses a preview-only layout without extra side panels', () => {
    expect(DEMO_CONFIG.preview.layoutMode).toBe('focused')
  })

  it('allocates most of the stage height to the video interaction area', () => {
    expect(DEMO_CONFIG.video.frameHeightRatio).toBeGreaterThan(0.85)
  })
})
