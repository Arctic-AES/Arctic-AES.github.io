# Active artwork and type

## Procedural environment

The opening background is authored in `src/LiveBackdrop.jsx`. It uses an analytic surface in real XYZ coordinates, structural filaments, translucent bands, time-driven light points, and atmosphere. It is an original decorative environment, not an engineering analysis or a claimed user project.

There are no active raster background assets, image-derived height fields, chrome cutouts, corner models, or photographic city textures. The old city WebP files, image-relief component, global overlay-particle component, and separate corner-chrome renderer have been removed from the project.

WebGL uses Three.js geometry and shaders. The Canvas fallback projects the same analytic scene and continues to animate while visible. Both support day/night palettes, snow or star drift, pause, reduced motion, visibility suspension, and responsive quality budgets. No HDR image, sprite texture, external model, or CDN asset is required for the background.

The supplied Blender file and screenshots were used as earlier references; the originals were not modified. The supplied BUNQ screenshots inform composition and depth only. No BUNQ imagery, models, logos, or proprietary shader source is bundled.

## Type system

- DM Sans: headings, body, and controls.
- Georgia italic: selective emphasis and the hero overlap.
- IBM Plex Mono: metadata.

DM Sans and IBM Plex Mono are served by Google Fonts with local fallbacks. The handwritten and Japanese decorative fonts remain removed.

## Open-source implementation references

Reviewed actual source in drei Sparkles/Float, React Three Fiber’s loop, and Three.js particle examples. These informed time-driven attributes, perspective sizing, low-amplitude motion, and lifecycle management. The background itself uses original geometry and equations. No additional React Three Fiber or drei runtime dependency was needed in the existing React + Three project.

Primary references and source URLs are recorded in `DESIGN_NOTES.md`. Existing library license notices remain in `THIRD_PARTY_LICENSES.txt`.


## Landing and project detail additions

The landing screen reuses the original procedural environment; it introduces no raster background, external logo, or stock project imagery. Supplied component demos are design references only. Contributor avatars are owner-supplied paths, with initials as fallback; the template contains no real contributor names or portraits. Source snippets are also empty and owner-configured.

PrismJS supplies MIT-licensed language tokenization. The code palette, border halo, button lighting, folder transforms, heading gradients, and brand sweep are authored CSS/React. No additional UI kit, D3 runtime, or third-party scene was added. Reference scope and current browser verification limits are recorded in DESIGN_NOTES.md.


The header now includes an original code-native drafting emblem (`BrandMark.jsx`), consisting of construction axes, a central hub, and an open measuring arc. The wordmark highlight is CSS text clipping. `ForegroundStars.jsx` and its CSS supply animated glints and short meteor trails; they use no images, textures, model files, or external artwork. The logo and foreground introduce no personal information.


## Orbital drawing and reflections

`OrbitalDrawing.jsx` authors SVG ellipses, gradient strokes, nodes, a reading mask, and a glass-like crescent. The crescent is a stylized SVG material accent, not a physically refractive 3D material. The drafting corner marks were removed following user feedback; card lighting uses CSS gradients. All artwork is code-native and introduces no raster images, project media, models, fonts, or additional runtime dependencies.

Actual source inspection included OGL's Flowmap.js and Three.js's EllipseCurve.js. They informed local pointer-response and curve behavior only; neither source file was copied into the project and OGL is not a dependency. Existing Three.js license notices remain unchanged. Repository URLs and implementation limits are in DESIGN_NOTES.md.


The screenshot-circled drafting corner motif has been removed, including its component, call sites, and CSS. Lower-page changes use existing typography, section color bands, cards, and one-time/interactive motion; no new images, logos, models, or assets were added.


## Citrus accent and animated gradients

The SCSS example supplied by the user informed moving radial color fields; this implementation is original CSS/React. It does not bundle the sample's base64 raster, fonts, goo filter, or SCSS toolchain. Citrus variants were calculated in OKLCH with Culori as an authoring-only utility, then stored as sRGB hex; Culori is not a Site runtime dependency. Existing dependency/font license notices remain. Optional inspiration/author attribution comments were removed from application files; provenance remains documented here and in DESIGN_NOTES.md.


## Lunar rover project

`public/projects/lunar-rover/` contains the conference presentation supplied by Ashira Sahunalu and four original embedded figures extracted without modification: exploded assembly (slide 14), assembled wheel (slide 13), Ansys deformation (slide 20), and prototype test (slide 23). The PDF is a presentation, not the published paper; the publication is linked separately through its user-supplied AIAA DOI. A CAD assembly was subsequently supplied and is documented below; no raw simulation runs were supplied. Names are taken from the presentation's author list; individual responsibilities remain unspecified.

