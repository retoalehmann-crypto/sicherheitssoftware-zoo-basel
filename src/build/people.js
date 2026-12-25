// ---------- Gemeinsame SiBe-Liste (in beiden Modulen identisch) ----------
// Gespeichert wird in der Excel der bisherige Code: ASGS = Vorname (Auswahlliste «Erfasst von»/«Zuständig»),
// BU = Kürzel (Blatt «Verweislisten»). Angezeigt wird überall «Name – Rolle» bzw. Name mit Rollen-Etikett.
const ZB_PEOPLE = [
  ['RLE', 'Reto', 'Reto Lehmann', 'SiBe', []],
  ['FBA', 'Flurin', 'Flurin Bär', 'SiBe', ['Flurin Baer']],
  ['PKO', 'Pinkas', 'Pinkas Kopp', 'SiBe', []],
  ['EVK', 'Emma', 'Emma Vankerkom', 'SiBe Brandschutz', []],
  ['MJO', 'Michael', 'Michael Joss', 'SiBe Elektro', []],
  ['HPE', 'Henning', 'Henning Peters', '', []]
]
const zbNorm = s => String(s == null ? '' : s).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ')
function zbPerson(c) {
  const v = String(c == null ? '' : c).trim(); if (!v) return null
  const n = zbNorm(v)
  return ZB_PEOPLE.find(p => p[0] === v.toUpperCase() || zbNorm(p[1]) === n || zbNorm(p[2]) === n || p[4].some(a => zbNorm(a) === n)) || null
}
const zbName = c => { const p = zbPerson(c); return p ? p[2] : String(c == null ? '' : c) }
const zbRole = c => { const p = zbPerson(c); return p ? p[3] : '' }
const zbLabel = c => { const p = zbPerson(c); return p ? (p[3] ? p[2] + ' – ' + p[3] : p[2]) : String(c == null ? '' : c) }
/* Excel-Code einer Person: 'asgs' -> Vorname, 'bu' -> Kürzel; unbekannte Werte bleiben unverändert */
const zbCode = (c, mode) => { const p = zbPerson(c); return p ? (mode === 'bu' ? p[0] : p[1]) : String(c == null ? '' : c) }
const zbInitials = c => {
  const p = zbPerson(c)
  if (!p) { const s = String(c == null ? '' : c).trim(); return (s[0] || '?').toUpperCase() }
  const w = p[2].split(/\s+/); return (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase()
}
const zbRank = c => { const p = zbPerson(c); return p ? ZB_PEOPLE.indexOf(p) : 99 }
function zbPersonHtml(c) {
  if (!c) return '<span class="muted">–</span>'
  const r = zbRole(c), n = zbName(c)
  return '<span class="person-cell" title="' + esc(String(n) + (r ? ' – ' + r : '')) + '"><span class="avatar" style="background:' + avatarColor(n) + '">' + esc(zbInitials(c)) + '</span><span class="person-text"><span>' + esc(n) + '</span>' + (r ? '<small class="person-role">' + esc(r) + '</small>' : '') + '</span></span>'
}
