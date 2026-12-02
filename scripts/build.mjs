import catalog from '../src/data/catalog.js';
import {lessons} from '../src/data/lessons.js';
import {build} from 'esbuild';
import {mkdir,readFile,writeFile,cp,rm} from 'node:fs/promises';
import path from 'node:path';
import curriculum from '../src/data/curriculum.json' with {type:'json'};
if(curriculum.length!==80||new Set(curriculum.map(c=>c.id)).size!==80)throw new Error('The curriculum must contain 80 unique courses.');
const output=path.resolve('dist');
if(output!==path.join(process.cwd(),'dist'))throw new Error('Build output must be the current repository’s dist directory.');
await rm(output,{recursive:true,force:true});
await mkdir('dist/assets',{recursive:true});
const result=await build({entryPoints:{app:'src/app.js',styles:'src/styles.css',polish:'src/polish.css'},outdir:'dist',bundle:true,splitting:true,format:'esm',target:'es2022',minify:true,sourcemap:false,metafile:true,entryNames:'[name]',chunkNames:'chunks/[name]-[hash]',assetNames:'assets/[name]-[hash]',loader:{'.woff2':'file','.woff':'file','.ttf':'file','.png':'file'}});
await cp('node_modules/pdfjs-dist/build/pdf.worker.min.mjs','dist/pdf.worker.min.mjs');
for(const name of ['index','about','help','privacy','terms','404'])await cp('public/'+name+'.html','dist/'+name+'.html');
const precache=new Set(['./','./index.html','./app.js','./styles.css','./polish.css','./about.html','./help.html','./privacy.html','./terms.html',...['pip','arc','nova','bram','rook'].map(id=>'./assets/'+id+'.webp')]);
function includeImports(file){for(const dependency of result.metafile.outputs[file]?.imports||[]){if(dependency.kind==='dynamic-import'||dependency.external)continue;precache.add('./'+dependency.path.replace(/^dist\//,''));includeImports(dependency.path)}}
includeImports('dist/app.js');
for(const file of Object.keys(result.metafile.outputs).filter(f=>f.endsWith('.woff2')))precache.add('./'+file.replace(/^dist\//,''));
const worker=(await readFile('public/sw.js','utf8')).replace('/* GENERATED_PRECACHE */ []',JSON.stringify([...precache]));
await writeFile('dist/sw.js',worker);
await cp('public/manifest.webmanifest','dist/manifest.webmanifest');
await cp('public/assets','dist/assets',{recursive:true});
console.log(`Production build complete: ${catalog.length} course entries, ${Object.keys(lessons).length} interactive lessons. Static frontend in dist/.`);

