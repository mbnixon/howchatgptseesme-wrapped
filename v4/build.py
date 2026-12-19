"""Bundle the fixed source, public prompts and fictional demos. No network, install, or personal inputs."""
import argparse
import base64
import codecs
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
VERSION = '4.3'
DEST = ROOT / f'Simon-Cards-v{VERSION}.html'
PROMPT = ROOT / f'Wrapped-2026-Prompt-v{VERSION}.txt'


def b64(data):
    return base64.b64encode(data).decode('ascii')


def digest(text):
    return b64(hashlib.sha256(text.encode('utf-8')).digest())


def read(path):
    return (ROOT / path).read_text(encoding='utf-8')


def bundle():
    content = {
        'prompts': {key: read(f'prompts/{key}.txt')
                    for key in ('wrapped', 'kitchen', 'open', 'reflect')},
        'examples': {key: read(f'examples/{key}.json')
                     for key in ('stitches', 'kitchen')}
    }
    data = json.dumps(content, ensure_ascii=False, indent=2).replace('<', r'\u003c')
    js = 'const SimonContent = ' + data + ';\n'
    js += '\n;\n'.join(read(f'src/{key}.js') for key in ('validate', 'paint', 'reel', 'viewer'))
    css = read('src/style.css')
    if '</script' in js.lower() or '</style' in css.lower():
        raise ValueError('Unexpected closing tag')
    tags = dict(CSS=css, JS=js, JSHASH=digest(js), CSSHASH=digest(css))
    for token, name in (('SKY', 'simon-stars'), ('ICON', 'simon')):
        raw = (ROOT.parent / 'assets' / (name + '.webp')).read_bytes()
        tags[token] = 'data:image/webp;base64,' + b64(raw)
    html = read('src/shell.html')
    for token, value in tags.items():
        html = html.replace('@@' + token + '@@', value)
    if '@@' in html:
        raise ValueError('Unresolved marker')
    return html.encode('utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    result = bundle()
    # Direct .txt responses on the community site can lack a charset.
    prompt = codecs.BOM_UTF8 + (ROOT / 'prompts/wrapped.txt').read_bytes()
    if f'Simon Cards · {VERSION} ·'.encode() not in prompt or f'<span class="badge">v{VERSION}</span>'.encode() not in result:
        raise SystemExit('The prompt, viewer and download version must match.')
    for dest, body in [(DEST, result), (PROMPT, prompt), (ROOT / 'Simon-Cards-v4.html', result)]:
        if args.check:
            if dest.read_bytes() != body:
                raise SystemExit(f'{dest.name} differs from its inputs.')
        else:
            dest.write_bytes(body)
        print(hashlib.sha256(body).hexdigest(), dest.name)
