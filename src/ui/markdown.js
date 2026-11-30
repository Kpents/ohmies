import {marked} from 'marked';
import DOMPurify from 'dompurify';
import katex from 'katex';
export function equation(value,displayMode=false){try{return katex.renderToString(value,{throwOnError:false,displayMode,trust:false,strict:'warn',maxExpand:300})}catch{return ''}}
export function markdown(value){const math=[];let text=String(value).slice(0,25000).replace(/\$\$([\s\S]+?)\$\$|\$([^\n$]+?)\$/g,(_,block,inline)=>{const i=math.push(equation(block||inline,!!block))-1;return `OHMIESMATHPLACEHOLDER${i}END`});let html=DOMPurify.sanitize(marked.parse(text,{async:false}),{FORBID_TAGS:['img','style','iframe','form','input'],FORBID_ATTR:['style']});html=html.replace(/OHMIESMATHPLACEHOLDER(\d+)END/g,(_,i)=>math[Number(i)]||'');return html}
