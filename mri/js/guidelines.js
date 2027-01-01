'use strict';
(() => {
 const q=document.getElementById('mgQuery'),cat=document.getElementById('mgCategory'),region=document.getElementById('mgRegion'),year=document.getElementById('mgYear');
 const cards=document.getElementById('mgResults'),count=document.getElementById('mgCount'),chips=document.getElementById('mgCats'),more=document.getElementById('mgMore');
 const categories=['撮像・定量','安全管理','精度管理','画像診断全般','研究・参考'];
 const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s・]/g,'');
 function options(el,values){for(const value of values){const o=document.createElement('option');o.value=value;o.textContent=value;el.append(o)}}
 options(cat,categories);
 options(region,[...new Set(mriGuidelineIndex.map(e=>e.region))]);
 options(year,[...new Set(mriGuidelineIndex.map(e=>e.year))].sort((a,b)=>b.localeCompare(a,'ja',{numeric:true})));
 let limit=40;
 for(const name of categories){const b=document.createElement('button');b.type='button';b.textContent=name;b.addEventListener('click',()=>{cat.value=cat.value===name?'':name;reset()});chips.append(b)}
 function render(){
  cards.replaceChildren();
  for(const b of chips.children)b.setAttribute('aria-pressed',String(b.textContent===cat.value));
  const words=q.value.trim().split(/\s+/).filter(Boolean).map(norm);
  // Keep the broad diagnostic index out of the initial view.
  const matches=mriGuidelineIndex.filter(e=>(cat.value?e.category===cat.value:(words.length||region.value||year.value||e.category!=='画像診断全般'))&&(!region.value||e.region===region.value)&&(!year.value||e.year===year.value)&&words.every(w=>norm([e.title,e.source,e.category,e.region,e.year,e.terms].join(' ')).includes(w)));
  count.textContent=matches.length+'件'+(!cat.value&&!words.length&&!region.value&&!year.value?'（画像診断全般は種類から選択）':'');
  for(const e of matches.slice(0,limit)){
   const card=document.createElement('article');card.className='mg-result';
   const title=document.createElement('h3');title.textContent=e.title;
   const meta=document.createElement('p');meta.textContent=[e.category,e.region,e.year,e.source].join(' · ');
   const link=document.createElement('a');link.href=e.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='公式資料を開く ↗';
   card.append(title,meta,link);cards.append(card);
  }
  if(!matches.length){const p=document.createElement('p');p.textContent='一致する資料がありません。別の語句や種類をお試しください。';cards.append(p)}
  more.hidden=matches.length<=limit;
 }
 function reset(){limit=40;render()}
 q.addEventListener('input',reset);for(const el of [cat,region,year])el.addEventListener('change',reset);
 more.addEventListener('click',()=>{limit+=40;render()});render();
})();
