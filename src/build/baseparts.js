// ---------- Basisdatei: alle Zip-Parts roh einlesen (für Export auf Basis der geladenen Datei) ----------
async function readBaseParts(file,buffer){
 const view=new DataView(buffer),u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true)
 const decode=b=>new TextDecoder().decode(b)
 let end=buffer.byteLength-22
 while(end>=Math.max(0,buffer.byteLength-65557)&&u32(end)!==0x06054b50)end--
 if(end<0)throw new Error('Die Datei ist beschädigt, verschlüsselt oder keine Excel-Arbeitsmappe.')
 let p=u32(end+16),total=0
 const out={}
 for(let i=0;i<u16(end+10);i++){
  if(u32(p)!==0x02014b50)throw new Error('Ungültige Excel-Datei.')
  const name=decode(buffer.slice(p+46,p+46+u16(p+28)))
  const method=u16(p+10),csize=u32(p+20),usize=u32(p+24),start=u32(p+42)
  total+=usize;if(total>96*1024*1024)throw new Error('Die Arbeitsmappe ist zu gross.')
  if(name in out||name.includes('..')||name.startsWith('/'))throw new Error('Ungültige Excel-Datei.')
  const from=start+30+u16(start+26)+u16(start+28)
  let bytes=new Uint8Array(buffer,from,csize)
  if(method===8){
   const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
   const buf=new Uint8Array(usize);let n=0
   for(;;){const {done,value}=await reader.read();if(done)break;if(n+value.length>usize){await reader.cancel();throw new Error('Beschädigte Datei.')}buf.set(value,n);n+=value.length}
   if(n!==usize)throw new Error('Unvollständige Datei.')
   bytes=buf
  }else if(method!==0)throw new Error('Die Arbeitsmappe hat ein unbekanntes Kompressionsformat.')
  if(/\.(xml|rels|vml)$/i.test(name))out[name]=decode(bytes)
  else{let s='';for(let k=0;k<bytes.length;k+=8192)s+=String.fromCharCode.apply(null,bytes.subarray(k,k+8192));out[name]={b64:btoa(s)}}
  p+=46+u16(p+28)+u16(p+30)
 }
 return out
}
function isComboName(name){return /Ereignisse\+Meldungen|Sicherheitssoftware_Zoo_Basel_Daten|Ereignisprotokoll_Berufsunfaelle|ASGS_Sicherheitsanliegen/i.test(String(name||''))}
function comboExportName(){return 'Ereignisse+Meldungen_'+todayCompact()+(expVersion?'_'+String(expVersion).padStart(2,'0'):'')+'.xlsx'}
