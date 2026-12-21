"""v2.1 pre-4K gate, picture: python3 tools/luma_check.py <folder of stills> [...]
Per still: mean luma (target 30-40% on the 0-255 scale is ~75-105), % of clipped highlights (>250), % crushed blacks (<6).
FAIL if clipped > 0.5% (white hotspots / screens too hot). Crushed > 25% is a WARN, except space sets (orbit, satclose, atmos) where black is the sky. Writes luma-report.txt next to the stills."""
import sys, glob, os
import numpy as np, json
from PIL import Image
bad = 0
for d in sys.argv[1:]:
    rows = []
    sets = {}
    if os.path.exists(os.path.join(d, "shots.json")): sets = {m["file"]: m.get("set") for m in json.load(open(os.path.join(d, "shots.json")))}
    for f in sorted(glob.glob(os.path.join(d, "*.jpg")) + glob.glob(os.path.join(d, "*.png"))):
        a = np.asarray(Image.open(f).convert("L").resize((640, 360)))
        m, hi, lo = a.mean(), (a > 250).mean() * 100, (a < 6).mean() * 100
        flag = "FAIL clipped" if hi > 0.5 else "WARN crushed" if lo > 25 and sets.get(os.path.basename(f)) not in ("orbit", "satclose", "atmos") else "ok"
        bad += flag.startswith("FAIL"); rows.append(f"{os.path.basename(f):32s} mean {m:5.1f}  clipped {hi:5.2f}%  crushed {lo:5.2f}%  {flag}")
    open(os.path.join(d, "luma-report.txt"), "w").write("\n".join(rows) + "\n"); print("\n".join(rows))
print("FAILS", bad); sys.exit(1 if bad else 0)
