'use strict';

function mountMriLab(parent,topic){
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
  const reconLabel=n(controls,'label','再構成 ');
  const recon=n(reconLabel,'select');
  for(const [name,id] of [['ゼロ充填の実部','real'],['Magnitude','magnitude'],['低周波位相補正の実部','phase']])recon.add(new Option(name,id));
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
    const out=mriKspace.reconstruct(input,size,{freq:count,phase:count,partial:Number(fraction.value),filter:filter.value,reconstruction:recon.value,phaseRamp:Math.PI,returnSpectrum:true});
    paint(spectrum,out.spectrum,255/Math.max(...out.spectrum));paint(image,out.display,265);image.nextElementSibling.textContent=recon.selectedOptions[0].textContent;
  }
  for(const control of [slider,filter,fraction,recon])control.addEventListener('input',update);
  update();
  n(tab,'p','矩形打ち切りでは急な境界にGibbsの縞が出ます。Hannは縞を抑える一方、細部がぼけます。低周波位相補正は対称に取得できた中心部から画像位相を推定し、複素画像を位相回転して実部を表示します。Magnitudeは絶対値。欠測は全方式でゼロ充填し、実機のHomodyne・POCSは再現しません。');
  const artifact=n(sections,'details');n(artifact,'summary','アーチファクト図鑑とパルスシーケンス図');
  const picker=n(artifact,'select');picker.setAttribute('aria-label','学習する図');
  for(const [key,label] of [['alias','折返し'],['chemical','化学シフト'],['motion','体動'],['susceptibility','磁化率'],['echo','SE / GRE'],['fse','FSE'],['ir','IR / FLAIR / STIR'],['dwi','DWIとADC'],['tof','TOF']])picker.add(new Option(label,key));
  const art=n(artifact,'div');
  let stop;
  function diagram(){stop?.();art.replaceChildren();stop=mriFigures.mount(art,picker.value);}
  picker.onchange=diagram;
  artifact.addEventListener('toggle',()=>artifact.open?diagram():stop?.());
  const lessons=mountPhysicsLessons(sections,n);
  const compare=n(sections,'details');n(compare,'summary','撮像パラメータの相互作用とROI');
  const bench=n(compare,'div');
  compare.addEventListener('toggle',()=>{if(compare.open&&!bench.childNodes.length)consoleCompare.mount(bench,'lab');});
  const quiz=n(sections,'details');n(quiz,'summary','MRI理解度テスト');
  mountMriQuiz(quiz,n);
  const selected=[...lessons,tab,compare][topic];
  if(selected){selected.open=true;requestAnimationFrame(()=>selected.scrollIntoView({block:'start'}));}
  return ()=>stop?.();
}
