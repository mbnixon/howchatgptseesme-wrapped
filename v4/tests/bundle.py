"""Offline consistency checks, including the hash policy. This is not a security audit."""
import base64
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
FILE = ROOT / 'Simon-Cards-v4.3.html'
subprocess.run([sys.executable, str(ROOT / 'build.py'), '--check'], check=True)
html = FILE.read_text(encoding='utf-8')
assert FILE.stat().st_size < 128 * 1024


class Shell(HTMLParser):
    def __init__(self):
        super().__init__()
        self.policy = []
        self.sources = []
        self.tags = []

    def handle_starttag(self, tag, attrs):
        self.tags.append(tag)
        values = dict(attrs)
        if tag == 'meta' and 'http-equiv' in values:
            assert values['http-equiv'] == 'Content-Security-Policy'
            self.policy.append(values['content'])
        for k, v in attrs:
            assert not k.startswith('on')
            if k in ('src', 'href'):
                assert tag in ('img', 'link') and v.startswith('data:image/webp;base64,')
                self.sources.append(base64.b64decode(v.split(',', 1)[1], validate=True))


page = Shell()
page.feed(html)
assert len(page.policy) == 1
assert page.tags.index('meta') < page.tags.index('script')
assert not set(page.tags).intersection({'base','frame','iframe','form','embed','object','a'})
assert page.tags.count('script') == page.tags.count('style') == 1
assert len(page.sources) == 3
assert set(page.sources) == {(ROOT.parent / 'assets' / name).read_bytes()
                             for name in ('simon.webp', 'simon-stars.webp')}


def hash_body(tag):
    body = html.split('<' + tag + '>', 1)[1].split('</' + tag + '>', 1)[0]
    return base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode('ascii')


rules = {part.split()[0]:part.split()[1:] for part in page.policy[0].split(';') if part.strip()}
expected = {key:["'none'"] for key in ('default-src', 'connect-src', 'object-src', 'frame-src',
                                      'worker-src', 'base-uri', 'form-action')}
expected.update({'img-src':['data:'], 'media-src':['blob:']})
for key in ('script', 'style'):
    expected[key+'-src'] = ["'sha256-" + hash_body(key) + "'"]
assert rules == expected

# Flag inadvertent changes to the viewer’s small set of browser capabilities.
js = html.split('<script>', 1)[1].split('</script>', 1)[0]
for pattern in (r'\b(fetch|eval|import|Function|open|postMessage|sendBeacon)\s*\(',
                r'\b(innerHTML|outerHTML|insertAdjacentHTML|XMLHttpRequest|WebSocket|EventSource)\b',
                r'\b(navigator|cookie|localStorage|sessionStorage|indexedDB|serviceWorker|getUserMedia)\b'):
    assert not re.search(pattern, js), pattern
for name in ['wrapped', 'open', 'kitchen', 'reflect']:
    text = (ROOT / 'prompts' / (name + '.txt')).read_text(encoding='utf-8')
    limit = 26000 if name == 'wrapped' else 5200
    assert len(text) < limit and not re.search(r'https?://|<[^>]+>|[\u200b-\u200f\u202a-\u202e\u2060-\u206f]', text)
    if name == 'wrapped':
        months = 'January February March April May June July August September October November December'.split()
        assert all(month in text for month in months)
        assert '1–12 objects' in text and '24 KiB' in text and 'v4.3' in text
        assert 'Find the missing months' in text and '1,500–2,500' in text
        assert text.index('SHOW ME MY YEAR') < text.index('BEYOND THE PROMPT') < text.index('A GAME FOR BOTH')
    if name != 'reflect':
        assert 'caption (140)' in text and 'share is a separate top-level object' in text
        assert 'closing (88)' in text and 'first-person' in text
    assert json.dumps(text, ensure_ascii=False) in js
print('Bundle and policy match. Only the two local pictures are embedded. Prompt copies match.')
