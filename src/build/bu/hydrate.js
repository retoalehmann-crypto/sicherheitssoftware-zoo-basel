function hydrate(d){
for(const col of Object.keys(VLIST)){const k=VLIST[col];if(!d.v[k])d.v[k]=[];if(d.v[k].length)continue;const name=ECOLS[ECOLS.indexOf(col)+1]
for(const line of (d.vrows||[]).slice(1)){const x=(line||[])[ECOLS.indexOf(col)];if(x===null||x===undefined||String(x).trim()==='')break;const nm=(line||[])[ECOLS.indexOf(name)];d.v[k].push(['A','C','E','G','I','M','O'].includes(col)?[String(x).trim(),String(nm??'').trim()]:[String(x).trim(),''])}}
for(let i=(d.vrows||[]).length;i>0&&!d.vrows[i-1];i--)d.vrows.length=i
return d}
