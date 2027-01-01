#!/usr/bin/env python3
"""index.html 에서 떼어 낸 assets/idx-*.css · idx-*.js 의 파일명 해시를 다시 맞춥니다.

왜: _headers 가 /assets/* 를 1년 immutable 로 캐시합니다. 파일 안을 고치고 이름을 그대로 두면
    손님 브라우저는 옛날 파일을 계속 씁니다. 그래서 이름에 내용 해시 8자를 붙여 두었습니다.

쓰는 법:  idx-XX.<해시>.js/css 안을 고친 뒤   python3 tools/rehash-idx.py
          → 내용이 바뀐 파일만 새 해시 이름으로 바꾸고 index.html 의 참조도 고칩니다.
          python3 tools/rehash-idx.py --check   해시가 어긋난 것이 있으면 1 (바꾸지 않음)
"""
import hashlib, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
html = root / 'index.html'
text = html.read_text(encoding='utf-8')
check = '--check' in sys.argv
bad = 0
for f in sorted((root / 'assets').glob('idx-*.*.*')):
    m = re.fullmatch(r'(idx-[a-z0-9]+)\.([0-9a-f]{8})\.(css|js)', f.name)
    if not m:
        continue
    h = hashlib.sha256(f.read_bytes().decode('utf-8').encode()).hexdigest()[:8]
    if h == m.group(2):
        continue
    new = f'{m.group(1)}.{h}.{m.group(3)}'
    bad += 1
    print(('어긋남 ' if check else '바꿈 ') + f.name + ' -> ' + new)
    if not check:
        f.rename(f.with_name(new))
        text = text.replace('assets/' + f.name, 'assets/' + new)
if not check:
    html.write_text(text, encoding='utf-8')
sys.exit(1 if (check and bad) else 0)
