// ---------- Sortierbare Tabellen ----------
let sortState={col:0,dir:-1}
function sortRowsCompare(x,y,keys){const k=keys[sortState.col]||keys[0],d=sortState.dir,a=k(x),b=k(y);if(typeof a==='number'&&typeof b==='number')return a===b?0:(a<b?-1:1)*d;return String(a??'').localeCompare(String(b??''),'de-CH',{numeric:true})*d}
function sortRows(rows,keys){return [...rows].sort((x,y)=>sortRowsCompare(x,y,keys))}
function sortTh(i){if(sortState.col===i)sortState.dir=-sortState.dir;else sortState={col:i,dir:1};if(typeof list==='function')list()}
function sortHead(labels){return labels.map((t,i)=>'<th scope="col" data-col="'+i+'" onclick="sortTh('+i+')" onkeydown="if(event.target===this&&(event.key===\'Enter\'||event.key===\' \')){event.preventDefault();sortTh('+i+')}"><span>'+esc(t)+'</span><span class="sort-ind" aria-hidden="true"></span></th>').join('')}
function sortMark(){document.querySelectorAll('th[data-col]').forEach(th=>{const i=Number(th.dataset.col),on=i===sortState.col;th.setAttribute('aria-sort',on?(sortState.dir>0?'ascending':'descending'):'none');th.classList.toggle('sorted',on);th.querySelector('.sort-ind').textContent=on?(sortState.dir>0?'▲':'▼'):'↕'})}
