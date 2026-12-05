'use strict';

const consoleElement = id => document.getElementById(id);
const consoleTabs = consoleElement('console-tabs');
const consoleList = consoleElement('console-list');
const consoleDetail = consoleElement('console-detail');
const consoleItems = consoleElement('console-items');
const consoleNavigation = {group:0,item:-1,scroll:0};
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
const allConsoleItems=consoleCatalog.flatMap(([,names],group)=>names.map((name,item)=>({group,item,name})));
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
  const group=match&&consoleCatalog[match[1]] ? Number(match[1]) : 0;
  const names=consoleCatalog[group][1];
  const item=match&&names[match[2]] ? Number(match[2]) : -1;
  const returning=item<0&&consoleNavigation.item>=0&&(group===consoleNavigation.group||group===consoleNavigation.returnGroup);
  consoleTabs.replaceChildren();
  consoleCatalog.forEach(([name],index)=>{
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
  consoleNode(overview,'p',ja+' · '+purpose);
  const comparison=consoleCompare.mount(consoleDetail,related,consoleSeries.value);
  consoleNode(consoleDetail,'h3','原理と影響');

  const lesson=consoleLesson[related];
  const glossaryKey=mriTerms.resolve(lesson?.[0]||related||'');
  const entry=glossaryKey&&mriTerms.entries[glossaryKey];
  const diagram=consoleNode(consoleDetail,'ol');
  diagram.className='console-impact';
  diagram.setAttribute('aria-label','パラメータの影響関係図');
  for(const [title,text] of [
    ['設定',ja],
    ['取得・信号',lesson?.[1]||entry?.principle||purpose],
    ['画像・時間',impact]
  ]){
    const step=consoleNode(diagram,'li');
    consoleNode(step,'b',title);consoleNode(step,'span',text);
  }

  const handling=classification===4?'メーカー資料で仕様、対象系列、ソフトウェア版を確認。':'収集・再構成条件や操作する対象によって異なります。';
  const list=consoleNode(consoleDetail,'dl');
  function row(label,value){
    consoleNode(list,'dt',label);
    return consoleNode(list,'dd',value);
  }
  row('装置上の名称',name);
  row('日本語名称',ja);
  row('一言で分かる説明',ja+'の項目です。');
  row('使用目的',purpose);
  row('変更した場合のメリット',lesson?.[2]||(classification===3?purpose:'影響は設定内容と適用する方式によります。'));
  row('変更した場合のデメリット',lesson?.[3]||handling);
  row('画像・撮像時間への影響',impact);
  row('物理的な理由',lesson?.[1]||entry?.principle||
    (classification===3?'項目の表示や操作そのものは、励起や信号取得のパラメータではありません。':handling));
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
  const equations=row('数式と図',lesson?.[1]||'項目単独の数式や画像化は、仕様と適用条件から判断します。');
  if(entry?.equation)consoleNode(equations,'code',entry.equation.formula).className='equation';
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
