# Tk♛ × Millionaire Habits OS: Master Brand Identity

This is binding for every video, thumbnail, graphic, presentation and brand asset. It is the client's master guidelines, plus the logo system and technical specs built from them. Read it together with `docs/VISUAL_PRODUCTION_STANDARD.md`, which sets motion quality and pacing.

## 1. Brand structure

| Identity | Role | Where it appears |
|---|---|---|
| **Tk♛** | Creator signature and visual identity behind the business | Opening and closing stings, watermarks, selected brand assets. Used subtly. |
| **Millionaire Habits OS** | The main business and community brand | Primary on all products, guides and community materials |

They are two connected identities, not competing brands. Never invent another creator name, and never replace either name.

## 2. Positioning

- **Tagline:** *Design Your Mind. Master Your Execution.*
- **Character:** intelligent, ambitious, futuristic, disciplined, experimental, precise, sophisticated.
- **Communicates:** intentional growth, self-mastery, execution, systems thinking, ambition.
- **Avoid:** generic motivational aesthetics, exaggerated wealth imagery (cash, cars, champagne, gold bling), cheap luxury clichés.

## 3. Colour

| Role | Name | Hex | Use |
|---|---|---|---|
| Primary | Obsidian | `#090B10` | Backgrounds, deep space, type on light |
| Secondary | Graphite | `#171D29` | Surfaces, panels, architecture, gradients |
| Neutral | Silver | `#D9E3F2` | Type on dark, chrome tint, light backgrounds |
| Signature accent | Electric Blue | `#397DFF` | **Selective only:** the crown jewel, one key word, one light source, one line |

**Blue budget:** no more than about 10 % of any frame's area. Use one blue element per composition. Never flood a scene with blue light or fill a background with blue.

Each product keeps its own theme palette (for example, the Focus OS violet) for that product's world. The Tk♛ opening and closing stings, the watermark and the end card always use the master palette above.

## 4. Typography

A single geometric sans system: **Outfit** (SIL Open Font License 1.1, free for commercial use).

> **Video text (client, 9 Dec 2026):** all on-screen text in videos is **Inter Tight** upright (SIL OFL 1.1, `public/fonts-reel/`): headlines 600, numbers 300, labels 500, accent words in Electric Blue. No italic serif. The crown end card keeps its own lettering.

| Level | Weight | Tracking | Case |
|---|---|---|---|
| Wordmark "Tk" | Bold 700 | −3.5 % | As set |
| Display statements | ExtraBold 800 / Bold 700 | −2 % to 0 | Sentence or upper case |
| Brand name "MILLIONAIRE HABITS OS" | Medium 500 | +16 % to +20 % | Upper case |
| Labels, HUD, tagline | Light 300 | +30 % | Upper case |
| Body | Light 300 / Medium 500 | 0 | Sentence case |

Strong editorial hierarchy: no more than three levels per composition, and a size step of at least 2× between display and supporting text. Fonts are in `public/fonts3d/`.

## 5. Logo system

> ### The Compound Crown (current, Nov 2026)
> **Meaning:** seven tapered blades, one for each day of the week, separated by fine gaps so each day stands on its own.
> - Their heights compound toward the centre (each about 1.36× the one outside it), so small daily habits build into excellence, which is the tallest blade.
> - The Electric Blue seam runs through the tallest blade: the line of focus that runs through every day.
> - A slim band and a hairline foundation hold it together.
> - The blades fan gently outward, so the whole reads as a crown opening rather than a row.
>
> **Geometry and rendering**
> - Geometry: `tools/seam_v2.py` (`G4-compound-elegant`) produces `src/brand/seam.json` and `brand/symbol/tk-seam-*.svg`.
> - Realistic render: polished silver in Blender Cycles (`tools/blender/render_seam.py`).
> - Composite: `tools/place_crown.py` places it on the shared starfield and navy backgrounds.
> - Concepts are in `brand/symbol/concepts/v4/`.


