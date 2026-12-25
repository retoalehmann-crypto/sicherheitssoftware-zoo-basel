/* Gemeinsame Oberfläche für beide Module: roter Hinweis bei ungespeicherten Änderungen,
   Seitenleisten-Knopf «Einstellungen» und eine eigene Seite «Einstellungen» (kein Pop-up)
   mit Datenbank-, Update- und Hinweisinfos. Gleicher Code und gleiches Aussehen in
   «Meldungen & Massnahmen» und «Ereignisprotokoll».
   Update-Ablauf wie im Projekt «Arbeitskleider»: Ist die laufende Version neuer als die
   Programmdatei auf dem PC, kann diese mit «Programmdatei auf dem PC ersetzen …» über den
   Speicherdialog des Browsers an Ort und Stelle überschrieben werden (showSaveFilePicker). */
(function () {
  'use strict';
  var GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9c.7.28 1.24.9 1.24 1.65V11a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1Z"/></svg>';
  var PROGRAM_NAME = 'Sicherheitssoftware_Zoo_Basel.html';
  var CSS =
    '.zb-set-btn{display:flex;align-items:center;gap:11px;width:100%;padding:11px 12px;margin:0 0 8px;border:0;border-radius:9px;background:none;color:#cbe1d9;font:inherit;font-size:14px;cursor:pointer;text-align:left}' +
    '.zb-set-btn:hover,.zb-set-btn:focus-visible{background:rgba(188,234,211,.12);color:#fff}' +
    '.zb-set-btn.active{background:#c8ebd9;color:#0b4c40;font-weight:750}' +
    '.zb-set-btn svg{width:18px;height:18px;flex:0 0 18px;opacity:.9}' +
    '#zbDirty{display:flex;align-items:center;gap:12px;flex-wrap:wrap;position:sticky;top:0;z-index:7;margin:0;padding:11px 20px;background:#b3261e;color:#fff;' +
    'font:600 13.5px/1.35 Inter,system-ui,sans-serif;box-shadow:0 4px 14px rgba(120,20,14,.25)}' +
    '#zbDirty[hidden]{display:none}#zbDirty .dot{flex:0 0 9px;height:9px;border-radius:50%;background:#ffd2cf;animation:zbp 1.2s ease-in-out infinite}' +
    '#zbDirty span{flex:1;min-width:200px}#zbDirty small{font-weight:400;opacity:.9}' +
    '#zbDirty button{background:#fff;color:#8c1d17;border:0;border-radius:7px;padding:7px 13px;font:700 13px Inter,system-ui,sans-serif;cursor:pointer}' +
    '#zbDirty button:disabled{opacity:.6;cursor:default}' +
    '@keyframes zbp{50%{opacity:.35}}' +
    /* ---------- Einstellungsseite ---------- */
    '#zbSetPage{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));gap:18px;align-items:start}' +
    '#zbSetPage .zb-card{margin:0;padding:20px 22px 22px;color:#12352f}' +
    '#zbSetPage .panel-heading{margin-bottom:14px}' +
    '#zbSetPage .panel-heading h2{display:flex;align-items:center;gap:9px;font-size:17px}' +
    '#zbSetPage .panel-heading h2 svg{width:17px;height:17px;color:#0f6a5d;flex:0 0 17px}' +
    '#zbSetPage p{margin:0 0 12px;color:#4f6660;font-size:13.5px}' +
    '#zbSetPage .muted{color:#7d918a}' +
    '.zb-file{display:flex;align-items:center;gap:13px;padding:13px 14px;border:1px solid #dfeae5;border-radius:11px;background:#f7fbf9}' +
    '.zb-file .xl{flex:0 0 40px;height:40px;border-radius:9px;background:#ddf4ed;color:#0f6a5d;display:flex;align-items:center;justify-content:center;font:800 12px Inter,system-ui,sans-serif}' +
    '.zb-file strong{display:block;font-size:14.5px;word-break:break-all}.zb-file .st{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:#5d726d;margin-top:3px}' +
    '.zb-file .st i{width:8px;height:8px;border-radius:50%;background:#9aa9a4}.zb-file .st.ok i{background:#1f9d55}.zb-file .st.warn i{background:#d9822b}' +
    '.zb-kv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 18px;margin:14px 0 12px}' +
    '.zb-kv div{min-width:0}.zb-kv dt{font-size:11.5px;color:#7d918a;font-weight:600}.zb-kv dd{margin:2px 0 0;font-size:13.5px;word-break:break-word}' +
    '.zb-row{display:flex;gap:9px;flex-wrap:wrap;margin:4px 0 12px}' +
    '.zb-btn{display:inline-flex;align-items:center;gap:8px;border:1px solid #cfe0d8;background:#fff;color:#0f5a4f;border-radius:8px;padding:9px 13px;font:600 13px Inter,system-ui,sans-serif;cursor:pointer}' +
    '.zb-btn:hover{background:#eff8f3}.zb-btn.pri{background:#063f3d;border-color:#063f3d;color:#fff}.zb-btn.pri:hover{background:#0a524d}.zb-btn svg{width:15px;height:15px}' +
    '.zb-btn:disabled{opacity:.65;cursor:default}' +
    '.zb-note{margin:10px 0 12px;padding:10px 12px;border-radius:9px;background:#fff7e8;border:1px solid #f0dfb8;color:#6b5320;font-size:12.5px}' +
    '.zb-note.ok{background:#eef8f2;border-color:#cfe9da;color:#2f5e48}' +
    '.zb-note[hidden]{display:none}' +
    '.zb-dirfile{margin-top:12px}.zb-dirfile .xl.dir svg{width:20px;height:20px}' +
    '.zb-sw{display:flex;align-items:center;gap:11px;margin:6px 0 12px;cursor:pointer;font-size:13.5px}' +
    '.zb-sw input{width:18px;height:18px;accent-color:#063f3d}' +
    '@media (max-width:560px){.zb-kv{grid-template-columns:1fr}}';

  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
  function q(s) { return document.querySelector(s); }
  function fmtBytes(b) { if (!b) return ''; return b < 1024 * 1024 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB'; }
  function fmtTime(t) { try { return new Date(t).toLocaleString('de-CH', { dateStyle: 'medium', timeStyle: 'short' }) } catch (e) { return '' } }
  function fmtDay(d) { var m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '.' + m[2] + '.' + m[1] : String(d || '') }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function meta() { try { return JSON.parse(localStorage.getItem('zoo-sibe-load') || 'null') } catch (e) { return null } }
  window.zbMeta = function (name, size) { try { localStorage.setItem('zoo-sibe-load', JSON.stringify({ name: name, at: Date.now(), size: size || 0 })) } catch (e) { } };
  function count() { try { return typeof zbCount === 'function' ? zbCount() : '' } catch (e) { return '' } }
  function post(m) { try { if (window.parent && window.parent !== window) { window.parent.postMessage(m, '*'); return true } } catch (e) { } return false }
  function embedded() { try { return !!window.parent && window.parent !== window } catch (e) { return false } }
  function toast2(t, title) { try { if (typeof toast === 'function') toast(t, title || 'Hinweis') } catch (e) { } }

  /* ---------- roter Hinweis: ungespeicherte Änderungen ---------- */
  function updateDirty() {
    var d = q('#zbDirty'); if (!d) return;
    var on = false; try { on = typeof dirty !== 'undefined' && dirty && typeof fileLoaded !== 'undefined' && fileLoaded } catch (e) { }
    d.hidden = !on;
    var fn = d.querySelector('.fn'); if (fn) { var n2 = ''; try { n2 = (typeof sourceName !== 'undefined' && sourceName) || '' } catch (e) { } fn.textContent = n2 || 'Excel-Datei'; }
  }
  window.zbUpdateDirty = updateDirty;

  function buildBanner() {
    if (q('#zbDirty') || !q('.content-wrap')) return;
    var b = el('<div id="zbDirty" role="alert" hidden><i class="dot" aria-hidden="true"></i>' +
      '<span>Nicht gespeicherte Änderungen – die Excel-Datei «<b class="fn"></b>» ist noch nicht aktualisiert. <small>Bitte speichern oder exportieren, sonst gehen die Änderungen beim Schliessen oder Neuladen verloren.</small></span>' +
      '<button type="button">Jetzt speichern</button></div>');
    b.querySelector('button').onclick = saveNow;
    q('.content-wrap').prepend(b);
  }

  function saveNow() {
    var btn = q('#zbDirty button'); if (btn) { btn.disabled = true; btn.textContent = 'Speichert …'; }
    var done = function () { if (btn) { btn.disabled = false; btn.textContent = 'Jetzt speichern'; } updateDirty(); };
    try {
      if (typeof excel !== 'function') throw new Error('Speichern nicht verfügbar.');
      var hasH = false; try { hasH = typeof fileHandle !== 'undefined' && !!fileHandle } catch (e) { }
      Promise.resolve(hasH ? excel(btn, 'inplace') : openSettings()).then(done, function (e) { done(); toast2('Speichern nicht möglich: ' + (e && e.message || e), 'Hinweis') });
    } catch (e) { done(); }
  }
  window.zbSaveNow = saveNow;

  /* ---------- Navigation zur Einstellungsseite ---------- */
  function setNav(k) { var b = q('#zbSetBtn'); if (b) b.classList.toggle('active', k === 's'); }
  window.zbSetNav = setNav;
  function currentTab() { try { return String(tab) } catch (e) { return '' } }
  function settingsShown() { return !!q('#zbSetPage') && currentTab() === 's' }
  function openSettings() {
    ensure();
    if (typeof go === 'function') go('s'); else setNav('s');
    render();
    if (embedded()) post({ type: 'zoo-get-update' });
  }
  window.openSettings = openSettings;
  window.zbOpenSettings = openSettings;

  /* ---------- Programmdatei auf dem PC ersetzen (Ablauf wie «Arbeitskleider») ---------- */
  var htmlWait = null;
  function askProgramHtml() {
    return new Promise(function (res, rej) {
      var t = setTimeout(function () { htmlWait = null; rej(new Error('Die laufende Version konnte nicht abgefragt werden. Bitte über die Einstellungen in der App versuchen.')) }, 10000);
      htmlWait = function (html) { clearTimeout(t); res(html) };
      if (!post({ type: 'zoo-get-program-html' })) { clearTimeout(t); htmlWait = null; rej(new Error('Speichern der Programmdatei ist nur in der App verfügbar.')) }
    });
  }
  async function replaceProgramFile(btn) {
    var old = btn.textContent;
    if (!window.showSaveFilePicker) {           // z. B. Firefox: Download und selbst ersetzen
      if (post({ type: 'zoo-program-download' })) toast2('Neue Programmdatei wird heruntergeladen – ersetzen Sie damit die bisherige ' + PROGRAM_NAME + ' im Tool-Ordner.', 'Programm-Update');
      return;
    }
    var p = window.showSaveFilePicker({ suggestedName: PROGRAM_NAME, types: [{ description: 'HTML-Programmdatei', accept: { 'text/html': ['.html'] } }] });
    p.catch(function () { });                   // Abbruch wird unten behandelt
    btn.disabled = true; btn.textContent = 'Speicherort wird gewählt …';
    try {
      var h; try { h = await p } catch (e) { if (e && e.name === 'AbortError') return; throw e }
      btn.textContent = 'Datei wird geschrieben …';
      var html = await askProgramHtml();
      var w = await h.createWritable(); await w.write(html); await w.close();
      toast2('Programmdatei «' + h.name + '» ersetzt' + (upd && upd.version ? ' (Version ' + upd.version + ')' : '') + '. Die Excel-Datei bleibt unverändert.', 'Programm-Update');
      post({ type: 'zoo-program-done', name: h.name });
    } catch (e) {
      toast2('Programmdatei nicht ersetzt: ' + (e && e.message || e), 'Hinweis');
    } finally { if (btn.isConnected) { btn.disabled = false; btn.textContent = old } }
  }

  /* ---------- Einstellungsseite ---------- */
  var upd = null;
  function card(title, sub, body, cls) {
    return '<section class="panel zb-card' + (cls ? ' ' + cls : '') + '"><div class="panel-heading"><div><h2>' + title + '</h2><p>' + sub + '</p></div></div>' + body + '</section>';
  }
  function pageHtml() {
    var ico = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>' };
    return card(ico('M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z') + 'Verbundene Excel-Datei', 'Datenbank für beide Module – alle Daten stehen in dieser Datei', '' +
      '<div class="zb-file"><span class="xl" aria-hidden="true">XL</span><div><strong></strong><span class="st"><i></i><span></span></span></div></div><dl class="zb-kv"></dl>' +
      '<div class="zb-row"><button type="button" class="zb-btn pri" data-act="save" hidden>Speichern – in Datei aktualisieren</button>' +
      '<button type="button" class="zb-btn" data-act="choose">Andere Excel-Datei wählen …</button>' +
      '<button type="button" class="zb-btn" data-act="reload" hidden>Datei neu laden</button></div>' +
      '<p class="muted">Die verbundene Datei wird bei jedem Start automatisch geladen – in beiden Modulen. Nicht gespeicherte Änderungen gehen verloren, wenn Sie eine andere Datei laden oder den Browser schliessen.</p>' +
      '<div class="zb-file zb-dirfile"><span class="xl dir" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></span><div><strong>Tool-Ordner</strong><span class="st" data-k="dirst"><i></i><span></span></span></div></div>' +
      '<div class="zb-row" data-k="dirrow"><button type="button" class="zb-btn" data-act="dir">Tool-Ordner verbinden …</button>' +
      '<button type="button" class="zb-btn pri" data-act="scan" hidden>Ordner jetzt durchsuchen</button></div>' +
      '<p class="muted" data-k="dirhelp">Mit dem Tool-Ordner (Ordner, in dem dieses Tool und die Excel-Datei liegen) sucht die App beim Start selbst nach Excel-Dateien: genau eine wird automatisch geöffnet, bei mehreren fragt die App, welche geöffnet werden soll.</p>') +
    card(ico('M21 12a9 9 0 1 1-9-9M21 3v6h-6') + 'Programm-Update', 'Neue Versionen über GitHub – die Excel-Datei bleibt unverändert', '' +
      '<dl class="zb-kv"><div><dt>Laufende Version</dt><dd data-k="ver">–</dd></div><div><dt>Programmdatei auf dem PC</dt><dd data-k="file">–</dd></div><div><dt>Letzte Prüfung</dt><dd data-k="last">–</dd></div></dl>' +
      '<label class="zb-sw"><input type="checkbox"> Automatisch nach Updates suchen (höchstens einmal pro Tag)</label>' +
      '<div class="zb-row"><button type="button" class="zb-btn" data-act="check">Jetzt nach Updates suchen</button>' +
      '<button type="button" class="zb-btn pri" data-act="prog" hidden>Programmdatei auf dem PC ersetzen …</button></div>' +
      '<div class="zb-note ok"></div>' +
      '<p>Beim Update wird die bestehende App im Browser durch die neue Version ersetzt. Ist die Programmdatei auf dem PC (z. B. im Tool-Ordner) älter, wählen Sie mit «Programmdatei auf dem PC ersetzen …» die bisherige ' + PROGRAM_NAME + ' und bestätigen «Ersetzen» – danach ist die Datei auf dem neuesten Stand. Die Excel-Datei im gleichen Ordner bleibt unverändert.</p>', 'zb-upd') +
    card(ico('M12 3v12m-5-5 5 5 5-5M5 21h14') + 'Speichern &amp; Export', 'Standardordner', '<p>Exporte speichert das Tool standardmässig im Ordner der verbundenen Excel-Datei, also dort, wo das Tool liegt. «In Datei aktualisieren» schreibt ohne Dialog direkt in die verbundene Datei. Beim Export werden nur Zellinhalte verändert; Formatierung, Formeln und Auswahllisten bleiben erhalten.</p>') +
    card(ico('M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4') + 'Datenschutz', 'Nur lokal im Browser', '<p>Alle Daten stehen ausschliesslich in der Excel-Datei und werden nur lokal in diesem Browser verarbeitet. Die einzige Internetverbindung ist die Update-Prüfung bei GitHub.</p>');
  }
  function render() {
    var page = q('#zbSetPage'); if (!page) return;
    var html = pageHtml();
    if (page.dataset.ready !== '1' || page.innerHTML !== html) { page.innerHTML = html; page.dataset.ready = '1'; }
    var name = (typeof sourceName !== 'undefined' && sourceName) || '';
    var loaded = typeof fileLoaded !== 'undefined' && fileLoaded;
    var hasHandle = typeof fileHandle !== 'undefined' && !!fileHandle;
    var m = meta() || {};
    var same = m.name && name && m.name === name;
    var st = loaded ? (hasHandle ? ['ok', 'Verbunden · wird beim Start automatisch geladen'] : ['warn', 'Geladen, aber nicht verbunden (Download-Fallback)']) : ['', 'Keine Datei geöffnet'];
    var place = hasHandle ? 'Gleicher Ordner wie das Tool (dort liegt auch die HTML-Datei)' : 'Downloadordner des Browsers';
    page.querySelector('.zb-file strong').textContent = name || 'Keine Excel-Datei verbunden';
    page.querySelector('.zb-file .st').className = 'st ' + st[0];
    page.querySelector('.zb-file .st span').textContent = st[1];
    var kv = page.querySelector('.zb-kv');
    var rows = [['Ablageort', place], ['Zuletzt geladen', same && m.at ? fmtTime(m.at) : '–'], ['Dateigrösse', same && m.size ? fmtBytes(m.size) : '–'], ['Enthaltene Daten', count() || '–']];
    kv.innerHTML = rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>' }).join('');
    var bSave = page.querySelector('[data-act=save]'), bReload = page.querySelector('[data-act=reload]');
    bSave.hidden = !(dirty && loaded);
    bSave.textContent = hasHandle ? 'Speichern – in Datei aktualisieren' : 'Speichern – als Excel-Datei …';
    bReload.hidden = !(loaded && hasHandle);
    renderDir(page);
    // Programm-Update
    var u = page.querySelector('.zb-upd');
    var bProg = u.querySelector('[data-act=prog]'), n = u.querySelector('.zb-note');
    if (upd) {
      u.querySelector('[data-k=ver]').innerHTML = esc(upd.version || '–') + (upd.datum ? ' <span class="muted">vom ' + esc(fmtDay(upd.datum)) + '</span>' : '');
      u.querySelector('[data-k=file]').textContent = upd.fileVer && upd.fileVer !== '0.0.0' ? upd.fileVer : (upd.fileVer ? 'ältere Version' : '–');
      u.querySelector('[data-k=last]').textContent = upd.lastCheck ? fmtTime(upd.lastCheck) : 'noch nie';
      u.querySelector('input[type=checkbox]').checked = !!upd.auto;
      if (upd.fileOutdated) {
        n.className = 'zb-note'; n.hidden = false;
        n.textContent = 'Die neuere Version ' + upd.version + ' läuft bereits und bleibt auch nach dem nächsten Start aktiv. Die Programmdatei auf dem PC (' + (upd.fileVer || 'älter') + ') ist noch die alte: Klicken Sie auf «Programmdatei auf dem PC ersetzen …», wählen Sie die bisherige ' + PROGRAM_NAME + ' und bestätigen Sie mit «Ersetzen».';
        bProg.hidden = false;
        bProg.textContent = window.showSaveFilePicker ? 'Programmdatei auf dem PC ersetzen …' : 'Programmdatei herunterladen';
      } else {
        n.className = 'zb-note ok'; n.hidden = false;
        n.textContent = 'Programmdatei und laufende Version stimmen überein (' + (upd.version || '–') + ').';
        bProg.hidden = true;
      }
    } else {
      u.querySelector('[data-k=ver]').textContent = '–'; u.querySelector('[data-k=file]').textContent = '–'; u.querySelector('[data-k=last]').textContent = '–';
      bProg.hidden = true;
    }
  }
  var dirShown = 0;
  function renderDir(page) {
    var id = ++dirShown, box = page.querySelector('.zb-dirfile'); if (!box || typeof zbDirStatus !== 'function') return;
    zbDirStatus().then(function (s) {
      if (id !== dirShown || !box.isConnected) return;
      var st = box.querySelector('[data-k=dirst]'), bConn = page.querySelector('[data-act=dir]'), bScan = page.querySelector('[data-act=scan]'), help = page.querySelector('[data-k=dirhelp]');
      var label = s.name ? 'Tool-Ordner «' + s.name + '»' : (s.supported ? 'Noch nicht verbunden' : 'In diesem Browser nicht verfügbar');
      var cls = '', txt = '';
      if (!s.supported) { cls = 'warn'; txt = 'Die Excel-Datei wird wie bisher gewählt.'; help.textContent = 'Automatisches Öffnen aus dem Tool-Ordner ist nur in Chrome und Edge möglich.' }
      else if (!s.name) { txt = 'Verbinden – dann sucht die App beim Start selbst nach Excel-Dateien'; }
      else if (s.perm !== 'granted') { cls = 'warn'; txt = 'Zugriff erneuern: «Ordner jetzt durchsuchen» und im Hinweis «Bei jedem Besuch erlauben» wählen'; }
      else if (s.count === 0) { cls = 'warn'; txt = 'Keine Excel-Datei im Ordner – beim Start öffnet sich die Dateiauswahl'; }
      else { cls = 'ok'; txt = (s.count === 1 ? '1 Excel-Datei' : s.count + ' Excel-Dateien') + ' – wird beim Start automatisch geprüft'; }
      box.querySelector('strong').textContent = label;
      st.className = 'st ' + cls; st.querySelector('span').textContent = txt;
      bConn.hidden = !s.supported; bScan.hidden = !s.name;
      bConn.textContent = s.name ? 'Anderen Ordner wählen …' : 'Tool-Ordner verbinden …';
      bScan.textContent = s.perm === 'granted' ? 'Ordner jetzt durchsuchen' : 'Zugriff erneuern & durchsuchen';
    }, function () { });
  }
  window.zbRenderSettings = render;
  function refreshIfShown() { if (settingsShown()) render() }

  function discardOk() { try { return typeof discard === 'function' ? discard() : true } catch (e) { return true } }
  async function chooseFile() {
    if (!discardOk()) return;
    var f = null;
    try { f = await openExcelFromPicker() } catch (e) { f = null }
    if (!f) return;
    try { if (typeof shareFileHandle === 'function' && fileHandle) shareFileHandle(fileHandle) } catch (e) { }
    try { await loadFile(f) } catch (e) { toast2('Datei nicht lesbar: ' + (e && e.message || e), 'Hinweis') }
  }
  async function reloadFile() {
    if (!discardOk()) return;
    var h = fileHandle; if (!h) return;
    try {
      var p = await handlePermission(h, 'read', true);
      if (p !== 'granted') throw new Error('Zugriff auf die Datei wurde nicht erlaubt.');
      var f = await h.getFile();
      await loadFile(f);
      toast2('«' + f.name + '» neu geladen', 'Excel-Datei');
    } catch (e) { toast2('Neu laden nicht möglich: ' + (e && e.message || e), 'Hinweis') }
  }

  function onAct(e) {
    var a = e.target.closest && e.target.closest('#zbSetPage [data-act]'); if (!a) return;
    var act = a.getAttribute('data-act');
    if (act === 'save') { var hasH = false; try { hasH = !!fileHandle } catch (er) { } try { Promise.resolve(excel(a, hasH ? 'inplace' : 'save')).then(render); } catch (er) { } }
    else if (act === 'choose') chooseFile();
    else if (act === 'reload') reloadFile();
    else if (act === 'dir') { if (typeof zbConnectFolder === 'function') Promise.resolve(zbConnectFolder({ open: false })).then(render, function () { }); }
    else if (act === 'scan') { if (typeof zbDirScan === 'function') Promise.resolve(zbDirScan()).then(function () { setTimeout(render, 300) }, function () { }); }
    else if (act === 'prog') replaceProgramFile(a);
    else if (act === 'check') {
      a.disabled = true; a.textContent = 'Wird geprüft …';
      if (embedded()) post({ type: 'zoo-check-update' });
      setTimeout(function () { if (a.isConnected) { a.disabled = false; a.textContent = 'Jetzt nach Updates suchen' } }, 4000);
    }
  }

  function ensure() {
    if (!document.getElementById('zbSetCss')) { var s = document.createElement('style'); s.id = 'zbSetCss'; s.textContent = CSS; document.head.appendChild(s); }
    var side = q('.system-status');
    if (side && !q('#zbSetBtn')) { var b = el('<button type="button" class="zb-set-btn" id="zbSetBtn" title="Einstellungen: Datenbank, Updates, Hinweise">' + GEAR + '<span>Einstellungen</span></button>'); b.onclick = openSettings; side.after(b); }
    buildBanner(); updateDirty();
    document.addEventListener('click', onAct);
    document.addEventListener('change', function (e) {
      if (e.target && e.target.matches && e.target.matches('#zbSetPage .zb-sw input') && embedded()) post({ type: 'zoo-set-auto', auto: !!e.target.checked });
    });
    var fn = q('#zbDirty .fn'); if (fn) fn.textContent = (typeof sourceName !== 'undefined' && sourceName) || '';
  }
  window.zbSettingsEnsure = ensure;

  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || typeof d !== 'object') return;
    if (d.type === 'zoo-update-info') { upd = d; refreshIfShown(); return }
    if (d.type === 'zoo-program-html') { if (htmlWait && typeof d.html === 'string') { var w = htmlWait; htmlWait = null; w(d.html) } return }
    if (d.type === 'zoo-open-settings') { openSettings(); return }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensure); else ensure();
})();
