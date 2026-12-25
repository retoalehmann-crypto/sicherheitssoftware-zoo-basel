import re, pathlib

B = pathlib.Path(__file__).resolve().parent
OUT = B.parent / 'output'
# Basis-Programm des ASGS-Moduls (asgs_base.js enthält keine Daten – alles liegt in der Excel-Datei)
orig = '<script>' + (B / 'asgs_base.js').read_text(encoding='utf-8') + '</script>'
css = (B / 'style.css').read_text(encoding='utf-8')+(B / 'sort.css').read_text(encoding='utf-8')
body = (B / 'body.html').read_text(encoding='utf-8')
import sys; sys.path.insert(0, str(B)); import icon_gen as icg
MARK='<div class="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg></div>'
assert body.count(MARK)==1, 'sidebar mark'
body=body.replace(MARK,'<div class="brand-mark has-img" aria-hidden="true"><img src="'+icg.ICON64+'" alt=""></div>')
report_js = (B / 'report.js').read_text(encoding='utf-8')
archive_js = (B / 'archive.js').read_text(encoding='utf-8')
excel_js = (B / 'excel.js').read_text(encoding='utf-8')
backup_js = (B / 'backup.js').read_text(encoding='utf-8')
filter_js = (B / 'filter.js').read_text(encoding='utf-8')
filedb_js = (B / 'filedb.js').read_text(encoding='utf-8') + '\n' + (B / 'folder.js').read_text(encoding='utf-8')
import importlib.util as _il
_spec = _il.spec_from_file_location('version', str(B / 'version.py')); _v = _il.module_from_spec(_spec); _spec.loader.exec_module(_v)
APP_VERSION = _v.APP_VERSION
APP_DATUM = _v.APP_DATUM
baseparts_js = (B / 'baseparts.js').read_text(encoding='utf-8')
cellpatch_js = (B / 'cellpatch.js').read_text(encoding='utf-8')

si = orig.index('<script>') + len('<script>')
ei = orig.index('</script>')
js = orig[si:ei]
people_js = (B / 'people.js').read_text(encoding='utf-8')
js = people_js + '\n' + js


def rep(old, new, count=1):
    global js
    n = js.count(old)
    assert n == count, f'Expected {count} got {n} for: {old[:90]!r}'
    js = js.replace(old, new)


def replace_func(name, new):
    global js
    pat = re.compile(r'\nfunction ' + re.escape(name) + r'\([^\n]*\)\{\n.*?\n\}\n', re.S)
    m = pat.findall(js)
    assert len(m) == 1, f'function {name}: {len(m)} matches'
    js = pat.sub('\n' + new + '\n', js, count=1)

# ---------- icons ----------
rep("icons.send='M15 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M15 9h7m-3-3 3 3-3 3'",
    "icons.send='M15 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M15 9h7m-3-3 3 3-3 3'\n"
    "icons.v='m9 18 6-6-6-6'\n"
    "icons.f='M3 5h18l-7 8v6l-4 2v-8z'\n"
    "icons.l='M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4'\n"
    "icons.u='M12 16V4m-5 5 5-5 5 5M4 20h16'\n"
    "icons.sh='M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z M9 12l2 2 4-4'\n"
    "icons.chk='M20 6 9 17l-5-5'")
rep("icons.chk='M20 6 9 17l-5-5'",
    "icons.chk='M20 6 9 17l-5-5'\n"
    "icons.r='M3 3v18h18M7 16v-5M12 16V8M17 16v-3'\n"
    "icons.i='M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M6 14h12v7H6z'\n"
    "icons.cp='M8 8h12v12H8zM16 4H4v12'\n"
    "icons.fo='M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'")

rep("toast(db.a.length+' Anliegen und '+db.m.length+' Massnahmen eingelesen')",
    "toast(countWord(db.a.length,'Anliegen')+' und '+countWord(db.m.length,'Massnahmen','Massnahme')+' eingelesen')\n"
    "function countWord(n,word,sing){return n+' '+(n===1&&sing?sing:word)}")

rep("tabs={a:'Eingang',m:'Massnahmen',h:'Archiv',g:'Gefährdungsmatrix'}",
    "tabs={a:'Eingang',m:'Massnahmen',r:'Berichte',h:'Archiv',g:'Gefährdungsmatrix'}")

# ---------- small helpers ----------
rep("function toast(t){$('#msg').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#msg').textContent='',6000)}",
    "function toast(t,title='Hinweis'){const m=$('#msg');m.innerHTML='<strong>'+esc(title)+'</strong><span>'+esc(t)+'</span>';m.classList.add('show');clearTimeout(timer);timer=setTimeout(hideToast,6000)}\n"
    "function hideToast(){$('#msg').classList.remove('show')}")

rep("function badge(v){return '<span class=\"tag '+({Neu:'blue','Zur Sitzung':'violet','In Abklärung':'blue',Zugewiesen:'amber',Abgeschlossen:'green','In Arbeit':'blue',Offen:'amber','Wirksamkeit prüfen':'violet'})[v]+'\">'+esc(v)+'</span>'}",
    "function badge(v){return '<span class=\"badge '+(({Neu:'badge-blue','Zur Sitzung':'badge-lavender','In Abklärung':'badge-blue',Zugewiesen:'badge-teal','Abgeschlossen':'badge-mint','Keine Massnahme':'badge-neutral','In Arbeit':'badge-blue','Offen':'badge-amber',Wartet:'badge-neutral','Wirksamkeit prüfen':'badge-lavender'})[v]||'badge-neutral')+'\">'+esc(v)+'</span>'}")

