'use strict';

function mountMriLab(parent){
  const n=consoleNode;
  n(parent,'h2','MRI学習ラボ');
  n(parent,'p','画像と数値は教育用の模式表示です。基準100%は同じモデル内の比較です。');
  const sections=n(parent,'div');
  const tab=n(sections,'details');tab.open=true;
  n(tab,'summary','k空間の収集と画像再構成');
  const controls=n(tab,'div');controls.className='console-options';
  const sliderLabel=n(controls,'label','取得マトリクス ');
  const slider=n(sliderLabel,'input');Object.assign(slider,{type:'range',min:8,max:128,step:2,value:48});
  const matrix=n(sliderLabel,'output');
  const filterLabel=n(controls,'label','フィルター ');
  const filter=n(filterLabel,'select');filter.add(new Option('矩形','rect'));filter.add(new Option('Hann','hann'));
  const fractionLabel=n(controls,'label','位相Partial Fourier ');
  const fraction=n(fractionLabel,'select');
  for(const f of [1,.875,.75,.625])fraction.add(new Option(String(f),String(f)));
  const pictures=n(tab,'div');pictures.className='console-images';
  const size=128;
  function canvas(name){
    const fig=n(pictures,'figure'),cv=n(fig,'canvas');cv.width=cv.height=size;
    cv.setAttribute('role','img');cv.setAttribute('aria-label',name);
    n(fig,'figcaption',name);return cv;
  }
  const spectrum=canvas('取得k空間（対数スケール）'), image=canvas('ゼロ充填再構成');
  const input=Float32Array.from({length:size*size},(_,i)=>{
    const x=i%size,y=Math.floor(i/size);
    if(x>30&&x<96&&y>25&&y<94)return x>43&&x<59&&y>38&&y<82?.18:.83;
    return 0;
  });
  function paint(cv,values,scale){
    const ctx=cv.getContext('2d'),frame=ctx.createImageData(size,size);
    values.forEach((v,i)=>{
      frame.data[i*4]=frame.data[i*4+1]=frame.data[i*4+2]=Math.max(0,Math.min(255,v*scale));
      frame.data[i*4+3]=255;
    });
    ctx.putImageData(frame,0,0);
  }
  function update(){
    const count=Number(slider.value);matrix.value=count+' × '+count;
    const out=mriKspace.reconstruct(input,size,{freq:count,phase:count,partial:Number(fraction.value),filter:filter.value,returnSpectrum:true});
    paint(spectrum,out.spectrum,255/Math.max(...out.spectrum));paint(image,out.real,265);
  }
  for(const control of [slider,filter,fraction])control.addEventListener('input',update);
  update();
  n(tab,'p','矩形打ち切りでは急な境界にGibbsの縞が出ます。Hannは縞を抑える一方、細部がぼけます。Partial Fourierの非対称な欠測は、実機の位相補正を使わずゼロで埋めます。');
  const artifact=n(sections,'details');n(artifact,'summary','アーチファクト図鑑とパルスシーケンス図');
  const picker=n(artifact,'select');picker.setAttribute('aria-label','学習する図');
  for(const [key,label] of [['alias','折返し'],['chemical','化学シフト'],['motion','体動'],['susceptibility','磁化率'],['echo','SE / GRE'],['fse','FSE'],['ir','IR / FLAIR / STIR'],['dwi','DWIとADC'],['tof','TOF']])picker.add(new Option(label,key));
  const art=n(artifact,'div');
  let stop;
  function diagram(){stop?.();art.replaceChildren();stop=mriFigures.mount(art,picker.value);}
  picker.onchange=diagram;
  artifact.addEventListener('toggle',()=>artifact.open?diagram():stop?.());
  const compare=n(sections,'details');n(compare,'summary','撮像パラメータの相互作用とROI');
  const bench=n(compare,'div');
  compare.addEventListener('toggle',()=>{if(compare.open&&!bench.childNodes.length)consoleCompare.mount(bench,'lab');});
  const quiz=n(sections,'details');n(quiz,'summary','MRI理解度テスト');
  for(const [question,wrong,right,reason] of [
    ['NEXを1から4にするとSNRと逐次SEの収集時間は？','どちらも2倍','SNRは2倍、収集時間は4倍','独立ノイズの平均ではSNRは√NEX、逐次取得時間はNEXに比例します。'],
    ['位相FOVを狭めて視野外に信号があると何が起こる？','磁化率による信号欠損','折返し','位相方向で周期分だけ離れた信号は同じ位置に再構成されます。'],
    ['同じTEでb値を上げたときに信号がより落ちるのは？','ADCが低い組織','ADCが高い組織','単指数モデルの信号は exp(−b·ADC) に従います。']
  ]){
    const block=n(quiz,'section');n(block,'h3',question);
    const result=n(block,'p');result.setAttribute('role','status');
    for(const answer of [wrong,right]){
      const button=n(block,'button',answer);button.type='button';
      button.onclick=()=>{result.textContent=(answer===right?'正解。':'もう一度。')+reason;};
    }
  }
  return ()=>stop?.();
}
