"""How GPS Finds Your Location - cold open + final join with background music (run on the laptop after all 32 chapters render).
python join_gps.py            (needs ffmpeg/ffprobe on PATH; Python stdlib only)
Inputs : D:\\ShellOff3D\\ShellOff-GPS-film\\ch01-4K.mp4 .. ch32-4K.mp4,  music\\cueA..E.wav (pre-levelled -22 LUFS, HPF + 2 kHz dip applied)
Output : D:\\ShellOff3D\\ShellOff-GPS-film\\ShellOff-GPS-FULL-4K.mp4  (video stream-copied, one AAC 320k track mastered to -14 LUFS / -1 dBTP)
Music spec: -28..-32 LUFS under narration (2:1 sidechain duck from the voice), ~-22 in the visual-only cold open and end tail,
5 s equal-power crossfades between cues, cue E's ring-out lands on the final frame. v2.6: cold open voice slot, logo animation after the cold open, act swells."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
FILM = os.environ.get("GPS_FILM", r"D:\ShellOff3D\ShellOff-GPS-film")
MUS = os.path.join(HERE, "music")
WORK = os.path.join(FILM, "_join"); os.makedirs(WORK, exist_ok=True)
def run(*a): print(">", " ".join(a)[:200]); subprocess.run(a, check=True)
def probe(f, *q): return json.loads(subprocess.run(["ffprobe", "-v", "error", *q, "-of", "json", f], capture_output=True, text=True, check=True).stdout)
def dur(f): return float(probe(f, "-show_entries", "format=duration")["format"]["duration"])
CH = [os.path.join(FILM, f"ch{i:02d}-4K.mp4") for i in range(1, 33)]
missing = [c for c in CH if not os.path.exists(c)]
if missing: sys.exit("missing chapters: " + ", ".join(os.path.basename(m) for m in missing))

v = probe(CH[0], "-select_streams", "v:0", "-show_entries", "stream=codec_name,profile,pix_fmt,width,height,r_frame_rate,time_base")["streams"][0]
assert v["codec_name"] == "h264", v
ENC = ["-c:v", "libx264", "-preset", "slow", "-crf", "14", "-pix_fmt", v["pix_fmt"], "-r", "30", "-video_track_timescale", v["time_base"].split("/")[1],
       "-profile:v", {"High": "high", "Main": "main", "High 4:4:4 Predictive": "high444"}.get(v["profile"], "high"), "-an"]

# A sound placed at t seconds: real silence joined in front of it. Not adelay: ffmpeg 6.1 silently drops adelay's silence at long delays
# (cue E and the last subscribe sound landed at 0:00 in the cloud test, 25 Dec). Input must already be 48 kHz stereo.
def at(inlab, t, out, k):
    if t < 0.001: return f"[{inlab}]acopy[{out}]"
    return f"anullsrc=r=48000:cl=stereo:d={t:.4f},aformat=sample_fmts=fltp[z{k}];[{inlab}]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[y{k}];[z{k}][y{k}]concat=n=2:v=0:a=1[{out}]"

# 1. cold open (v2.6): its own rendered chapter ch00-4K.mp4 (6 shots, 26.0 s, silent picture), then the 6.0 s logo animation (Hammad 25 Dec).
#    Voice: put Hammad's recording at voice/ch00-VO.wav (its first sample = film 0:00). Until it exists the slot stays silent and a warning is printed.
CO0 = os.path.join(FILM, "ch00-4K.mp4")
if not os.path.exists(CO0): sys.exit("missing ch00-4K.mp4 (render ch00 first)")
parts = [os.path.join(WORK, "co.mp4")]
if not os.path.exists(parts[0]): run("ffmpeg", "-y", "-i", CO0, "-map", "0:v", "-c", "copy", parts[0])
LOGO = os.path.join(HERE, "logo"); LOGO_D = 6.0; lg = os.path.join(WORK, "logo.mp4")
if not os.path.exists(lg): run("ffmpeg", "-y", "-i", os.path.join(LOGO, "logo-film-4K.mp4"), "-t", f"{LOGO_D}", "-vf", f"scale={v['width']}:{v['height']}:flags=lanczos", *ENC, lg)
parts.append(lg)
# 2. end tail: last frame of ch32 held 7 s so the music can ring out (and the second subscribe fits after the last line)
TAIL = 7.0
tail0 = os.path.join(WORK, "tail7.mp4")
if not os.path.exists(tail0):
    run("ffmpeg", "-y", "-sseof", "-0.2", "-i", CH[31], "-vf", f"tpad=stop_mode=clone:stop_duration={TAIL}", "-t", f"{TAIL}", *ENC, tail0)
# 2b. subscribe animation (Hammad 22 Dec: in every film), twice: (1) over the last 6.4 s of ch12, the end of the signal-mechanics
#     section ~35% in (the narration has no pause longer than ~0.7 s, so this is the cleanest section break; bottom left is the die floor),
#     (2) in the end tail after the last spoken line. Picture via subscribe/add_subscribe.py --nosound on just those two files,
#     re-encoded with the same settings as the tail so the concat stays a stream copy; the sound is laid into the mix in step 5b.
SUBD = os.path.join(HERE, "subscribe"); SUB_CH = 12; SUB_LEN = 6.4
encs = " ".join(x for x in ENC if x != "-an")
sub_ch = os.path.join(WORK, f"ch{SUB_CH:02d}-sub.mp4"); D_SUB = dur(CH[SUB_CH - 1]); T_SUB1_LOCAL = round(D_SUB - SUB_LEN - 0.05, 2)
if not os.path.exists(sub_ch): run(sys.executable, os.path.join(SUBD, "add_subscribe.py"), CH[SUB_CH - 1], sub_ch, f"{T_SUB1_LOCAL}", "--nosound", "--enc", encs)
tail = os.path.join(WORK, "tail7-sub.mp4"); T_SUB2_LOCAL = 0.3
if not os.path.exists(tail): run(sys.executable, os.path.join(SUBD, "add_subscribe.py"), tail0, tail, f"{T_SUB2_LOCAL}", "--nosound", "--enc", encs)
CHV = list(CH); CHV[SUB_CH - 1] = sub_ch
seq = parts + CHV + [tail]
with open(os.path.join(WORK, "list.txt"), "w") as f:
    for p in seq: f.write(f"file '{p}'\n")
vid = os.path.join(WORK, "video.mp4")
run("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(WORK, "list.txt"), "-map", "0:v", "-c", "copy", vid)

# 3. voice track: chapter audio in place, silence over the cold open and tail
D = [dur(c) for c in CH]; CO_V = dur(parts[0]); CO_D = CO_V + dur(lg); TOTAL = CO_D + sum(D) + TAIL
voice = os.path.join(WORK, "voice.wav")
inp, fl = [], []
for i, c in enumerate(CH):
    inp += ["-i", c]; fl.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:{D[i]:.4f}[a{i}]")
VO0 = os.environ.get("GPS_CO_VO", os.path.join(HERE, "voice", "ch00-VO.wav")); has = os.path.exists(VO0)
fl.append("".join(f"[a{i}]" for i in range(32)) + "concat=n=32:v=0:a=1[c0]"); fl.append(at("c0", CO_D, "c1", "v")); chain = f"apad,atrim=0:{TOTAL:.3f}"
if has:
    if dur(VO0) > CO_V + 0.05: sys.exit(f"cold open voice is {dur(VO0):.2f} s, the picture is {CO_V:.2f} s: re-time ch00 to the recording first")
    # same loudness as the chapters' own voice, so the later whole-track levelling treats both alike
    inp += ["-i", VO0]; fl.append(f"[32:a]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:{TOTAL:.3f}[co]")
    fl.append("[c1]" + chain + "[vv];[vv][co]amix=inputs=2:normalize=0[v]")
else:
    print("!! cold open voice PENDING: voice/ch00-VO.wav not found, slot left silent")
    fl.append("[c1]" + chain + "[v]")
run("ffmpeg", "-y", *inp, "-filter_complex", ";".join(fl), "-map", "[v]", voice)

# 4. music bed, no gap except the logo (it has its own sound): A = cold open, rings out 1.2 s under the logo, picks up where it left off at ch1;
#    B = ch5-12, C = ch13-21, D = ch22-28, E = ch29-32 + tail; 5 s equal-power crossfades between acts
start = [CO_D + sum(D[:i]) for i in range(32)]; X = 5.0; RING = 1.2; H = X / 2
E_L = dur(os.path.join(MUS, "cueE.wav"))
#      cue, film in, film out, offset in the cue, fade in, fade out
seg = [("A", 0.0, CO_V + RING, 0.0, 0.6, RING), ("A", CO_D, start[4] + H, CO_V, 2.0, X), ("B", start[4] - H, start[12] + H, 0.0, X, X), ("C", start[12] - H, start[21] + H, 0.0, X, X),
       ("D", start[21] - H, start[28] + H, 0.0, X, X), ("E", start[28] - H, TOTAL, max(0.0, E_L - (TOTAL - start[28] + H)), X, 0.0)]   # E: its ring-out ends on the last frame
inp, fl = [], []
for j, (cue, a, b, off, fi, fo) in enumerate(seg):
    f = os.path.join(MUS, f"cue{cue}.wav"); L = dur(f); need = b - a
    if L - off < need - 0.01: sys.exit(f"cue{cue} too short ({L:.1f} s, offset {off:.1f}, needs {need:.1f} s)")
    fx = (f",afade=t=in:d={fi}:curve=qsin" if fi else "") + (f",afade=t=out:st={need - fo:.3f}:d={fo}:curve=qsin" if fo else "")
    inp += ["-i", f]; fl.append(f"[{j}:a]aresample=48000,atrim={off:.3f}:{off + need:.3f},asetpts=PTS-STARTPTS{fx}[n{j}]"); fl.append(at(f"n{j}", a, f"p{j}", j)); fl.append(f"[p{j}]apad,atrim=0:{TOTAL:.3f}[m{j}]")
fl.append("".join(f"[m{j}]" for j in range(len(seg))) + f"amix=inputs={len(seg)}:normalize=0[m]")
music = os.path.join(WORK, "music.wav")
run("ffmpeg", "-y", *inp, "-filter_complex", ";".join(fl), "-map", "[m]", music)
# 4b. level moves in dB, laid on after the ducking: raised-cosine humps (centre, half width, dB)
SW = [(CO_V - 0.9, 1.5, 2.0)] + [(start[i], 3.0, 2.5) for i in (4, 12, 21, 28)] + [(TOTAL - TAIL + 3.5, 3.4, 2.0)]
gain = "+".join(f"between(t,{c-w:.3f},{c+w:.3f})*{g}*0.5*(1+cos(PI*(t-{c:.3f})/{w}))" for c, w, g in SW)
SWELL = f"volume='pow(10,({gain})/20)':eval=frame"

# 5. mix: voice to -14, music ducked 2:1 by the voice (-> ~-30 LUFS under speech), two-pass loudnorm on the master
pre = os.path.join(WORK, "mix_pre.wav")
run("ffmpeg", "-y", "-i", voice, "-i", music, "-filter_complex",
    f"[0:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad,atrim=0:{TOTAL:.3f},asplit=2[v][sc];[1:a][sc]sidechaincompress=threshold=0.06:ratio=2:attack=30:release=400,asetnsamples=480," + SWELL + "[md];"
    "[v][md]amix=inputs=2:normalize=0[a]", "-map", "[a]", "-ar", "48000", pre)
r = subprocess.run(["ffmpeg", "-i", pre, "-af", "loudnorm=I=-14:TP=-1:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex("{"): r.rindex("}") + 1])
mix = os.path.join(WORK, "mix.wav")
run("ffmpeg", "-y", "-i", pre, "-af", f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true",
    "-ar", "48000", mix)

# 5b. subscribe sound (click + bell, real recordings, CC0) laid in after the voice levelling: mid-film x2.5 (the level in the finished film) (it sits under voice + music), tail x0.5, then a -1 dBTP limiter
T1 = CO_D + sum(D[:SUB_CH - 1]) + T_SUB1_LOCAL; T2 = TOTAL - TAIL + T_SUB2_LOCAL; wav = os.path.join(SUBD, "subscribe-sound.wav"); lwav = os.path.join(LOGO, "logo-sound.wav")
mixs = os.path.join(WORK, "mix_sub.wav")
run("ffmpeg", "-y", "-i", mix, "-i", wav, "-i", wav, "-i", lwav, "-filter_complex",
    "[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=2.5[q1];[2:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.5[q2];"
    f"[3:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{LOGO_D}[q3];" + at("q1", T1, "s1", "a") + ";" + at("q2", T2, "s2", "b") + ";" + at("q3", CO_V, "lg", "c") + ";"
    "[0:a][s1][s2][lg]amix=inputs=4:duration=first:normalize=0,alimiter=limit=0.89:level=0[a]", "-map", "[a]", "-ar", "48000", mixs)
print(f"subscribe at {T1:.2f} s and {T2:.2f} s of {TOTAL:.2f} s")
mix = mixs

# 6. mux
out = os.path.join(FILM, "ShellOff-GPS-FULL-4K.mp4")
run("ffmpeg", "-y", "-i", vid, "-i", mix, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart", out)
print("DONE", out, f"{dur(out):.1f} s")
print(f"logo at {CO_V:.2f} s; chapter 1 at {CO_D:.2f} s; cold open voice: {'in' if has else 'PENDING'}")
# timestamps for the description: chapter starts
with open(os.path.join(FILM, "chapter-starts.txt"), "w") as f:
    for i, s in enumerate(start): f.write(f"ch{i+1:02d} {int(s//60)}:{int(s%60):02d}\n")
