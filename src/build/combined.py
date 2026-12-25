"""Baut die gemeinsame App 'Sicherheitssoftware_Zoo_Basel.html' aus den beiden Modulen.
Die Module werden zuerst frisch gebaut (build.py, build_bu.py) und dann unverändert
(jeweils in einem eigenen, isolierten iframe) in eine gemeinsame Hülle eingebettet.
Der Modulwechsel läuft über den Sidebar-Bereich «Weitere Module» jedes Moduls."""
import pathlib, subprocess, sys, re, json, os
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import icon_gen as icg

B = pathlib.Path(__file__).resolve().parent
OUT = pathlib.Path(os.environ.get('ZOO_OUT') or B.parent / 'output'); OUT.mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(B))
import version as VER

for script in ('build.py', 'build_bu.py'):
    subprocess.run([sys.executable, str(B / script)], check=True)

asgs = (OUT / 'ASGS_Meldungen_Massnahmen.html').read_text(encoding='utf-8')
bu = (OUT / 'Ereignisprotokoll_Berufsunfaelle.html').read_text(encoding='utf-8')
# Die Module werden nur als Bestandteil der gemeinsamen App ausgeliefert
WORK = B / 'work'; WORK.mkdir(exist_ok=True)
(WORK / 'ASGS_Meldungen_Massnahmen.html').write_text(asgs, encoding='utf-8')
(WORK / 'Ereignisprotokoll_Berufsunfaelle.html').write_text(bu, encoding='utf-8')
(OUT / 'ASGS_Meldungen_Massnahmen.html').unlink(missing_ok=True)
(OUT / 'Ereignisprotokoll_Berufsunfaelle.html').unlink(missing_ok=True)

SHIELD = '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>'
SVG_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'
IC_ASGS = SVG_OPEN + SHIELD + '<path d="m9 12 2 2 4-4"/></svg>'
IC_BU = SVG_OPEN + SHIELD + '<path d="M12 8.5v7M8.5 12h7"/></svg>'
IC_GUIDE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'

GUIDE_BTN = ('<button class="nav-item nav-muted" onclick="moduleHint()" title="Modul separat, noch nicht angebunden">'
             '<span class="nav-icon">' + IC_GUIDE + '</span><span>Einweisungen</span><span class="coming-soon">später</span></button>')

MODULE_CSS = ('<style>.nav-item.mod-link{color:#e4f4ec;font-size:13px;gap:9px;padding:11px 9px}'
              '.nav-item.mod-link .mod-go{margin-left:auto;display:inline-flex;flex:0 0 16px;color:#bcead3;opacity:.85;transition:transform .18s}'
              '.nav-item.mod-link .mod-go svg{width:16px;height:16px}'
              '.nav-item.mod-link span{white-space:nowrap}'
              '.nav-item.mod-link:hover{background:rgba(188,234,211,.12);color:#fff}'
              '.nav-item.mod-link:hover .mod-go,.nav-item.mod-link:focus-visible .mod-go{transform:translateX(2px);opacity:1}'
              '.link-button.landing-mod-link{color:#0f6a5d;font-weight:650}'
              '.link-button.landing-mod-link:hover{color:#063f3d}'
              '.zb-ver{display:flex;align-items:center;gap:7px;width:calc(100% - 18px);margin:10px 9px 0;padding:9px 9px 0;border:0;border-top:1px solid rgba(188,234,211,.16);background:none;'
              'color:#9cc4b8;font:500 12px/1.3 Inter,system-ui,sans-serif;text-align:left;cursor:pointer}'
              '.zb-ver:hover,.zb-ver:focus-visible{color:#e4f4ec}'
              '.zb-ver-dot{flex:0 0 7px;height:7px;border-radius:50%;background:#6fb79c}'
              '.zb-ver.stale{color:#f3c98b}.zb-ver.stale .zb-ver-dot{background:#e0a84e}'
              '</style>')