rep("function risk(v){let n=v==='Sofort'?4:risks.indexOf(v);return '<span class=\"risk '+cl[n]+'\">'+(n>0?'<i>'+[1,2,3,4].map(j=>'<em style=\"height:'+(2+j*3)+'px;opacity:'+(j<=n?1:.2)+'\"></em>').join('')+'</i>':'')+esc(v)+'</span>'}",
    "function risk(v){let n=v==='Sofort'?4:Math.max(0,risks.indexOf(v));return '<span class=\"risk r'+n+'\">'+(n>0?'<i>'+[1,2,3,4].map(j=>'<em style=\"height:'+(3+j*2)+'px;opacity:'+(j<=n?1:.25)+'\"></em>').join('')+'</i>':'')+esc(v)+'</span>'}")

# ---------- navigation / list ----------
replace_func('go', r"""function go(k,f=''){
closeSidebar()
if(typeof zbSetNav==='function')zbSetNav(k)
if(k==='s'){tab=k;filter='';renderNav();$('#crumb').textContent='Einstellungen';$('.export').innerHTML=icon('d')+'Export';$('#app').innerHTML='<div class="section-title"><div><div class="eyebrow">System</div><h1>Einstellungen</h1><p>Excel-Datei, Programm-Update und Hinweise – für beide Module gleich.</p></div></div><div id="zbSetPage"></div>';if(typeof zbRenderSettings==='function')zbRenderSettings();return}
tab=k;filter=f
const a=k!=='m',g=k==='g',archive=k==='h',rep=k==='r'
const meta={a:['Meldungen & Massnahmen','Eingang der Sicherheitsanliegen','Anliegen besprechen und direkt einer zuständigen Person zuweisen.'],m:['Meldungen & Massnahmen','Massnahmen','Aufgaben zuweisen, Termine verfolgen und Wirksamkeit prüfen.'],h:['Archiv','Archiv','Abgeschlossene Anliegen und Entscheide ohne Massnahme – auch die Meldungen aus dem Blatt «Archiv» der Excel-Datei.'],g:['Risikobeurteilung','Gefährdungsmatrix','Risiko = Eintrittswahrscheinlichkeit (W) × Schadensausmass (S)'],r:['Berichte & Statistik','Berichte & Statistik','Überblick über offene Sicherheitsanliegen und Massnahmen – zum Besprechen, Drucken oder Ablegen.']}[k]
renderNav()
$('#crumb').textContent=meta[1]
$('.export').innerHTML=icon('d')+'Export'
$('#app').innerHTML=`<div class="section-title"><div><div class="eyebrow">${meta[0]}</div><h1>${meta[1]}</h1><p>${meta[2]}</p></div>${rep?`<div class="section-actions"><button class="secondary" onclick="copyReport()">${icon('cp')}Zusammenfassung kopieren</button><button class="secondary" onclick="printReport()">${icon('i')}Drucken / PDF</button><button class="primary" onclick="reportCsv()">${icon('d')}Bericht als CSV</button></div>`:g||archive?'':`<div class="section-actions"><button class="primary" onclick="edit('${k}')">${icon('plus')}${a?'Neues Anliegen':'Neue Massnahme'}</button></div>`}</div>`
if(g){$('#app').innerHTML+='<section class="panel mx-panel"><div class="panel-heading"><p>W = Eintrittswahrscheinlichkeit · S = Schadensausmass · Risiko = W × S</p></div>'+matrix(false)+'</section>';return}
if(rep){$('#app').innerHTML='<div class="print-only print-head"><strong>Zoo Basel · Sicherheitsverwaltung</strong><span>Bericht «Offene Sicherheitsanliegen» · Stand '+date(today())+' · '+periodLabels[repPeriod]+'</span></div>'+$('#app').innerHTML+'<section class="panel report-toolbar">'+reportToolbar()+'</section><div id="report-body">'+reportBody()+'</div>';return}
const cards=[['Im Eingang',inbox(db).length,'teal','a','open'],['Zur Sitzung',inbox(db).filter(r=>r[10]=='Zur Sitzung').length,'lavender','a','meet'],['Offene Massnahmen',db.m.filter(r=>r[8]!=done).length,'mint','m','open'],['Überfällig',db.m.filter(r=>deadline(r)=='Überfällig').length,'red','m','late']],tones={teal:'a',lavender:'c',mint:'m',red:'t'}
$('#app').innerHTML+=`<section class="stat-grid">${cards.map(([l,n,tone,t,h])=>`<button class="stat-card ${f===h&&k===t?'sel':''}" onclick="go('${t}','${f===h&&k===t?'':h}')"><span class="stat-icon ${tone}">${icon(tones[tone])}</span><span class="stat-copy"><span>${l}</span><strong>${n}</strong></span><span class="stat-arrow">${icon('v')}</span></button>`).join('')}</section><section class="panel"><div class="filter-bar"><div class="search-box">${icon('s')}<input type="search" aria-label="Suchen" placeholder="${a?'Anliegen':'Massnahmen'} durchsuchen …" oninput="window.list()"></div>${[['Alle Status',a?(archive?states.slice(4):states.slice(0,4)):tasks], [a?'Alle Risikostufen':'Alle Prioritäten',a?risks:prior],[a?'Erfasst von':'Alle Zuständigen',personFilterList(a)],a?['Alle Kategorien',[...new Set([...cats,...db.a.map(r=>r[5])])]]:['Alle Termine',['Überfällig','Im Termin','Termin fehlt','Erledigt']]].map(([l,v],i)=>`<select aria-label="${l}" onchange="window.list()"><option value="">${l}</option>${options(v,'',i===2)}</select>`).join('')}<button class="text-button" onclick="go('${k}')">${icon('f')}Zurücksetzen</button></div><div class="table-wrap"><table><thead><tr>${sortHead(a?['ID','Bereich / Anliegen','Meldedatum','Risiko','Status',archive?'Erfasst / zuständig':'Erfasst von',archive?'Details':'Zuweisung']:['ID','Massnahme / Ort','Anliegen','Priorität','Status','Zuständig','Termin'])}</tr></thead><tbody></tbody></table></div><div class="pagination foot"></div>`;
list()
}
function renderNav(){
const c={a:inbox(db).length,m:db.m.filter(r=>r[8]!=done).length,h:db.a.filter(r=>!openA(r)).length+archOnly().length}
$('#main-nav').innerHTML=Object.keys(tabs).map(t=>`<button class="nav-item ${t===tab?'active':''}" data-tab="${t}" onclick="go('${t}')"><span class="nav-icon">${icon(t)}</span><span>${tabs[t]}</span>${c[t]?'<span class="badge badge-neutral">'+c[t]+'</span>':''}</button>`).join('')
}""")

