'use strict';

const mriModels = (() => {
  const tissues = [
    {name:'組織A', density:0.86, t1:850, t2:75, t2star:45, adc:0.00075},
    {name:'組織B', density:1, t1:1350, t2:100, t2star:65, adc:0.0011},
    {name:'液体', density:1, t1:3500, t2:600, t2star:180, adc:0.0027},
    {name:'脂肪', density:.91, t1:310, t2:75, t2star:55, adc:.0006}
  ];
  const sequenceNotes = {
    SE:'理想90°/180°の飽和回復。単一断面、位相ラインごとに1回の励起。',
    FSE:'実効TEを用いるSEコントラスト近似。刺激エコー、可変再収束角、SARは計算外。',
    SPGR:'完全な横磁化スポイリングと定常状態。B1むら・流入は計算外。',
    IR:'完全反転・理想励起の有限TR近似。絶対値再構成。',
    FLAIR:'IR近似。選んだTIで液体の縦磁化がゼロに近づく条件を比較。実機の長い読み出し列は計算外。',
    STIR:'IR近似。脂肪のヌルは脂肪のT1に依存。周波数選択的脂肪抑制とは別の原理。',
    DWI:'SE信号×単指数拡散減衰。TEを変えるとT2 shine-throughも変化。EPIの撮像時間や非ガウス拡散は計算外。',
    TOF:'SPGRの定常状態と新鮮流入の一回目励起を混合する模型。流速・スラブ・血管形状は推定しない。'
  };
  const base={tr:2500,te:80,ti:450,flip:15,bw:250,nex:1,fov:240,matrix:192,slice:4,etl:8,r:1,g:1,field:1.5,b:0,inflow:.65};
  const canonical=model=>model==='GRE'?'SPGR':model;
  function settings(model){
    switch(canonical(model)){
      case 'SPGR':case 'TOF':return {...base,tr:18,te:4};
      case 'IR':case 'FLAIR':return {...base,tr:9000,te:100,ti:2000};
      case 'STIR':return {...base,tr:5000,te:45,ti:215};
      case 'DWI':return {...base,tr:5000,te:85,b:800};
      default:return {...base};
    }
  }
  const inversion=model=>['IR','FLAIR','STIR'].includes(canonical(model));
  function validate(model,p,types=tissues){
    if(!Object.hasOwn(sequenceNotes,canonical(model)))return '未対応の撮像方式です。';
    if(!Number.isFinite(p.tr)||!Number.isFinite(p.te)||p.te<=0||p.tr<=p.te)return '教育モデルでは 0 < TE < TR を満たしてください。';
    if(inversion(model)&&(!Number.isFinite(p.ti)||p.ti<=0||p.ti+p.te>=p.tr))return '反転回復では 0 < TI かつ TI + TE < TR が必要です。';
    if(![p.fov,p.slice,p.bw,p.nex,p.r].every(v=>Number.isFinite(v)&&v>0))return '視野・厚さ・帯域・NEX・加速率は正の値を設定してください。';
    if(!Number.isFinite(p.b)||p.b<0)return 'b値は0以上を指定してください。';
    if(['SPGR','TOF'].includes(canonical(model))&&!(p.flip>0&&p.flip<=90))return 'フリップ角の教育モデル範囲は0°より大きく90°以下です。';
    if(types.some(t=>![t.t1,t.t2,t.t2star].every(v=>Number.isFinite(v)&&v>0)||!Number.isFinite(t.adc)||t.adc<0||!Number.isFinite(t.density)||t.density<0))return '緩和時間は正、ADCとプロトン密度は0以上を指定してください。';
    return '';
  }
  function signal(model,tissue,p){
    model=canonical(model);
    const {density,t1,t2,t2star,adc}=tissue;
    const e1=Math.exp(-p.tr/t1);
    if(model==='SPGR'||model==='TOF'){
      const angle=p.flip*Math.PI/180, steady=(1-e1)/(1-e1*Math.cos(angle));
      const fraction=model==='TOF'&&tissue.flow?p.inflow:0;
      return density*Math.sin(angle)*(steady*(1-fraction)+fraction)*Math.exp(-p.te/t2star);
    }
    if(inversion(model))return density*Math.abs(1-2*Math.exp(-p.ti/t1)+e1)*Math.exp(-p.te/t2);
    const se=density*(1-e1)*Math.exp(-p.te/t2);
    return model==='DWI'?se*Math.exp(-p.b*adc):se;
  }
  function inversionNull(t1,tr){return -t1*Math.log((1+Math.exp(-tr/t1))/2);}
  function dixon(water,fat,phase){
    // Ideal two-point separation with phase measured relative to the in-phase echo.
    const real=water+fat*Math.cos(phase),imag=fat*Math.sin(phase);
    return {inPhase:water+fat,real,imag,magnitude:Math.hypot(real,imag),
      water:(water+fat+real)/2,fat:(water+fat-real)/2,error:Math.abs(imag)};
  }
  function tofProfile(t1,tr,angle,count){
    const a=angle*Math.PI/180,e=Math.exp(-tr/t1),values=[];
    let mz=1;
    for(let i=0;i<count;i++){
      values.push(mz*Math.sin(a));
      mz=1-e+mz*Math.cos(a)*e;
    }
    return values;
  }
  function epiShift(offsetHz,echoSpacingMs,phaseLines){return offsetHz*echoSpacingMs/1000*phaseLines;}
  const chemicalHz=field=>42.57747892*3.5*field; // Hz: MHz/T × ppm × T
  function metrics(model,p,types=tissues){
    model=canonical(model);
    const phaseFov=p.fov*(p.phaseFov??100)/100;
    const freq=p.freqMatrix??p.matrix, phase=p.phaseMatrix??p.matrix;
    const dx=p.fov/freq, dy=phaseFov/phase, volume=dx*dy*p.slice;
    const oversample=p.wrap?2:1, phaseFraction=p.partial??1;
    const noiseScale=.025*Math.sqrt(p.bw/250)*((p.r===1?1:(p.g??1))*Math.sqrt(p.r/p.nex))*((240/192)**2*4)/volume;
    const signals=types.map((t,i)=>i===3&&p.chem?0:signal(model,t,p));
    const contrast=Math.abs(signals[0]-signals[1]);
    const lines=Math.ceil(Math.ceil(phase*oversample*phaseFraction)/p.r);
    const shots=model==='FSE'?Math.ceil(lines/p.etl):model==='SE'?lines:null;
    const scanSeconds=shots===null?null:p.tr*shots*p.nex/1000;
    const hz=chemicalHz(p.field??1.5);
    return {signals,contrast,snr:signals[0]/noiseScale,cnr:contrast/noiseScale,pixel:dx,dx,dy,volume,phaseFov,phasePeriod:phaseFov*oversample,lines,scanSeconds,noiseScale,chemicalHz:hz,chemicalShift:hz/p.bw};
  }
  function percent(value,reference){
    return value!=null&&Number.isFinite(value)&&reference>0?(100*value/reference).toFixed(1)+'%':'基準比なし';
  }
  return {tissues,settings,signal,metrics,validate,inversion,sequenceNotes,percent,chemicalHz,inversionNull,dixon,tofProfile,epiShift};
})();
