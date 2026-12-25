// ---------- Geteilte Datei zwischen den Modulen (gemeinsame App) ----------
// Wird ein Modul in der Hülle «Sicherheitssoftware Zoo Basel» geladen, meldet es die
// eingelesene Datei an die Hülle. Die Hülle gibt sie beim Modulwechsel an das andere
// Modul weiter, damit die Datei dort nicht erneut gewählt werden muss.
function embeddedFrame(){try{return !!window.parent&&window.parent!==window}catch(e){return false}}
function postToHost(msg){if(!embeddedFrame())return false;try{parent.postMessage(msg,'*');return true}catch(e){return false}}
function shareLoadedFile(buffer,name,h){if(!buffer)return;postToHost({type:'zoo-sibe-file',name:String(name||''),buffer,handle:h||null})}
window.addEventListener('message',e=>{
 const d=e.data
 if(d&&d.type==='zoo-sibe-handle'&&d.handle&&typeof d.handle.getFile!=='function'&&typeof window.__reviveHandle==='function')d.handle=window.__reviveHandle(d.handle)
 if(d&&d.type!=='zoo-sibe-handle')return
 if(d&&d.type==='zoo-sibe-handle'&&d.handle&&d.handle.getFile){const h=d.handle;rememberHandle(h);if(typeof updateStatus==='function')updateStatus();toast('Excel-Datei «'+h.name+'» wurde im anderen Modul geöffnet oder gespeichert – sie wird hier ebenfalls geladen.');(async()=>{try{await loadFile(await h.getFile())}catch(e){}})()}
})
window.addEventListener('message',async e=>{
 const d=e.data
 if(!d||typeof d!=='object')return
 if(d.type==='zoo-sibe-file'&&Object.prototype.toString.call(d.buffer)==='[object ArrayBuffer]'&&typeof window.onPeerFile==='function'){
  let ph=null;try{ph=reviveHandle(d.handle);if(!ph||typeof ph.getFile!=='function')ph=null}catch(e){ph=null}
  let ok=false
  try{ok=await window.onPeerFile(d.buffer,String(d.name||'Sicherheitssoftware_Zoo_Basel_Daten.xlsx'),ph)}catch(err){ok=false}
  if(ok)postToHost({type:'zoo-sibe-ack',name:String(d.name||'')})
 }
})
// Nach «Speichern unter …» teilt sich das Modul die neue Datei mit dem anderen Modul (dort wird sie ab jetzt
// automatisch geladen und beim Speichern vorgeschlagen).
function shareFileHandle(h){if(h)postToHost({type:'zoo-sibe-handle',handle:h,from:window.__zooModule||''})}
