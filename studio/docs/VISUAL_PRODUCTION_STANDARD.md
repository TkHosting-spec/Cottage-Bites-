# Visual Production Standard: Motion Graphics

> **Brand layer:** palette, type, logo, 3D materials and signature usage are set by `brand/BRAND_IDENTITY.md` (Tk♛ × Millionaire Habits OS). Where the two documents overlap, the brand identity decides colour, type and logo; this standard decides motion, pacing and execution.

This is the binding standard for every Millionaire Habits OS motion-graphics production. It comes from a frame-by-frame study of four reference videos the client supplied, called R1–R4 here. The method:

- Contact sheets at 1 frame per second.
- Dense strips at 4–10 frames per second around every transition.
- Scene-cut detection.
- Per-frame motion-energy and luminance measurements.

The measured figures are in section A.6. The references set the visual language and the quality of execution. Subjects, metaphors and scenes stay original to each project.

Each section is labelled by kind of evidence: **[Observed]** is directly visible in the references, **[Inferred]** is the likely production technique, and **[Principle]** is the rule for our projects.

---

## 0. Client energy mandate (applies to EVERY video: long-form and short-form) [Client directive, 2026-11-28]

The client rejected slow, static, predictable edits. These rules override anything gentler below.

- **Pacing:** average shot 2–2.5 s (short-form 1.2–2 s), never over ~3.5 s without a new camera move. Cut on voice phrase onsets (silencedetect on the VO). No dead air, no lingering, no slow moments. If a long-form brief fixes the runtime, keep energy through cuts and motion rather than padding.
- **House style (client favourite):** *Wealth Is Quieter v2* (`studio/src/quiet2/Quiet2.tsx`). It's the monochrome-glow look: near-black nebula, soft spotlight cones, glowing line-art, orbs, pills, Outfit type for numbers and labels, and live counters, all seen through ONE continuous camera that glides between stages. Its soundtrack style (`tools/soundtrack_q2.py`) is the house sound: felt-piano arpeggios, supersaw pad, sub bass, soft tick pulse, kick later, and a minor-to-major lift.
- **Camera:** never static, always moving smoothly. Fly between stages and re-frame on the voice's phrases with eased glides. NEVER use pinch, zoom-pulse or beat-bump effects: the client finds them irritating. Avoid harsh glitch or flash cuts too; prefer continuous camera travel.
- **Transitions:** use continuous camera flights between stages, like Quiet2, with a soft whoosh, plus elements animating in and out. Keep it fluid, never jarring.
- **Visuals:** high-end and alive. Hero moments (giant rolling numbers with glow and burst, vortex/particle systems, tunnels, 3D card flips, perspective grid floors, light sweeps), kinetic type (word-by-word rise, glowing keywords), and moving atmosphere (aurora light, dust). Fill the frame; no small diagrams lost in empty space.
- **Stars (brand signature):** always present and clearly visible in every video, as a parallax starfield plus a few twinkling four-point hero sparkles that flare on key moments. Distribute them strategically, weighted to the edges and corners so they frame the content. Never overcrowd or cover the subject.
- **Music:** the Quiet2 house sound (see above), ducked under the voice.
- **Reference implementation:** `studio/src/quiet2/Quiet2.tsx` (portrait) and `studio/src/richer/Doc.tsx` v3 (16:9 long-form: stages along X, continuous camera, Quiet2 starfield, glow pass), `studio/src/richer/Scenes.tsx` (Quote, BigNumber, Vortex, Tunnel, Flip, Title), `studio/tools/richer_timeline.py` (phrase-synced cutting) and `studio/tools/soundtrack_richer.py`.
- **Retention board (client reference, Approval Trap v3):** a fixed board with a bold caps headline plus ONE italic serif accent word, a status pill under it, and a NEW visual demo every 1.5–2 s. Every element follows the motion rules: ease everything (start fast, finish slow), anticipate (pull back first), overshoot, then settle. Tiny caps labels annotate the action. Reference: `studio/src/approval3/`.
- **Review flow:** for long renders, deliver a 1080p60 review cut first, then render the full-spec master once it's approved.

