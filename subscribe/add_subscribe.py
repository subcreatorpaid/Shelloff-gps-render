"""Put the subscribe animation on a finished film or chapter. The 3D scenes are not rendered again.
   python add_subscribe.py in.mp4 out.mp4 282.0 [620.5 ...]        times = seconds where the panel starts to slide in (it stays 6.4 s)
   --enc "-c:v h264_nvenc -preset p7 -cq 16"   encoder settings (default: libx264, crf 14)     --nosound   picture only"""
import subprocess, sys, json, os
a = sys.argv[1:]; mute = '--nosound' in a; a = [x for x in a if x != '--nosound']; enc = '-c:v libx264 -preset medium -crf 14'
if '--enc' in a: i = a.index('--enc'); enc = a[i + 1]; del a[i:i + 2]
src, dst, times = a[0], a[1], sorted(float(t) for t in a[2:]); here = os.path.dirname(os.path.abspath(__file__)); mov, wav = os.path.join(here, 'subscribe-4K-alpha.mov'), os.path.join(here, 'subscribe-sound.wav')
if os.path.abspath(src) == os.path.abspath(dst): sys.exit('Write to a new file, never over the film.')
P = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration', '-of', 'json', src])); v = next(s for s in P['streams'] if s['codec_type'] == 'video'); W, H = v['width'], v['height']; snd = any(s['codec_type'] == 'audio' for s in P['streams']); dur = float(P['format']['duration'])
if not times: sys.exit('Give at least one time.')
for x, y in zip(times, times[1:] + [dur]):
    if x < 0 or x + 6.4 > y + 0.05: sys.exit(f'{x} s does not leave 6.4 s before {y} s.')
n = len(times); cmd = ['ffmpeg', '-v', 'error', '-y', '-i', src]; f = []; last = '0:v'
for t in times: cmd += ['-i', mov]
if snd and not mute:
    for t in times: cmd += ['-i', wav]
for k, t in enumerate(times): f += [f'[{k+1}:v]crop=1720:640:0:1460,scale={2*round(1720*W/7680)}:{2*round(640*W/7680)}:in_color_matrix=bt709:out_color_matrix=bt709,format=yuva420p,setpts=PTS-STARTPTS+{t}/TB[s{k}]', f'[{last}][s{k}]overlay=0:{2*round(1460*H/4320)}:eof_action=pass:format=yuv420[o{k}]']; last = f'o{k}'
if snd and not mute:
    f += [f'[{n+k+1}:a]adelay={round(t*1000)}:all=1[b{k}]' for k, t in enumerate(times)] + ['[0:a]aresample=48000,aformat=channel_layouts=stereo[m];[m]' + ''.join(f'[b{k}]' for k in range(n)) + f'amix=inputs={n+1}:duration=first:normalize=0,alimiter=limit=0.89:level=0[a]']
cmd += ['-filter_complex', ';'.join(f), '-map', f'[{last}]'] + (['-map', '[a]', '-c:a', 'aac', '-b:a', '320k'] if snd and not mute else ['-map', '0:a?', '-c:a', 'copy']) + enc.split() + ['-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', dst]
subprocess.run(cmd, check=True)
