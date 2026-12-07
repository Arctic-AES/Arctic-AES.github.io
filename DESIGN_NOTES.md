# Immersive portfolio review

## Seven concrete problems and corrections

| Problem in the prior version | Correction |
| --- | --- |
| A static city picture dominated the opening | Deleted the image assets and all panorama references. The environment is now procedural. |
| Particle depth was a shallow relief of that picture | Replaced pixel sampling with an analytic 3D surface and a perspective camera. |
| Corner chrome crossed the newest-project frame | Removed the decorative corner model and its renderer entirely. |
| Faceted chrome fallback lighting looked pasted in | Replaced the separate material treatment with one coherent silver/cobalt scene. |
| The background stopped after its entrance | Motion continues while visible, with a shared Pause/Play control and reduced-motion support. |
| Separate dust, city, chrome, and parallax effects competed | One decorative scene owns atmosphere, structure, light flow, pointer response, and camera movement. It stays below content. |
| The blank feature panel overwhelmed the hero | Reduced its height, removed glass bleed-through, and reserved its clear frame exclusively for the newest project. |

The original DM Sans / Georgia pairing remains, and all personal fields are still blank. About remains above Projects. Existing project chapters, timeline, credentials, languages, coursework, and CAD viewer are retained.

## What was actually inspected

The user supplied five BUNQ screenshots showing its opening, spatial work gallery, room-like section, footer, and typography/particle composition. These clarify the intended relationship: foreground content sits in a continuous environment with depth, atmosphere, and localized pointer reaction.

The BUNQ homepage was opened in the review browser. Its loader stopped at 75%. Console inspection identified the cause: this remote browser has WebGL disabled and Three.js cannot create a context. A separate local diagnostic also returned false for ordinary and strict WebGL2 creation. Full live BUNQ motion could not be viewed here. The published hero image, supplied screenshots, actual served HTML/JS/CSS, and the team’s technical explanation were inspected instead.

### Nakagawa reference

