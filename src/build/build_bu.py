import json, pathlib, sys
B = pathlib.Path(__file__).resolve().parent
OUT = B.parent / 'output'
sys.path.insert(0, str(B))
import bu_icon as icg
import importlib.util as _il
_spec = _il.spec_from_file_location('version', str(B / 'version.py')); _v = _il.module_from_spec(_spec); _spec.loader.exec_module(_v)
APP_VERSION = _v.APP_VERSION

# Keine eingebettete Vorlage: alle Daten stehen in der Excel-Datei
template = {}
css = (B / 'style.css').read_text(encoding='utf-8') + (B / 'sort.css').read_text(encoding='utf-8') + (B / 'bu.css').read_text(encoding='utf-8')
body = (B / 'bu/body.html').read_text(encoding='utf-8')
assert body.count('BU_ICON64') == 1
body = body.replace('BU_ICON64', icg.ICON64)

def read(name):
    return (B / name).read_text(encoding='utf-8')

defaults_js = read('bu_defaults.js')
template_js = 'const TEMPLATE_ORIG=JSON.parse(' + json.dumps(json.dumps(template, ensure_ascii=False), ensure_ascii=False) + ')\nlet template=TEMPLATE_ORIG\n'
today_js = "const todayCompact=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'}).replaceAll('-','')\n"
sort_js = read('sort.js')
baseparts_js = read('baseparts.js')
xlsx_js = baseparts_js + '\n' + read('cellpatch.js') + '\n' + read('bu/xlsx.js')
app_js = read('people.js') + '\n' + read('bu/app.js').replace("const DEFAULT_STATE=()=>structuredClone(window.BU_DEFAULTS)", read('bu/hydrate.js') + "const DEFAULT_STATE=()=>hydrate(structuredClone(window.BU_DEFAULTS))")
assert 'function hydrate(' in app_js
excel_js = read('excel.js').replace('prepareExport()', '').replace("const output=workbook(db,today()),name=exportName()", "const output=workbook(db,today()),name=buExportName()").replace("expVersion=nextVersion(sourceName)", "expVersion=nextBuVersion(sourceName)")
assert 'buExportName()' in excel_js and 'nextBuVersion(sourceName)' in excel_js and 'nextVersion(' not in excel_js
backup_js = read('bu/backup.js')
settings_js = read('settings.js')
bridge_js = read('bridge.js')
assert 'function onPeerFile(' in app_js and 'shareLoadedFile(' in app_js

icon64_js = 'const ICON64=' + json.dumps(icg.ICON64) + '\n'
js = (icon64_js + today_js + defaults_js + template_js + sort_js + '\n' + xlsx_js + '\n' + read('filedb.js') + '\n' + read('folder.js') + '\n' + bridge_js + '\n' + app_js + '\n' + excel_js + '\n' + backup_js)

head = ('<!doctype html><html lang="de-CH"><head><meta charset="utf-8">'
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'self\' file:; base-uri \'none\'; form-action \'none\'; object-src \'none\'">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<meta name="theme-color" content="#063f3d">'
        '<link rel="icon" type="image/png" sizes="32x32" href="' + icg.ICON32 + '">'
        '<link rel="icon" type="image/png" sizes="192x192" href="' + icg.ICON192 + '">'
        '<link rel="apple-touch-icon" sizes="180x180" href="' + icg.ICON180 + '">'
        '<title>Zoo Basel – Ereignisprotokoll Berufsunfälle</title><style>' + css + '</style></head><body class="landing-mode">')

out = head + body + '<script>' + js + '</script><script>' + settings_js + '</script></body></html>'
OUT.mkdir(exist_ok=True)
dst = OUT / 'Ereignisprotokoll_Berufsunfaelle.html'
dst.write_text(out.replace('__APP_VERSION__', APP_VERSION).replace('v0.1</span>', 'v' + APP_VERSION + '</span>'), encoding='utf-8')
pathlib.Path('/tmp/bu_app.js').write_text(js, encoding='utf-8')
print('written', dst, len(out))
