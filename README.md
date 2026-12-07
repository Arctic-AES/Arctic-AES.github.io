# Ashira Sahunalu — engineering portfolio

Edit the portfolio in `src/content.js` and put published assets in `public/`. Run `npm ci` and `npm run dev` to preview changes locally, or `node --test` and `npm run build` to check a production build.

This repository is set up for a GitHub Pages account site at `<owner>.github.io`. In **Settings → Pages**, set **Source** to **GitHub Actions**. Push to `main` to run the build and deployment workflow.

## Template reference

A blank engineering portfolio with DM Sans / Georgia typography, a live procedural silver/cobalt opening, project case studies, and a timeline. React, Motion, custom CSS, and Three.js provide the interface and rendering. The background uses generated 3D coordinates; no city image, image-sampled relief, or decorative corner model is used.

## Add content later

Edit `src/content.js`: add your name, role, introduction, skills, portrait path, project titles, contributions, tools, dates, images, engineering-process chapters, milestones, organization roles, collaborators, source snippets, résumé URL, and contact links. Language and coursework entries also belong in this file. Put assets in `public/` and use paths such as `/portrait.jpg` or `/resume.pdf`. Location, current role/education, and interests are also configured in this file. Keep personal fields blank until you are ready to supply real information.

The hero automatically features the newest titled project, using an explicit `date` first, then a valid `endDate`, `startDate`, or legacy `year`. Dates accept ISO `YYYY-MM-DD`, `YYYY-MM`, or `YYYY`. Ongoing projects fall back to their start date unless an explicit feature date is supplied. Invalid dates are ignored. Dated projects outrank undated ones; equal dates and undated entries preserve array order. Set `image` to its project photo/render and `imageAlt` to a useful description. Empty template slots never become featured projects. With all projects blank, the hero remains an image placeholder linked to the work section.

An empty résumé field shows an honest empty state. Blank social and contact fields do not create broken links. The Work filters are All work, Robotics, Propulsion, Avionics, Vibrations, Software, Aerodynamics, Structures, Thermal, and Mechanisms. Overflowing filter rows have left/right scroll controls and support native touch/trackpad scrolling. Arrow keys move focus, Home/End jump to the ends, and Enter selects. Scroll buttons respect reduced-motion preferences. Each category has an empty slot; set `disciplines` to an array of filter labels (for example `["Structures", "Thermal"]`). A legacy single `discipline` still works. Edit the `workDisciplines` export to reorder categories, and the project array to reorder cards. Each project has five process chapters: problem, approach, analysis, results, and reflection.

## Project spans, families, and experience

Project cards, detail views, and a populated hero show a span such as “From May 2026 to Aug 2026.” Configure `startDate`, `endDate`, and `ongoing`. Set `ongoing: true` for “Present”; an empty end date alone does not imply ongoing work. Blank fields display explicit placeholders. Invalid dates and reversed end dates are not presented as valid ranges. Existing free-form `timeframe` values remain a fallback when no range is configured.

Set `parentId` to the unique `id` of another project to make it a subproject; leave it empty for a main project. Subprojects keep their own discipline tags, dates, images/models, and case study. The blank Software slot (`07`) is linked to the blank Robotics slot (`05`) as a template example. The blank Structures slot shows both Structures and Thermal tags. These are structural examples, not claims about actual work.

Work defaults to All projects. This view shows main-project covers with their subprojects stacked behind them in CSS 3D space. Hover opens the stack; the labeled toggle also opens it by tap or keyboard. Subproject cards animate into reserved space and open their own case studies. Escape closes the stack. Main projects and Subprojects filters remain available as flat views. All three scopes combine with discipline filtering. Selecting All work clears the discipline filter while retaining the chosen scope. Project groups orders each parent before its children. Newest/Oldest sorts use the same date precedence as the hero, with undated projects last and stable ties. A subproject remains discoverable under its own discipline even when its parent is outside that discipline. Cards identify their parent; Connected projects in the detail view navigates between related case studies. Closing a related view returns focus to the original card.

