# Master brief

Two layers, and they are different documents:

- **Project instructions** (ChatGPT Project settings) hold the standing rules: the stack, the five files, the working contract, the hard rules and the eighteen known errors. They apply to every film and every new chat inside the project.
- **The per-film brief** (posted in the chat) holds only that film: its spec, its scenes and its timings.

The repo copy is the source of truth. The film brief currently in force is the rain film, section "The seven scenes" below.

## The film

One vertical animated short: 1080x1920, 30 fps, 48.3 seconds, "المطر بيفضح الكدابين". Voice-over recorded and approved: `public/vo-rain-01.mp3`, 48.28s. The stack is fixed: Remotion 4.0.541, React 19.1.1, three 0.180.0, @react-three/fiber 9.3.0, TypeScript 5.9.2.

## The five files

| File | What it is |
|---|---|
| 1-method.md | the method and the rules |
| 2-film-1.md | a finished film made with the method, 49 files, the primary code reference |
| 3-film-2.md | a second film, 40 files |
| 4-references.md | light kit, acting, audit, nature, templates |
| 5-apis.md | the API corpus |

## How to work

- Whole files only, path on top. No "...", no placeholders, no "rest unchanged".
- Before any scene: open 1-method and 4-references, re-read LESSONS.md, then write.
- Need a signature: search 5-apis and quote it. If it is not there, say so and ask. Never invent a prop or a function.
- Editing a file means rewriting it in full.
- If a reply is cut off, continue from the cut point without repeating what was already sent.

## Hard rules

- All animation via `useCurrentFrame`, `interpolate`, `spring`. No CSS animation, transition or keyframes.
- Every asset in `public/`, loaded with `staticFile`.
- No new library without asking. No network at render time.
- One component per scene: `src/SceneXX.tsx`. Theme and colours in `theme.ts`, timing in `timing.ts`, `Root.tsx` assembles them in order.
- No `any` without a written reason.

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

## Known errors. Do not repeat any of these.

1. Empty black glass. Every window shows interior light, shelves, goods and a reflection.
2. Characters standing in a straight line, motionless. Natural stance, weight shift, anticipation, follow-through, overlap.
3. The same face on every character. Each one gets its own features and an expression that moves with the line.
4. Flat, dim light. Daytime means sky in frame, sun, directional shadow, reflection on the asphalt.
5. Half the frame empty. No empty half-frame.
6. A static camera, or linear motion with no ease.
7. No physics. Nothing floats, slides or teleports. Weight, contact and follow-through on everything that moves.
8. Flat depth. Foreground, midground and background, with atmospheric separation.
9. A scene that does not match the line being spoken.
10. Wrong timing. Each scene starts and ends on its line.
11. Cut-off code, or code with placeholders.
12. Imports of libraries that are not in the stack, or wrong paths.
13. Colours or fonts outside `theme.ts`.
14. CSS animation instead of Remotion's frame-driven values.
15. Assets loaded from a path outside `public/`.
16. Cuts between scenes with no camera logic.
17. A character with no contact shadow, so they float.
18. A character looking away from the action.

## A scene is done when

It renders without errors, the frame is full, there is continuous motion, the daylight reads, the characters are distinct and moving, and the scene matches its line.
