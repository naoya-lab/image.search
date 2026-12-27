'use strict';

const byId = id => document.getElementById(id);
function addNode(parent,tag,text,classes){
  const element=document.createElement(tag);
  if(text)element.textContent=text;
  if(classes)element.className=classes;
  parent.append(element);
  return element;
}
function renderTerms(){
  const list=byId('termResults');
  const entries=mriTerms.search(byId('termQuery').value,byId('termCategory').value);
  list.replaceChildren();
  byId('termCount').textContent=entries.length+'件';
  for(const [key,entry] of entries){
    const button=addNode(list,'button',entry.name);
    if(entry.ja&&entry.ja!==entry.name)addNode(button,'small',' · '+entry.ja);
    if(entry.category)addNode(button,'small',' · '+entry.category);
    button.onclick=()=>mriTermPanel.open(key);
  }
}
for(const category of mriTerms.categories)byId('termCategory').add(new Option(category,category));
byId('termCategory').addEventListener('change',renderTerms);
byId('termQuery').addEventListener('input',renderTerms);
renderTerms();

const groups={Timing:'タイミング',Geometry:'撮像範囲・分解能',Acquisition:'収集・加速',Diffusion:'拡散'};
let selectedGroup='Timing';
function renderParameters(){
  const tabs=byId('parameterTabs'), list=byId('parameterResults');
  tabs.replaceChildren();list.replaceChildren();
  for(const [key,label] of Object.entries(groups)){
    const button=addNode(tabs,'button',label);
    button.setAttribute('aria-pressed',String(key===selectedGroup));
    button.onclick=()=>{selectedGroup=key;renderParameters();tabs.querySelector('[aria-pressed="true"]').focus();};
  }
  for(const entry of Object.values(mriParameters).filter(item=>item.group===selectedGroup)){
    const link=addNode(list,'a',entry.name+' · '+entry.ja,'app-link');
    link.href='#parameter/'+encodeURIComponent(entry.name);
  }
}
renderParameters();

