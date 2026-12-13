'use strict';

const mriTermPanel = (() => {
  const dialog = document.createElement('dialog');
  dialog.className = 'term-sheet';
  dialog.setAttribute('aria-labelledby','termHeading');
  dialog.innerHTML = '<div class="sheet-actions"><button type="button" data-back>前の用語へ</button><button type="button" data-close>閉じる</button></div><div data-content></div>';
  document.body.append(dialog);
  const body = dialog.querySelector('[data-content]');
  const back = dialog.querySelector('[data-back]');
  const close = dialog.querySelector('[data-close]');
  let stack = [];
  let opener;
  let stopFigure;
  function node(tag,text,target=body){
    const element = document.createElement(tag);
    if(text) element.textContent = text;
    target.append(element);
    return element;
  }
  const fields = {full:'正式名称',ja:'日本語名称',use:'何のために使うか',principle:'物理的な原理',
    image:'MRI画像への影響',pros:'メリット',cons:'デメリット',caution:'使用時の注意点'};
  function pair(list,label,value){
    node('dt',label,list);node('dd',value,list);
  }
  function render(){
    stopFigure?.();
    stopFigure = undefined;
    const entry = stack.at(-1).entry;
    const showDetails = stack.at(-1).expanded;
    body.replaceChildren();
    back.hidden = stack.length < 2;
    node('h2',entry.name).id = 'termHeading';
    if(entry.category) node('p',entry.category);
    node('p',entry.summary || '概要は登録されていません。');
    const details = node('details');
    node('summary','原理・使用時の注意点・根拠',details);
    details.open = showDetails;
    details.addEventListener('toggle',()=>{if(stack.at(-1)?.entry===entry) stack.at(-1).expanded=details.open;});
    const list = node('dl','',details);
    for(const [key,label] of Object.entries(fields)) if(entry[key]) pair(list,label,entry[key]);
    if(entry.equation){
      const eq = entry.equation;
      node('h3','数式と変数の意味',details);
      node('code',eq.formula,details).className='equation';
      const definitions=node('dl','',details);
      pair(definitions,'変数・単位',eq.variables);
      pair(definitions,'前提条件',eq.conditions);
      pair(definitions,'計算例',eq.example);
      pair(definitions,'MRI画像との関係',eq.image);
      pair(definitions,'適用範囲外',eq.limit);
    }
    if(entry.figure && typeof mriFigures !== 'undefined') stopFigure=mriFigures.mount(details,entry.figure);
    if(entry.related?.length){
      node('h3','関連用語',details);
      const controls = node('div','',details);controls.className='app-controls';
      for(const key of entry.related){
        const name = mriTerms.resolve(key);
        if(name) node('button',key,controls).onclick=()=>open(name);
        else if(typeof mriParameters !== 'undefined' && mriParameters[key]) {
          const link=node('a',key,controls);link.className='app-link';
          link.href='./learning.html#parameter/'+encodeURIComponent(key);
          link.addEventListener('click',()=>dialog.close());
        }
      }
    }
    const simulation={T1:'TR',T2:'TE',IR:'TI',DWI:'b値',ADC:'b値',SPGR:'Flip Angle',FSE:'ETL'}[entry.name];
    if(simulation){
      const link=node('a','関連する撮像条件を比較する',details);
      link.className='app-link';
      link.href='./learning.html#parameter/'+encodeURIComponent(simulation);
      link.addEventListener('click',()=>dialog.close());
    }
    if(typeof consoleTermLinks!=='undefined'&&Object.hasOwn(consoleTermLinks,entry.name)){
      const link=node('a','装置コンソールの関連項目',details);
      link.className='app-link';
      link.href='./console.html'+consoleTermLinks[entry.name];
    }
    if(entry.sources?.length){
      node('h3','参考文献・技術資料',details);
      const sources = node('ul','',details);
      for(const source of entry.sources){
        const item=node('li','',sources);
        const link=node('a',[source.title,source.publisher,source.year].filter(Boolean).join(' · '),item);
        link.href=source.url;link.target='_blank';link.rel='noopener noreferrer';
        if(source.abstract)node('p',source.abstract,item);
      }
    }
    dialog.scrollTop=stack.at(-1).scroll || 0;
  }
  function openEntry(entry,key){
    if(!dialog.open){
      opener=document.activeElement;
      dialog.showModal();
    }
    if(stack.length) stack.at(-1).scroll = dialog.scrollTop;
    stack.push({entry,expanded:false});
    if(key)mriLibrary.visit({label:entry.name,url:'./learning.html#term/'+encodeURIComponent(key)});
    render();
    close.focus({preventScroll:true});
  }
  function open(key){
    if(mriTerms.entries[key])openEntry(mriTerms.entries[key],key);
  }
  close.onclick=()=>dialog.close();
  back.onclick=()=>{stack.pop();render();(back.hidden?close:back).focus({preventScroll:true});};
  dialog.addEventListener('close',()=>{stopFigure?.();stack=[];opener?.focus({preventScroll:true});});
  return {open,openEntry};
})();
