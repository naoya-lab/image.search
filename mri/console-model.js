'use strict';

const consoleModel = (() => {
  const defaults = {
    plane:'Ax', sequence:'SE', phantom:'head', direction:'horizontal', fov:240, phaseFov:100, wrap:false,
    freqMatrix:192, phaseMatrix:192, slice:4, spacing:1, slices:12,
    tr:2500, te:80, bw:250, nex:1, r:1, g:1.2,
    x:0, y:0, z:0, coverage:60, b:0, adc:0.75, breath:false, sat:false, chem:false
  };
  const controls = {
    plane:['撮像断面',['Ax','Sag','Cor']],
    sequence:['学習モデル（b値 > 0ではDWI）',['SE','DWI']],
    direction:['周波数エンコード軸',[['horizontal','画像の左右'],['vertical','画像の上下']]],
    fov:['周波数FOV (mm)',120,360,5], phaseFov:['位相FOV (%)',45,100,5],
    wrap:['位相オーバーサンプリング（モデルでは2倍）',true],
    freqMatrix:['周波数マトリクス',[96,128,160,192,224,256,320]],
    phaseMatrix:['位相マトリクス',[64,96,128,160,192,224,256,320]],
    slice:['スライス厚 (mm)',1,15,.5], spacing:['ギャップ (mm)',0,8,.5],
    slices:['スライス枚数',[1,4,8,12,16,24,32]], coverage:['スタックの撮像範囲 (mm)',18,180,2],
    tr:['実効TR (ms)',300,8000,50], te:['TE (ms)',10,160,2],
    bw:['受信帯域 (Hz/pixel)',100,750,10], nex:['平均回数（NEXの例）',[1,2,3,4]],
    r:['加速率 R',[1,2,3,4]], g:['g-factor（R > 1で使用）',1,2.5,.05],
    x:['左右の中心 (mm)',-65,65,1], y:['前後の中心 (mm)',-65,65,1], z:['上下の中心 (mm)',-65,65,1],
    b:['b値 (s/mm²)',0,2000,50], adc:['組織AのADC (×10⁻³ mm²/s、b > 0で使用)',.2,2,.05],
    breath:['呼吸ゴーストを抑えた例（定性）',true],
    sat:['飽和帯を表示（定性）',true], chem:['脂肪信号が抑制された例（定性）',true]
  };
  const controlsFor = {center:['x','y','z'],b:['b','adc'],r:['r','g'],coverage:['coverage','slices','slice'],'Chem SAT':['chem']};
  const localExamples = {
    voice:['案内を使用する例',true], voiceDelay:['案内の待機時間例 (秒)',0,20,1],
    prescan:['校正を有効にした例',true], save:['元画像を保持する例',true],
    geometry:['補正を選択した例',true], realtime:['磁場調整を選択した例',true],
    centerFreq:['中心周波数調整を選択した例',true], distortion:['歪み補正を選択した例',true],
    filter:['フィルターの選択例',['なし','種類は装置資料を確認']],
    recon:['再構成強度の説明例',['指定なし','選択肢は装置資料を確認']]
  };
  const tissue = [...mriModels.tissues, {density:.91,t1:310,t2:75,adc:.0006}];
  function derived(p) {
    const phaseFov=p.fov*p.phaseFov/100;
    const dx=p.fov/p.freqMatrix;
    const dy=phaseFov/p.phaseMatrix;
    const oversample=p.wrap?2:1;
    const acquired=Math.ceil(p.phaseMatrix*oversample/p.r);
    const volume=dx*dy*p.slice;
    const g=p.r===1?1:p.g;
    const noise=Math.sqrt(p.bw/defaults.bw)*(g*Math.sqrt(p.r/p.nex))/
      (volume/((defaults.fov/defaults.freqMatrix)**2*defaults.slice));
    const dwi=p.sequence==='DWI'||p.b>0;
    const signals=tissue.map((t,i)=>mriModels.signal(dwi?'DWI':'SE',i===0?{...t,adc:p.adc/1000}:t,p));
    return {dx,dy,phaseFov,volume,phasePeriod:phaseFov*oversample,acquired,
      seconds:dwi?null:p.tr*acquired*p.nex/1000,noise,signals,
      snr:signals[0]/noise,cnr:Math.abs(signals[0]-signals[1])/noise,
      shift:220/p.bw, stack:p.slices*(p.slice+p.spacing)-p.spacing};
  }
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
  const size=132;
  const noisePattern=Float32Array.from({length:size*size},(_,index)=>{
    let n=(index+777)>>>0;
    const rand=()=>{n=Math.imul(n^n>>>16,0x45d9f3b)>>>0;return (n%65536)/65536;};
    return (rand()+rand()+rand()+rand()-2)*Math.sqrt(3);
  });
  function frame(p) {
    const m=derived(p), pixels=new Float32Array(size*size);
    const horizontal=p.direction==='horizontal';
    const wide=horizontal?p.fov:m.phaseFov;
    const tall=horizontal?m.phaseFov:p.fov;
    const half=Math.ceil(260/m.phasePeriod)+1;
    const steps=Math.ceil(p.slice/.75);
    const cell=(position,width)=>Math.round(position/width)*width;
    const lo=-Math.ceil(size/2);
    for(let row=0;row<size;row++)for(let col=0;col<size;col++){
      const h=cell((col+lo+.5)*wide/size,horizontal?m.dx:m.dy);
      const v=cell((row+lo+.5)*tall/size,horizontal?m.dy:m.dx);
      let signal=0;
      function read(frequencyOffset,fatOnly){
        let sum=0;
        for(let shift=-half;shift<=half;shift++){
          const phaseOffset=shift*m.phasePeriod;
          for(let k=0;k<steps;k++){
            const normal=p.slice*((k+.5)/steps-.5);
            const xyz=point(p,h+(horizontal?frequencyOffset:phaseOffset),v+(horizontal?phaseOffset:frequencyOffset),normal);
            const kind=sample(p.phantom,...xyz);
            if(kind<0||(fatOnly?kind!==3:kind===3))continue;
            sum+=m.signals[kind]*(p.sat&&v<-tall*.19&&v>-tall*.35?.22:1);
          }
        }
        return sum/steps;
      }
      signal=read(0,false)+(p.chem?0:read(-m.shift*m.dx,true));
      if(p.phantom==='abdomen'&&!p.breath){
        const ghost=sample(p.phantom,...point(p,h+(horizontal?0:36),v+(horizontal?36:0),0));
        if(ghost>=0)signal+=.11*m.signals[ghost];
      }
      const index=row*size+col;
      pixels[index]=Math.max(0,signal+noisePattern[index]*.025*m.noise);
    }
    return pixels;
  }
  function paint(canvas,pixels,white){
    const ctx=canvas.getContext('2d');
    const image=ctx.createImageData(size,size);
    pixels.forEach((value,index)=>{
      const i=index*4;
      image.data[i]=image.data[i+1]=image.data[i+2]=Math.min(255,value*255/white);
      image.data[i+3]=255;
    });
    ctx.putImageData(image,0,0);
  }
  return {defaults,controls,controlsFor,localExamples,derived,frame,paint,size,point,sample};
})();