> ### Matching minimal set (current, Nov 2026)
> The profile picture and the banner share **one theme**, so they always match.
>
> **Background:** the client's starfield (`brand/identity/starfield-reference.jpg`), re-drawn star by star at full resolution in Silver #D9E3F2, over Obsidian #090B10 with a soft Graphite #171D29 haze. A restrained Electric Blue #397DFF glow sits behind the crown.
>
> **Subject:** the same platinum open crown in both.
>
> **Banner text:** only the two lines, MILLIONAIRE HABITS OS (Bodoni Moda) and ENGINEER YOUR OWN GREATNESS. (Cormorant Garamond, flanked by short blue rules). Stars are cleared from behind the type. Nothing else.
>
> **Scripts:** `tools/minimal_identity.py` and `tools/minimal_banner_type.js`. Deliverables are in `out/crown-minimal/`.
>
> **Superseded:** the Hall of Ascent banner was too detailed. Never mix themes between the profile picture and the banner.


> ### The Crown (current, Nov 2026)
> **Profile picture:** an unmistakable custom crown, minimal, on the client's reference style. One isolated object on pure black at about 60 % of the frame, with no background design, frame or text.
> - **Crown, open:** platinum band with beaded rims, a pavé diamond row on each lip, alternating set sapphires and diamonds, and a large front sapphire.
> - **Spires:** eight faceted spires, the tall ones carrying pearls and inset sapphires, the short ones forming three-blade fleurons.
> - **Finial:** a four-point Electric Blue star on the front spire.
> - **Built and rendered in code:** Blender/Cycles via `tools/blender/crown.py` (with `imperial=True` for the domed study) and `tools/blender/render_profile.py --transparent`, composed by `tools/profile_minimal.py`.
> - **Standalone emblem:** transparent PNG.
>
> **Banner, "The Hall of Ascent":** a colossal colonnade in polished graphite over black marble.
> - Warm amber sun shafts slant through the left windows; cold blue light comes from the right and from the portal.
> - The crown sits on a dais before a silver-framed portal, mirrored in the floor.
> - MILLIONAIRE HABITS OS (Bodoni Moda) sits above the crown and ENGINEER YOUR OWN GREATNESS. (Cormorant Garamond) on the dais line.
> - Scene: `tools/blender/banner_scenes.py hall`; type: `tools/banner_compose.js`.
> - Other concepts (citadel, portal) are in `brand/identity/crown/banner-concepts/`.
>
> **Palette in use:** obsidian and graphite stone, platinum silver, Electric Blue gems and light, plus a warm amber complement for the sun.


> ### Emblem, the Diamond Ring (current, Nov 2026). No letters, ever.
> The profile emblem contains no letters, initials or typography, and no hidden "Tk". It replaces the Tk monogram on the profile picture.
>
> **Form:** a complete total-eclipse ring of constant weight. At 45° (upper right) the light breaks through as a four-point star with lengthened vertical rays, in Electric Blue.
>
> **Meaning:** greatness (the eclipse), the single moment of brilliance (the diamond ring), and a guiding star (ambition, direction).
>
> **No crescents:** the ring stays uniform. Crescent-weighted variants were rejected because a crescent with a star echoes national and religious symbols.
>
> **Files**
> - Vectors: `brand/identity/emblem/` (colour, silver, obsidian, obsidian-blue).
> - Transparent 2048 px PNGs are in each delivery.
> - Geometry and generator: `src/brand/emblem.json`, `tools/emblem_final.py`.
> - Concepts (diamond ring, summit, meridian, ascent, gate, plus three refinements): `brand/identity/emblem-concepts/`.
>
> **Profile picture:** the emblem in satin silver with a blue enamel star, against a night sky after the client's starfield (`brand/identity/starfield-reference.jpg`). Inside the ring the eclipsed disc hides the stars. Composition `EmblemProfile` (`src/brand/Emblem.tsx`).
>
> **Banner, "Zenith":** the emblem's moment as a scene. An eclipse over an engraved summit under the starfield, with the blue four-point star breaking at the upper-right limb exactly as in the emblem. The type is carved into the engraving, and there are no letters in the disc. Composition `V3Banner`.
>
> *(The Tk couture monogram below is retired from the profile picture. Keep it only for signature use on documents if wanted.)*