For experience, add organizations to `experience`. Each contains `organization`, optional `organizationUrl`/`logo`, and a `roles` array with unique role IDs, `title`, `startDate`, `endDate`, `ongoing`, and `description`. Put the most recent position first. Roles share one organization heading and connected timeline; each description expands separately. Experience is a separate section for internships, employment, and team/club positions. The combined Experience & Milestones section instead shows project history and achievements. Add presentations, awards, and achievements to `milestones`; each has `title`, `description`, `date` (or legacy `year`), and optional `projectId`. Its Timeline is chronological; Connections has a free-space physics graph whose default order is newest at the top and oldest at the bottom. Edges represent explicit parent, milestone, continuation, or inspiration references. All personal fields remain blank.

## Design and behavior

`src/LiveBackdrop.jsx` owns the opening’s single decorative scene: a curved structural surface, silver filaments, moving light points, atmosphere, and pointer/scroll response. Three.js renders real XYZ geometry and time-driven shaders. A continuously animated Canvas projection of the same scene is used without WebGL. There are no image textures or external asset downloads for the backdrop.

Day/night mode is available from the header and persists locally. Day uses a pale steel palette and falling snow; night uses graphite, slowly drifting stars, and soft cobalt atmospheric wisps. Pointer motion eases smoothly with restrained camera travel. Soft distance/edge fades, fading particle lifetimes, a gentle click ripple on non-interactive hero space, and slow atmospheric light keep the scene subtle. The accessible Pause/Play motion button controls the scene. Reduced-motion preferences stop motion automatically. Rendering is suspended when the opening is offscreen or the tab is hidden. Mobile geometry, pixel ratio, and frame-rate budgets are lower. The scene is contained below the content; it cannot cover or intercept project controls.

The newest-project feature stays separate from decoration. No artwork crosses its frame, and blank project data produces an honest placeholder. Filters, spring project dialogs, process chapters, timeline expansion, and mobile navigation remain available. The project dialog supports Escape, focus restoration, and keyboard focus containment.

The original DM Sans body/display and Georgia italic emphasis remain. IBM Plex Mono is limited to small metadata. See `DESIGN_NOTES.md` for the seven-problem review, source-code references, and validation. React, Motion, Three.js, and PrismJS use MIT licenses; Lucide uses ISC. Dependency licenses are retained in `THIRD_PARTY_LICENSES.txt`.

## 3D models

Each project dialog lists 3D model before Images. A project with `modelUrl` opens its 3D view first; a project without a model opens Images. Add a web-display model under `public/`, then set `modelUrl` in `src/content.js` (for example `/models/project.glb`). `modelFormat` can explicitly specify `glb`, `stl`, or `obj`. Use self-contained, uncompressed GLB for the best geometry-plus-materials experience. Single-file STL and OBJ geometry are also supported; OBJ sidecar materials and textures are not loaded. Native STEP and CAD assemblies need a web-display export first.

Blank model slots let the owner choose a local model for a temporary browser preview. Local files are not uploaded, saved into the website source, or published. Rotate with drag, zoom with scroll/pinch or buttons, toggle wireframe/auto-rotation, and reset the view. This is a visual geometry viewer; no unit measurements or analysis results are inferred. Three.js is MIT licensed.

When WebGL is unavailable, the viewer falls back to simplified SVG rendering for models up to 8,000 triangles. This fallback prioritizes geometry inspection; advanced materials and textures are not reproduced.

Certification entries live in `src/content.js` and include credential name, issuer, issue date, and an optional verification URL. They appear near the bottom, followed by Languages & Coursework and Contact. No certifications, languages, or courses are prefilled.

The page order is landing screen, portfolio introduction, About, Projects, Experience & Milestones, Experience, Résumé, Certifications, Languages & Coursework, and Contact. Decorative architecture is not a project model or an analysis result. No personal identifiers or project results are prefilled.


## Landing screen and interface motion

A fresh visit opens `IntroGate`: a personal “Hi, I’m Ashira Sahunalu” masthead, a separate mechanical-engineering introduction, the existing procedural environment, an Enter portfolio action, and an animated fade/rise into the portfolio. The opening is a personal welcome; the portfolio retains its Engineering / portfolio heading and latest-project feature. It uses the established DM Sans / Georgia overlap and silver/cobalt gradients. No demo brands, trust logos, or background image are bundled. Entering is remembered for the browser session. A direct link to a known section bypasses the intro; The first keyboard skip link enters immediately. The decorative corner Skip intro button has been removed. Day/night settings carry through, and the portfolio receives focus after entry. Each scene has a pause control and respects reduced motion; only one background scene is mounted at a time. Main page in the portfolio navigation returns to the landing screen, retains the stored theme, updates the document title, and moves focus to the opening heading. An explicit `#landing` URL opens the landing screen even after a previous session entry. Modified clicks retain native link behavior. The compact navigation opens from a labeled menu, closes with Escape, and returns focus to its toggle.

