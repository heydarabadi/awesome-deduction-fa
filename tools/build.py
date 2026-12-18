from pathlib import Path
import base64, json
base=Path(__file__).resolve().parents[1]
src=base/'tools/reader'
out=base/'offline'
assets=out/'assets'
def read(p):return p.read_text('utf8')
css=read(src/'reader.css')
for weight in ['regular','bold']:
    url='data:font/woff2;base64,'+base64.b64encode((assets/(weight+'.woff2')).read_bytes()).decode()
    css=css.replace('{{'+weight+'}}',url)
data='\n'.join(read(assets/f) for f in ['data.js','practice.js','pages.js'])
assert '</script' not in data.lower()
shell=read(src/'index.html')
for key,value in [('css',css),('data',data),('js',read(src/'reader.js'))]:
    shell=shell.replace('{{'+key+'}}',value)
(out/'index.html').write_text(shell,encoding='utf8',newline='\n')
print('Built standalone reader',len(shell))


practice=json.loads(read(assets/'practice.js').split('=',1)[1].strip().rstrip(';'))
days=json.loads(read(assets/'data.js').splitlines()[2].split('=',1)[1].rstrip(';'))
examples=base/'examples/README.md'
intro=read(examples).split('## خودآزمایی روزانه')[0].rstrip().removesuffix('</div>').rstrip()
lines=[intro,'','## خودآزمایی روزانه','']
for n,(d,(example,question,answer)) in enumerate(zip(days,practice,strict=True),1):
    label=str(n).translate(str.maketrans('0123456789','۰۱۲۳۴۵۶۷۸۹'))
    lines.extend([f"### [روز {label} · {d['title']}](https://heydarabadi.github.io/awesome-deduction-fa/#d{n})",
                  '',example,'',f'**{question}**','','<details><summary>پاسخ و دلیل</summary>','',answer,'','</details>',''])
examples.write_text('\n'.join(lines+['</div>','']),encoding='utf8',newline='\n')