## A. Reference study

### A.0 The finding that matters most

The references are **not path-traced, photoreal 3D**. They are **2.5D motion design** with a small number of real 3D elements:

- Flat and layered typography, UI cards, vector shapes and particle fields.
- Those layers placed in perspective space and moved by a virtual camera.
- Polished with motion blur, depth blur, glow and grain.

Real 3D does appear, used sparingly:

- Iridescent glass spheres (R2).
- Point-cloud spheres, waves and tori (R2, R3).
- An extruded logo block (R4).
- A laptop model (R4).
- Cards floating at different depths (R1, R4).

None of it depends on global illumination, volumetrics or realistic human figures.

That is why videos like these render in minutes, not hours. The premium feel comes from:

1. typography;
2. easing;
3. rhythm;
4. a disciplined palette;
5. transitions motivated by on-screen motion;
6. finishing touches: motion blur, depth blur, glow and fine grain.

It does not come from heavy rendering. Our earlier "Hidden Cost of Switching" render took about 7 hours with no GPU because it chased photoreal-style 3D. The references show that this isn't needed to get this quality.

### A.1 R1: "Welcome to my Portfolio" (Hatsu), 24.2 s, 16:9, 30fps

| Time | What happens | How it moves |
|---|---|---|
| 0–2.9 s | White frame. "Welcome", then "to my **Portfolio**" (Portfolio in red). | Words blur in (opacity plus Gaussian blur, about 0.4 s). Long, deliberate hold. |
| 2.9–3.4 s | **Polarity flip** from white to near-black through a grey fade. A glowing orange **sine-wave light streak** appears behind the word. | Cross-dissolve through grey (about 0.3 s). The wave is a blurred stroke with a soft glow; its phase drifts continuously. |
| 3.4–4.2 s | Dashed guide lines and a small white card appear and grow; a red underline types in. | The card scales up from its centre (ease-out). The dashed lines frame it like a layout grid. |
| 4.2 s | One-frame inverse flash (cyan streak, black card). | A 1-frame negative "glitch" accent marks the beat. |
| 4.3–8 s | The card becomes a **barrel-distorted panel** (fisheye-curved edges, curved dashed lines). A red collage of posters fills it. The camera **whip-pans horizontally** across a row of panels: logo, a 2×2 grid of app screenshots (Pinterest, Drive). | Lens-distortion warp; horizontal motion blur on whips (about 0.15 s, eased in and out); panels change content as the "lens" passes. |
| 8–9.7 s | Dark frame with a big diagonal soft-white light band. "Got a project in mind?" | The light band drifts slowly. The text glitches out with a horizontal slice/blur. |
| 9.7–16.5 s | **Floating card stack in 3D**: white and dark UI cards with strong orange outer glow, arranged diagonally in depth, drifting toward the camera. New cards keep entering from behind. | Cards stagger in (scale and position, ease-out). The camera slowly trucks diagonally; there's parallax between cards. |
| 16.5–17.2 s | A dark card (Figma/ChatGPT UI) **pushes in until it fills the frame**, with a cyan glow inside. | Push-in on ease-in-out; a **match-scale transition** into the next idea. |
| 17.4 s | Whip to white (horizontal motion-blur smear). | Directional blur wipe. |
| 17.4–20.7 s | White: "Let's bring your ideas" … "to" … "life" (red). | Word-by-word blur-in. Previous words blur out as new ones arrive; the text moves along the line. |
| 20.8–24 s | Cut to black: "Hatsu." with a soft glow. Hold, then fade. | Hard cut on the beat; a hold of about 2 s (the longest still in the piece). |

**Signature techniques:** lens distortion on panels; one glowing light streak as a recurring motif; dashed construction lines; white/black polarity flips; whip-pans; floating 3D card stacks with glow; push-in to fill the frame.

### A.2 R2: "TIDAL MEDIA Reel 2026", 16.0 s, 30fps