The portfolio span uses the user's explicit October 2025–March 2026 dates. The presentation's timeline instead starts November 11, 2025. Its design-constraint slide lists 265 N, while the simulation slides and user's results use 256 N. The thermal setup slide has a different temperature pair than its result slide; the project uses the −130 °C / 120 °C result cases supplied by the user. Do not infer physical qualification, verified speed, or endurance from these simulation results. User-authored design reasoning and reflection remain blank.


### Additional Ansys figures

`ansys-total-deformation.jpg`, `ansys-elastic-strain.jpg`, and `ansys-von-mises-stress.jpg` are the three original embedded JPEGs extracted without alteration from the user-supplied `NASA Rock&Roll ANSYS Figure.pdf`. The original PDF attachment was subsequently removed from the site at the user’s request; the three images remain. Images were inspected at their original resolution; captions transcribe their output types and maxima. Elastic strain is m/m, not millimetres. No temperature or run number is added because it is not labeled in these figures.


### Expanded project media

The supplied final AIAA paper is published as `lunar-rover-research-paper.pdf`. The conference deck (25 pages) and paper (11 pages) have WebP page previews and extracted text for the inline document viewer; original PDFs remain available. Brooklyn Schnupp is included as a co-author from the final paper. Reviewer feedback is used as context only and is not bundled into the website.

All six supplied ezgif files contain only one frame. The clean front view is retained as a formally named PNG; near-duplicate views are consolidated and the Onshape workspace image was removed at the user’s request. Covers use a code-rendered three-image collage rather than a flattened image.

The earlier inspection of `Preshira Wheel.step` incorrectly used only the first imported object. A complete import contains 98 solids and represents a full wheel assembly; its filename was corrected to `Lunar Rover Wheel Assembly - Earlier Export.step`. The latest user-confirmed `Hoof-Shaped Wheel for NASA Rovers.step` contains 70 solids and 1,839 faces, with a complete bounding box of approximately 240.98 × 470.41 × 470.41 mm. Full-assembly renders were inspected against the project CAD views. The latest assembly is published under the formal names `lunar-rover-wheel-assembly.step` and `lunar-rover-wheel-assembly.glb`. The GLB is tessellated from all imported objects and consolidated into one draw primitive, with neutral display shading that does not encode material assignments. No wheel geometry was invented.


### Content corrections

At the user's request, the Onshape workspace image (formerly gallery image 8) and the separate Ansys figures PDF are removed from the deployed assets and project metadata. The individual simulation images remain in the gallery. Brooklyn Schnupp's role is Principal Investigator (PI), as clarified by the user; no responsibilities are inferred.


## Personal portrait

`public/images/ashira-sahunalu-portrait.jpg` is the user's supplied `IMG_5911.JPEG`, copied without pixel changes. Responsive derivatives of this original are used on the welcome screen and About me section. The single-image welcome frame uses a 4:5 portrait ratio; CSS positioning keeps the face clear in responsive crops. Personal introduction and bio fields remain blank.


## Portrait delivery

The supplied JPEG remains the original. Responsive WebP derivatives at 400, 800, and 1200 pixels wide preserve its aspect ratio and use quality 82. The opening image is preloaded with the same responsive source set and sizes as the rendered image, then requested eagerly at high priority. About keeps lazy loading and can reuse the cached derivative. `OptimizedImage.jsx` reveals decoded pixels with a short opacity transition, handles already cached images, and disables the transition for reduced motion. Existing frame dimensions and entrance animations are preserved.


## Rover case-study evidence

Summary, analysis, and results include the physical PETG/TPU half-wheel load testing documented on conference slides 21–24 (5 lbf increments, 40 lbf supported, qualitative deformation and damage observations). Thermal and static bump-load methods come from the final paper pages 6–9 and slides 17–20. The problem summarizes the NASA-linked challenge guidelines: https://www.herox.com/NASARockandRoll (load, speed, service-life, interface, and environment). The challenge targets are distinct from demonstrated project results. Approach and reflection remain blank for Ashira to write.


All published raster display images now use `OptimizedImage` and a generated responsive delivery manifest. Technical figures and document derivatives use lossless WebP encoding; a derivative is retained only when smaller than its source. Existing full-size previews and original download links are preserved. Small cover tiles, folder cards, thumbnails, and avatars request small display sizes. Active gallery/document images load eagerly; offscreen media stays lazy. Local imported images receive asynchronous decode and the same reduced-motion-aware fade without modifying their bytes. Regenerate after adding raster assets with `python scripts/optimize-images.py` (Pillow).