MODULE_JS = ('<script>function openModule(m){if(window.parent===window)return;'
             'try{window.parent.postMessage({type:"zoo-switch-module",module:m},"*")}catch(e){'
             'try{window.parent.switchModule(m)}catch(e2){}}}'
             'function zbVerUI(){var el=document.getElementById("zbVer");if(!el)return;'
             'function go(){try{window.parent.postMessage({type:"zoo-check-update"},"*")}catch(e){}}'
             'el.addEventListener("click",go);el.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();go()}});'
             'window.addEventListener("message",function(e){var d=e.data;if(!d||typeof d!=="object"||d.type!=="zoo-version")return;'
             'var t=document.getElementById("zbVerTxt");if(!t)return;'
             't.textContent="Version "+d.version+(d.fileOutdated?" · Programmdatei "+d.fileVer:"");'
             'el.classList.toggle("stale",!!d.fileOutdated);'
             'el.title=d.fileOutdated?"Die Programmdatei auf dem PC ("+d.fileVer+") ist älter als die laufende Version "+d.version+". Beim nächsten Update die neue Datei über die alte kopieren. Klicken für Update-Prüfung.":"Klicken, um bei GitHub nach einer neuen Version zu suchen"})}'
             'if(document.readyState!=="loading")zbVerUI();else document.addEventListener("DOMContentLoaded",zbVerUI);</script>')


def module_nav(target, icon, label, title):
    return ('<button class="nav-item mod-link" data-module="' + target + '" onclick="openModule(\'' + target + '\')" title="' + title + '">'
            '<span class="nav-icon">' + icon + '</span><span>' + label + '</span>'
            '<span class="mod-go" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg></span></button>')


NAV_RE = re.compile(r'<div class="workspace-label">(?:Module|Weitere Module)</div>\s*<nav class="main-nav" aria-label="Weitere Module">.*?</nav>', re.S)
ANCHOR = '<p class="auth-note" id="autoloadNote">'


def landing_link(target, icon, label):
    return ('<p style="margin:14px 0 0"><button class="link-button landing-mod-link" data-module="' + target + '" onclick="openModule(\'' + target + '\')"'
            ' title="Zum Modul ' + label + ' wechseln">' + icon + 'Zum Modul ' + label + '</button></p>' + ANCHOR)


def patch(html, name, nav_html, target, icon, label, label_old=None, label_new=None):
    hits = NAV_RE.findall(html)
    assert len(hits) == 1, f'{name}: {len(hits)} Modul-Nav-Blöcke'
    html = NAV_RE.sub(lambda m: nav_html, html, count=1)
    assert html.count(ANCHOR) == 1, f'{name}: {html.count(ANCHOR)} Landing-Anker'
    html = html.replace(ANCHOR, landing_link(target, icon, label), 1)
    if label_old:
        assert html.count(label_old) == 1, f'{name}: Label {label_old}'
        html = html.replace(label_old, label_new, 1)
    assert html.count('</head>') == 1 and html.count('</body></html>') == 1
    html = html.replace('</head>', MODULE_CSS + '</head>', 1).replace('</body></html>', MODULE_JS + '</body></html>', 1)
    return html


VER_BTN = ('<button type="button" class="zb-ver" id="zbVer" title="Klicken, um bei GitHub nach einer neuen Version zu suchen">'
           '<span class="zb-ver-dot" aria-hidden="true"></span><span id="zbVerTxt">Version wird angezeigt …</span></button>')
asgs = patch(asgs, 'ASGS',
             '<div class="workspace-label">Weitere Module</div><nav class="main-nav" aria-label="Weitere Module">'
             + module_nav('bu', IC_BU, 'Ereignisprotokoll', 'Zum Modul Ereignisprotokoll Berufsunfälle wechseln')
             + GUIDE_BTN + '</nav>' + VER_BTN,
             'bu', IC_BU, 'Ereignisprotokoll',
             '<div class="workspace-label">Arbeitsbereich</div>', '<div class="workspace-label">Meldungen &amp; Massnahmen</div>')