- **Persistent HUD frame [Observed].** Corner brackets, tiny monospace labels top and bottom ("SCENE 01", timecode), and a thin red progress line along the bottom. It stays on screen the whole time, so it ties very different scenes together.
- **0–1 s:** a hairline circle and dot on black; a title reveals with a red underline (stroke draws on). Precise and quiet.
- **1–1.5 s:** an orange pill shape grows, squashes and stretches (pill → rounded rectangle), then fills the frame. **Shape-to-frame transition.**
- **1.5–2 s:** "WE" slams in huge, overshoots, settles. Condensed heavy grotesque in black on orange.
- **2–2.5 s:** "MAKE": letters **tumble in like falling objects**, each with its own rotation, then settle with a small bounce. Physically inspired: gravity plus rotation plus damped settle.
- **2.5–3 s:** "B R A N D S" on blue. Wide tracking **collapses** to tight, with a squash on impact.
- **3–3.8 s:** "MOVE." letters drop in staggered and bouncing; an italic serif "on every screen." appears under it. Heavy sans paired with an italic serif.
- **3.6–4 s:** a black circle containing a dot grid grows from a point to fill the frame: an **iris transition** that carries the next scene's content inside it.
- **4–6.5 s:** a **dot-grid field** (white, red and blue) zooms out, densifies and rotates, then dots stretch into dashes swirling in a vortex. "Form." in italic serif.
- **6.5–8.5 s:** a **3D point-cloud sphere** in deep navy with depth blur dissolves into a **3D point wave surface** under "Make waves." Particles keep their identity: the same dots become the next form.
- **8.5–10.5 s:** "VIDEO" with **iridescent glass spheres** orbiting it in 3D (Fresnel rim, pink/orange internal refraction, soft specular), passing in front of and behind the letters. True 3D compositing.
- **10.5–12.3 s:** light off-white UI dashboard: "+0%" counts to "+248%", toggles flip, a ring gauge fills, bars grow, a cursor clicks. Every element is live; nothing just sits there.
- **12.3–12.9 s:** "REACH" over moving diagonal orange stripes (a barber-pole scroll).
- **12.9–13.4 s:** blue field of **concentric dot ripples**, pulsing outward.
- **13.4–16 s:** "TIDAL MEDIA" letters fall from above with rotation and settle into the logo; a light streak orbits it; small subtitle labels fade in. Held as the end card.

**Signature techniques:** a HUD frame; hard colour blocks (orange, black, blue, off-white); kinetic letters with physics; particles keeping their identity across forms; iris and shape-fill transitions; one real 3D hero element (glass spheres).

### A.3 R3: "Otak Rental" ad and a "CLAUDE motion designer" reel, 29.6 s, 30fps

The film says it was made with Claude, so this kind of film is code-driven (HTML/Canvas/Remotion style).

