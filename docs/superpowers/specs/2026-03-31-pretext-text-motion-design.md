# Pretext Motion Bubble Demo Design

**Date:** 2026-03-31

**Goal:** Build a polished standalone demo page that previews `pretext`-driven animated text reflow around a Cai Xukun clip inside a chat-style bubble, while documenting a future path for integrating the same engine into a real message renderer for a specific agent assistant.

## Context

The user explicitly chose a simpler distribution path:

- do **not** inject into a packaged Electron app for this first deliverable
- do package the effect as a demo-friendly skill that can generate or adjust a standalone preview page
- do keep a concrete future plan for integrating the effect into a real assistant bubble renderer

The current implementation already proves the core rendering idea:

- a local vendored clip is available
- video frames are converted into a subject silhouette mask
- blocked horizontal intervals are carved out of each text band
- `prepareWithSegments()` plus `layoutNextLine()` reflow the paragraph around the moving subject

## Approaches Considered

### 1. Keep the current demo mostly as-is and only tighten copy/docs

Pros:

- Fastest
- No rendering risk

Cons:

- The page still feels prototype-heavy
- It undersells the effect when shown to other people
- It does not clearly separate the preview experience from future app integration

### 2. Polish the standalone preview page, keep the rendering engine stable, and write future integration into the plan

Pros:

- Best tradeoff between product feel and implementation risk
- Makes the skill easy for others to try
- Preserves a clean seam for future chat bubble integration

Cons:

- Requires visual work now
- Needs doc updates so the project story stays coherent

### 3. Skip the standalone polish and jump straight to real message-renderer integration

Pros:

- Closer to the end-state product

Cons:

- Depends on target-repo specifics
- Harder to share as a reusable skill
- Much higher risk of spending time on app-specific edge cases too early

## Chosen Direction

Choose approach 2.

The project should now be treated as:

1. a standalone preview skill and demo
2. a reusable reflow engine prototype
3. a documented future integration path for real assistant bubbles

## Architecture

### Runtime layers

1. **Preview shell**
   - A clean standalone page with chat-inspired framing.
   - The page should feel deliberate and visually polished enough for sharing.

2. **Reflow engine**
   - `pretext` prepares the paragraph once.
   - Each frame computes blocked intervals from a video-derived silhouette.
   - `layoutNextLine()` flows text into the remaining slots.

3. **Asset and mask pipeline**
   - A local MP4 source is vendored under `public/media/`.
   - An offscreen canvas extracts a moving silhouette mask from each frame.

4. **Skill seam**
   - The effect remains configurable through `src/core/demoConfig.ts`.
   - A future agent should be able to swap the clip, text, theme, speed, and crop without rewriting the engine.

5. **Future adapter seam**
   - A later integration can mount the same engine inside a target repo's assistant message component.
   - That adapter layer should stay separate from the standalone demo shell.

## Components

### `src/core/videoMask.ts`

Responsible for:

- reading video frame pixels
- deriving a subject occupancy mask
- projecting that mask into horizontal blocked intervals for each text band

### `src/core/textFlow.ts`

Responsible for:

- slot carving
- obstacle-band geometry logic
- reusable interval math independent of page shell

### `src/core/demoConfig.ts`

Responsible for:

- theme mode
- preview copy
- clip playback speed
- mask thresholds
- stage geometry

### `src/app.ts`

Responsible for:

- loading the preview page shell
- preparing text once
- running the frame loop
- updating the visible lines and subject layer

### `SKILL.md`

Should describe the project as a standalone preview skill, not an Electron injector.

## Preview Design Intent

The standalone page should:

- foreground the motion-reflow effect
- remain legible in bright environments
- feel like a product-quality preview rather than a raw dev harness
- retain chat-bubble cues so later app integration still feels natural

Recommended visual direction:

- bright editorial surface
- restrained status chips
- clean typography
- more whitespace and clearer framing around the reflow area

## Future Message-Bubble Integration Plan

This version does **not** inject into the real app, but the future plan should be explicit:

1. Extract the current reflow engine into a reusable module.
2. Add a chat bubble adapter in the target repo.
3. Only special-case one assistant agent's message renderer at first.
4. Fall back to normal bubble rendering when:
   - the clip is unavailable
   - the message is too short
   - the content contains unsupported rich blocks
5. Handle:
   - resize
   - virtualization
   - selection/copy
   - markdown/code block exclusions
   - performance budgeting

## Testing Strategy

Keep deterministic tests around:

- config toggles
- slot carving
- mask extraction
- line-band interval projection

Continue using manual visual verification for:

- pacing
- readability
- overall composition

## Out of Scope For This Pass

- direct injection into Electron packages
- target-repo specific bubble renderer code
- multi-agent routing inside a real app
- generalized prompt-to-asset generation
