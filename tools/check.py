from pathlib import Path
import json,re
base=Path(__file__).resolve().parents[1]/'offline'
weeks,extras,days=[json.loads(line.split('=',1)[1].rstrip(';')) for line in (base/'assets/data.js').read_text('utf8').splitlines()]
assert len(weeks)==8 and len(extras)==3 and len(days)==56
for i,d in enumerate(days,1):
    assert d['day']==i and len(d['tips'])==2 and d['summary']
    url=d['url'].split('#')[0]
    assert url.startswith('https://') or (base/url).is_file(),url
for w in weeks:
    for f in [w['pdf'],w['path']+'/print.html',w['path']+'/notes.txt']:
        assert (base/f).is_file(),f
for page in base.glob('week-*/print.html'):
    for path in re.findall('href="([^"]+)"',page.read_text('utf8')):
        assert path.startswith('https:') or (page.parent/path.split('#')[0]).is_file(),path
def asset(name):
    return json.loads((base/'assets'/name).read_text('utf8').split('=',1)[1].strip().rstrip(';'))
practice=asset('practice.js')
pages=asset('pages.js')
assert len(practice)==56 and all(len(row)==3 and all(row) for row in practice)
assert len(pages)==138 and all(pages)
reader=(base/'index.html').read_text('utf8')
for name in ['data.js','practice.js','pages.js']:
    assert (base/'assets'/name).read_text('utf8') in reader, 'Run tools/build.py'
assert (base.parent/'tools/reader/reader.js').read_text('utf8') in reader
print('Verified 56 days and 8 weekly folders.')
