'use strict';

const consoleElement = id => document.getElementById(id);
const consoleTabs = consoleElement('console-tabs');
const consoleList = consoleElement('console-list');
const consoleDetail = consoleElement('console-detail');
const consoleItems = consoleElement('console-items');
const consoleNavigation = {group:1,item:-1,scroll:0};
let stopConsoleFigure;

function consoleNode(parent,tag,text){
  const el=document.createElement(tag);
  if(text)el.textContent=text;
  parent.append(el);
  return el;
}

const consoleQuery=consoleElement('console-query');
const consoleSeries=consoleElement('console-series');
const consoleSaved=consoleElement('console-saved');
for(const name of Object.keys(mriModels.sequenceNotes))consoleSeries.add(new Option(name,name));
const aliases={wrap:'oversampling no phase wrap 折り返し 折返し',nex:'NEX average 平均 加算',b:'ADC DWI 拡散',r:'ARC SENSE parallel g-factor 並列',bw:'BW bandwidth 受信帯域',phaseFov:'FOV 位相視野',voxel:'voxel ボクセル',te:'echo time エコー時間',tr:'repetition time 繰り返し時間'};
const itemHref=(group,item)=>'./console.html#group-'+group+'/item-'+item;
const normalizeConsole=value=>value.normalize('NFKC').toLowerCase();
const allConsoleItems=consoleCatalog.flatMap(([,names],group)=>group===0?[]:names.map((name,item)=>({group,item,name})));
function applicable(related,series){
  if(!series)return true;
  if(related==='b')return series==='DWI';
  if(related==='EPI')return series==='DWI';
  return true;
}
function renderConsoleItems(group){
  const query=normalizeConsole(consoleQuery.value).trim().split(/\s+/).filter(Boolean);
  const saved=consoleSaved.value?mriLibrary.get(consoleSaved.value).map(x=>x.url):null;
  const global=query.length||saved;
  consoleElement('console-category').textContent=global?'横断検索・保存項目':consoleCatalog[group][0];
  consoleItems.replaceChildren();
  const results=allConsoleItems.filter(entry=>{
    const [ja,,purpose,,related]=consoleRows[entry.group][entry.item];
    const text=normalizeConsole([entry.name,ja,purpose,related,aliases[related]].join(' '));
    return (global||entry.group===group)&&(!saved||saved.includes(itemHref(entry.group,entry.item)))&&
      query.every(token=>text.includes(token))&&applicable(related,consoleSeries.value);
  });
  if(saved)results.sort((a,b)=>saved.indexOf(itemHref(a.group,a.item))-saved.indexOf(itemHref(b.group,b.item)));
  for(const entry of results){
    const {group:g,item,name}=entry;
    const link=consoleNode(consoleItems,'a',name);
    consoleNode(link,'small',consoleRows[g][item][0]+' · '+consoleRows[g][item][2]);
    link.href=itemHref(g,item).replace('./console.html','');
    if(global)consoleNode(link,'small',consoleCatalog[g][0]);
    if(item===consoleNavigation.item&&g===consoleNavigation.selectedGroup)link.setAttribute('aria-current','true');
    link.onclick=()=>{
      consoleNavigation.scroll=scrollY;
      consoleNavigation.returnGroup=group;
    };
  }
  if(!results.length)consoleNode(consoleItems,'p','一致する項目がありません。');
}
for(const control of [consoleQuery,consoleSeries,consoleSaved])control.addEventListener('input',()=>renderConsoleItems(consoleNavigation.group));

