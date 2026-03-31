# Pretext Motion Bubble Demo

Standalone focused preview demo for Cai Xukun video-silhouette driven text reflow inside a model-style chat bubble.

## What it does

- Prepares a long body of text once with `@chenglou/pretext`
- Loads a local Cai Xukun meme clip from `public/media/cxk-basketball.mp4`
- Extracts the dark subject silhouette from each video frame
- Recomputes available text slots for each line on every frame
- Uses `layoutNextLine()` to flow text around the moving obstacle in real time
- Wraps the effect in a focused preview shell so the reflow effect is easy to demo and share

## Run

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:4173/`.

## LAN Access

```bash
npm run dev:lan
```

Then open `http://<your-local-ip>:4173/` from another device on the same network.

## Verify

```bash
npm test
npm run build
```

## Important Files

- [`src/core/demoConfig.ts`](/Volumes/exdata/01嘉和美康/0gittea/skill/str/src/core/demoConfig.ts): clip source, crop, mask thresholds, stage geometry, and typography
- [`src/core/textFlow.ts`](/Volumes/exdata/01嘉和美康/0gittea/skill/str/src/core/textFlow.ts): obstacle-band intersection and slot carving
- [`src/core/videoMask.ts`](/Volumes/exdata/01嘉和美康/0gittea/skill/str/src/core/videoMask.ts): video-frame luminance mask extraction and band interval calculation
- [`src/app.ts`](/Volumes/exdata/01嘉和美康/0gittea/skill/str/src/app.ts): `prepareWithSegments()` plus `layoutNextLine()` driven reflow loop and video silhouette rendering
- [`SKILL.md`](/Volumes/exdata/01嘉和美康/0gittea/skill/str/SKILL.md): skill entry point

## Notes

- The key effect is layout motion, not character art.
- The current obstacle is the extracted silhouette of the vendored Cai Xukun clip, not an abstract orb.
- This repo currently targets standalone preview first. Real assistant-bubble integration is intentionally deferred into the plan documents.