bu = patch(bu, 'BU',
           '<div class="workspace-label">Weitere Module</div><nav class="main-nav" aria-label="Weitere Module">'
           + module_nav('asgs', IC_ASGS, 'Meldungen &amp; Massnahmen', 'Zum Modul Meldungen & Massnahmen wechseln')
           + GUIDE_BTN + '</nav>' + VER_BTN,
           'asgs', IC_ASGS, 'Meldungen &amp; Massnahmen')

DEFAULT = 'asgs'
DEFAULT_MODULE_LABEL = 'Meldungen &amp; Massnahmen'


def js_str(s):
    return json.dumps(s, ensure_ascii=False).replace('<', '\\u003c').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')


PROG_NAME = 'Sicherheitssoftware_Zoo_Basel.html'


def _upd_ui():
    """Update-Oberfläche der Hülle. Update-Ablauf wie im Projekt «Arbeitskleider»:
    1) Neue Version verfügbar -> Hinweis -> Installation (ersetzt die App im Browser).
    2) Ist die laufende Version neuer als die Programmdatei auf dem PC, geht nach dem
       Start automatisch ein Fenster auf: «Speicherort wählen & Datei ersetzen» öffnet
       den Speicherdialog (showSaveFilePicker) – die bisherige HTML-Datei wird
       überschrieben, die Excel-Datei bleibt unverändert. Ohne File System Access
       API (Firefox) wird die neue Programmdatei heruntergeladen."""
    js = r'''<script>(function(){if(window.__UPDATING&&(window.__UPDATING!==APP_VERSION||window.__ZB_UI))return;window.__ZB_UI=1;
var PN=__PN__;
function zbDatum(){var m=document.querySelector('meta[name="zb-datum"]');return m?String(m.content||""):""}
function zbEl(){return document.getElementById("zbUpd")}function zbMsg(t){var U=zbEl(),s=U&&U.querySelector("small");if(s)s.textContent=t}
function zbNote(t){var U=zbEl();if(!U)return;U.innerHTML="";var d=document.createElement("div"),x=document.createElement("button");
d.innerHTML="<b></b><small></small>";d.querySelector("b").textContent=t;d.querySelector("small").textContent="Aktuelle Version: "+UPDATER.ver();
x.className="x";x.textContent="\u00d7";x.title="Schliessen";x.onclick=function(){U.classList.remove("show")};
U.append(d,x);U.classList.add("show");clearTimeout(window.__ZB_NT);window.__ZB_NT=setTimeout(function(){var s2=zbEl();if(s2&&!s2.querySelector("button:not(.x)"))s2.classList.remove("show")},6000)}
window.__zbNote=zbNote;window.__zbSendVer=function(){try{sendVerAll()}catch(e){}};
function zbRed(o,t){var em=o.querySelector("em");em.style.cssText="display:block;margin:6px 0 2px;color:#b3261e;font-style:normal;font-weight:600";em.textContent=t}
function showUpd(j){var U=zbEl();if(!U)return;U.innerHTML="";var d=document.createElement("div"),b=document.createElement("button"),x=document.createElement("button");
d.innerHTML="<b></b><small></small><em></em>";d.querySelector("b").textContent="Version "+j.version+" verfügbar";
zbRed(d,"Die neue Version ersetzt die bestehende App im Browser. Ihre Excel-Datei bleibt unverändert.");
d.querySelector("small").textContent="Installiert: "+UPDATER.ver()+" · neu vom "+j.datum;
b.textContent="Jetzt installieren";
b.onclick=function(){if(!confirm("Update auf Version "+j.version+" installieren?\n\nDie neue Version ersetzt die bestehende App im Browser. Die Excel-Datei bleibt unverändert."))return;b.disabled=true;b.textContent="Wird geladen …";
UPDATER.check().then(function(nj){return UPDATER.install(nj)}).catch(function(e){b.disabled=false;b.textContent="Jetzt installieren";zbMsg("Update fehlgeschlagen: "+(e&&e.message||e))})};
x.className="x";x.textContent="\u00d7";x.title="Schliessen";x.onclick=function(){U.classList.remove("show");try{localStorage.setItem("zb_sw_updshown",j.version)}catch(e){}};
U.append(d,b,x);U.classList.add("show")}
window.__zbShowUpd=showUpd;
function autoUpd(){try{if(!UPDATER.autoEnabled())return;if(Date.now()-UPDATER.lastCheck()<20*3600e3)return;
UPDATER.check().then(function(j){if(j.neu&&j.version!==(()=>{try{return localStorage.getItem("zb_sw_updshown")}catch(e){return null}})())showUpd(j)}).catch(function(){})}catch(e){}}
function sendInfo(){var m={type:"zoo-update-info",version:UPDATER.ver(),datum:zbDatum(),datei:PN,fileVer:UPDATER.fileVer()||"",fileOutdated:!!UPDATER.fileOutdated(),auto:UPDATER.autoEnabled(),lastCheck:UPDATER.lastCheck()};for(var k in window.ZB_MODS){try{window.ZB_MODS[k].contentWindow.postMessage(m,"*")}catch(e){}}}
window.__zbSendInfo=sendInfo;
/* ---------- Programmdatei auf dem PC ersetzen (Ablauf wie «Arbeitskleider») ---------- */
function zbDl(){var a=document.createElement("a"),u=URL.createObjectURL(new Blob([UPDATER.currentHtml()],{type:"text/html"}));
a.href=u;a.download=PN;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},30000);
zbNote("Neue Programmdatei heruntergeladen – ersetzen Sie damit die bisherige "+PN+" im Tool-Ordner. Die Excel-Datei bleibt unverändert.")}
function zbOpts(){return {suggestedName:PN,types:[{description:"HTML-Programmdatei",accept:{"text/html":[".html"]}}]}}
function zbPick(startIn){var o=zbOpts();if(startIn)o.startIn=startIn;var p;try{p=window.showSaveFilePicker(o)}catch(e){p=window.showSaveFilePicker(zbOpts())}p.catch(function(){});return p}
function zbReplaced(h){try{UPDATER.markFile(UPDATER.ver())}catch(e){}
try{sendVerAll()}catch(e){}sendInfo();
zbNote("Programmdatei «"+h.name+"» ersetzt (Version "+UPDATER.ver()+"). Die Excel-Datei bleibt unverändert.")}
async function zbWrite(h,html){var w=await h.createWritable();await w.write(html);await w.close()}
async function saveProgram(b){if(!window.showSaveFilePicker){zbDl();return}var old=b?b.textContent:"";var p=zbPick("desktop");
if(b){b.disabled=true;b.textContent="Speicherort wird gewählt …"}
try{var h;try{h=await p}catch(e){if(e&&e.name==="AbortError")return;throw e}if(b)b.textContent="Datei wird geschrieben …";
await zbWrite(h,UPDATER.currentHtml());zbReplaced(h)}catch(e){if(b){b.disabled=false;b.textContent=old}zbNote("Programmdatei nicht ersetzt: "+(e&&e.message||e))}}
function showFileUpd(){var U=zbEl();if(!U||U.classList.contains("show"))return;U.innerHTML="";
var d=document.createElement("div"),b=document.createElement("button"),s=document.createElement("button"),x=document.createElement("button");
d.innerHTML="<b></b><small></small><em></em>";d.querySelector("b").textContent="Neue Version "+UPDATER.ver()+" ist aktiv";
zbRed(d,"Bitte den Speicherort des Tools wählen: Die bisherige Programmdatei auf dem PC ("+(UPDATER.fileVer()||"älter")+") wird durch die neue Version "+UPDATER.ver()+" ersetzt. Die Excel-Datei bleibt unverändert.");
d.querySelector("small").textContent="Dafür öffnet sich der Speicherdialog – die bisherige "+PN+" im Tool-Ordner wählen und «Ersetzen» bestätigen.";
b.textContent=window.showSaveFilePicker?"Speicherort wählen & Datei ersetzen":"Programmdatei herunterladen";
b.onclick=function(){saveProgram(b)};
s.className="x";s.type="button";s.textContent="Später";s.onclick=function(){U.classList.remove("show")};
x.className="x";x.textContent="\u00d7";x.title="Schliessen";x.onclick=function(){U.classList.remove("show")};
U.append(d,b,s,x);U.classList.add("show")}
window.__zbFileUpd=showFileUpd;
function fileUpd(){try{if(!UPDATER.fileOutdated())return;if(localStorage.getItem("zb_sw_fileshown")===UPDATER.ver())return;localStorage.setItem("zb_sw_fileshown",UPDATER.ver())}catch(e){}setTimeout(showFileUpd,1400)}
window.addEventListener("load",function(){setTimeout(function(){try{UPDATER.ok()}catch(e){}},2500);setTimeout(fileUpd,3200)});
setTimeout(autoUpd,1500);
window.addEventListener("message",function(e){var d=e.data;if(!d||typeof d!=="object")return;
if(d.type==="zoo-get-update"){sendInfo();return}
if(d.type==="zoo-set-auto"){UPDATER.setAuto(!!d.auto);sendInfo();return}
if(d.type==="zoo-get-program-html"){for(var k in window.ZB_MODS){if(window.ZB_MODS[k].contentWindow===e.source){try{window.ZB_MODS[k].contentWindow.postMessage({type:"zoo-program-html",html:UPDATER.currentHtml()},"*")}catch(err){}}}return}
if(d.type==="zoo-program-download"){zbDl();return}
if(d.type==="zoo-program-done"){try{UPDATER.markFile(UPDATER.ver())}catch(err){}try{sendVerAll()}catch(err){}sendInfo();return}
if(d.type!=="zoo-check-update")return;
if(window.__ZB_CHECKING)return;window.__ZB_CHECKING=1;zbNote("Update-Prüfung läuft …");
UPDATER.check().then(function(j){window.__ZB_CHECKING=0;sendVerAll();sendInfo();if(j.neu)showUpd(j);else zbNote("Sie verwenden bereits die neueste Version "+UPDATER.ver()+".")}).catch(function(err){window.__ZB_CHECKING=0;sendInfo();zbNote("Update-Prüfung nicht möglich: "+(err&&err.message||err))})});
})();</script>'''
    js = js.replace('__PN__', js_str(PROG_NAME))
    assert js.count('</script') == 1 and js.endswith('</script>') and '<!--' not in js, 'UPDATE_UI enthält ein abschliessendes Skript-Tag'
    return js


