# Sicherheitssoftware Zoo Basel

Lokale Anwendung für die Arbeitssicherheit Zoo Basel mit zwei Modulen: **Meldungen & Massnahmen** (Sicherheitsanliegen erfassen, einer Person zuweisen, Massnahmen bis zum Abschluss begleiten, Berichte und Archiv) und **Ereignisprotokoll Berufsunfälle** (Ereignisse und Beinaheereignisse, Verweislisten, Objekte). Die App ist eine einzelne HTML-Datei, läuft ohne Installation und ohne Server. Als einzige Datenquelle dient eine Excel-Datei; im Tool selbst sind keine Daten gespeichert.

## Benutzung

1. `Sicherheitssoftware_Zoo_Basel.html` herunterladen und zusammen mit der Excel-Datei «Ereignisse+Meldungen.xlsx» in einen eigenen Ordner legen (z. B. `Sicherheitssoftware`).
2. Eine Verknüpfung zur HTML-Datei auf den Desktop legen (Rechtsklick auf die Datei → Senden an → Desktop (Verknüpfung erstellen)).
3. Mit Google Chrome oder Microsoft Edge öffnen (andere Chromium-Browser funktionieren ebenfalls).
4. Beim ersten Start den **Tool-Ordner verbinden** (Hinweis oben rechts «Tool-Ordner wählen» oder «Einstellungen» → «Tool-Ordner verbinden …») und dabei den Ordner wählen, in dem das Tool und die Excel-Datei liegen. Im Browser-Hinweis «Bei jedem Besuch erlauben» wählen.
5. Ab dann prüft die App beim Start den Tool-Ordner selbst: Genau eine Excel-Datei → sie wird automatisch geöffnet. Mehrere → «Welche Excel-Datei soll geöffnet werden?». Keine → Startbildschirm «Excel-Datei auswählen». In beiden Modulen gilt dieselbe Datei.
6. Ohne Ordnerverbindung funktioniert alles wie bisher: einmal «Excel-Datei auswählen», danach lädt die App diese Datei bei jedem Start automatisch.

Die Ordner- und Dateiverbindung speichert der Browser je Rechner (Chrome/Edge). Muss man den Browser-Speicher leeren oder wechselt man das Gerät, genügt es, den Tool-Ordner bzw. die Excel-Datei einmal neu auszuwählen; es gehen dabei keine Daten verloren.

## Version und Update-Prüfung

Die laufende Version steht in der Seitenleiste beider Module unten links (z. B. «Version 1.1.2») sowie in der Fusszeile der Startansicht. Ein Klick auf «Version …» sucht sofort bei GitHub nach einer neuen Version und meldet das Ergebnis unten rechts. Ist die Programmdatei auf dem PC älter als die laufende Version (z. B. nach einem Update), zeigt die Anzeige zusätzlich «Programmdatei …» und das Fenster zum Ersetzen der Programmdatei geht nach dem Start automatisch auf (siehe «Updates»).

## Einstellungen

«Einstellungen» ist eine eigene Seite (kein Pop-up): Über den Knopf «Einstellungen» unten in der Seitenleiste – in beiden Modulen identisch – öffnet sich die Seite mit vier Karten. Sie sehen dort, welche Excel-Datei gerade verbunden ist, wo sie liegt (Ordner des Tools), wie gross sie ist, wann sie zuletzt geladen wurde und wie viele Datensätze sie enthält. Dort wählen Sie auch eine andere Excel-Datei («Andere Excel-Datei wählen …»), laden die verbundene Datei neu oder suchen nach Updates. Die Einstellungen zeigen ausserdem die laufende Version, die Version der Programmdatei auf dem PC und wann zuletzt nach Updates gesucht wurde; die automatische Prüfung lässt sich dort ein- und ausschalten.

Solange Änderungen noch nicht in der Excel-Datei gespeichert sind, erscheint oben ein roter Hinweis mit dem Knopf «Jetzt speichern», der die verbundene Datei ohne Dialog aktualisiert.

## Archiv
Das Archiv zeigt genau einen Bereich: alle abgeschlossenen Anliegen (Status «Abgeschlossen» oder «Keine Massnahme»). Zusätzlich liest die App das Blatt «Archiv» der Excel-Datei mit; Meldungen, die nur dort stehen, erscheinen im Archiv mit Status und allen Angaben und lassen sich per Klick schreibgeschützt ansehen – geändert werden sie weiterhin in Excel. Beim Export bleiben diese Meldungen im Blatt «Archiv» erhalten.

Eine Massnahme mit Status «Abgeschlossen» verlässt die Ansicht «Massnahmen» automatisch; sie bleibt über den Statusfilter «Abgeschlossen» (mit Suche) erreichbar. In der Excel-Datei stehen Massnahmen mit ihrem Status im Blatt «Massnahmen».

## Personen
In beiden Modulen wird dieselbe Liste verwendet: Reto Lehmann (SiBe), Flurin Bär (SiBe), Pinkas Kopp (SiBe), Emma Vankerkom (SiBe Brandschutz), Michael Joss (SiBe Elektro), Henning Peters. Die Anzeige erfolgt mit vollem Namen und Rolle («Name – Rolle», in Tabellen mit Rollen-Etikett); zusätzlich erscheinen die Einträge der Verweislisten aus der Excel. Gespeichert wird in der Excel wie bisher: Vorname im Modul Meldungen & Massnahmen, Kürzel in Berufsunfällen (RLE, FBA, PKO, EVK, MJO, HPE). Die Auswahllisten der Excel-Datei bleiben unverändert.