Primary actions and selected filter controls have a restrained cobalt/silver border halo on hover/focus, inset lighting, and press feedback. The Portfolio home link includes an original drafting-style SVG logo. Its 2.6-second left-to-right highlight is clipped to the lettering; the logo and surrounding area stay still. Card media has a subtle upper-edge highlight. Reduced motion and forced-color styles provide simpler feedback.

## Collaborators and source code

Each project accepts `collaborators`, an array of `{ name, role, contribution, avatarUrl, profileUrl }`. Empty avatar paths use initials; invalid profile protocols are not linked. Keep the array empty until real contributors are available. Empty data displays a clearly marked placeholder, never invented people.

Each project also accepts `codeSnippets`, an array of `{ id, title, language, filename, code, description }`. Store the literal source string in `code`. Multiple snippets have file selectors; the selected file is scrollable, selectable, and has a Copy action with manual-copy feedback if clipboard access fails. Software projects show a blank source slot until configured. Other disciplines display code only when snippets are present.

PrismJS supplies highlighting for JavaScript, TypeScript, JSX, TSX, Python, MATLAB, C, C++, HTML, JSON, and Bash. Unknown languages render as plain text. Tokens are rendered as React text and spans; uploaded source is never executed or inserted as raw HTML. No source file is fetched automatically.

Current validation: 17 automated tests cover date ranges, project hierarchy/filtering, timeline links, and exact source preservation during tokenization. Static React render checks also verify intro gating, escaped code, source-file controls, and blank contributors. Production compilation and whitespace checks run before publication. Browser preview for this update was blocked by automatic approval review due the usage limit; the new transitions, responsive layouts, focus interactions, and clipboard behavior have not been verified in a browser this pass.


## Subtle foreground detail

`ForegroundStars` adds seven sparse CSS star glints and two occasional falling trails at the opening scenes' edges. Mobile keeps four glints and one trail. The layer is decorative and ignores pointer events. It follows each scene's Pause/Play control, freezes when offscreen or when the document is hidden, disables animation for reduced motion, and disappears in forced colors. The existing WebGL/Canvas environment is retained; there is no raster foreground asset or new dependency.

Five focused refinement passes for the landing-to-portfolio flow are recorded in `DESIGN_NOTES.md`. The review covers available typography and accessibility guidance at source level. Other domain guides were not supplied, and browser behavior remains unverified because preview was blocked by the usage-limit approval review.


The landing and portfolio now identify Ashira Sahunalu as a Mechanical Engineering student at the University of Georgia. The biography and narrative introduction remain blank until supplied by Ashira. Basic education facts and familiar technical tools are populated. Photo, projects, résumé, and contact fields remain available for later completion. Configure the profile in `src/content.js`. The landing is split between a large name masthead and a smaller role/introduction column, then stacks on narrow screens. It uses no cropped line-reveal wrappers. The italic name and portfolio title include explicit paint padding and more generous line-height for descenders and italic overhangs.


## Drafting, contours, and material lighting

The personal landing now has a masked SVG orbital drawing with two slow, broken ellipses, small moving nodes, and a translucent crescent at the outer edge. Local pointer displacement is bounded and eased. A reading mask keeps the left masthead quieter. These are original decorative graphics, not project models or analysis results. They share the landing Pause/Play control and freeze offscreen, in hidden tabs, or under reduced motion. Forced-color mode removes the layer.

The procedural portfolio backdrop replaces its rigid cross-braces with 11 desktop / 7 mobile smooth silver flow contours. One contour carries a short cobalt light; its wrap boundary fades smoothly. Canvas and WebGL use the same contour equations and existing surface/pointer interaction. The earlier full-width moving seam is removed.

