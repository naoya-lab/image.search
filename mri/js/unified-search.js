'use strict';

const mriSearchAliases = {
  '拡散':'DWI DWIBS diffusion ADC 拡散強調', '脂肪抑制':'FS FatSat STIR SPAIR SPIR Dixon',
  'スピンエコー':'SE FSE TSE spin echo','折返し':'aliasing wrap 折り返し',
  '水脂肪分離':'Dixon IDEAL LAVA-Flex','高速スピンエコー':'FSE TSE SSFSE',
  '磁化率':'susceptibility SWI SWAN QSM','並列撮像':'parallel imaging SENSE GRAPPA ASSET ARC',
  '造影':'contrast gadolinium dynamic 造影剤','反転回復':'IR FLAIR STIR inversion recovery'
};
const mriSimulationTopics=[
  ['Dixonの水脂肪分離','位相 同位相 逆位相 IDEAL fat water'],
  ['FLAIR・STIRのTIとヌル点','反転回復 null inversion recovery'],
  ['TOF-SPGRの流入と飽和','MRA time of flight flow'],
  ['FSEのエコートレインとぼけ','TSE echo train ETL'],
  ['EPIの磁場不均一による歪み','susceptibility 磁化率 位相'],
  ['DWIのADCとノイズ床','拡散 diffusion T2 shine-through'],
  ['Partial Fourierとk空間','部分フーリエ ゼロ充填 位相補正 magnitude'],
  ['ROI測定','SNR CNR mean SD 平均 標準偏差']
];
function unifiedSearch(query,groups,limit=20){
  const normalize=text=>String(text).normalize('NFKC').toLowerCase().replace(/[-‐‑–—]/g,' ');
  const tokens=normalize(query).trim().split(/\s+/).filter(Boolean);
  if(!tokens.length)return [];
  function expand(token){
    const result=[token];
    for(const [name,text] of Object.entries(mriSearchAliases)){
      const synonyms=normalize(text).split(/\s+/);
      if(normalize(name)===token||synonyms.includes(token))result.push(normalize(name),...synonyms);
    }
    return result;
  }
  const expanded=tokens.map(expand);
  return Object.entries(groups).map(([category,items])=>{
    const sorted=items.map(item=>{
      const name=normalize(item.name),haystack=name+' '+normalize(item.keywords||'');
      if(!expanded.every(variants=>variants.some(token=>haystack.includes(token))))return null;
      return {item,score:tokens.reduce((score,token)=>score+(name===token?4:name.includes(token)?2:haystack.includes(token)?1:0),0)};
    }).filter(Boolean).sort((a,b)=>b.score-a.score);
    return {category,items:sorted.slice(0,limit).map(row=>row.item),total:sorted.length};
  }).filter(group=>group.total);
}
function mriSearchIndex(protocols){
  const terms=Object.entries(mriTerms.entries).map(([key,entry])=>({
    name:key,keywords:[entry.ja,entry.full,entry.summary,entry.related?.join(' ')].join(' '),href:'./learning.html#term/'+encodeURIComponent(key)
  }));
  const sequences=protocols.flatMap(protocol=>protocol.sequences.map(item=>{
    const name=sequenceName(item);
    return {name:name+' · '+protocol.purpose,keywords:Object.values(mriSequenceName.parse(name).fields).flat().join(' '),href:'#protocol/'+encodeURIComponent(protocol.id)};
  }));
  return {
    '施設プロトコル':protocols.map(p=>({name:p.purpose,keywords:[p.region,p.department,...p.sequences.map(sequenceName)].join(' '),href:'#protocol/'+encodeURIComponent(p.id)})),
    '撮像方式・登録系列':sequences,
    'MRI用語・メーカー呼称':terms,
    '装置コンソール':consoleCatalog.flatMap(([group,names],g)=>names.map((name,i)=>({
      name,keywords:[group,...consoleRows[g][i]].join(' '),href:'./console.html#group-'+g+'/item-'+i
    }))),
    'シミュレーション':mriSimulationTopics.map(([name,keywords],i)=>({name,keywords,href:'./console.html#lab/topic-'+i}))
  };
}
function mountUnifiedSearch(){
  const input=document.getElementById('unifiedQuery'),root=document.getElementById('unifiedResults');
  input.addEventListener('input',()=>{
    root.replaceChildren();
    if(!input.value.trim())return;
    const results=unifiedSearch(input.value,mriSearchIndex(protocols));
    if(!results.length){root.textContent='一致する項目がありません。';return;}
    for(const group of results){
      const heading=document.createElement('h2');heading.textContent=group.category+'（'+group.total+'件）';root.append(heading);
      const list=document.createElement('ul');root.append(list);
      for(const item of group.items){
        const li=document.createElement('li'),link=document.createElement('a');
        link.href=item.href;link.textContent=item.name;li.append(link);list.append(li);
      }
      if(group.total>group.items.length){
        const remaining=document.createElement('p');remaining.textContent='上位'+group.items.length+'件。追加の検索語で絞り込めます。';root.append(remaining);
      }
    }
  });
}
