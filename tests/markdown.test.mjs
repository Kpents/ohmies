import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
test('tutor math supports both delimiter styles and JSON-escaped text commands without allowing HTML actions',async()=>{
  const result=await build({entryPoints:['src/ui/markdown.js'],bundle:true,write:false,format:'iife',globalName:'tutorMarkdown',platform:'browser',logLevel:'silent'});
  const dom=new JSDOM('<!doctype html>',{runScripts:'outside-only'});
  try{
    dom.window.eval(result.outputFiles[0].text);
    for(const text of [String.raw`$I=V/R$`,String.raw`$$I=V/R$$`,String.raw`\(I=V/R\)`,String.raw`\[I=V/R\]`,'$6 '+ '\t'+'ext{V}$','$'+ '\f'+'rac{V}{R}$']){
      const html=dom.window.tutorMarkdown.markdown(text);
      assert.ok(html.includes('class="katex"'));assert.ok(!html.includes('katex-error'));
    }
    const unsafe=dom.window.tutorMarkdown.markdown('<img src=x onerror=alert(1)><script>alert(1)</script>');
    assert.ok(!unsafe.includes('<script'));assert.ok(!unsafe.includes('onerror'));
  }finally{dom.window.close()}
});
