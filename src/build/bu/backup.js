function backup(){
const picker=!!window.showSaveFilePicker,inPlace=!!(fileHandle&&fileHandle.createWritable)
show('Daten exportieren','<div class="pad form"><p class="wide muted">Die neue Excel-Datei enthält alle Ereignisse, auch ausgefilterte, sowie die aktuellen Verweislisten – in derselben Gliederung wie deine Excel-Datei.</p>'
+(picker?'<button class="wide primary" onclick="excel(this,\'save\')">'+icon('fo')+'Speichern – Ordner der Excel-Datei</button>':'<button class="wide primary" onclick="excel(this,\'download\')">'+icon('d')+'Herunterladen (.xlsx)</button>')
+(inPlace?'<button class="wide" onclick="excel(this,\'inplace\')">'+icon('d')+'In «'+esc(sourceName)+'» aktualisieren</button>':'')
+(picker?'<p class="wide muted" id="saveAsHint">Der Speicherdialog öffnet sich im Ordner der geladenen Excel-Datei. Die gespeicherte Datei wird ab dem nächsten Start automatisch geladen.</p>':'<p class="wide muted" id="saveAsHint">Die Datei wird in den Downloadordner gespeichert.</p>')
+(picker?'<button class="wide" onclick="excel(this,\'download\')">'+icon('d')+'Herunterladen (.xlsx)</button>':'')
+'<p class="wide muted">Originalvorlage mit «BU und Beinaheereignisse», «Verweislisten» und «Objekte». Alle Blätter sind mit Filterpfeilen ausgestattet.</p><div class="wide notice" hidden id="excelError"></div></div>','Originalvorlage mit allen aktuellen Daten')
}