## Speichern und Export

Der Export legt im Ordner der Excel-Datei – also dort, wo das Tool liegt – eine neue Datei «Ereignisse+Meldungen_JJJJMMTT.xlsx» an; der Speicherdialog öffnet sich bereits in diesem Ordner. Der Knopf «In «Datei» aktualisieren» schreibt ohne Dialog direkt in die verbundene Datei. Beim Export wird ausschliesslich der Inhalt verändert; Formatierung, Vorlagen, Filter, Auswahllisten und alle übrigen Bestandteile der Excel-Datei bleiben unverändert. Die Datei wird nach dem Export in beiden Modulen übernommen.

## Updates

Die jeweils aktuelle Version liegt in diesem Repository. Beim Start prüft das Tool höchstens einmal pro Tag, ob auf GitHub eine neuere Version vorliegt (Internet erforderlich). Ist das der Fall, erscheint unten rechts «Version x.y.z verfügbar» mit dem Knopf «Jetzt installieren». Die neue Version wird geladen, ihre Prüfsumme und Skripte werden kontrolliert, und sie ersetzt nach einem Neustart die bisherige. Schlägt der Start der neuen Version fehl, kann die vorherige Version wiederhergestellt werden. Excel-Datei und die verbundene Datei bleiben dabei unberührt.

Nachdem die neue Version läuft, ist die Programmdatei auf dem PC (z. B. im Tool-Ordner oder hinter der Desktop-Verknüpfung) noch die alte. Dafür geht nach dem Start automatisch ein Fenster auf: «Speicherort wählen & Datei ersetzen». Dabei öffnet sich der Speicherdialog des Browsers – die bisherige `Sicherheitssoftware_Zoo_Basel.html` im Tool-Ordner wählen und «Ersetzen» bestätigen. Die Datei wird direkt überschrieben; die Excel-Datei im gleichen Ordner bleibt unverändert. Derselbe Knopf steht auf der Seite «Einstellungen» unter «Programm-Update».

Bis die Datei ersetzt ist, bleibt die neue Version trotzdem erhalten: Sie wird im Browser gesichert und beim nächsten Start automatisch gestartet. In Browsern ohne Speicherdialog (z. B. Firefox) wird die neue Programmdatei heruntergeladen; sie muss dann von Hand über die alte kopiert werden. Wer möchte, kann auch direkt die neue `Sicherheitssoftware_Zoo_Basel.html` aus diesem Repository über die alte Datei kopieren.

## Datenschutz

Im Repository liegen nur Programm und Gestaltung. Es enthält keine Anliegen, Ereignisse, Namen oder andere Daten. Alle Inhalte stehen in der Excel-Datei und werden ausschliesslich lokal im Browser verarbeitet. Die einzige Internetverbindung ist die Update-Prüfung auf GitHub.

## Desktop-Icon

Im Ordner `icon/` liegt das Icon im Zoo-Basel-Stil (`Sicherheitssoftware_Zoo_Basel.ico`). Bei den Eigenschaften der Desktop-Verknüpfung unter «Anderes Symbol …» die ICO-Datei wählen, damit die Verknüpfung das Zoo-Icon zeigt.

## Release erstellen

1. `APP_VERSION` und `APP_DATUM` in `src/build/version.py` erhöhen und die Änderungen in `CHANGELOG.txt` eintragen.
2. `python3 release.py` – baut beide Module und die gemeinsame App, kopiert `Sicherheitssoftware_Zoo_Basel.html` ins Repo-Root und schreibt `version.json` mit Prüfsumme.
3. Committen, nach `main` pushen, Tag `v<version>` setzen und auf GitHub ein Release anlegen.

Benötigt Python 3 für die Build-Skripte.

## Quellcode

| Datei | Inhalt |
|---|---|
| `Sicherheitssoftware_Zoo_Basel.html` | Fertige Anwendung (wird von den Tools geladen) |
| `version.json` | Aktuelle Version mit Datum, Prüfsumme und Änderungen |
| `src/build/update.js` | Update-Funktion (GitHub-Abruf, Prüfsumme, Installation, Wiederherstellung) |
| `lib/lz-string.min.js` | Kompression der gespeicherten Version (MIT-Lizenz) |
| `src/build/combined.py` | Baut die gemeinsame App aus den beiden Modulen |
| `src/build/build.py`, `asgs_base.js`, `report.js`, `archive.js` | Modul Meldungen & Massnahmen |
| `src/build/build_bu.py`, `bu/` | Modul Ereignisprotokoll Berufsunfälle |
| `src/build/people.js` | Gemeinsame Personenliste beider Module |
| `src/build/filedb.js`, `folder.js` | Verbundene Excel-Datei (Auswahl, automatisches Laden, Speichern); Tool-Ordner (Ordnerprüfung beim Start) |
| `src/build/excel.js`, `cellpatch.js` | Export, der nur Zellinhalte verändert |
| `src/build/bridge.js` | Austausch der Datei zwischen den Modulen |