> ### Identity v3 (current, Nov 2026): premium lifestyle direction
> This replaces both the Seam and the monoline crown on every profile and identity asset.
>
> **Symbol, the Tk couture monogram**
> - A Bodoni Moda 700 **T** with a Bodoni Moda 500 italic **k** tucked beneath its arm.
> - Three Didone spires (hairline rising edge, heavy falling edge) crown the crossbar; the centre spire is Electric Blue enamel.
> - Files: `brand/identity/symbol/` (SVG) and transparent 2048 px PNGs. Generated by `tools/identity_final.py`; 3D geometry in `src/brand/monogram.json`.
> - Selected from five approaches (couture monogram, crowned ligature, eclipse crown, monument, contrast crown) plus three refinements, tested at 24–360 px. See `brand/identity/symbol-concepts/`.
>
> **Profile picture:** the monogram as an object of craft. Silver relief with the blue enamel spire, set in honed black marble under raking gallery light.
>
> **Banner, "Zenith":** an eclipse rising behind a summit engraved in silver hairlines, like banknote guilloché.
> - The Tk mark is engraved faintly into the black disc.
> - One Electric Blue "diamond ring" point breaks at the limb.
> - The type is carved into the engraving.
> - Chosen from five banner concepts (monolith, editorial, ascent, eclipse, summit). See `brand/identity/banner-concepts/`.
>
> **Typography for identity assets**
> - MILLIONAIRE HABITS OS: Bodoni Moda 400, tracked +30 %.
> - ENGINEER YOUR OWN GREATNESS.: Cormorant Garamond 500, tracked +52 %.
> - Both are SIL OFL 1.1 and live in `brand/fonts/`. Outfit remains the system font for video UI and body text.
>
> **Source:** `src/brand/IdentityV3.tsx`; compositions `V3Profile` and `V3Banner`.


