# Neural: lake world

User brief: toggle the existing /neural portfolio into an immersive illustrated Lausanne lake; floating bubbles dissolve into pixels and open miniature pages. Support desktop, touch and phone viewer stereo. Preserve existing portfolio, readers, assets and audience.

Source: micmer-git/micmer-git.github.io /neural, verified against the MICMER desktop checkout. The separate Lausanne budget Sites deployment is not this portfolio and is not modified.

Implementation: lazy-load a locally bundled Three.js world, procedural illustrated lake and mountain skyline, existing portfolio imagery, bubble navigation, paged floating cards derived from existing DOM content. In-world raycast controls for gaze selection; phone orientation with permission, recenter, stereo adjustment, and exit. Existing full chapters remain accessible. No AI API or fabricated simulation results. Future AI feature proposal: narrated thematic tours grounded in these published chapters.

Allowlist: neural/index.html; neural/world*; neural/vendor/three*; neural/vendor/THREE-LICENSE.txt; docs/plans/2026-12-01-neural-world.md; docs/wireframes/2026-12-01-neural-world.html; tools/check_neural_world.mjs.

Validation: JavaScript syntax, referenced asset/link checks, desktop and narrow viewport browser interactions; WebGL rendering, bubble opening, pagination, close/reopen, normal page return, stereo entry/exit. Real phone gyro, optics and comfort require the physical headset. No public visibility changes.
