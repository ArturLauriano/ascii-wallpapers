"""Render a seamless H.264 loop. Linux, macOS or WSL with node, g++ and ffmpeg (libx264).

python3 tools/video.py <theme> <1920|2560|3840>
"""
from pathlib import Path
import json, os, subprocess as sp, sys, time
root = Path(__file__).resolve().parent.parent
os.chdir(root)
theme, w = sys.argv[1], int(sys.argv[2])
info = json.loads(Path(f'themes/{theme}/theme.json').read_text(encoding='utf8'))
name = info['name']
if info.get('type', {}).get('w', 6) != 6 or 'extends' in info:
    raise SystemExit('O vídeo ainda só aceita temas com letras de 6 x 8')
# 2560 is drawn at 2562 (whole six-pixel letters) and loses the last two pixels.
draw = 2562 if w == 2560 else w
out = Path('dist') / theme / f'{name}-{w}x1080.mp4'
out.parent.mkdir(parents=True, exist_ok=True)
tool, code = Path('dist/video-tiles'), Path('tools/video-tiles.cpp')
if not tool.exists() or tool.stat().st_mtime < code.stat().st_mtime:
    sp.run(['g++','-O3','-std=c++17',str(code),'-o',str(tool)], check=True)
begin = time.monotonic()
render = sp.Popen(['node','tools/render.cjs',theme,str(draw),'film','24'], stdout=sp.PIPE)
tiles = sp.Popen([str(tool),str(draw),'core/font.bin'], stdin=render.stdout, stdout=sp.PIPE)
render.stdout.close()
ff = sp.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pixel_format','yuv420p',
               '-video_size',f'{draw}x1080','-framerate','24','-i','pipe:0',
               '-vf',f'crop={w}:1080:0:0','-an','-c:v','libx264','-preset','veryfast','-crf','21','-tune','animation',
               '-g','480','-keyint_min','480','-sc_threshold','0','-movflags','+faststart','-color_primaries','bt709',
               '-color_trc','bt709','-colorspace','bt709',str(out)], stdin=tiles.stdout)
tiles.stdout.close()
if any([render.wait(), tiles.wait(), ff.wait()]):
    raise SystemExit('A renderização falhou')
print(f'{out} pronto em {time.monotonic()-begin:.0f} s, {out.stat().st_size/1e6:.0f} MB')
