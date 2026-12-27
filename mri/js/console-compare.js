'use strict';

const consoleCompare = (() => {
  const M=consoleModel;
  let changed={};
  let pinned=null;
  let mode='single';
  let grayscale='common';
  let userPhantom=null;
  const examples={};
  let selectedSequence=null;
  const n=(...args)=>consoleNode(...args);
  const print=value=>value==null?'条件依存':Number(value.toPrecision(3)).toLocaleString('ja');
  function baseline(key){
    const initial={...M.defaults};
    if(key==='breath'||key==='Chem SAT')initial.phantom='abdomen';
    if(key==='slice')initial.phantom='uniform';
    if(key==='b')initial.sequence='DWI';
    return initial;
  }
  function keysFor(key){
    return M.controlsFor[key]||(Object.hasOwn(M.controls,key)?[key]:[]);
  }
  function addControl(parent,key,config,value,onUpdate){
    const [label,format,max,step]=config;
    const wrapper=n(parent,'label');
    wrapper.className='console-control';
    n(wrapper,'span',label);
    let input;
    if(Array.isArray(format)){
      input=n(wrapper,'select');
      for(const option of format){
        const [id,title]=Array.isArray(option)?option:[option,option];
        input.add(new Option(title,id));
      }
      input.value=value;
    }else{
      input=n(wrapper,'input');
      input.type=format===true?'checkbox':'range';
      if(format===true)input.checked=value;
      else{
        Object.assign(input,{min:format,max,step,value});
        const out=n(wrapper,'output',String(value));
        input.addEventListener('input',()=>{out.value=input.value;});
      }
    }
    input.dataset.control=key;
    input.addEventListener('input',()=>{
      const next=input.type==='checkbox'?input.checked:typeof value==='number'?Number(input.value):input.value;
      onUpdate(next);
    });
    return input;
  }
  function mount(target,key,series) {
    const initial=baseline(key);
    if(key==='lab')mode='multi';
    const selected=key==='lab'?['freqMatrix','phaseMatrix','partial','filterK']:keysFor(key);
    if(!selected.length){
      if(!Object.hasOwn(M.localExamples,key))return false;
      const config=M.localExamples[key];
      const start=Array.isArray(config[1])?config[1][0]:config[1]===true?false:config[1];
      const example=n(target,'section');example.className='console-example';
      n(example,'h3','操作・表示の学習例');
      const state=n(example,'p');
      const explain=value=>{
        state.textContent=(typeof value==='boolean'?(value?'有効の例':'無効の例'):String(value))+
          '。画像と収集時間は、対象機能の仕様・実行条件が分かるまで計算対象外です。';
      };
      addControl(example,key,config,examples[key]??start,value=>{examples[key]=value;explain(value);});
      explain(examples[key]??start);
      return true;
    }

    let singleKey=selected[0];
    const root=n(target,'section');
    root.className='console-comparison';
    function render(){
      root.replaceChildren();
      n(root,'h3','MRI模式画像の比較');
      n(root,'p','学習用ファントムです。診断画像としては使用できません。');
      const imageStatus=n(root,'p','模式画像を描画しています…');
      imageStatus.setAttribute('role','status');
      const retry=n(root,'button','画像を再描画');
      retry.type='button';retry.hidden=true;retry.onclick=queue;
      const comparison=n(root,'div');comparison.className='console-images';comparison.hidden=true;
      const makeImage=title=>{
        const fig=n(comparison,'figure'),canvas=n(fig,'canvas');
        canvas.width=canvas.height=M.size;
        canvas.setAttribute('role','img');
        canvas.setAttribute('aria-label',title+'の教育用MRIファントム');
        n(fig,'figcaption',title);
        return canvas;
      };
      const left=makeImage('基準'),right=makeImage('変更後');
      const adjustments=n(root,'div');adjustments.className='console-adjustments';
      const options=n(root,'div');options.className='console-options';
      const metrics=n(root,'dl');metrics.className='console-metrics';
      const geometry=n(root,'div');geometry.className='console-geometry';
      const assumptions=n(root,'details');
      n(assumptions,'summary','計算式・モデル条件');
      n(assumptions,'p','逐次2D直交型SEの例：S = ρ(1−exp(−TR/T1)) exp(−TE/T2)。DWIの例ではさらに exp(−b·ADC) を掛けます。T1・T2・TR・TEはms、bはs/mm²、ADCはmm²/sです。');
      n(assumptions,'p','画素幅 = 各軸FOV / 取得マトリクス。相対SNR ∝ 信号 × ボクセル体積 × √NEX / (√BW·g√R)。帯域幅はHz/pixel、g=1は非加速時。組織AのSNRとA–BのCNRを仮想ノイズで比較。コイル、再構成、校正を固定した近似です。');
      n(assumptions,'p','単一断面のSE収集時間 = TR × ceil(位相ライン数 × オーバーサンプリング倍率 / R) × NEX。位相折返し抑制の例では2倍の位相ラインを取得し、元の範囲だけを表示。固定NEX、校正ライン・準備・待ち時間なし。多断面、拡散EPI、同期、実機の時間は条件依存です。');
      n(assumptions,'p','Partial Fourierは位相方向の非対称マスクとゼロ充填再構成。実機のhomodyneやPOCSは再現しません。加速はライン数・g-factorの統計モデルで、コイル別の展開処理は計算しません。');
      n(assumptions,'p','DWI：同じADCでも長いT2の組織は明るくなり得ます。b=0とb>0を比べ、同一TEなら ADC = −ln(Sb/S₀)/b。脂肪を抑えるチェックは理想抑制、絶対値チェックは複素ノイズ由来のノイズ床の模型です。');
      n(assumptions,'p','灰色の見た目に加えるノイズは同じピクセル位置の固定乱数を使用。呼吸ゴースト・飽和帯・脂肪抑制は定性的な例で、定量指標の計算には含めません。');
      const sequence=key==='b'?'DWI':selectedSequence||series||initial.sequence;
      const preset=mriModels.settings(sequence);
      const compareStart={...initial,...Object.fromEntries(['tr','te','ti','flip','etl'].map(k=>[k,preset[k]])),sequence};
      n(assumptions,'p',sequence+' · '+mriModels.sequenceNotes[sequence]+' 入力範囲は教育用で、磁場切替は化学シフトにのみ適用し、組織定数は手動入力です。');
      const variableKeys=mode==='single'?[singleKey]:Object.keys(M.controls);
      const overrides=Object.fromEntries(variableKeys.filter(k=>Object.hasOwn(changed,k)).map(k=>[k,changed[k]]));
      const working=mode==='single'&&pinned?{...pinned,...overrides,sequence}:{...compareStart,...overrides};
      let phantom=userPhantom||working.phantom;
      working.phantom=phantom;
      let windows=[1,1],animation=0,renderId=0;
      let shape='circle',activeRoi='A',roiEnabled=false,zoom=1;
      const rois={A:{x:.42,y:.43,radius:.035},B:{x:.64,y:.60,radius:.035}};
      const validation=n(root,'p');validation.setAttribute('role','status');
      const changes=n(root,'p');
      const roiResults=n(root,'div');
      const roiOptions=n(root,'div');roiOptions.className='console-options';
      let displayed=[];
      function annotate(){
        if(!displayed.length)return;
        roiResults.replaceChildren();
        for(const [index,canvas] of [left,right].entries()){
          const white=index===0||grayscale==='common'?windows[0]:windows[1];
          M.paint(canvas,displayed[index],white);
          if(!roiEnabled)continue;
          const ctx=canvas.getContext('2d');
          for(const [id,roi] of Object.entries(rois)){
            ctx.strokeStyle=id==='A'?'#7df5ff':'#ffc460';ctx.lineWidth=2;ctx.beginPath();
            if(shape==='circle')ctx.arc(roi.x*M.size,roi.y*M.size,roi.radius*M.size,0,2*Math.PI);
            else ctx.rect((roi.x-roi.radius)*M.size,(roi.y-roi.radius)*M.size,roi.radius*2*M.size,roi.radius*2*M.size);
            ctx.stroke();
          }
          const result=mriRoi.summarize(displayed[index],M.size,{...rois.A,shape},{...rois.B,shape});
          n(roiResults,'p',(index?'変更後':'基準')+' ROI測定 · A Mean '+print(result.first.mean)+' / SD '+print(result.first.sd)+
            ' · B Mean '+print(result.second.mean)+' / SD '+print(result.second.sd)+' · SNR '+print(result.snr)+' · CNR '+print(result.cnr));
        }
        if(roiEnabled)n(roiResults,'p','同じ位置のROIを同期。模式画像のSNRはAのMean/SD、CNRはAとBの平均差/プールSD。ROIに異なる組織・境界・アーチファクトが入るとSDは純粋なノイズを表しません。実機性能評価には使えません。階調適用前の画素から測定します。');
      }
      for(const canvas of [left,right])canvas.addEventListener('pointerdown',event=>{
        if(!roiEnabled)return;
        const rect=canvas.getBoundingClientRect();
        rois[activeRoi].x=(event.clientX-rect.left)/rect.width;
        rois[activeRoi].y=(event.clientY-rect.top)/rect.height;
        annotate();
      });
      addControl(roiOptions,'roi',['同期ROIを表示',true],false,value=>{roiEnabled=value;annotate();});
      addControl(roiOptions,'roi-shape',['ROI形状',[['circle','円形'],['rectangle','矩形']]],shape,value=>{shape=value;annotate();});
      addControl(roiOptions,'roi-target',['移動するROI',['A','B']],activeRoi,value=>{activeRoi=value;});
      addControl(roiOptions,'roi-size',['ROI半径（画面幅比）',.015,.18,.005],.035,value=>{rois[activeRoi].radius=value;annotate();});
      function draw(){
        const id=++renderId;
        const before=pinned||{...compareStart,phantom};
        const after={...working};
        const error=M.validate(before)||M.validate(after);
        const mismatch=before.sequence!==after.sequence||before.phantom!==after.phantom||before.field!==after.field;
        validation.textContent=error||(mismatch?'基準と変更後で撮像方式・ファントム・磁場強度のいずれかが異なります。':'');
        metrics.replaceChildren();
        if(error){
          displayed=[];roiResults.replaceChildren();
          comparison.hidden=true;imageStatus.textContent='入力条件を確認してください。';retry.hidden=true;
          for(const canvas of [left,right])canvas.getContext('2d').clearRect(0,0,M.size,M.size);
          return;
        }
        retry.hidden=true;
        imageStatus.textContent='模式画像を描画しています…';
        const current=()=>id===renderId&&root.contains(left)&&root.isConnected;
        mriRenderClient.pair(before,after,current,(failure,frames)=>{
          if(failure){
            imageStatus.textContent='模式画像を描画できませんでした。'+failure;
            retry.hidden=false;
            return;
          }
          try{
            displayed=frames;
            annotate();
            comparison.hidden=false;
            imageStatus.textContent='';
          }catch{
            imageStatus.textContent='模式画像を表示できませんでした。';
            retry.hidden=false;
          }
        });
        const phantomNames={head:'頭部',abdomen:'腹部',uniform:'均一'};
        left.nextElementSibling.textContent='基準 · '+before.sequence+' · '+phantomNames[before.phantom]+' '+before.plane;
        right.nextElementSibling.textContent='変更後 · '+after.sequence+' · '+phantomNames[after.phantom]+' '+after.plane;
        const gInput=adjustments.querySelector('[data-control="g"]');
        const adcInput=adjustments.querySelector('[data-control="adc"]');
        if(gInput)gInput.disabled=after.r===1;
        if(adcInput)adcInput.disabled=after.sequence!=='DWI'||after.b===0;
        const old=M.derived(before),now=M.derived(after);
        const both=(a,b,suffix)=>print(a)+' → '+print(b)+suffix;
        const relative=(a,b,suffix)=>both(a,b,suffix)+'（'+mriModels.percent(b,a)+'）';
        const entries=[
          ['理論SNR（A）',relative(old.snr,now.snr,'')],['理論CNR（A–B）',relative(old.cnr,now.cnr,'')],
          ['周波数方向の画素幅',both(old.dx,now.dx,' mm')],['位相方向の画素幅',both(old.dy,now.dy,' mm')],
          ['断面方向の厚さ',both(before.slice,after.slice,' mm')],
          ['収集時間の近似',relative(old.seconds,now.seconds,' 秒')],
          ['化学シフトの周波数差',both(old.chemicalHz,now.chemicalHz,' Hz')],
          ['化学シフトの変位',both(old.shift,now.shift,' px')],
          ['位相FOV / 折返し周期',print(now.phaseFov)+' / '+print(now.phasePeriod)+' mm'],
          ['収集位相ライン数',both(old.acquired,now.acquired,'')],
          ['断面スタック範囲',print(now.stack)+' mm（処方の模式値）']
        ];
        if(after.sequence==='DWI'){
          const b0=M.derived({...after,b:0}).signals[0];
          const signal=now.signals[0];
          const adc=after.b>0&&signal>0&&b0>0?-Math.log(signal/b0)/after.b:null;
          entries.push(['理論ADC（組織A、同一TE）',print(adc)+(adc===null?'':' mm²/s')]);
        }
        for(const [label,value] of entries){
          const box=n(metrics,'div');n(box,'dt',label);n(box,'dd',value);
        }
        changes.textContent=mode==='multi'?'有効な変更 · '+(Object.keys(M.controls).filter(k=>before[k]!==after[k]).map(k=>M.controls[k][0]+': '+before[k]+' → '+after[k]).join('、')||'なし'):'';
        geometry.replaceChildren();
        if(['slice','spacing','slices','coverage'].includes(key)||mode==='multi'){
          n(geometry,'p','断面方向の模式図。青は取得する厚さ、空白は断面間のギャップ。');
          const strip=n(geometry,'div');strip.className='console-stack';
          strip.setAttribute('role','img');
          strip.setAttribute('aria-label',after.slices+'枚、各断面厚 '+after.slice+' mm');
          const scale=100/Math.max(now.stack,key==='coverage'?after.coverage:now.stack);
          for(let i=0;i<after.slices;i++){
            const section=n(strip,'span');section.style.flexBasis=(after.slice*scale)+'%';
            if(i<after.slices-1)section.style.marginRight=after.spacing*scale+'%';
          }
        }
      }
      function queue(){
        cancelAnimationFrame(animation);
        animation=requestAnimationFrame(()=>{if(root.contains(left)&&root.isConnected)draw();});
      }
      const applies=k=>k==='ti'?mriModels.inversion(sequence):
        k==='etl'?sequence==='FSE':k==='inflow'?sequence==='TOF':
        ['flip','t2star'].includes(k)?['SPGR','TOF'].includes(sequence):
        ['b','adc'].includes(k)?sequence==='DWI':k!=='sequence';
      const activeKeys=(mode==='single'?[singleKey]:Object.keys(M.controls)).filter(applies);

      const primary=n(adjustments,'div');
      if(mode==='single'&&selected.length>1)addControl(primary,'single-variable',
        ['変更する入力',selected.map(k=>[k,M.controls[k][0]])],singleKey,value=>{singleKey=value;render();});
      const more=n(adjustments,'details');
      n(more,'summary','組み合わせる項目');
      more.hidden=mode==='single';
      for(const control of activeKeys){
        const box=selected.includes(control)?primary:more;
        addControl(box,control,M.controls[control],working[control],value=>{
          changed[control]=value;working[control]=value;queue();
        });
      }
      if(key!=='b')addControl(options,'sequence',M.controls.sequence,sequence,value=>{
        selectedSequence=value;
        for(const k of ['tr','te','ti','flip','etl'])delete changed[k];
        render();
      });
      addControl(options,'zoom',['表示拡大（取得分解能は同じ）',[1,1.5,2]],zoom,value=>{
        zoom=value;
        comparison.classList.toggle('console-zoom',zoom>1);
        comparison.style.setProperty('--zoom',zoom);
      });
      addControl(options,'mode',['変更モード',[['single','単一項目'],['multi','複数項目']]],mode,value=>{mode=value;render();});
      addControl(options,'phantom',['ファントム',[['head','頭部'],['abdomen','腹部'],['uniform','均一ファントム']]],phantom,value=>{
        phantom=value;userPhantom=value;working.phantom=value;queue();
      });
      addControl(options,'window-mode',['表示階調',[['common','共通'],['individual','個別']]],grayscale,value=>{grayscale=value;render();});
      addControl(options,'left-window',[grayscale==='common'?'共通の白レベル':'基準の白レベル',.15,1.5,.05],1,value=>{windows[0]=value;queue();});
      if(grayscale==='individual')addControl(options,'right-window',['変更後の白レベル',.15,1.5,.05],1,value=>{windows[1]=value;queue();});
      const pin=n(options,'button',pinned?'基準画像の固定を解除':'現在の変更後画像を基準に固定');
      pin.type='button';pin.setAttribute('aria-pressed',String(Boolean(pinned)));
      pin.onclick=()=>{pinned=pinned?null:{...working};render();};
      const reset=n(options,'button','初期設定に戻す');reset.type='button';
      reset.onclick=()=>{changed={};pinned=null;grayscale='common';mode='single';userPhantom=null;selectedSequence=null;render();};
      draw();
    }
    render();
    return true;
  }
  return {mount};
})();
