"""Erstellt ein Release für GitHub:
  - baut die Sicherheitssoftware aus den Quellen in src/build/ (Ausgabe nach src/output/)
  - kopiert Sicherheitssoftware_Zoo_Basel.html ins Repo-Root
  - schreibt version.json (Version und Datum aus src/build/version.py, Änderungen aus CHANGELOG.txt, SHA-256)

Aufruf:
  python3 release.py                 -> Notizen aus dem Abschnitt «## <version>» in CHANGELOG.txt
  python3 release.py "Änderung 1|Änderung 2"

Danach:  git add -A && git commit -m "v<version>" && git push
         git tag v<version> && git push origin v<version>
         gh release create v<version> --title "v<version>" --notes-file ...
"""
import subprocess, hashlib, json, pathlib, re, sys

D = pathlib.Path(__file__).resolve().parent
SRC = D / 'src' / 'build'
OUT = D / 'src' / 'output'
DATEI = 'Sicherheitssoftware_Zoo_Basel.html'

env = {}
subprocess.run([sys.executable, str(SRC / 'combined.py')], check=True, cwd=SRC)
ver = re.search(r'APP_VERSION\s*=\s*"([^"]+)"', (SRC / 'version.py').read_text()).group(1)
datum = re.search(r'APP_DATUM\s*=\s*"([^"]+)"', (SRC / 'version.py').read_text()).group(1)
html = (OUT / DATEI).read_bytes()
(D / DATEI).write_bytes(html)


def abschnitt(v):
    teile = re.split(r'(?m)^##\s+(\S+)\s*$', (D / 'CHANGELOG.txt').read_text(encoding='utf-8'))
    for i in range(1, len(teile), 2):
        if teile[i] == v:
            return teile[i + 1]
    return None


if len(sys.argv) > 1:
    notizen = sys.argv[1].split('|')
else:
    notizen = (abschnitt(ver) or '').strip().splitlines()
notizen = [n.lstrip('- ').strip() for n in notizen if n.strip()]
j = {'version': ver, 'datum': datum, 'datei': DATEI, 'sha256': hashlib.sha256(html).hexdigest(), 'notizen': notizen}
(D / 'version.json').write_text(json.dumps(j, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Release', ver, j['sha256'][:12], '|', len(notizen), 'Notizen')
