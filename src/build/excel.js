async function excel(button,mode='save'){
 window.__zooExporting=1
 const error=$('#excelError')
 if(error)error.hidden=true
 button.disabled=true
 try{
   if(!fileLoaded)throw new Error('Bitte zuerst die Excel-Datei laden.')
   prepareExport()
   const output=workbook(db,today()),name=exportName()
   if(mode==='inplace'){
     const r=await writeToConnectedFile(output)
     if(r!=='saved')throw new Error('Die Datei «'+((fileHandle&&fileHandle.name)||'Excel')+'» ist gerade nicht beschreibbar. Bitte «Speichern» verwenden.')
     dirty=false;updateStatus();expVersion++
     if(button.isConnected)dlg.close()
     toast('Excel-Datei «'+sourceName+'» aktualisiert.','Export gespeichert')
     return
   }
   let how='download'
   if(mode!=='download'&&window.showSaveFilePicker){
     const h=await saveExcelAs(output,name)
     if(h==='abort')return
     if(h){rememberHandle(h);if(typeof shareFileHandle==='function')shareFileHandle(h);sourceName=h.name;how='saveas'}
   }
   if(how==='download')downloadBlob(output,name)
   if(button.isConnected)dlg.close()
   dirty=false;expVersion=nextVersion(sourceName);updateStatus()
   if(how==='saveas')toast('Excel-Datei gespeichert: '+sourceName+'. Ab jetzt wird sie beim Start automatisch geladen.')
   else toast('Excel-Download gestartet: '+name+'. Bitte die Datei im Downloadordner prüfen.')
 }catch(e){const m=e.message||'Export fehlgeschlagen. Bitte nochmals versuchen.';if(error){error.textContent=m;error.hidden=false}else if(typeof toast==='function')toast(m,'Export fehlgeschlagen')}
 finally{button.disabled=false;window.__zooExporting=0}
}