- **Palette:** warm paper off-white, lime/chartreuse and black. The second half uses red, ultramarine and black. HUD frame as in R2.
- **0–2.5 s:** a lime dot wanders on, then becomes an **atom/orbit diagram**: black dots in a ring, hairline spokes, a tilted orbit ellipse that rotates in 3D, and an expanding hairline ring. Very precise linework.
- **2.5–2.8 s:** the lime dot **grows to fill the frame** (circle-expand wipe).
- **2.8–4.8 s:** serif italic "Deadline" rises with a perspective tilt. A countdown chip ticks (71:53:08 → 03:12:08). Small task chips fly in from off-screen with depth blur and settle around the word. A lime highlighter stroke wipes across the word.
- **5–5.6 s:** two-line headline in sans plus italic serif; a lime highlight sweeps the key word.
- **5.75–6 s:** a **pixel-staircase wipe** to black and back (stepped blocks).
- **6–8 s:** an equation built from chips: 20 × Rp25rb × 1.5× × 1.4× + Rp50rb. Each number **rolls like an odometer** (vertical motion blur), with connector lines, then a result pill counts up to Rp 1,100,000.
- **8.5–10.5 s:** a dark device card and white feature cards tilted in 3D perspective with soft shadows and staggered arrival; a small headline.
- **10.5–12.5 s:** stats montage, 0.4 s per stat (417+, 94%, 0%, 4.9/5), alternating background colour. Numbers roll with motion blur.
- **12.6–14.5 s:** a ring of dots converges on a lime dot, which expands into a brand mark (brain with orbiting stars) and a logo lockup. Then a horizontal "eye-blink" vignette closes the act.
- **15–17 s:** black, then a red starburst draws from its centre in a hairline circle, then a white circle explodes into a red frame: "CLAUDE / motion designer".
- **18–19 s:** "Six ways to get from A to B": six dots racing along tracks with linear, ease-in-out, ease-out, ease-in, back and spring curves, each with a curve icon. **An easing demo that defines this style.**
- **20–21.5 s:** a white shape **morphs** circle → triangle → star → square, with orbiting particles that morph in step (dots → triangles → stars) on ultramarine.
- **21.5–23 s:** a Truchet tile pattern (interlocking arcs) with a red colour wave flowing through it.
- **23–25 s:** a **3D point grid** folds into a sphere, then into a torus, rotating in perspective with depth blur.
- **25.8–27.5 s:** kinetic word rapid-fire: "EASE", "IN.", "EASE OUT.", "NEVER" tiled across the frame, "LINEAR." Each word lasts 0.2–0.3 s, with heavy motion-blur whips between them.
- **27.5–29.6 s:** cursor click, a red ring pulses, the starburst becomes the logo, the end card holds.

### A.4 R4: Notion-style product spot, 28.4 s, 30fps

- **Look:** Apple-style minimalism. A clean geometric sans, white and charcoal frames alternating, soft blurred blue light blobs drifting in the dark frames.
- **0–2.5 s:** "Docs here." (white), "Tasks there." (dark), "Everything's lost." Each line **rises about 8 px and comes into focus from blur** in about 0.5 s, then holds about 1 s. Polarity alternates every line.
- **2.8–4.1 s:** about 20 app icons **burst outward with physics** (initial velocity, spin, depth blur on the near ones) and fall out of frame; the line shrinks back.
- **4.1–5.3 s:** "Everywhere" in **giant type that fills the frame**, with a fast lateral truck and motion blur. Type is used as an environment.
- **5.3–6 s:** the scattered icons recede and fade.
- **6–6.9 s:** an extruded 3D logo block, soft drop shadow, a glow halo; scales in.
- **7–9 s:** "Untitled" → typing "Q4 Launch" with a cursor; an emoji drops in; a slash menu pops open (scale-in from its anchor, overshoot).
- **9.5–11 s:** a card pops in with a small overshoot; the camera moves in close on it.
- **11–14 s:** a full Kanban board builds up: columns slide in, cards stagger in, a cursor drags a card between columns. Slow push and pan follow the action.
- **14–15.3 s:** the camera pans along the board, then **pulls back** as the board shrinks into a floating window.
- **15.3–16.2 s:** the window **lands in the screen of a 3D laptop** that rises into frame (soft contact shadow, slight perspective tilt). The camera then slowly pushes in.
- **17–19 s:** "Write.", "Plan.", "Ship." swap in place to the left of the laptop, about 0.75 s each. Small UI chips float around the laptop at different depths.
- **19–22.5 s:** the camera keeps **pushing until the screen fills the frame**, carrying straight into the UI (match-scale).
- **22.5–25 s:** UI dissolves to white: "One **workspace**." (the second word blurs in, blue); dark frame: "Every team."
- **25–28.4 s:** 3D logo block → flat logo plus wordmark → "Get Notion free" button, cursor click, hold.

### A.5 Behaviour common to all four [Observed]

1. **Fast attack, long settle.** Measured motion energy peaks at 15–25 % of each move's duration, then decays over a long, nearly exponential tail. That shape is ease-out quart/quint/expo, or a damped spring. Examples:
   - R4 text entry peaks at frame 5 of an 18-frame move (0.6 s).
   - R4 laptop reveal peaks at about 0.15 s, then settles over about 0.9 s.
   - The icon burst ramps for 3 frames, holds about 0.4 s, then decays over about 1 s, like velocity with drag.
