# Cloud City verification

## Production candidate

TypeScript and Vite build completed. Seven automated checks passed under Node 24. Run npm test for the data and scene tests. The 3D test executes the actual Three.js geometry, camera and animation code with a stubbed display backend. It checks finite geometry, waypoint traversal, reverse travel, the district cameras, visibility of all four district centers at three aspect ratios and teardown. It does not draw GPU pixels.

## Browser checks

The preview browser reported no WebGL2 support and used the illustrated Lite path. The following are CSS viewport sizes in Chromium frames. They do not represent physical devices.

| Viewport | Result |
| --- | --- |
| 360 × 800 | No horizontal overflow. The event label fits one line. The pass list opens below the header. |
| 390 × 844 | No horizontal overflow. District map, dialog and auditorium navigation checked. |
| 768 × 1024 | No horizontal overflow. Portrait artwork and compact header reviewed. |
| 1366 × 768 | No horizontal overflow. Desktop navigation, controls and hero reviewed. |
| 1920 × 1080 | No horizontal overflow. Desktop hero reviewed. |

Also exercised click and keyboard navigation, Escape dismissal, the early bird dialog, pending venue reply, reduced motion and FAQ expansion. A development hot-reload error during dependency reconfiguration did not recur on a fresh page or in the compiled checks. No application errors appeared in the final compiled checks.

The updated navbar and hero fit the five sizes above and 1100 × 720 without horizontal overflow. Checked the Memories link in both navigation modes, loading of six thumbnails, photo selection, enlargement, keyboard navigation, Escape and cycling from photo six to photo one. Swipe code was not tested on physical hardware. The audio control and synthesis code were removed.

## Transfer budget

Run node tests/size.mjs after building. These are sums from the production files, using gzip for scripts, markup, CSS and SVG, plus actual WebP and WOFF2 sizes. HTTP headers, cache behavior, protocol overhead and server compression can change network transfers. No throughput or rendering-time claim is implied.

| Resource set | Estimated bytes |
| --- | ---: |
| Initial landscape view | 341,879 |
| Initial portrait view | 363,009 |
| Additional lazy Three.js bundle | 130,772 |

The initial set includes one responsive skyline, the guide, the site symbol, chapter reference, three font files, CSS and the main script. District illustrations and gallery images load progressively. Vite warns about the deferred 513 KB minified scene chunk before compression. It is excluded from the Lite path. The website has no remote script, Web font, analytics or payment dependency at initial load.

## Checks still needed before public launch

Use a physical mid-range Android phone and a WebGL2 desktop to inspect the GPU view, highlights, pointer raycasting, motion smoothness, frame rate, touch scrolling, context recovery and thermal behavior. The preview environment did not permit those checks. Verify slow-network behavior, LCP, INP and CLS on the target host. No Lighthouse score or physical performance result was obtained. A real registration, payment, email, calendar with a published schedule, and external form submissions require approved data and integrations. The organizer checklist is in README.md.