replace_func('list', r"""function list(){
const a=tab!=='m',q=$('.search-box input').value.toLowerCase().trim(),fs=[...document.querySelectorAll('.filter-bar select')].map(s=>s.value)
const rows=visibleRows().filter(r=>(!filter||(filter==='meet'?r[10]==='Zur Sitzung':filter==='late'?deadline(r)==='Überfällig':a?openA(r):(!fs[0]||r[8]===fs[0])&&(fs[0]===done||r[8]!==done)))&&r.join(' ').toLowerCase().includes(q)&&fs.every((f,i)=>!f||f===(i===2?(zbCode(r[a?3:5],'asgs')||'Nicht angegeben'):[r[a?10:8],r[a?8:4],r[a?3:5]||'Nicht angegeben',a?r[5]:deadline(r)][i]))).sort((x,y)=>sortRowsCompare(x,y,a?AS_KEYS:AM_KEYS))
$('tbody').innerHTML=rows.map(r=>{
let id=esc(r[0]),p=esc(r[a?3:5])
return `<tr tabindex=0 data-id="${id}"${isArchX(r[0])?' data-arch="1"':''} onclick="openRow(this)" onkeydown="if(event.key==='Enter'&&event.target===this)this.click()"><td><span class="person-number">${id}</span></td><td class="subject" title="${esc(r[a?6:2])}"><strong>${esc(r[a?4:2])}</strong><small class="snippet">${esc(r[a?6:3])}</small></td><td>${a?esc(date(r[1])):r[1]?`<button class="text-button" data-source="${esc(r[1])}" onclick="event.stopPropagation();edit('a',this.dataset.source)">${esc(r[1])}</button>`:'<span class="muted">Nicht verknüpft</span>'}</td><td>${r[a?8:4]?risk(r[a?8:4]):'–'}</td><td>${badge(r[a?10:8])}</td><td>${p?person(p):'<span class="muted">–</span>'}</td><td>${a?(isArchX(r[0])?'<button class="text-button">Details</button>':openA(r)?`<button class="row-action" onclick="event.stopPropagation();assign(this.closest('tr').dataset.id)">${icon('send')}Zuweisen</button>`:'<button class="text-button">Öffnen</button>'):esc(date(r[7]))+'<small'+(deadline(r)=='Überfällig'?' class="danger-text"':'')+'>'+deadline(r)+'</small>'}</td></tr>`}).join('')||`<tr class="empty-row"><td colspan="7"><div class="empty-state"><div class="empty-state-icon">${icon('s')}</div><strong>Keine passenden Einträge</strong><span>Suche oder Filter anpassen oder ein neues Anliegen erfassen.</span></div></td></tr>`
$('.foot').innerHTML='<span>'+rows.length+' von '+visibleRows().length+' Einträgen</span><button class="text-button" onclick="go(tab)">Filter zurücksetzen</button>'
sortMark()
}
function person(p){return zbPersonHtml(p)}
function openRow(tr){const id=tr.dataset.id;if(isArchX(id))archInfo(id);else edit(tab==='h'?'a':tab,id)}
function personFilterList(a){
 const codes=ZB_PEOPLE.map(p=>p[1]),extra=[]
 for(const r of db[a?'a':'m']){const k=zbCode(r[a?3:5],'asgs');if(k&&!codes.includes(k)&&!extra.includes(k))extra.push(k)}
 return [...codes,...extra,'Nicht angegeben']
}
function archOnly(){const ids=new Set(db.a.map(r=>r[0]));return (db.arch||[]).filter(o=>o.id&&!ids.has(o.id)).sort((x,y)=>y.id.localeCompare(x.id,undefined,{numeric:true}))}
function isArchX(id){return archOnly().some(o=>o.id===id)}
function archiveRows(){
 return db.a.filter(r=>!openA(r)).concat(archOnly().map(o=>[o.id,o.datum||'','',o.zustaendig||'',o.bereich||'',o.kategorie||'',o.anliegen||'','',o.risiko||'','',o.status||done,'',''])).sort((x,y)=>y[0].localeCompare(x[0],undefined,{numeric:true}))
}
function archInfo(id){
 const o=archOnly().find(x=>x.id===id);if(!o)return
 const row=(l,v)=>'<div class="wide info-line"><b>'+esc(l)+'</b><span>'+esc(v||'–')+'</span></div>'
 show('Archivierte Meldung '+id,'<div class="form pad">'+row('Meldedatum',date(o.datum))+row('Bereich / Ort',o.bereich)+row('Kategorie',o.kategorie)+row('Anliegen / Gefährdung',o.anliegen)+row('Risikostufe',o.risiko)+row('Status',o.status)+row('Massnahme(n)',o.massnahme)+row('Zuständig',zbLabel(o.zustaendig))+row('Abschlussdatum',date(o.abschluss))+row('Umsetzung / Nachweis',o.umsetzung)+row('Wirksamkeitskontrolle',o.wirksamkeit)+'<p class="wide muted">Diese Meldung steht im Blatt «Archiv» der Excel-Datei und wird hier nur angezeigt. Änderungen werden dort in Excel vorgenommen.</p></div><div class="end"><button type="button" onclick="dlg.close()">Schliessen</button></div>','Aus dem Blatt «Archiv» der Excel-Datei')
}
function avatarColor(seed){
const palette=['#005c59','#547c6a','#866d9d','#cf9861','#4c87a5','#81908a','#497a65'];let hash=0;for(const c of String(seed||'0'))hash=(hash*31+c.charCodeAt(0))>>>0;return palette[hash%palette.length]}""")