function consoleRoute(){
  stopConsoleFigure?.();
  stopConsoleFigure=undefined;
  if(/^#lab(?:\/topic-[0-7])?$/.test(location.hash)){
    for(const element of [consoleTabs,consoleList,consoleElement('console-find')])element.hidden=true;
    consoleDetail.hidden=false;consoleDetail.replaceChildren();
    stopConsoleFigure=mountMriLab(consoleDetail,Number(location.hash.split('topic-')[1]));
    window.scrollTo(0,0);
    return;
  }
  const match=/^#group-(\d+)(?:\/item-(\d+))?$/.exec(location.hash);
  // Keep existing group IDs for bookmarks; the exam list is no longer a tab.
  if(match && Number(match[1])===0) history.replaceState(null,'','#group-1');
  const group=match&&Number(match[1])>0&&consoleCatalog[match[1]] ? Number(match[1]) : 1;
  const names=consoleCatalog[group][1];
  const item=match&&Number(match[1])>0&&names[match[2]] ? Number(match[2]) : -1;
  const returning=item<0&&consoleNavigation.item>=0&&(group===consoleNavigation.group||group===consoleNavigation.returnGroup);
  consoleTabs.replaceChildren();
  consoleCatalog.forEach(([name],index)=>{
    if(index===0)return;
    const tab=consoleNode(consoleTabs,'a',name);
    tab.href='#group-'+index;
    if(index===group)tab.setAttribute('aria-current','page');
  });
  renderConsoleItems(group);
  consoleElement('console-find').hidden=item>=0;
  consoleList.hidden=item>=0;
  consoleDetail.hidden=item<0;
  if(item>=0){
    consoleNavigation.item=item;
    consoleNavigation.selectedGroup=group;
    renderConsoleDetail(names[item],group,item);
    window.scrollTo(0,0);
  } else if(returning){
    const selected=consoleItems.querySelector('[aria-current=true]');
    requestAnimationFrame(()=>{
      selected?.focus({preventScroll:true});
      window.scrollTo(0,consoleNavigation.scroll);
    });
  } else if(group!==consoleNavigation.group){
    consoleNavigation.item=-1;
    consoleNavigation.scroll=0;
    window.scrollTo(0,0);
  }
  consoleTabs.hidden=item>=0;
  consoleNavigation.group=group;
}
function renderConsoleDetail(name,group,item){
  consoleDetail.className='console-detail';
  consoleDetail.replaceChildren();
  const link=consoleNode(consoleDetail,'a','← 項目一覧へ');
  link.className='app-link';
  link.href='#group-'+(consoleNavigation.returnGroup??group);
  const savedItem={label:name,url:itemHref(group,item)};
  mriLibrary.visit(savedItem);
  const favorite=consoleNode(consoleDetail,'button');
  function renderFavorite(){
    const active=mriLibrary.get('favorites').some(x=>x.url===savedItem.url);
    favorite.textContent=active?'お気に入り登録済み':'お気に入りに追加';
    favorite.setAttribute('aria-pressed',String(active));
  }
  favorite.onclick=()=>{mriLibrary.toggle(savedItem);renderFavorite();};renderFavorite();
  consoleNode(consoleDetail,'h2',name);
  const [ja,classification,purpose,impact,related]=consoleRows[group][item];
  consoleNode(consoleDetail,'p',consoleClasses[classification]).className='console-class';
  const overview=consoleNode(consoleDetail,'section');
  consoleNode(overview,'h3','概要');
  const lesson=consoleLesson[related];
  const parameter=Object.values(mriParameters).find(entry=>entry.key===related);
  const glossaryKey=mriTerms.resolve(lesson?.[0]||related||'');
  const entry=glossaryKey&&mriTerms.entries[glossaryKey];
  const modeled=classification<3;
  const direction=modeled&&consoleDirections[related];
  const definition=consoleNode(overview,'dl');
  function addRow(list,label,value){
    consoleNode(list,'dt',label);
    return consoleNode(list,'dd',value);
  }
  addRow(definition,'何を調整するか',purpose);
  if(modeled&&(parameter||direction)){
    addRow(definition,'値を上げる・有効にすると',direction?.[0]||parameter.up);
    addRow(definition,'値を下げる・無効にすると',direction?.[1]||parameter.down);
  }else{
    addRow(definition,'操作・選択による変化',impact);
  }
  const comparison=consoleCompare.mount(consoleDetail,related,consoleSeries.value);
  if(!comparison){
    consoleNode(consoleDetail,'h3','MRI模式画像の比較');
    consoleNode(consoleDetail,'p','この項目は画像を比較できる定量モデルの対象外です。');
  }
  consoleNode(consoleDetail,'h3','変化する物理的な理由');
  consoleNode(consoleDetail,'p',(modeled&&parameter?.reason)||lesson?.[1]||entry?.principle||
    (classification===3?'表示や操作は励起・信号取得とは別です。撮像条件に反映されるかは操作先を確認してください。':impact));
  consoleNode(consoleDetail,'h3','SNR・CNR・分解能・撮像時間・SAR・アーチファクトへの影響');
  const list=consoleNode(consoleDetail,'dl');
  const row=(label,value)=>addRow(list,label,value);
  const effects=modeled&&consoleEffects[related];
  if(effects){
    row('SNR・CNR',effects[0]);
    row('分解能・撮像時間',effects[1]);
    row('アーチファクト',effects[2]);
  }else row('画像・撮像時間',impact);
  row('SAR',classification===3?'表示・操作単独では評価対象になりません。':'患者・コイル・RFパルス列などに依存します。安全性の判定には実機の表示を確認してください。');
  const connections=row('関連するパラメータ');
  if(related==='施設プロトコル')consoleNode(connections,'a','施設プロトコルを開く').href='./index.html#settings';
  else if(entry)consoleNode(connections,'a',entry.name+'の用語・図を開く').href='./learning.html#term/'+encodeURIComponent(glossaryKey);
  const other=consoleCatalog.flatMap(([,names],g)=>names.map((value,index)=>({value,g,index})))
    .find(candidate=>candidate.value===related&&!(candidate.g===group&&candidate.index===item));
  if(other)consoleNode(connections,'a',other.value+'の設定').href='#group-'+other.g+'/item-'+other.index;
  if(!connections.childNodes.length)connections.textContent='同カテゴリの設定を参照してください。';
  for(const candidate of allConsoleItems.filter(x=>x.group!==group&&related&&consoleRows[x.group][x.item][4]===related).slice(0,3)){
    const a=consoleNode(connections,'a',candidate.name+' · '+consoleCatalog[candidate.group][0]);
    a.href=itemHref(candidate.group,candidate.item).replace('./console.html','');
  }
  const equations=consoleNode(consoleDetail,'section');
  consoleNode(equations,'h3','数式と図');
  if(entry?.equation)consoleNode(equations,'code',entry.equation.formula).className='equation';
  else if(modeled&&parameter?.reason)consoleNode(equations,'p',parameter.reason);
  if(classification===2&&!comparison&&entry?.figure)stopConsoleFigure=mriFigures.mount(equations,entry.figure);
  const references=consoleNode(consoleDetail,'section');
  consoleNode(references,'h3','参考文献');
  const refs=references;
  const sourceList=consoleNode(refs,'ul');
  const sources=entry?.sources||[];
  for(const source of sources){
    const itemRef=consoleNode(sourceList,'li');
    consoleNode(itemRef,'a',[source.title,source.publisher,source.year].filter(Boolean).join(' · ')).href=source.url;
  }
  if(related==='wrap'||related==='phaseFov'){
    consoleNode(consoleNode(sourceList,'li'),'a','AAPM MRI教育課程（折返し）').href='https://aapm.org/education/documents/CurriculumNovember2024.pdf#page=99';
  }
  if(related==='b'){
    consoleNode(consoleNode(sourceList,'li'),'a','Stejskal & Tanner, Spin Diffusion Measurements (1965)').href='https://doi.org/10.1063/1.1695690';
  }
  if(related==='recon'){
    consoleNode(consoleNode(sourceList,'li'),'a','GE HealthCare AIR Recon DL（メーカー資料）').href='https://www.gehealthcare.com/en/campaigns/air-recon-dl';
  }
  if(classification===3||classification===4||!sources.length)consoleNode(sourceList,'li','装置固有の仕様は施設の機種・ソフトウェア版に対応する取扱説明書を参照してください。');
  consoleNode(refs,'a','メーカー呼称の資料を開く').href='./protocol-guide-v2.html#manufacturer';
}
window.addEventListener('hashchange',consoleRoute);
consoleRoute();