UPDATE_UI = _upd_ui()

shell_css = ('html,body{margin:0;height:100%;background:#063f3d;overflow:hidden}'
             'iframe.mod{position:fixed;inset:0;width:100%;height:100%;border:0;background:#f2f6f3;visibility:hidden}'
             'iframe.mod.on{visibility:visible}'
             '#splash{position:fixed;inset:0;z-index:9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;'
             'background:#063f3d;color:#fff;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;transition:opacity .25s ease}'
             '#splash img{width:76px;height:76px;margin-bottom:10px;filter:drop-shadow(0 8px 18px rgba(0,0,0,.35))}'
             '#splash strong{font-size:22px;font-weight:750;letter-spacing:.2px}'
             '#splash span{font-size:13px;color:#bcead3;letter-spacing:1.4px;text-transform:uppercase}'
             '#splash small{margin-top:18px;font-size:12px;color:#83aaa0}'
             '#splash .bar{width:160px;height:3px;border-radius:3px;background:rgba(188,234,211,.18);overflow:hidden;margin-top:22px}'
             '#splash .bar i{display:block;height:100%;width:40%;background:#bcead3;border-radius:3px;animation:ld 1s ease-in-out infinite}'
             '@keyframes ld{0%{transform:translateX(-110%)}100%{transform:translateX(410%)}}'
             '#zbUpd{position:fixed;right:14px;bottom:14px;z-index:99998;display:none;align-items:center;gap:12px;max-width:min(760px,calc(100vw - 28px));box-sizing:border-box;background:#fff;color:#063f3d;'
             'border:1px solid #bfe0d3;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.22);padding:10px 12px;font:13px/1.35 Inter,system-ui,Segoe UI,Roboto,sans-serif}'
             '#zbUpd.show{display:flex}'
             '#zbUpd button{background:#063f3d;color:#fff;border:0;border-radius:7px;padding:7px 12px;font:600 13px Inter,system-ui,sans-serif;cursor:pointer}'
             '#zbUpd button.x{background:none;color:#7a8f8a;padding:2px 6px;font-size:13px;font-weight:500}'
             '#zbUpd button.x[title=Schliessen]{font-size:17px;padding:2px 6px}'
             '#zbUpd button:disabled{opacity:.7;cursor:default}'
             '#zbUpd small{display:block;color:#5d726d;font-size:12px}')