[Nakagawa](https://nakagawa-corp.com/) was opened successfully in the review browser. Its opening shows a full-viewport architectural scene with moving light/shadow and restrained foreground type. The useful principle is a continuous atmosphere with clear reading space. Its public HTML was inspected, including references to its WordPress theme scripts and Splide. Attempts to retrieve `home.min.js` and `common.min.js` returned HTTP 503, so their implementation was not verified. No Nakagawa artwork, text, or source was copied.

### BUNQ primary implementation sources

- [BUNQ LABS](https://bunqlabs.com/)
- [ZERO technical case study, by BUNQ founder Sindhur Dutta](https://tympanus.net/codrops/2026/07/17/zero-the-engineering-behind-a-defiant-interactive-narrative/): procedural GLSL backgrounds, render-layer separation, adaptive quality, and initialization/lifecycle patterns.
- [Served entry module](https://bunqlabs.com/_astro/Layout.astro_astro_type_script_index_0_lang.DGOHhucf.js): dependencies and intersection-based frame control.
- [Served fluid module](https://bunqlabs.com/_astro/fluid.ClJNiYIC.js): pointer splats, advection, curl, pressure/dissipation, and render-target management.
- [Served frame module](https://bunqlabs.com/_astro/frame.F1uTjI3d.js): invalidation and reason-keyed pause handling.
- [Served device module](https://bunqlabs.com/_astro/device.DPjZLYQG.js): coarse-pointer and reduced-motion checks.

These hashed URLs reflect the inspected deployment and can change. They are reference material; proprietary BUNQ source and artwork were not copied into this project.

### Open-source code inspected

- [drei Sparkles.tsx](https://github.com/pmndrs/drei/blob/master/src/core/Sparkles.tsx): time uniforms, per-particle attributes, perspective point size, and radial point falloff.
- [drei Float.tsx](https://github.com/pmndrs/drei/blob/master/src/core/Float.tsx): bounded, low-amplitude floating movement.
- [React Three Fiber loop.ts](https://github.com/pmndrs/react-three-fiber/blob/master/packages/fiber/src/core/loop.ts): frame timing, invalidation, and inactive-root handling.
- [Three.js particle example](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_buffergeometry_custom_attributes_particles.html): BufferGeometry attributes and shader point rendering.
- Licenses: [drei MIT](https://github.com/pmndrs/drei/blob/master/LICENSE), [R3F MIT](https://github.com/pmndrs/react-three-fiber/blob/master/LICENSE), [Three.js MIT](https://github.com/mrdoob/three.js/blob/dev/LICENSE).

The implementation keeps the existing React + Three stack. Its geometry, surface math, and visual composition are original. No external model or generated picture is required to create the environment.

## Validation

Three review passes covered reference/source inspection, scene and interface implementation, then browser/source QA. An independent final agent found no blocking lifecycle or surface-math issue.

- Browser reviewed the night and day opening, theme persistence after reload, pointer-reaction telemetry, pause/resume, project filters, process-tab selection, dialog Escape, and 3D-view entry.
- Responsive previews at 375 and 768 CSS pixels showed no horizontal overflow; mobile navigation expanded and closed after selecting About.
- The backdrop reports the Canvas renderer in this review browser. Its frame counter advances while running and stops after the final pause draw. The active hero contains no raster image elements.
- WebGL is disabled in this browser. GPU shaders and rendering were source-reviewed, but their rendered appearance could not be verified here. The Canvas fallback was visually reviewed. GPU surface sparks may be lighter than Canvas sparks in the daytime palette.
- Day/night mode is persisted locally. Snow falls in day mode; night uses slow star drift and subtle blue atmospheric wisps. Motion controls and system reduced-motion preferences apply to both.

Production build and whitespace checks are run before packaging. Temporary graphics and responsive QA pages are removed from the published artifact.

## Subtle-motion refinement

Five additions/refinements keep the environment behind the content:

1. Seconds-based exponential easing smooths camera and local pointer response. Pointer travel is reduced from .7 to .24 world units horizontally, with lower reaction strength. Desktop/mobile frame budgets target 60/30 Hz with lighter geometry.
2. Distance falloff and feathered top/bottom masking soften the horizon, foreground, and edge transitions. Louver opacity and grid contrast are reduced.
3. Clicking non-interactive hero space launches one low-amplitude, 2.4-second expanding surface ripple. Repeated clicks replace it rather than stacking effects. Buttons and links are excluded; pause and reduced motion disable it.
4. Particles fade in and out at their wrap boundaries, avoiding visible respawns. Snow/star and surface-particle counts and speeds are lower.
5. Broad atmospheric light now rises and falls slowly, with low-opacity silver/cobalt shading. It uses the existing scene and no additional asset or color family.

Browser review confirmed the quieter night/day opening, running frame progression, click-ripple activation, and stable frames/no ripple while paused. Canvas fallback was reviewed visually; this browser still lacks WebGL, so GPU appearance remains source-reviewed. Production build and whitespace checks pass before packaging.

## Work categories and five visual quality improvements

Work now supports Robotics, Propulsion, Software, Aerodynamics, Structures, Thermal, and Mechanisms, plus All work. The first three categories lead the filter list and card order. The three new slots have blank content and stable new IDs; all existing IDs remain intact.

1. A sticky, horizontally scrollable filter row keeps categories reachable on desktop and mobile. Selection has an underline and icons; focus scrolls only the row. Filter layout settles immediately, with a short entrance fade rather than moving hit targets.
2. Category-specific line icons and understated geometric placeholders distinguish empty slots. Brackets explicitly mark missing images and project titles; no user work or results are invented.
3. Framed cards provide clear hover/focus borders, a View process affordance, and consistent captions. Touch layouts always show the action.
4. Dialog close controls and process tabs stay reachable while reading. Close and view controls have larger targets. The image placeholder now fills the dialog and contains its decorative geometry.
5. Case-study text and metadata have larger type, stronger contrast in both themes, better reading widths, and responsive facts columns. Redundant category labels are removed.

Browser validation: Software and Propulsion filters produce one matching slot; All work restores seven. Software opens its own case study; process keyboard End selects Reflection, and Escape closes the dialog. At 375 CSS pixels, page width equals scroll width, and the dialog's own width equals its scroll width. The new placeholder is full-width and positioned within its container. Night and day Work layouts are visually reviewed. The final production build and whitespace checks run before packaging; the temporary responsive QA page is excluded.

## Category scrolling, Avionics, and Vibrations

Added explicit 44-pixel left/right category-scroll controls when the row overflows. The controls smoothly move by approximately one visible group; they disable at the corresponding edge and disappear when everything fits. Native touch/trackpad scrolling remains available. Keyboard Left/Right moves filter focus, Home/End jumps, and Enter selects. Focus reveals the chosen category within the row. Reduced-motion preferences use immediate scrolling. A ResizeObserver and passive scroll listener keep edge states current and clean up on unmount.

Avionics and Vibrations now have their own icons, filters, and blank slots (IDs 08 and 09). All nine project categories preserve blank personal/project data; All work remains the reset filter. No results or project history are prefilled.

Validation: at the 375-pixel mobile preview, a right-arrow click moved the row from 0 to 180 pixels and enabled the left control. Keyboard End focused Mechanisms and Enter selected it. Avionics and Vibrations were selectable. The page width matched its scroll width. Source checks verified nine categories, unique IDs, and an empty featured-project state. Production build and whitespace checks pass before packaging; the responsive QA page is removed.

## Project metadata, families, and role progression

- Explicit project start/end dates and an ongoing flag render From/To or Present on cards, project detail views, and a populated featured project. Calendar parsing supports day, month, or year precision without timezone conversion; invalid/reversed ranges stay unfilled. Legacy timeframe/year data remains supported.
- Experience groups successive roles beneath one organization with a shared connector, individual spans, and expandable contributions. Milestones remain separate. The blank template contains one unnamed organization with two unnamed positions.
- 3D model is the first visual selector. It opens automatically only when a model is configured; otherwise Images is the initial view.
- Projects accept multiple discipline tags and a parentId. All/Main/Subproject filtering combines with discipline filtering; sorting supports project groups/newest/oldest. A blank Software subproject under the blank Robotics project and a dual-tagged Structures/Thermal slot demonstrate the data relationships without invented work.
- Connected projects provides navigation between parent and child case studies. Navigation resets process and media state and scrolls the detail view to the top; closing restores the original card focus. Empty filter intersections offer a reset action.

Browser validation covers one subproject, empty combined filters/reset, two Thermal matches from a dual-tagged project, related-project navigation/Escape/focus restoration, 3D-before-Images selector order, date placeholders, mobile role expansion, and no page overflow at 375 CSS pixels. Date/hierarchy regression assertions and the final production build run before packaging.

## Earlier main-project landing view (superseded)

All work now opens Main projects only. The lower row contains two choices, Main projects and Subprojects; the combined All projects option is removed. Selecting All work or resetting empty results returns to the main-project view. Main cards with child projects identify that connection without listing the subproject card in the default view. Subprojects remain independently filterable and navigable through Connected projects.

Browser verified eight main placeholder cards by default, one child placeholder under Subprojects, and restoration of the main view when All work is selected.


## Landing, project folders, and project history update

The latest design keeps two quiet color families (graphite and silver) with cobalt as the accent. Large headings have a restrained color fade. The supplied Hero31 code informed entrance timing, text grouping, and an explicit entry action; the portfolio does not copy its product marketing content, logo row, external raster image, or signup UI. The supplied avatar, border-beam, and neumorphic button demos informed contributor presentation and subtle interaction lighting. Their missing custom components were not imported; these components are original implementations using the existing stack. The card demo informed only an upper-edge highlight.

[Gregory Lalle](https://gregorylalle.com/) was retrieved as static HTML. Its live page transition could not be viewed in this environment, so no claim of matching its animation is made. The implemented transition uses Motion exit/entry sequencing, a brief fade/blur/rise, immediate skip, and reduced-motion handling. A session entry flag and deep-section links avoid repeatedly gating visitors.

All projects now means main covers with animated subproject stacks. CSS perspective and transforms provide layering without another WebGL scene. A native toggle supports touch and keyboard, closed children leave the tab order, Escape closes the stack, and expanded cards occupy reserved layout space. Main-only and subproject-only flat filters remain available. Discipline filtering can reveal a parent folder through a matching child.

Experience & Milestones combines actual configured projects and milestone entries. Its default chronological timeline has an alternative Connections map. [D3's tree documentation](https://d3js.org/d3-hierarchy/tree) explains radial coordinate layouts; [D3's force simulation documentation](https://d3js.org/d3-force/simulation) describes dynamic physics layouts. The implemented map uses an original deterministic SVG/HTML layout to keep nodes stable and keyboard reachable; D3 is not bundled and its source was not copied. Connections only represent explicit data references. Organization/position progression is retained in the separate Experience section.

[PrismJS](https://prismjs.com/) is the only new runtime dependency. Its grammars tokenize configured source; React renders escaped text spans with theme-specific colors. No code execution or raw-HTML injection is used. Contributors remain blank until supplied. Its MIT notice is included in THIRD_PARTY_LICENSES.txt.

The supplied accessibility guidance informed native links/buttons, modal background inertness, focus containment/restoration, skip navigation, pause controls, and reduced-motion fallbacks. This is not a claim of a full accessibility audit.

Source validation covers 17 automated metadata, hierarchy, timeline, and token-preservation tests. Static React render checks also verify intro gating, escaped code, source-file controls, and blank contributors. Production compilation and whitespace checks run before packaging. Automatic approval review blocked browser preview due the usage limit. No new screenshot, live-transition observation, responsive browser check, focus-trap interaction check, or clipboard test is available for this update. Earlier browser results in this document describe earlier versions only.


## Five refinement passes: landing, header, and foreground

**Scope:** the complete entry path from the landing screen to the portfolio and back through Main page, including shared branding, compact navigation, theme and motion controls, blank identity text, decorative-scene loading fallback, and the proposed narrow-width rules. Project dialogs, code-copy errors, the full work gallery, and the lower page are outside this review. This is an implementation review using available source guidance, not a branch/PR review or a full-site visual approval.

**Recon:** React 19, Motion, Three.js, custom CSS, DM Sans / Georgia / IBM Plex Mono, and the existing graphite/silver/cobalt tokens remain in use. README.md, ASSET_NOTES.md, and this design document were found. No AGENTS.md, CONTRIBUTING.md, CODING_STANDARDS.md, CLAUDE.md, Storybook documentation, or interface ADR was found in the checkout. Vite builds with the supported build-site helper; regression checks use `node --test tests/*.test.js`.

| Domain | Coverage and evidence |
| --- | --- |
| Accessibility | Source reviewed using the supplied guidance: IntroGate.jsx, main.jsx header, ForegroundStars.jsx, shared focus styles, reduced-motion rules. Native links/buttons, names, hidden decoration, focus targets, menu Escape, and pause wiring checked. Keyboard/screen-reader walks, 320px reflow, 200% zoom, and actual focus rendering: Not verified. |
| Layout | Not reviewed as a domain: better-layout and its references were not supplied. Header breakpoints were adjusted for the added return link, without a rendered-fit claim. |
| Writing | Not reviewed as a domain: better-writing was not supplied. Main page and scene-motion labels describe the implemented actions. |
| Typography | Source reviewed using the supplied better-typography attachment: wordmark, font fallback behavior, intro identity, and intro paragraph. The original font pairing is retained; declared wrapping and unitless line-height inspected. Font loading, rendered wrapping and zoom: Not verified. Its referenced companion files were unavailable. |
| Colors | Not reviewed as a domain: better-colors was not supplied. The existing palette is reused; rendered contrast was not measured. |
| UI polish | Not reviewed as a domain: better-ui was not supplied. Requested text clipping and decorative CSS motion were implemented and source-checked; visual quality remains Not verified. |

The better-interface orchestration text was supplied inline. Its referenced review-format.md was unavailable, so this section explicitly reports scope, coverage, findings, verification, and a qualified verdict.

| Pass | Evidence inspected | Refinement and recheck |
| --- | --- | --- |
| 1 — Shared brand | style.css:633–642, BrandMark.jsx, both header call sites | Deleted the link-wide overlay. Applied one 2.6-second sweep to the letters with background-clip:text, plus reduced-motion and forced-color fallbacks. Added an original drafting mark with hidden decorative SVG semantics. |
| 2 — Navigation and focus | IntroGate.jsx return handler and heading ref; main.jsx header; style.css compact-navigation rules | Added Main page as a real #landing link with an internal transition, native modified-click fallback, title update, theme synchronization, and heading focus. Compact-menu Escape restores toggle focus; toggle grows to 44px. Static entry/hash rendering rechecked. |
| 3 — Typography resilience | intro.css identity and paragraph rules; style.css root font rules | Allowed long owner-supplied words to wrap, used em tracking on the intro brand, added pretty paragraph wrapping, and removed blanket font-synthesis suppression. No font was replaced. Source declarations and compilation checked. |
| 4 — Foreground motion | ForegroundStars.jsx and foregroundStars.css; pause props in both scenes | Added sparse perimeter glints/trails, corrected the bright trail head to face its direction of travel, reduced mobile count, and connected pause/offscreen/hidden-tab/reduced-motion behavior. Decoration remains outside the tab order and ignores input. Static paused markup checked. |
| 5 — Integrated entry path | Landing precedence, one-scene mounting, return-link semantics, final source diff | Confirmed explicit #landing overrides the stored entered flag, deep project-section links bypass the landing screen, and both scenes contain the shared mark and foreground component. Ran static React checks, all 17 regression tests, whitespace checks, then production compilation before packaging. |

Consolidated source findings corrected during these passes (ranked by impact; no rendered failures are inferred):

| Severity | Location | Before | After | Why |
| --- | --- | --- | --- | --- |
| LOW | src/style.css:633, src/style.css:638 | A pseudo-element swept across the entire link in .85s. | Deleted the overlay; only .brand-word receives a 2.6s clipped sweep. | Matches the requested text-only highlight without changing the control's hit area. |
| LOW | src/intro.css:17, src/intro.css:25 | Owner-supplied identity/animated word boxes lacked an explicit long-token wrap rule. | min-width/max-width constraints and overflow-wrap:anywhere. | Allows future long names or technical terms to break within their reading area; actual 320px/zoom behavior remains unverified. |
| LOW | src/style.css:3 | Root font-synthesis:none globally suppressed fallback synthesis. | Deleted the blanket declaration. | Allows fallback fonts to supply emphasis if an intended font face is unavailable. |

**Verification:** `node --test tests/*.test.js` passed 17/17. Static React rendering passed for the fresh intro, #landing overriding session entry, deep-section bypass, paused/non-interactive star markup, and decorative logo semantics. An attempted full-App SSR harness was incompatible with Motion's projection setup in the artificial window stub; that attempt does not establish runtime success or a site defect. The narrower component render checks passed. Production build and `git diff --check` run before packaging. Browser preview remains blocked by automatic approval review because the usage limit was reached; no browser workaround was used.

**Verdict:** source checks complete for the stated scope, with no remaining confirmed source blocker. Visual, responsive, keyboard, screen-reader, contrast, animation, and full browser-flow approval are **Not verified**. Unavailable domains are **Not reviewed**; this is not holistic approval.


## Personal landing and clipped-letter correction

The user reported clipped p/f glyphs on both opening screens. The landing used `.intro-line-clip` overflow masks and a 1.0 line-height; the portfolio italic title used a .9 line-height while its gradient was clipped to the glyphs' element painting area. These source conditions restrict room for descenders/overhangs. The old landing masks are deleted. The portfolio's `.title-script` now uses 1.15 line-height plus .1em top, .25em bottom, and horizontal paint padding; adjusted negative margins retain the overlapping composition. The new landing `.intro-name` uses 1.2 line-height, safe padding, and open overflow. The reported visual failure was not independently reproduced in a browser; the source fix targets both restrictive boxes.

The landing is now a personal welcome: “Hi, I’m [name]” as its large masthead, with a distinct smaller role/introduction column and an Enter portfolio action. Its broad copy reflects the user's mechanical-engineering, aerospace, robotics, and simulation interests. It contains no real name, university, project outcome, photograph, or contact detail. Name/role/introduction remain configurable through the existing content fields; all project and experience entries remain blank. The existing portfolio composition and newest-project panel remain intact. Fonts, palette, controls, foreground motion, theme persistence, and return-to-landing behavior are retained.

Verification: 17 regression tests pass, and static React rendering confirms the personal [name] heading, distinct landing copy, removal of all cropped line/word reveal wrappers, one h1, entry action, #landing precedence, and direct-section bypass. Production build and whitespace checks run before publication. Automatic approval review previously blocked browser preview due the usage limit. Glyph appearance, narrow-width layout, and transition behavior remain browser-unverified for this update.


## Implemented drafting and material detail

The approved research direction is implemented in the existing React/Motion/Three interface:

- A large, quiet orbital drawing behind the personal landing uses two broken ellipses with node details. Rotation is slow (78/110 seconds), parallax stays under 8px, and an SVG mask reduces contrast in the masthead reading area. A cropped translucent SVG crescent provides an additional near layer without crossing the project feature.
- The portfolio surface has 11 desktop / 7 mobile analytic flow contours with a single traveling cobalt highlight. It replaces rigid cross-brace rows and the old moving light seam. Curves stay ordered and anchored at their boundary; Canvas and GPU versions share equations and animation time.
- Pointer lighting on project/featured media is implemented through per-card CSS coordinates, one coalesced frame update, bounded positions, leave/unmount cancellation, and a static keyboard-focus treatment. It does not distort project geometry or source text.
- Construction marks draw once by section/detail headings. Existing content, fonts, [name] placeholder, disciplines, folders, roles, and project data are retained.
- The landing's orbit enlarges/fades on departure; a short rounded-to-rectangular outline completes the arrival. Independent source review caught an exiting-subtree state propagation error; useIsPresent now drives the orbital departure directly. The viewport outline is a sibling of the transformed content so its fixed positioning cannot be captured by the content transform. This is a two-stage graphic sequence, not a continuous shared-geometry morph.

### Source and repository inspection

Used the connected GitHub reader to inspect actual public source:

- [OGL Flowmap.js](https://github.com/oframe/ogl/blob/master/src/extras/Flowmap.js), inspected blob `5bd96843fab3c2946be1e91c16642edc622f2188`: ping-pong render targets, pointer velocity stamping, local falloff, and dissipation. OGL was not installed and its shader was not copied; the implementation uses bounded/eased local coordinates and the existing analytic surface response.
- [Three.js EllipseCurve.js](https://github.com/mrdoob/three.js/blob/dev/src/extras/curves/EllipseCurve.js), inspected blob `c0c1f64763036e3b27a9ddc2619dfc006436334e`: curve parameterization, angle direction, and rotation about the center. The landing uses native SVG ellipses and original arrangement.
- [Three.js LICENSE](https://github.com/mrdoob/three.js/blob/dev/LICENSE): MIT; existing bundled notices retained.
- Installed Three.js LineSegments and ShaderMaterial implementations were inspected for the contour renderer.

The prior [flowmap tutorial](https://tympanus.net/codrops/2019/09/25/mouse-flowmap-deformation-with-ogl/), [Corentin Bernadou case study](https://tympanus.net/codrops/2026/03/05/inside-corentin-bernadous-portfolio-swiss-inspired-layouts-webgl-geometry-and-thoughtful-motion/), and [material-motion breakdown](https://tympanus.net/codrops/2026/02/04/making-motion-behave-inside-vladyslav-penevs-production-ready-interaction-systems/) remain design references. No third-party site artwork or proprietary code is copied. A new live-site teardown was unnecessary for these bounded effects.

### Contrast and verification

The palette now separates the graphite background, brighter silver text, and cobalt action color. Both wrappers receive themeTokens; the page and browser theme colors follow the same palette. Heading gradients remain opaque. Specified solid-color checks include:

| Foreground / background | Ratio |
| --- | --- |
| Night secondary text #bdcadc / card #172941 | 8.84:1 |
| Day secondary text #465a73 / opening #eaf0f7 | 6.16:1 |
| White action text / cobalt #2856ed | 5.76:1 |
| Night control edge #718bad / card #172941 | 4.20:1 |
| Day control edge #71829b / paper #f5f8fc | 3.67:1 |

All 19 regression tests pass, including new solid-surface contrast and pointer-coordinate bounds checks. Static React rendering verifies [name], token wiring, masked orbital/crescent SVG, paused/hidden decoration, construction marks, and direct-section bypass. Contour math checks sampled desktop/mobile levels over time for bounded coordinates, preserved order, and pulse wrap fades. An independent source audit reviewed SVG IDs/masks, cleanup, pause, reduced motion, and exit-presence behavior. Production compilation and whitespace checks run before packaging.

Automatic approval review previously blocked browser preview due the usage limit; no alternate browser path was used. Appearance, rendered text/background contrast across animated frames, pointer feel, GPU shader output, and transitions remain browser-unverified. Solid-palette tests are not full accessibility approval.


## Removed corner marks and strengthened the lower half

The supplied screenshot identified the small disconnected drafting brackets above the work introduction. They were decorative construction marks, with no interaction or information. Removed ConstructionMark.jsx, all heading/detail call sites, and its CSS. The supplied screenshot is reference-only and was not modified.

Implemented five connected refinements to the lower half while retaining the original fonts, graphite/silver/cobalt palette, structure, and blank personal data:

1. Journey rows now have more visible surfaces and separators, one-time scroll entrances, and linked row/node hover/focus feedback. Timeline and Connections remain available.
2. Experience organizations use framed reading cards; expanded positions have a filled connector node. Connector alignment was recalculated for the 50px organization icon and narrow-screen indentation.
3. Résumé and Credentials share a full-width silver background with dark text and local dark-blue focus indicators. The empty résumé remains non-interactive; verification links appear only when configured.
4. Languages and Coursework use separate bordered panels with larger labels and a clear cobalt top rule. They reveal on entry and stack below 760px.
5. Contact has a full-width cobalt background, opaque white heading, pale secondary text, and clear link treatments. Its content reveals once; configured email arrows move briefly on interaction. Empty contact fields remain placeholders.

The former corner-mark notes describe the preceding version and are superseded by this change. Lower motion is limited to short one-time or interactive transitions; reduced motion follows the existing MotionConfig/CSS guards. No new continuous lower-page animation, fake personal content, decorative labels, or status bars were introduced.

Verification: all 19 tests pass. Contrast assertions now include silver/contact section text at 4.5:1 and focus colors at 3:1 against their specified solid backgrounds. Static React rendering confirms unique section anchors, absence of construction-mark markup, the silver/cobalt tokens, two learning panels, credential rows, and blank résumé/contact states. Both modified JSX modules parse, and whitespace checks pass. Production compilation runs before packaging. Browser preview remains unverified following the earlier automatic approval-review usage-limit block; the source checks do not establish rendered layout or animation quality.


## Whole-site color and UI pass

Scope: the landing and portfolio presentation, the shared theme/motion/menu controls, primary actions, filter/process interactions, card imagery, and source-copy icon. The supplied better-colors text and better-ui attachment were applied conservatively within the existing React/Motion/CSS implementation. Their referenced companion Markdown files were not supplied; optical judgment and rendered-color review are not claimed.

The user requested a cutting color and animated section backgrounds across the whole site, superseding the earlier cobalt-only action treatment. The palette now uses citrus for primary emphasis/selection and blue/cyan for atmosphere. This cool/warm separation is informed by [Adobe's color relationships guide](https://www.adobe.com/uk/creativecloud/design/discover/complementary-colors.html) and [Figma's color theory overview](https://www.figma.com/resource-library/what-is-color-theory/); the arrangement is a design choice, not a claim that exact complementary hue angles ensure accessibility.

Culori generated the citrus steps at a constant OKLCH hue (seed hue 118.76 degrees). The solid #d9f36a has L .918 / C .164; hover #cbe45a has L .874 / C .164; day text #3b4600 has L .371 / C .088 after sRGB gamut fitting. The site retains hex notation. Role tokens consume these values, and the former --blue token is replaced by accent text/fill/border/focus roles. No unused status ramps are introduced. Blue is atmospheric; citrus supplies action emphasis. Filled peers do not compete with the primary entry/explore action.

Eleven gradient regions exist in the blank template: one on the landing, nine portfolio sections, and one within the empty portrait frame. Large radial fields move slowly through bounded transform paths. Shared maximum-opacity profiles keep reading colors predictable. The portrait treatment is stronger; text on it has a dedicated on-artwork role. All gradient motion shares pause state across both views, freezes offscreen/hidden, and stops for reduced motion. A compact header motion control makes pausing reachable from the lower page. Backgrounds ignore input and are hidden from assistive technology.

Source findings corrected:

| Severity | Location | Before | After | Why |
| --- | --- | --- | --- | --- |
| MEDIUM | src/palette.js:1 | Accent roles were spread between --blue and literal action colors. | Primitive values map to semantic text/fill/border/focus/ambient tokens. | Keeps each color role stable across both appearances. |
| MEDIUM | src/main.jsx:92, src/IntroGate.jsx | Press scales differed between .975, .985, and .98. | .96 over 150ms with ease-out; disabled CSS actions excluded. | Consistent feedback across shared actions. |
| LOW | src/useThemeSwitch.js, src/main.jsx:198 | Palette changes could trigger existing color transitions together. | Transition suppression, flush, committed palette swap, next-frame restoration. | Applies the supplied theme-switch recipe; visual smear was not browser-observed. |
| LOW | src/StateIcon.jsx | Theme/play/menu/copy icons swapped immediately. | Fixed-size cross-fade with .3s no-bounce spring; reduced-motion opacity only. | Changes state without layout shifts. |
| LOW | src/style.css, src/effects.css, src/lowerSections.css | Hover styling was not consistently pointer-gated. | Hover-only selectors are inside hover-capable media rules, with keyboard focus kept outside. | Prevents hover-only treatment from being the touch interaction state. |
| LOW | src/main.jsx, src/premium.css | Tab/row animation and overlay/image treatment varied. | Instant process swaps, stable filter underline, at-most-150ms row feedback, inset black/white image outlines, contained dialog overscroll. | Keeps frequent controls responsive and surface treatment consistent. |

Measured with Culori/WCAG luminance calculations: dark action text #131508 on citrus #d9f36a is 14.91:1; night citrus text on #0a1423 is 14.93:1; day accent text #3b4600 on #f5f8fc is 9.56:1. Twenty tests include solid-pair checks and conservative gradient peak-envelope compositing at the declared maximum opacities. They do not measure every pixel of the existing WebGL scene or a user's future images. [W3C contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) supplies the text thresholds.

UI source checks include theme-hook flush/commit/cleanup order and rapid toggles, StateIcon initial render, SVG masks/stacking, per-section pause wiring, and static React rendering of the personal placeholder landing and portfolio controls. No additional Site runtime dependency was added. Production compilation and whitespace checks run before packaging.

Optional attribution comments and the old template title were removed from application source; required dependency/license notices were preserved. The two uploaded guides and user-supplied reference snippet were not modified.

Verdict: source validation complete for the implemented scope. Browser preview is still unverified following the earlier automatic approval-review usage-limit block. Rendered contrast over animation, narrow-screen fit, optical alignment, icon replay, and live theme transitions are Not verified; this is not full visual/accessibility approval.

## Project file organization and intro control update

Added a file workspace to each project, before collaborators/source snippets. The existing semantic palette, native controls, and component styling are reused. All files / General / named folders show visible counts, run notes, source labels (Published vs This browser), search, sorting, and contextual empty states. Multi-file input accepts all extensions; file dragging has an equivalent Add files button. Local folders and files support edit/move/remove, with undo after removal. Deleting a folder preserves files by moving them to General. File names/notes wrap on narrow layouts, and the folder list becomes a grid/stack rather than hiding options. New controls have explicit labels and focus indicators. Focus moves to the file-location heading when an editing/removal control disappears.

Published file groups are source-configured attachments; browser additions persist via IndexedDB. The scope and local-storage limitation are displayed above the controls, not hidden in documentation. No claimed remote upload, synchronization, fabricated run, or file preview has been added. The corner Skip intro button was removed as requested; the keyboard skip-to-content link remains.

Verification: 25 Node tests passed, including arbitrary binary persistence after reopening storage, project isolation, move/rename/remove/restore, write rollback, published/local grouping, stable folder IDs, and attachment URL restrictions. Static React rendering passed for empty and two-run states, literal unsafe filenames, invalid links, and the landing without the removed corner button. Browser appearance, drag/drop feel, file-picker/download integration, narrow-width rendering, and real-browser quota behavior remain unverified because of the previous automatic approval-review preview block. These source/storage checks do not claim browser visual approval.

Work category ordering now uses actual named-project counts (descending) rather than a fixed display order. All work stays first. Untitled slots are excluded; multi-tag projects count once per unique discipline and subprojects count independently. Ties retain configured order. A focused behavior test covers unequal counts, ties, blank slots, duplicate tags, legacy tags, new categories, and unchanged source array order.

Added a lower-page skill/method tag library before Contact, with grouped catalog entries for Design & CAD, Fluids & thermal, Structures & dynamics, and Code & computation. CAD and Fluid systems are explicit labels. Per-project multi-tag metadata drives counts and a composable Work tag filter; unused labels remain readable noninteractive catalog entries. Populated tag controls focus and scroll to Work, respect reduced motion, and expose a removable filter state. Project details display assigned tags. Broad discipline ordering still uses the full collection rather than changing with tag selection. Verification includes catalog counts, unfilled slots, duplicate labels, new labels, and intersections with discipline/project-level filters.

Final combined checks: all 27 Node tests pass; the empty and populated Tag library statically render correctly, and the application JSX transform passes. The browser verification limits above still apply.

## Remove the catalog and soften lower-page color boundaries

Removed the standalone Tag library section, its preset taxonomy, catalog/filter controls, component, and styles. Optional per-project `tags` remain empty until real projects are configured with Ashira. Contact numbering returns to 07.

Added four aria-hidden, pointer-transparent gradient bands: main theme → Résumé/Credentials paper, paper → main theme before Languages/Coursework, main theme → Contact cobalt, and cobalt → footer theme. The bands use the exact adjacent surface tokens, OKLab interpolation with a standard CSS fallback, and responsive heights. They carry no content; existing text and controls remain on their original solid surfaces. Adjacent atmosphere layers fade to transparent at their top/bottom edges to meet the bands without a visible seam. Forced-color mode removes the decorative bands. No new animation is introduced.

All 27 Node tests passed after the removal; project tags, discipline ranking, file storage and project organization remain covered. Browser appearance remains unverified because of the previous automatic approval-review preview block.

## Free-space Connections, landing portrait, and sort control

Scope: Connections interaction, project-origin metadata, Work sorting, landing photo area, and the lower-page transition bands. The chronological Timeline, rotating opening, project files, basic personal facts, and blank biography remain intact.

| Area | Change | Verification |
| --- | --- | --- |
| Connections | Newest-first initial layout; unbounded camera; draggable linked springs; rectangular collision separation/bounce; damped rest; reset on view exit/refresh; explicit controls and keyboard alternatives | Seven deterministic engine tests cover newest-first/stable ties, linked displacement, collision reversal, bounds-free movement/reset, invalid links/finite deltas, kinematic drag collision, and narrow default camera bounds. Repeated-reset source audit led to forced revision and by-ID resolution of event-handler nodes. |
| Link semantics | Child-discipline color plus labeled legend; main-to-main continuation/inspiration use dashed/dotted arrows and directional detail labels | Journey metadata test validates primary/all-discipline metadata, valid main origins, deduplication, invalid references, and no source mutation. No relationships inferred from dates or similar skills. |
| Motion/access | Interaction-driven physics settles; pause; offscreen/hidden-tab stop; reduced-motion direct placement; visible focus and keyboard pan/move | Source inspected. Graph static rendering checks controls, newest DOM order, relationship styles/legend, and full accessible titles. Browser gestures and focus behavior remain unverified. |
| Work sorting | Custom listbox, uncut labels, selected checkmark, keyboard/typeahead, Escape/Tab/outside dismissal, viewport flip, 150ms opacity/position animation | All three sort values statically render. Source checked against supplied UI guide and WAI listbox keyboard pattern. Reduced motion is opacity-only; menu overscroll is contained. |
| Landing photos | One actual portrait or up to three supplied photos in a layered collage; labeled empty state; portrait field reused | Empty/single/collage static renders pass. No actual personal photograph was available; no stock or invented image was substituted. |
| Section fades | Heights reduced from 48–104px to 24–56px; atmosphere endpoint fade tightened from 18% to 8% | Token endpoints remain unchanged and contain no text/control. CSS/source inspection only. |

Declared graph line colors at opacity 0.8 were computed against the solid theme backgrounds. The lowest category-line pair is 3.42:1 in day mode; night category pairs are at least 6.25:1. The initial day neutral line measured 2.70:1 and was changed to the existing muted neutral, giving 4.14:1. These are declared-pair computations, not browser-rendered measurements.

References consulted: supplied better-ui text and inline color/interface guidance; https://d3js.org/d3-force/link and https://d3js.org/d3-force/collide for spring/collision concepts; https://www.w3.org/WAI/ARIA/apg/patterns/listbox/ for listbox keyboard behavior. The small rectangular physics engine and components are project-native implementations; no D3 runtime or copied source asset was added. Raw source retrieval was unavailable; no claim is made to have inspected those unavailable source files.

Verification: all 35 Node tests pass; static photo/sort/graph checks and application transforms pass; production build is run during packaging. Browser appearance, mobile layout, pointer capture/dragging, menu placement/focus, animation feel, and real reduced-motion behavior remain Not verified due the previous automatic approval-review preview usage block. No full interface or visual approval is claimed.

## Consistent border separators

Replaced the four gradient transition bands with the existing one-pixel structural border treatment at Résumé, Languages/Coursework, Contact, and the footer. Removed the SectionBlend component, its stylesheet, added transition spacing, and special atmosphere edge masks. Borders use the section/theme line tokens, with CanvasText in forced-color mode. Section surface colors and normal animated atmosphere remain unchanged. Browser appearance remains unverified because of the earlier preview block; production compilation verifies the component removal.

## Connections overview entrance and direct camera controls

Connections now begins from its newest-card close view and animates to a complete overview in 650ms. Reset and Fit all animate in 300ms. User wheel, slider, keyboard, focus, or drag input cancels the current camera animation immediately; no stored camera target pulls the view back afterward. Reduced motion uses an immediate fit with direct controls. Camera animation stops offscreen/hidden and cleans up on unmount. The normal graph-node physics remains unchanged.

A non-passive wheel listener on the graph normalizes pixel/line/page deltas and zooms at the pointer, including when over node cards. The right-side native vertical slider uses a logarithmic scale and percentage value text. Zoom and pan controls have 44px targets. Pan buttons are lower-left; zoom is right-centered. Fit calculations reserve 24px left/top, 80px right, and 84px bottom so cards fit clear of the controls. Pointer focusing no longer snaps the graph to a close-up; keyboard focus still reveals a readable full node. All descriptive/instructional text and the Reset/Fit/Pause controls now sit below the graph.

Verification: all 39 Node tests pass. Four new camera tests cover fitted bounds at multiple widths, pointer-world-point invariance, slider conversion/wheel normalization, and camera interpolation reaching the overview without overshoot. Static graph rendering confirms the native range and below-graph instructions. Browser wheel behavior, slider orientation, pointer gestures, and animation feel remain Not verified because of the earlier automatic approval-review preview usage block.

## Shared category headers and explicit subprojects

Added explicit Main project / Subproject / Milestone headers to Connections and the project timeline. Journey data carries the validated level, parent title, and all discipline labels. Milestones inherit only from an explicitly linked project, with their own supplied category metadata taking precedence. Missing parent references remain main-project entries; missing milestone references produce no inferred category.

A shared category palette now supplies the existing discipline colors to graph links and to static two-pixel category edges on project cards, the latest feature, project details, folder children, graph nodes, and timeline entries. The edge has a small 16% color glow; category names remain neutral text accompanied by colored dots. Multi-category entries retain all labels; compact graph nodes use the first label plus an accessible +N. Full categories are available in node accessible names and selected details. Unclassified entries have no decorative category stripe. No status meaning, new personal information, section fade, tag library, or ongoing glow animation was added.

Graph cards grew from 132px to 156px to fit the new label row; drawing, spring collision geometry, and fit calculations share the updated dimension. The shared position rule excludes already-positioned graph/folder nodes so CSS import order cannot change their absolute layout.

Verification: 40 Node tests pass, including a new metadata test for levels, explicit override/inheritance, invalid references, and source immutability. Static Graph/Journey renders show subproject headers, full accessible categories, compact secondary labels, and timeline classifications. Work JSX transformation passed. Browser appearance and narrow-width rendering remain Not verified due the earlier automatic approval-review preview block. Production compilation runs as part of packaging.

## Ten R&D improvements: browsing, case studies, and graph exploration

Scope: Work browsing, case-study navigation/media, Connections exploration, and local file preview. The existing visual palette, category cues, section borders, rotating landing scene, blank bio and unfilled project fields are retained. No invented projects, project results, portrait, or tag library were introduced.

| # | Problem addressed | Implemented behavior |
| --- | --- | --- |
| 1 | Discipline filters alone cannot find a tool or phrase | Normalized multi-field Work search, `/` focus, Escape/clear controls; untitled slots excluded from nonempty searches. |
| 2 | Active combinations have no compact feedback | Honest real-project/slot counts, active-filter chips and Clear filters. |
| 3 | A large image grid is slow to scan | Responsive grid/list switch, browser-local layout preference, family folders preserved. |
| 4 | Case studies cannot be shared directly | Encoded-ID hash links, copy fallback, direct opening, invalid-link recovery, and History API Back/Forward integration; query parameters omitted from sharing. |
| 5 | Reading multiple studies requires repeated close/open | Previous/Next case controls and container-focused arrow navigation; named studies skip empty slots; trigger focus/scroll restoration. |
| 6 | Finding one graph node requires panning | Full-label finder selects and reveals the node while preserving all links. |
| 7 | Connected and unrelated nodes compete visually | Direct-neighborhood focus state with readable context and an explicit toggle. |
| 8 | Dense graphs are constrained by section height | Native fullscreen workspace with expanded in-page fallback, exit/Escape, focus containment in native fullscreen, and safe case opening after exit. |
| 9 | One project image cannot tell an engineering process | Multi-image gallery with descriptive alts, thumbnails/captions, step controls, enlarge-in-place, failure recovery and original-image access. |
| 10 | Simulation files must be downloaded to inspect them | Local-only inline raster/text previews with bounded reads, escaped text, format/signature checks, cleanup and recoverable errors. |

Research consulted official platform/accessibility documentation: MDN History API (https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API), MDN Fullscreen API (https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API), WAI image alternatives (https://www.w3.org/WAI/tutorials/images/), and web.dev transform/opacity performance guidance (https://web.dev/articles/animations-guide). These informed predictable navigation, native fullscreen, descriptive image text, and avoiding unnecessary layout animation. Components remain project-native React/CSS; no copied template, library dependency, or decorative bitmap was added.

Integration audit corrected fullscreen hidden-tab gating, prevented the global Work shortcut from stealing fullscreen focus, removed query strings from shared links, preserved duplicate-gallery metadata, guarded repeated close requests, and kept native/form/gallery key behavior separate from case-study navigation. The native file import and storage behavior is unchanged. No full accessibility or visual approval is claimed.

Verification: 52 Node tests pass, including search/composition/counts, graph finder/neighborhood membership, URL encoding/neighbor bounds/gallery normalization, and safe preview formats/limits/binary fallback. Existing physics/camera/storage/project data tests remain passing. Static renders cover Work tools, gallery controls, copy/case navigation, graph exploration controls, local file preview and hostile filename escaping; application/landing/navigation transformations pass. Browser Back/Forward, real clipboard/fullscreen permissions, image loading/decoding, pointer/focus behavior, list layout, animation feel and narrow-screen appearance remain Not verified because of the prior automatic approval-review preview usage block. The production build is run during packaging.