Project covers and the latest-project panel gain local pointer lighting through a CSS reflection layer. Pointer updates are coalesced to one animation frame, remain inside each media rectangle, and cancel on leave/unmount. Keyboard focus has a static reflection cue. Reduced motion disables pointer-driven updates. The decorative drafting corner marks have been removed from all section and detail headings.

Entry uses a brief two-stage graphic sequence: the landing orbit expands/fades with its exiting presence, then a rounded outline settles into portfolio framing and disappears. It is decorative, cannot capture input, and is omitted when skipping or using reduced motion. It is not a shared-layout geometry morph.

`src/palette.js` supplies brighter reading/control tokens for both themes; `contrast.css` applies them to key content and controls. Regression tests check normal-text and focus/control contrast on the specified solid surfaces. These checks do not establish contrast at every pixel of animated imagery or replace browser verification.


## Lower-page contrast and motion

The lower page now has distinct reading surfaces: framed timeline and organization cards; a full-width silver band spanning Résumé and Credentials; bordered Languages/Coursework panels; and a cobalt Contact section. `sectionTokens` in `src/palette.js` supplies the silver/cobalt bands' text, background, and focus colors. These are local presentation colors and do not change stored day/night preference.

Timeline rows, organization cards, credential rows, learning panels, and contact content reveal once on entry. Timeline hover/focus highlights its row and connector dot. Expanded organization roles have a filled node; credential rows brighten on hover/focus; configured contact links have a short arrow movement. Motion respects the existing reduced-motion setting; no new repeating animation or pause control is introduced. Empty résumé, contact, certification, and learning data remain honest placeholders.


## Whole-site color and gradient system

The primary action/selection accent is now citrus, with graphite/silver reading surfaces and blue/cyan atmospheric color. `colorPrimitives` holds values; `themeTokens` maps them to semantic roles such as `--accent-solid`, `--accent-ink`, `--accent-text`, `--surface-raised`, and `--ambient-one`. New components consume semantic roles. The old overloaded --blue token is removed. The existing fonts and personal placeholders remain.

`GradientAtmosphere` supplies bounded CSS radial layers across the landing, hero, About, Work, Journey, Experience, documents, learning, and Contact sections. The empty portrait frame also has a stronger gradient treatment; an actual portrait suppresses that decorative fill. `gradientProfiles` specifies each theme/section's maximum layer opacities. Movement is transform-only, runs over 48/62 seconds, and pauses offscreen, in hidden tabs, or under reduced motion. No raster noise, SVG goo filter, or additional rendering library is bundled.

The header Motion control pauses every decorative background and remains reachable while scrolling. It shares state with the landing and hero controls, including when returning to the landing screen. Theme changes suppress transitions during the palette swap. Shared contextual icons cross-fade; press feedback uses .96 / 150ms; tabs and row feedback are immediate or at most 150ms; hover-only styling is gated to hover-capable devices. Project dialogs contain overscroll. The text-only brand highlight is a reversible slow transition.

Optional attribution comments and the previous template title were removed from application source. Required third-party license notices remain in the license files and dependencies.

## Project files and simulation runs

Every project detail view has **Project files**. Use **New folder / run** to create names such as `Run 01 — Baseline` and add notes about the mesh, solver settings, boundary conditions, or changes. Select a folder and use **Add files** (multiple selection, no extension restriction), or drop files into the file list. All files shows everything; adding there places files in General. Search works within the selected folder, and sorting supports name or most recently added locally.

Local files support download, rename, moving between folders, and removal with Undo. Removing a local folder moves its files to General without deleting their contents. Files with the same name are retained separately. Folder notes and file names can be edited without changing the stored bytes. Each project and subproject has a separate workspace.

**Browser imports are local, not published uploads.** IndexedDB stores file blobs and organization in the current browser on this site's origin. They survive a refresh and reopening the project but do not sync to other browsers or visitors. Clearing site data removes them; keep original files. Storage quotas vary by browser/device. Failed writes leave the previous saved state intact and show recovery guidance. A failure to open local storage does not hide published files.

To show attachments to portfolio visitors, put the file assets in `public/` (or an external file host), then configure that project's `files` and `fileGroups` in `src/content.js`. These are published with the portfolio. For example:

