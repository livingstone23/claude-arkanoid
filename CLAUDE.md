# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Arkanoid/breakout clone built as a vanilla JavaScript browser game. No build system — open `index.html` directly in a browser to run. No package manager, no bundler, no framework.

## Development workflow: spec-driven

This project uses a spec-driven workflow. **All non-trivial features go through a spec before code is written.**

1. `/spec <feature description>` — design the spec interactively, section by section, until saved to `specs/NN-slug.md` with state `Draft`.
2. Change spec state to `Approved` manually in the file once reviewed.
3. `/spec-impl <NN-slug>` — implements the approved spec step by step, pausing after each step for diff review. Creates a `spec-NN-slug` git branch automatically.

Specs live in `specs/`. Check there for existing specs and their state before starting any work.

## Assets

`assets/spritesheet.js` exports three globals used by game code:
- `SPRITES` — pixel coordinates for `paddle`, `ball`, and `blocks` (by color: `red`, `cyan`, `green`, `magenta`, `yellow`, `hotpink`, `gray`)
- `EXPLOSION_FRAMES` — per-color animation frame sequences
- `loadSpritesheet(cb)` — loads `assets/spritesheet-breakout.png` into an offscreen canvas; calls `cb` when ready
- `drawSprite(ctx, name, x, y, w, h)` — draws a named sprite; block names are `block_<color>`
- `drawFrame(ctx, frame, x, y, w, h)` — draws a raw `{sx, sy, sw, sh}` frame

Sound files: `assets/sounds/ball-bounce.mp3`, `assets/sounds/break-sound.mp3`.

## Conventions from the spec template

- Coordinates: origin top-left; velocities in pixels/frame
- Spec states: `Draft` → `Approved` → `Implemented` (or `Obsolete`)
- Each implementation step must leave the game in a runnable state
- Acceptance criteria must be boolean-verifiable, not aspirational
