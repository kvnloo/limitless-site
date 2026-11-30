# TV Vision motion plan

The diagrams illustrate a proposed interface. Scroll is the reader's input, never a device signal. Keep all labels, numbers, predictions and missing states still. Preserve the warm night plates, type and Vision captions. The story moves from noticing the day, to checking evidence, to making time, to reviewing a single change.

| Component | What it means | Motion type | Why this motion conveys that meaning | Reduced-motion fallback |
| --- | --- | --- | --- | --- |
| Post opener: morning light | Start with one glance, after waking | on-load refresh | A short first-light accent draws the eye to the sun, then gets out of the way. No blank frame or entrance to wait through. | Original morning still |
| Morning sun (post + Roadmap) | A day has phases, not a rigid schedule | scroll-position | The light follows the plated day arc as the reader passes the figure; it stays put when reading pauses. | Original morning still |
| Sleep trace (post) | The ring measured a prior night; the phone is a separate guess | continuous time-based | A slow highlight retraces the same fixed waveform like reading back a recording. No new peaks, no growing trace, no moving phone guess. | Original sleep still |
| Bike pedals (post) | A device can be physically in use yet not reporting | scroll-velocity | The reader supplies effort: pedal cadence rises and falls with their scroll speed, then coasts. The bike still reads ‘down’. | Original room still |
| Bike flywheel (post) | Pedal work turns a physical wheel even if the system sees nothing | scroll-velocity | The mechanically linked wheel carries momentum beyond the last scroll impulse without lighting a status LED. | Original room still |
| Layer edges (post) | Sleep supports learning and flow; enhancement is not an earned tier | scroll-position | Light travels from the foundation up through learning and flow. The later layer remains dark; nothing levitates or unlocks. | Original foundation still |
| Focus arc (post) | Elapsed work takes time and attention | scroll-position | A highlight traces only the already-lit arc as the reader makes progress. The endpoint and sample value never change; speed comes from reading, not a fake live clock. | Original focus still |
| Habit-week logged marks (post + The loop) | Review what was logged; a blank day stays blank | scroll-position | The accent passes over the already filled marks and stops before the blank ones. No checkmarks animate in and no faux controls are activated. | Original habit still |

No generic pan, zoom, parallax or card bob. The recovery gauge isn't one of the six plates in this PR. The bike needs a registered clean plate and rotated crank/flywheel pieces, not a full-image transform. Use the separate image generation credit first for a clean localized plate if the route is available; compare against the approved reference and reject drift outside the bike. Keep the untouched plate as static fallback. Pause offscreen; target 60 Hz and no video payload. Proof per figure at desktop and phone: refresh / slow scroll / faster scroll / stopped, plus reduced motion. No merge or production deploy.