# ---------- matrix ----------
replace_func('matrix', r"""function matrix(pick){
let h='<span class="mx-h corner">W↓ / S→</span>'+[1,2,3,4,5].map(i=>'<span class="mx-h">'+i+'</span>').join('')
for(let w=5;w;w--){h+='<span class="mx-h">'+w+'</span>';for(let s=1;s<=5;s++){let n=level(w,s);h+='<'+(pick?'button type=button onclick="choose('+n+','+w+','+s+')"':'span')+' class="mx m'+n+'" title="'+risks[n]+'">'+w*s+'</'+(pick?'button':'span')+'>'}}
return (pick?'<p class="field-hint">Feld wählen, um die Risikostufe zu übernehmen.</p>':'')+'<div class="matrix">'+h+'</div><div class="legend-list">'+['1–4','5–9','10–15 oder S = 5 bei weniger als 16 Punkten','16–25'].map((v,i)=>'<div class="legend-row">'+risk(risks[i+1])+'<span>'+v+'</span></div>').join('')+'</div><h3 class="mx-sub">Schadensausmass (S)</h3><ol class="scale"><li>Geringfügige Verletzung, Erste Hilfe genügt</li><li>Verletzung mit medizinischer Behandlung</li><li>Vorübergehende Arbeitsunfähigkeit</li><li>Lebensbedrohliche Verletzung oder bleibender Schaden</li><li>Todesfall möglich</li></ol><p class="notice">Bei sehr hohem Risiko sofort die zuständige Stelle informieren und erforderliche Schutzmassnahmen veranlassen. Das Tool versendet keine Meldung.</p>'
}""")

# ---------- modal ----------
replace_func('show', r"""function show(title,body,sub=''){
dlg.innerHTML='<div class="edge"><div><h2>'+esc(title)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div><button aria-label="Schliessen" class="icon-button" onclick="if(!saving)dlg.close()">'+icon('x')+'</button></div>'+body
if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}""")

rep(" return zip(parts)\n}",
    " addArchiveSheet(parts,{a,m,x:(typeof db!=='undefined'&&db.arch)||[]},day)\n return zip(parts)\n}\n" + filter_js + "\n" + archive_js + "\n")

rep("</form>`)\nlet form=$('form')",
    "</form>`,a?(id?'Meldung bearbeiten':'Neue Meldung erfassen'):(id?'Auftrag bearbeiten':'Neue Massnahme erfassen'))\nlet form=$('form')")
rep("</div></form>`)\n bindPerson()",
    "</div></form>`,further?'Weitere Massnahme zum selben Anliegen':'Anliegen aus dem Eingang verteilen')\n bindPerson()")

# ---------- Personen und Archiv (Ersetzungen im ASGS-Basis-Skript) ----------
rep(" const preset=names.includes(value)?value:value?'Andere':''\n return `<label class=wide>Zuweisen an *<select id=person required><option value=\"\">Person wählen …</option>${options(names,preset)}</select></label>",
    " const code=value&&zbPerson(value)?zbCode(value,'asgs'):''\n const preset=code||(value?'Andere':'')\n const codes=ZB_PEOPLE.map(p=>p[1]),extra=[...new Set(names.filter(n=>n!=='Andere'&&!codes.includes(n)&&!zbPerson(n)))]\n return `<label class=wide>Zuweisen an *<select id=person required><option value=\"\">Person wählen …</option>${options(codes,preset,1)}${options(extra,preset)}${options(['Andere'],preset)}</select></label>")
rep("'<label>Erfasst von *<input name=f3 required list=authors value=\"'+esc(r[3])+'\"><datalist id=authors>'+options(names.filter(n=>n!=='Andere'))+'</datalist></label>'",
    "authorField(r[3])")
rep("'<div class=\"wide note\">Zuständig gemäss Massnahmen: '+esc([...new Set(linked(id).map(o=>o[5]))].join(', '))+'</div>'",
    "'<div class=\"wide note\">Zuständig gemäss Massnahmen: '+esc([...new Set(linked(id).map(o=>o[5]))].map(zbLabel).join(', '))+'</div>'")
