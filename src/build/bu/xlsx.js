// ---------- Ereignisprotokoll Berufsunfälle: Excel lesen / schreiben ----------
const SHEET_BU='BU und Beinaheereignisse',SHEET_VL='Verweislisten',SHEET_OB='Objekte'
let BU_PATHS={bu:'xl/worksheets/sheet1.xml',vl:'xl/worksheets/sheet2.xml',ob:'xl/worksheets/sheet3.xml',table:'xl/tables/table1.xml'}
const EKEYS=['id','datum','ersteller','art','person','objekt','kuratorium','dienst','meldestelle','beschrieb','bdatum','bearbeiter','aktion','massnahmen','vermeidung','status','adatum']
const ECOLS='ABCDEFGHIJKLMNOPQ'.split('')
const VLIST={A:'ersteller',C:'bearbeiter',E:'art',G:'objekt',I:'kuratorium',K:'dienst',M:'prior',O:'status'}
const VL_MIN={A:11,C:11,E:5,G:80,I:7,K:26,M:5,O:6}
let db=null
const utf8=new TextEncoder()
function zip(parts){
  const files=[],directory=[]
  let offset=0,size=0
  const crcTable=Uint32Array.from({length:256},(_,v)=>{
    for(let j=0;j<8;j++)v=(v>>>1)^((v&1)?0xedb88320:0)
    return v
  })
  const u16=x=>[x&255,(x>>>8)&255],u32=x=>[...u16(x),...u16(x>>>16)]
  for(const [path,content] of Object.entries(parts)){
    const name=utf8.encode(path)
    const bytes=content&&typeof content==='object'&&content.b64?Uint8Array.from(atob(content.b64),c=>c.charCodeAt(0)):utf8.encode(content)
    let crc=-1
    for(const byte of bytes)crc=crcTable[(crc^byte)&255]^(crc>>>8)
    const common=[20,0,0,8,0,0,0,0,33,0,...u32(~crc),...u32(bytes.length),...u32(bytes.length),...u16(name.length),0,0]
    const local=Uint8Array.from([80,75,3,4,...common,...name])
    const central=Uint8Array.from([80,75,1,2,20,0,...common,...Array(10).fill(0),...u32(offset),...name])
    files.push(local,bytes);directory.push(central)
    offset+=local.length+bytes.length;size+=central.length
  }
  const count=u16(directory.length)
  return new Blob([...files,...directory,Uint8Array.from([80,75,5,6,0,0,0,0,...count,...count,...u32(size),...u32(offset),0,0])])
}
function excelText(s){
  if(s.length>32767)throw RangeError('Ein Text überschreitet die Excel-Grenze von 32’767 Zeichen.')
  return s.replace(/_x[0-9a-f]{4}_/ig,t=>'_x005F_'+t.slice(1)).replace(/[\x00-\x08\x0b-\x0d\x0e-\x1f\ufffe\uffff]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\r','&#13;')
}
const toExcelDay=iso=>Date.parse(iso+'T00:00:00Z')/86400000+25569
const compact=iso=>iso?Number(iso.replaceAll('-','')):null

// Stile je Spalte aus der ersten Datenzeile der Vorlage
function colStyles(xml,rowN,cols){const row=(xml.match(new RegExp('<row r="'+rowN+'"[^>]*?(?:\/>|>.*?</row>)','s'))||[''])[0],m={};for(const c of cols){const cell=(row.match(new RegExp('<c r="'+c+rowN+'"([^>]*?)(?:\\/>|>.*?<\\/c>)'))||[])[1]||'';m[c]=(cell.match(/\bs="(\d+)"/)||[])[1]}return m}
function sheetHead(xml){const i=xml.indexOf('<sheetData>'),j=xml.indexOf('</sheetData>');return xml.slice(0,i+'<sheetData>'.length)}
function sheetTail(xml){return xml.slice(xml.indexOf('</sheetData>'))}

function workbook(data,day){
const parts={...template}
const sst=parseSST(parts)
// --- Blatt 1: Ereignisse ---
{
const key=BU_PATHS.bu,base=parts[key],num=new Set(['B','K','Q'])
const tableEnd=Number((parts[BU_PATHS.table].match(/\bref="[A-Z]+\d+:[A-Z]+(\d+)"/)||[])[1]||46)
const values=data.e.map(e=>{const o={};for(const c of ECOLS){const v=e[EKEYS[ECOLS.indexOf(c)]];o[c]=num.has(c)?compact(v):(v??'')}return o})
let x=patchRows(base,3,values,{cols:ECOLS,num,tpl:3,sst,rangeEnd:tableEnd,dates:new Set(['B','K','Q']),idOnly:'A'})
const last=3+values.length-1,end=Math.max(tableEnd,last)
if(last>tableEnd){x=patchDimension(x,end);parts[BU_PATHS.table]=patchTableEnd(parts[BU_PATHS.table],end)}
parts[key]=x
}
// --- Blatt 2: Verweislisten ---
{
const key=BU_PATHS.vl,base=parts[key],v=data.v,vr=data.vrows||[]
const lcols=[],vcols=[]
for(const col of Object.keys(VLIST)){lcols.push(col);vcols.push(col,ECOLS[ECOLS.indexOf(col)+1])}
const len=Math.max(0,...Object.values(v).map(l=>(l||[]).length))
const values=[]
for(let i=0;i<len;i++){const o={};for(const col of Object.keys(VLIST)){const it=(v[VLIST[col]]||[])[i];if(Array.isArray(it)){o[col]=it[0]??'';o[ECOLS[ECOLS.indexOf(col)+1]]=it[1]??''}else if(it!==undefined)o[col]=it}values.push(o)}
const keep=new Set()
for(const col of Object.keys(VLIST)){const nm=ECOLS[ECOLS.indexOf(col)+1];for(let i=0;i<len;i++){const row=vr[i+1]||[],key=row[ECOLS.indexOf(col)],name=row[ECOLS.indexOf(nm)],it=(v[VLIST[col]]||[])[i];if((!it&&(key==null||key==='')&&name!=null&&name!=='')||(Array.isArray(it)&&!(it[1]??'')&&name!=null&&name!==''&&name!==it[1]))keep.add(nm+(i+2))}}
let x=patchRows(base,2,values,{cols:vcols,tpl:2,sst,rangeEnd:Math.max(1,vr.length+1),keep})
if(2+len-1>1+vr.length){x=patchDimension(x,2+len-1)}
parts[key]=x
}
// --- Blatt 3: Objekte bleibt unverändert ---
// --- Dropdown-Bereiche an Listenlänge anpassen ---
parts[BU_PATHS.bu]=parts[BU_PATHS.bu].replace(/<xm:f>Verweislisten!\$([A-Z]+)\$2:\$[A-Z]+\$(\d+)<\/xm:f>/g,(m,col,len)=>{
  const k=VLIST[col];if(!k)return m
  const n=Math.max(Number(len),((data.v[k]||[]).length||1)+1)
  return '<xm:f>Verweislisten!$'+col+'$2:$'+col+'$'+n+'</xm:f>'})
return zip(parts)
}

// ---------- Einlesen ----------
async function readBook(file){
 const fail=msg=>{throw new Error(msg)}
 if(!/\.xlsx$/i.test(file.name)||file.size>25*1024*1024)fail('Bitte eine Excel-Datei (.xlsx) bis 25 MB wählen.')
 const buffer=await file.arrayBuffer(),view=new DataView(buffer),u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true)
 let end=file.size-22
 while(end>=Math.max(0,file.size-65557)&&u32(end)!==0x06054b50)end--
 if(end<Math.max(0,file.size-65557))fail('Die Datei ist beschädigt, verschlüsselt oder keine Excel-Arbeitsmappe.')
 const entries=new Map(),decode=b=>new TextDecoder().decode(b)
 let p=u32(end+16)
 for(let i=0;i<u16(end+10);i++){
  if(u32(p)!==0x02014b50)fail('Ungültige Excel-Datei.')
  const name=decode(buffer.slice(p+46,p+46+u16(p+28)))
  entries.set(name,{method:u16(p+10),length:u32(p+20),size:u32(p+24),start:u32(p+42),crc:u32(p+16)})
  p+=46+u16(p+28)+u16(p+30)
 }
 const crcTable=Uint32Array.from({length:256},(_,v)=>{for(let j=0;j<8;j++)v=(v>>>1)^((v&1)?0xedb88320:0);return v})
 let remaining=48*1024*1024
 async function xml(path){
  if(!entries.has(path))fail('Die Excel-Datei entspricht nicht der Ereignisprotokoll-Vorlage.')
  const {start,length,method,size,crc}=entries.get(path)
  if(size>remaining||![0,8].includes(method))fail('Die Arbeitsmappe ist zu gross oder hat ein unbekanntes Format.')
  const from=start+30+u16(start+26)+u16(start+28)
  let bytes=new Uint8Array(buffer,from,length)
  if(method===8){
   const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
   bytes=new Uint8Array(size)
   let n=0
   for(;;){const {done,value}=await reader.read();if(done)break;if(n+value.length>size){await reader.cancel();fail('Beschädigte Datei.')}bytes.set(value,n);n+=value.length}
   if(n!==size)fail('Unvollständige Datei.')
  }
  let hash=-1
  for(const b of bytes)hash=crcTable[(hash^b)&255]^(hash>>>8)
  if(bytes.length!==size||(~hash>>>0)!==crc)fail('Die Excel-Datei ist beschädigt.')
  remaining-=size
  const raw=decode(bytes)
  if(/<!DOCTYPE|<!ENTITY/i.test(raw))fail('Unzulässiger Dateiinhalt.')
  const doc=new DOMParser().parseFromString(raw,'application/xml')
  if(all(doc,'parsererror').length)fail('Ein Tabellenblatt kann nicht gelesen werden.')
  return doc
 }
 function all(x,k){return Array.from(x.getElementsByTagNameNS('*',k))}
 const attr=(x,k)=>x.getAttribute(k)||''
 const wb=await xml('xl/workbook.xml'),rels=await xml('xl/_rels/workbook.xml.rels')
 const mac=['1','true'].includes(all(wb,'workbookPr')[0]?.getAttribute('date1904'))
 const sheets=new Map()
 for(const s of all(wb,'sheet')){
  const rel=all(rels,'Relationship').find(r=>attr(r,'Id')===(attr(s,'r:id')||s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')))
  if(rel)sheets.set(attr(s,'name').trim().toLowerCase(),new URL(attr(rel,'Target'),'https://local.invalid/xl/').pathname.slice(1))
 }
 const textOf=x=>all(x,'t').map(t=>t.textContent).join('').replace(/_x([a-f0-9]{4})_/gi,(_,hex)=>String.fromCharCode(parseInt(hex,16)))
 const strings=entries.has('xl/sharedStrings.xml')?all(await xml('xl/sharedStrings.xml'),'si').map(textOf):[]
 function value(c){
  const t=attr(c,'t'),v=all(c,'v')[0]?.textContent||''
  if(t==='s')return strings[Number(v)]??fail('Ungültiger Textverweis.')
  if(t==='inlineStr')return textOf(c)
  if(t==='e')fail('Excel-Fehler in Zelle '+attr(c,'r')+'. Bitte in Excel korrigieren.')
  return v
 }
 const badDates=[]
 function dateValue(v,pos){
  if(!v)return ''
  if(/^\d+(\.\d+)?$/.test(v)&&Number(v)<2958466)return new Date((Math.floor(+v)-(mac?24107:25569))*86400000).toISOString().slice(0,10)
  const c8=v.match(/^(\d{4})(\d{2})(\d{2})$/)
  const m=c8?[0,c8[3],c8[2],c8[1]]:v.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/)
  const iso=m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):v.split('T')[0]
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||!Number.isFinite(Date.parse(iso))||new Date(iso).toISOString().slice(0,10)!==iso){badDates.push(pos+' «'+v+'»');return ''}
  return iso
 }
 for(const n of [SHEET_BU,SHEET_VL,SHEET_OB])if(!sheets.has(n.toLowerCase()))fail('Das Blatt «'+n+'» fehlt. Bitte das Ereignisprotokoll der Zoo-Vorlage wählen.')
 const warnings=[]
 // Ereignisse
 const grid={},doc=await xml(sheets.get(SHEET_BU.toLowerCase()))
 for(const row of all(doc,'row')){
  const r=Number(attr(row,'r'));if(r<3)continue
  const cells=[]
  for(const c of all(row,'c')){const ref=attr(c,'r'),col=(ref.match(/^([A-Q])\d+$/)||[])[1];if(!col)continue;const j=ECOLS.indexOf(col);let v=value(c);if(['B','K','Q'].includes(col))v=dateValue(v.trim(),SHEET_BU+' '+ref);cells[j]=v}
  grid[r]=cells
 }
 const ids=new Set(),e=[]
 for(const r of Object.keys(grid).map(Number).sort((a,b)=>a-b)){
  const c=grid[r],o={};EKEYS.forEach((k,j)=>o[k]=(c[j]||'').trim?String(c[j]||'').trim():'')
  if(!EKEYS.slice(1).some(k=>o[k]))continue
  if(!o.id)fail(SHEET_BU+' · Zeile '+r+' hat keine ID. Bitte ergänzen.')
  if(ids.has(o.id))fail(SHEET_BU+' · doppelte ID '+o.id+' in Zeile '+r+'.')
  ids.add(o.id);e.push(o)
 }
 // Verweislisten
 const v={ersteller:[],bearbeiter:[],art:[],objekt:[],kuratorium:[],dienst:[],status:[],prior:[]},vrows=[]
 const vdoc=await xml(sheets.get(SHEET_VL.toLowerCase())),vtext=new Map()
 for(const row of all(vdoc,'row')){
  const r=Number(attr(row,'r'));const line=new Array(26).fill(null)
  for(const c of all(row,'c')){const col=(attr(c,'r').match(/^([A-Q])\d+$/)||[])[1];if(!col)continue;line[ECOLS.indexOf(col)]=value(c)}
  vrows[r-1]=line;vtext.set(r,row)
 }
 for(const col of Object.keys(VLIST)){const list=v[VLIST[col]],name=ECOLS[ECOLS.indexOf(col)+1];for(const line of vrows.slice(1)){const k=(line||[])[ECOLS.indexOf(col)];if(k===null||k===undefined||String(k).trim()==='')break;const nm=(line||[])[ECOLS.indexOf(name)];list.push(['A','C','E','G','I','M','O'].includes(col)?[String(k).trim(),String(nm??'').trim()]:[String(k).trim(),''])}}
 for(let i=vrows.length;i>0&&!vrows[i-1];i--)vrows.length=i
 // Objekte
 const obj=[],odoc=await xml(sheets.get(SHEET_OB.toLowerCase()))
 for(const row of all(odoc,'row')){
  const r=Number(attr(row,'r'));if(r<9)continue;const o={}
  for(const c of all(row,'c')){const col=(attr(c,'r').match(/^([A-G])\d+$/)||[])[1];if(col)o[col]=value(c)}
  if(!o.B&&!o.C)continue
  obj.push({nr:o.A||'',name:o.B||'',id:o.C||'',plan:o.D||'',bez:o.E||'',bem:o.F||'',aktiv:o.G||''})
 }
 if(badDates.length)warnings.push('Datum nicht lesbar – bitte in der App ergänzen: '+badDates.join(', ')+'.')
 const missing=[...new Set(e.filter(x=>x.objekt&&!v.objekt.some(o=>o[0]===x.objekt)).map(x=>x.objekt))]
 if(missing.length)warnings.push('Objekte ausserhalb der Verweisliste: '+missing.join(', ')+'.')
 async function tableOf(sheetPath){
  const rel=sheetPath.replace(/([^/]+)$/,'_rels/$1.rels')
  if(!entries.has(rel))return 'xl/tables/table1.xml'
  const doc=await xml(rel),r=all(doc,'Relationship').find(x=>/\/table$/.test(attr(x,'Type')))
  if(!r)return 'xl/tables/table1.xml'
  return new URL(attr(r,'Target'),'https://local.invalid/'+sheetPath.split('/').slice(0,-1).join('/')+'/').pathname.slice(1)
 }
 const buPath=sheets.get(SHEET_BU.toLowerCase())
 const paths={bu:buPath,vl:sheets.get(SHEET_VL.toLowerCase()),ob:sheets.get(SHEET_OB.toLowerCase()),table:await tableOf(buPath)}
 return {data:{e,v,vrows,obj},warnings,parts:await readBaseParts(file,buffer),paths,combo:sheets.has('sicherheitsanliegen')||sheets.has('massnahmen')}
}

// ---------- Export-Helfer ----------
function nextBuVersion(name){const m=String(name||'').match(/_(\d{4}-\d{2}-\d{2}|\d{8})(?:_(\d{2}))?\.[a-z]+$/i);if(!m)return 0;const d=m[1].replaceAll('-','');return d===todayCompact()?Number(m[2]||0)+1:0}
let combo=false
function buExportName(){return 'Ereignisse+Meldungen_'+todayCompact()+(expVersion?'_'+String(expVersion).padStart(2,'0'):'')+'.xlsx'}

const BU_ORIG_PATHS={...BU_PATHS}
