"""Render the vertical video of a theme for Instagram, plus a cover. Linux, macOS or WSL with node, g++ and ffmpeg.

python3 tools/social.py <theme>            1080 x 1350 (4:5), for a feed post
python3 tools/social.py <theme> --reels    1080 x 1920 (9:16)
python3 tools/social.py <theme> --sheet    one picture with a frame per second, to adjust the camera
python3 tools/social.py all                every theme

The camera of each theme is described in themes/<theme>/social.json; see tools/social.cjs.
"""
from pathlib import Path
import json, os, platform, subprocess as sp, sys, time
root = Path(__file__).resolve().parent.parent
os.chdir(root)
FPS = 30


def compiled():
    tool, code = Path('dist/social-tiles'), Path('tools/social-tiles.cpp')
    if not tool.exists() or tool.stat().st_mtime < code.stat().st_mtime:
        tool.parent.mkdir(exist_ok=True)
        # The compiler of macOS has no OpenMP; there it runs on a single core.
        threads = [] if platform.system() == 'Darwin' else ['-fopenmp']
        sp.run(['g++', '-O3', '-ffast-math', '-std=c++17', *threads, str(code), '-o', str(tool)], check=True)
    return str(tool)


def draw(theme, size, mode, output):
    w, h = size
    scene = sp.Popen(['node', 'tools/social.cjs', theme, str(w), str(h), str(FPS), *mode], stdout=sp.PIPE)
    tiles = sp.Popen([compiled()], stdin=scene.stdout, stdout=sp.PIPE)
    scene.stdout.close()
    ff = sp.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pixel_format', 'rgb24', '-video_size', f'{w}x{h}',
                   '-framerate', str(FPS), '-i', 'pipe:0', *output], stdin=tiles.stdout)
    tiles.stdout.close()
    if any([ff.wait(), tiles.wait(), scene.wait()]):
        raise SystemExit(f'{theme}: a renderização falhou')


def render(theme, reels=False, sheet=False):
    info = json.loads(Path(f'themes/{theme}/theme.json').read_text(encoding='utf8'))
    file = next((f for f in (Path(f'themes/{t}/social.json') for t in (theme, info.get('extends', theme))) if f.exists()), None)
    plan = json.loads(file.read_text(encoding='utf8')) if file else {}
    out = Path('dist') / theme
    out.mkdir(parents=True, exist_ok=True)
    size, name = ((1080, 1920), 'reels') if reels else ((1080, 1350), 'instagram')
    base, begin = out / f'{info["name"]}-{name}', time.monotonic()
    if sheet:
        times = [str(t) for t in range(int(plan.get('duration', 16)))]
        draw(theme, size, ['at', *times], ['-vf', f'scale=320:-2,tile=6x{-(-len(times) // 6)}', '-frames:v', '1', '-q:v', '3', f'{base}-quadros.jpg'])
        return print(f'{base}-quadros.jpg pronto')
    draw(theme, size, ['at', str(plan.get('cover', 5))], ['-frames:v', '1', '-q:v', '2', f'{base}-capa.jpg'])
    draw(theme, size, ['film'], ['-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-an', '-c:v', 'libx264', '-preset', 'medium',
                                 '-crf', '18', '-maxrate', '25M', '-bufsize', '50M', '-tune', 'animation', '-g', str(FPS * 2), '-movflags', '+faststart',
                                 '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', f'{base}.mp4'])
    print(f'{base}.mp4 pronto em {time.monotonic() - begin:.0f} s, {Path(f"{base}.mp4").stat().st_size / 1e6:.0f} MB')


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(args) != 1:
        raise SystemExit(__doc__)
    everything = sorted(p.parent.name for p in Path('themes').glob('*/theme.json')
                        if not p.parent.name.startswith('_') and 'extends' not in json.loads(p.read_text(encoding='utf8')))
    for theme in everything if args[0] == 'all' else args:
        render(theme, '--reels' in sys.argv, '--sheet' in sys.argv)
