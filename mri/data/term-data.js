'use strict';

const mriTerms = (() => {
  const basics = {title:"Clinician’s guide to the basic principles of MRI", publisher:'Postgraduate Medical Journal', year:2023,
    url:'https://pubmed.ncbi.nlm.nih.gov/37130816/', abstract:'信号の発生と画像コントラストの基礎を臨床向けに解説。'};
  const diffusion = {title:'ESR Essentials: diffusion-weighted MRI', publisher:'ESMRMB / European Radiology',
    url:'https://doi.org/10.1007/s00330-025-12033-x', abstract:'拡散強調MRIの撮像と解釈に関する実践的推奨。'};
  const dixon = {title:'Simple proton spectroscopic imaging', publisher:'W. T. Dixon', year:1984,
    url:'https://pubmed.ncbi.nlm.nih.gov/6089263/', abstract:'水と脂肪の位相差を用いた画像分離の原著。'};
  const source = (title,url,abstract) => ({title,url,abstract});
  const terms = {...mriTermCatalog};
  function add(name, full, ja, summary, use, principle, image, pros, cons, caution, related, figure, equation, sources=[basics]){
    const original = terms[name] || {};
    terms[name] = {...original,name,full,ja,summary,use,principle,image,pros,cons,caution,related,figure,equation,sources};
  }
  const equation = (formula,variables,conditions,example,image,limit) => ({formula,variables,conditions,example,image,limit});
  add('T1','Longitudinal relaxation time','縦緩和時間','縦磁化の回復の速さを表す時定数。',
    '組織間の回復差をT1強調や定量に用いる。','励起後、スピン系が周囲とエネルギーを交換し平衡へ近づく。',
    '短いTRでは短いT1の組織がより回復している。','組織差や造影後の変化を描出できる。',
    '単一の強調画像からT1値は直接求められない。','磁場強度や組織状態で変化する。',['T2','TR','IR'],'relax',
    equation('Mz(t) = M₀ · (1 − e^(−t/T₁))','Mz：縦磁化、M₀：平衡磁化（同じ単位）。t、T₁：ms。','直前の理想90°パルスでMz=0。単一成分。','t=T₁=800 msでMz≈0.632 M₀。','次の励起で利用できる縦磁化の量を表す。','不完全な励起、複数成分、流入。'));
  add('T2','Transverse relaxation time','横緩和時間','横磁化の位相が散らばって減衰する時定数。',
    '組織間の横緩和の違いを描出する。','スピン間相互作用により同位相成分が減る。',
    '長いTEではT2が長い組織の信号が相対的に残る。','水分の多い組織が見分けやすい。','長いTEでは信号が低下する。','GREで測るT2*には静的な磁場不均一も含まれる。',['T1','TE','GRE'],'relax',
    equation('Mxy(t) = Mxy(0) · e^(−t/T₂)','Mxy：横磁化。t、T₂：ms。','単一成分の真の横緩和。','t=T₂=80 msなら初期値の約37%。','長いTEほどT2差が反映される。','T2*、拡散、刺激エコー。'));
  add('SE','Spin Echo','スピンエコー','180°再収束パルスでエコーを作る。','T1・T2・プロトン密度の強調。',
    '静的な周波数差による位相ずれを180°パルスで再収束させる。','GREに比べ静的な磁場不均一による信号低下が抑えられる。',
    'T2を反映したコントラスト。','1回の励起で1ラインを得る方式では時間がかかる。','RF強度とSARは装置表示で確認。',['GRE','FSE','TR','TE'],'echo',
    equation('S ∝ ρ · (1 − e^(−TR/T₁)) · e^(−TE/T₂)','ρ：相対プロトン密度。TR、TE、T₁、T₂：ms。','理想90°/180°、単一成分、単純な飽和回復近似。','ρ=1、TR=T₁、TE=T₂ならS≈0.233。','TRとTEで組織の相対信号が変わる。','流れ、刺激エコー、実際のRF波形。'));
  add('GRE','Gradient Echo','勾配エコー','傾斜磁場で位相を戻してエコーを作る。','高速撮像やT2*、3D撮像。',
    '読み出し傾斜磁場を反転して位相を戻す。','静的磁場不均一によるT2*成分が残る。','短いTRを使いやすい。','金属や空気境界で信号欠損が出やすい。',
    'spoiled GREとbalanced SSFPでは定常状態が異なる。',['SE','SPGR','Susceptibility Artifact'],'echo');
  add('FSE','Fast Spin Echo','高速スピンエコー','1回の励起から複数のエコーを取得する。','T2強調などの時間短縮。',
    'エコー列で異なる位相エンコードを埋める。','中心k空間に割り当てたエコー時刻が主要なコントラストに影響する。',
    '同じライン数を少ないTRで取得。','エコー列内の減衰によりぼけることがある。','再収束角や充填順で信号が変わる。',['SE','ETL','k空間'],'fse');
  add('IR','Inversion Recovery','反転回復','磁化を反転させ、所定時間後に読み出す。','脂肪や髄液など特定組織の信号を抑える。',
    'Mzを負側へ反転し、T1に応じてゼロを横切る時刻を利用する。','ゼロ付近の組織は暗くなる。',
    '特定組織を選択的に抑制できる。','回復待ちが必要で、B1や心拍変動の影響を受ける。','有限TRや不完全反転ではnull点が移動する。',
    ['T1','TI','FLAIR','STIR'],'ir',
    equation('Mz(TI)/M₀ ≈ 1 − 2e^(−TI/T₁)','TI：反転から励起までの時間、T₁：縦緩和時間（ms）。','十分長いTR、完全反転、単一成分。','T₁=300 msならTI≈208 msでゼロ。','絶対値再構成ではゼロの前後が正の信号として表示される。','有限TR、反転効率、複雑な読み出し。'));
  add('DWI','Diffusion-weighted imaging','拡散強調画像','拡散運動に応じた信号の減衰を画像化する。','梗塞や腫瘍などで拡散の変化を評価する。',
    '拡散傾斜磁場で位相を付け、移動したスピンが完全には戻らない差を利用する。','ADCの大きな組織ほど高b値で信号が減る。',
    '水分子運動の差を反映。','高b値でSNRが低下。EPIでは歪みが出る。','T2 shine-throughもあるためADCを併読。',['ADC','b値','EPI'],'dwi',
    equation('S(b) = S₀ · e^(−b·ADC)','S₀：b=0の信号。b：s/mm²。ADC：mm²/s。','単指数近似、同一TE、ノイズ床無視。','b=1000、ADC=0.0008ならS≈0.449 S₀。','高b値でADCの差が相対信号の差となる。','灌流、非ガウス拡散、ノイズ床。'),[diffusion]);
  add('ADC','Apparent diffusion coefficient','見かけの拡散係数','b値を変えたときの信号減衰から求める指標。','DWI高信号の解釈や定量。',
    '対数信号のb値に対する傾きの符号を反転して推定する。','一般的なADCマップでは低ADCを暗く表示する。','DWIと併用してT2の影響を評価できる。',
    '撮像条件や使うb値で変化する。','ノイズ床、歪み、位置ずれ、低b値の灌流成分に注意。',['DWI','b値'],'dwi',
    equation('ADC = ln(S₁/S₂)/(b₂−b₁)','S₁、S₂：信号。b₁、b₂：s/mm²。ADC：mm²/s。','同一TE・位置、正の信号、単指数近似。','S₁=100、S₂=45、差1000なら≈0.00080 mm²/s。','信号減衰が大きいほどADCが大きい。','ノイズ床、多成分拡散。'),[diffusion]);
  add('SPGR','Spoiled gradient-recalled echo','スポイルド勾配エコー','残留横磁化を抑えるGRE。','高速3D T1強調や動態撮像。',
    'RF位相や傾斜磁場で横磁化のコヒーレンスを崩す。','TRとフリップ角の組み合わせがT1コントラストに影響。',
    '短TRで撮像できる。','理想スポイリングから外れると信号式とずれる。','製品実装、磁化準備、RF設定を区別する。',['GRE','RF Spoiling','TOF-SPGR','Flip Angle'],'spoil',
    equation('S ∝ ρ · sin α · (1−E₁)/(1−E₁ cos α) · e^(−TE/T₂*)','E₁=e^(−TR/T₁)。α：角度（計算はrad）。各時間：ms。','定常状態、完全な横磁化スポイリング、単一成分。','TR=15、T₁=900、α=15°、TE=0ならS/ρ≈0.085。','短TRでは角度で飽和差が変わる。','流入、不完全スポイリング、磁化準備。'),
    [{title:'Rapid Gradient-Echo Imaging',publisher:'Brian A. Hargreaves',year:2012,url:'https://pubmed.ncbi.nlm.nih.gov/23097185/',abstract:'GREの定常状態と、RF・勾配によるスポイリングの違いを解説。'}]);
  add('TOF-SPGR','Time-of-flight spoiled gradient echo','流入効果を使うスポイルドGRE','新しく流入する血液の信号が強く見える。',
    '非造影MRA。','繰り返し励起で背景が飽和する一方、スラブに入った直後の血液は磁化を保つ。','流入方向の血液が明るく見える。',
    '造影剤なしで血管を描出できる。','遅い流れや面内流で信号が失われやすい。','流向、スラブ厚、飽和バンドの位置に注意。',['TOF','SPGR','GRE'],'tof');
  add('Dixon','Dixon water–fat separation','Dixon水脂肪分離','エコー間の水と脂肪の位相差から成分を分ける。','脂肪抑制、水・脂肪画像の生成。',
    'エコーごとの複素信号を組み合わせ、B0差も推定して水脂肪を分離する。','水のみ・脂肪のみ・同位相・逆位相の画像を得られる。',
    'スペクトル選択的脂肪抑制が不均一な部位でも選択肢になる。','位相推定失敗で水脂肪の入れ替わりが起こる。',
    'エコー数や脂肪ピークモデルは製品・系列に依存。',['Chemical Shift','IDEAL','IDEAL IQ'],'dixon',
    equation('S同位相 = W + F、S逆位相 = W − F','W、F：水と脂肪の複素信号。','同一振幅、単一脂肪ピーク、B0補正済みの理想例。','W=80、F=20なら同位相100、逆位相60。','和と差を使って成分を分離する。','B0ずれ、多ピーク脂肪、T2*減衰。'),[dixon]);
  const concepts = [
    ['Parallel Imaging','パラレルイメージング','コイル感度差を使い少ない位相ラインから再構成。','撮像短縮やEPI歪みの低減。','省いたサンプルで重なる位置を複数コイルの感度から分離する。','加速でノイズが増え、条件次第で残留折り返し。','エコー列短縮が可能。','SNR低下は1/(g√R)が目安。','gは位置、コイル、加速方向に依存。',['k空間','Acceleration Factor','Aliasing'],'parallel'],
    ['k-space','k空間','空間周波数成分を集める領域。','フーリエ変換で画像にする。','傾斜磁場の時間積分でサンプリング位置が変化する。','中心は低周波、外側は細部を担う高周波。','位相・分解能・加速を同じ枠組みで理解できる。','欠損や動きにより像が変化する。','中心と外側の分担は模式的な説明。',['FOV','Matrix','Parallel Imaging'],'kspace'],
    ['Radiofrequency spoiling','RF Spoiling','RF位相を系統的に変えて残留横磁化を抑える。','spoiled GREのコントラストを得る。','励起ごとにRFと受信位相を変え、コヒーレンス経路の寄与を減らす。','残留横磁化による予期しない信号を抑える。','T1強調モデルに近づく。','完全な抑制は仮定。','位相増分、勾配、T2や拡散で効果が変わる。',['SPGR','GRE'],'spoil'],
    ['Chemical shift','Chemical Shift','化学環境による共鳴周波数の差。','水脂肪分離などに利用。','脂肪と水で電子遮蔽が異なる。','周波数方向の位置ずれや逆位相の境界信号低下。','水脂肪の成分差を利用できる。','境界に偽の帯が出る。','周波数方向のずれはHz/pixelと磁場強度に依存。',['Dixon','Bandwidth'],'chemical'],
    ['Susceptibility artifact','Susceptibility Artifact','磁化率差による歪み・信号欠損。','アーチファクトの識別。','空気や金属で局所B0が乱れ、位相分散と位置誤認が生じる。','GREやEPIで顕著になることがある。','磁化率差自体はSWIなどに利用可能。','解剖境界が不明瞭になる。','TEや帯域、シーケンスによって大きさが異なる。',['GRE','SWI','Bandwidth'],'susceptibility'],
    ['Aliasing','Aliasing','視野外の信号が撮像範囲に折り返す。','折り返しの原因を特定する。','位相サンプリング間隔が広いと、FOVだけ離れた位置を区別できない。','反対側の解剖が重なる。','パラレル撮像では既知の折り返しを再構成に利用する。','構造が重なり読影を妨げる。','位相方向、オーバーサンプリング、コイルを確認。',['FOV','k空間','Parallel Imaging'],'alias'],
    ['Motion artifact','Motion Artifact','撮像中の位置変化による像の乱れ。','体動、呼吸、拍動の影響を識別。','時刻の異なるk空間ラインの位相や位置が不整合になる。','周期運動では位相方向ゴースト、非周期運動ではぼけなど。','同期や体動補正の選択に役立つ。','診断部位に偽像が重なる。','動きの種類とデータ取得タイミングに依存。',['k空間','PROPELLER'],'motion']
  ];
  for(const [full,name,...fields] of concepts) add(name,full,name,...fields);
  const makers = {
    'VIBE':['Siemens Healthineers','3D T1強調spoiled GRE','https://academy.siemens-healthineers.com/_/en-us/vibe/'],
    'SPACE':['Siemens Healthineers','3D可変再収束角TSE','https://www.siemens-healthineers.com/it/magnetic-resonance-imaging/options-and-upgrades/clinical-applications/syngo-space'],
    'THRIVE':['Philips','3D T1強調GRE','https://www.documents.philips.com/doclib/enc/fetch/2000/4504/577242/577251/587787/MammoTrak_SENSE_Breast_coil_16_elements.pdf#page=3'],
    'VISTA':['Philips','3D TSE','https://www.documents.philips.com/doclib/enc/fetch/2000/4504/577242/577251/587787/MammoTrak_SENSE_Breast_coil_16_elements.pdf#page=3'],
    'FASE':['Canon Medical Systems','高速スピンエコー系','https://us.medical.canon/download/mr-cardiology-diagnosis#page=2'],
    'RADAR':['Fujifilm','ラジアル収集を用いた体動対策','https://healthcaresolutions-us.fujifilm.com/products/diagnostic-imaging/mri/echelon-synergy/']
  };
  for(const [name,[maker,principle,url]] of Object.entries(makers)){
    terms[name]={name,full:name,ja:name,category:'メーカー呼称',summary:maker+'の呼称。関連する一般原理は'+principle+'。',
      principle, caution:'公開製品情報と装置の型式・ソフトウェア版の資料を照合してください。別製品との互換性は条件依存。',
      related:[/TSE|スピン/.test(principle)?'FSE':/ブレード/.test(principle)?'k空間':'SPGR'],
      sources:[source(maker+' MRI公式技術資料',url,'メーカーの技術解説または製品での適用例。')]};
  }
  for(const [key,entry] of Object.entries(terms)) {
    if(entry.category==='メーカー呼称'){
      entry.caution ||= '励起、脂肪抑制、再構成、装置世代により製品固有の実装は異なります。';
      entry.related ||= [/CUBE|Cube|PROPELLER/.test(key)?'FSE':/IDEAL/.test(key)?'Dixon':'GRE'];
    }
  }
  terms.FSE.sources=[{title:'RARE imaging: a fast imaging method for clinical MR',
    publisher:'J. Hennig, A. Nauerth, H. Friedburg',year:1986,url:'https://pubmed.ncbi.nlm.nih.gov/3821461/',
    abstract:'エコートレインで複数の位相ラインを収集する高速撮像法の原著。'}];
  terms['RF Spoiling'].sources=terms.SPGR.sources;
  terms['パラレルイメージング'].sources = [{
    title:'SENSE: Sensitivity encoding for fast MRI', publisher:'K. P. Pruessmann et al.', year:1999,
    url:'https://pubmed.ncbi.nlm.nih.gov/10542355/', abstract:'複数受信コイルの空間感度を用いてサンプル不足の画像を展開する原著。'
  }];
  terms['パラレルイメージング'].equation = equation('SNR加速/SNR基準 ≈ 1/(g·√R)',
    'g：コイルと位置に依存する形状係数。R：加速率。いずれも無次元。',
    'SENSE型の加速、同一コイルと撮像条件、基準は非加速。','g=1.2、R=2なら約0.59。',
    '加速画像でのSNR低下を示す。','校正処理、残留折り返し、非線形再構成。');
  terms.PROPELLER={name:'PROPELLER',full:'Periodically Rotated Overlapping Parallel Lines with Enhanced Reconstruction',
    ja:'回転ブレード収集',category:'メーカー呼称',summary:'GE HealthCareの体動対策を意図した収集・再構成技術。',
    principle:'複数の平行ラインからなるブレードを回転させて重複取得し、中心部の情報から動きの補正に利用する。',
    caution:'適用系列と再構成の組み合わせは装置とソフトウェア版によって異なる。',
    related:['FSE','k空間','Motion Artifact'],sources:[source('GE HealthCare PROPELLER',
      'https://www.gehealthcare.com/en/products/magnetic-resonance-imaging/applications/propeller','対応系列とGEの再構成技術を紹介する公式資料。')]};
  const shortTerms = [
    ['FLAIR','Fluid-attenuated inversion recovery','液体抑制反転回復法','髄液の回復がゼロに近いTIで読み出す。',['IR','TI','T2']],
    ['STIR','Short tau inversion recovery','短TI反転回復法','短いT1を持つ脂肪の信号を反転回復で抑える。造影後は短T1成分も抑制され得る。',['IR','TI','T1']],
    ['TOF','Time of flight','流入効果','新しく流入した血液の横磁化が反復励起された組織より大きいことを利用する。',['TOF-SPGR','SPGR']],
    ['EPI','Echo planar imaging','エコープラナー撮像','1回または少数の励起から連続した勾配反転で多数の位相ラインを得る。',['DWI','k空間','Susceptibility Artifact']],
    ['T2*','Effective transverse relaxation time','実効横緩和時間','真のT2と静的磁場不均一の両方による横磁化の減衰を表す。',['T2','GRE','Susceptibility Artifact']],
    ['TI','Inversion time','反転時間','反転パルスから信号取得のための励起までの時間。',['IR','FLAIR','STIR']],
    ['TR','Repetition time','繰り返し時間','繰り返す励起の間隔。縦磁化の回復量を左右する。',['T1','SE','SPGR']],
    ['TE','Echo time','エコー時間','励起からエコー中心までの時間。T2またはT2*減衰の影響を左右する。',['T2','SE','GRE']]
  ];
  for(const [name,full,ja,summary,related] of shortTerms){
    terms[name]={...terms[name],name,full,ja,summary,related,sources:[basics]};
  }
  const makerAliases = {'LAVA':'LAVA / LAVA Flex','LAVA Flex':'LAVA / LAVA Flex','IDEAL':'IDEAL / IDEAL IQ',
    'IDEAL IQ':'IDEAL / IDEAL IQ','VIBRANT':'VIBRANT / VIBRANT Flex','VIBRANT Flex':'VIBRANT / VIBRANT Flex'};
  terms.BRAVO={name:'BRAVO',full:'Brain Volume Imaging',ja:'脳容積撮像',category:'メーカー呼称',
    summary:'GE HealthCareの3D T1強調脳容積撮像名。一般原理は磁化準備を用いるspoiled GRE。',
    principle:'準備パルスと3D GRE読み出しを組み合わせる。', caution:'磁化準備と読み出し条件は装置の版・プロトコルに依存。',
    related:['IR','SPGR'],sources:[source('GE HealthCare MRI applications',
    'https://www.gehealthcare.com/en-in/products/magnetic-resonance-imaging/mr-applications','BRAVOのT1強調とその他のGEアプリケーションを紹介。')]};
  const categories={
    '基礎物理':['T1','T2','T2*','k空間'],
    'パルスシーケンス':['SE','FSE','GRE','SPGR','SSFP','balanced SSFP','IR','FLAIR','EPI','RF Spoiling','spoiling','QSM','MR elastography'],
    '血管撮像':['TOF','TOF-SPGR'],
    '拡散・灌流':['DWI','ADC','ASL','T2 shine-through'],
    '脂肪抑制':['Dixon','STIR','PDFF'],
    'アーチファクト':['Chemical Shift','Susceptibility Artifact','Aliasing','Motion Artifact'],
    '装置設定':['TR','TE','TI','パラレルイメージング'],
    'MRI安全管理':['SAR','MR Conditional']
  };
  const safety={title:'MRI Safety',publisher:'FDA',url:'https://www.fda.gov/radiation-emitting-products/mri-magnetic-resonance-imaging/mri-safety'};
  terms.SAR={name:'SAR',full:'Specific Absorption Rate',ja:'比吸収率',
    summary:'RFエネルギーが単位質量あたりに吸収される割合。単位はW/kgです。',
    caution:'患者・コイル・シーケンス・装置条件に依存します。施設手順と使用機器の条件を確認してください。',sources:[safety]};
  terms['MR Conditional']={name:'MR Conditional',ja:'条件付きMR適合',
    summary:'定められた使用条件を全て満たす場合にMR環境で安全に使用できると示された機器の区分。',
    caution:'製品・型式を特定し、磁場強度、RF、勾配、撮像時間などの全条件を製品資料と施設手順で確認してください。',sources:[safety]};
  for(const [category,keys] of Object.entries(categories)){
    for(const key of keys)terms[key].category=category;
  }
  for(const entry of Object.values(terms)){
    if(entry.category==='メーカー呼称')entry.category='メーカー固有名称';
  }
  const aliases={...makerAliases,'Parallel Imaging':'パラレルイメージング','k space':'k空間','k-space':'k空間',
    '拡散強調':'DWI','拡散強調画像':'DWI','Spoiled gradient echo':'SPGR','反転回復':'IR','TSE':'FSE','spin echo':'SE'};
  const canonical=key=>aliases[key]||key;
  const normalize=value=>String(value).normalize('NFKC').toLocaleLowerCase('ja').replace(/[‐‑–−]/g,'-');
  const resolve=name=>{
    const query=normalize(name).trim();
    const key=[...Object.keys(aliases),...Object.keys(terms)].find(key=>normalize(key)===query);
    return key&&canonical(key);
  };
  const listed=Object.entries(terms).filter(([key])=>canonical(key)===key&&key!=='ti');
  return {entries:terms,resolve,normalize,basics,categories:[...Object.keys(categories),'メーカー固有名称'],search(query,category){
    const words=normalize(query).trim().split(/\s+/);
    return listed.filter(([key,entry])=>{
      const haystack=normalize([key,entry.full,entry.ja,entry.summary,entry.category,...Object.keys(aliases).filter(alias=>aliases[alias]===key)].join(' '));
      return (!category||entry.category===category)&&words.every(word=>haystack.includes(word));
    });
  }};
})();
