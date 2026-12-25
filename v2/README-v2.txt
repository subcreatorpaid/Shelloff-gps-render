How GPS Works - Director's Playbook v2.1 (21 Dec 2026)
1. apply_v2.ps1 <proj>   copies the v2.1 files over the unpacked proj (backs up each replaced file as .v1).
2. Checks before any 4K (the pre-4K gate):
   node proj\tools\check_overlays.mjs all       (needs playwright; 0 issues in the cloud run: no pill/card/handle overlaps, pills in the 6% safe area, every shot 2.0-4.3 s)
   python proj\tools\luma_check.py <stills dir> (FAIL on clipped highlights > 0.5%; crushed blacks only a warning, space sets exempt)
3. render_approval_720p.ps1  -> D:\ShellOff3D\ShellOff-GPS-film\v2-approval-720p\ (ch00, ch01, ch19, ch27) for the creator's approval.
4. Word alignment: replace proj\timing\chNN.json "words"/"lines" with forced-aligned timings (same format) before the 4K run.
5. After approval: render_film.ps1 renders ch00-ch32 into D:\ShellOff3D\ShellOff-GPS-film\v2\ (v1 masters stay where they are),
   then set GPS_FILM=D:\ShellOff3D\ShellOff-GPS-film\v2 and run join_gps.py (cold open is now ch00-4K.mp4).
What changed: v2 camera moves (moves.js), cut-angle guard, 2.0-4.3 s shot window with pruning, pill safe-area clamp, diagram never rolls,
satellite close-up redesign (shared Earth texture, crinkled foil, brushed clocks with cyan rings, 4:1 key/fill + cyan rim, peel door),
rural: car along the road, phone in a dashboard mount, dash/passenger cams; timing: oscillator phase/drift panel; cold open ch00.

v2.2 (21 Dec, evening): visual upgrades (clock-bias dial, gold MLI satellite, street hero phone + awning fill + ~5 m card in ch01,
rural no-signal screen), 8 beat swaps, location re-skins (grid yard ch31, harbour/bridge ch30, rail portal ch25, warehouse ch25),
one-camera takes (CO6, ch01, 02, 05, 14, 18, 22, 23, 27, 31). Full list: v2\GPS-animation-color-asset-spec.md section 7.
AUDIO FIX: proj\audio\ch24/30/31/32.wav re-split (they began with the previous chapter's last words). Re-run word alignment for
these four after apply_v2.ps1; apply_v2 does NOT touch the other timing files (only timing\ch00.json).
Approval clips to re-render: ch00, ch01, ch19 (satellite), ch27 (rural). Extra checks worth a look: ch25 (warehouse + rail portal), ch31 (grid yard).

v2.3 (21 Dec evening): premium grid yard (day_grid.js: transformers, lattice gantries, porcelain, chain-link, shelter finish),
our own countryside in every daylight outdoor set (day_veg.js: lush grass + 3D blades, tree lines, hedgerows, bushes, mossy stones,
soft hills, leaf-shaped shadows), no depth-of-field blur and a shorter shutter (look.js), phone close-ups hold ~40% before moving,
satclose "under"/"wide" cams show Earth's limb, wood cafe table, ch31 osc cam clears the handle, negative-time pulse fix in timing.
New Poly Haven CC0 textures in proj/ph: concrete_floor_02, metal_plate.

v2.4 (21 Dec, late): photo-scanned Poly Haven trees, bushes, grass tufts and mossy stones as baked impostors (ph/imp, no
big scans needed at runtime), premium rail portal + track + telecom tower (day_rail.js), harbour bridge in real water +
survey tripod/rover (day_survey.js), smaller cafe table with a rounded rim, ch19 'under' cam shows more Earth limb,
motion shutter 0.08. Apply with apply_v2.ps1 as before (copies v2/proj over the proj, ph included).

v2.5 (22 Dec): Hammad asked for minimal-to-no trees and bushes, using the maglev film's scenery kit (scenery.js +
standard.js, ph/trees.dxt5 + trees.json + treeshadow.png, ph/grass_medium_01/02 clumps). Near trees and bushes cut to a
few (park 46 -> 6), thin far woods on the hills only, scanned grass clumps placed round the camera each frame (look.js
setScene runs S.late after the camera moves). Old v2.4 vegetation can be shown with &oldveg in the URL.

v2.7 (25 Dec): cold open voice (voice/ch00-VO.wav), Drone film grass, new roads (day_roads.js) and cars (ch/vehicles_kit.js), outdoor shadow fix (day.js).
Apply with apply_v2.ps1, then render_v27.ps1 (30 parts), then join_gps.py with GPS_FILM set to the v2.7 folder.

v2.8 (25 Dec): scenes rebuilt to the car film's standard. New day_build.js (buildings), detail_sets.js (house, station, circuit board, satellite,
town under the atmosphere, park, phone tables, control room), ch/houses_kit.js, 7 Poly Haven CC0 textures in proj/ph, AgX film tone, contact shadows.
Tone changed everywhere, so ALL 33 parts render again: apply_v2.ps1, render_v28.ps1, then join_gps.py with GPS_FILM=...\v2.8.
Before rendering: every proj\timing\chNN.json "dur" must equal its audio\chNN.wav length + 0.6 s (the laptop holds its own aligned timings for
ch23, 24, 29-32; apply_v2 does not carry timing files except ch00). Test ch18, ch22 and ch04 at 4K for speed and graphics memory (4 GB card) first.

v2.9 (25 Dec, Hammad: "Use the haze for far away scenes to save some time", "Keeping the quality premium"): haze on the far parts of every outdoor set
(story.js DAYOPT, day_street.js). Faster without changing the picture: unused depth-of-field pass off, shadows and contact shadows once per frame
instead of once per shutter sample (look.js, so.js), building parts joined (batch.js), street trees in two weights (ph/*_near, *_far, tools/bake_trees.mjs).
Street frame: 132 M triangles per sample before, 16 M now. Off switches for a test: &fulltrees, &nojoin, &blurk=1. Satellite: bare aluminium panels inside.
ALL 33 parts render with this version.
