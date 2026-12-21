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