shell_js = (
    '(function(){'
    'if(window.__UPDATING&&(window.__UPDATING!==APP_VERSION||window.__ZB_STARTED))return;window.__ZB_STARTED=1;'
    'var me=document.currentScript,own=[];for(var el=me&&me.previousElementSibling;el&&(el.id==="stage"||el.id==="splash"||el.id==="zbUpd");el=el.previousElementSibling)own.push(el);'
    'var dup=document.querySelectorAll("#stage,#splash,#zbUpd"),seen={};'
    'for(var di=0;di<dup.length;di++){var dd=dup[di];if(own.length?own.indexOf(dd)<0:seen[dd.id]){dd.remove()}else{seen[dd.id]=1}}'
    'var ownStage=null;for(var oi=0;oi<own.length;oi++){if(own[oi].id==="stage")ownStage=own[oi]}'
    'var stage=ownStage||document.getElementById("stage"),splash=document.getElementById("splash"),zbOwnU=document.getElementById("zbUpd");'

    'var D={asgs:' + js_str(asgs) + ',bu:' + js_str(bu) + '};'
    'var cur="' + DEFAULT + '";try{var s=localStorage.getItem("zoo-module");if(s==="asgs"||s==="bu")cur=s}catch(e){}'
    'var mods=window.ZB_MODS={},left=2,done=false;'
    'function hideSplash(){if(done)return;done=true;if(splash){splash.style.opacity="0";setTimeout(function(){splash&&splash.remove()},260)}}'
    'function loaded(){left--;if(left<=0)hideSplash()}'
    'function sendVer(k){var f=mods[k];if(!f)return;var m={type:"zoo-version",version:UPDATER.ver(),fileVer:UPDATER.fileVer(),fileOutdated:UPDATER.fileOutdated()};'
    'try{f.contentWindow.postMessage(m,"*")}catch(e){}}'
    'function sendVerAll(){for(var k in mods)sendVer(k)}'
    'window.sendVerAll=sendVerAll;'
    'function make(k,title){var f=document.createElement("iframe");f.className="mod";f.id="m-"+k;f.title=title;f.setAttribute("aria-hidden","true");'
    'f.addEventListener("load",function(){loaded();sendVer(k);sendActive()});stage.appendChild(f);mods[k]=f}'

    'var shared=null,known={};function isAB(b){return Object.prototype.toString.call(b)==="[object ArrayBuffer]"}'
    'function keyOf(src){for(var k in mods){if(mods[k].contentWindow===src)return k}return null}'
    'function sendActive(){for(var k in mods){var f=mods[k];if(!f)continue;try{f.contentWindow.postMessage({type:"zoo-active",module:cur,active:k===cur},"*")}catch(e){}}}\n'
    'function syncTo(m){if(shared&&!known[m]&&mods[m]){try{mods[m].contentWindow.postMessage(shared,"*")}catch(e){}}}'
    'window.switchModule=function(m){if(m!=="asgs"&&m!=="bu")return;cur=m;for(var k in mods){var f=mods[k],on=k===m;'
    'f.classList.toggle("on",on);f.setAttribute("aria-hidden",on?"false":"true");if(on){f.removeAttribute("inert")}else{f.setAttribute("inert","")}}'
    'syncTo(m);sendActive();'
    'try{localStorage.setItem("zoo-module",m)}catch(e){}};'
    'function onMsg(e){var d=e.data;if(!d||typeof d!=="object")return;'
    'if(d.type==="zoo-switch-module"){switchModule(d.module);return}'
    'var k=keyOf(e.source);if(!k)return;'
    'if(d.type==="zoo-sibe-file"&&isAB(d.buffer)){shared=d;known={};known[k]=1;for(var m2 in mods){if(m2!==k)syncTo(m2)}}'
    'else if(d.type==="zoo-sibe-ack"&&shared&&d.name===shared.name){known[k]=1}'
    'else if(d.type==="zoo-sibe-handle"&&d.handle){for(var m in mods){if(m!==k){try{mods[m].contentWindow.postMessage({type:"zoo-sibe-handle",handle:d.handle},"*")}catch(err){}}}}}'
    'window.addEventListener("message",onMsg);'
    'make("asgs","Modul Meldungen & Massnahmen");make("bu","Modul Ereignisprotokoll Berufsunfälle");'
    'switchModule(cur);mods.asgs.srcdoc=D.asgs;mods.bu.srcdoc=D.bu;'
    'setTimeout(hideSplash,5000);'
    'function zbCleanup(){var all=document.querySelectorAll("#stage,#splash,#zbUpd");for(var li=0;li<all.length;li++){var le=all[li];'
    'if(le!==stage&&le!==splash&&le!==zbOwnU)le.remove()}}'
    'window.addEventListener("load",zbCleanup);window.addEventListener("pageshow",zbCleanup);'
    'setTimeout(zbCleanup,0);setTimeout(zbCleanup,400);setTimeout(zbCleanup,1500);setTimeout(zbCleanup,4000);'
    '})();')

