'use strict';

const consoleCompare = (() => {
  const M=consoleModel;
  let values={...M.defaults};
  let pinned=null;
  let mode='single';
  let grayscale='common';
  let userPhantom=null;
  const examples={};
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
  function mount(target,key) {
    const initial=baseline(key);
    const selected=keysFor(key);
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

    const root=n(target,'section');
    root.className='console-comparison';
    function render(){
      root.replaceChildren();
      n(root,'h3','変更前と変更後');
      const comparison=n(root,'div');comparison.className='console-images';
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
      n(assumptions,'p','逐次2D直交型のスピンエコーを例に、S = ρ(1−exp(−TR/T1)) exp(−TE/T2) exp(−b·ADC)。T1・T2・TR・TEはms、bはs/mm²、ADCはmm²/sです。');
      n(assumptions,'p','画素幅 = 各軸FOV / 取得マトリクス。相対SNR ∝ 信号 × ボクセル体積 × √NEX / (√BW·g√R)。帯域幅はHz/pixel、g=1は非加速時。組織AのSNRとA–BのCNRを仮想ノイズで比較。コイル、再構成、校正を固定した近似です。');
      n(assumptions,'p','単一断面のSE収集時間 = TR × ceil(位相ライン数 × オーバーサンプリング倍率 / R) × NEX。位相折返し抑制の例では2倍の位相ラインを取得し、元の範囲だけを表示。固定NEX、校正ライン・準備・待ち時間なし。多断面、拡散EPI、同期、実機の時間は条件依存です。');
      n(assumptions,'p','灰色の見た目に加えるノイズは同じピクセル位置の固定乱数を使用。呼吸ゴースト・飽和帯・脂肪抑制は定性的な例で、定量指標の計算には含めません。');
      const compareStart=mode==='single'?initial:M.defaults;
      const working=mode==='single'?{...initial,...Object.fromEntries(selected.map(k=>[k,values[k]]))}:{...values};
      working.phantom=userPhantom||(mode==='single'?initial.phantom:working.phantom);
      if(key==='b')working.sequence='DWI';
      let phantom=working.phantom;
      let afterFrame,afterSignature,beforeFrame,beforeSignature,animation=0;
      let windows=[1,1];
      function draw(){
        const before=pinned||{...compareStart,phantom};
        const lhs=JSON.stringify(before),rhs=JSON.stringify(working);
        if(lhs!==beforeSignature){beforeFrame=M.frame(before);beforeSignature=lhs;}
        if(rhs!==afterSignature){afterFrame=M.frame(working);afterSignature=rhs;}
        M.paint(left,beforeFrame,windows[0]);M.paint(right,afterFrame,grayscale==='common'?windows[0]:windows[1]);
        const phantomNames={head:'頭部',abdomen:'腹部',uniform:'均一'};
        left.nextElementSibling.textContent='基準 · '+phantomNames[before.phantom]+' '+before.plane;
        right.nextElementSibling.textContent='変更後 · '+phantomNames[working.phantom]+' '+working.plane;
        const gInput=adjustments.querySelector('[data-control="g"]');
        const adcInput=adjustments.querySelector('[data-control="adc"]');
        if(gInput)gInput.disabled=working.r===1;
        if(adcInput)adcInput.disabled=working.b===0;
        const old=M.derived(before),now=M.derived(working);
        const both=(a,b,suffix)=>print(a)+' → '+print(b)+suffix;
        const entries=[
          ['相対SNR（A）',both(old.snr,now.snr,'')],['相対CNR（A–B）',both(old.cnr,now.cnr,'')],
          ['周波数方向の画素幅',both(old.dx,now.dx,' mm')],['位相方向の画素幅',both(old.dy,now.dy,' mm')],
          ['断面方向の厚さ',both(before.slice,working.slice,' mm')],
          ['単一断面SEの収集時間',old.seconds==null||now.seconds==null?'拡散系列の収集時間は条件依存':both(old.seconds,now.seconds,' 秒')],
          ['化学シフト（1.5 T、約220 Hz）',both(old.shift,now.shift,' px')],
          ['位相FOV / 折返し周期',print(now.phaseFov)+' / '+print(now.phasePeriod)+' mm'],
          ['断面スタック範囲',print(now.stack)+' mm（処方の模式値）']
        ];
        metrics.replaceChildren();
        for(const [label,value] of entries){
          const box=n(metrics,'div');
          n(box,'dt',label);n(box,'dd',value);
        }
        geometry.replaceChildren();
        if(['slice','spacing','slices','coverage'].includes(key)||mode==='multi'){
          n(geometry,'p','断面方向の模式図。青は取得する厚さ、空白は断面間のギャップ。');
          const strip=n(geometry,'div');strip.className='console-stack';
          strip.setAttribute('role','img');
          strip.setAttribute('aria-label',working.slices+'枚、各断面厚 '+working.slice+' mm');
          const scale=100/Math.max(now.stack,key==='coverage'?working.coverage:now.stack);
          for(let i=0;i<working.slices;i++){
            const section=n(strip,'span');section.style.flexBasis=(working.slice*scale)+'%';
            if(i<working.slices-1)section.style.marginRight=working.spacing*scale+'%';
          }
          if(key==='coverage')n(geometry,'p','位置決め範囲の表示例 '+working.coverage+' mm。スタックの枚数・厚さ・間隔を自動調整する機能は装置依存です。');
        }
      }
      function queue(){
        cancelAnimationFrame(animation);
        animation=requestAnimationFrame(()=>{if(root.contains(left)&&root.isConnected)draw();});
      }
      const activeKeys=mode==='single'?selected:Object.keys(M.controls);
      const primary=n(adjustments,'div');
      const more=n(adjustments,'details');
      n(more,'summary','組み合わせる項目');
      more.hidden=mode==='single';
      for(const control of activeKeys){
        const box=selected.includes(control)?primary:more;
        addControl(box,control,M.controls[control],working[control],value=>{
          values[control]=value;working[control]=value;queue();
        });
      }
      addControl(options,'mode',['変更モード',[['single','単一項目'],['multi','複数項目']]],mode,value=>{mode=value;render();});
      addControl(options,'phantom',['ファントム',[['head','頭部'],['abdomen','腹部'],['uniform','均一ファントム']]],phantom,value=>{
        phantom=value;userPhantom=value;values.phantom=value;working.phantom=value;queue();
      });
      addControl(options,'window-mode',['表示階調',[['common','共通'],['individual','個別']]],grayscale,value=>{grayscale=value;render();});
      addControl(options,'left-window',[grayscale==='common'?'共通の白レベル':'基準の白レベル',.15,1.5,.05],1,value=>{windows[0]=value;queue();});
      if(grayscale==='individual')addControl(options,'right-window',['変更後の白レベル',.15,1.5,.05],1,value=>{windows[1]=value;queue();});
      const pin=n(options,'button',pinned?'基準画像の固定を解除':'現在の変更後画像を基準に固定');
      pin.type='button';pin.setAttribute('aria-pressed',String(Boolean(pinned)));
      pin.onclick=()=>{pinned=pinned?null:{...working};render();};
      const reset=n(options,'button','初期設定に戻す');reset.type='button';
      reset.onclick=()=>{values={...M.defaults};pinned=null;grayscale='common';mode='single';userPhantom=null;render();};
      draw();
    }
    render();
    return true;
  }
  return {mount};
})();