rep("function visibleRows(){return tab==='a'?inbox(db):tab==='h'?db.a.filter(r=>!openA(r)):db.m.filter(r=>r[8]!==done)}",
    "// Massnahmen: offene immer; mit Statusfilter «Abgeschlossen» alle, damit abgeschlossene Massnahmen (wie bisher im Archiv-Block) über den Filter erreichbar bleiben.\nfunction visibleRows(){return tab==='a'?inbox(db):tab==='h'?archiveRows():db.m.filter(r=>r[8]!==done||(document.querySelector('.filter-bar select')||{}).value===done)}")
rep("'Massnahme '+v[0]+' abgeschlossen – im Archiv abgelegt'",
    "'Massnahme '+v[0]+' abgeschlossen – über den Statusfilter «Abgeschlossen» in den Massnahmen sichtbar'")
# Erfasst von: Personen mit Name und Rolle (gespeichert wird der Vorname wie in der Excel-Auswahlliste)
rep("function bindPerson(){",
    "function authorField(v){const code=zbPerson(v)?zbCode(v,'asgs'):String(v||'');const codes=ZB_PEOPLE.map(p=>p[1]),extra=[...new Set(names.filter(n=>n!=='Andere'&&!zbPerson(n)&&n!==code))];if(code&&!codes.includes(code)&&!extra.includes(code))extra.push(code);return '<label>Erfasst von *<select name=f3 id=f3 required><option value=\"\">– bitte wählen –</option>'+options([...codes,...extra],code,1)+'</select></label>'}\nfunction bindPerson(){")

# ---------- status ----------
replace_func('updateStatus', r"""function updateStatus(){
$('#source').textContent=sourceName||'Keine Datei geöffnet'
$('#source').title=sourceName
$('#fileavatar').textContent=sourceName?(sourceName.split('.').pop().slice(0,2).toUpperCase()||'XL'):'–'
$('#change').textContent=dirty?'Nicht exportiert':sourceName?'Exportiert':''
$('#change').className=dirty?'pending':''
if(typeof zbUpdateDirty==='function')zbUpdateDirty()
}""")

# ---------- landing ----------
replace_func('start', r"""function start(){
db={a:[],m:[],arch:[]};names.splice(0,names.length,'Andere');dirty=false;sourceName='';fileLoaded=false;expVersion=0;urgentText='';sharingText='';notes=[];dlg.replaceChildren();$('#notes').textContent='';$('#notes').hidden=true
template={...TEMPLATE_ORIG};baseline=TEMPLATE_ORIG['xl/sharedStrings.xml'];sheetBase=[...ORIG_SHEETS];ASGS_PATHS=['xl/worksheets/sheet1.xml','xl/worksheets/sheet2.xml'];combo=false
$('.export').hidden=true;$('#main-nav').innerHTML='';$('#crumb').textContent='Start';$('#msg').innerHTML='';$('#msg').classList.remove('show');closeSidebar();updateStatus()
document.body.classList.add('landing-mode')
$('#app').innerHTML=`<section class="auth-shell">
<div class="brand-panel"><div class="brand"><div class="brand-mark has-img" aria-hidden="true"><img src="${ICON64}" alt=""></div><div><strong>Zoo Basel</strong><span>Sicherheitsverwaltung</span></div></div>
<div class="brand-copy"><div class="eyebrow">SICHERHEIT BEGINNT MIT DER MELDUNG</div><h1>Anliegen erfassen. Massnahmen steuern.</h1><p>Der Eingang für Sicherheitsanliegen: besprechen, einer zuständigen Person zuweisen und bis zum Abschluss begleiten – auf Basis deiner ASGS-Excel-Vorlage.</p></div>
<div class="feature-list"><div>${icon('chk')}Alle Daten bleiben im Browser</div><div>${icon('chk')}Excel einlesen, bearbeiten und wieder exportieren</div><div>${icon('chk')}Keine Anmeldung, keine Serververbindung</div></div>
<div class="brand-foot">Zoo Basel · Sicherheitsverwaltung<br>Modul Meldungen &amp; Massnahmen · Version __APP_VERSION__</div></div>
<div class="auth-panel"><div class="auth-head"><div class="kicker">MELDUNGEN &amp; MASSNAHMEN</div><h2>Excel-Datei einlesen</h2><p>Wähle die gemeinsame Excel-Datei «Ereignisse+Meldungen» aus deinem Tool-Ordner. Sie wird danach bei jedem Start automatisch geladen.</p></div>
<div class="drop" id="zone"><div class="drop-icon">${icon('u')}</div><b>Excel-Datei hier ablegen</b><span>Excel-Datei «Ereignisse+Meldungen» (.xlsx)</span><button class="primary" onclick="pick()">${icon('a')}Excel-Datei auswählen</button><div class="zbd-start" id="zbDirStart"></div><div id="feedback" role="alert"></div></div>
<p class="auth-note" id="autoloadNote">${icon('u')}Beim ersten Start die Excel-Datei «Ereignisse+Meldungen» aus dem Tool-Ordner wählen. Ab dann lädt die App sie automatisch und speichert Exporte im gleichen Ordner.</p>
<div class="auth-note">${icon('l')}Die Datei wird ausschliesslich lokal in diesem Browser verarbeitet. Es werden keine Daten übertragen. Version __APP_VERSION__</div></div>
</section>`
const zone=$('#zone')
zone.ondragover=e=>{e.preventDefault();zone.classList.add('over')}
zone.ondragleave=()=>zone.classList.remove('over')
zone.ondrop=e=>{e.preventDefault();zone.classList.remove('over');if(e.dataTransfer.files.length===1)loadFile(e.dataTransfer.files[0]);else $('#feedback').textContent='Bitte eine einzelne Arbeitsmappe wählen.'}
}""")

