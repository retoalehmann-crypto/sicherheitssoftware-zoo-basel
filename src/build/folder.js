// ---------- Tool-Ordner: beim Start automatisch nach Excel-Dateien suchen ----------
// Der Nutzer verbindet einmal den Tool-Ordner (Ordner, in dem Sicherheitssoftware_Zoo_Basel.html
// und die Excel-Datei liegen). Die App merkt sich den Ordner im Browser (IndexedDB) und sieht
// beim Start ohne Dialog nach, welche Excel-Dateien (.xlsx) dort liegen:
//   genau eine  -> automatisch öffnen
//   keine       -> Startbildschirm «Excel-Datei auswählen» (wie bisher)
//   mehrere     -> Fenster «Welche Excel-Datei soll geöffnet werden?»
// Hat der Browser den Zugriff auf den Ordner noch nicht dauerhaft erlaubt, erneuert ein Klick auf
// «Tool-Ordner erlauben» den Zugriff (Chrome: «Bei jedem Besuch erlauben» wählen).
const FOLDER_KEY = 'folder', FOLDER_ASK_KEY = 'zoo-folder-asked', PROGRAM_FILE = 'Sicherheitssoftware_Zoo_Basel.html'
let folderHandle = null, folderState = { name: '', perm: '', count: null }
function zbDirSupported() { return !!window.showDirectoryPicker }
function zbEmbedded() { try { return !!window.parent && window.parent !== window } catch (e) { return false } }
function zbSay(t, title) { try { if (typeof toast === 'function') toast(t, title || 'Datenbank') } catch (e) { } }
function zbFmtSize(b) { if (!b) return ''; return b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB' }
function zbFmtTime(t) { try { return new Date(t).toLocaleString('de-CH', { dateStyle: 'medium', timeStyle: 'short' }) } catch (e) { return '' } }
function zbEsc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])) }
// Ordner-Handles (IndexedDB)
async function folderGet() {
  if (folderHandle) return folderHandle
  try {
    const db = await idb()
    const h = await new Promise(res => { const t = db.transaction(FILE_STORE, 'readonly').objectStore(FILE_STORE).get(FOLDER_KEY); t.onsuccess = () => res(t.result || null); t.onerror = () => res(null) })
    const rh = h && typeof h.values !== 'function' ? reviveHandle(h) : h
    if (rh && typeof rh.values === 'function') folderHandle = rh
  } catch (e) { }
  return folderHandle
}
async function folderSet(h) {
  folderHandle = h || null
  try { const db = await idb(); await new Promise((res, rej) => { const tx = db.transaction(FILE_STORE, 'readwrite'), t = tx.objectStore(FILE_STORE); if (h) t.put(h, FOLDER_KEY); else t.delete(FOLDER_KEY); tx.oncomplete = res; tx.onerror = () => rej(tx.error) }) } catch (e) { }
}
// Excel-Dateien im Ordner (ohne Excel-Sperrdateien «~$…»), zuletzt geänderte zuerst
async function folderList(dir) {
  const out = [], it = typeof dir.entries === 'function' ? dir.entries() : dir.values()
  for await (const en of it) {
    const h = Array.isArray(en) ? en[1] : en, name = Array.isArray(en) ? en[0] : (h && h.name) || ''
    if (!h || h.kind !== 'file' || !/\.xlsx$/i.test(name) || /^~\$/i.test(name)) continue
    let size = 0, mtime = 0
    try { const f = await h.getFile(); size = f.size; mtime = f.lastModified || 0 } catch (e) { }
    out.push({ name, handle: h, size, mtime })
  }
  return out.sort((a, b) => (b.mtime - a.mtime) || a.name.localeCompare(b.name, 'de-CH'))
}
// Liegt die Programmdatei im Ordner? (Hinweis, falls der falsche Ordner gewählt wurde)
async function folderHasProgram(dir) {
  try { if (typeof dir.getFileHandle === 'function') { await dir.getFileHandle(PROGRAM_FILE); return true } } catch (e) { }
  return false
}
// Ist dieses Modul das gerade sichtbare? (In der Hülle meldet sie das über «zoo-active».)
function zbIsActive() {
  if (!zbEmbedded()) return Promise.resolve(true)
  if (typeof window.__zooActive === 'boolean') return Promise.resolve(window.__zooActive)
  return new Promise(res => {
    let ok = false
    const h = e => { if (e.data && typeof e.data === 'object' && e.data.type === 'zoo-active') { ok = true; window.removeEventListener('message', h); res(window.__zooActive !== false) } }
    window.addEventListener('message', h)
    setTimeout(() => { if (!ok) { window.removeEventListener('message', h); res(window.__zooActive !== false) } }, 800)
  })
}
window.addEventListener('message', e => { const d = e.data; if (d && typeof d === 'object' && d.type === 'zoo-active') { window.__zooActive = !!d.active; if (!d.active) zbDbClose() } })
// Excel-Datei aus dem Ordner öffnen (verbunden wie bisher: Export schreibt direkt hinein)
async function folderOpen(entry) {
  if (typeof loadFile !== 'function') return false
  if (typeof busy !== 'undefined' && busy) return false
  if (typeof dirty !== 'undefined' && dirty && typeof discard === 'function' && !discard()) return false
  try {
    const p = await handlePermission(entry.handle, 'read', false)
    if (p !== 'granted') return false
    const f = await entry.handle.getFile()
    rememberHandle(entry.handle)
    zbDbClose(); zbHideAsk()
    await loadFile(f)
    try { zbMeta(f.name, f.size) } catch (e) { }
    if (typeof updateStatus === 'function') updateStatus()
    zbSay('«' + f.name + '» aus dem Tool-Ordner geöffnet')
    return true
  } catch (e) { return false }
}
// Beim Start: Ordner prüfen. true = übernommen (Datei geöffnet oder Fenster offen).
async function folderAutoStart() {
  if (!zbDirSupported()) return false
  const dir = await folderGet()
  if (!dir) return false
  const perm = await handlePermission(dir, 'read', false)
  folderState = { name: dir.name, perm, count: null }
  if (perm !== 'granted') return false            // Startbildschirm + Hinweis «Tool-Ordner erlauben»
  let files = []
  try { files = await folderList(dir) } catch (e) { files = [] }
  folderState.count = files.length
  if (files.length === 1) return await folderOpen(files[0])
  // Mehrere Dateien: Fenster im sichtbaren Modul; das andere Modul lädt nichts von sich aus
  if (files.length > 1) { if (await zbIsActive()) zbDbDialog(files, { dir: dir.name }); return true }
  return false
}
// Nach dem bisherigen Start (letzte verbundene Datei / Startbildschirm)
async function folderAfterStart(loaded) {
  if (!zbDirSupported()) return
  if (!await zbIsActive()) return
  const dir = await folderGet()
  if (dir) {
    const perm = await handlePermission(dir, 'read', false)
    if (perm !== 'granted' && loaded) zbFolderAsk('perm', dir.name)
    return
  }
  if (loaded && !lsGet(FOLDER_ASK_KEY)) { lsSet(FOLDER_ASK_KEY, '1'); zbFolderAsk('connect', '') }
}
// Einmaligen Hinweis «Tool-Ordner verbinden / Zugriff erneuern» zeigen (nicht blockierend)
function zbFolderAsk(kind, name) {
  zbHideAsk()
  const b = document.createElement('div')
  b.id = 'zbFolderAsk'; b.className = 'zbf'; b.setAttribute('role', 'status')
  const t = kind === 'perm'
    ? '<b>Datenbank automatisch öffnen</b><small>Tool-Ordner «' + zbEsc(name) + '»: Der Zugriff muss einmalig erneuert werden. Klicken Sie auf «Zugriff erneuern» und wählen Sie im Hinweis des Browsers «Bei jedem Besuch erlauben» – danach prüft die App den Ordner bei jedem Start selbst.</small>'
    : '<b>Datenbank automatisch öffnen</b><small>Verbinden Sie einmal den Tool-Ordner (dort, wo dieses Tool und die Excel-Datei liegen). Danach sucht die App beim Start selbst nach Excel-Dateien: Liegt genau eine vor, öffnet sie diese automatisch; bei mehreren fragt sie, welche geöffnet werden soll.</small>'
  b.innerHTML = '<div class="zbf-txt">' + t + '</div><div class="zbf-acts"><button type="button" class="zbf-btn" data-act="go">' + (kind === 'perm' ? 'Zugriff erneuern' : 'Tool-Ordner wählen') + '</button><button type="button" class="zbf-x" aria-label="Schliessen" title="Schliessen">&times;</button></div>'
  b.querySelector('[data-act=go]').onclick = () => kind === 'perm' ? zbRenewPerm() : zbConnectFolder()
  b.querySelector('.zbf-x').onclick = zbHideAsk
  document.body.appendChild(b)
}
function zbHideAsk() { const b = document.getElementById('zbFolderAsk'); if (b) b.remove() }
// Zugriff auf den gemerkten Ordner erneuern (ein Klick des Nutzers nötig – Browsersicherheit)
async function zbRenewPerm() {
  const dir = await folderGet(); if (!dir) { zbHideAsk(); zbConnectFolder(); return }
  let p = 'denied'
  try { p = await dir.requestPermission({ mode: 'read' }) } catch (e) { p = 'denied' }
  if (p !== 'granted') { zbSay('Zugriff auf den Tool-Ordner wurde nicht erlaubt.'); return }
  zbHideAsk(); folderState = { name: dir.name, perm: p, count: null }
  let files = []; try { files = await folderList(dir) } catch (e) { }
  folderState.count = files.length
  if (files.length === 1) { if (!(await folderOpen(files[0]))) zbSay('Tool-Ordner «' + dir.name + '» verbunden – 1 Excel-Datei gefunden'); }
  else if (files.length > 1) zbDbDialog(files, { dir: dir.name })
  else zbSay('Tool-Ordner «' + dir.name + '» verbunden – keine Excel-Datei gefunden')
  zbRenderDirStart(); if (typeof zbRenderSettings === 'function') zbRenderSettings()
}
// Tool-Ordner verbinden bzw. wechseln (Ordnerauswahl des Browsers)
async function zbConnectFolder(o) {
  o = o || {}
  if (!zbDirSupported()) { zbSay('Dieser Browser kann keine Ordner verbinden – die Excel-Datei wird wie bisher gewählt.'); return null }
  const opts = { id: 'zoo-sibe-ordner', mode: 'read' }
  const si = (typeof fileHandle !== 'undefined' && fileHandle) || 'documents'
  let dir
  try { dir = await window.showDirectoryPicker({ ...opts, startIn: si }) }
  catch (e) {
    try { dir = await window.showDirectoryPicker(opts) } catch (e2) { if (e2 && e2.name === 'AbortError') return null; zbSay('Ordner nicht verbunden: ' + (e2 && e2.message || e2)); return null }
  }
  try { await dir.requestPermission({ mode: 'read' }) } catch (e) { }
  await folderSet(dir)
  zbHideAsk()
  const hasProg = await folderHasProgram(dir)
  let files = []; try { files = await folderList(dir) } catch (e) { }
  folderState = { name: dir.name, perm: 'granted', count: files.length }
  zbRenderDirStart(); if (typeof zbRenderSettings === 'function') zbRenderSettings()
  if (o.open === false) { zbSay('Tool-Ordner «' + dir.name + '» verbunden – ' + zbCountText(files.length)); return dir }
  if (files.length === 1) { if (await folderOpen(files[0])) return dir }
  if (files.length > 1) { zbDbDialog(files, { dir: dir.name, fresh: !hasProg }); return dir }
  zbSay('Tool-Ordner «' + dir.name + '» verbunden – ' + zbCountText(0) + (hasProg ? '' : ' Liegt das Tool in einem anderen Ordner?'))
  return dir
}
function zbCountText(n) { return n === 0 ? 'keine Excel-Datei gefunden' : n === 1 ? '1 Excel-Datei gefunden' : n + ' Excel-Dateien gefunden' }
// ---------- Fenster «Welche Excel-Datei soll geöffnet werden?» ----------
let zbDbFiles = [], zbDbOpts = {}
function zbDbBuild() {
  if (document.getElementById('zbDbDlg')) return document.getElementById('zbDbDlg')
  const d = document.createElement('dialog')
  d.id = 'zbDbDlg'; d.className = 'zbd'; d.setAttribute('aria-labelledby', 'zbdTitle')
  d.innerHTML = '<div class="zbd-head"><div><div class="zbd-eyebrow">Datenbank</div><h2 id="zbdTitle">Welche Excel-Datei soll geöffnet werden?</h2><p class="zbd-sub"></p></div>' +
    '<button type="button" class="zbd-x" aria-label="Schliessen" title="Schliessen">&times;</button></div><div class="zbd-list"></div>' +
    '<div class="zbd-foot"><span class="zbd-note" role="status"></span><span class="zbd-acts"><button type="button" class="zbd-btn pri" data-act="perm" hidden>Tool-Ordner erlauben</button>' +
    '<button type="button" class="zbd-btn" data-act="pick">Andere Datei wählen …</button><button type="button" class="zbd-btn ghost" data-act="close">Abbrechen</button></span></div>'
  document.body.appendChild(d)
  d.querySelector('.zbd-x').onclick = zbDbClose
  d.addEventListener('cancel', () => { zbDbFiles = [] })
  d.querySelector('.zbd-list').addEventListener('click', async e => {
    const b = e.target.closest('.zbd-file'); if (!b) return
    const en = zbDbFiles[+b.dataset.i]; if (!en) return
    b.disabled = true; b.classList.add('busy')
    if (!(await folderOpen(en))) { b.disabled = false; b.classList.remove('busy'); d.querySelector('.zbd-note').textContent = 'Die Datei konnte nicht geöffnet werden.' }
  })
  d.querySelector('.zbd-foot').addEventListener('click', async e => {
    const a = e.target.closest('[data-act]'); if (!a) return
    const act = a.dataset.act
    if (act === 'close') zbDbClose()
    else if (act === 'perm') zbRenewPerm()
    else if (act === 'pick') { zbDbClose(); const f = await pick(); return f }
  })
  return d
}
function zbDbDialog(files, opts) {
  const d = zbDbBuild(); zbDbFiles = files || []; zbDbOpts = opts || {}
  const last = lsGet(FILE_NAME_KEY)
  d.querySelector('.zbd-sub').textContent = opts.needPerm
    ? 'Tool-Ordner «' + opts.dir + '» – der Zugriff ist abgelaufen.'
    : 'Tool-Ordner «' + opts.dir + '» · ' + zbCountText(files.length) + ' – bitte wählen Sie die Datenbank.'
  d.querySelector('.zbd-list').innerHTML = (files || []).map((f, i) =>
    '<button type="button" class="zbd-file" data-i="' + i + '"><span class="zbd-xl" aria-hidden="true">XLSX</span><span class="zbd-txt"><strong>' + zbEsc(f.name) + '</strong><small>' +
    [zbFmtSize(f.size), f.mtime ? 'geändert ' + zbFmtTime(f.mtime) : ''].filter(Boolean).join(' · ') + '</small></span>' +
    (f.name === last ? '<span class="zbd-tag">zuletzt geöffnet</span>' : '') + '<span class="zbd-go">Öffnen</span></button>').join('') ||
    '<p class="zbd-empty">Erlauben Sie den Zugriff auf den Tool-Ordner – die App listet dann alle Excel-Dateien auf.</p>'
  const note = d.querySelector('.zbd-note')
  note.textContent = opts.needPerm ? 'Tipp: Im Hinweis des Browsers «Bei jedem Besuch erlauben» wählen – dann öffnet die App beim nächsten Start automatisch.' : (opts.fresh ? 'Hinweis: In diesem Ordner liegt die Programmdatei Sicherheitssoftware_Zoo_Basel.html nicht.' : '')
  d.querySelector('[data-act=perm]').hidden = !opts.needPerm
  d.querySelector('[data-act=pick]').hidden = !!opts.needPerm
  if (!d.open) d.showModal()
  setTimeout(() => { const b = d.querySelector('.zbd-file'); if (b) b.focus() }, 30)
}
function zbDbClose() { const d = document.getElementById('zbDbDlg'); zbDbFiles = []; if (d && d.open) d.close() }
// ---------- Startbildschirm: Hinweiszeile unter «Excel-Datei auswählen» ----------
async function zbRenderDirStart() {
  const z = document.getElementById('zbDirStart'); if (!z) return
  if (zbRenderDirStart.busy) return; zbRenderDirStart.busy = 1
  try {
    let html = ''
    if (zbDirSupported()) {
      const dir = await folderGet()
      if (!dir) html = '<button type="button" class="zbd-link" onclick="zbConnectFolder()">Tool-Ordner verbinden – Excel-Datei beim Start automatisch finden</button>'
      else {
        const perm = await handlePermission(dir, 'read', false)
        if (perm !== 'granted') html = 'Tool-Ordner «' + zbEsc(dir.name) + '» ist verbunden. <button type="button" class="zbd-link" onclick="zbRenewPerm()">Zugriff erneuern</button>'
        else {
          let n = folderState.count
          if (n == null) { try { n = (await folderList(dir)).length } catch (e) { n = 0 } folderState = { name: dir.name, perm, count: n } }
          html = 'Tool-Ordner «' + zbEsc(dir.name) + '»: ' + zbCountText(n) + '. <button type="button" class="zbd-link" onclick="zbRenewPerm()">Erneut suchen</button> <button type="button" class="zbd-link" onclick="zbConnectFolder()">Anderen Ordner</button>'
        }
      }
    }
    if (z.dataset.h !== html) { z.innerHTML = html; z.dataset.h = html }
  } finally { setTimeout(() => { zbRenderDirStart.busy = 0 }, 60) }
}
// Status für die Einstellungsseite
async function zbDirStatus() {
  const s = { supported: zbDirSupported(), name: '', perm: '', count: null }
  if (!s.supported) return s
  const dir = await folderGet(); if (!dir) return s
  s.name = dir.name; s.perm = await handlePermission(dir, 'read', false)
  if (s.perm === 'granted') { try { s.count = (await folderList(dir)).length } catch (e) { s.count = null } }
  return s
}
async function zbDirScan() {           // Knopf in den Einstellungen: Ordner jetzt durchsuchen
  const dir = await folderGet(); if (!dir) { await zbConnectFolder(); return }
  let p = folderState.perm || ''; if (p !== 'granted') { p = await handlePermission(dir, 'read', false); if (p !== 'granted') { await zbRenewPerm(); return } }
  let files = []; try { files = await folderList(dir) } catch (e) { }
  folderState = { name: dir.name, perm: p, count: files.length }
  if (files.length === 1) { if (!(await folderOpen(files[0]))) zbSay('1 Excel-Datei in «' + dir.name + '»: ' + files[0].name) }
  else if (files.length > 1) zbDbDialog(files, { dir: dir.name })
  else zbSay('Im Tool-Ordner «' + dir.name + '» wurde keine Excel-Datei gefunden')
  if (typeof zbRenderSettings === 'function') zbRenderSettings()
}
// ---------- Stil (identisch in beiden Modulen) ----------
;(function zbDirCss() {
  if (document.getElementById('zbDirCss')) return
  const s = document.createElement('style'); s.id = 'zbDirCss'
  s.textContent = [
    '#zbDbDlg{width:min(640px,100%)}',
    '.zbd{font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#12352f}',
    '.zbd-head{display:flex;align-items:flex-start;gap:14px;padding:22px 24px 14px;border-bottom:1px solid #edf2ef}',
    '.zbd-head>div{flex:1;min-width:0}',
    '.zbd-eyebrow{font-size:11px;letter-spacing:1.8px;font-weight:800;color:#789188;text-transform:uppercase;margin-bottom:6px}',
    '.zbd-head h2{margin:0;font-size:20px;line-height:1.25;letter-spacing:-.2px}',
    '.zbd-sub{margin:6px 0 0;color:#5d726d;font-size:13px}',
    '.zbd-x{border:0;background:none;color:#5d726d;font-size:24px;line-height:1;padding:2px 6px;border-radius:8px;cursor:pointer}',
    '.zbd-x:hover{background:#eef4f1;color:#063f3d}',
    '.zbd-list{display:flex;flex-direction:column;gap:8px;padding:16px 24px;max-height:min(52vh,440px);overflow:auto}',
    '.zbd-file{display:flex;align-items:center;gap:13px;width:100%;text-align:left;padding:12px 14px;border:1px solid #dfeae5;border-radius:11px;background:#fff;cursor:pointer;font:inherit;color:inherit;transition:border-color .15s,background .15s,box-shadow .15s}',
    '.zbd-file:hover,.zbd-file:focus-visible{border-color:#8fc9b6;background:#f5fbf8;box-shadow:0 0 0 3px rgba(15,106,93,.12);outline:0}',
    '.zbd-file.busy{opacity:.6;cursor:default}',
    '.zbd-xl{flex:0 0 40px;height:40px;border-radius:9px;background:#ddf4ed;color:#0f6a5d;display:flex;align-items:center;justify-content:center;font:800 10.5px Inter,system-ui,sans-serif;letter-spacing:.4px}',
    '.zbd-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}',
    '.zbd-txt strong{font-size:14px;font-weight:700;word-break:break-all}',
    '.zbd-txt small{font-size:12.5px;color:#5d726d}',
    '.zbd-tag{flex:0 0 auto;font-size:11px;font-weight:700;color:#0f6a5d;background:#e6f4ee;border-radius:999px;padding:3px 9px}',
    '.zbd-go{flex:0 0 auto;font-size:12.5px;font-weight:700;color:#0f6a5d;padding:6px 10px;border-radius:8px;border:1px solid #cfe0d8;background:#fff}',
    '.zbd-file:hover .zbd-go{background:#063f3d;border-color:#063f3d;color:#fff}',
    '.zbd-empty{margin:4px 0;color:#5d726d;font-size:13.5px}',
    '.zbd-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:14px 24px;border-top:1px solid #edf2ef;background:#fbfdfc}',
    '.zbd-note{flex:1;min-width:200px;font-size:12.5px;color:#5d726d}',
    '.zbd-acts{display:flex;gap:8px;flex-wrap:wrap}',
    '.zbd-btn{border:1px solid #cfe0d8;background:#fff;color:#0f5a4f;border-radius:8px;padding:9px 13px;font:600 13px Inter,system-ui,sans-serif;cursor:pointer}',
    '.zbd-btn:hover{background:#eff8f3}.zbd-btn.pri{background:#063f3d;border-color:#063f3d;color:#fff}.zbd-btn.pri:hover{background:#0a524d}',
    '.zbd-btn.ghost{border-color:transparent;background:none;color:#5d726d}',
    '.zbd-link{display:inline;border:0;background:none;padding:0;margin:0 2px;color:#0f6a5d;font:inherit;font-weight:750;cursor:pointer;text-decoration:underline;text-underline-offset:2px}',
    '.zbd-link:hover{color:#063f3d}',
    '.zbd-start{margin-top:12px;font-size:13px;color:#5d726d;line-height:1.5}',
    '.zbf{position:fixed;right:16px;top:78px;z-index:99997;width:min(380px,calc(100vw - 32px));box-sizing:border-box;display:flex;gap:12px;align-items:flex-start;background:#fff;color:#12352f;border:1px solid #bfe0d3;border-radius:12px;box-shadow:0 12px 34px rgba(6,63,61,.22);padding:14px 14px 14px 16px;font:13px/1.45 Inter,system-ui,sans-serif}',
    '.zbf-txt{flex:1;min-width:0}.zbf-txt b{display:block;font-size:14px;margin-bottom:3px;color:#063f3d}.zbf-txt small{display:block;font-size:12.5px;color:#4f6660}',
    '.zbf-acts{display:flex;flex-direction:column;gap:6px;align-items:flex-end}',
    '.zbf-btn{background:#063f3d;color:#fff;border:0;border-radius:7px;padding:7px 11px;font:600 12.5px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap}',
    '.zbf-btn:hover{background:#0a524d}',
    '.zbf-x{border:0;background:none;color:#7a8f8a;font-size:18px;line-height:1;cursor:pointer;padding:0 2px}'
  ].join('')
  document.head.appendChild(s)
})()
// Startbildschirm-Hinweis aktuell halten (Startansicht wird bei jedem go() neu aufgebaut)
;(function zbDirObserve() {
  let t = null
  const upd = () => { clearTimeout(t); t = setTimeout(zbRenderDirStart, 40) }
  const boot = () => { if (!document.body) return; new MutationObserver(m => { if (document.getElementById('zbDirStart')) upd() }).observe(document.body, { childList: true, subtree: true }) }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot()
})()
// Kommt die Datei aus dem anderen Modul, schliesst sich ein offenes Fenster
window.addEventListener('message', e => { const d = e.data; if (d && typeof d === 'object' && d.type === 'zoo-sibe-file') zbDbClose() })