es = lambda t: t.replace('</script', '<\\/script').replace('<!--', '<\\!--')
update_js = (B / 'lz-string.min.js').read_text(encoding='utf-8') + '\n' + (B / 'update.js').read_text(encoding='utf-8')
update_js = update_js.replace('</script', '<\\/script').replace('<!--', '<\\!--')

shell = ('<!doctype html><!-- zb_sw_state_v1 --><html lang="de-CH"><head><meta charset="utf-8">'
         '<meta name="zb-version" content="' + VER.APP_VERSION + '">'
         '<meta name="zb-datum" content="' + VER.APP_DATUM + '">'
         '<script>var APP_VERSION=' + js_str(VER.APP_VERSION) + ';' + update_js + '</script>'
         '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\'; style-src \'unsafe-inline\'; img-src data:; '
         'frame-src \'self\' data: blob:; connect-src \'self\' file: https://raw.githubusercontent.com; base-uri \'none\'; form-action \'none\'; object-src \'none\'">'
         '<meta name="viewport" content="width=device-width,initial-scale=1">'
         '<meta name="theme-color" content="#063f3d">'
         '<link rel="icon" type="image/png" sizes="32x32" href="' + icg.ICON32 + '">'
         '<link rel="icon" type="image/png" sizes="192x192" href="' + icg.ICON192 + '">'
         '<link rel="apple-touch-icon" sizes="180x180" href="' + icg.ICON180 + '">'
         '<title>Zoo Basel – Sicherheitssoftware</title><style>' + shell_css + '</style></head><body>'
         '<div id="stage"></div>'
         '<div id="splash" role="status" aria-live="polite"><img src="' + icg.ICON192 + '" alt=""><strong>Zoo Basel</strong><span>Sicherheitssoftware</span>'
         '<div class="bar"><i></i></div><small>' + DEFAULT_MODULE_LABEL + '</small></div>'
         '<div id="zbUpd" role="status" aria-live="polite"></div>'
         '<script>' + shell_js + '</script>' + UPDATE_UI + '</body></html>')

dst = OUT / 'Sicherheitssoftware_Zoo_Basel.html'
dst.write_text(shell, encoding='utf-8')
print('written', dst, round(len(shell) / 1024), 'KB (ASGS', round(len(asgs) / 1024), 'KB + BU', round(len(bu) / 1024), 'KB)')