replace_func('begin', r"""function begin(result={data:{a:[],m:[]},people:['Andere'],warnings:[],urgent:''},name='Neue Arbeitsmappe'){
try{if(typeof zbMeta==='function')zbMeta(name,(result&&result.size)||(typeof file!=='undefined'&&file&&file.size)||0)}catch(e){}
db=result.data;db.arch=result.arch||[];sourceName=name;dirty=false;fileLoaded=true;expVersion=nextVersion(name);notes=result.warnings;urgentText=result.urgent;sharingText=result.sharing||'';dlg.replaceChildren()
if(result.parts&&result.s1&&result.s2&&result.parts[result.s1]&&result.parts[result.s2]){template=result.parts;ASGS_PATHS=[result.s1,result.s2];sheetBase=[template[result.s1],template[result.s2]];if(template['xl/sharedStrings.xml'])baseline=template['xl/sharedStrings.xml'];combo=/Sicherheitssoftware|Ereignisprotokoll/i.test(name);if(result.hasBU)notes=notes.concat(['Die Datei enthält auch das Ereignisprotokoll (BU) – diese Blätter werden beim Export unverändert mitgeführt.'])}
names.splice(0,names.length,...result.people)
document.body.classList.remove('landing-mode');closeSidebar()
$('.export').hidden=false
$('#notes').textContent=notes.join(' ');$('#notes').hidden=!notes.length
go('a');updateStatus()
}""")

i = js.index('async function excel(')
j = js.index('\n}\n', i) + 3
js = js[:i] + excel_js + js[j:]

# ---------- backup dialog ----------
i = js.index('function backup(){')
j = js.index('\n', i)
js = js[:i] + backup_js.strip() + js[j:]

# ---------- sidebar helpers ----------
replace_func('refresh', r"""function refresh(){
const q=$('.search-box input')?.value||'', selections=[...document.querySelectorAll('.filter-bar select')].map(s=>s.value)
go(tab,filter)
const box=$('.search-box input');if(box)box.value=q
document.querySelectorAll('.filter-bar select').forEach((s,i)=>{if([...s.options].some(o=>o.value===selections[i]))s.value=selections[i]})
if(tab!=='r')list()
}""")

rep("window.addEventListener('beforeunload',",
    "const ICON64='"+icg.ICON64+"'\n" +
    report_js + "\n" +
    "// ---------- Sortierbare Tabellen ----------\n" +
    "let sortState={col:0,dir:-1}\n" +
    "function sortRowsCompare(x,y,keys){const k=keys[sortState.col]||keys[0],d=sortState.dir,a=k(x),b=k(y);if(typeof a==='number'&&typeof b==='number')return a===b?0:(a<b?-1:1)*d;return String(a??'').localeCompare(String(b??''),'de-CH',{numeric:true})*d}\n" +
    "function sortRows(rows,keys){return [...rows].sort((x,y)=>sortRowsCompare(x,y,keys))}\n" +
    "function sortTh(i){if(sortState.col===i)sortState.dir=-sortState.dir;else sortState={col:i,dir:1};if(typeof list==='function')list()}\n" +
    "function sortHead(labels){return labels.map((t,i)=>'<th scope=\"col\" data-col=\"'+i+'\" onclick=\"sortTh('+i+')\" onkeydown=\"if(event.target===this&&(event.key===\\'Enter\\'||event.key===\\' \\')){event.preventDefault();sortTh('+i+')}\"><span>'+esc(t)+'</span><span class=\"sort-ind\" aria-hidden=\"true\"></span></th>').join('')}\n" +
    "function sortMark(){document.querySelectorAll('th[data-col]').forEach(th=>{const i=Number(th.dataset.col),on=i===sortState.col;th.setAttribute('aria-sort',on?(sortState.dir>0?'ascending':'descending'):'none');th.classList.toggle('sorted',on);th.querySelector('.sort-ind').textContent=on?(sortState.dir>0?'▲':'▼'):'↕'})}\n" +
    "const AS_KEYS=[r=>r[0],r=>(r[4]+' '+r[6]).toLowerCase(),r=>r[1],r=>risks.indexOf(r[8]),r=>states.indexOf(r[10]),r=>zbName(r[3]),()=>'']\n"
    "const AM_KEYS=[r=>r[0],r=>(r[2]+' '+r[3]).toLowerCase(),r=>r[1],r=>prior.indexOf(r[4]),r=>tasks.indexOf(r[8]),r=>zbName(r[5]),r=>r[7]||'']\n"
    "let expVersion=0\n"
    "const todayCompact=()=>today().replaceAll('-','')\n"
    "function nextVersion(name){const m=String(name||'').match(/_(\\d{4}-\\d{2}-\\d{2}|\\d{8})(?:_(\\d{2}))?\\.[a-z]+$/i);if(!m)return 0;const d=m[1].replaceAll('-','');return d===todayCompact()?Number(m[2]||0)+1:0}\n"
    "function exportName(){return 'Ereignisse+Meldungen_'+todayCompact()+(expVersion?'_'+String(expVersion).padStart(2,'0'):'')+'.xlsx'}\n"
    "function openSidebar(){document.body.classList.add('sidebar-open')}\n"
    "function closeSidebar(){document.body.classList.remove('sidebar-open')}\n"
    "function zbCount(){return db.a.length+' Anliegen · '+db.m.length+' Massnahmen'}\n"
    "function renderArchiveMassnahmen(q){\n"
    " const tb=document.getElementById('tbody-m');if(!tb)return\n"
    " const open=db.m.filter(r=>r[8]!==done),done2=db.m.filter(r=>r[8]===done&&(!q||r.join(' ').toLowerCase().includes(q))).sort((x,y)=>String(y[12]||y[0]).localeCompare(String(x[12]||x[0])))\n"
    " tb.innerHTML=done2.map(r=>`<tr tabindex=0 data-id=\"${esc(r[0])}\" onclick=\"edit('m',this.dataset.id)\" onkeydown=\"if(event.key==='Enter'&&event.target===this)this.click()\"><td><span class=\"person-number\">${esc(r[0])}</span></td><td class=\"subject\"><strong>${esc(r[2])}</strong><small class=\"snippet\">${esc(r[3])}</small></td><td>${r[1]?`<button class=\"text-button\" onclick=\"event.stopPropagation();edit('a',this.textContent)\">${esc(r[1])}</button>`:'<span class=\"muted\">Nicht verknüpft</span>'}</td><td>${r[4]?esc(r[4]):'–'}</td><td>${r[5]?person(esc(r[5])):'<span class=\"muted\">–</span>'}</td><td>${r[12]?esc(date(r[12])):'–'}</td><td class=\"subject\"><small class=\"snippet\">${esc([r[10],r[11]].filter(Boolean).join(' · '))||'–'}</small></td></tr>`).join('')||`<tr class=\"empty-row\"><td colspan=\"7\"><div class=\"empty-state\"><div class=\"empty-state-icon\">${icon('h')}</div><strong>Noch keine abgeschlossenen Massnahmen</strong><span>Offene Massnahmen: ${open.length}. Eine Massnahme wechselt mit dem Status «Abgeschlossen» automatisch hierher.</span></div></td></tr>`\n"
    " const f=document.getElementById('foot-m');if(f)f.innerHTML='<span>'+done2.length+' Massnahme'+(done2.length===1?'':'n')+' · offen: '+open.length+'</span>'\n"
    "}\n"
    "function moduleHint(){toast('Die Einweisungssoftware läuft vorerst als eigenständiges Modul und wird zu einem späteren Zeitpunkt angebunden.','Modul Einweisungen')}\n"
    "document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSidebar()})\n"
    "window.addEventListener('beforeunload',")

