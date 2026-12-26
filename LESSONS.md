# LESSONS — Rain Film Production

These are permanent scene-review rules learned from the first render. Read this file before designing or coding every later scene. Add new findings here after each render review; do not silently repeat a rejected choice.

## 1. Shop windows must reveal a real interior

**Observed failure:** The shop windows rendered as dark, empty panes, making the storefront look abandoned or broken.

**Rule:** A visible window is a view into a space, not a dark rectangle. Build a readable interior behind the glass: a lit back wall, shelves at different heights, varied merchandise, depth between the pane and the back wall, and a warm practical light located inside the shop. Give the glass a pale transmissive base and add restrained, directional reflections on its surface. Keep the products behind the glass plane so they do not look pasted onto the window.

**Review test:** At the final camera distance, at least two shelves and several distinct products must be readable. The interior must not crush to black, and reflections must not hide the merchandise.

## 2. Characters need weight, posture, and acted beats

**Observed failure:** The two characters looked like flat cut-outs standing upright. Their bodies had no weight shift, and the lead's gesture appeared only at the end without preparation.

**Rule:** Build a stance with an uneven support leg, a relaxed knee, a sloped shoulder line, and a deliberate body lean. Do not make both legs and both shoulders form a rigid vertical line. Every meaningful gesture needs:

1. **Anticipation:** a small, slower wind-up, normally 6–12 frames.
2. **Action:** the main move, normally 3–7 frames and faster than the wind-up.
3. **Follow-through:** one restrained settling movement, then a hold. Avoid repeated wobble or springy overshoot.

Let secondary parts lag only where the action calls for it. Keep the mouth still under narration. Do not animate a character as if they are speaking unless their voice is actually heard.

**Review test:** Watch the gesture frame by frame. The pose must prepare, act, and settle; feet must remain planted unless the character actually leaves the ground; hands must remain attached to the action they are performing.

## 3. Daylight must read as daylight

**Observed failure:** The frame looked dark and flat. The sky and sun did not establish a convincing daytime source.

**Rule:** Plan the visible source before lighting. For an exterior day scene, show a readable sky and sun, use a directional side key rather than flat frontal light, and keep cool blue-violet fill in the shadows against warm sunlight. Use the project's Light Kit rather than an improvised substitute:

- Call `setCardLights(...)` before the character cards are rendered.
- Use `LitCard` for character cards so the full painted card receives the scene lighting.
- Use `LightPost` for the final grade and restrained highlight bloom.
- For daylight, start from the Light Kit's reference values: pale `#DCDCFF` card ambient at `0.5`, character level `1.3`, no overhead-sun rim, and bloom around `0.14`.

**Review test:** The sky, visible sun direction, lit side, and violet/cool shadow side must all be legible in a still. Faces must remain readable and highlights must keep their colour.

## 4. Give the world restrained, purposeful life

**Observed failure:** Apart from the camera, almost nothing moved. The street felt like a frozen set.

**Rule:** Every scene needs small, story-appropriate signs of life. Characters may breathe subtly (head movement no more than about one pixel in the reference method) and blink on a varied 2.3–5 second rhythm. Background pedestrians should have a grounded walk cycle and move through the environment. Airborne dust, leaves, cloth, or other environmental motion should be subtle and motivated by the location.

Do **not** add constant idle swaying. The reference acting method is “hold, accent, drift, hold”: between accents, characters are still except for breathing and blinks. Use motion to communicate life, not to fill every frame with movement.

**Review test:** There is visible life in the background and subtle life in the cast, but the viewer's attention remains on the story beat.

## 5. Compose for the subject, not empty ground

**Observed failure:** Too much of the vertical frame was empty asphalt, while the characters were too small and the street felt under-dressed.

**Rule:** Choose a camera distance and angle that give the lead action enough screen area. Keep the main characters readable at phone size, approximately one-quarter to one-third of frame height in a wide or medium-wide shot; use a motivated push-in when the story calls for a closer beat. Dress the street with a near foreground element, midground story props, active pedestrians, and a far layer. Use leading lines and depth instead of a broad empty road plane.

Do not solve emptiness by cluttering the frame. Props must establish place, scale, or activity and must stay out of faces and important caption space.

**Review test:** The characters are the visual focal point, the street reads as a lived-in place, and no large patch of empty asphalt dominates the composition without a story reason.

## 6. Render-review gate

Before accepting a scene:

- Inspect stills at the start, middle, end, and every major acting beat.
- Check window interiors, glass, faces, feet, shadows, and all important props at the actual output framing.
- Check the scene in motion; a good still does not prove good animation.
- Record each new defect and its prevention rule in this file.
- Never claim a visual correction is verified until a new render has been inspected.

## Current Scene01 correction record

- Added a warm, furnished shop interior with shelves, merchandise, practical lights, transmissive glass, and surface reflection streaks.
- Rebuilt the lead's gesture with anticipation, a faster action, and a single restrained follow-through; gave both main characters asymmetrical stances and a held body lean.
- Applied the reference Light Kit through `src/lightkit.tsx`, `setCardLights`, `LitCard`, and `LightPost` with daylight values.
- Added restrained breathing and timed blinks, a small grounded walk cycle and path for background pedestrians, and drifting dust motes/clouds.
- Moved the camera closer, increased the characters' share of the frame, and added street props to reduce the empty-asphalt foreground.

**Verification status:** TypeScript/TSX transpilation syntax check passed for `Scene01.tsx` and `lightkit.tsx`. A Remotion build and a new visual render have not been run in this environment. Visual acceptance remains pending review of the next render.


## 7. Scene continuity and production corrections for the seven-scene cut

- Preserve the first-render improvements: the shop glass remains transmissive, with visible warm interior lighting, shelves, varied goods, and controlled reflection streaks. The contact-shadow pools stay beneath the main characters.
- The revised S1 camera begins on a wider street view and eases forward while keeping the storefront, street plane, and open sky in the same composition. Keep the visible sun above the roofline; do not let the facade fill the portrait frame.
- The exterior daylight rig is centralized in `theme.ts`: warm directional sun, `#8C98FF` / `#6A588C` hemisphere, `#DCDCFF` ambient at `0.5`, character level `1.3`, exposure `1.06`, and bloom `0.14`. All exterior directional shadows share one key direction.
- The asphalt uses the `wetAsphalt` material name and is passed to `LightPost` as a reflection floor at `y=-0.08`. Keep the floor plane and reflection height aligned.
- Main characters and background actors each receive a distinct head/eye treatment, subtle chest breathing, one deliberate weight transfer, and timed blinks. A weight transfer must keep the feet planted; never replace it with free-floating whole-character drift.
- Match visual events to the supplied voice timeline: the first cloud and first isolated drop in S2; the lead and cloud travel through the real shop opening in S3; the storm starts on the second clause of S4; each liar carries a cloud in S5; the truthful beat precedes the rain stopping and sunlight strengthening in S6; S7's single drop begins with the line that introduces it.
- Frame boundaries at 30fps are [0, 295, 443, 554, 751, 912, 1144, 1449], for a total of 1449 frames / 48.3 seconds.

**Current verification:** all 12 TypeScript/TSX files pass TypeScript transpilation syntax diagnostics, relative imports resolve within `src`, and no CSS animation/transition/keyframe declarations were found. The project dependencies, package manifest, Remotion entrypoint, and an executable render environment were not included in the available folder, so type-checking against installed library definitions and a real Remotion render remain unverified.
