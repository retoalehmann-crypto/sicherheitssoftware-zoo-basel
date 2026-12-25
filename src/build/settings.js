/* Gemeinsame Oberfläche für beide Module: roter Hinweis bei ungespeicherten Änderungen,
   Seitenleisten-Knopf «Einstellungen» und Dialog mit Datenbank-, Update- und Hinweisinfos.
   Gleicher Code und gleiches Aussehen in «Meldungen & Massnahmen» und «Ereignisprotokoll». */
(function () {
  'use strict';
  var GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9c.7.28 1.24.9 1.24 1.65V11a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1Z"/></svg>';
  var FOLDER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>';
  var CSS =
    '.zb-set-btn{display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;margin:0 0 6px;border:0;border-radius:9px;background:none;color:#9cc4b8;font:500 13px Inter,system-ui,sans-serif;cursor:pointer;text-align:left}' +
    '.zb-set-btn:hover,.zb-set-btn:focus-visible{background:rgba(188,234,211,.12);color:#fff}' +
    '.zb-set-btn svg{width:17px;height:17px;flex:0 0 17px}' +
    '#zbDirty{display:flex;align-items:center;gap:12px;flex-wrap:wrap;position:sticky;top:0;z-index:7;margin:0;padding:11px 20px;background:#b3261e;color:#fff;' +
    'font:600 13.5px/1.35 Inter,system-ui,sans-serif;box-shadow:0 4px 14px rgba(120,20,14,.25)}' +
    '#zbDirty[hidden]{display:none}#zbDirty .dot{flex:0 0 9px;height:9px;border-radius:50%;background:#ffd2cf;animation:zbp 1.2s ease-in-out infinite}' +
    '#zbDirty span{flex:1;min-width:200px}#zbDirty small{font-weight:400;opacity:.9}' +
    '#zbDirty button{background:#fff;color:#8c1d17;border:0;border-radius:7px;padding:7px 13px;font:700 13px Inter,system-ui,sans-serif;cursor:pointer}' +
    '#zbDirty button:disabled{opacity:.6;cursor:default}' +
    '@keyframes zbp{50%{opacity:.35}}' +
    'dialog.zb-set{padding:0;width:min(660px,100%);max-width:calc(100vw - 32px);max-height:calc(100dvh - 48px);border:1px solid #cfe0d8;border-radius:14px;' +
    'background:#fff;color:#12352f;box-shadow:0 24px 70px rgba(0,35,30,.3);font:14px/1.45 Inter,system-ui,sans-serif;overflow:auto}' +
    'dialog.zb-set::backdrop{background:rgba(4,35,33,.58)}' +
    '.zb-set .zb-h{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:20px 26px 16px;border-bottom:1px solid #edf2ef;position:sticky;top:0;background:#fff;z-index:2}' +
    '.zb-set h2{margin:0;font-size:21px;letter-spacing:-.3px}.zb-set .zb-h p{margin:5px 0 0;font-size:12.5px;color:#7d918a}' +
    '.zb-set .zb-x{border:0;background:none;font-size:22px;line-height:1;color:#7d918a;cursor:pointer;padding:2px 6px;border-radius:6px}.zb-set .zb-x:hover{background:#f1f6f3}' +
    '.zb-set .zb-body{padding:6px 26px 24px}' +
    '.zb-set section{padding:18px 0 4px;border-bottom:1px solid #eef3f0}.zb-set section:last-of-type{border-bottom:0}' +
    '.zb-set h3{margin:0 0 12px;font-size:11.5px;letter-spacing:1.3px;text-transform:uppercase;color:#6d857d;font-weight:800}' +
    '.zb-file{display:flex;align-items:center;gap:13px;padding:13px 14px;border:1px solid #dfeae5;border-radius:11px;background:#f7fbf9}' +
    '.zb-file .xl{flex:0 0 40px;height:40px;border-radius:9px;background:#ddf4ed;color:#0f6a5d;display:flex;align-items:center;justify-content:center;font:800 12px Inter,system-ui,sans-serif}' +
    '.zb-file strong{display:block;font-size:14.5px;word-break:break-all}.zb-file .st{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:#5d726d;margin-top:3px}' +
    '.zb-file .st i{width:8px;height:8px;border-radius:50%;background:#9aa9a4}.zb-file .st.ok i{background:#1f9d55}.zb-file .st.warn i{background:#d9822b}' +
    '.zb-kv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 18px;margin:14px 0 12px}' +
    '.zb-kv div{min-width:0}.zb-kv dt{font-size:11.5px;color:#7d918a;font-weight:600}.zb-kv dd{margin:2px 0 0;font-size:13.5px;word-break:break-word}' +
    '.zb-row{display:flex;gap:9px;flex-wrap:wrap;margin:4px 0 12px}' +
    '.zb-btn{display:inline-flex;align-items:center;gap:8px;border:1px solid #cfe0d8;background:#fff;color:#0f5a4f;border-radius:8px;padding:9px 13px;font:600 13px Inter,system-ui,sans-serif;cursor:pointer}' +
    '.zb-btn:hover{background:#eff8f3}.zb-btn.pri{background:#063f3d;border-color:#063f3d;color:#fff}.zb-btn.pri:hover{background:#0a524d}.zb-btn svg{width:15px;height:15px}' +
    '.zb-note{margin:10px 0 12px;padding:10px 12px;border-radius:9px;background:#fff7e8;border:1px solid #f0dfb8;color:#6b5320;font-size:12.5px}' +
    '.zb-note.ok{background:#eef8f2;border-color:#cfe9da;color:#2f5e48}' +
    '.zb-sw{display:flex;align-items:center;gap:11px;margin:6px 0 12px;cursor:pointer;font-size:13.5px}' +
    '.zb-sw input{width:18px;height:18px;accent-color:#063f3d}' +
    '.zb-set p{margin:0 0 12px;color:#4f6660;font-size:13.5px}' +
    '.zb-set .muted{color:#7d918a}' +
    '.zb-set .zb-foot{display:flex;justify-content:flex-end;gap:8px;padding:16px 26px;border-top:1px solid #edf2ef;position:sticky;bottom:0;background:#fbfdfc}';

  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
  function q(s) { return document.querySelector(s); }
  function fmtBytes(b) { if (!b) return ''; return b < 1024 * 1024 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB'; }
  function fmtTime(t) { try { return new Date(t).toLocaleString('de-CH', { dateStyle: 'medium', timeStyle: 'short' }) } catch (e) { return '' } }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function meta() { try { return JSON.parse(localStorage.getItem('zoo-sibe-load') || 'null') } catch (e) { return null } }
  window.zbMeta = function (name, size) { try { localStorage.setItem('zoo-sibe-load', JSON.stringify({ name: name, at: Date.now(), size: size || 0 })) } catch (e) { } };
  function count() { try { return typeof zbCount === 'function' ? zbCount() : '' } catch (e) { return '' } }
  function post(m) { try { if (window.parent && window.parent !== window) window.parent.postMessage(m, '*') } catch (e) { } }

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
      Promise.resolve(typeof fileHandle !== 'undefined' && fileHandle ? excel(btn, 'inplace') : openSettings()).then(done, function (e) { done(); if (typeof toast === 'function') toast('Speichern nicht möglich: ' + (e && e.message || e), 'Hinweis'); });
    } catch (e) { done(); }
  }
  window.zbSaveNow = saveNow;

  /* ---------- Einstellungen ---------- */
  var upd = null;
  function render() {
    var dlg = q('dialog.zb-set'); if (!dlg) return;
    var name = (typeof sourceName !== 'undefined' && sourceName) || '';
    var loaded = typeof fileLoaded !== 'undefined' && fileLoaded;
    var hasHandle = typeof fileHandle !== 'undefined' && !!fileHandle;
    var m = meta() || {};
    var same = m.name && name && m.name === name;
    var st = loaded ? (hasHandle ? ['ok', 'Verbunden · wird beim Start automatisch geladen'] : ['warn', 'Geladen, aber nicht verbunden (Download-Fallback)']) : ['', 'Keine Datei geöffnet'];
    var place = hasHandle ? 'Gleicher Ordner wie das Tool (dort liegt auch die HTML-Datei)' : 'Downloadordner des Browsers';
    dlg.querySelector('.zb-file').innerHTML = '<span class="xl" aria-hidden="true">XL</span><div><strong></strong><span class="st"><i></i><span></span></span></div>';
    dlg.querySelector('.zb-file strong').textContent = name || 'Keine Excel-Datei verbunden';
    dlg.querySelector('.zb-file .st').className = 'st ' + st[0];
    dlg.querySelector('.zb-file .st span').textContent = st[1];
    var kv = dlg.querySelector('.zb-kv');
    var rows = [['Ablageort', place], ['Zuletzt geladen', same && m.at ? fmtTime(m.at) : '–'], ['Dateigrösse', same && m.size ? fmtBytes(m.size) : '–'], ['Enthaltene Daten', count() || '–']];
    kv.innerHTML = rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>' }).join('');
    var bSave = dlg.querySelector('[data-act=save]'), bReload = dlg.querySelector('[data-act=reload]');
    bSave.hidden = !(dirty && loaded);
    bReload.hidden = !(loaded && hasHandle);
    // Update
    var u = dlg.querySelector('.zb-upd');
    if (upd) {
      u.querySelector('[data-k=ver]').textContent = upd.version || '–';
      u.querySelector('[data-k=file]').textContent = upd.fileVer || '–';
      u.querySelector('[data-k=last]').textContent = upd.lastCheck ? fmtTime(upd.lastCheck) : 'noch nie';
      u.querySelector('input[type=checkbox]').checked = !!upd.auto;
      var n = u.querySelector('.zb-note');
      if (upd.fileOutdated) { n.className = 'zb-note'; n.textContent = 'Die Programmdatei auf dem PC (' + upd.fileVer + ') ist älter als die laufende Version ' + upd.version + '. Kopieren Sie die neue Sicherheitssoftware_Zoo_Basel.html aus dem GitHub-Repository über die alte – die Excel-Datei bleibt im gleichen Ordner.'; }
      else { n.className = 'zb-note ok'; n.textContent = 'Programmdatei und laufende Version stimmen überein.'; }
    } else {
      u.querySelector('[data-k=ver]').textContent = '–'; u.querySelector('[data-k=file]').textContent = '–'; u.querySelector('[data-k=last]').textContent = '–';
    }
  }
  function discardOk() { try { return typeof discard === 'function' ? discard() : true } catch (e) { return true } }
  async function chooseFile() {
    if (!discardOk()) return;
    var f = null;
    try { f = await openExcelFromPicker() } catch (e) { f = null }
    if (!f) return;
    try { if (typeof shareFileHandle === 'function' && fileHandle) shareFileHandle(fileHandle) } catch (e) { }
    q('dialog.zb-set').close();
    try { await loadFile(f) } catch (e) { if (typeof toast === 'function') toast('Datei nicht lesbar: ' + (e && e.message || e), 'Hinweis') }
  }
  async function reloadFile() {
    if (!discardOk()) return;
    var h = fileHandle; if (!h) return;
    try {
      var p = await handlePermission(h, 'read', true);
      if (p !== 'granted') throw new Error('Zugriff auf die Datei wurde nicht erlaubt.');
      var f = await h.getFile();
      q('dialog.zb-set').close();
      await loadFile(f);
      if (typeof toast === 'function') toast('«' + f.name + '» neu geladen', 'Excel-Datei');
    } catch (e) { if (typeof toast === 'function') toast('Neu laden nicht möglich: ' + (e && e.message || e), 'Hinweis') }
  }
  function openSettings() {
    ensure();
    var dlg = q('dialog.zb-set');
    render(); upd = upd;
    if (!dlg.open) dlg.showModal();
    post({ type: 'zoo-get-update' });
  }
  window.openSettings = openSettings;

  function buildDialog() {
    if (q('dialog.zb-set')) return;
    var dlg = el(
      '<dialog class="zb-set" aria-labelledby="zbSetT">' +
      '<div class="zb-h"><div><h2 id="zbSetT">Einstellungen</h2><p>Datenbank, Updates und Hinweise</p></div><button class="zb-x" type="button" aria-label="Schliessen">×</button></div>' +
      '<div class="zb-body">' +
      '<section><h3>Verbundene Excel-Datei (Datenbank)</h3><div class="zb-file"></div><dl class="zb-kv"></dl>' +
      '<div class="zb-row"><button type="button" class="zb-btn pri" data-act="save" hidden>Speichern – in Datei aktualisieren</button>' +
      '<button type="button" class="zb-btn" data-act="choose">Andere Excel-Datei wählen …</button>' +
      '<button type="button" class="zb-btn" data-act="reload" hidden>Datei neu laden</button></div>' +
      '<p class="muted">Die verbundene Datei wird bei jedem Start automatisch geladen – in beiden Modulen. Nicht gespeicherte Änderungen gehen verloren, wenn Sie eine andere Datei laden oder den Browser schliessen.</p></section>' +
      '<section class="zb-upd"><h3>Updates</h3><dl class="zb-kv"><div><dt>Laufende Version</dt><dd data-k="ver">–</dd></div><div><dt>Programmdatei (PC)</dt><dd data-k="file">–</dd></div><div><dt>Letzte Prüfung</dt><dd data-k="last">–</dd></div></dl>' +
      '<label class="zb-sw"><input type="checkbox"> Automatisch nach Updates suchen (höchstens einmal pro Tag)</label>' +
      '<div class="zb-row"><button type="button" class="zb-btn" data-act="check">Jetzt nach Updates suchen</button></div>' +
      '<div class="zb-note ok"></div>' +
      '<p>Beim Update wird die bestehende App im Browser durch die neue Version ersetzt. Die Excel-Datei bleibt dabei unverändert verbunden. Die Programmdatei auf dem PC bleibt, bis Sie sie ersetzen.</p></section>' +
      '<section><h3>Speichern &amp; Export</h3><p>Exporte speichert das Tool standardmässig im Ordner der verbundenen Excel-Datei, also dort, wo das Tool liegt. «In Datei aktualisieren» schreibt ohne Dialog direkt in die verbundene Datei. Beim Export werden nur Zellinhalte verändert; Formatierung, Formeln und Auswahllisten bleiben erhalten.</p></section>' +
      '<section><h3>Datenschutz</h3><p>Alle Daten stehen ausschliesslich in der Excel-Datei und werden nur lokal in diesem Browser verarbeitet. Die einzige Internetverbindung ist die Update-Prüfung bei GitHub.</p></section>' +
      '</div><div class="zb-foot"><button type="button" class="zb-btn pri zb-close">Schliessen</button></div></dialog>');
    document.body.appendChild(dlg);
    dlg.querySelector('.zb-x').onclick = dlg.querySelector('.zb-close').onclick = function () { dlg.close() };
    dlg.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-act]'); if (!a) return;
      var act = a.getAttribute('data-act');
      if (act === 'save') { try { Promise.resolve(excel(a, 'inplace')).then(render); } catch (err) { } }
      else if (act === 'choose') chooseFile();
      else if (act === 'reload') reloadFile();
      else if (act === 'check') { a.disabled = true; a.textContent = 'Wird geprüft …'; post({ type: 'zoo-check-update' }); setTimeout(function () { a.disabled = false; a.textContent = 'Jetzt nach Updates suchen' }, 4000) }
    });
    dlg.querySelector('input[type=checkbox]').addEventListener('change', function () { post({ type: 'zoo-set-auto', auto: this.checked }) });
  }

  function ensure() {
    if (!document.getElementById('zbSetCss')) { var s = document.createElement('style'); s.id = 'zbSetCss'; s.textContent = CSS; document.head.appendChild(s); }
    var side = q('.system-status');
    if (side && !q('#zbSetBtn')) { var b = el('<button type="button" class="zb-set-btn" id="zbSetBtn" title="Einstellungen: Datenbank, Updates, Hinweise">' + GEAR + '<span>Einstellungen</span></button>'); b.onclick = openSettings; side.after(b); }
    buildBanner(); buildDialog(); updateDirty();
    var fn = q('#zbDirty .fn'); if (fn) fn.textContent = (typeof sourceName !== 'undefined' && sourceName) || '';
  }
  window.zbSettingsEnsure = ensure;

  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || typeof d !== 'object') return;
    if (d.type === 'zoo-update-info') {
      upd = d; // Anzeige nur aktualisieren, wenn der Dialog offen ist
      var dlg = q('dialog.zb-set'); if (dlg && dlg.open) render();
    }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensure); else ensure();
})();
