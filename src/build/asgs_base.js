
const $=s=>document.querySelector(s),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const icons={a:'M6 4h12a2 2 0 0 1 2 2v14H4V4h2 M9 2h6v4H9z M8 11h8M8 15h6',m:'M20 12v8H4V4h12 M9 10l4 4 8-10',x:'M6 6l12 12M6 18 18 6',plus:'M5 12h14M12 5v14',g:'M3 3h18v18H3z M3 9h18M3 15h18M9 3v18M15 3v18',d:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',s:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',c:'M4 5h16v16H4z M4 10h16M8 3v4M16 3v4M8 14h3M14 14h2M8 17h3',t:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v7l4 2'}
icons.h='M3 4h18v5H3z M5 9v11h14V9M10 13h4'
icons.send='M15 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M15 9h7m-3-3 3 3-3 3'
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
const names=['Andere'],cats=['Arbeitssicherheit','Gesundheitsschutz','Brandschutz','Aus-/Weiterbildung','Instruktion / Einweisung','Sonstiges'],risks=['Nicht beurteilt','Tief','Mittel','Hoch','Sehr hoch'],prior=['Tief','Mittel','Hoch','Sofort'],states=['Neu','In Abklärung','Zur Sitzung','Zugewiesen','Abgeschlossen','Keine Massnahme'],tasks=['Offen','In Arbeit','Wartet','Wirksamkeit prüfen','Abgeschlossen'],done='Abgeschlossen',tabs={a:'Eingang',m:'Massnahmen',h:'Archiv',g:'Gefährdungsmatrix'},cl=['','green','amber','orange','red']
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'}),date=s=>s?s.split('-').reverse().join('.'):'–',deadline=r=>r[8]==done?'Erledigt':!r[7]?'Termin fehlt':r[7]<today()?'Überfällig':'Im Termin',openA=r=>!states.slice(4).includes(r[10]),linked=id=>db.m.filter(r=>r[1]===id)
let db,tab='a',filter='',timer
function toast(t){$('#msg').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#msg').textContent='',6000)}
function badge(v){return '<span class="tag '+({Neu:'blue','Zur Sitzung':'violet','In Abklärung':'blue',Zugewiesen:'amber',Abgeschlossen:'green','In Arbeit':'blue',Offen:'amber','Wirksamkeit prüfen':'violet'})[v]+'">'+esc(v)+'</span>'}
function risk(v){let n=v==='Sofort'?4:risks.indexOf(v);return '<span class="risk '+cl[n]+'">'+(n>0?'<i>'+[1,2,3,4].map(j=>'<em style="height:'+(2+j*3)+'px;opacity:'+(j<=n?1:.2)+'"></em>').join('')+'</i>':'')+esc(v)+'</span>'}
const options=(a,v,p)=>a.map(x=>'<option '+(v===x?'selected':'')+' value="'+esc(x)+'">'+esc((p&&x&&typeof zbLabel==='function'?zbLabel(x):x)||'–')+'</option>').join('')
function visibleRows(){return tab==='a'?inbox(db):tab==='h'?db.a.filter(r=>!openA(r)):db.m.filter(r=>r[8]!==done)}
function go(k,f=''){
tab=k;filter=f
$('nav').innerHTML=Object.keys(tabs).map(t=>`<button class="${t==k?'active':''}" onclick="go('${t}')">${icon(t)}${tabs[t]}</button>`).join('')
$('.export').innerHTML=icon('d')+'Export'
let a=k!=='m',g=k==='g',archive=k==='h'
$('#app').innerHTML=`<div class="row intro"><div><h1>${archive?'Archiv':k==='a'?'Eingang der Sicherheitsanliegen':tabs[k]}</h1><p>${archive?'Abgeschlossene Anliegen und Entscheide ohne Massnahme.':a?'Anliegen besprechen und direkt einer zuständigen Person zuweisen.':g?'Eintrittswahrscheinlichkeit (W) × Schadensausmass (S)':'Aufgaben zuweisen, Termine verfolgen und Wirksamkeit prüfen.'}</p></div>${g||archive?'':`<button class=primary onclick="edit('${k}')">${icon('plus')}${a?'Neues Anliegen':'Neue Massnahme'}</button>`}</div>`
if(g){$('#app').innerHTML+='<section class="panel pad" style="max-width:830px">'+matrix(false)+'</section>';return}
let cards=[['a','Im Eingang',inbox(db).length,'#ddf4ed','#007263','a','open'],['c','Zur Sitzung',inbox(db).filter(r=>r[10]=='Zur Sitzung').length,'#eeeaff','#7152ba','a','meet'],['m','Offene Massnahmen',db.m.filter(r=>r[8]!=done).length,'#e1efff','#3470b3','m','open'],['t','Überfällig',db.m.filter(r=>deadline(r)=='Überfällig').length,'#ffe8e6','#c73a37','m','late']]
$('#app').innerHTML+=`<section class=cards>${cards.map(([i,l,n,b,c,t,h])=>`<button class="${f===h&&k===t?'sel':''}" onclick="go('${t}','${f===h&&k===t?'':h}')"><span class=tile style="--bg:${b};--fg:${c}">${icon(i)}</span><span>${l}<b>${n}</b></span></button>`).join('')}</section><section class=panel><div class=tools><div class=search>${icon('s')}<input type=search aria-label="Suchen" placeholder="${a?'Anliegen':'Massnahmen'} durchsuchen …" oninput="window.list()"></div>${[['Alle Status',a?(archive?states.slice(4):states.slice(0,4)):tasks], [a?'Alle Risikostufen':'Alle Prioritäten',a?risks:prior],[a?'Erfasst von':'Alle Zuständigen',[...new Set([...names,...db[a?'a':'m'].map(r=>r[a?3:5]).filter(Boolean),'Nicht angegeben'])]],a?['Alle Kategorien',[...new Set([...cats,...db.a.map(r=>r[5])])]]:['Alle Termine',['Überfällig','Im Termin','Termin fehlt','Erledigt']]].map(([l,v])=>`<select aria-label="${l}" onchange="window.list()"><option value="">${l}</option>${options(v)}</select>`).join('')}</div><div class=scroll><table><thead><tr>${(a?['ID ↓','Bereich / Anliegen','Meldedatum','Risiko','Status','Erfasst von',archive?'Details':'Zuweisung']:['ID ↓','Massnahme / Ort','Anliegen','Priorität','Status','Zuständig','Termin']).map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody></tbody></table></div><div class="row foot"></div></section>`
list()
}
function list(){
const a=tab!=='m',q=$('.search input').value.toLowerCase().trim(),fs=[...document.querySelectorAll('.tools select')].map(s=>s.value)
const rows=visibleRows().filter(r=>(!filter||(filter==='meet'?r[10]==='Zur Sitzung':filter==='late'?deadline(r)==='Überfällig':a?openA(r):r[8]!=done))&&r.join(' ').toLowerCase().includes(q)&&fs.every((f,i)=>!f||f===[r[a?10:8],r[a?8:4],r[a?3:5]||'Nicht angegeben',a?r[5]:deadline(r)][i])).sort((x,y)=>y[0].localeCompare(x[0],undefined,{numeric:true}))
$('tbody').innerHTML=rows.map(r=>{
let id=esc(r[0]),p=esc(r[a?3:5]),n=linked(r[0]).length
return `<tr tabindex=0 data-id="${id}" onclick="edit(tab==='h'?'a':tab,this.dataset.id)" onkeydown="if(event.key==='Enter'&&event.target==this)this.click()"><td class=code>${id}</td><td class=subject title="${esc(r[a?6:2])}"><strong>${esc(r[a?4:2])}</strong><small class=snippet>${esc(r[a?6:3])}</small></td><td>${a?date(r[1]):r[1]?`<button class="quiet link idlink" data-source="${esc(r[1])}" onclick="event.stopPropagation();edit('a',this.dataset.source)">${esc(r[1])}</button>`:'Nicht verknüpft'}</td><td>${r[a?8:4]?risk(r[a?8:4]):'–'}</td><td>${badge(r[a?10:8])}</td><td class=owner title="${p}">${p?'<span class=avatar>'+p[0]+'</span>'+p:'–'}</td><td>${a?(openA(r)?`<button class=action onclick="event.stopPropagation();assign(this.closest('tr').dataset.id)">${icon('send')}Zuweisen</button>`:'<button class="quiet link">Öffnen</button>'):esc(date(r[7]))+'<br><small style="color:'+(deadline(r)=='Überfällig'?'#ba3737':'#627478')+'">'+deadline(r)+'</small>'}</td></tr>`}).join('')||'<tr><td colspan=7 class=pad>Keine passenden Einträge.</td></tr>'
$('.foot').innerHTML=rows.length+' von '+visibleRows().length+' Einträgen'+'<button class="quiet link" onclick="go(tab)">Filter zurücksetzen</button>'
}
const level=(w,s)=>w*s>=16?4:w*s>=10||s===5?3:w*s>=5?2:1
function matrix(pick){
let h='<b>W ↓ / S →</b>'+[1,2,3,4,5].map(i=>'<b>'+i+'</b>').join('')
for(let w=5;w;w--){h+='<b>'+w+'</b>';for(let s=1;s<=5;s++){let n=level(w,s);h+='<'+(pick?'button type=button onclick="choose('+n+','+w+','+s+')"':'span')+' class="'+cl[n]+'" title="'+risks[n]+'">'+w*s+'</'+(pick?'button':'span')+'>'}}
return '<p>'+(pick?'Feld wählen, um die Risikostufe zu übernehmen. ':'')+'W = Eintrittswahrscheinlichkeit, S = Schadensausmass</p><div class=matrix>'+h+'</div>'+['1–4','5–9','10–15 oder S = 5 bei weniger als 16 Punkten','16–25'].map((v,i)=>'<div class=line>'+risk(risks[i+1])+' '+v+'</div>').join('')+'<h3>Schadensausmass</h3><ol><li>Geringfügige Verletzung, Erste Hilfe genügt</li><li>Verletzung mit medizinischer Behandlung</li><li>Vorübergehende Arbeitsunfähigkeit</li><li>Lebensbedrohliche Verletzung oder bleibender Schaden</li><li>Todesfall möglich</li></ol><p class=notice>Bei sehr hohem Risiko sofort die zuständige Stelle informieren und erforderliche Schutzmassnahmen veranlassen. Das Tool versendet keine Meldung.</p>'
}
function choose(n,w,s){$('#f8').value=risks[n];$('details').open=false;warning();$('#calc').textContent='W '+w+' × S '+s+' = '+w*s+' · '+risks[n]}
function warning(){$('#warn').hidden=$('#f8').value!=='Sehr hoch';$('#calc').textContent=''}
function next(k){let year=today().slice(0,4);return year+'.'+String(Math.max(0,...db[k].map(r=>r[0].startsWith(year+'.')?Number(r[0].split('.')[1])||0:0))+1).padStart(3,'0')}
const labels={a:['Meldung-ID','Meldedatum','Gemeldet durch','Erfasst von','Bereich / Ort','Kategorie','Anliegen / Gefährdung','Mögliche Folgen','Risikostufe','Sofortmassnahmen','Bearbeitungsstand','Aktuell bearbeitet durch'],m:['Meldung-ID','Anliegen-ID','Aufgabe / Massnahme','Bereich / Ort','Priorität','Zuständig','Zuweisungsdatum','Termin','Status','Terminüberwachung','Umsetzung / Nachweis','Wirksamkeitskontrolle','Abschlussdatum']}
const dlg=$('#dlg')
function show(title,body){
dlg.innerHTML='<div class="row edge"><h2>'+esc(title)+'</h2><button aria-label="Schliessen" class=quiet onclick="if(!saving)dlg.close()">'+icon('x')+'</button></div>'+body
if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
function edit(k,id='',parent=''){
let a=k==='a',src=db.a.find(r=>r[0]===parent),r=db[k].find(r=>r[0]===id)||(a?[next(k),today(),'','','','','','','Nicht beurteilt','','Neu','']:[next(k),parent,'',src?.[4]||'','',src?.[11]||'',today(),'','Offen','','','',''])
function field(i,type='',wide=false,req=false){
let v=r[i],attrs=' id=f'+i+' name=f'+i+(req?' required':'')
let control=Array.isArray(type)?'<select'+attrs+'>'+options([...new Set(['',...type,v])],v)+'</select>':type==='area'?'<textarea rows=3'+attrs+'>'+esc(v)+'</textarea>':type==='parent'?'<select'+attrs+'><option value="">Nicht verknüpft</option>'+db.a.map(o=>'<option value="'+esc(o[0])+'" '+(o[0]===v?'selected':'')+'>'+esc(o[0]+' · '+o[4])+'</option>').join('')+'</select>':'<input type="'+(type||'text')+'"'+attrs+' value="'+esc(v)+'" '+(i===0?'readonly':'')+'>'
return '<label class="'+(wide?'wide':'')+'">'+labels[k][i]+(req?' *':'')+control+'</label>'
}
let fields=a?field(0)+field(1,'date',false,true)+field(2)+'<label>Erfasst von *<input name=f3 required list=authors value="'+esc(r[3])+'"><datalist id=authors>'+options(names.filter(n=>n!=='Andere'))+'</datalist></label>'+field(4,'text',false,true)+field(5,cats,false,true)+field(6,'area',true,true)+field(7,'area',true)+field(8,risks,false,true)+field(10,linked(id).length?['Zugewiesen',done]:[...states.slice(0,3),'Keine Massnahme',done],false,true)+'<div class=wide id=calc></div><div id=warn class="notice wide" hidden>Sofort die zuständige Stelle informieren und bei unmittelbarer Gefahr Sicherungsmassnahmen veranlassen. Es erfolgt keine automatische Meldung.</div><details class=wide><summary>Risiko mit der Matrix bestimmen</summary>'+matrix(true)+'</details>'+field(9,'area',true)+(linked(id).length?'<div class="wide note">Zuständig gemäss Massnahmen: '+esc([...new Set(linked(id).map(o=>o[5]))].join(', '))+'</div>':'<p class="wide muted">Mit «Speichern und zuweisen» wählst du anschliessend die zuständige Person.</p>'):field(0)+(id&&r[1]?'<label>Anliegen-ID<input readonly value="'+esc(r[1])+'" id=f1 name=f1></label>':field(1,'parent',false,!id))+'<div class="wide note" id=ref></div>'+field(2,'area',true,true)+field(3,'text',true)+personFields(r[5])+field(4,prior)+field(6,'date')+field(7,'date')+field(8,tasks,false,true)+'<div id=due class=note></div>'+field(10,'area',true)+field(11,'area',true)+field(12,'date')
show((id?(a?'Anliegen ':'Massnahme ')+id:a?'Neues Anliegen':'Neue Massnahme'),`<form><div class="form pad">${fields}<div class="wide muted">* Pflichtfeld · Keine vertraulichen Gesundheits- oder Personendaten erfassen.</div>${a&&id?'<div class=wide><b>Verknüpfte Massnahmen ('+linked(id).length+')</b>'+linked(id).map(o=>'<div class="row line"><button type=button class="quiet link" data-task="'+esc(o[0])+'">'+esc(o[0]+' · '+o[2])+'</button>'+badge(o[8])+'</div>').join('')+'</div>':''}</div><div class="flex edge end"><div id=error class=notice style="width:100%"></div><button type=button onclick="if(!saving)dlg.close()">Abbrechen</button><button class=primary type=submit value=save>Speichern</button>${a&&openA(r)?'<button type=submit value=add>'+(linked(id).length?'Weitere Massnahme':'Speichern und zuweisen')+'</button>':''}</div></form>`)
let form=$('form')
if(a){
$('#f8').onchange=warning;warning()
document.querySelectorAll('[data-task]').forEach(b=>b.onclick=()=>{if(!dirty||confirm('Ungespeicherte Änderungen verwerfen?'))edit('m',b.dataset.task)})
}else{
bindPerson();function ref(fill){let o=db.a.find(x=>x[0]===$('#f1').value);$('#ref').hidden=!o;$('#ref').textContent=o?.[6]||'';if(fill&&o){$('#f3').value=o[4];if(!$('#f2').value)$('#f2').value=o[6]}}
$('#f1').onchange=()=>ref(true);ref(false)
function due(){let t=deadline({7:$('#f7').value,8:$('#f8').value});$('#due').textContent=t;$('#due').className=t==='Überfällig'?'notice':'note'}
$('#f7').onchange=due;$('#f8').onchange=()=>{due();$('#f12').value=$('#f8').value===done?$('#f12').value||today():''};due()
}
let dirty=false;form.oninput=()=>dirty=true
form.onsubmit=async e=>{
e.preventDefault()
let add=e.submitter?.value==='add',data=new FormData(form),v=r.map((u,i)=>data.get('f'+i)??u),copy=structuredClone(db),err=t=>$('#error').textContent=t
if(!a){
 v[5]=selectedOwner()
 if(!v[5]||v[5].toLowerCase()==='andere')return err('Bitte eine zuständige Person angeben.')
}
if(!v[a?6:2].trim())return err('Bitte eine Beschreibung eingeben.')
if(!a&&v[8]===done&&(!v[10].trim()||!v[11].trim()||!v[12]))return err('Bitte Umsetzung, Wirksamkeitskontrolle und Abschlussdatum ergänzen.')
if(!a&&v[8]!==done&&v[12])return err('Das Abschlussdatum ist nur für abgeschlossene Massnahmen vorgesehen.')
if(a&&!openA(v)&&(add||linked(id).some(o=>o[8]!==done)))return err('Für weitere oder offene Massnahmen muss das Anliegen offen bleiben.')
if(a&&v[10]==='Keine Massnahme'&&linked(id).length)return err('Diesem Anliegen sind bereits Massnahmen zugeordnet.')
if(!a&&v[1]){
let o=copy.a.find(x=>x[0]===v[1])
if(!openA(o)&&v[8]!==done)return err('Öffne zuerst das zugehörige Anliegen wieder.')
if(openA(o)&&(!id||r[1]!==v[1]))o[10]='Zugewiesen'
}
if(id)copy[k][copy[k].findIndex(o=>o[0]===id)]=v;else copy[k].push(v)
if(!a&&v[1])syncOwners(copy,v[1])
await saveData(copy,form,()=>{
 refresh()
 if(add)assign(v[0])
 else toast(a?'Anliegen '+v[0]+' übernommen':(!a&&v[8]===done?'Massnahme '+v[0]+' abgeschlossen – im Archiv abgelegt':'Massnahme '+v[0]+' übernommen'))
})
}
}
// A report remains the source of truth for its history, including after handover.
function inbox(data){
 const ids=new Set(data.m.map(r=>r[1]))
 return data.a.filter(r=>!ids.has(r[0])&&!['Abgeschlossen','Keine Massnahme'].includes(r[10]))
}
function syncOwners(data,id){
 for(const item of data.a){
   if(item[0]!==id)continue
   const related=data.m.filter(x=>x[1]===item[0])
   if(!related.length)continue
   const active=related.filter(x=>x[8]!=='Abgeschlossen')
   const owners=[...new Set((active.length?active:related).map(x=>x[5]).filter(Boolean))]
   if(owners.length)item[11]=owners.join(', ')
   if(!['Abgeschlossen','Keine Massnahme'].includes(item[10]))item[10]='Zugewiesen'
 }
}
function handover(data,id,owner,task,priority,due,day,number){
 const item=data.a.find(r=>r[0]===id)
 if(!item||['Abgeschlossen','Keine Massnahme'].includes(item[10]))throw Error('Dieses Anliegen ist bereits abgeschlossen.')
 if(!owner.trim()||owner.trim().toLowerCase()==='andere')throw Error('Bitte eine zuständige Person angeben.')
 const row=[number,id,task.trim()||item[6],item[4],priority,owner.trim(),day,due,'Offen','','','','']
 data.m.push(row)
 syncOwners(data,id)
 return row
}
function personFields(value=''){
 const preset=names.includes(value)?value:value?'Andere':''
 return `<label class=wide>Zuweisen an *<select id=person required><option value="">Person wählen …</option>${options(names,preset)}</select></label><label id=customLabel class=wide hidden>Name oder zuständige Stelle *<input id=custom maxlength=120 placeholder="Vor- und Nachname oder Abteilung" value="${esc(preset==='Andere'&&value!=='Andere'?value:'')}"></label>`
}
function bindPerson(){
 function change(){
   const other=$('#person').value==='Andere'
   $('#customLabel').hidden=!other;$('#custom').required=other
   if(other)$('#custom').focus()
 }
 $('#person').onchange=change;change()
}
const selectedOwner=()=>$('#person').value==='Andere'?$('#custom').value.trim():$('#person').value
function assign(id){
 const r=db.a.find(x=>x[0]===id)
 const further=linked(id).length>0
 show(further?'Weitere Massnahme zuweisen':'Anliegen zuweisen',`<form><div class="form pad">
 <div class="wide brief"><div class=row><b>${esc(id)} · ${esc(r[4])}</b>${risk(r[8])}</div><div class=summary>${esc(r[6])}</div></div>
 ${personFields()}
 <label class=wide>Auftrag aus der Sitzung<textarea id=job placeholder="Ohne Eintrag wird der Text des Anliegens übernommen."></textarea></label>
 <label>Priorität<select id=prio><option value="">Noch offen</option>${options(prior)}</select></label>
 <label>Termin<input id=target type=date></label>
 <p class="wide muted">${further?'Die weitere Massnahme bleibt mit diesem Anliegen verknüpft.':'Nach der Zuweisung findest du das Anliegen unter «Massnahmen».'} Die Person erhält keine automatische Nachricht.</p>
 </div><div class="flex edge end"><div id=error class="wide notice"></div><button type=button onclick="dlg.close()">Abbrechen</button><button class=primary type=submit>${icon('send')}Zuweisen</button></div></form>`)
 bindPerson()
 const form=$('form')
 form.onsubmit=async e=>{
   e.preventDefault()
   const copy=structuredClone(db)
   let row
   try{row=handover(copy,id,selectedOwner(),$('#job').value,$('#prio').value,$('#target').value,today(),next('m'))}
   catch(error){$('#error').textContent=error.message;return}
   await saveData(copy,form,()=>{
     refresh()
     toast('Anliegen '+id+' an '+row[5]+' zugewiesen')
     const box=$('#msg'),b=document.createElement('button')
     b.className='quiet';b.textContent='Massnahme öffnen →'
     b.onclick=()=>{box.textContent='';go('m');edit('m',row[0])}
     box.appendChild(b)
   })
 }
}
function refresh(){
 const q=$('.search input')?.value||'', selections=[...document.querySelectorAll('.tools select')].map(s=>s.value)
 go(tab,filter)
 $('.search input').value=q
 document.querySelectorAll('.tools select').forEach((s,i)=>{if([...s.options].some(o=>o.value===selections[i]))s.value=selections[i]})
 list()
}
let saving=false
async function saveData(copy,form,success){
 if(saving)return
 db=copy;dirty=true;dlg.close();success();updateStatus()
}

async function excel(button){
 const error=$('#excelError')
 error.hidden=true
 button.disabled=true
 try{
   prepareExport()
   const output=workbook(db,today())
   const link=document.createElement('a')
   link.href=URL.createObjectURL(output)
   link.download='ASGS_Sicherheitsanliegen_'+today()+'.xlsx'
   document.body.append(link);link.click();link.remove()
   setTimeout(()=>URL.revokeObjectURL(link.href),30000)
   if(button.isConnected)dlg.close()
   dirty=false;updateStatus();toast('Excel-Download gestartet. Bitte die Datei im Downloadordner prüfen.')
 }catch(e){error.textContent=e.message||'Download fehlgeschlagen. Bitte nochmals versuchen.';error.hidden=false}
 finally{button.disabled=false}
}
function backup(){show('Daten exportieren','<div class="pad form"><p class=wide>Die neue Excel-Datei enthält alle Anliegen und Massnahmen, auch ausgefilterte und archivierte Einträge. Die ursprüngliche Datei bleibt unverändert.</p><button class="wide primary" onclick="excel(this)">Excel-Datei herunterladen (.xlsx)</button><p class="wide muted">Originalvorlage mit Sicherheitsanliegen, Massnahmen, Gefährdungsmatrix und Anleitung.</p><div class="wide notice" hidden id="excelError"></div><button onclick="download(\'a\')">Anliegen · CSV</button><button onclick="download(\'m\')">Massnahmen · CSV</button><button class=wide onclick="download()">Alle Daten · JSON</button></div>')}
function download(k){
let content=k?'\ufeff'+[labels[k],...db[k]].map((r,i)=>r.map((v,j)=>{if(i&&k==='m'&&j===9)v=deadline(r);if(/^[=+@-]/.test(v))v="'"+v;return '"'+v.replaceAll('"','""')+'"'}).join(';')).join('\r\n'):JSON.stringify(db,null,2)
let b=document.createElement('a');b.href=URL.createObjectURL(new Blob([content],{type:k?'text/csv;charset=utf-8':'application/json'}));b.download=(k==='a'?'Sicherheitsanliegen':tabs[k]||'ASGS')+'_'+today()+(k?'.csv':'.json');b.click();setTimeout(()=>URL.revokeObjectURL(b.href),3000)
}
// Preserve the original workbook parts. Only the register rows and calculated values change.
const template={}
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
    const bytes=path.endsWith('.bin')?Uint8Array.from(atob(content),c=>c.charCodeAt(0)):utf8.encode(content)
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
function workbook({a,m},day){
 const parts={...template}
 const due=r=>!r?'':r[8]==='Abgeschlossen'?'Erledigt':!r[7]?'Termin fehlt':r[7]<day?'Überfällig':'Im Termin'
 for(const num of [1,2]){
   const task=num===2,rows=task?m:a,dates=task?[6,7,12]:[1]
   const end=Math.max(205,rows.length+5)
   const key='xl/worksheets/sheet'+num+'.xml',table='xl/tables/table'+num+'.xml'
   let sheet=parts[key]
   if(end>205){
     const last=sheet.match(/<row r="205"[^>]*>.*?<\/row>/s)[0]
     const more=[]
     for(let i=206;i<=end;i++)more.push(last.replace(/ r="([A-M]?)205"/g,(_,col)=>' r="'+col+i+'"'))
     sheet=sheet.replace('</sheetData>',()=>more.join('')+'</sheetData>')
     const extend=s=>s.replace(/:([A-M])205\b/g,(_,c)=>':'+c+end)
     sheet=extend(sheet).replace('t="shared" ref="J198:J'+end+'"','t="shared" ref="J198:J205"');parts[table]=extend(parts[table])
     if(task)parts['xl/calcChain.xml']=parts['xl/calcChain.xml'].replace('</calcChain>',more.map((_,i)=>'<c r="J'+(206+i)+'" i="2"/>').join('')+'</calcChain>')
   }
   const flagged=rows.filter(r=>task?due(r)==='Überfällig':r[8]==='Sehr hoch').length
   parts[key]=sheet.replace(/<c r="([A-M])(\d+)"[^>]*?(?:\/>|>.*?<\/c>)/gs,(cell,col,n)=>{
     n=Number(n)
     if(n===3&&['B',task?'E':'F'].includes(col))return cell.replace(/<v>\d+<\/v>/,'<v>'+(col==='B'?rows.length:flagged)+'</v>')
     if(n<6)return cell
     const r=rows[n-6],j=col.charCodeAt(0)-65
     if(task&&j===9){
       if(n>205)return '<c r="J'+n+'" s="2" t="str"><f ca="1">IF(C'+n+'="","",IF(I'+n+'="Abgeschlossen","Erledigt",IF(H'+n+'="","Termin fehlt",IF(H'+n+'&lt;TODAY(),"Überfällig","Im Termin"))))</f><v>'+due(r)+'</v></c>'
       return cell.replace(/<v(?:\/>|>.*?<\/v>)/,'<v>'+due(r)+'</v>')
     }
     const value=r?.[j]
     if(!value)return cell
     const start=cell.slice(0,-2)
     if(dates.includes(j))return start+'><v>'+(Date.parse(value+'T00:00:00Z')/86400000+25569)+'</v></c>'
     return start+' t="inlineStr"><is><t xml:space="preserve">'+excelText(value)+'</t></is></c>'
   })
 }
 return zip(parts)
}

async function readBook(file){
 const fail=msg=>{throw new Error(msg)}
 if(!/\.xlsx$/i.test(file.name)||file.size>25*1024*1024)fail('Bitte eine ASGS-Datei im Format .xlsx bis 25 MB wählen.')
 const buffer=await file.arrayBuffer(), view=new DataView(buffer),u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true)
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
  if(!entries.has(path))fail('Die Excel-Datei entspricht nicht der ASGS-Vorlage.')
  const {start,length,method,size,crc}=entries.get(path)
  if(size>remaining||![0,8].includes(method))fail('Die Arbeitsmappe ist zu gross oder hat ein unbekanntes Format.')
  const from=start+30+u16(start+26)+u16(start+28)
  let bytes=new Uint8Array(buffer,from,length)
  if(method===8){
   const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
   bytes=new Uint8Array(size)
   let n=0
   for(;;){
    const {done,value}=await reader.read();if(done)break
    if(n+value.length>size){await reader.cancel();fail('Beschädigte Datei.')}
    bytes.set(value,n);n+=value.length
   }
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
 function dateValue(v,pos){
  if(!v)return ''
  if(/^\d+(\.\d+)?$/.test(v)&&Number(v)<2958466)return new Date((Math.floor(+v)-(mac?24107:25569))*86400000).toISOString().slice(0,10)
  const m=v.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/)
  const iso=m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):v.split('T')[0]
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||!Number.isFinite(Date.parse(iso))||new Date(iso).toISOString().slice(0,10)!==iso)fail('Ungültiges Datum in '+pos+'.')
  return iso
 }
 const data={a:[],m:[]},arch=[],people=new Set(),warnings=[]
 let urgent='',sharing=''
 for(const k of ['a','m']){
  const task=k==='m',name=task?'Massnahmen':'Sicherheitsanliegen'
  if(!sheets.has(name.toLowerCase()))fail('Das Blatt «'+name+'» fehlt. Bitte die ASGS-Vorlage wählen.')
  const doc=await xml(sheets.get(name.toLowerCase()))
  for(const rule of all(doc,'dataValidation')){
   if(!(task?/\bF6\b/:/\b[DL]6\b/).test(attr(rule,'sqref').replaceAll('$','')))continue
   const formula=all(rule,'formula1')[0]?.textContent||''
   if(/^".*"$/.test(formula))for(const item of formula.slice(1,-1).split(/[,;]/))if(item.trim())people.add(item.trim())
  }
  const ids=new Set(),pending=[]
  let header=false
  for(const row of all(doc,'row')){
   const n=Number(attr(row,'r'));if(n<5)continue
   const result=Array(labels[k].length).fill('')
   for(const c of all(row,'c')){
    const ref=attr(c,'r'),j=ref.charCodeAt(0)-65
    if(!/^[A-M]\d+$/.test(ref)||j>=result.length||task&&j===9&&n!==5)continue
    let v=value(c)
    if(n>5){
     if((task?[6,7,12]:[1]).includes(j))v=dateValue(v.trim(),name+' '+ref)
     if(j===0||task&&j===1){
      v=v.trim()
      if(['','n'].includes(attr(c,'t'))&&/^\d{4}\.\d+$/.test(v)&&Math.abs(Number(v)*1000-Math.round(Number(v)*1000))<0.00001)v=Number(v).toFixed(3)
     }
    }
    result[j]=v
   }
   if(n===5){
    header=result.every((v,i)=>v.trim().toLowerCase()===labels[k][i].toLowerCase()||!task&&i===8&&/^Risikostufe/i.test(v))
    if(!header)fail('Spalten im Blatt «'+name+'» weichen von der ASGS-Vorlage ab. Bitte Zeile 5 prüfen.')
    continue
   }
   if(!result.some(v=>v.trim()))continue
   if(!task&&result.every((v,i)=>i===8||!v.trim())){warnings.push('Zeile '+n+' enthält nur eine Risikostufe und wurde ausgelassen.');continue}
   if(!result[task?2:6].trim())fail(name+' · Zeile '+n+' hat keine Beschreibung. Bitte ergänzen.')
   if(result[0]&&ids.has(result[0]))fail(name+' · doppelte ID '+result[0]+' in Zeile '+n+'.')
   if(result[0])ids.add(result[0]);else pending.push(result)
   data[k].push(result)
  }
  if(!header)fail('Im Blatt «'+name+'» fehlen die Spaltentitel in Zeile 5.')
  for(const r of pending){
   const year=(r[task?6:1]||today()).slice(0,4)
   let i=1
   do{r[0]=year+'.'+String(i++).padStart(3,'0')}while(ids.has(r[0]))
   ids.add(r[0])
  }
  if(pending.length)warnings.push(name+' · '+pending.length+' fehlende ID automatisch ergänzt.')
 }
 /* Blatt «Archiv» (archivierte Meldungen) mitlesen – wird nur angezeigt, nie in diese Spalten zurückgeschrieben */
 if(sheets.has('archiv')){
  const keys=['id','datum','bereich','kategorie','anliegen','risiko','status','massnahme','zustaendig','abschluss','umsetzung','wirksamkeit'],seen=new Set()
  let head=false
  try{
   const doc=await xml(sheets.get('archiv'))
   for(const row of all(doc,'row')){
    const n=Number(attr(row,'r'));if(n<4)continue
    const result=Array(12).fill('')
    for(const c of all(row,'c')){
     const ref=attr(c,'r'),j=ref.charCodeAt(0)-65
     if(j<0||j>=12||!/^[A-L]\d+$/.test(ref))continue
     let v=''
     try{v=String(value(c)||'')}catch(e){v=''}
     v=v.trim()
     if(n>4&&v&&(j===1||j===9)){try{v=dateValue(v,'Archiv '+ref)}catch(e){ }}
     if(n>4&&j===0&&['','n'].includes(attr(c,'t'))&&/^\d{4}\.\d+$/.test(v)&&Math.abs(Number(v)*1000-Math.round(Number(v)*1000))<0.00001)v=Number(v).toFixed(3)
     result[j]=v
    }
    if(n===4){head=/meldung|^id$/i.test(result[0]||'');continue}
    if(!head||!/^\d{4}\.\d+$/.test(result[0]||'')||seen.has(result[0]))continue
    seen.add(result[0])
    const o={};keys.forEach((k,i)=>o[k]=result[i]);arch.push(o)
   }
  }catch(e){warnings.push('Das Blatt «Archiv» konnte nicht gelesen werden.')}
  if(arch.length)warnings.push('Blatt «Archiv»: '+arch.length+(arch.length===1?' archivierte Meldung':' archivierte Meldungen')+' mitgelesen.')
 }
 if(sheets.has('anleitung')){
  const doc=await xml(sheets.get('anleitung'))
  const cell=all(doc,'c').find(c=>attr(c,'r')==='B6')
  if(cell)urgent=value(cell)
  const shared=all(doc,'c').find(c=>attr(c,'r')==='B10')
  if(shared)sharing=value(shared)
 }
 if(!people.size)for(const r of data.a)if(r[3])people.add(r[3])
 people.delete('Andere')
 const missing=data.m.filter(r=>r[1]&&!data.a.some(a=>a[0]===r[1]))
 if(missing.length)warnings.push('Massnahmen ohne passende Anliegen-ID prüfen: '+missing.map(r=>r[0]).join(', '))
 return {data,people:[...people,'Andere'],warnings,urgent,sharing,arch}
}
let dirty=false,sourceName='',busy=false,urgentText='',sharingText='',notes=[]
const baseline=template['xl/sharedStrings.xml']
const sheetBase=[template['xl/worksheets/sheet1.xml'],template['xl/worksheets/sheet2.xml']]
function updateStatus(){
 $('#source').textContent=sourceName||'Keine Datei'
 $('#change').textContent=dirty?'Änderungen noch nicht gespeichert':fileLoaded?(fileHandle?'Mit Excel-Datei verbunden':'Datei geladen'):''
 $('#change').className=dirty?'tag amber':'tag green'
}
function start(){
 db={a:[],m:[]};names.splice(0,names.length,'Andere');dirty=false;sourceName='';fileLoaded=false;urgentText='';sharingText='';notes=[];dlg.replaceChildren();$('#source').textContent='';$('#notes').textContent=''
 template['xl/sharedStrings.xml']=baseline
 sheetBase.forEach((s,i)=>template['xl/worksheets/sheet'+(i+1)+'.xml']=s)
 $('.export').hidden=true;$('nav').innerHTML='';$('#session').hidden=true;$('#msg').textContent=''
 $('#app').innerHTML=`<section class=landing><div class=eyebrow>ARBEITSSICHERHEIT &amp; GESUNDHEITSSCHUTZ</div>
 <h1>Sicherheitsanliegen bearbeiten</h1>
 <p>Öffne deine Excel-Datei «Ereignisse+Meldungen» aus dem Tool-Ordner. Danach lädt die App sie bei jedem Start automatisch.</p>
 <div class=drop id=zone>
 <svg class=art viewBox="0 0 270 125" fill="none" aria-hidden="true"><ellipse cx="137" cy="111" rx="110" ry="7" fill="#dceee9"/><g transform="rotate(-8 74 62)"><rect x="35" y="14" width="79" height="93" rx="8" fill="#fff" stroke="#85b7ac" stroke-width="2"/><path d="M36 38H113" stroke="#1e987e" stroke-width="12"/><path d="M48 54h52M48 67h52M48 80h52M48 93h52M65 53v40M83 53v40" stroke="#b0d9d0" stroke-width="2"/><rect x="15" y="42" width="39" height="39" rx="7" fill="#09755c"/><path d="m27 52 15 19m0-19L27 71" stroke="white" stroke-width="4"/></g>
 <path d="M123 61h27" stroke="#238376" stroke-width="2.5" stroke-dasharray="4 4"/><path d="m146 55 7 6-7 6" stroke="#238376" stroke-width="2.5"/>
 <g transform="rotate(6 205 64)"><rect x="167" y="16" width="78" height="93" rx="9" fill="#11655e"/><rect x="173" y="23" width="66" height="79" rx="5" fill="white"/><rect x="187" y="10" width="37" height="19" rx="5" fill="#93d6ba"/><path d="m182 45 4 4 7-9m-11 23 4 4 7-9" stroke="#16876f" stroke-width="3"/><path d="M201 46h27M201 64h27M201 82h20" stroke="#afd1cc" stroke-width="4" stroke-linecap="round"/><rect x="182" y="77" width="10" height="10" rx="2" stroke="#afd1cc" stroke-width="2"/></g></svg>
 <h2>Excel-Datei hier ablegen</h2><p>ASGS-Vorlage im Format .xlsx</p>
 <button class=primary onclick="pick()">${icon('a')} Excel-Datei auswählen</button>
 <div id=feedback role=alert></div></div>
 <p class=privacy><b>Beim ersten Start einmal wählen – ab dann automatisch.</b> Exporte werden standardmässig im Ordner der Excel-Datei gespeichert. Das Tool enthält keine eigenen Daten; alles steht in der Excel-Datei.</p>
 <div class=privacy>Die Datei wird ausschliesslich lokal in diesem Browser verarbeitet. Es werden keine Daten übertragen. Version __APP_VERSION__</div></section>`
 const zone=$('#zone')
 zone.ondragover=e=>{e.preventDefault();zone.classList.add('over')}
 zone.ondragleave=()=>zone.classList.remove('over')
 zone.ondrop=e=>{e.preventDefault();zone.classList.remove('over');if(e.dataTransfer.files.length===1)loadFile(e.dataTransfer.files[0]);else $('#feedback').textContent='Bitte eine einzelne Arbeitsmappe wählen.'}
}
function begin(result={data:{a:[],m:[]},people:['Andere'],warnings:[],urgent:''},name='Neue Arbeitsmappe'){
 db=result.data;sourceName=name;dirty=false;fileLoaded=true;notes=result.warnings;urgentText=result.urgent;sharingText=result.sharing||'';dlg.replaceChildren()
 names.splice(0,names.length,...result.people)
 $('.export').hidden=false;$('#session').hidden=false
 $('#notes').textContent=notes.join(' ');$('#notes').hidden=!notes.length
 go('a');updateStatus()
}
async function pick(){
 if(busy)return
 if(!window.showOpenFilePicker){$('#file').click();return}
 const feedback=$('#feedback')
 try{const f=await openExcelFromPicker();if(f)await loadFile(f)}
 catch(e){if(e&&e.name==='AbortError')return;const m=e&&e.message?e.message:'Der Datei-Dialog ist hier nicht verfügbar.';if(feedback)feedback.textContent='Datei nicht geöffnet: '+m+' Du kannst die Datei auch ins Feld ziehen.'}
}
function discard(){return !dirty||confirm('Nicht exportierte Änderungen gehen verloren. Trotzdem fortfahren?')}
async function loadFile(file){
 if(!file||busy||!discard())return
 busy=true;document.body.inert=true
 const feedback=$('#feedback')
 if(feedback)feedback.textContent='Arbeitsmappe wird gelesen …'
 try{
  const result=await readBook(file)
  begin(result,file.name)
  lsSet(FILE_NAME_KEY,file.name)
  shareLoadedFile(await file.arrayBuffer(),file.name)
  toast(db.a.length+' Anliegen und '+db.m.length+' Massnahmen eingelesen')
 }catch(e){
  const message=e.message||'Bitte die ASGS-Vorlage im Format .xlsx wählen.'
  if(feedback)feedback.textContent=message
  else alert(message)
 }finally{busy=false;document.body.inert=false}
}
function prepareExport(){
 const list=names.join(',')
 if(list.length>255)throw Error('Die Namensliste ist für die Excel-Auswahl zu lang.')
 sheetBase.forEach((s,i)=>template['xl/worksheets/sheet'+(i+1)+'.xml']=s.replace('PERSON_LIST',()=>excelText(list)))
 template['xl/sharedStrings.xml']=baseline.replace(/Bei Rot unverzüglich[^<]+|Datei zentral ablegen[^<]+/g,match=>excelText((match.startsWith('Bei Rot')?urgentText:sharingText)||match))
}
$('#file').onchange=e=>{const f=e.target.files[0];e.target.value='';loadFile(f)}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
window.addEventListener('pageshow',e=>{if(e.persisted){dlg.close();start()}})
window.addEventListener('drop',e=>e.preventDefault());window.addEventListener('dragover',e=>e.preventDefault())
start()
setTimeout(()=>{autoStartExcel()},0)
