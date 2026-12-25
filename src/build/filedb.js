// ---------- Excel-Datei: Auswahl, automatisches Laden, Zurückspeichern ----------
// Die Excel-Datei liegt neben dem Tool. Wird sie beim ersten Start einmal gewählt, merkt sich
// die App über das Datei-Handle des Browsers (IndexedDB), welche Datei gemeint ist, lädt sie bei
// jedem weiteren Start automatisch und schreibt Exporte standardmässig direkt in diese Datei –
// also in denselben Ordner wie das Tool. Ohne Datei-Handle (z. B. Firefox) wird wie bisher
// heruntergeladen; «Speichern unter …» schlägt den Ordner der geöffneten Datei vor.
const FILE_DB = 'zoo-sibe-files', FILE_STORE = 'handles', FILE_KEY = 'excel', FILE_NAME_KEY = 'zoo-sibe-dateiname'
const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
let fileHandle = null
function xlsxTypes() { return [{ description: 'Excel-Arbeitsmappe', accept: { [XLSX_MIME]: ['.xlsx'] } }] }
function lsGet(k) { try { return localStorage.getItem(k) } catch (e) { return null } }
function lsSet(k, v) { try { localStorage.setItem(k, v) } catch (e) { } }
function idb() {
  return new Promise((res, rej) => {
    let r
    try { r = indexedDB.open(FILE_DB, 1) } catch (e) { rej(e); return }
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(FILE_STORE)) r.result.createObjectStore(FILE_STORE) }
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error || new Error('IndexedDB'))
  })
}
// Testhilfe (nur aktiv, wenn eine Testseite window.__reviveHandle vorgibt): simulierte Handles ohne Methoden
function reviveHandle(h) { return h && typeof h.getFile !== 'function' && typeof window.__reviveHandle === 'function' ? window.__reviveHandle(h) : h }
async function idbGetHandle() {
  try { const db = await idb(); return reviveHandle(await new Promise((res) => { const t = db.transaction(FILE_STORE, 'readonly').objectStore(FILE_STORE).get(FILE_KEY); t.onsuccess = () => res(t.result || null); t.onerror = () => res(null) })) } catch (e) { return null }
}
async function idbSetHandle(h) {
  try { const db = await idb(); await new Promise((res, rej) => { const tx = db.transaction(FILE_STORE, 'readwrite'), t = tx.objectStore(FILE_STORE); if (h) t.put(h, FILE_KEY); else t.delete(FILE_KEY); tx.oncomplete = res; tx.onerror = () => rej(tx.error) }) } catch (e) { }
}
function rememberHandle(h) { fileHandle = h || null; lsSet(FILE_NAME_KEY, h && h.name || ''); idbSetHandle(h) }
async function handlePermission(h, mode, interactive) {
  if (!h || !h.queryPermission) return 'granted'
  try {
    let p = await h.queryPermission({ mode })
    if (p !== 'granted' && interactive) p = await h.requestPermission({ mode })
    return p
  } catch (e) { return 'denied' }
}
// Datei über den Systemdialog wählen (Chrome/Edge). Gibt das File oder null (abgebrochen) zurück.
async function pickExcelFile() {
  if (!window.showOpenFilePicker) return { file: null, handle: null, unsupported: true }
  let h
  try { h = (await window.showOpenFilePicker({ id: 'zoo-sibe', multiple: false, types: xlsxTypes() }))[0] } catch (e) { if (e && e.name === 'AbortError') return { file: null }; throw e }
  const f = await h.getFile()
  return { file: f, handle: h }
}
// Beim Start: zuletzt verwendete Datei ohne Dialog öffnen. Rückgabe: {buffer,name,handle} oder null.
async function autoOpenExcel() {
  const h = await idbGetHandle()
  if (h) {
    const p = await handlePermission(h, 'read', false)
    if (p === 'granted') {
      try { const f = await h.getFile(); return { buffer: await f.arrayBuffer(), name: f.name, handle: h } } catch (e) { await idbSetHandle(null) }
    } else { fileHandle = h }
    return null
  }
  // Ohne gemerktes Handle: Datei aus dem Tool-Ordner versuchen (z. B. wenn der Browser lokale
  // Ordnerzugriffe zulässt; Chrome braucht dafür das Startargument --allow-file-access-from-files).
  const names = [lsGet(FILE_NAME_KEY), 'Ereignisse+Meldungen.xlsx'].filter((n, i, a) => n && a.indexOf(n) === i)
  for (const n of names) {
    try {
      const r = await fetch(encodeURIComponent(n), { cache: 'no-store' })
      if (!r.ok) continue
      const b = await r.arrayBuffer()
      if (b.byteLength > 100) return { buffer: b, name: n, handle: null }
    } catch (e) { }
  }
  return null
}
// Liefert den Datei-Namen der zuletzt verbundenen Datei (für Hinweise im Startbildschirm)
function lastFileName() { return (fileHandle && fileHandle.name) || lsGet(FILE_NAME_KEY) || '' }
// Export: direkt in die verbundene Excel-Datei schreiben. Rückgabe: 'saved' | 'prompt' | 'fallback' | 'abort'
async function writeToConnectedFile(blob) {
  if (!fileHandle || !fileHandle.createWritable) return 'fallback'
  const p = await handlePermission(fileHandle, 'readwrite', true)
  if (p !== 'granted') return 'fallback'
  try { const w = await fileHandle.createWritable(); await w.write(blob); await w.close(); return 'saved' } catch (e) { return 'fallback' }
}
// Export «Speichern unter …»: Ordner der geöffneten Datei wird vorgeschlagen. Rückgabe: handle | 'abort' | null
async function saveExcelAs(blob, name) {
  if (!window.showSaveFilePicker) return null
  let h = null
  const opts = { suggestedName: name, id: 'zoo-sibe', types: xlsxTypes() }
  try { h = await window.showSaveFilePicker(fileHandle ? { ...opts, startIn: fileHandle } : { ...opts, startIn: 'desktop' }) }
  catch (e) { if (e && e.name === 'AbortError') return 'abort'; return null }
  const w = await h.createWritable(); await w.write(blob); await w.close()
  return h
}
function downloadBlob(blob, name) {
  const a = document.createElement('a'), u = URL.createObjectURL(blob)
  a.href = u; a.download = name; document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(u), 30000)
}
// Datei über den Systemdialog wählen und als «verbundene Datei» merken. Gibt das File oder null zurück.
async function openExcelFromPicker() {
  window.__zooUserPicked = true
  const r = await pickExcelFile()
  if (!r.file) return null
  if (r.handle) rememberHandle(r.handle)
  return r.file
}
// Beim Start ohne Dialog: zuletzt verbundene Datei laden (übernimmt die Rolle von loadFile im Modul).
async function autoStartExcel() {
  if (typeof loadFile !== 'function' || typeof readBook !== 'function' || typeof begin !== 'function') return
  if (typeof fileLoaded !== 'undefined' && fileLoaded) return
  if (typeof busy !== 'undefined' && busy) return
  if (typeof dirty !== 'undefined' && dirty) return
  if (window.__zooUserPicked) return
  // 1) Tool-Ordner (v1.1.2): verbundenen Ordner prüfen – eine Datei automatisch, mehrere mit Auswahl
  if (typeof folderAutoStart === 'function') {
    let taken = false
    try { taken = await folderAutoStart() } catch (e) { }
    if (taken) return
  }
  // 2) Wie bisher: zuletzt verbundene Datei ohne Dialog
  let r = null
  try { r = await autoOpenExcel() } catch (e) { r = null }
  if (!r || !r.buffer) { if (typeof folderAfterStart === 'function') { try { await folderAfterStart(false) } catch (e) { } } return }
  if (r.handle) fileHandle = r.handle
  try {
    const result = await readBook({ name: r.name, size: r.buffer.byteLength, arrayBuffer: async () => r.buffer })
    if (typeof dirty !== 'undefined' && dirty) return
    if (window.__zooUserPicked) return
    if (typeof fileLoaded !== 'undefined' && fileLoaded && typeof sourceName !== 'undefined' && sourceName !== r.name) return
    begin(result, r.name)
    lsSet(FILE_NAME_KEY, r.name)
    if (typeof shareLoadedFile === 'function') shareLoadedFile(r.buffer, r.name)
    const feedback = document.getElementById('feedback'); if (feedback) feedback.textContent = ''
    toast(r.name + ' automatisch geladen')
    if (typeof folderAfterStart === 'function') { try { await folderAfterStart(true) } catch (err) { } }
  } catch (e) {
    // Passt die Datei nicht zum Modul, bleibt der Startbildschirm mit Hinweis stehen.
    const feedback = document.getElementById('feedback'); if (feedback) feedback.textContent = ''
  }
}
