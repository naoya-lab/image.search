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

function consoleRoute(){
  stopConsoleFigure?.();
  stopConsoleFigure=undefined;
  const match=/^#group-(\d+)(?:\/item-(\d+))?$/.exec(location.hash);
  const group=match&&consoleCatalog[match[1]] ? Number(match[1]) : 0;
  const names=consoleCatalog[group][1];
  const item=match&&names[match[2]] ? Number(match[2]) : -1;
  const returning=item<0&&group===consoleNavigation.group&&consoleNavigation.item>=0;
  consoleTabs.replaceChildren();
  consoleCatalog.forEach(([name],index)=>{
    const tab=consoleNode(consoleTabs,'a',name);
    tab.href='#group-'+index;
    if(index===group)tab.setAttribute('aria-current','page');
  });
  consoleElement('console-category').textContent=consoleCatalog[group][0];
  consoleItems.replaceChildren();
  names.forEach((name,index)=>{
    const link=consoleNode(consoleItems,'a',name);
    consoleNode(link,'small',consoleRows[group][index][0]);
    link.href='#group-'+group+'/item-'+index;
    if(index===consoleNavigation.item&&group===consoleNavigation.group)link.setAttribute('aria-current','true');
    link.onclick=()=>{consoleNavigation.scroll=scrollY;};
  });
  consoleList.hidden=item>=0;
  consoleDetail.hidden=item<0;
  if(item>=0){
    consoleNavigation.item=item;
    renderConsoleDetail(names[item],group,item);
    window.scrollTo(0,0);
  } else if(returning){
    const selected=consoleItems.children[consoleNavigation.item];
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
  link.href='#group-'+group;
  consoleNode(consoleDetail,'h2',name);
  const [ja,classification,purpose,impact,related]=consoleRows[group][item];
  consoleNode(consoleDetail,'p',consoleClasses[classification]).className='console-class';
  const comparison=consoleCompare.mount(consoleDetail,related);
  const lesson=consoleLesson[related];
  const glossaryKey=mriTerms.resolve(lesson?.[0]||related||'');
  const entry=glossaryKey&&mriTerms.entries[glossaryKey];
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
  const equations=row('数式と図',lesson?.[1]||'項目単独の数式や画像化は、仕様と適用条件から判断します。');
  if(entry?.equation)consoleNode(equations,'code',entry.equation.formula).className='equation';
  if(classification===2&&!comparison&&entry?.figure)stopConsoleFigure=mriFigures.mount(equations,entry.figure);
  const refs=row('参考文献');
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