> **Current symbol: the Seam (Nov 2026).** It replaces the earlier monoline crown on every profile and identity asset. Files are in `brand/symbol/` (`tk-seam-color`, `mono-silver`, `mono-obsidian`, `on-obsidian`), generated by `tools/symbol_final.py`. The 3D geometry is `src/brand/seam.json`, and the renders are the `ProfilePicture`, `BannerMaster` and `BannerXHeader` compositions (`src/brand/Identity.tsx`).
>
> **Construction (100 grid):**
> - One symmetric crown silhouette: width 64; outer peaks at y 34; centre apex at y 22; valleys at y 51; base at y 70.
> - It is split on its central axis by a 2.4-unit slit holding a 1.5-unit Electric Blue seam (about 4 % of the mark's area).
>
> **Rendering:** satin silver (metalness 1, roughness 0.17) on Obsidian, viewed from slightly above so the bevels catch the overhead light.
>
> **Selection:** chosen from six concepts and three refined finalists, tested as circular avatars at 24–360 px (`brand/symbol/concepts/`).
>
> In the banner, the seam becomes a single line of light on an architectural wall that lands on the mark.


Generated by `tools/brand_mark.py`, with outlines exported to `brand/logo/`. 3D geometry is in `src/brand/crown.json`.

### 5.1 The crown symbol

- **Construction:**
  - One zig-zag **monoline spine** at a single stroke weight (14 units on a 120 × 83 grid), with mitred joins and legs cut flat.
  - The spine reads both as a crown and as an **M**, for Millionaire.
  - A **floating band** of the same weight sits under a 9-unit gap, so the mark looks engineered rather than ornamental.
- **Jewel:** a diamond seated in the centre valley. It is Electric Blue in colour versions and the same colour as the crown in one-colour versions.
- **Geometry:** spine vertices (6,60) (6,18) (34,42) (60,8) (86,42) (114,18) (114,60); band y 69–83. Keep the construction exact; never redraw it by hand.

### 5.2 The Tk♛ wordmark

- "Tk" set in Outfit Bold at −3.5 % tracking, followed by the crown, seated on the baseline.
- The crown is **0.74 × cap height** tall and separated from the k by **0.09 em**.
- The crown is the ♛. Never type a Unicode ♛ in place of the drawn mark in designed assets.

### 5.3 Lockups

| File | Use |
|---|---|
| `lockup-millionaire-habits-os-*` | **Primary lockup for products and community.** MILLIONAIRE HABITS OS leads; Tk♛ is a small signature above; the tagline sits under a hairline rule with a short blue accent. |
| `lockup-signature-*` | Creator lockup for stings and the end card: Tk♛ │ MILLIONAIRE HABITS OS |
| `tk-wordmark-*` | Tk♛ alone: stings, profile marks |
| `crown-symbol-*` | Crown alone: avatars, favicons, watermark corner, 3D hero object |
| `watermark-tk.svg` | Silver at 45 % opacity, bottom-right corner of videos, height about 2.2 % of frame height |

Every lockup comes in `dark`, `light`, `mono-silver` and `mono-obsidian`.

- **Clear space:** the height of the crown band × 2 on every side.
- **Minimum sizes:** wordmark 18 px tall on screen; crown symbol 16 px.

**Never:**
- recolour the crown outside the palette;
- put the jewel in any colour other than blue or the crown's own colour;
- stretch, skew, outline, add drop shadows to, or rotate the flat mark;
- put the mark on a busy background without a plate;
- make Tk♛ larger than MILLIONAIRE HABITS OS on product materials.

## 6. 3D art direction (the Tk♛ world)

- **Materials:**
  - polished chrome (metalness 1, roughness 0.08–0.15);
  - brushed metal (anisotropic look, roughness 0.3–0.45);
  - translucent and frosted glass (transmission, thickness, IOR about 1.5);
  - graphite stone or concrete for architecture.
- **Forms:**
  - futuristic architecture (fins, colonnades, monolith slabs, stepped plinths);
  - mechanical systems (gears, rails, locking mechanisms, rings);
  - abstract geometric structures;
  - the crown geometry used as a 3D object.
- **Light:**
  - obsidian environment; cool silver key light; graphite fill;
  - **one** Electric Blue light per shot (rim, jewel glow or a volumetric shaft);
  - controlled volumetric beams, few and deliberate;
  - reflections should show studio softboxes on chrome.
- **Rendering:** real-time physically based rendering (Three.js) with environment-map reflections, soft shadows, depth of field and bloom on emissives only. This is the path that meets "professionally rendered" and the visual production standard's render-time targets on our hardware.
- **Never:**
  - flat 2D shapes pretending to be 3D;
  - human figures, silhouettes, hands, characters, cartoons, or human-centred stock footage.

## 7. Motion identity

The full rules are in `docs/VISUAL_PRODUCTION_STANDARD.md`. In short:

- fast attack with a long settle (ease-out expo/quart, damped springs);
- precise camera choreography (push, orbit, crane, push-in until the subject fills the frame);
- transitions carried by objects or the camera;
- a change every 1.2–2.5 s, and no static hold longer than 2 s.

## 8. Creator signature in productions

- **Opening:** a Tk♛ chrome-crown sting (`TkSting` composition) of 2.5–4 s, or a short version of about 1.2 s inside the film's first beat.
- **Closing:** the end card uses `lockup-signature` or the product lockup, with no sales pitch unless the brief asks for one.
- **Throughout:** the watermark, bottom-right, at 45 % silver.

## 9. Consistency checklist (before any asset ships)

- [ ] Palette is Obsidian, Graphite, Silver and Electric Blue, with blue used selectively (product theme colours appear only inside that product's world).
- [ ] Type is Outfit and follows the hierarchy above.
- [ ] Logo files come from `brand/logo/`; nothing redrawn or retyped.
- [ ] Millionaire Habits OS is primary on products; Tk♛ is a subtle signature.
- [ ] No people, silhouettes, hands or characters.
- [ ] 3D uses chrome, glass or brushed metal with deliberate lighting; no flat fakes.
- [ ] Motion meets the visual production standard (easing, pacing, transitions).
- [ ] Audio is original, with a credits file.


## 10. Video export standard (client requirement, Nov 2026)

| Setting | Standard |
|---|---|
| Resolution | 4K Ultra HD where supported: vertical 9:16 is **2160 × 3840**. Use 1080 × 1920 otherwise. |
| Frame rate | **120fps**, rendered natively (client standard from Video 02 onward). Platforms play vertical video back at up to 60fps. Never interpolate frames. |
| Format | MP4, H.264 (high profile, level 5.2 at 4K) or H.265, BT.709, AAC 320k. |
| Bitrate | Quality-driven (CRF 10–14), so detail is preserved; no fixed low cap. |

- **Vector and motion-graphics projects:** render at native 4K (Remotion `--scale=2`). That is a real increase in detail, not an upscale.
- **Gold or gradient text:** draw it as SVG `<text>` with a gradient fill. CSS `background-clip: text` combined with a filter or animated opacity can render as a solid block in headless video renders.
- **QC every master:** check the frame count and even cadence, check for static holds, check loudness (−14 LUFS, −1.2 dBTP), and inspect frames taken from the *encoded video*, not only still renders.
