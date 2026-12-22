# Subscribe animation (every film)

6.4 s, 30 fps, see-through, bottom left of a 3840 x 2160 frame, clear of the number cards (top left) and the @shelloff3D mark. Panel in at 0 s, click 1.2 s, bell 2.5 s, out from 5.75 s.

- `subscribe-4K-alpha.mov`: ProRes 4444 with transparency, sound included. Works in any editor.
- `add_subscribe.py`: puts it on a finished film or chapter without rendering 3D again. `python add_subscribe.py in.mp4 out.mp4 282.0 631.2`. It re-encodes the file it is given, so for long films run it only on the chapters that need it. Set `--enc` to match the other chapters, then join again and play across each join to check it.
- `subscribe-sound.wav`: button click and service bell, real recordings, CC0 (film kit `sfx/`).
- `source/`: `npm i three@0.188 opentype.js`, copy Inter-ExtraBold.otf (Inter, SIL Open Font License) beside it, `node render.mjs frames` (about 45 s for all 192 frames, no graphics card), then `sound.py`.

Where to place it (default, Hammad can change it): twice per film. Once after the first big payoff, about 25 to 45% in, in a pause of the voice. Once after the last spoken line. Never over a number card, a label or the subject in the bottom left.
Maglev: 282.0 s (wordless hold after chapter 4) and 631.2 s (after the last line).
