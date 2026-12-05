'use strict';

function mountPhysicsLessons(parent,n){
  const M=mriModels;
  const blocks=[
    ['Dixon：水脂肪と位相',[['位相差（°）',0,360,180,5]],([angle])=>{
      const x=M.dixon(.65,.35,angle*Math.PI/180);
      return [['同位相の信号',x.inPhase],['第2エコーの実部',x.real],['第2エコーの虚部',x.imag],['水の推定',x.water],['脂肪の推定',x.fat]];
    },'理想2点式は水と脂肪の位相差が0°と180°のとき成立します。他の角度で同じ加減算をすると混入します。B₀むら、多ピーク、T2*はモデル外。'],
    ['FLAIR・STIR：TIとヌル点',[['TI（ms）',30,2900,220,5],['TR（ms）',3500,12000,9000,50]],([ti,tr])=>{
      const p={...M.settings('IR'),ti,tr};
      return [['脂肪のヌルTI（ms）',M.inversionNull(M.tissues[3].t1,tr)],['液体のヌルTI（ms）',M.inversionNull(M.tissues[2].t1,tr)],
        ['脂肪の信号',M.signal('STIR',M.tissues[3],p)],['液体の信号',M.signal('FLAIR',M.tissues[2],p)]];
    },'完全反転の有限TR近似。選んだ組織のT1でヌル点が変わります。装置の推奨設定には使用できません。'],
    ['TOF-SPGR：流入と飽和',[['フリップ角（°）',5,60,20,1],['励起回数',1,40,14,1]],([angle,count])=>{
      const profile=M.tofProfile(1200,22,angle,count);
      return [['新鮮流入の最初の信号',profile[0]],['最終回の信号',profile.at(-1)],['初回を100とした最終回',100*profile.at(-1)/profile[0]]];
    },'流入直後の縦磁化は平衡から始まります。同じ血液が励起を繰り返すと飽和します。速度やスラブ実装は計算外。'],
    ['FSE：エコートレインとぼけ',[['ETL',2,32,8,1],['エコー間隔（ms）',4,20,9,1]],([etl,spacing],plot)=>{
      const size=64,impulse=new Float32Array(size*size);impulse[32*size+32]=1;
      const out=mriKspace.reconstruct(impulse,size,{freq:64,phase:64,phaseWeight:k=>Math.exp(-Math.floor(Math.abs(k)*(etl-1)/32)*spacing/75)});
      plot(Array.from({length:25},(_,i)=>out.real[(20+i)*size+32]));
      return [['先頭エコーの相対信号',1],['最終エコーの相対信号',Math.exp(-(etl-1)*spacing/75)]];
    },'中心付近を早いエコーへ割り付ける例。T2減衰が高空間周波数を弱め、点像が広がります。実際の充填順・再収束角は機種に依存。'],
    ['EPI：局所磁場と位相方向の変位',[['局所周波数ずれ（Hz）',-160,160,50,5],['実効エコー間隔（ms）',.2,2,.65,.05]],([offset,spacing],plot)=>{
      const shift=M.epiShift(offset,spacing,96);
      plot(Array.from({length:41},(_,i)=>Math.tanh((i-20)/9)*shift));
      return [['代表変位（画素）',shift]];
    },'位相帯域の逆数を実効エコー間隔×位相ライン数とした例。図は異なる局所周波数ずれによる位置ずれの模式プロファイルです。'],
    ['DWI：ADC・T2 shine-through・ノイズ床',[['b値',0,2000,1000,50],['組織T2（ms）',30,600,160,5],['仮想ノイズSD',0,.15,.025,.005]],([b,t2,sd])=>{
      const t={...M.tissues[0],t2},p={...M.settings('DWI'),b},s=M.signal('DWI',t,p),s0=M.signal('DWI',t,{...p,b:0});
      // Rayleigh background expectation for complex Gaussian noise.
      return [['b=0の理論信号',s0],['変更後の理論信号',s],['理論ADC（×10⁻³ mm²/s）',b>0?-1000*Math.log(s/s0)/b:NaN],['Magnitude背景の期待値',sd*Math.sqrt(Math.PI/2)]];
    },'同じADCでもT2が長いと原画像が明るくなることがあります。Magnitude背景の期待値は複素ガウス雑音のRayleighモデルです。ADCの実測は元画像のSDやノイズ床に影響されます。']
  ];
  return blocks.map(([title,controls,calculate,note])=>{
    const details=n(parent,'details');n(details,'summary',title);
    const panel=n(details,'div');panel.className='console-options';
    const inputs=controls.map(([label,min,max,value,step])=>{
      const wrap=n(panel,'label',label+' '),input=n(wrap,'input');
      Object.assign(input,{type:'range',min,max,value,step});
      return [input,n(wrap,'output')];
    });
    const result=n(details,'dl');result.className='console-metrics';
    const graph=n(details,'canvas');graph.width=320;graph.height=90;graph.hidden=true;
    graph.setAttribute('role','img');graph.setAttribute('aria-label',title+'の模式プロファイル');
    n(details,'p',note);
    function plot(values){
      graph.hidden=false;
      const ctx=graph.getContext('2d'),scale=Math.max(...values.map(Math.abs),1e-9);
      ctx.clearRect(0,0,320,90);ctx.beginPath();ctx.strokeStyle='#205b99';
      values.forEach((v,i)=>{const x=8+i*304/(values.length-1),y=45-40*v/scale;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});
      ctx.stroke();
    }
    function update(){
      const values=inputs.map(([input,output])=>{output.value=input.value;return Number(input.value);});
      result.replaceChildren();
      for(const [label,value] of calculate(values,plot)){
        const row=n(result,'div');n(row,'dt',label);n(row,'dd',Number.isFinite(value)?Number(value.toPrecision(4)).toString():'b値が必要');
      }
    }
    for(const [input] of inputs)input.addEventListener('input',update);
    details.addEventListener('toggle',()=>{if(details.open)update();});
    return details;
  });
}
