# Pretext Motion Bubble Demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a polished standalone preview demo for video-silhouette-driven text reflow and document the future integration path for a real assistant message renderer.

**Architecture:** Keep the current `pretext`-based reflow engine intact, improve the preview shell and distribution story around it, and separate future app integration work into a documented adapter plan instead of implementing injection now.

**Tech Stack:** Vite, TypeScript, Vitest, @chenglou/pretext, browser video/canvas APIs

---

### Task 1: Reframe the project as a standalone preview skill

**Files:**
- Modify: `SKILL.md`
- Modify: `README.md`
- Modify: `docs/superpowers/specs/2026-03-31-pretext-text-motion-design.md`
- Modify: `docs/superpowers/plans/2026-03-31-pretext-text-motion-demo.md`

- [ ] **Step 1: Update the design doc to emphasize standalone preview instead of injection**
- [ ] **Step 2: Update the plan to include future bubble-render integration as a later track**
- [ ] **Step 3: Rewrite the skill description around demo generation and preview**
- [ ] **Step 4: Rewrite the README usage around previewing and sharing the demo**

### Task 2: Improve the standalone page design

**Files:**
- Modify: `src/app.ts`
- Modify: `src/core/demoConfig.ts`
- Modify: `src/styles.css`

- [ ] **Step 1: Define a clearer visual direction in config**
- [ ] **Step 2: Refine layout, spacing, and typography in the preview shell**
- [ ] **Step 3: Keep the chat-bubble cue while making the page feel more polished**
- [ ] **Step 4: Preserve the current reflow engine behavior while improving readability**

### Task 3: Keep the reflow engine stable while tuning presentation

**Files:**
- Modify: `src/core/demoConfig.ts`
- Test: `src/core/demoConfig.test.ts`

- [ ] **Step 1: Write or adjust a failing test for any new demo config behavior**
- [ ] **Step 2: Run the focused test and verify the intended failure**
- [ ] **Step 3: Implement the minimal config change**
- [ ] **Step 4: Re-run the focused test and verify it passes**

### Task 4: Verify the preview experience

**Files:**
- Modify: `README.md` if verification reveals run-flow changes

- [ ] **Step 1: Run the full test suite**
- [ ] **Step 2: Run the production build**
- [ ] **Step 3: Launch the preview server**
- [ ] **Step 4: Capture screenshots at two different times to confirm ongoing reflow**
- [ ] **Step 5: Confirm the polished page still highlights the dynamic text effect**

### Task 5: Prepare the repository for sharing

**Files:**
- Create: `.gitignore` if needed
- Initialize: local `.git/`

- [ ] **Step 1: Initialize a local git repository**
- [ ] **Step 2: Verify tracked files and ignore rules look sane**
- [ ] **Step 3: Make an initial commit**
- [ ] **Step 4: If a GitHub remote is available, add it and push**
- [ ] **Step 5: If no GitHub remote or CLI is available, document the exact next push step for the user**

### Task 6: Future app integration track

**Files:**
- Reference only in this pass: `docs/superpowers/specs/2026-03-31-pretext-text-motion-design.md`
- Reference only in this pass: `docs/superpowers/plans/2026-03-31-pretext-text-motion-demo.md`

- [ ] **Step 1: Describe the future `reflow engine` extraction boundary**
- [ ] **Step 2: Describe the future `chat bubble adapter` layer**
- [ ] **Step 3: Describe the first target-agent-only renderer override**
- [ ] **Step 4: Describe fallback and performance constraints**
