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
  const entries=mriTerms.search(byId('termQuery').value);
  list.replaceChildren();
  byId('termCount').textContent=entries.length+'件';
  for(const [key,entry] of entries){
    const button=addNode(list,'button',entry.name);
    if(entry.ja&&entry.ja!==entry.name)addNode(button,'small',' · '+entry.ja);
    if(entry.category)addNode(button,'small',' · '+entry.category);
    button.onclick=()=>mriTermPanel.open(key);
  }
}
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

const phantomSize=168;
function makePhantom(){
  const values=new Uint8Array(phantomSize*phantomSize);
  const weights=new Float32Array(values.length);
  const noise=new Float32Array(values.length);
  let seed=120795;
  function nextRandom(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  for(let y=0;y<phantomSize;y++)for(let x=0;x<phantomSize;x++){
    const nx=(x-84)/68,ny=(y-84)/74,index=y*phantomSize+x;
    const radius=nx*nx+ny*ny;
    if(radius<1){
      values[index]=radius>.78?1:2;
      if(((nx+.13)/.11)**2+((ny+.02)/.30)**2<1||((nx-.13)/.11)**2+((ny+.02)/.30)**2<1)values[index]=3;
      if(((nx-.40)/.12)**2+((ny-.32)/.14)**2<1&&radius<.78){values[index]=1;weights[index]=1;}
    }
    noise[index]=(nextRandom()+nextRandom()+nextRandom()-1.5)*2;
  }
  return {values,weights,noise};
}
const phantom=makePhantom();
function paint(canvas,settings,metric,model){
  const ctx=canvas.getContext('2d');
  const pixels=ctx.createImageData(phantomSize,phantomSize);
  const voxel=Math.max(1,Math.round((240/settings.fov)*phantomSize/settings.matrix));
  const noiseAmplitude=metric.signals[0]/metric.snr*.035;
  const fovScale=settings.fov/240;
  const chemicalShift=metric.chemicalShift*(phantomSize/settings.matrix);
  function sample(x,y){
    const px=Math.round((x-84)*fovScale+84), py=Math.round((y-84)*fovScale+84);
    if(px<0||px>=phantomSize||py<0||py>=phantomSize)return 0;
    return phantom.values[py*phantomSize+px];
  }
  for(let y=0;y<phantomSize;y++)for(let x=0;x<phantomSize;x++){
    const index=y*phantomSize+x;
    const sx=Math.floor(x/voxel)*voxel, sy=Math.floor(y/voxel)*voxel;
    const tissue=sample(sx,sy);
    const folded=settings.fov<205?sample(sx,(sy+Math.round(phantomSize/2))%phantomSize):0;
    let value=metric.signals[tissue-1]||0;
    if(phantom.weights[index]&&settings.slice>3){
      const fraction=Math.min(.75,(settings.slice-3)/10);
      value=value*(1-fraction)+metric.signals[1]*fraction;
    }
    if(folded&&value===0)value=(metric.signals[folded-1]||0)*.65;
    const shifted=sample(sx-chemicalShift,sy);
    // A small peripheral fat boundary depicts the direction of chemical shift.
    if(shifted===1&&tissue===0)value+=metric.signals[0]*.35;
    if(model==='FSE'&&settings.etl>8){
      const neighbor=sample(sx,sy+Math.round((settings.etl-8)/4));
      value=.78*value+.22*(metric.signals[neighbor-1]||0);
    }
    const brightness=Math.max(0,Math.min(255,12+(value+phantom.noise[index]*noiseAmplitude)*330));
    const i=index*4;
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=brightness;
    pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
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
  const inputLabel=addNode(root,'label',name+' ');inputLabel.htmlFor='parameterValue';
  const output=addNode(inputLabel,'output');output.htmlFor='parameterValue';
  const range=addNode(root,'input');range.type='range';range.id='parameterValue';
  Object.assign(range,{min:entry.min,max:entry.max,step:entry.step,value:base[entry.key]});
  const compare=addNode(root,'div','', 'compare-grid');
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
    addNode(item,'dt',label);return [addNode(item,'dd'),formatMetric];
  });
  const initial=mriModels.metrics(entry.model,base);
  paint(canvases[0],base,initial,entry.model);
  function update(){
    const value=Number(range.value), next={...base,[entry.key]:value};
    output.value=value+' '+entry.unit;
    const result=mriModels.metrics(entry.model,next);
    paint(canvases[1],next,result,entry.model);
    for(const [field,display] of outputs){
      const before=display(initial), after=display(result);
      field.textContent=before===after?before:before+' → '+after;
    }
  }
  range.oninput=update;update();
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