```js
files: [
  { name: 'Project overview.pdf', url: '/files/project/overview.pdf' }
],
fileGroups: [
  {
    id: 'run-01',
    name: 'Run 01 — Baseline',
    notes: 'Add the actual mesh, solver settings, and boundary conditions here.',
    files: [
      { name: 'solver.cas.h5', url: '/files/project/run-01/solver.cas.h5' },
      { name: 'Results.csv', url: '/files/project/run-01/results.csv', description: 'Add a description of the actual data.' }
    ]
  },
  { id: 'run-02', name: 'Run 02 — Refinement', notes: '', files: [] }
]
```

Keep group IDs unique and stable when changing names/order. Optional file `size` is bytes; unknown sizes are omitted. Published entries have an Open / download link (external hosts may open the file rather than force a download). Local entries say This browser; published entries say Published. Invalid published links display Link unavailable. Files are not executed or embedded; browser imports download as binary attachments. No fabricated runs or files were added to the template. `fake-indexeddb` is a development-only dependency for storage tests.

Work discipline filters are automatically ranked from most to fewest **named** projects, with All work always first. Every discipline tag on a multi-discipline project receives one count, and subprojects count independently. Blank/whitespace-only project titles do not count. Equal counts keep the configured `workDisciplines` order, and new discipline tags are included automatically. Ranking uses the whole project collection, so the filters do not reshuffle when selecting a discipline or switching Main projects / Subprojects.

## Project-specific tags

There is no standalone tag library or preset skill catalog. Add relevant labels together with Ashira when configuring each actual project, using its `tags` array (for example `['CAD', 'Fluid systems']` when applicable). Assigned labels display inside that project's details. Blank projects have no assigned tags.

## Lower-page section dividers

Thin token-based border lines separate Résumé/Credentials, Languages & Coursework, Contact, and the footer. They match the existing section dividers in both themes. The gradient transition bands and their extra vertical space have been removed; the section backgrounds remain intact. Forced-color mode uses CanvasText borders.

## Main-project origins and landing photos

For a main project that continues or takes inspiration from another main project, set `derivedFrom` on the newer project:

```js
derivedFrom: [
  { projectId: 'older-main-project-id', type: 'continuation' }
  // Or type: 'inspiration'. Use only an actual, explicitly identified relationship.
]
```

Connections draws the direction from the earlier source project to the new project. This is independent of `parentId`, which continues to mean a subproject. Only existing, different main projects are accepted as origins; duplicate references, invalid relationship types, missing IDs, and self-links are ignored. Subproject links retain the child's discipline metadata for category coloring. No dates or similar skills invent a relationship.

The landing now has a portrait/collage area without an invented photo. It uses `portrait` by default, so the same portrait can appear on the landing and About. For a collage, set `landingPhotos` to up to three distinct entries such as `{ src: '/photos/portrait.jpg', alt: 'Description of the actual photo' }`. Photo paths can also be supplied as strings. Failed/empty photos show a labeled placeholder. Add the real images to `public/photos/` when supplied. The existing procedural rotating opening is unchanged.

Lower-page color transitions use thin border dividers, with no fade bands or added transition spacing. Project sorting uses a custom animated dropdown with full labels, explicit selected checks, keyboard/typeahead support, outside dismissal, and reduced-motion treatment.

## Free-space Connections

Connections starts with a fresh newest-to-oldest vertical layout. Drag the canvas to pan without world bounds; scroll/trackpad to zoom at the pointer, use the vertical right-side slider, or use Fit all / Reset view. Drag a node to pull linked nodes via springs and push/bounce against other cards. Damping settles movement instead of continuous idle drifting. A Pause physics control stops inertia; reduced-motion users can position nodes directly without physics. The graph also stops physics when offscreen or the tab is hidden.

Switching to Timeline unmounts Connections; returning creates the default positions, camera, velocity, and selection again. Refresh starts with the normal Timeline view. Graph changes are never saved to browser storage. The entrance begins with the latest card visible, then zooms out to fit every node with room reserved for the controls. Focusing a node brings it into view at a readable zoom after Fit all.

The canvas supports arrows to pan, +/− to zoom, and Home to reset. Focus a node and use Shift+arrows to move it; Enter selects its full details. Pan and zoom buttons provide an alternative to drag gestures. Full titles remain available in accessible labels and the detail area.

