'use strict';
(() => {
 const q=document.getElementById('mgQuery'),cat=document.getElementById('mgCategory'),region=document.getElementById('mgRegion'),year=document.getElementById('mgYear');
 const cards=document.getElementById('mgResults'),count=document.getElementById('mgCount'),chips=document.getElementById('mgCats'),more=document.getElementById('mgMore');
 const categories=['撮像・定量','安全管理','精度管理','画像診断全般','研究・参考'];
 const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s・]/g,'');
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
  const matches=mriGuidelineIndex.filter(e=>
   (cat.value?e.category===cat.value:e.category!=='画像診断全般'||e.mriTagged) &&
   (!region.value||e.region===region.value)&&(!year.value||e.year===year.value)&&
   words.every(w=>norm([e.title,e.family,e.source,e.category,e.region,e.year,e.terms].join(' ')).includes(w)));
  const groups=new Map();
  for(const e of matches){
   const key=e.family||norm(e.title);
   if(!groups.has(key))groups.set(key,[]);
   const docs=groups.get(key);
   if(!docs.some(d=>d.url===e.url))docs.push(e);
  }
  count.textContent=groups.size+'資料群（'+matches.length+'件の索引）';
  for(const docs of [...groups.values()].slice(0,limit)){
   const e=docs[0],card=document.createElement('article');card.className='mg-result';
   const title=document.createElement('h3');title.textContent=e.family||e.title;card.append(title);
   const meta=document.createElement('p');meta.textContent=[e.category,e.region].join(' · ');card.append(meta);
   const addLink=(parent,d)=>{
    const a=document.createElement('a');a.href=d.url;a.target='_blank';a.rel='noopener noreferrer';
    a.textContent=d.title+' ↗';parent.append(a);
    const p=document.createElement('p');p.textContent=d.source+' · '+d.year;parent.append(p);
   };
   addLink(card,e);
   if(docs.length>1){
    const details=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent='関連する細則・資料（'+(docs.length-1)+'件）';details.append(summary);
    for(const d of docs.slice(1))addLink(details,d);
    card.append(details);
   }
   cards.append(card);
  }
  if(!groups.size){const p=document.createElement('p');p.textContent='一致する資料がありません。別の語句や種類をお試しください。';cards.append(p)}
  more.hidden=groups.size<=limit;
 }
 function reset(){limit=40;render()}
 q.addEventListener('input',reset);for(const el of [cat,region,year])el.addEventListener('change',reset);
 more.addEventListener('click',()=>{limit+=40;render()});render();
})();
