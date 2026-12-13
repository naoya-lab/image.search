'use strict';

const mriQuizBank=[
  ['nex','収集と画質','NEXを1から4にするとSNRと逐次SEの収集時間は？','SNRは2倍、収集時間は4倍','どちらも2倍','独立ノイズならSNRは√NEX、逐次取得時間はNEXに比例します。',null,'SE'],
  ['wrap','収集と画質','位相FOVを狭めたとき、視野外の信号は？','折返しが起こり得る','高周波数として消える','位相周期だけ離れた信号が視野内に重なります。',6,'Aliasing'],
  ['pf','収集と画質','Partial Fourierでゼロ充填しても得られないものは？','欠測した複素データの実測値','表示ピクセル','ゼロ充填は欠測データを推定せず、取得情報を増やしません。',6,'k空間'],
  ['roi','収集と画質','ROIが境界をまたぐとSDは何を含み得る？','組織の信号差','純粋な雑音だけ','信号分布の違いもSDに含まれます。均質領域と比較してください。',7,'SNR'],
  ['dwi','コントラスト','同じTEでb値を上げると信号がより減るのは？','ADCが高い組織','ADCが低い組織','単指数近似ではS/S₀=exp(−b·ADC)です。',5,'DWI'],
  ['shine','コントラスト','DWI高信号でADCも高いとき、確認する要因は？','T2 shine-through','ADCが必ず低いこと','T2で元の信号が高いとDWIでも明るくなり得ます。',5,'ADC'],
  ['ir','コントラスト','TIを変えると、主に何が変わる？','選択した組織の残留縦磁化','ADCの単位','反転から励起までの回復で、T1に応じてヌル点が変わります。',1,'T1'],
  ['dixon','コントラスト','理想2点Dixonが利用するものは？','水と脂肪のエコー位相差','拡散の差だけ','同位相と逆位相の複素信号の和と差を使います。',0,'Dixon'],
  ['tof','系列とアーチファクト','TOFで流入直後の血液の信号が高い理由は？','反復励起による飽和がまだ少ない','T2が無限に長い','新鮮流入と繰り返し励起された背景の縦磁化が異なります。',2,'TOF-SPGR'],
  ['fse','系列とアーチファクト','エコートレイン中のT2減衰がk空間で不均一だと？','ぼけやコントラスト変化が生じ得る','位相方向の画素幅が自動的に半分になる','充填順とエコー時刻の組み合わせで点像応答が変わります。',3,'FSE'],
  ['epi','系列とアーチファクト','EPIで実効エコー間隔が長くなり同じ周波数ずれがあると？','位相方向の歪みが増えやすい','化学シフトが必ず消える','位相方向帯域が狭くなると周波数ずれの変位が増えます。',4,'Susceptibility Artifact'],
  ['g','系列とアーチファクト','並列撮像で加速率が同じでもSNRが異なる要因は？','g-factor','ラベルの表記だけ','コイル感度と展開条件に依存し、単純モデルではSNR比が1/(g√R)です。',null,'パラレルイメージング']
];
function mountMriQuiz(root,n){
  const key='imagingAssistMRI.learningProgress.v1';
  let progress;
  try{progress=JSON.parse(localStorage.getItem(key)||'null');}catch{}
  if(!progress||!progress.correct||!progress.incorrect)progress={correct:{},incorrect:{}};
  const controls=n(root,'div');controls.className='console-options';
  const label=n(controls,'label','分野 ');
  const group=n(label,'select');
  for(const value of ['すべて',...new Set(mriQuizBank.map(question=>question[1]))])group.add(new Option(value,value));
  const missedLabel=n(controls,'label',' 誤答履歴から出題');
  const missed=n(missedLabel,'input');missed.type='checkbox';
  const shuffle=n(controls,'button','問題と選択肢を並べ替える');shuffle.type='button';
  const status=n(root,'p');status.setAttribute('role','status');
  const list=n(root,'div');
  function permute(items){
    const copy=items.slice();
    for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
    return copy;
  }
  function showProgress(){
    status.textContent='正解済み '+mriQuizBank.filter(q=>progress.correct[q[0]]).length+' / '+mriQuizBank.length+'問 · 誤答履歴 '+mriQuizBank.filter(q=>progress.incorrect[q[0]]).length+'問';
  }
  function render(shuffled=false){
    showProgress();list.replaceChildren();
    const chosen=mriQuizBank.filter(q=>(group.value==='すべて'||q[1]===group.value)&&(!missed.checked||progress.incorrect[q[0]]));
    if(!chosen.length)n(list,'p','この条件の問題はありません。');
    for(const [id,,question,correct,wrong,reason,topic,term] of shuffled?permute(chosen):chosen){
      const block=n(list,'section');n(block,'h3',question);
      const feedback=n(block,'p');feedback.setAttribute('role','status');
      const options=n(block,'div');options.className='console-options';
      for(const answer of shuffled?permute([correct,wrong]):[wrong,correct]){
        const button=n(options,'button',answer);button.type='button';
        button.onclick=()=>{
          const result=answer===correct?'correct':'incorrect';
          progress[result][id]=(progress[result][id]||0)+1;
          try{localStorage.setItem(key,JSON.stringify(progress));}catch{}
          feedback.textContent=(answer===correct?'正解。':'誤答。正解は「'+correct+'」。')+reason;
          showProgress();
        };
      }
      if(topic!==null)n(block,'a','関連するシミュレーション').href='#lab/topic-'+topic;
      const resolved=mriTerms.resolve(term);
      if(resolved)n(block,'a',' 関連用語').href='./learning.html#term/'+encodeURIComponent(resolved);
      const sources=mriTerms.entries[resolved]?.sources||[mriTerms.basics];
      const references=n(block,'ul');
      for(const source of sources){
        if(!source?.url)continue;
        const link=n(n(references,'li'),'a',source.title);link.href=source.url;link.rel='noopener noreferrer';link.target='_blank';
      }
    }
  }
  group.onchange=missed.onchange=()=>render();shuffle.onclick=()=>render(true);render();
}
