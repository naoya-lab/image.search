'use strict';

const mriFigures = (() => {
  const descriptions = {
    relax:'青は縦磁化の回復。橙は横磁化の減衰。破線は選択した時刻。',
    ir:'反転直後は縦磁化が負。ゼロを横切る時刻がnull点。',
    dwi:'青と橙はADCの異なる組織。横方向にb値が増え、傾きの違いが信号差になる。',
    echo:'青はSE、橙はGRE。SEは180°パルス、GREは読み出し勾配の反転でエコーを形成。',
    fse:'1回の励起後、再収束を繰り返して異なる位相ラインのエコーを収集。',
    tof:'流入血（青）がスラブ内に入り、繰り返し励起で信号が弱まる。',
    dixon:'青は水、橙は脂肪の位相ベクトル。時間差で同位相と逆位相を通る。',
    spoil:'RF位相の進行で、残留横磁化が次の読み出しでそろいにくくなる模式図。',
    kspace:'中心付近は低い空間周波数、外側は高い空間周波数。',
    parallel:'飛ばした位相ライン（灰）を、コイル感度の情報を使って再構成。',
    chemical:'橙の脂肪信号が周波数方向にずれて、水との境界で重なり・隙間が生じる。',
    susceptibility:'局所磁場の乱れによって位置がずれ、位相分散で信号が欠ける。',
    alias:'視野外の発信源（橙）が反対側に折り返す。',
    motion:'取得と取得の間に被写体が動くと、不整合による位相方向のゴーストが現れる。'
  };
  function mount(container,kind){
    const figure=document.createElement('figure');
    figure.className='figure';
    const canvas=document.createElement('canvas');
    canvas.width=480;canvas.height=192;
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',descriptions[kind]);
    const caption=document.createElement('figcaption');caption.textContent=descriptions[kind];
    const controls=document.createElement('div');controls.className='app-controls';
    const play=document.createElement('button');play.type='button';play.textContent='再生';
    const speed=document.createElement('select');speed.setAttribute('aria-label','再生速度');
    for(const value of [.5,1,2])speed.add(new Option(value+'倍',value,false,value===1));
    const range=document.createElement('input');range.type='range';range.max=100;range.value=25;
    range.setAttribute('aria-label','図の進行位置');
    const output=document.createElement('output');
    controls.append(play,speed,range,output);
    figure.append(canvas,caption,controls);container.append(figure);
    const ctx=canvas.getContext('2d');
    const blue='#2767b2', orange='#a84f12', gray='#8d9fb5';
    let progress=.25, frame=0, previous=0;
    function line(points,color,width=2){
      ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;
      points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
    }
    function dot(x,y,r,color){ctx.beginPath();ctx.fillStyle=color;ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();}
    function label(text,x,y){ctx.fillStyle='#243c56';ctx.font='15px system-ui';ctx.fillText(text,x,y);}
    function curve(fn,color,center=145,amplitude=105){
      line(Array.from({length:101},(_,i)=>[40+i*3.95,center-amplitude*fn(i/100)]),color,3);
    }
    function draw(){
      ctx.clearRect(0,0,480,192);
      const x=40+395*progress;
      output.value=Math.round(progress*100)+'%';
      if(['relax','ir','dwi'].includes(kind)){
        const f=kind==='relax'?t=>1-Math.exp(-4*t):kind==='ir'?t=>1-2*Math.exp(-4*t):t=>Math.exp(-1.5*t);
        const g=kind==='relax'?t=>Math.exp(-4*t):t=>Math.exp(-3*t);
        const y=kind==='ir'?96:145, amp=kind==='ir'?55:105;
        line([[40,24],[40,155],[440,155]],gray);
        if(kind==='ir')line([[40,y],[440,y]],gray);
        curve(f,blue,y,amp);dot(x,y-amp*f(progress),5,blue);
        if(kind!=='ir'){curve(g,orange,y,amp);dot(x,y-amp*g(progress),5,orange);}
        line([[x,24],[x,155]],gray,1);
        label(kind==='dwi'?'b値 →':'時間 →',385,179);
        output.value=kind==='dwi'?'相対信号 '+f(progress).toFixed(2)+' / '+g(progress).toFixed(2):'相対磁化 '+f(progress).toFixed(2);
      } else if(kind==='echo'||kind==='fse'){
        const tracks=kind==='echo'?[[65,blue,[.55]],[129,orange,[.65]]]:[[96,blue,[.25,.43,.61,.79]]];
        for(const [y,color,peaks] of tracks){
          line([[40,y],[440,y]],gray);
          line([[53,y],[53,y-32]],color,4);
          for(const [i,peak] of peaks.entries()){
            const px=40+395*peak;
            line([[px-34,y],[px-34,y-25]],color,3);
            const points=Array.from({length:41},(_,j)=>[px-26+j*1.3,y-(28-i*5)*Math.exp(-((j/20-1)**2)*5)]);
            line(points,color,2);
          }
        }
        line([[x,22],[x,155]],gray,1);label(kind==='echo'?'SE（上） / GRE（下）':'エコートレイン',40,177);
      } else if(kind==='dixon'||kind==='spoil'){
        const phase=progress*Math.PI*2;
        for(let i=0;i<2;i++){
          const cx=140+i*200,cy=93,theta=i?phase*(kind==='spoil'?2.7:1):0;
          ctx.beginPath();ctx.strokeStyle=gray;ctx.arc(cx,cy,50,0,2*Math.PI);ctx.stroke();
          line([[cx,cy],[cx+48*Math.cos(theta),cy-48*Math.sin(theta)]],i?orange:blue,4);
          label(kind==='dixon'?(i?'脂肪':'水'):(i?'位相変化後':'基準位相'),cx-37,170);
        }
      } else if(kind==='kspace'||kind==='parallel'){
        for(let i=0;i<13;i++){
          const y=24+i*10, active=kind==='kspace'||i%2===0;
          line([[75,y],[410,y]],active?(i<=progress*13?blue:gray):'#dce5ef',active&&Math.abs(i-6)<2?4:2);
        }
        label(kind==='parallel'?'青：取得ライン　薄い灰：間引き':'中央：低周波数　外側：高周波数',75,177);
      } else {
        ctx.strokeStyle=gray;ctx.strokeRect(80,36,320,110);
        if(kind==='tof'){
          ctx.fillStyle='#dbe9f9';ctx.fillRect(180,36,162,110);
          for(let i=0;i<5;i++)dot(85+((progress*380+i*67)%360),80+i%2*24,10,i>2?'#90abc8':blue);
        } else if(kind==='chemical'){
          ctx.fillStyle=blue;ctx.fillRect(105,57,130,66);
          ctx.fillStyle=orange;ctx.fillRect(235-30*progress,57,130,66);
        } else if(kind==='susceptibility'){
          for(let i=0;i<7;i++)line(Array.from({length:31},(_,j)=>[89+j*10,51+i*13+(i-3)*progress*10*Math.exp(-((j-15)**2)/26)]),blue);
          dot(240,92,8+progress*23,'#17283c');
        } else if(kind==='alias'){
          const move=335+120*progress;
          dot(move,84,15,orange);if(move>400)dot(move-320,84,15,blue);
        } else {
          dot(218,92,24,blue);
          ctx.globalAlpha=progress*.65;dot(144,92,19,blue);dot(292,92,19,blue);ctx.globalAlpha=1;
        }
      }
    }
    let resumeOnOpen=false;
    function pause(remember=false){
      resumeOnOpen=remember&&(Boolean(frame)||resumeOnOpen);
      cancelAnimationFrame(frame);frame=0;previous=0;play.textContent='再生';
    }
    function start(){
      if(frame)return;
      resumeOnOpen=false;play.textContent='一時停止';frame=requestAnimationFrame(animate);
    }
    pause.resume=()=>{if(resumeOnOpen)start();};
    function animate(now){
      if(previous)progress=(progress+(now-previous)*Number(speed.value)/6500)%1;
      previous=now;range.value=Math.round(progress*100);draw();frame=requestAnimationFrame(animate);
    }
    play.onclick=()=>{if(frame)pause();else start();};
    range.oninput=()=>{progress=Number(range.value)/100;draw();};
    draw();
    return pause;
  }
  return {mount};
})();
