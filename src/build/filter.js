// ---------- Sortier-/Filterpfeile auf allen Listen im Excel-Export ----------
function ensureFilters(parts){
for(const key of ['xl/tables/table1.xml','xl/tables/table2.xml']){
const x=parts[key];if(!x||/<autoFilter\b/.test(x))continue
const ref=(x.match(/<table\b[^>]*\bref="([A-Z]+\d+:[A-Z]+\d+)"/)||[])[1]
if(ref)parts[key]=x.replace('<tableColumns',()=>'<autoFilter ref="'+ref+'"/><tableColumns')
}
}
