const $=s=>document.querySelector(s),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const icons={a:'M6 4h12a2 2 0 0 1 2 2v14H4V4h2 M9 2h6v4H9z M8 11h8M8 15h6',d:'M12 3v12m-5-5 5 5 5-5M5 21h14',x:'M6 6l12 12M6 18 18 6',plus:'M5 12h14M12 5v14',s:'M11 4a7 7 0 1 0 0 14 7 7 0 1 0 0-14M20 20l-4-4',f:'M3 5h18l-7 8v6l-4 2v-8z',l:'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4',u:'M12 16V4m-5 5 5-5 5 5M4 20h16',fo:'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',chk:'M20 6 9 17l-5-5',e:'M12 8v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18',g:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',b:'M4 6h16M4 12h16M4 18h10',t:'M4 19V5M4 19h16M8 16v-5M12 16V8M16 16v-3',hk:'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z',v:'m9 18 6-6-6-6',send:'M15 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M15 9h7m-3-3 3 3-3 3',w:'M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
const DEFAULT_STATE=()=>structuredClone(window.BU_DEFAULTS)
const tabs={u:'Übersicht',e:'Ereignisprotokoll',o:'Offene Fälle',l:'Verweislisten'}
const DONE='Abgeschlossen'
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'})
const fmt=iso=>iso?String(iso).split('-').reverse().join('.'):'–'
let tab='u',filter='',timer,saving=false,busy=false,dirty=false,fileLoaded=false,sourceName='',expVersion=0,notes=[]
const dlg=$('#dlg')
const statusRank=s=>(db.v.status.findIndex(x=>x[0]===s)+1)||99
const isOpen=e=>e.status!==DONE
const label=(key,v)=>{const x=(db.v[key]||[]).find(l=>l[0]===v);return x&&x[1]?x[1]:''}
const statusBadge=s=>s?'<span class="badge '+({'Abgeschlossen':'badge-mint','in Bearbeitung':'badge-blue','pendent':'badge-amber'})[s]+'">'+esc(s)+'</span>':'<span class="muted">–</span>'
const artBadge=a=>a?'<span class="badge '+({'BU':'badge-red','BE':'badge-lavender','BU(-)':'badge-neutral'})[a]+'">'+esc(a)+'</span>':'<span class="muted">–</span>'
function toast(t,title='Hinweis'){const m=$('#msg');m.innerHTML='<strong>'+esc(title)+'</strong><span>'+esc(t)+'</span>';m.classList.add('show');clearTimeout(timer);timer=setTimeout(hideToast,6000)}
function hideToast(){$('#msg').classList.remove('show')}
function countWord(n,word,sing){return n+' '+(n===1&&sing?sing:word)}
function openSidebar(){document.body.classList.add('sidebar-open')}
function closeSidebar(){document.body.classList.remove('sidebar-open')}
function moduleHint(){toast('Weitere Module laufen vorerst als eigenständige Anwendungen und werden zu einem späteren Zeitpunkt angebunden.','Weitere Module')}
function nextId(){const n=Math.max(0,...db.e.map(e=>Number(String(e.id).replace(/\D/g,''))||0));return 'ID_'+String(n+1).padStart(4,'0')}
function updateStatus(){$('#source').textContent=sourceName||'Keine Datei geöffnet';$('#source').title=sourceName;$('#fileavatar').textContent=sourceName?(sourceName.split('.').pop().slice(0,2).toUpperCase()||'XL'):'–';$('#change').textContent=dirty?'Änderungen nicht gespeichert':fileLoaded?(fileHandle?'Mit Excel-Datei verbunden':'Datei geladen'):'';$('#change').className=dirty?'pending':'';if(typeof zbUpdateDirty==='function')zbUpdateDirty()}
function zbCount(){return db.e.length+' Ereignisse'}

const EKEYS_SORT=[e=>e.id,e=>e.datum||'',e=>e.art||'',e=>(e.person||'').toLowerCase(),e=>e.objekt||'',e=>e.dienst||'',e=>isOpen(e)?statusRank(e.status):0,e=>e.adatum||'',e=>zbName(e.bearbeiter)]
function go(k,f=''){
closeSidebar()
if(typeof zbSetNav==='function')zbSetNav(k)
if(k==='s'){tab=k;filter='';renderNav();$('#crumb').textContent='Einstellungen';$('.export').innerHTML=icon('d')+'Export';$('#app').innerHTML='<div class="section-title"><div><div class="eyebrow">System</div><h1>Einstellungen</h1><p>Excel-Datei, Programm-Update und Hinweise – für beide Module gleich.</p></div></div><div id="zbSetPage"></div>';if(typeof zbRenderSettings==='function')zbRenderSettings();return}
tab=k;filter=f
const a=k!=='l'
const meta2={u:['Ereignisprotokoll','Übersicht','Berufsunfälle und Beinaheereignisse im Überblick – auf Basis deiner Excel-Vorlage.'],e:['Ereignisprotokoll','Alle Ereignisse','Erfasste Berufsunfälle, Beinaheereignisse und deren Bearbeitung durch die SiBe.'],o:['Ereignisprotokoll','Offene Fälle','Ereignisse, die noch bearbeitet oder abgeschlossen werden müssen.'],l:['Grundlagen','Verweislisten','Auswahllisten für Erfasser, Objekte, Dienstbereiche und Status. Sie werden mit dem Export in die Excel-Datei übernommen.']}[k]
renderNav()
$('#crumb').textContent=meta2[1]
$('.export').innerHTML=icon('d')+'Export'
$('#app').innerHTML=`<div class="section-title"><div><div class="eyebrow">${meta2[0]}</div><h1>${meta2[1]}</h1><p>${meta2[2]}</p></div>${k==='l'?'':'<div class="section-actions"><button class="primary" onclick="edit()">'+icon('plus')+'Neues Ereignis</button></div>'}</div>`
if(k==='u'){$('#app').innerHTML+=overview();return}
if(k==='l'){$('#app').innerHTML+=lists();return}
const cards=[['Gesamt',db.e.length,'teal','e',''],['Offen',db.e.filter(isOpen).length,'amber','o',''],['Berufsunfälle',db.e.filter(e=>e.art&&e.art.startsWith('BU')).length,'red','e','bu'],['Beinaheereignisse',db.e.filter(e=>e.art==='BE').length,'lavender','e','be']]
$('#app').innerHTML+=`<section class="stat-grid">${cards.map(([l,n,tone,t,h])=>`<button class="stat-card ${filter===h&&filter!==''?'sel':''}" onclick="go('${t}','${filter===h?filter:''}')"><span class="stat-icon ${tone}">${icon(tone==='amber'?'e':tone==='red'?'w':tone==='lavender'?'hk':'b')}</span><span class="stat-copy"><span>${l}</span><strong>${n}</strong></span><span class="stat-arrow">${icon('v')}</span></button>`).join('')}</section><section class="panel"><div class="filter-bar"><div class="search-box">${icon('s')}<input type="search" aria-label="Suchen" placeholder="Ereignisse durchsuchen …" oninput="window.list()"></div>${[['Alle Arten',db.v.art.map(x=>x[0])],['Alle Status',db.v.status.map(x=>x[0])],['Alle Kuratorien',db.v.kuratorium.map(x=>x[0])],['Alle Dienstbereiche',db.v.dienst.map(x=>x[0])]].map(([l,v])=>`<select aria-label="${l}" onchange="window.list()"><option value="">${l}</option>${v.map(x=>'<option'+(filter==='_'&&false?'':'')+'>'+esc(x)+'</option>').join('')}</select>`).join('')}<button class="text-button" onclick="go('${k}')">${icon('f')}Zurücksetzen</button></div><div class="table-wrap"><table><thead><tr>${sortHead(['ID','Ereignisdatum','Art','Betroffene Person','Objekt','Dienst','Status','Abschluss','Bearbeitung'])}</tr></thead><tbody></tbody></table></div><div class="pagination foot"></div></section>`
list()
}
function renderNav(){
const c={o:db.e.filter(isOpen).length}
$('#main-nav').innerHTML=Object.keys(tabs).map(t=>`<button class="nav-item ${t===tab?'active':''}" data-tab="${t}" onclick="go('${t}')"><span class="nav-icon">${icon({u:'g',e:'b',o:'e',l:'f'}[t])}</span><span>${tabs[t]}</span>${c[t]?'<span class="badge badge-neutral">'+c[t]+'</span>':''}</button>`).join('')
}
function visible(){return tab==='o'?db.e.filter(isOpen):db.e}
function list(){
const q=$('.search-box input').value.toLowerCase().trim(),fs=[...document.querySelectorAll('.filter-bar select')].map(s=>s.value)
const rows=visible().filter(e=>(!filter||(filter==='bu'?e.art&&e.art.startsWith('BU'):filter==='be'?e.art==='BE':true))&&(!q||EKEYS.map(k=>e[k]).join(' ').toLowerCase().includes(q))&&fs.every((f,i)=>!f||[e.art,e.status,e.kuratorium,e.dienst][i]===f)).sort((x,y)=>sortRowsCompare(x,y,EKEYS_SORT))
$('tbody').innerHTML=rows.map(e=>`<tr tabindex="0" data-id="${esc(e.id)}" onclick="edit(this.dataset.id)" onkeydown="if(event.key==='Enter'&&event.target===this)this.click()"><td><span class="person-number">${esc(e.id)}</span></td><td>${esc(fmt(e.datum))}</td><td>${artBadge(e.art)}</td><td class="subject" title="${esc(e.person)}"><strong>${esc(e.person||'–')}</strong><small class="snippet">${esc((e.beschrieb||'').split('\n')[0])}</small></td><td>${e.objekt?'<span title="'+esc(label('objekt',e.objekt))+'">'+esc(e.objekt)+'</span>':'<span class="muted">–</span>'}</td><td>${e.dienst?esc(e.dienst):'<span class="muted">–</span>'}</td><td>${statusBadge(e.status)}</td><td>${esc(fmt(e.adatum))}</td><td>${e.bearbeiter?person(e.bearbeiter):'<span class="muted">–</span>'}</td></tr>`).join('')||`<tr class="empty-row"><td colspan="9"><div class="empty-state"><div class="empty-state-icon">${icon('s')}</div><strong>Keine passenden Ereignisse</strong><span>Suche oder Filter anpassen oder ein neues Ereignis erfassen.</span></div></td></tr>`
$('.foot').innerHTML='<span>'+rows.length+' von '+visible().length+' Einträgen</span><button class="text-button" onclick="go(tab)">Filter zurücksetzen</button>'
sortMark()
}
function person(p){return zbPersonHtml(p)}
/* Personen-Auswahl: gemeinsame SiBe-Liste (Kürzel aus dem Blatt «Verweislisten») + übrige Listen-Einträge */
function personSel(key,v){
 const l=db.v[key]||[],opts=ZB_PEOPLE.map(p=>[p[0],zbLabel(p[0])])
 for(const x of l)if(!zbPerson(x[0]))opts.push([x[0],x[1]?x[0]+' – '+x[1]:x[0]])
 if(v&&!opts.some(o=>o[0]===v))opts.push([v,zbLabel(v)])
 return '<select name="'+key+'"><option value="">– bitte wählen –</option>'+opts.map(([k,n])=>'<option value="'+esc(k)+'"'+(k===v?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'}
const listName=(key,x)=>(key==='ersteller'||key==='bearbeiter')&&zbPerson(x[0])?zbLabel(x[0]):x[1]
function avatarColor(seed){const palette=['#005c59','#547c6a','#866d9d','#cf9861','#4c87a5','#81908a','#497a65'];let hash=0;for(const c of String(seed||'0'))hash=(hash*31+c.charCodeAt(0))>>>0;return palette[hash%palette.length]}

// ---------- Übersicht ----------
function bars(items,color){if(!items.length)return '<p class="muted chart-empty">Noch keine Einträge.</p>';const max=Math.max(...items.map(i=>i[1]));return '<div class="bars">'+items.map(([l,n])=>'<div class="hbar"><span class="hbar-label" title="'+esc(l)+'">'+esc(l)+'</span><span class="hbar-track"><i style="width:'+Math.max(4,n/max*100)+'%;background:'+color+'"></i></span><b>'+n+'</b></div>').join('')+'</div>'}
function overview(){
const years={};for(const e of db.e){const y=(e.datum||'').slice(0,4)||'ohne Datum';years[y]=(years[y]||0)+1}
const yr=Object.entries(years).sort((a,b)=>a[0].localeCompare(b[0]))
const cnt=(key)=>{const m={};for(const e of db.e){const v=e[key]||'–';m[v]=(m[v]||0)+1}return Object.entries(m).sort((a,b)=>b[1]-a[1])}
const dienste=cnt('dienst').slice(0,6),kur=cnt('kuratorium')
const offen=db.e.filter(isOpen).sort((a,b)=>(a.datum||'').localeCompare(b.datum||''))
return `<div class="report-grid"><section class="panel chart-panel"><div class="panel-heading"><div><h2>Ereignisse pro Jahr</h2><p>Alle erfassten Berufsunfälle und Beinaheereignisse</p></div></div>${bars(yr,'#0d7568')}</section><section class="panel chart-panel"><div class="panel-heading"><div><h2>Häufigste Dienstbereiche</h2><p>Top 6 nach Anzahl Ereignisse</p></div></div>${bars(dienste,'#cf9861')}</section></div><div class="report-grid"><section class="panel chart-panel"><div class="panel-heading"><div><h2>Nach Kuratorium</h2><p>Ereignisse pro Kuratorium</p></div></div>${bars(kur,'#866d9d')}</section><section class="panel chart-panel"><div class="panel-heading"><div><h2>Älteste offene Fälle</h2><p>Nicht abgeschlossene Ereignisse</p></div><button class="text-button" onclick="go('o')">Alle offenen Fälle</button></div>${offen.length?'<div class="open-list">'+offen.slice(0,6).map(e=>`<button class="open-row" onclick="edit('${esc(e.id)}')"><span class="person-number">${esc(e.id)}</span><span class="open-copy"><strong>${esc(e.person||'–')}</strong><small>${esc(fmt(e.datum))}${e.objekt?' · '+esc(e.objekt):''}${e.dienst?' · '+esc(e.dienst):''}</small></span>${statusBadge(e.status)}</button>`).join('')+'</div>':'<p class="muted chart-empty">Keine offenen Fälle.</p>'}</section></div>`
}

// ---------- Verweislisten ----------
const LIST_DEFS=[['ersteller','Ersteller','Kürzel, z. B. RLE'],['bearbeiter','Bearbeiter','Kürzel der SiBe'],['art','Art','Kürzel und Bedeutung'],['kuratorium','Kuratorium','Kürzel und Name'],['objekt','Objekt','Kürzel und Bezeichnung'],['dienst','Dienst','Dienstbereich'],['status','Status','Bearbeitungsstatus']]
function lists(){
const card=(key,title,ph)=>`<section class="panel list-card"><div class="panel-heading"><div><h2>${title}</h2><p>${db.v[key].length} Einträge · Spalte «Verweislisten»</p></div></div><div class="list-rows">${db.v[key].map((x,i)=>`<div class="list-row"><span class="person-number">${esc(x[0])}</span>${listName(key,x)?'<span class="list-name">'+esc(listName(key,x))+'</span>':'<span></span>'}<button class="icon-button" title="Eintrag entfernen" aria-label="Entfernen" onclick="delV('${key}',${i})">${icon('x')}</button></div>`).join('')||'<p class="muted">Keine Einträge.</p>'}</div><form class="list-add" onsubmit="addV(event,'${key}')"><input name="k" required placeholder="${ph}" aria-label="${title}"><input name="n" placeholder="Bezeichnung (optional)" aria-label="Bezeichnung"><button class="row-action" type="submit">${icon('plus')}Hinzufügen</button></form></section>`
return `<div class="notice-soft">${icon('e')}Änderungen an den Listen gelten beim Export auch in den Dropdown-Auswahllisten der Excel-Datei.</div><div class="list-grid">${LIST_DEFS.map(([k,t,p])=>card(k,t,p)).join('')}</div><section class="panel"><div class="report-table-head panel-heading"><div><h2>Objekte aus der Vorlage</h2><p>${db.obj.length} Einträge · Blatt «Objekte» (wird unverändert exportiert)</p></div></div><div class="table-wrap table-scroll"><table class="report-table"><thead><tr><th>Laufnummer</th><th>Name</th><th>ID</th><th>Gesamtplanung</th><th>Status</th></tr></thead><tbody>${db.obj.map(o=>`<tr><td>${esc(o.nr)}</td><td><strong>${esc(o.name)}</strong></td><td>${esc(o.id)}</td><td>${esc(o.bez)}</td><td>${esc(o.aktiv)}</td></tr>`).join('')}</tbody></table></div></section>`
}
function addV(ev,key){ev.preventDefault();const f=ev.target,k=f.k.value.trim(),n=f.n.value.trim();if(!k)return;if(db.v[key].some(x=>x[0].toLowerCase()===k.toLowerCase())){toast('«'+k+'» ist bereits vorhanden.','Eintrag vorhanden');return}db.v[key].push([k,n]);dirty=true;updateStatus();go('l');toast('«'+k+'» zu '+LIST_DEFS.find(d=>d[0]===key)[1]+' hinzugefügt.')}
function delV(key,i){const [k]=db.v[key][i];const used=db.e.filter(e=>Object.values(e).includes(k)).length;if(!confirm('Eintrag «'+k+'» entfernen?'+(used?'\n'+used+' Ereignisse verwenden diesen Wert – dort bleibt er erhalten.':'')))return;db.v[key].splice(i,1);dirty=true;updateStatus();go('l')}

// ---------- Formular ----------
function show(title,body,sub=''){
dlg.innerHTML='<div class="edge"><div><h2>'+esc(title)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div><button aria-label="Schliessen" class="icon-button" onclick="if(!saving)dlg.close()">'+icon('x')+'</button></div>'+body
if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
const sel=(key,v,req=false)=>(key==='ersteller'||key==='bearbeiter')?personSel(key,v):(selBase(key,v,req))
const selBase=(key,v,req=false)=>{const l=db.v[key]||[],all=l.some(x=>x[0]===v)||!v?l:[...l,[v,'']];return '<select name="'+key+'"'+(req?' required':'')+'><option value="">– bitte wählen –</option>'+all.map(x=>'<option value="'+esc(x[0])+'"'+(x[0]===v?' selected':'')+'>'+esc(x[1]?x[0]+' – '+x[1]:x[0])+'</option>').join('')+'</select>'}
function edit(id=''){
const isNew=!id
const e=id?db.e.find(x=>x.id===id):null
if(id&&!e){toast('Ereignis '+id+' nicht gefunden.');return}
const r=e||{id:nextId(),datum:today(),status:'pendent'}
const f=(key,label,control,cls='')=>{if(!/\bname=/.test(control))control=control.replace(/^<(input|textarea)/,'<$1 name="'+key+'"');return '<label class="'+cls+'">'+label+' '+control+'</label>'}
show(isNew?'Neues Ereignis':'Ereignis '+r.id,`<form class="form pad" autocomplete="off">
${isNew?'<p class="wide muted" style="margin:0">Die ID «'+esc(r.id)+'» wird automatisch vergeben.</p>':''}
${f('id','ID','<input readonly value="'+esc(r.id)+'">')}
${f('datum','Ereignisdatum *','<input type="date" required value="'+esc(r.datum||'')+'">')}
${f('ersteller','Ersteller',sel('ersteller',r.ersteller))}
${f('art','Art',sel('art',r.art))}
${f('person','Betroffene Person','<input value="'+esc(r.person||'')+'" placeholder="Name oder Rolle">')}
${f('objekt','Objekt',sel('objekt',r.objekt))}
${f('kuratorium','Kuratorium',sel('kuratorium',r.kuratorium))}
${f('dienst','Dienst',sel('dienst',r.dienst))}
${f('meldestelle','Meldestelle','<input value="'+esc(r.meldestelle||'')+'" list="meldStellen" placeholder="z. B. HR oder Name">')}<datalist id="meldStellen">${[...new Set([...db.v.bearbeiter.map(x=>x[0]),...db.v.ersteller.map(x=>x[0])])].map(x=>'<option>'+esc(zbLabel(x))+'</option>').join('')}</datalist>
${f('beschrieb','Beschrieb','<textarea rows="4">'+esc(r.beschrieb||'')+'</textarea>','wide')}
<div class="wide form-divider">Bearbeitung Ereignis</div>
${f('bdatum','Bearbeitungsdatum','<input type="date" value="'+esc(r.bdatum||'')+'">')}
${f('bearbeiter','Bearbeiter',sel('bearbeiter',r.bearbeiter))}
${f('status','Status',sel('status',r.status||'pendent',true))}
${f('adatum','Abschlussdatum','<input type="date" value="'+esc(r.adatum||'')+'">')}
${f('aktion','Aktion durch SiBe','<textarea rows="3">'+esc(r.aktion||'')+'</textarea>','wide')}
${f('massnahmen','Allfällige getroffene Massnahmen','<textarea rows="3">'+esc(r.massnahmen||'')+'</textarea>','wide')}
${f('vermeidung','Zukünftige Vermeidung','<textarea rows="3">'+esc(r.vermeidung||'')+'</textarea>','wide')}
<div class="wide notice" hidden id="error"></div>
</form><div class="end">${e?'<button type="button" class="danger-button" onclick="removeE(\''+esc(r.id)+'\')">Löschen</button>':''}<button type="button" onclick="dlg.close()">Abbrechen</button><button class="primary" type="submit" form="evform" id="saveBtn">${icon('chk')}Speichern</button></div>`,isNew?'Erfassung Ereignis':'Erfassung und Bearbeitung')
const form=dlg.querySelector('form');form.id='evform'
const err=t=>{$('#error').textContent=t;$('#error').hidden=!t}
form.onsubmit=ev=>{
ev.preventDefault()
if(saving)return
const fd=new FormData(form),o={}
for(const k of EKEYS)o[k]=String(fd.get(k)??'').trim()
o.id=r.id
if(!o.datum){err('Bitte das Ereignisdatum erfassen.');return}
if(o.bdatum&&o.bdatum<o.datum){err('Das Bearbeitungsdatum liegt vor dem Ereignisdatum.');return}
if(o.adatum&&o.adatum<o.datum){err('Das Abschlussdatum liegt vor dem Ereignisdatum.');return}
if(o.status===DONE&&!o.adatum)o.adatum=o.bdatum||today()
saving=true
if(e)Object.assign(e,o);else db.e.push(o)
saving=false
dirty=true;updateStatus();dlg.close()
toast((e?'Änderungen an '+o.id:'Ereignis '+o.id)+' gespeichert – Export nicht vergessen.','Gespeichert')
refresh()
}
}
function removeE(id){const e=db.e.find(x=>x.id===id);if(!e||!confirm('Ereignis '+id+' ('+(e.person||'ohne Person')+') endgültig löschen?'))return;db.e.splice(db.e.indexOf(e),1);dirty=true;updateStatus();dlg.close();refresh();toast('Ereignis '+id+' gelöscht.','Gelöscht')}
function refresh(){const q=$('.search-box input')?.value||'',selections=[...document.querySelectorAll('.filter-bar select')].map(s=>s.value);go(tab,filter);const box=$('.search-box input');if(box)box.value=q;document.querySelectorAll('.filter-bar select').forEach((s,i)=>{if([...s.options].some(o=>o.value===selections[i]))s.value=selections[i]});if(tab!=='l'&&tab!=='u')list()}

// ---------- Start / Einlesen ----------
function start(){
db={e:[],...DEFAULT_STATE()};dirty=false;fileLoaded=false;sourceName='';expVersion=0;notes=[];dlg.replaceChildren();$('#notes').textContent='';$('#notes').hidden=true
template=TEMPLATE_ORIG;BU_PATHS={...BU_ORIG_PATHS};combo=false
$('.export').hidden=true;$('#main-nav').innerHTML='';$('#crumb').textContent='Start';$('#msg').innerHTML='';$('#msg').classList.remove('show');closeSidebar();updateStatus()
document.body.classList.add('landing-mode')
$('#app').innerHTML=`<section class="auth-shell">
<div class="brand-panel"><div class="brand"><div class="brand-mark has-img" aria-hidden="true"><img src="${ICON64}" alt=""></div><div><strong>Zoo Basel</strong><span>Sicherheitsverwaltung</span></div></div>
<div class="brand-copy"><div class="eyebrow">SICHERHEIT BEGINNT MIT DER MELDUNG</div><h1>Unfälle erfassen. Ereignisse auswerten.</h1><p>Ereignisprotokoll für Berufsunfälle und Beinaheereignisse: erfassen, durch die SiBe bearbeiten und bis zum Abschluss nachhalten – auf Basis deiner bestehenden Excel-Vorlage.</p></div>
<div class="feature-list"><div>${icon('chk')}Alle Daten bleiben im Browser</div><div>${icon('chk')}Excel einlesen, bearbeiten und wieder exportieren</div><div>${icon('chk')}Keine Anmeldung, keine Serververbindung</div></div>
<div class="brand-foot">Zoo Basel · Sicherheitsverwaltung<br>Modul Ereignisprotokoll Berufsunfälle · Version __APP_VERSION__</div></div>
<div class="auth-panel"><div class="auth-head"><div class="kicker">EREIGNISPROTOKOLL BERUFUNFÄLLE</div><h2>Excel-Datei einlesen</h2><p>Wähle die gemeinsame Excel-Datei «Ereignisse+Meldungen» aus deinem Tool-Ordner. Sie wird danach bei jedem Start automatisch geladen.</p></div>
<div class="drop" id="zone"><div class="drop-icon">${icon('u')}</div><b>Excel-Datei hier ablegen</b><span>Excel-Datei «Ereignisse+Meldungen» (.xlsx)</span><button class="primary" onclick="pick()">${icon('a')}Excel-Datei auswählen</button><div class="zbd-start" id="zbDirStart"></div><div id="feedback" role="alert"></div></div>
<p class="auth-note" id="autoloadNote">${icon('u')}Beim ersten Start die Excel-Datei aus dem Tool-Ordner wählen. Ab dann lädt die App sie automatisch und speichert Exporte im gleichen Ordner.</p>
<div class="auth-note">${icon('l')}Die Datei wird ausschliesslich lokal in diesem Browser verarbeitet. Es werden keine Daten übertragen. Version __APP_VERSION__</div></div>
</section>`
const zone=$('#zone')
zone.ondragover=e=>{e.preventDefault();zone.classList.add('over')}
zone.ondragleave=()=>zone.classList.remove('over')
zone.ondrop=e=>{e.preventDefault();zone.classList.remove('over');if(e.dataTransfer.files.length===1)loadFile(e.dataTransfer.files[0]);else $('#feedback').textContent='Bitte eine einzelne Arbeitsmappe wählen.'}
}
function begin(result={data:{e:[],...DEFAULT_STATE()},warnings:[]},name='Neue Arbeitsmappe'){
try{if(typeof zbMeta==='function')zbMeta(name,(result&&result.size)||(typeof file!=='undefined'&&file&&file.size)||0)}catch(e){}
db=result.data;sourceName=name;dirty=false;fileLoaded=true;expVersion=nextBuVersion(name);notes=result.warnings||[];dlg.replaceChildren()
if(result.parts&&result.paths&&result.parts[result.paths.bu]&&result.parts[result.paths.vl]&&result.parts[result.paths.ob]&&result.parts[result.paths.table]){template=result.parts;BU_PATHS={...BU_ORIG_PATHS,...result.paths};combo=!!result.combo||/Sicherheitssoftware|ASGS_Sicherheitsanliegen/i.test(name)}
document.body.classList.remove('landing-mode');closeSidebar()
$('.export').hidden=false
$('#notes').textContent=notes.join(' ');$('#notes').hidden=!notes.length
sortState={col:1,dir:-1}
go('u');updateStatus()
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
try{const result=await readBook(file);result.size=file.size;begin(result,file.name);lsSet(FILE_NAME_KEY,file.name);toast(countWord(db.e.length,'Ereignisse','Ereignis')+' und '+countWord(db.v.objekt.length,'Objekte','Objekt')+' aus der Verweisliste eingelesen');shareLoadedFile(await file.arrayBuffer(),file.name)}
catch(e){const message=e.message||'Bitte das Ereignisprotokoll im Format .xlsx wählen.';if(feedback)feedback.textContent=message;else alert(message)}
finally{busy=false;document.body.inert=false}
}
async function onPeerFile(buffer,name,h){
if(!busy&&!dirty&&fileLoaded&&name===sourceName){if(h){try{rememberHandle(h);updateStatus()}catch(_){}}return true}
if(busy)return false
if(window.__zooExporting)return true
if(!dirty&&fileLoaded&&name===sourceName)return true
if(!document.body.classList.contains('landing-mode')&&!confirm('Die Datei «'+name+'» wurde im anderen Modul eingelesen. Hier ebenfalls laden? Nicht exportierte Änderungen gehen verloren.'))return false
busy=true;document.body.inert=true
try{const result=await readBook({name,size:buffer.byteLength,arrayBuffer:async()=>buffer});result.size=buffer.byteLength;begin(result,name);try{if(h&&typeof h.getFile==='function'){rememberHandle(h);if(typeof updateStatus==='function')updateStatus()}}catch(_){}
toast('Datei aus dem anderen Modul übernommen: '+countWord(db.e.length,'Ereignisse','Ereignis')+' und '+countWord(db.v.objekt.length,'Objekte','Objekt')+' aus der Verweisliste');return true}
catch(e){alert(e.message||'Die Datei konnte nicht geladen werden.');return false}
finally{busy=false;document.body.inert=false}
}
$('#file').onchange=e=>{const f=e.target.files[0];e.target.value='';loadFile(f)}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
window.addEventListener('pageshow',e=>{if(e.persisted){dlg.close();start()}})
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSidebar()})
start()
setTimeout(()=>{autoStartExcel()},0)