2. **Real holds.** 18–33 % of all frames are almost static, so text can be read. The longest hold is 0.9–2.0 s. No video stays still for more than 2 s.
3. **Something changes every 1–2.5 s.** Average distinct composition length: R1 about 2.4 s, R2 about 1.3 s, R3 about 1.2 s, R4 about 2.0 s.
4. **Light and dark alternate.** Average brightness swings between near-white and near-black every 1–4 s (R1, R3, R4), so each new beat registers.
5. **Transitions are carried by an object or the camera:** iris and circle expands, shape-fill, push-in to fill the frame, whip-pans with directional blur, particles re-forming, word-to-word blur hand-offs. Plain crossfades are rare and only appear as blur-dissolves.
6. **Motion blur and depth blur on everything fast.** Whips, rolling numbers, flying icons and tumbling letters are all blurred. Near and far layers sit out of focus.
7. **Strict palettes.** Each video uses 2–4 colours plus black and off-white. The accent marks one word, never whole sentences.
8. **Type pairing.** A heavy condensed or geometric sans for statements, with an italic serif for the emotional word or subline (R2, R3).
9. **Nothing static on screen.** Numbers count, toggles flip, gauges fill, cursors click, background fields drift. Even a "still" frame has a slow drift of 1–3 % scale or a light band moving.
10. **No people.** Ideas are carried by type, UI, icons, geometry, particles and products. Only a cursor stands in for the user's hand.

### A.6 Measured data

| | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| Duration | 24.2 s | 16.0 s | 29.6 s | 28.4 s |
| Near-static frames | 33 % | 22 % | 18 % | 26 % |
| Longest static hold | 1.97 s | 0.93 s | 0.90 s | 1.50 s |
| Average composition length | about 2.4 s | about 1.3 s | about 1.2 s | about 2.0 s |
| Peak motion moments | whips at 4.0, 8.1, 17.4, 20.8 s | type slams every 0.5 s (1–3 s) | word rapid-fire at 26–27 s | burst at 2.8 s, "Everywhere" at 4.2 s |

### A.7 How they were most likely made [Inferred]

These are inferences only; there's no metadata giving the software.

- **R2 and R3** look procedural and code-driven: exact hairlines, mathematically perfect easing demos, particles keeping their identity, and R3's on-screen credit. They were probably HTML/Canvas/WebGL (Three.js point clouds), GSAP or Remotion. After Effects with Trapcode Form/Particular could produce the same look.
- **R2's glass spheres** need a physical or Fresnel material with transmission. That means a real-time WebGL `MeshPhysicalMaterial` (transmission, iridescence) or a quick Cinema 4D/Blender render composited in. Either takes seconds per frame or less, not minutes.
- **R1** fits After Effects or a code equivalent: lens distortion (CC Lens or Optics Compensation), glow, directional blur, 3D layers with a camera.
- **R4's laptop** is a 3D mockup, either a pre-rendered sequence or a real-time GLTF with a baked contact shadow. The UI is flat HTML or vector placed on the screen plane.
- **Common finishing:** motion blur (sub-frame sampling or post vectors), Gaussian depth blur on far layers, bloom/glow on accents, fine grain, and moderate bitrate on export.

**What it takes to match this:** a code-driven pipeline (Remotion plus React, with Three.js only for the 3D hero elements), good type, real easing curves, sub-frame motion blur and disciplined art direction. This runs fast on the hardware we have.

---

## B. The production standard

### 1. Overall visual identity [Principle]

- Each film has **one recurring motif** that runs through every scene and ties them together. R1 uses a glowing wave, R2 a HUD frame and dot grid, R3 the lime dot. For each guide, choose that motif from the guide's own identity.
- **One controlled palette per film:** two brand colours, one accent and two neutrals (deep and paper). The accent goes on **one word or one object per composition**.
- **Two typefaces at most:** a display face (heavy sans) and a counter-voice (italic serif or light weight). Keep tracking, weights and sizes on a defined scale.
- **A frame system** (HUD brackets, guide lines or a margin grid) that stays fixed while content changes, for continuity.

