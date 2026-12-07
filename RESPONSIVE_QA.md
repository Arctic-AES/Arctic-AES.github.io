# Responsive repair — five passes

Scope: welcome screen, portfolio entry/return, full-width header and navigation, project dialog, and the existing phone/tablet content breakpoints. The site audience and authored content are unchanged.

| Pass | Finding and repair | Verification |
| --- | --- | --- |
| 1 — Viewport paint | The welcome container used `100svh`, initial document paint was light, and safe-area coverage was absent. Added `viewport-fit=cover`, a storage-safe theme bootstrap, explicit document/body paint and color scheme, `100dvh` minimums with `100vh` fallback, and safe-area padding. | Executed the actual bootstrap in both appearances, missing preference, and denied-storage cases. Runtime theme tests confirm root/body/browser theme color agree. |
| 2 — Header | Header and sticky offsets assumed 86px/70px. Added actual border-box measurement, resize/rotation/font-wrap observation, full-width top alignment, wrapping identity, and offsets inherited from the measured height. | Synthetic header-size changes (including inset and wrapped heights), zero-height protection, observer cleanup, and no-ResizeObserver fallback pass. These are logic fixtures, not measurements from devices. |
| 3 — Entry and return | Whole-page translation/filtering could move the header or fixed-dialog containing block. Landing scroll could carry into the portfolio. Removed page-sized movement and framing; kept opacity entry and the rotating background. Reset scroll before mounting entry, route to the requested section after entry, preserve focus without auto-scroll, and handle home anchors with the actual header offset. | Direct home/work/project, malformed/missing hashes, immediate/reduced-motion variants, and non-transforming transition values pass. |
| 4 — Narrow and short layouts | Navigation could crowd tablet headers or extend past a short viewport. Small tools had 32px hit areas. Added a 1100px menu breakpoint, bounded scrolling menus, 44px header controls, safe-area-aware dialogs, dynamic document/gallery heights, landscape spacing and 16px coarse-pointer inputs. | Source breakpoint/layout audit covers 320px phones, 600px split view, 768/820px tablet portrait, 1024px tablet landscape, 1100px menu boundary and desktop. CSS parses; these are source checks, not rendered viewport tests. |
| 5 — Regression | Checked that the repair retains entry buttons, navigation/menu semantics, both themes, project dialog close controls and authored contact/project content. | `node --test` passes 65 tests. `node scripts/check-responsive.mjs` passes 8 static SSR theme/route states with Motion boundaries stubbed. Production build and `git diff --check` pass. |

## Verification limit

Live browser preview is unavailable in this session after the earlier preview access rejection. No browser route was retried and no substitute browser was installed. Safari/iPad rendering, toolbar expansion/collapse, pinch zoom, keyboard behavior, touch targets as rendered, and host app chrome remain unverified. Static SSR does not execute browser layout, effects or animations.

## Implementation references

- WebKit viewport units: https://webkit.org/blog/12445/new-webkit-features-in-safari-15-4/
- WebKit safe areas: https://webkit.org/blog/7929/designing-websites-for-iphone-x/
- Apple Safari design: https://developer.apple.com/videos/play/wwdc2021/10029/
