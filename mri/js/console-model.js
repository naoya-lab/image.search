'use strict';

const consoleModel = (() => {
  const defaults = {
    plane:'Ax', sequence:'SE', phantom:'head', direction:'horizontal', fov:240, phaseFov:100, wrap:false,
    freqMatrix:192, phaseMatrix:192, slice:4, spacing:1, slices:12,
    tr:2500, te:80, bw:250, nex:1, r:1, g:1.2,
    x:0, y:0, z:0, coverage:60, b:0, adc:0.75, field:1.5, ti:450, flip:15, etl:8, inflow:.65, partial:1, filterK:'rect', magnitude:false, t1:850, t2:75, t2star:45, density:.86, breath:false, sat:false, chem:false
  };
  const controls = {
    field:['磁場強度 (T)',[1.5,3]], ti:['TI (ms)',10,6000,5], flip:['フリップ角 (°)',1,90,1],
    etl:['エコートレイン長',[1,2,4,8,16,32]], inflow:['新鮮流入の割合',0,1,.05],
    partial:['Partial Fourier（位相方向）',[1,.875,.75,.625]],
    filterK:['k空間フィルター',[['rect','矩形（打ち切り）'],['hann','Hann']]], magnitude:['複素ノイズの絶対値（ノイズ床）',true],
    t1:['組織A T1 (ms)',100,4500,5], t2:['組織A T2 (ms)',10,650,1],
    t2star:['組織A T2* (ms)',5,300,1], density:['組織A プロトン密度（相対）',0,1.5,.01],
    plane:['撮像断面',['Ax','Sag','Cor']],
    sequence:['撮像方式',Object.keys(mriModels.sequenceNotes)],
    direction:['周波数エンコード軸',[['horizontal','画像の左右'],['vertical','画像の上下']]],
    fov:['周波数FOV (mm)',120,360,5], phaseFov:['位相FOV (%)',45,100,5],
    wrap:['位相オーバーサンプリング（モデルでは2倍）',true],
    freqMatrix:['周波数マトリクス',[96,128,160,192,224,256,320]],
    phaseMatrix:['位相マトリクス',[64,96,128,160,192,224,256,320]],
    slice:['スライス厚 (mm)',1,15,.5], spacing:['ギャップ (mm)',0,8,.5],
    slices:['スライス枚数',[1,4,8,12,16,24,32]], coverage:['スタックの撮像範囲 (mm)',18,180,2],
    tr:['TR (ms)',8,12000,1], te:['TE (ms)',1,200,1],
    bw:['受信帯域 (Hz/pixel)',100,750,10], nex:['平均回数（NEXの例）',[1,2,3,4]],
    r:['加速率 R',[1,2,3,4]], g:['g-factor（R > 1で使用）',1,2.5,.05],
    x:['左右の中心 (mm)',-65,65,1], y:['前後の中心 (mm)',-65,65,1], z:['上下の中心 (mm)',-65,65,1],
    b:['b値 (s/mm²)',0,2000,50], adc:['組織AのADC (×10⁻³ mm²/s、b > 0で使用)',.2,2,.05],
    breath:['呼吸ゴーストを抑えた例（定性）',true],
    sat:['飽和帯を表示（定性）',true], chem:['脂肪信号が抑制された例（定性）',true]
  };
  const controlsFor = {center:['x','y','z'],b:['b','adc','chem','magnitude'],r:['r','g'],coverage:['coverage','slices','slice'],'Chem SAT':['chem']};
  const localExamples = {
    voice:['案内を使用する例',true], voiceDelay:['案内の待機時間例 (秒)',0,20,1],
    prescan:['校正を有効にした例',true], save:['元画像を保持する例',true],
    geometry:['補正を選択した例',true], realtime:['磁場調整を選択した例',true],
    centerFreq:['中心周波数調整を選択した例',true], distortion:['歪み補正を選択した例',true],
    filter:['フィルターの選択例',['なし','種類は装置資料を確認']],
    recon:['再構成強度の説明例',['指定なし','選択肢は装置資料を確認']]
  };
  function tissueTypes(p){
    const types=mriModels.tissues.map(t=>({...t}));
    Object.assign(types[0],{t1:p.t1,t2:p.t2,t2star:p.t2star,density:p.density,adc:p.adc/1000,flow:true});
    return types;
  }
  function derived(p) {
    const m=mriModels.metrics(p.sequence,p,tissueTypes(p));
    return {...m,acquired:m.lines,seconds:m.scanSeconds,noise:m.noiseScale,shift:m.chemicalShift,
      stack:p.slices*(p.slice+p.spacing)-p.spacing};
  }
  function validate(p){return mriModels.validate(p.sequence,p,tissueTypes(p));}
  function ellipsoid(x,y,z,cx,cy,cz,rx,ry,rz){
    return ((x-cx)/rx)**2+((y-cy)/ry)**2+((z-cz)/rz)**2<1;
  }
  function sample(phantom,x,y,z){
    if(phantom==='uniform'){
      if(ellipsoid(x,y,z,21,0,2,12,14,2))return 1;
      return ellipsoid(x,y,z,0,0,0,77,70,66)?0:-1;
    }
    if(phantom==='abdomen'){
      if(!ellipsoid(x,y,z,0,0,0,101,77,110))return -1;
      if(!ellipsoid(x,y,z,0,0,0,90,67,105))return 3;
      if(ellipsoid(x,y,z,-42,6,20,40,42,56))return 0;
      if(ellipsoid(x,y,z,44,-17,3,17,23,38)||ellipsoid(x,y,z,-47,-23,-14,15,22,38))return 2;
      return 1;
    }
    if(!ellipsoid(x,y,z,0,0,0,83,101,79))return -1;
    if(!ellipsoid(x,y,z,0,0,0,77,94,75))return 3;
    if(ellipsoid(x,y,z,24,-19,1,9,10,3))return 2;
    if(ellipsoid(x,y,z,12,4,8,8,43,25)||ellipsoid(x,y,z,-12,4,8,8,43,25))return 2;
    return ellipsoid(x,y,z,0,-5,-3,61,78,60)?0:1;
  }
  function point(p,h,v,n){
    if(p.plane==='Sag')return [p.x+n,p.y+h,p.z+v];
    if(p.plane==='Cor')return [p.x+h,p.y+n,p.z+v];
    return [p.x+h,p.y+v,p.z+n];
  }
  const size=512;
  const noiseReal=new Float32Array(size*size), noiseImag=new Float32Array(size*size);
  let seed=805139;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed+.5)/4294967296;}
  for(let i=0;i<noiseReal.length;i++){
    const amplitude=Math.sqrt(-2*Math.log(random())), angle=2*Math.PI*random();
    noiseReal[i]=amplitude*Math.cos(angle);noiseImag[i]=amplitude*Math.sin(angle);
  }
  function frame(p,showSpectrum=false) {
    const m=derived(p), samples=new Float32Array(size*size);
    const horizontal=p.direction==='horizontal';
    const wide=horizontal?p.fov:m.phaseFov;
    const tall=horizontal?m.phaseFov:p.fov;
    const period=m.phasePeriod;
    const steps=Math.ceil(p.slice/.85);
    const fatOffset=m.shift*m.dx;
    const center=point(p,0,0,0);
    const scan=Array.from({length:steps},(_,k)=>p.slice*((k+.5)/steps-.5));
    const half=Math.ceil(180/period)+1;
    const phaseCenter=horizontal?(p.plane==='Ax'?center[1]:center[2]):(p.plane==='Sag'?center[1]:center[0]);
    for(let row=0;row<size;row++)for(let col=0;col<size;col++){
      const h=(col+.5-size/2)*wide/size, v=(row+.5-size/2)*tall/size;
      let signal=0;
      for(let shift=-half;shift<=half;shift++){
        const phaseOffset=shift*period;
        if(Math.abs(phaseCenter+(horizontal?v:h)+phaseOffset)>115)continue;
        const u=h+(horizontal?0:phaseOffset),w=v+(horizontal?phaseOffset:0);
        for(const normal of scan){
          const kind=sample(p.phantom,...point(p,u,w,normal));
          if(kind>=0&&kind!==3)signal+=m.signals[kind];
          if(m.signals[3]&&sample(p.phantom,...point(p,u-(horizontal?fatOffset:0),w-(horizontal?0:fatOffset),normal))===3)signal+=m.signals[3];
        }
      }
      signal/=steps;
      if(p.sat&&v<-tall*.19&&v>-tall*.35)signal*=.22;
      if(p.phantom==='abdomen'&&!p.breath){
        const ghost=sample(p.phantom,...point(p,h+(horizontal?0:36),v+(horizontal?36:0),0));
        if(ghost>=0)signal+=.11*m.signals[ghost];
      }
      samples[row*size+col]=signal;
    }
    // Folded signal is sampled directly into display FOV. Oversampling changes
    // the fold period and number of acquired lines, not the displayed resolution.
    const reconstruction=mriKspace.reconstruct(samples,size,{freq:p.freqMatrix,phase:p.phaseMatrix,
      horizontal,partial:p.partial,filter:p.filterK,returnSpectrum:showSpectrum});
    const pixels=new Float32Array(samples.length);
    for(let i=0;i<pixels.length;i++){
      const real=reconstruction.real[i]+noiseReal[i]*m.noise;
      const imag=reconstruction.imag[i]+noiseImag[i]*m.noise;
      pixels[i]=p.magnitude?Math.hypot(real,imag):real;
    }
    return showSpectrum?{pixels,spectrum:reconstruction.spectrum}:pixels;
  }
  function paint(canvas,pixels,white){
    const ctx=canvas.getContext('2d');
    const image=ctx.createImageData(size,size);
    pixels.forEach((value,index)=>{
      const i=index*4;
      image.data[i]=image.data[i+1]=image.data[i+2]=Math.max(0,Math.min(255,value*255/white));
      image.data[i+3]=255;
    });
    ctx.putImageData(image,0,0);
  }
  return {defaults,controls,controlsFor,localExamples,derived,validate,frame,paint,size,point,sample};
})();