### 2. Modelling and rendering

- **Default stack:** Remotion and React for type, UI, vector and particle layers, with Three.js / R3F only for the hero 3D elements. **Target render speed is under 0.5 s per frame**, so a 70-second film renders in minutes to under an hour.
- **3D is used where it carries meaning, not as decoration.** Allowed 3D hero elements:
  - extruded or bevelled type;
  - glass, metal or ceramic objects;
  - point clouds and particle forms;
  - mechanical or architectural forms;
  - product-like devices and cards arranged in depth.
- **Materials:** physically based with a clear, deliberate look (glass with Fresnel and transmission, satin metal, matte ceramic, frosted acrylic). Use environment-map lighting and a baked or contact shadow under each object. **Never** rely on path-traced global illumination or volumetrics to make a shot work.
- Geometry gets bevels and rounded edges (no razor-sharp CG edges) so highlights catch.
- **Particles must keep their identity** across shapes. The same points re-form into the next idea; they don't cut to a new system.

### 3. Animation

- **Default easing is fast attack, long settle:** `easeOutQuart`, `easeOutExpo` or a critically or under-damped spring. Under-damped means about 0.6–0.75 damping ratio, giving 3–8 % overshoot.
- **Never use linear** motion except for constant drift, scrolling stripes or continuous rotation.
- **Durations:**
  - UI and type entries: 0.35–0.6 s.
  - Object moves: 0.6–1.2 s.
  - Camera moves: 1.0–3.0 s.
  - Whips: 0.12–0.25 s.
- **Stagger** letters, cards and chips by 20–60 ms, with a little random variation in delay and rotation so they don't look mechanical.
- **Physics where it fits:** letters and objects that fall, fly or burst get an initial velocity, gravity or drag, spin, and a damped bounce on landing. Squash and stretch on impact: up to 10 % for type, 20 % for shapes.
- **Text entry vocabulary:**
  - blur-and-rise (8–20 px rise, 8→0 px blur, opacity 0→1);
  - letter tumble;
  - tracking collapse;
  - slam with overshoot;
  - odometer roll for numbers;
  - highlighter wipe on the key word.
- **Live elements:** every UI or data object does something (counts, fills, toggles, a cursor acts). No dead placeholders.
- **Synchronise to sound.** Impacts, slams and cuts land on audio transients to within ±1 frame. Each scene has one primary action at a time; secondary motion supports it and never competes with it.

### 4. Camera

- The virtual camera always moves, slowly: push, truck or orbit at 1–3 % of frame size per second during holds.
- **Camera vocabulary:**
  - slow push-in for emphasis;
  - **push-in until a screen or object fills the frame** (match-scale transition);
  - pull-back reveals to show the system;
  - lateral truck across giant type or object rows;
  - orbit of 10–30° around hero objects;
  - top-down crane for structure shots;
  - whip-pan with directional blur.
- **Lens:** a moderate telephoto look (35–50° vertical field of view on 3D shots) for clean product-style perspective. Use wide or fisheye-warped shots only as a deliberate accent, as R1 does.
- **Depth:** at least three planes in 3D shots (blurred foreground element, sharp subject, soft background field). Use focus pulls to move attention between them.

### 5. Lighting and materials

- Key from above at 30–45°, with a strong rim or edge light in the brand accent colour and low fill. Highlights should read as shapes on bevels and glass.
- Accent glows are deliberate and **limited to 1–2 sources per shot**: a light streak, a card halo or a lit edge.
- Backgrounds are **soft gradient fields or drifting blurred light blobs** in brand colours, never flat 0 % black. Near-black backgrounds carry a faint colour and a gradient.
- **Finishing:**
  - bloom only on emissive accents;
  - vignette of 10–20 %;
  - **very fine grain (≤ 1.5 % amplitude);**
  - chromatic aberration only during fast moves;
  - sub-frame motion blur on everything fast.
