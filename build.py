#!/usr/bin/env python3
"""Dependency-free deterministic bundler for this project's named ES imports.
No external assets or package downloads. Modules share a flat lexical namespace
in the standalone build; the native browser version uses actual ES modules.
"""
from pathlib import Path
import re, hashlib, base64, json
ROOT = Path(__file__).resolve().parent
ORDER = 'palette random levels worlds geometry revolution core mechanics solver generator worldgen editor runtime identity dom ads monetization quality storage analytics localization modes webgl software3d materials economy factory collections samples audio visualphysics effects render input session ui adventureui main'.split()
def build():
    a=ROOT/'assets/audio'; manifest=json.loads((a/'manifest.json').read_text()); data={}
    for entry in manifest['samples']:
        f=a/entry['file']; raw=f.read_bytes(); assert hashlib.sha1(f'blob {len(raw)}\0'.encode()+raw).hexdigest()==entry['git_blob_sha1'];data[f.stem]=base64.b64encode(raw).decode()
    (ROOT/'src/samples.js').write_text('// Generated from assets/audio by build.py; offline data.\nexport const sampleData = '+json.dumps(dict(sorted(data.items())),separators=(',',':'))+';\n')
    modules = {p.stem:p.read_text(encoding='utf-8') for p in (ROOT/'src').glob('*.js')}
    assert set(modules)==set(ORDER), 'Update build order for added/removed modules.'
    exports={n:set(re.findall(r'^export\s+(?:const|let|function)\s+([\w$]+)',v,re.M)) for n,v in modules.items()}
    used=set()
    for n in ORDER:
        assert not used.intersection(exports[n]), f'Conflicting exports: {n}'
        used.update(exports[n])
    code=[]
    for n in ORDER:
        src=modules[n]
        for names, dep in re.findall(r'^import\s*\{([^}]+)\}\s*from\s*[\'\"]\./(\w+)\.js[\'\"];\s*$',src,re.M):
            assert set(x.strip() for x in names.split(','))<=exports[dep], f'Unknown import in {n}: {names} from {dep}'
        src=re.sub(r'^import[^\n]*\n','',src,flags=re.M)
        src=re.sub(r'^export\s+','',src,flags=re.M)
        assert not re.search(r'^\s*(?:import|export)\s',src,re.M),f'Unsupported module syntax: {n}'
        code.append(src)
    html=(ROOT/'index.html').read_text(encoding='utf-8')
    css=(ROOT/'style.css').read_text(encoding='utf-8')
    js="'use strict';\n"+'\n'.join(code)
    assert '</script' not in js.lower(), 'Escape closing script tag in JavaScript.'
    html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>',1).replace('<script type="module" src="src/main.js"></script>','<script>\n'+js+'\n</script>',1)
    assert '<script type="module" src=' not in html
    dest=ROOT/'dist'/'cut-and-sort-v7.9.html';dest.parent.mkdir(exist_ok=True);dest.write_bytes(html.encode('utf-8'))
    print(f'{dest.name}: {dest.stat().st_size} bytes, SHA256 {hashlib.sha256(dest.read_bytes()).hexdigest()}')
if __name__=='__main__':build()
