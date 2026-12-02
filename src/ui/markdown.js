import {marked} from 'marked';
import DOMPurify from 'dompurify';
import katex from 'katex';
export function equation(value,displayMode=false){
  const normalized=String(value).replace(/\text\{/g,()=>String.raw`\text{`).replace(/\frac\{/g,()=>String.raw`\frac{`);
  try{return katex.renderToString(normalized,{throwOnError:false,displayMode,trust:false,strict:'warn',maxExpand:300})}catch{return ''}
}
export function markdown(value){
  const math=[];
  const normalized=String(value).slice(0,25000)
    .replace(/\\\[([\s\S]+?)\\\]/g,(_,body)=>'$$'+body+'$$')
    .replace(/\\\(([^\n]+?)\\\)/g,(_,body)=>'$'+body+'$');
  const text=normalized.replace(/\$\$([\s\S]+?)\$\$|\$([^\n$]+?)\$/g,(_,block,inline)=>{
    const i=math.push(equation(block||inline,!!block))-1;
    return `OHMIESMATHPLACEHOLDER${i}END`;
  });
  let html=DOMPurify.sanitize(marked.parse(text,{async:false}),{FORBID_TAGS:['img','style','iframe','form','input'],FORBID_ATTR:['style']});
  return html.replace(/OHMIESMATHPLACEHOLDER(\d+)END/g,(_,i)=>math[Number(i)]||'');
}