# ---------- Basisdatei-Konzept: geladene Datei bleibt Export-Vorlage ----------
rep("const template={", "const TEMPLATE_ORIG={")
rep("const bytes=path.endsWith('.bin')?Uint8Array.from(atob(content),c=>c.charCodeAt(0)):utf8.encode(content)",
    "const bytes=content&&typeof content==='object'&&content.b64?Uint8Array.from(atob(content.b64),c=>c.charCodeAt(0)):path.endsWith('.bin')?Uint8Array.from(atob(content),c=>c.charCodeAt(0)):utf8.encode(content)")
rep("function workbook({a,m},day){", baseparts_js + "\n" + cellpatch_js + "\nfunction workbook({a,m},day){")
rep("const key='xl/worksheets/sheet'+num+'.xml',table='xl/tables/table'+num+'.xml'",
    "const key=ASGS_PATHS[num-1],table='xl/tables/table'+num+'.xml'")
rep("if(task)parts['xl/calcChain.xml']=", "if(task&&parts['xl/calcChain.xml'])parts['xl/calcChain.xml']=")
rep("Bitte eine ASGS-Datei im Format .xlsx bis 25 MB wählen.", "Bitte eine Excel-Datei (.xlsx) bis 25 MB wählen.")
rep(" return {data,people:[...people,'Andere'],warnings,urgent,sharing,arch}",
    " return {data,people:[...people,'Andere'],warnings,urgent,sharing,arch,parts:await readBaseParts(file,buffer),"
    "s1:sheets.get('sicherheitsanliegen'),s2:sheets.get('massnahmen'),hasBU:sheets.has('bu und beinaheereignisse')}")
rep("const baseline=template['xl/sharedStrings.xml']\nconst sheetBase=[template['xl/worksheets/sheet1.xml'],template['xl/worksheets/sheet2.xml']]",
    "const ORIG_SHEETS=[TEMPLATE_ORIG['xl/worksheets/sheet1.xml'],TEMPLATE_ORIG['xl/worksheets/sheet2.xml']]\n"
    "let template={...TEMPLATE_ORIG},baseline=TEMPLATE_ORIG['xl/sharedStrings.xml'],sheetBase=[...ORIG_SHEETS]\n"
    "let ASGS_PATHS=['xl/worksheets/sheet1.xml','xl/worksheets/sheet2.xml'],combo=false")
rep("sheetBase.forEach((s,i)=>template['xl/worksheets/sheet'+(i+1)+'.xml']=s.replace('PERSON_LIST',()=>excelText(list)))",
    "sheetBase.forEach((s,i)=>template[ASGS_PATHS[i]]=s.replace('PERSON_LIST',()=>excelText(list)))")