- **Never** let heavy grain or compression artefacts show. That was the "crusty" look in our first render.

### 6. Transitions (each scene change uses at least one)

1. **Iris or circle expand:** a dot or shape grows to fill the frame, carrying the next palette.
2. **Shape-fill or morph:** a pill, card or object becomes the new background.
3. **Push-in until the subject fills the frame:** the camera enters a screen, window or object.
4. **Whip-pan** with directional blur (0.12–0.25 s) to the adjacent composition.
5. **Particles re-forming:** the same particles rebuild into the next form.
6. **Typographic hand-off:** the previous word blurs out as the next blurs in, sharing the same line.
7. **Polarity flip on the beat:** light ↔ dark hard cut, synced to a sound hit.
8. **Graphic wipes:** stepped-pixel staircase, eye-blink vignette or stripe sweep. Use sparingly, at most twice per film.

Plain crossfades are allowed only as blur-dissolves under 0.3 s.

### 7. Pacing

- A **new composition or major change every 1.2–2.5 s**. In fast montage beats, words can run 0.2–0.4 s each.
- **Reading holds:** a key line holds 0.8–1.5 s (no line holds longer than 2.0 s), and keeps drifting.
- 15–30 % of frames can be near-static, as reading time. No static stretch over 2.0 s (checked by `tools/qc_holds.py`).
- **Energy shape:** calm open (0–3 s) → rising build → the fastest montage at about 70–80 % of the runtime → a calm, held end card (1.5–2.5 s).
- Alternate light and dark compositions every few beats to reset attention.

### 8. Composition

- One focal point per frame, centred or on a third. Text kept inside a 6–8 % safe margin. In 9:16 work, keep the key text between 25 % and 70 % of frame height.
- Big type is a deliberate visual: words can fill 60–100 % of the frame width, and in extreme close-ups bleed off the edges.
- **Negative space is intentional.** A single word on an open field reads as confident.
- Cards, chips and objects are arranged on diagonals and at different depths, never in flat rows (unless the point is order).

### 9. Visual storytelling

- Every scene has one **object metaphor** tied to the guide's idea. Show the idea through what the objects do. Examples:
  - **Focus:** particles converging into a sharp point; scattered chips pulled into one card.
  - **Compounding:** blocks stacking into an architectural form; a dot grid multiplying.
  - **Distraction:** icons bursting outward; a clean form fracturing.
  - **Systems:** mechanisms locking together; orbit diagrams.
- Data is shown live: counters, gauges and equations that build themselves (as in R3).
- Keep state across the film. An object introduced early comes back, transformed, at the end.

### 10. Never

- **People of any kind:** humans, human silhouettes, mannequins, hands, characters, cartoon figures, or human-centred stock footage. A cursor is the furthest we go.
- Flat, unanimated 2D slides, template looks, or stock motion presets used as they come.
- Linear easing on entrances or exits; everything moving at the same speed; uniform stagger with no variation.
- Static holds over 2 s; dead UI placeholders; text that only fades in or out with no other move.
- Rainbow palettes; more than one accent per composition; more than two typefaces.
- Heavy grain, blotchy compression, bloom on non-emissive surfaces, or crushed muddy blacks.
- Copying any reference's brand, logo, wording or specific scenes.
- Copyrighted music or unlicensed audio. Audio stays original, with credit records.

---

## C. Workflow for each new project

1. Read the guide; pull its palette, type and key ideas. Choose the **one recurring motif**.
2. Write a beat sheet with timings (a change every 1.2–2.5 s). Give each beat its object metaphor and its transition type from section 6.
3. Build in Remotion with Three.js hero elements. Use a fixed library of easings and springs (`tools/` + `src/*/theme.ts`).
4. Render test stills at key beats. Check composition, depth planes and accent discipline against this standard.
5. Draft render at 30fps, then the final at the specified frame rate. Run QC on frames, cadence, static holds and loudness.
6. Deliver the MP4, the project zip and audio credits.
