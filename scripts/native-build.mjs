import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');process.chdir(root);
const candidates=process.platform==='win32'?[['py',['-3','build.py']],['python',['build.py']]]:[['python3',['build.py']],['python',['build.py']]];
let success=false;for(const [cmd,args] of candidates){const r=spawnSync(cmd,args,{stdio:'inherit'});if(r.status===0){success=true;break;}if(!r.error&&r.status!==0)process.exit(r.status||1);}if(!success)throw Error('Python 3 required');
const html=readFileSync('dist/cut-and-sort-v7.9.html','utf8');const match=html.match(/<script>\n([\s\S]+)\n<\/script>/);if(!match)throw Error('Standalone game script missing');
rmSync('native-web',{recursive:true,force:true});mkdirSync('native-web',{recursive:true});writeFileSync('native-web/game.js',match[1]);writeFileSync('native-web/index.html',html.replace(match[0],'<script type="module" src="./entry.js"></script>'));
if(process.argv.includes('--stage-only')){console.log('Native web staging only; entry.js not bundled.');process.exit(0);}
const {build}=await import('esbuild');await build({entryPoints:['native/entry.mjs'],bundle:true,format:'esm',target:['es2022'],outfile:'native-web/entry.js',external:['./game.js'],minify:true});console.log('Native web bundle ready: native-web');
