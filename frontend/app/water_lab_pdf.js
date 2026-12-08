// Offline PDF export with Unicode shaping by the browser canvas. The text report
// remains available separately for searchable/copyable content.
const encoder = new globalThis.TextEncoder();
const bytes = s => encoder.encode(s);
export function jpegPagesPdf(pages) {
  const chunks=[], offsets=[0]; let length=0;
  function append(value) { const data=typeof value==="string"?bytes(value):value;chunks.push(data);length+=data.length; }
  function object(id, parts) { offsets[id]=length;append(id+" 0 obj\n");for(const p of parts) append(p);append("\nendobj\n"); }
  append("%PDF-1.4\n");
  object(1,["<< /Type /Catalog /Pages 2 0 R >>"]);
  object(2,[`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>`${3+i*3} 0 R`).join(" ")}] >>`]);
  pages.forEach(({width,height,jpeg},i)=>{
    const id=3+i*3, code="q 595 0 0 842 0 0 cm /Im0 Do Q\n";
    object(id,[`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 ${id+1} 0 R >> >> /Contents ${id+2} 0 R >>`]);
    object(id+1,[`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,jpeg,"\nendstream"]);
    object(id+2,[`<< /Length ${bytes(code).length} >>\nstream\n${code}endstream`]);
  });
  const xref=length;append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  for(let i=1;i<offsets.length;i++) append(String(offsets[i]).padStart(10,"0")+" 00000 n \n");
  append(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks,{type:"application/pdf"});
}
export async function makeWaterReportPdf(text,rtl) {
  await document.fonts?.ready;
  const width=1240,height=1754,margin=84,lineHeight=36,pages=[];
  let canvas,ctx,y;
  function start() {
    canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
    ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,width,height);
    ctx.fillStyle="#176b55";ctx.fillRect(margin,54,width-2*margin,5);
    ctx.fillStyle="#16372c";ctx.font="26px sans-serif";ctx.direction=rtl?"rtl":"ltr";ctx.textAlign=rtl?"right":"left";y=112;
  }
  async function finish() {
    ctx.fillStyle="#176b55";ctx.font="23px sans-serif";ctx.textAlign="center";ctx.fillText(String(pages.length+1),width/2,height-50);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",0.93));
    if(!blob) throw new Error("PDF page rendering failed");pages.push({width,height,jpeg:new Uint8Array(await blob.arrayBuffer())});
  }
  async function write(line) {
    if(y>height-margin-lineHeight) {await finish();start();}
    ctx.fillText(line,rtl?width-margin:margin,y);y+=lineHeight;
  }
  start();
  for(const para of text.split("\n")) {
    if(!para.trim()) {y+=lineHeight/2;continue;}
    let line="";
    for(const word of para.split(/\s+/)) {
      const next=line?line+" "+word:word;
      if(ctx.measureText(next).width<=width-2*margin) {line=next;continue;}
      if(line) {await write(line);line="";}
      for(const char of word) {
        if(ctx.measureText(line+char).width>width-2*margin) {await write(line);line="";}
        line+=char;
      }
    }
    if(line) await write(line);
  }
  await finish();return jpegPagesPdf(pages);
}
