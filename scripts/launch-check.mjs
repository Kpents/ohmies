import {readFile,stat} from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import path from 'node:path';
const root=path.resolve('dist');
const pages=['index','about','help','privacy','terms','404'];
for(const name of pages){
  const html=await readFile(path.join(root,name+'.html'),'utf8');
  const dom=new JSDOM(html),doc=dom.window.document;
  if(!doc.title.includes('Ohmies')||doc.documentElement.lang!=='en')throw new Error(name+': missing identity/language');
  if(!doc.querySelector('meta[name=viewport]')||!doc.querySelector('meta[http-equiv="Content-Security-Policy"]'))throw new Error(name+': missing viewport/security policy');
  for(const el of doc.querySelectorAll('a[href],link[href],script[src],img[src]')){
    const href=el.getAttribute('href')||el.getAttribute('src');
    if(!href||/^(https?:|mailto:|#|data:)/.test(href))continue;
    const relative=href.replace(/^\/ohmies\//,'').replace(/^\.\//,'').split(/[?#]/)[0]||'index.html';
    const file=path.resolve(root,relative);if(!file.startsWith(root+path.sep))throw new Error('Unsafe local reference: '+href);await stat(file);
  }
  if(/duolingo|tolan|spectacularcrystal8/i.test(html))throw new Error('Unfinished brand identity in '+name);
  dom.window.close();
}
const manifest=JSON.parse(await readFile(path.join(root,'manifest.webmanifest'),'utf8'));
for(const icon of manifest.icons){await stat(path.join(root,icon.src));}
if(!manifest.icons.some(i=>i.sizes==='192x192')||!manifest.icons.some(i=>i.sizes==='512x512'))throw new Error('Install icons missing');
const worker=await readFile(path.join(root,'sw.js'),'utf8');if(worker.includes('GENERATED_PRECACHE'))throw new Error('Precache not generated');
for(const name of pages.filter(p=>p!=='404'))if(!worker.includes('./'+name+'.html'))throw new Error('Missing offline page '+name);
const entryBytes=(await stat(path.join(root,'app.js'))).size+(await stat(path.join(root,'styles.css'))).size+(await stat(path.join(root,'polish.css'))).size;
if(entryBytes>800000)throw new Error('Initial JS/CSS exceeds the 800 kB raw budget');
console.log(`PASS launch artifacts: six pages, local references, brand identity, security policy, install icons, offline pages. Entry JS/CSS ${(entryBytes/1024).toFixed(0)} KiB raw.`);
