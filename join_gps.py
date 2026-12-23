"""How GPS Finds Your Location - cold open + final join with background music (run on the laptop after all 32 chapters render).
python join_gps.py            (needs ffmpeg/ffprobe on PATH; Python stdlib only)
Inputs : D:\\ShellOff3D\\ShellOff-GPS-film\\ch01-4K.mp4 .. ch32-4K.mp4,  music\\cueA..E.wav (pre-levelled -22 LUFS, HPF + 2 kHz dip applied)
Output : D:\\ShellOff3D\\ShellOff-GPS-film\\ShellOff-GPS-FULL-4K.mp4  (video stream-copied, one AAC 320k track mastered to -14 LUFS / -1 dBTP)
Music spec: -28..-32 LUFS under narration (2:1 sidechain duck from the voice), ~-22 in the visual-only cold open and end tail,
5 s equal-power crossfades between cues, cue E's ring-out lands on the final frame."""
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

# 1. cold open (v2.1): its own rendered chapter ch00-4K.mp4 (6 shots, 24.0 s, silent). Video only; music cue A carries it.
CO0 = os.path.join(FILM, "ch00-4K.mp4")
if not os.path.exists(CO0): sys.exit("missing ch00-4K.mp4 (render ch00 first)")
parts = [os.path.join(WORK, "co.mp4")]
if not os.path.exists(parts[0]): run("ffmpeg", "-y", "-i", CO0, "-map", "0:v", "-c", "copy", "-t", "24", parts[0])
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
D = [dur(c) for c in CH]; CO_D = dur(parts[0]); TOTAL = CO_D + sum(D) + TAIL
voice = os.path.join(WORK, "voice.wav")
inp, fl = [], []
for i, c in enumerate(CH):
    inp += ["-i", c]; fl.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:{D[i]:.4f}[a{i}]")
fl.append("".join(f"[a{i}]" for i in range(32)) + f"concat=n=32:v=0:a=1,adelay={int(CO_D*1000)}|{int(CO_D*1000)},apad,atrim=0:{TOTAL:.3f}[v]")
run("ffmpeg", "-y", *inp, "-filter_complex", ";".join(fl), "-map", "[v]", voice)

# 4. music bed: cue A = cold open + ch1-4, B = ch5-12, C = ch13-21, D = ch22-28, E = ch29-32 + tail; 5 s crossfades
start = [CO_D + sum(D[:i]) for i in range(32)]
seg = [("A", 0.0, start[4]), ("B", start[4], start[12]), ("C", start[12], start[21]), ("D", start[21], start[28]), ("E", start[28], TOTAL)]
X = 5.0; inp, fl = [], []
for j, (cue, a, b) in enumerate(seg):
    f = os.path.join(MUS, f"cue{cue}.wav"); L = dur(f)
    a0 = max(0.0, a - X / 2); b0 = min(TOTAL, b + X / 2) if cue != "E" else TOTAL; need = b0 - a0
    off = max(0.0, L - need) if cue == "E" else 0.0  # E: line its ring-out up with the last frame
    if L - off < need - 0.01: sys.exit(f"cue{cue} too short ({L:.1f} s for {need:.1f} s)")
    fi = "" if j == 0 else f",afade=t=in:d={X}:curve=qsin"
    fo = f",afade=t=out:st={need - X:.3f}:d={X}:curve=qsin" if cue != "E" else ""
    inp += ["-i", f]; fl.append(f"[{j}:a]aresample=48000,atrim={off:.3f}:{off + need:.3f},asetpts=PTS-STARTPTS{fi}{fo},adelay={int(a0*1000)}|{int(a0*1000)},apad,atrim=0:{TOTAL:.3f}[m{j}]")
fl.append("".join(f"[m{j}]" for j in range(5)) + "amix=inputs=5:normalize=0[m]")
music = os.path.join(WORK, "music.wav")
run("ffmpeg", "-y", *inp, "-filter_complex", ";".join(fl), "-map", "[m]", music)

# 5. mix: voice to -14, music ducked 2:1 by the voice (-> ~-30 LUFS under speech), two-pass loudnorm on the master
pre = os.path.join(WORK, "mix_pre.wav")
run("ffmpeg", "-y", "-i", voice, "-i", music, "-filter_complex",
    "[0:a]loudnorm=I=-14:TP=-1.5:LRA=11,asplit=2[v][sc];[1:a][sc]sidechaincompress=threshold=0.06:ratio=2:attack=30:release=400[md];"
    "[v][md]amix=inputs=2:normalize=0[a]", "-map", "[a]", "-ar", "48000", pre)
r = subprocess.run(["ffmpeg", "-i", pre, "-af", "loudnorm=I=-14:TP=-1:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex("{"): r.rindex("}") + 1])
mix = os.path.join(WORK, "mix.wav")
run("ffmpeg", "-y", "-i", pre, "-af", f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true",
    "-ar", "48000", mix)

# 5b. subscribe sound (click + bell, real recordings, CC0) laid in after the voice levelling: mid-film x1.25 (it sits under voice + music), tail x0.5, then a -1 dBTP limiter
T1 = CO_D + sum(D[:SUB_CH - 1]) + T_SUB1_LOCAL; T2 = TOTAL - TAIL + T_SUB2_LOCAL; wav = os.path.join(SUBD, "subscribe-sound.wav")
mixs = os.path.join(WORK, "mix_sub.wav")
run("ffmpeg", "-y", "-i", mix, "-i", wav, "-i", wav, "-filter_complex",
    f"[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=1.25,adelay={int(T1*1000)}:all=1[s1];[2:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.5,adelay={int(T2*1000)}:all=1[s2];"
    "[0:a][s1][s2]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.89:level=0[a]", "-map", "[a]", "-ar", "48000", mixs)
print(f"subscribe at {T1:.2f} s and {T2:.2f} s of {TOTAL:.2f} s")
mix = mixs

# 6. mux
out = os.path.join(FILM, "ShellOff-GPS-FULL-4K.mp4")
run("ffmpeg", "-y", "-i", vid, "-i", mix, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart", out)
print("DONE", out, f"{dur(out):.1f} s")
# timestamps for the description: chapter starts
with open(os.path.join(FILM, "chapter-starts.txt"), "w") as f:
    for i, s in enumerate(start): f.write(f"ch{i+1:02d} {int(s//60)}:{int(s%60):02d}\n")