Subproject links are solid and colored by the child's primary discipline, with labeled legend entries. The full discipline array remains in the link data. Main-to-main continuations use dashed directional arrows; inspiration uses dotted directional arrows. Milestones use their own dashed neutral links. The selected-detail list describes direction (Continues / Continued in / Inspired by / Inspired). Color is accompanied by line style and text. No simulated relationship is presented as actual project history.

Connections now opens with a 650ms zoom-out to its overview (instant fit under reduced motion). Fit all and Reset view use a 300ms camera move. Pointer dragging, wheel zoom, keyboard movement, and slider input immediately cancel an active camera animation and take control. Wheel line/page units are normalized and extreme steps bounded. The native vertical slider uses a logarithmic scale, native keyboard support, and a spoken percentage. All camera/pan buttons have 44px targets. Instructions and Reset/Fit/Pause controls are below the graph; the zoom rail stays on its right edge. The graph reserves space around the fitted nodes so the controls do not cover the overview. Scroll outside the graph remains normal page scrolling.

## Category cues and project levels

Project cards, the newest-project feature, project details, folder children, Connections nodes, and the Experience & Milestones timeline share a subtle category-colored top edge and small glow. Readable neutral category labels accompany the color; category colors reuse the existing Connections discipline palette in both themes. Multi-discipline projects retain all labels, with the first two colors sharing the decorative edge. Graph cards show the primary category plus an accessible +N indicator; full labels are in their accessible names and selected detail panel.

Connections and timeline headers explicitly distinguish Main project, Subproject, and Milestone. Subproject details name their parent. Milestones inherit categories from their explicitly linked project, unless their own `disciplines` array (or legacy `discipline`) is supplied. Unlinked milestones have no invented category. Graph cards are 156px tall to leave room for the additional header; physics and camera calculations use the same dimensions. These cues are static, not a new pulse/animation, and the main section border separators remain unchanged.

## R&D browsing and case-study improvements

Ten additions improve navigation without filling in missing project content:

1. Work search matches words across named project titles, summaries, contributions, tools, tags and disciplines. Accents/case normalize; blank titles never match a query. `/` focuses search unless typing, in a dialog, or in fullscreen; Escape clears a query.
2. Matched counts distinguish real named projects from blank slots. Active search/category/level filters have a Clear filters control.
3. Grid/list view switches preserve project-family expansion and store only the layout preference in this browser.
4. Every project has a `#project/<encoded-id>` permalink. Copy project link uses the clipboard with a selectable-link fallback. Direct links bypass the landing, unknown IDs show a recovery message, and Back/Forward restores the project overlay state. Shared URLs omit unrelated query parameters.
5. Case studies have Previous/Next controls in the current filtered ordering (or the complete collection if opened outside those results). Named case studies skip unfilled slots. Left/Right work when the case-study container itself has focus; form/gallery controls retain their own keys. Closing returns focus to the original trigger.
6. Connections has a node finder using full titles, categories, parents, and dates. It selects/reveals a node without removing graph topology.
7. Focus connections quiets nodes outside the selected node's immediate incoming/outgoing neighborhood. Other nodes remain readable and selectable.
8. Expand workspace uses native fullscreen when available and a taller in-page workspace otherwise. Exit/Escape restore it, controls remain inside the workspace, and opening a case study exits fullscreen first. Physics still pauses when the document is hidden.
9. Project images support galleries, thumbnails, captions, Previous/Next, expand-in-place, and Open original. Keep the legacy `image` cover and add `images: [{ src: '/images/detail.png', alt: 'Describe the real image', caption: 'Optional actual caption' }]`. Repeated sources merge metadata and show once. No gallery auto-advances.
10. Browser-local file rows offer inline previews for supported raster images and text/code/CSV/logs. Raster signatures are checked (20 MB limit); text reads only 200 KiB and clearly marks truncation. Unsupported/binary files remain downloadable. Published links are not fetched for preview. HTML/SVG/PDF are not embedded. Preview URLs are revoked when closed/switched. Reduced-motion users explicitly choose to display an image that may animate.

Browser-imported files and layout preference remain local; none of these controls publishes uploaded files or edits source project content. Photo, biography, project titles, and contact placeholders remain under Ashira's control.