# Nur Inhalt verändern: Zellreplacer mit Vergleich zum vorhandenen Wert
rep(" const parts={...template}\n const due=r=>", " const parts={...template}\n const _sst=parseSST(template)\n const ov=cell=>{const m=String(cell).match(/^<c r=\"[^\"]*\"([^>]*?)(?:\\/>|>([\\s\\S]*?)<\\/c>)$/)||[];return oldValue({attrs:m[1]||'',body:m[2]||''},_sst)}\n const due=r=>")
rep("     if(n===3&&['B',task?'E':'F'].includes(col))return cell.replace(/<v>\\d+<\\/v>/,'<v>'+(col==='B'?rows.length:flagged)+'</v>')\n", "     if(n===3&&['B',task?'E':'F'].includes(col)){const nv=String(col==='B'?rows.length:flagged);return cell.replace(/<v>(\\d+)<\\/v>/,(m,d)=>d===nv?m:'<v>'+nv+'</v>')}\n")
rep("       return cell.replace(/<v(?:\\/>|>.*?<\\/v>)/,'<v>'+due(r)+'</v>')\n", "       {const dv=due(r);if(ov(cell)===dv)return cell;return cell.replace(/<v(?:\\/>|>[\\s\\S]*?<\\/v>)/,dv?'<v>'+dv+'</v>':'<v/>')}\n")
rep("     if(!value)return cell\n     const start=cell.slice(0,-2)\n", "     if(!value)return ov(cell)===''?cell:'<c r=\"'+col+n+'\"'+attrs.replace(/\\s+t=\"[^\"]*\"/g,'')+'/>'\n     const start=cell.slice(0,-2)\n")
rep("     const start=cell.slice(0,-2)\n     if(dates.includes(j))return start+'><v>'+(Date.parse(value+'T00:00:00Z')/86400000+25569)+'</v></c>'\n     return start+' t=\"inlineStr\"><is><t xml:space=\"preserve\">'+excelText(value)+'</t></is></c>'\n", "     const a=attrs.replace(/\\s+t=\"[^\"]*\"/g,''),ref='<c r=\"'+col+n+'\"'+a\n     if(dates.includes(j)){const nv=Date.parse(value+'T00:00:00Z')/86400000+25569;if(ov(cell)===String(nv))return cell;return ref+'><v>'+nv+'</v></c>'}\n     if(ov(cell)===String(value))return cell\n     return ref+' t=\"inlineStr\"><is><t xml:space=\"preserve\">'+excelText(value)+'</t></is></c>'\n")

# Zellen-Ersetzung robust: Zellen können SharedString (t="s") ODER bereits Inline-Text (t="inlineStr",
# z.B. aus einem früheren App-Export) enthalten; bisheriges slice(0,-2) korrumpierte Inline-Text-Zellen.
rep("""   parts[key]=sheet.replace(/<c r="([A-M])(\\d+)"[^>]*?(?:\\/>|>.*?<\\/c>)/gs,(cell,col,n)=>{""",
    """   parts[key]=sheet.replace(/<c r="([A-M])(\\d+)"([^>]*?)(?:\\/>|>.*?<\\/c>)/gs,(cell,col,n,attrs)=>{""")
rep("""       if(n>205)return '<c r="J'+n+'" s="2" t="str">""",
    """       if(n>205)return '<c r="J'+n+'" s="'+((attrs.match(/\\bs="(\\d+)"/)||[0,'2'])[1])+'" t="str">""")

# ---------- Geteilte Datei zwischen den Modulen (gemeinsame App) ----------
bridge_js = (B / 'bridge.js').read_text(encoding='utf-8')
rep("""  const result=await readBook(file)
  begin(result,file.name)
""", """  const result=await readBook(file)
  try{result.size=file.size}catch(_){}
  begin(result,file.name)
  shareLoadedFile(await file.arrayBuffer(),file.name,fileHandle)
""")
rep("function prepareExport(){", filedb_js + "\n" + bridge_js + """\nasync function onPeerFile(buffer,name,h){
 if(!busy&&!dirty&&fileLoaded&&name===sourceName){if(h){try{rememberHandle(h);updateStatus()}catch(_){}}return true}
 if(busy)return false
 if(window.__zooExporting)return true
 if(!dirty&&fileLoaded&&name===sourceName)return true
 if(!document.body.classList.contains('landing-mode')&&!confirm('Die Datei «'+name+'» wurde im anderen Modul eingelesen. Hier ebenfalls laden? Nicht exportierte Änderungen gehen verloren.'))return false
 busy=true;document.body.inert=true
 try{
  const result=await readBook({name,size:buffer.byteLength,arrayBuffer:async()=>buffer})
  begin(result,name)
 try{if(h&&typeof h.getFile==='function'){rememberHandle(h);if(typeof updateStatus==='function')updateStatus()}}catch(_){}
  toast('Datei aus dem anderen Modul übernommen: '+db.a.length+' Anliegen und '+db.m.length+' Massnahmen')
  return true
 }catch(e){alert(e.message||'Die Datei konnte nicht geladen werden.');return false}
 finally{busy=false;document.body.inert=false}
}
function prepareExport(){""")

head = ('<!doctype html><html lang="de-CH"><head><meta charset="utf-8">'
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'self\' file:; base-uri \'none\'; form-action \'none\'; object-src \'none\'">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<meta name="theme-color" content="#063f3d">'
        '<link rel="icon" type="image/png" sizes="32x32" href="'+icg.ICON32+'">'
        '<link rel="icon" type="image/png" sizes="192x192" href="'+icg.ICON192+'">'
        '<link rel="apple-touch-icon" sizes="180x180" href="'+icg.ICON180+'">'
        '<title>Zoo Basel – Meldungen &amp; Massnahmen</title><style>' + css + '</style></head><body class="landing-mode">')

settings_js = (B / 'settings.js').read_text(encoding='utf-8')
out = (head + body + '<script>' + js + '</script><script>' + settings_js + '</script></body></html>').replace('__APP_VERSION__', APP_VERSION)
OUT.mkdir(exist_ok=True)
dst = OUT / 'ASGS_Meldungen_Massnahmen.html'
dst.write_text(out, encoding='utf-8')
print('written', dst, len(out))
