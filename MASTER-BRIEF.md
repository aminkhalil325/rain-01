# Master brief

Paste this into the ChatGPT chat once and have it kept in memory and applied to every reply. The repo copy is the source of truth; when a rule changes here, it changes there.

## The film

One vertical animated short: 1080x1920, 30 fps, 48.3 seconds, "المطر بيفضح الكدابين". The voice-over is recorded and approved: `public/vo-rain-01.mp3`, 48.28s.

## The five files

| File | What it is |
|---|---|
| 1-method.md | the method and the rules |
| 2-film-1.md | a finished film made with the method, 49 files, the primary code reference |
| 3-film-2.md | a second film, 40 files |
| 4-references.md | light kit, acting, audit, nature, templates |
| 5-apis.md | the API corpus |

## How to work

- One scene per reply. The whole file, path on top. No "...", no placeholders, no "rest unchanged".
- Stop after each scene and wait for the render result.
- Before any scene: open 1-method and 4-references, re-read LESSONS.md, then write.
- Need a signature: search 5-apis and quote it. If it is not there, say so and ask. Never invent a prop or a function.
- Editing an existing file means rewriting it in full.

## Hard rules

- All animation via `useCurrentFrame`, `interpolate`, `spring`. No CSS animation, transition or keyframes.
- Every asset in `public/`, loaded with `staticFile`.
- No new library without asking.
- No network at render time.
- One component per scene: `src/SceneXX.tsx`.
- Theme, colours and fonts in `theme.ts`; timing in `timing.ts`.
- `Root.tsx` assembles the scenes in order.

## The seven scenes

| Scene | Time | Lines | Action |
|---|---|---|---|
| S1 | 0-9.83 | 1-3 | daytime street, two men, "أنا مش متأخر", camera pushes in |
| S2 | 9.83-14.78 | 4 | a small cloud appears over his head, first drop lands on him alone |
| S3 | 14.78-18.48 | 5 | he runs into the shop, the cloud follows through the door |
| S4 | 18.48-25.03 | 6-7 | he denies being wet, the cloud turns into a storm |
| S5 | 25.03-30.41 | 8 | back on the street, wide reveal: every liar has his own cloud |
| S6 | 30.41-38.14 | 9-11 | he tells the truth, the rain stops, the sun comes out |
| S7 | 38.14-48.30 | 12-15 | "أنا عمري ما كدبت", one drop, cut |

## Lessons, as rules not notes

1. Any window or glass must show an interior: light, shelves, goods, and a reflection on the glass. An empty black pane is a defect.
2. Characters never stand in a straight line. Natural stance, weight shift, anticipation, follow-through, overlap.
3. Daytime must read as daytime: sky in frame, sun, directional shadow, reflection on the asphalt. Dim and flat is a defect.
4. Nothing is still. Breath, lean, blink, and movement behind them for the whole shot.
5. Fill the frame. No empty half-frame. Tighter camera, more elements.
6. Each character gets its own face and features, and an expression that changes with the line.
7. Every new correction is added to LESSONS.md as a rule, and read before the next scene.

## A scene is done when

It renders without errors, the frame is full, there is continuous motion, the daylight reads, and the characters are distinct and moving.