const phantomSize=consoleModel.size;
function renderLearningPair(canvases,reference,after,entry,current,finish){
  const sequence=entry.model==='GRE'?'SPGR':entry.model;
  const config=p=>({...consoleModel.defaults,...p,sequence,freqMatrix:p.matrix,phaseMatrix:p.matrix,
    phantom:entry.key==='slice'?'uniform':'head'});
  const left=config(reference),right=config(after);
  mriRenderClient.pair(left,right,current,(error,frames)=>{
    if(error){finish(error);return;}
    try{
      canvases.forEach((canvas,index)=>consoleModel.paint(canvas,frames[index],.78));
      finish();
    }catch{finish('キャンバスへ描画できませんでした。');}
  });
}
const modelNotes={
  SE:'2D SEの理想90°/180°、単一成分の飽和回復モデル。時間はTR×位相ライン数×NEXの近似。',
  GRE:'Spoiled GREの定常状態、完全なスポイリング、単一成分を仮定。流入と脂肪抑制は除外。',
  IR:'理想反転・有限TRの磁化回復を絶対値表示。読出しによる追加の磁化変化は除外。',
  FSE:'組織の基準信号は実効TEを使うSE近似。時間はTR×切り上げ（加速後ライン数÷ETL）×NEX。エコートレインのRF履歴は除外。',
  DWI:'SEに単指数拡散減衰を乗じる。TE固定、灌流・非ガウス拡散・ノイズ床は除外。'
};
const format = value => Number(value.toPrecision(3)).toString();
function showParameter(name){
  const entry=mriParameters[name], root=byId('parameterDetail');
  selectedGroup=entry.group;renderParameters();
  root.replaceChildren();
  addNode(root,'a','← パラメータ一覧','app-link').href='#parameters';
  addNode(root,'h1',name+' · '+entry.ja);
  addNode(root,'p',entry.meaning);
  const facts={上げた場合:entry.up,下げた場合:entry.down,物理的な理由:entry.reason,
    他のパラメータとの関係:entry.relation,アーチファクト:entry.artifact,
    SAR:'条件依存。RF角度、パルス列、励起回数、患者・コイル条件から装置が評価します。'};
  const list=addNode(root,'dl','', 'metrics');
  for(const [label,value] of Object.entries(facts)){
    const item=addNode(list,'div','', 'metric');
    addNode(item,'dt',label);addNode(item,'dd',value);
  }
  addNode(root,'h2','変更前と変更後を比較');
  addNode(root,'p','学習用の模式画像です。診断画像としては使用できません。数値は仮想組織の相対値です。','warning');
  addNode(root,'p',modelNotes[entry.model]);
  const modelTerm={SE:'SE',GRE:'SPGR',IR:'IR',FSE:'SE',DWI:'DWI'}[entry.model];
  const equation=mriTerms.entries[modelTerm].equation;
  const conditions=addNode(root,'details');
  addNode(conditions,'summary','計算式と変数を確認');
  addNode(conditions,'code',equation.formula,'equation');
  addNode(conditions,'p',equation.variables);
  addNode(conditions,'p',equation.conditions);
  if(entry.model==='IR')addNode(conditions,'p','この比較では有限TR補正として +e^(−TR/T₁) を加え、絶対値に横緩和を乗じます。');
  addNode(conditions,'p','仮想組織の順序は A・B・液体です。コントラストは |S_A−S_B|。ノイズ近似は受信帯域、加速、NEX、ボクセル体積に連動します。');
  addNode(root,'p','同一コイル・再構成、正方形FOV、白色ノイズ、g=1を仮定。SNRは組織A、CNRは組織AとBの差。実機の撮像時間とSARは装置で確認してください。');
  const base=mriModels.settings(entry.model);
  const fieldLabel=addNode(root,'label','磁場強度 ');
  const field=addNode(fieldLabel,'select');
  for(const value of [1.5,3])field.add(new Option(value+' T',String(value)));
  addNode(root,'a','組織定数・撮像方式・ROIを比較','app-link').href='./console.html#lab';
  const inputLabel=addNode(root,'label',name+' ');inputLabel.htmlFor='parameterValue';
  const output=addNode(inputLabel,'output');output.htmlFor='parameterValue';
  const range=addNode(root,'input');range.type='range';range.id='parameterValue';
  Object.assign(range,{min:entry.min,max:entry.max,step:entry.step,value:base[entry.key]});
  const imageStatus=addNode(root,'p','模式画像を描画しています…');imageStatus.setAttribute('role','status');
  const retry=addNode(root,'button','画像を再描画');retry.type='button';retry.hidden=true;retry.onclick=update;
  const compare=addNode(root,'div','', 'compare-grid');compare.hidden=true;
  const canvases=['変更前','変更後'].map(label=>{
    const figure=addNode(compare,'figure');
    const canvas=addNode(figure,'canvas');canvas.width=canvas.height=phantomSize;
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label+'のMRI模式画像');
    addNode(figure,'figcaption',label);
    return canvas;
  });
  const metricsList=addNode(root,'dl','', 'metrics');
  const rows={信号強度:m=>m.signals.map(format).join(' / '),コントラスト:m=>format(m.contrast),
    SNR:m=>format(m.snr),CNR:m=>format(m.cnr),空間分解能:m=>format(m.pixel)+' mm（面内）',
    ボクセル体積:m=>format(m.volume)+' mm³',撮像時間:m=>m.scanSeconds===null?'条件依存':format(m.scanSeconds)+' 秒（近似）',
    アーチファクト:m=>entry.key==='bw'?format(m.chemicalShift)+' px（化学シフト近似）':'条件依存。上の解説を参照。'};
  const outputs=Object.entries(rows).map(([label,formatMetric])=>{
    const item=addNode(metricsList,'div','', 'metric');
    addNode(item,'dt',label);return [addNode(item,'dd'),formatMetric,label];
  });

  const validation=addNode(root,'p','');validation.setAttribute('role','status');
  let renderId=0;
  function update(){
    base.field=Number(field.value);
    const initial=mriModels.metrics(entry.model,base);
    const id=++renderId;
    const value=Number(range.value), next={...base,[entry.key]:value};
    output.value=value+' '+entry.unit;
    const error=mriModels.validate(entry.model,next);
    validation.textContent=error;
    retry.hidden=true;
    imageStatus.textContent=error?'入力条件を確認してください。':'模式画像を描画しています…';
    if(error){
      for(const [field] of outputs)field.textContent='—';
      compare.hidden=true;
      for(const canvas of canvases)canvas.getContext('2d').clearRect(0,0,phantomSize,phantomSize);
      return;
    }
    const result=mriModels.metrics(entry.model,next);
    renderLearningPair(canvases,base,next,entry,()=>id===renderId&&canvases[0].isConnected,error=>{
      imageStatus.textContent=error?'模式画像を描画できませんでした。'+error:'';
      retry.hidden=!error;
      if(!error)compare.hidden=false;
    });
    for(const [field,display,key] of outputs){
      const before=display(initial), after=display(result);
      const percentKey={SNR:'snr',CNR:'cnr',撮像時間:'scanSeconds'}[key];
      field.textContent=(before===after?before:before+' → '+after)+(percentKey?'（'+mriModels.percent(result[percentKey],initial[percentKey])+'）':'');
    }
  }
  range.oninput=update;field.onchange=update;update();
  addNode(root,'h3','参考文献');
  const subject={tr:'SE',te:'SE',ti:'IR',flip:'SPGR',etl:'FSE',r:'パラレルイメージング',b:'DWI'}[entry.key];
  for(const source of mriTerms.entries[subject]?.sources||[mriTerms.basics]){
    const ref=addNode(root,'p');
    const link=addNode(ref,'a',[source.title,source.publisher,source.year].filter(Boolean).join(' · '));link.href=source.url;
    if(source.abstract)addNode(ref,'small',' '+source.abstract);
  }
  mriLibrary.visit({label:name+' · '+entry.ja,url:'./learning.html#parameter/'+encodeURIComponent(name)});
}
function routeLearning(){
  let route;
  try{route=decodeURIComponent(location.hash.slice(1));}catch{route='terms';}
  const detail=route.startsWith('parameter/')&&Object.hasOwn(mriParameters,route.slice(10));
  byId('terms').hidden=route==='parameters'||detail;
  byId('parameters').hidden=route!=='parameters';
  byId('parameterDetail').hidden=!detail;
  if(detail)showParameter(route.slice(10));
  if(route.startsWith('term/')){
    const key=mriTerms.resolve(route.slice(5));
    if(key)mriTermPanel.open(key);
  }
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',routeLearning);
routeLearning();
