// ---------- Excel-Ausgabe «nur Inhalt»: Zellwerte in-place ersetzen ----------
// Zeilenattribute, Stile, Spaltenbreiten, Validierungen, Formate usw. bleiben unverändert.
// Zellen, deren Wert sich nicht ändert, werden byte-genau so belassen, wie sie in der Datei stehen.
function xmlUnesc(s){return String(s).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(\d+);/g,(_,d)=>String.fromCharCode(Number(d))).replace(/&amp;/g,'&')}
function parseSST(parts){
 const x=parts&&parts['xl/sharedStrings.xml'];if(!x||typeof x!=='string')return null
 return [...x.matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m=>[...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(t=>xmlUnesc(t[1])).join(''))
}
function cellsOf(body){const m=new Map();for(const c of String(body||'').matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g))m.set(c[1],{attrs:c[2],body:c[3]||''});return m}
function cellHasData(cell){return !!cell&&/<(?:v|is|f)\b/.test(cell.body)}
function cellXmlOf(n,cell){return '<c r="'+cell[0]+n+'"'+cell[1].attrs+(cell[1].body?'>'+cell[1].body+'</c>':'/>')}
function oldValue(cell,sst){
 if(!cell)return ''
 const t=(cell.attrs.match(/\bt="([^"]*)"/)||[])[1]
 if(t==='s'){const i=(cell.body.match(/<v>(\d+)<\/v>/)||[])[1];return sst&&sst[Number(i)]!==undefined?sst[Number(i)]:''}
 if(t==='inlineStr')return xmlUnesc([...cell.body.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(t=>t[1]).join(''))
 const v=(cell.body.match(/<v>([\s\S]*?)<\/v>/)||[])[1];return v===undefined?'':xmlUnesc(v)
}
function cellXml(ref,attrs,value,numeric){
  const a=String(attrs||'').replace(/\s+t="[^"]*"/g,'')
  if(value===null||value===undefined||value==='')return '<c r="'+ref+'"'+a+'/>'
  if(numeric)return '<c r="'+ref+'"'+a+'><v>'+value+'</v></c>'
  return '<c r="'+ref+'"'+a+' t="inlineStr"><is><t xml:space="preserve">'+excelText(String(value))+'</t></is></c>'}
// Spaltenindex A=1, B=2, … Z=26, AA=27 …
function colIndex(c){let n=0;for(const ch of String(c))n=n*26+ch.charCodeAt(0)-64;return n}
function colName(n){let s='';while(n>0){const r=(n-1)%26;s=String.fromCharCode(65+r)+s;n=(n-r-1)/26}return s}
// Neue Zelle an fehlender Stelle: Stil der Nachbarzelle derselben Zeile, sonst Vorlagenstil (Excel verlangt aufsteigende Zellreihenfolge)
function attrsForCol(cells,c,tplC){
  const want=colIndex(c);let best=null,bd=Infinity
  for(const [k,cell] of cells){if(!/\bs="/.test(cell.attrs))continue;const d=Math.abs(colIndex(k)-want);if(d<bd){bd=d;best=cell.attrs}}
  const a=best||(tplC.get(c)||{attrs:''}).attrs
  return a.replace(/\s+t="[^"]*"/g,'')}
// spans-Attribut der Zeile so erweitern, dass alle Zellen darin liegen
function fixSpans(a,cols){
  if(!cols.length||!/\bspans="(\d+):(\d+)"/.test(a))return a
  const nums=cols.map(colIndex),lo=Math.min(...nums),hi=Math.max(...nums)
  return a.replace(/\bspans="(\d+):(\d+)"/,(m,s,e)=>lo>=Number(s)&&hi<=Number(e)?m:'spans="'+Math.min(lo,Number(s))+':'+Math.max(hi,Number(e))+'"')}
// Datumsdarstellungen (Excel-Seriennummer, DD.MM.YYYY, YYYYMMDD, ISO) auf ISO abbilden
function dateKey(s){
 s=String(s).trim()
 if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s
 if(/^\d{2}\.\d{2}\.\d{4}$/.test(s))return s.slice(6)+'-'+s.slice(3,5)+'-'+s.slice(0,2)
 if(/^\d{8}$/.test(s)&&+s.slice(4,6)>=1&&+s.slice(4,6)<=12)return s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6)
 if(/^\d+(\.\d+)?$/.test(s)&&+s>20000&&+s<80000)return new Date(Date.UTC(1899,11,30)+Math.round(+s)*864e5).toISOString().slice(0,10)
 return null}
function dateLikeXml(ref,attrs,old,iso){
 const a=String(attrs||'').replace(/\s+t="[^"]*"/g,''),o=String(old).trim()
 if(/^\d+(\.\d+)?$/.test(o))return '<c r="'+ref+'"'+a+'><v>'+(Date.parse(iso+'T00:00:00Z')/86400000+25569)+'</v></c>'
 if(/^\d{8}$/.test(o))return '<c r="'+ref+'"'+a+' t="inlineStr"><is><t xml:space="preserve">'+iso.replaceAll('-','')+'</t></is></c>'
 if(/^\d{2}\.\d{2}\.\d{4}$/.test(o))return '<c r="'+ref+'"'+a+' t="inlineStr"><is><t xml:space="preserve">'+iso.slice(8)+'.'+iso.slice(5,7)+'.'+iso.slice(0,4)+'</t></is></c>'
 return '<c r="'+ref+'"'+a+'><v>'+(Date.parse(iso+'T00:00:00Z')/86400000+25569)+'</v></c>'}
// values: Array ab Zeile `first` mit Objekten {SPALTE: Wert}; opts: {cols, num:Set, tpl: Vorlagenzeile, sst, rangeEnd}
function patchRows(xml,first,values,opts){
 const sst=opts.sst||null,num=opts.num||new Set(),cols=opts.cols||[],tplN=opts.tpl||first
 const sd=(xml.match(/<sheetData>([\s\S]*?)<\/sheetData>/)||[])[1]
 if(sd===undefined)return xml
 const rows=new Map(),order=[]
 for(const m of sd.matchAll(/<row r="(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)){rows.set(Number(m[1]),{a:m[2],b:m[3]||''});order.push(Number(m[1]))}
 const tpl=rows.get(tplN)||{a:'',b:''},tplC=cellsOf(tpl.b)
 const last=first+values.length-1,rangeEnd=Math.max(last,opts.rangeEnd||0),maxN=order.length?Math.max(...order):0,out=[]
 let changed=false
 for(let n=1;n<=Math.max(maxN,last);n++){
  const row=rows.get(n),vals=n<first?null:n<=last?values[n-first]:n<=rangeEnd?{}:null
  if(!row){
   if(!vals||!Object.keys(vals).length)continue
   const a=tpl.a.replace(/ r="\d+"/,'').replace(/\s(?:ht|customHeight|s)="[^"]*"/g,'').replace(/\scustomFormat="1"/g,'')
   const ks=Object.keys(vals).sort((x,y)=>colIndex(x)-colIndex(y))
   out.push('<row r="'+n+'"'+fixSpans(a,ks)+'>'+ks.map(c=>cellXml(c+n,(tplC.get(c)||{attrs:''}).attrs,vals[c],num.has(c))).join('')+'</row>');changed=true;continue}
  if(vals===null){out.push('<row r="'+n+'"'+row.a+(row.b?'>'+row.b+'</row>':'/>'));continue}
  const cells=cellsOf(row.b),managed=new Set([...cols,...Object.keys(vals)]),pieces=[],done=new Set()
  // Zeilen mit nur vorgemerkter ID (keine Daten) bleiben unverändert
  if(!Object.keys(vals).length&&opts.idOnly&&[...cells].every(([c,cl])=>!managed.has(c)||!cellHasData(cl)||c===opts.idOnly)){out.push('<row r="'+n+'"'+row.a+(row.b?'>'+row.b+'</row>':'/>'));continue}
  for(const [c,cell] of cells){
   if(!managed.has(c)){pieces.push([colIndex(c),cellXmlOf(n,[c,cell])]);continue}
   done.add(c)
   if(opts.keep&&opts.keep.has(c+n)){pieces.push([colIndex(c),cellXmlOf(n,[c,cell])]);continue}
   const nv=vals[c]===undefined?'':vals[c],ov=oldValue(cell,sst)
   if(opts.dates&&opts.dates.has(c)){
    const ovs=String(ov).trim(),nk=dateKey(nv),ok=dateKey(ovs)
    if(nk===null){ // kein Datum im Datensatz: vorhandenes Datum leeren, andere Inhalte («?») behalten
     if(ok!==null&&String(nv).trim()===''){pieces.push([colIndex(c),cellXml(c+n,cell.attrs,'')]);changed=true}
     else pieces.push([colIndex(c),cellXmlOf(n,[c,cell])])
     continue}
    if(ok===nk&&cellHasData(cell)){pieces.push([colIndex(c),cellXmlOf(n,[c,cell])]);continue}
    pieces.push([colIndex(c),dateLikeXml(c+n,cell.attrs,ovs,nk)]);changed=true;continue}
   if(cellHasData(cell)&&String(ov).trim()===String(nv).trim()&&!/\bt="e"/.test(cell.attrs))pieces.push([colIndex(c),cellXmlOf(n,[c,cell])])
   else{pieces.push([colIndex(c),cellXml(c+n,cell.attrs,nv,num.has(c))]);changed=true}
  }
  for(const c of Object.keys(vals))if(!done.has(c)&&vals[c]!==''&&vals[c]!==null&&vals[c]!==undefined){
   const dk=opts.dates&&opts.dates.has(c)?dateKey(vals[c]):null
   pieces.push([colIndex(c),cellXml(c+n,attrsForCol(cells,c,tplC),dk?Date.parse(dk+'T00:00:00Z')/86400000+25569:vals[c],dk?true:num.has(c))]);changed=true}
  // Excel verlangt aufsteigende Zellreihenfolge je Zeile (sonst «Zellinformationen»-Reparatur)
  pieces.sort((a,b)=>a[0]-b[0])
  const allCols=pieces.map(p=>colName(p[0])),rowA=fixSpans(row.a,allCols)
  out.push(pieces.length||row.b?'<row r="'+n+'"'+rowA+'>'+pieces.map(p=>p[1]).join('')+'</row>':'<row r="'+n+'"'+row.a+'/>')
 }
 if(!changed)return xml
 return xml.replace(/(<sheetData>)[\s\S]*?(<\/sheetData>)/,(m,a,b)=>a+out.join('')+b)}
function patchDimension(xml,end){
 return xml.replace(/<dimension ref="([A-Z]+)1:([A-Z]+)(\d+)"\/>/,(m,a,c,n)=>Number(n)>=end?m:'<dimension ref="'+a+'1:'+c+end+'"/>')}
function patchTableEnd(xml,end){
 return xml.replace(/(\bref="([A-Z]+)\d+:([A-Z]+))(\d+)"/g,(m,head,a,c,n)=>Number(n)>=end?m:head+end+'"')}
