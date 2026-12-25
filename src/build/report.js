// ---------- Berichte & Statistik ----------
let repPeriod='all'
const periodLabels={all:'Alle offenen Anliegen',d30:'Meldedatum letzte 30 Tage',d90:'Meldedatum letzte 90 Tage',y:'Meldedatum dieses Jahr'}
const riskOrder=['Nicht beurteilt','Tief','Mittel','Hoch','Sehr hoch'],riskRank=v=>Math.max(0,riskOrder.indexOf(v)),riskColor=['#aebbb6','#3f9a72','#d39a2e','#c2652a','#b5453f']
const statusColor={Neu:'#44728a','In Abklärung':'#086158','Zur Sitzung':'#745990',Zugewiesen:'#9c651d'}
const ownerColors={late:'#b5453f',term:'#0b7568',none:'#c9d6d0'}
const ageColors={'0–30 Tage':'#0b7568','31–60 Tage':'#d39a2e','61–90 Tage':'#c2652a','über 90 Tage':'#b5453f'}
const dueClass={'Überfällig':'badge-red','Im Termin':'badge-mint','Termin fehlt':'badge-amber','Erledigt':'badge-neutral'}
const addDays=(iso,n)=>{const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
const ageDays=r=>r[1]?Math.max(0,Math.round((Date.parse(today()+'T12:00:00Z')-Date.parse(String(r[1]).slice(0,10)+'T12:00:00Z'))/86400000)):null
const ageText=r=>{const a=ageDays(r);return a===null?'–':a+' Tage'}
function groupBy(list,fn){const m=new Map();for(const r of list){const k=fn(r);m.set(k,(m.get(k)||0)+1)}return [...m.entries()].sort((x,y)=>y[1]-x[1])}
function repData(){
const open=db.a.filter(r=>openA(r)).filter(r=>repPeriod==='all'||(repPeriod==='y'?String(r[1]).slice(0,4)===today().slice(0,4):r[1]>=addDays(today(),-Number(repPeriod.slice(1)))))
const ids=new Set(open.map(r=>r[0]))
const tasks=db.m.filter(r=>r[8]!==done&&(!r[1]||ids.has(r[1])))
const unassigned=open.filter(r=>!linked(r[0]).length)
const high=open.filter(r=>r[8]==='Hoch'||r[8]==='Sehr hoch').length
const late=tasks.filter(r=>deadline(r)==='Überfällig').length
return {open,tasks,unassigned,high,late}
}
function sortOpen(list){return [...list].sort((x,y)=>riskRank(y[8])-riskRank(x[8])||(ageDays(y)||0)-(ageDays(x)||0))}
function sortTasks(list){const order={'Überfällig':0,'Im Termin':1,'Termin fehlt':2,'Erledigt':3};return [...list].sort((x,y)=>order[deadline(x)]-order[deadline(y)]||String(x[7]||'9999').localeCompare(String(y[7]||'9999')))}
function chartEmpty(msg){return '<div class="empty-state chart-empty"><div class="empty-state-icon">'+icon('chk')+'</div><strong>'+esc(msg)+'</strong><span>'+(repPeriod==='all'?'Sobald Anliegen im Eingang erfasst sind, erscheinen sie hier automatisch.':'Wähle den Zeitraum «Alle offenen Anliegen», um den Gesamtüberblick zu sehen.')+'</span></div>'}
function bars(rows,colorFn){if(!rows.length)return chartEmpty('Keine Daten im gewählten Zeitraum');const max=Math.max(...rows.map(r=>r[1]),1);return '<div class="bars">'+rows.map(([l,n])=>'<div class="hbar"><span class="hbar-label" title="'+esc(l)+'">'+esc(l)+'</span><div class="hbar-track"><i style="width:'+(n?Math.max(5,Math.round(n/max*100)):0)+'%;background:'+colorFn(l)+'"></i></div><b>'+n+'</b></div>').join('')+'</div>'}
function donut(rows,total){if(!total)return chartEmpty('Keine offenen Anliegen');let off=0;const seg=rows.filter(r=>r[1]>0).map(([l,n])=>{const len=n/total*100,s='<circle r="15.9155" cx="21" cy="21" fill="none" stroke="'+(statusColor[l]||'#aebbb6')+'" stroke-width="7" stroke-dasharray="'+len+' '+(100-len)+'" stroke-dashoffset="'+(-off).toFixed(3)+'" transform="rotate(-90 21 21)"><title>'+esc(l)+': '+n+'</title></circle>';off+=len;return s}).join('');return '<div class="donut-wrap"><svg viewBox="0 0 42 42" class="donut" role="img" aria-label="Offene Anliegen nach Bearbeitungsstand"><circle r="15.9155" cx="21" cy="21" fill="none" stroke="#edf2ef" stroke-width="7"/>'+seg+'<text x="21" y="21.2" text-anchor="middle" class="donut-num">'+total+'</text><text x="21" y="25.6" text-anchor="middle" class="donut-cap">offen</text></svg><div class="donut-legend">'+rows.map(([l,n])=>'<div><i style="background:'+(statusColor[l]||'#aebbb6')+'"></i><span>'+esc(l)+'</span><b>'+n+'</b></div>').join('')+'</div></div>'}
function ownerChart(tasks){if(!tasks.length)return chartEmpty('Keine offenen Massnahmen');const m=new Map();for(const t of tasks){const o=zbLabel(t[5])||'Nicht angegeben',s=m.get(o)||{o,late:0,term:0,none:0,total:0};s.total++;const d=deadline(t);if(d==='Überfällig')s.late++;else if(d==='Termin fehlt')s.none++;else s.term++;m.set(o,s)}const rows=[...m.values()].sort((x,y)=>y.total-x.total),max=Math.max(...rows.map(r=>r.total));return '<div class="bars">'+rows.map(s=>'<div class="hbar"><span class="hbar-label" title="'+esc(s.o)+'">'+esc(s.o)+'</span><div class="hbar-track"><span class="stack" style="width:'+Math.max(6,Math.round(s.total/max*100))+'%"><i style="flex:'+s.late+';background:'+ownerColors.late+'"></i><i style="flex:'+s.term+';background:'+ownerColors.term+'"></i><i style="flex:'+s.none+';background:'+ownerColors.none+'"></i></span></div><b>'+s.total+'</b></div>').join('')+'</div><div class="chart-legend"><span><i style="background:'+ownerColors.late+'"></i>Überfällig</span><span><i style="background:'+ownerColors.term+'"></i>Im Termin</span><span><i style="background:'+ownerColors.none+'"></i>Termin fehlt</span></div>'}
function reportToolbar(){return '<div class="filter-bar report-filter"><div class="search-box report-search">'+icon('r')+'<span>Offene Sicherheitsanliegen · Stand '+date(today())+'</span></div><select aria-label="Zeitraum" onchange="repPeriod=this.value;reportRefresh()">'+Object.entries(periodLabels).map(([v,l])=>'<option value="'+v+'"'+(repPeriod===v?' selected':'')+'>'+l+'</option>').join('')+'</select><span class="muted report-hint">Der Bericht wird aus der geöffneten Excel-Datei erstellt.</span></div>'}
function reportRefresh(){const el=$('#report-body');if(el)el.innerHTML=reportBody()}
function reportBody(){
const {open,tasks,unassigned,high,late}=repData()
const cards=[['Offene Anliegen',open.length,'teal','a'],['Nicht zugewiesen',unassigned.length,'lavender','send'],['Hohes / sehr hohes Risiko',high,'red','t'],['Überfällige Massnahmen',late,'amber','t']]
const catRows=groupBy(open,r=>r[5]||'Ohne Kategorie')
const statusRows=['Neu','In Abklärung','Zur Sitzung','Zugewiesen'].map(v=>[v,open.filter(r=>r[10]===v).length])
const riskRows=[...riskOrder].reverse().map(v=>[v,open.filter(r=>r[8]===v).length])
const ages=[['0–30 Tage',0],['31–60 Tage',0],['61–90 Tage',0],['über 90 Tage',0]];open.forEach(r=>{const d=ageDays(r)||0;ages[d<=30?0:d<=60?1:d<=90?2:3][1]++})
const list=sortOpen(open),tl=sortTasks(tasks)
return '<section class="stat-grid report-cards">'+cards.map(([l,n,tone,i])=>'<div class="stat-card"><span class="stat-icon '+tone+'">'+icon(i)+'</span><span class="stat-copy"><span>'+l+'</span><strong>'+n+'</strong></span></div>').join('')+'</section>'
+'<div class="report-grid">'
+'<section class="panel chart-panel"><div class="panel-heading"><div><h2>Offene Anliegen nach Kategorie</h2><p>'+periodLabels[repPeriod]+' · '+open.length+' Anliegen</p></div></div>'+bars(catRows,()=>'#0b7568')+'</section>'
+'<section class="panel chart-panel"><div class="panel-heading"><div><h2>Nach Bearbeitungsstand</h2><p>Status im Eingang bzw. bei den Massnahmen</p></div></div>'+donut(statusRows,open.length)+'</section>'
+'<section class="panel chart-panel"><div class="panel-heading"><div><h2>Nach Risikostufe</h2><p>Gemäss Gefährdungsmatrix (W × S)</p></div></div>'+bars(riskRows,v=>riskColor[riskRank(v)])+'</section>'
+'<section class="panel chart-panel"><div class="panel-heading"><div><h2>Alter der offenen Anliegen</h2><p>Tage seit dem Meldedatum</p></div></div>'+bars(ages,v=>ageColors[v])+'</section>'
+'</div>'
+'<section class="panel chart-panel"><div class="panel-heading"><div><h2>Offene Massnahmen nach Zuständigkeit</h2><p>'+tasks.length+' offene Massnahmen · '+late+' überfällig</p></div></div>'+ownerChart(tasks)+'</section>'
+'<section class="panel report-table"><div class="panel-heading report-table-head"><div><h2>Offene Anliegen ('+list.length+')</h2><p>Sortiert nach Risikostufe, bei gleicher Stufe nach Alter</p></div><button class="text-button" onclick="go(\'a\')">Im Eingang anzeigen</button></div><div class="table-wrap"><table><thead><tr><th>ID</th><th>Bereich / Anliegen</th><th>Kategorie</th><th>Risiko</th><th>Status</th><th>Alter</th><th>Massnahmen</th></tr></thead><tbody>'+listRows(list)+'</tbody></table></div></section>'
+'<section class="panel report-table"><div class="panel-heading report-table-head"><div><h2>Offene Massnahmen mit Termin ('+tl.length+')</h2><p>Überfällige zuerst, danach nach Termin</p></div><button class="text-button" onclick="go(\'m\')">In Massnahmen anzeigen</button></div><div class="table-wrap"><table><thead><tr><th>ID</th><th>Aufgabe / Massnahme</th><th>Anliegen</th><th>Priorität</th><th>Zuständig</th><th>Status</th><th>Termin</th><th>Überwachung</th></tr></thead><tbody>'+taskRows(tl)+'</tbody></table></div></section>'
}
function listRows(list){
if(!list.length)return '<tr class="empty-row"><td colspan="7"><div class="empty-state"><div class="empty-state-icon">'+icon('chk')+'</div><strong>Keine offenen Anliegen</strong><span>Im gewählten Zeitraum sind keine Sicherheitsanliegen offen.</span></div></td></tr>'
return list.map(r=>{const age=ageDays(r),t=linked(r[0]),o=t.filter(x=>x[8]!==done).length
return '<tr tabindex=0 data-id="'+esc(r[0])+'" onclick="edit(\'a\',this.dataset.id)" onkeydown="if(event.key===\'Enter\'&&event.target===this)this.click()"><td><span class="person-number">'+esc(r[0])+'</span></td><td class="subject" title="'+esc(r[6])+'"><strong>'+esc(r[4])+'</strong><small class="snippet">'+esc(r[6])+'</small></td><td>'+esc(r[5]||'–')+'</td><td>'+(r[8]?risk(r[8]):'–')+'</td><td>'+badge(r[10])+'</td><td class="num'+(age!==null&&age>90?' danger-text':'')+'">'+ageText(r)+'</td><td class="num">'+o+' offen · '+t.length+'</td></tr>'}).join('')}
function taskRows(list){
if(!list.length)return '<tr class="empty-row"><td colspan="8"><div class="empty-state"><div class="empty-state-icon">'+icon('chk')+'</div><strong>Keine offenen Massnahmen</strong><span>Zu den ausgewählten Anliegen sind keine Massnahmen offen.</span></div></td></tr>'
return list.map(r=>'<tr tabindex=0 data-id="'+esc(r[0])+'" onclick="edit(\'m\',this.dataset.id)" onkeydown="if(event.key===\'Enter\'&&event.target===this)this.click()"><td><span class="person-number">'+esc(r[0])+'</span></td><td class="subject" title="'+esc(r[2])+'"><strong>'+esc(r[2])+'</strong><small class="snippet">'+esc(r[3]||'')+'</small></td><td>'+(r[1]?'<button class="text-button" data-source="'+esc(r[1])+'" onclick="event.stopPropagation();edit(\'a\',this.dataset.source)">'+esc(r[1])+'</button>':'<span class="muted">Nicht verknüpft</span>')+'</td><td>'+(r[4]?risk(r[4]):'–')+'</td><td>'+(r[5]?person(r[5]):'<span class="muted">–</span>')+'</td><td>'+badge(r[8])+'</td><td>'+esc(date(r[7]))+'</td><td><span class="badge '+(dueClass[deadline(r)]||'badge-neutral')+'">'+deadline(r)+'</span></td></tr>').join('')}
function reportSummary(){
const {open,tasks,unassigned,high,late}=repData()
const cats=groupBy(open,r=>r[5]||'Ohne Kategorie').map(([l,n])=>l+': '+n).join(' · ')
const rk=[...riskOrder].reverse().filter(v=>open.some(r=>r[8]===v)).map(v=>v+': '+open.filter(r=>r[8]===v).length).join(' · ')
return ['Bericht offene Sicherheitsanliegen – Zoo Basel','Stand '+date(today())+' · '+periodLabels[repPeriod],'Offene Anliegen: '+open.length+' (nicht zugewiesen: '+unassigned.length+')','Hohes / sehr hohes Risiko: '+high,'Offene Massnahmen: '+tasks.length+' (überfällig: '+late+')','Nach Kategorie: '+(cats||'–'),'Nach Risiko: '+(rk||'–')].join('\n')
}
async function copyReport(){const t=reportSummary();try{await navigator.clipboard.writeText(t);toast('Die Zusammenfassung kann jetzt eingefügt werden.','Bericht kopiert')}catch(e){const a=document.createElement('textarea');a.value=t;a.setAttribute('aria-hidden','true');document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e2){}a.remove();ok?toast('Die Zusammenfassung kann jetzt eingefügt werden.','Bericht kopiert'):toast('Kopieren ist in diesem Browser nicht erlaubt. Nutze «Drucken / PDF» oder «Bericht als CSV».','Kopieren nicht möglich')}}
function printReport(){window.print()}
function saveFile(content,type,name){const b=document.createElement('a');b.href=URL.createObjectURL(new Blob([content],{type:type}));b.download=name;b.hidden=true;document.body.append(b);b.click();b.remove();setTimeout(()=>URL.revokeObjectURL(b.href),3000)}
function reportCsv(){
const {open,tasks,unassigned,high,late}=repData()
const q=v=>'"'+String(v===null||v===undefined?'':v).replaceAll('"','""')+'"',safe=v=>/^[=+@-]/.test(String(v===null||v===undefined?'':v))?"'"+v:v,line=r=>r.map(v=>q(safe(v))).join(';')
const list=sortOpen(open),tl=sortTasks(tasks)
const rows=[['Zoo Basel – Bericht offene Sicherheitsanliegen'],['Stand',date(today())],['Zeitraum',periodLabels[repPeriod]],[],['Kennzahlen'],['Offene Anliegen',open.length],['Nicht zugewiesen (Eingang)',unassigned.length],['Hohes oder sehr hohes Risiko',high],['Offene Massnahmen',tasks.length],['Überfällige Massnahmen',late],[],['Offene Anliegen nach Kategorie'],...groupBy(open,r=>r[5]||'Ohne Kategorie'),[],['Offene Anliegen nach Risikostufe'],...[...riskOrder].reverse().map(v=>[v,open.filter(r=>r[8]===v).length]),[],['Offene Anliegen – Detail'],[...labels.a,'Alter'],...list.map(r=>{const c=[...r.slice(0,11),ageText(r)];c[3]=zbLabel(c[3]);return c}),[],['Offene Massnahmen – Detail'],labels.m,...tl.map(r=>{const c=r.slice(0,13);c[9]=deadline(r);c[5]=zbLabel(c[5]);return c})]
saveFile('\ufeff'+rows.map(line).join('\r\n'),'text/csv;charset=utf-8','ASGS_Bericht_offene_Anliegen_'+today()+'.csv')
toast('Der Bericht wurde als CSV-Datei gespeichert und lässt sich in Excel öffnen.','Bericht exportiert')
}
