/** Local ingestion keeps the original file on the student's device. */
export async function ingest(file,{course,extractPDF}={}){if(file.size>5*1024*1024)throw new Error('Please use a file smaller than 5 MB.');const extension=file.name.split('.').pop().toLowerCase();if(!['pdf','txt','md','png','jpg','jpeg','webp'].includes(extension))throw new Error('Use PDF, TXT, Markdown, PNG, JPG or WebP.');let pages=[];if(extension==='pdf'){if(!extractPDF)throw new Error('PDF extraction is unavailable. Try a text export.');pages=await extractPDF(await file.arrayBuffer())}else if(['txt','md'].includes(extension)){pages=[{page:1,text:(await file.text()).slice(0,150000)}]}else{return {id:crypto.randomUUID(),name:file.name,course,kind:'image',pages:[],at:Date.now(),notice:'Image preview only. This version does not perform OCR or image reasoning.'}}const chunks=pages.flatMap(p=>{const out=[];for(let i=0;i<p.text.length;i+=1200)out.push({page:p.page,section:`Text ${Math.floor(i/1200)+1}`,text:p.text.slice(i,i+1500)});return out});return {id:crypto.randomUUID(),name:file.name.slice(0,150),course,kind:extension,pages:pages.map(p=>({page:p.page,characters:p.text.length})),chunks:chunks.slice(0,160),at:Date.now(),notice:chunks.length?'Text extracted locally. Check equations against the original.':'No text layer found. Scanned PDFs need OCR, which is not configured.'}}
const stopWords=new Set(['the','and','what','this','that','with','from','about']);
export function retrieve(documents,query,course=null){
  const tokens=[...new Set(query.toLowerCase().match(/[a-z]{3,}/g)||[])].filter(t=>!stopWords.has(t));
  if(!tokens.length)return [];
  const matches=[];
  for(const document of documents){
    if(course&&document.course&&document.course!==course)continue;
    for(const chunk of document.chunks||[]){
      const text=chunk.text.toLowerCase();
      const score=tokens.reduce((total,token)=>total+Number(text.includes(token)),0);
      if(score)matches.push({...chunk,documentId:document.id,name:document.name,score});
    }
  }
  return matches.sort((a,b)=>b.score-a.score).slice(0,3).map(({score,...chunk})=>chunk);
}
