// ---------- Zusätzlicher Reiter «Archiv» im Excel-Export ----------
function addArchiveStyles(parts){
const key='xl/styles.xml',st=parts[key],count=Number((st.match(/<cellXfs count="(\d+)"/)||[])[1]||0),bcount=Number((st.match(/<borders count="(\d+)"/)||[])[1]||0)
const add='<xf numFmtId="0" fontId="7" fillId="0" borderId="'+bcount+'" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="164" fontId="7" fillId="0" borderId="'+bcount+'" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="top"/></xf>'
parts[key]=st.replace('</borders>',()=>'<border><left/><right/><top/><bottom style="thin"><color rgb="FFD9E2E7"/></bottom><diagonal/></border></borders>').replace(/<borders count="\d+"/,()=>'<borders count="'+(bcount+1)+'"').replace('</cellXfs>',()=>add+'</cellXfs>').replace(/<cellXfs count="\d+"/,()=>'<cellXfs count="'+(count+2)+'"')
return [count,count+1]
}
function archiveSheet(rows,day,parts){
const T=8,H=9,[B,D]=addArchiveStyles(parts)
const widths=[14,12,22,22,46,12,14,40,16,12,34,30],heads=['Meldung-ID','Meldedatum','Bereich / Ort','Kategorie','Anliegen / Gefährdung','Risikostufe','Status','Massnahme(n)','Zuständig','Abschlussdatum','Umsetzung / Nachweis','Wirksamkeitskontrolle']
const end=Math.max(6,rows.length+4),col=i=>String.fromCharCode(65+i),isDate=i=>i===1||i===9
const cell=(ref,style,v)=>{if(v===null||v===undefined||v==='')return '<c r="'+ref+'" s="'+style+'"/>';v=String(v);if(isDate(ref.charCodeAt(0)-65)&&/^\d{4}-\d{2}-\d{2}$/.test(v))return '<c r="'+ref+'" s="'+D+'"><v>'+(Date.parse(v+'T00:00:00Z')/86400000+25569)+'</v></c>';return '<c r="'+ref+'" s="'+style+'" t="inlineStr"><is><t xml:space="preserve">'+excelText(v)+'</t></is></c>'}
const blank=(i,r)=>'<c r="'+col(i)+r+'" s="'+T+'"/>'
let x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:L'+end+'"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A5" sqref="A5"/></sheetView></sheetViews><sheetFormatPr baseColWidth="10" defaultRowHeight="15"/><cols>'+widths.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols><sheetData>'
x+='<row r="1" spans="1:12" ht="32.1" customHeight="1">'+cell('A1',T,'Archivierte Meldungen – Stand '+date(day))+widths.slice(1).map((_,i)=>blank(i+1,1)).join('')+'</row>'
x+='<row r="2" spans="1:12">'+cell('A2',B,'Anzahl archivierter Meldungen: '+rows.length)+'</row>'
x+='<row r="3" spans="1:12"/>'
x+='<row r="4" spans="1:12" ht="32.1" customHeight="1">'+heads.map((h,i)=>cell(col(i)+'4',H,h)).join('')+'</row>'
for(let n=5;n<=end;n++){const r=rows[n-5];x+='<row r="'+n+'" spans="1:12">'+widths.map((_,i)=>cell(col(i)+n,B,r?r[i]:'')).join('')+'</row>'}
x+='</sheetData><autoFilter ref="A4:L'+end+'"/><mergeCells count="2"><mergeCell ref="A1:L1"/><mergeCell ref="A2:C2"/></mergeCells><pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>'
return x
}
function archivePartPath(parts){
const wb=parts['xl/workbook.xml']||'',rels=parts['xl/_rels/workbook.xml.rels']||''
const m=wb.match(/<sheet\b[^>]*\bname="Archiv"[^>]*\/?>/)
if(!m)return null
const rid=(m[0].match(/\br:id="([^"]+)"/)||[])[1];if(!rid)return null
const r=(rels.match(new RegExp('<Relationship\\b[^>]*\\bId="'+rid+'"[^>]*>'))||[])[0]||''
const t=(r.match(/\bTarget="([^"]+)"/)||[])[1];if(!t||/^https?:/i.test(t))return null
return t.startsWith('/')?t.slice(1):'xl/'+t.replace(/^\.\//,'')
}
function addArchiveSheet(parts,{a,m,x},day){
const uniq=v=>[...new Set(v.filter(Boolean))].join('; ')
/* Meldungen aus der App (abgeschlossene Anliegen) + Meldungen, die nur im Blatt «Archiv» stehen (z. B. in Excel archiviert) */
const known=new Set(a.map(r=>r[0]))
const extra=(x||[]).filter(o=>o&&o.id&&!known.has(o.id)).map(o=>[o.id,o.datum||'',o.bereich||'',o.kategorie||'',o.anliegen||'',o.risiko||'',o.status||'Abgeschlossen',o.massnahme||'',o.zustaendig||'',o.abschluss||'',o.umsetzung||'',o.wirksamkeit||''])
const rows=a.filter(r=>!openA(r)).sort((x,y)=>y[0].localeCompare(x[0],undefined,{numeric:true})).map(r=>{
const t=m.filter(x=>x[1]===r[0]),done=t.filter(x=>x[8]==='Abgeschlossen').map(x=>x[12]).filter(Boolean).sort().pop()||''
return [r[0],r[1],r[4],r[5],r[6],r[8],r[10],uniq(t.map(x=>x[2])),uniq(t.map(x=>x[5])),done,uniq(t.map(x=>x[10])),uniq(t.map(x=>x[11]))]}).concat(extra).sort((x,y)=>y[0].localeCompare(x[0],undefined,{numeric:true}))
const existing=archivePartPath(parts)
if(existing){patchArchive(parts,existing,rows,day);return}
parts['xl/worksheets/sheet5.xml']=archiveSheet(rows,day,parts)
parts['[Content_Types].xml']=parts['[Content_Types].xml'].replace('</Types>','<Override PartName="/xl/worksheets/sheet5.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>')
parts['xl/_rels/workbook.xml.rels']=parts['xl/_rels/workbook.xml.rels'].replace('</Relationships>','<Relationship Id="rId9" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet5.xml"/></Relationships>')
parts['xl/workbook.xml']=parts['xl/workbook.xml'].replace('</sheets>','<sheet name="Archiv" sheetId="5" r:id="rId9"/></sheets>')
}
// Vorhandenes Archiv-Blatt: nur Zellinhalte fortschreiben, Layout/Stile bleiben unverändert
function patchArchive(parts,path,rows,day){
let x=parts[path];const sst=parseSST(parts)
const setText=(x,ref,text)=>{const re=new RegExp('<c r="'+ref+'"([^>]*?)(?:\\/>|>([\\s\\S]*?)<\\/c>)'),m=x.match(re);if(!m)return x
  if(oldValue({attrs:m[1],body:m[2]||''},sst)===text)return x
  return x.replace(re,(all,a)=>'<c r="'+ref+'"'+a.replace(/\s+t="[^"]*"/g,'')+' t="inlineStr"><is><t xml:space="preserve">'+excelText(text)+'</t></is></c>')}
x=setText(x,'A1','Archivierte Meldungen – Stand '+date(day))
x=setText(x,'A2','Anzahl archivierter Meldungen: '+rows.length)
const isDate=i=>i===1||i===9,values=rows.map(r=>{const o={};r.forEach((v,i)=>{const s=v==null?'':String(v);o[String.fromCharCode(65+i)]=isDate(i)&&/^\d{4}-\d{2}-\d{2}$/.test(s)?Date.parse(s+'T00:00:00Z')/86400000+25569:s});return o})
const af=(x.match(/<autoFilter ref="[^"]*:[A-Z]+(\d+)"/)||[])[1],sd=(x.match(/<sheetData>([\s\S]*?)<\/sheetData>/)||[])[1]||''
let dataLast=4;for(const m of sd.matchAll(/<row r="(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g))if(Number(m[1])>=5&&/<(?:v|is|f)\b/.test(m[3]||''))dataLast=Number(m[1])
const end=Math.max(6,rows.length+4,Number(af||0),dataLast)
x=patchRows(x,5,values,{cols:'ABCDEFGHIJKL'.split(''),num:new Set(['B','J']),tpl:5,sst,rangeEnd:end})
x=x.replace(/(<autoFilter ref="[^"]*:[A-Z]+)(\d+)"/,(m,a,n)=>a+Math.max(Number(n),end)+'"')
x=patchDimension(x,end)
parts[path]=x}
