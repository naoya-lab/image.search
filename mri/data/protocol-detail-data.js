'use strict';

// Educational context for the exact public protocol and sequence slots below.
// These notes describe the role in the listed protocol, not an indication or recommendation.
const publicProtocolContext = {
  'deck-s1-breast':{
    purpose:'乳房の病変の位置・広がりと、造影前後の信号変化を確認する。',
    clinical:['病変内の液体成分や周囲組織のT2信号を対比する。','病変の拡散特性を確認し、造影所見の補助にする。','高い背景抑制を利用した拡散像をほかの撮像と対比する。','造影の立ち上がりと経時変化を比較する。','脂肪信号を抑え、造影される範囲や形態を確認する。'],
    direction:['矢状断で前後方向の広がりや胸壁との位置関係を確認する。']
  },
  'deck-s1-liver-eob':{
    purpose:'肝病変の形態、造影時相ごとの見え方、肝細胞相の信号を比較する。',
    clinical:['水・脂肪を分けた像で肝臓と病変の形態を対比する。','同位相・逆位相を比較し、脂肪成分の有無を検討する。','脂肪分率の情報を得て背景肝の評価に用いる。','造影前と複数の造影時相を比較し、病変の血流と肝細胞相の情報を確認する。','病変と背景肝の拡散特性を対比する。','水分の多い領域や病変のT2信号を確認する。','脂肪信号を抑え、病変と背景肝のT2信号を対比する。','弾性率マップで肝の硬さの分布を確認する。','MRエラストグラフィに用いる振動データを取得する。']
  },
  'deck-s1-heart':{
    purpose:'心臓の形態、壁運動、心筋の造影や組織性状を組み合わせて確認する。',
    clinical:['心腔と心筋の境界を確認する。','心周期を通じて心室の収縮と壁運動を確認する。','心筋の水分増加を示唆するT2信号変化を確認する。','心筋のT1を定量し、組織性状の評価に用いる。','造影剤の初回通過から心筋灌流の分布を確認する。','遅延造影の有無と心筋内の分布を確認する。'],
    direction:['','短軸で心室を輪切りに評価し、四腔断面で両心房・両心室と長軸方向の動きを確認する。','','','','短軸と長軸で遅延造影の位置と広がりを確認する。']
  },
  'deck-s2-spine-contrast':{
    purpose:'椎体・脊柱管周囲の病変の位置と、造影される範囲を確認する。',
    clinical:['造影や脂肪抑制を伴う像と対比するため、椎体骨髄と周囲のT1信号を確認する。','水画像と同位相画像を対比し、脂肪と病変の位置関係を確認する。','脂肪信号を抑え、造影される領域とその広がりを確認する。']
  },
  'deck-s4-mrcp':{
    purpose:'胆道・膵管の走行、拡張、途絶や充盈欠損の有無を、周囲臓器の像と対比する。',
    clinical:['胆道・膵管と周囲臓器の位置関係を確認する。','腹部の液体成分と周囲構造の概観を得る。','脂肪を抑えたT2像で液体と周囲組織を対比する。','周囲病変の拡散特性を補助的に確認する。','同位相・逆位相を比較し、周囲臓器の脂肪成分を確認する。','胆道・膵管と周囲組織を多断面で対比する。','胆道・膵管の走行を連続したデータで確認する。','複数の投影で胆道・膵管の重なりを確認する。','胆道・膵管を通る方向の断面で、周囲との位置関係を確認する。'],
    direction:['','','','','','冠状断で腹部の上下方向の走行を把握しやすくする。','冠状断方向の収集を用い、胆道・膵管の連続性を確認する。','','斜冠状断を管腔の走行に沿わせ、連続性を確認しやすくする。']
  }
};

function protocolDescriptionBlocks(value){
  if(typeof value!=='string')return {};
  const headings={
    '撮像原理・特徴':'combined','撮像原理と特徴':'combined','撮像原理・画像の特徴':'combined',
    '撮像原理':'principle','原理':'principle','画像の特徴':'image','画像特徴':'image',
    '臨床的な撮像目的':'clinical','臨床的撮像目的':'clinical','臨床的な検査目的':'clinical',
    '臨床的になぜこの撮像をするのか':'clinical','臨床目的':'clinical','撮像目的':'clinical',
    '撮像方向の理由':'direction','撮像方向':'direction','参考文献':'references','文献':'references',
    '図解':'figure','撮像時の注意点・補足':'notes','撮像時の注意点':'notes','注意点':'notes','施設メモ':'notes','補足':'notes','役割':'role','各シーケンスの役割':'role'
  };
  const names=Object.keys(headings).sort((a,b)=>b.length-a.length).join('|');
  const pattern=new RegExp('【\\s*('+names+')\\s*】|(?:^|\\n)[\\t 　・-]*[（(［[]?\\s*('+names+')\\s*(?:[）)］\\]]|[：:])','g');
  const text=value.replace(/\r\n?/g,'\n').replace(/撮像原理\s*[・／/]\s*(画像の)?特徴/g,(_,image)=>'撮像原理・'+(image||'')+'特徴');
  const parts=[...text.matchAll(pattern)];
  const result={unlabeled:text.slice(0,parts[0]?.index??text.length).trim()};
  parts.forEach((match,index)=>{
    const key=headings[match[1]||match[2]];
    const content=text.slice(match.index+match[0].length,parts[index+1]?.index??text.length).replace(/^[\s：:]+/,'').trim();
    if(content)result[key]=[result[key],content].filter(Boolean).join('\n');
  });
  return result;
}

function splitProtocolContrast(text){
  if(!text)return {};
  const result={principle:[],image:[]};
  const sentences=text.match(/[^。\n]+。?|。/g)||[];
  for(const sentence of sentences){
    const line=sentence.trim();
    const parts=line.match(/^(.+?)(?:を利用し|を利用して|に基づき)[、，](.+(?:高信号|低信号|明る|暗く|描出).*)$/);
    if(parts){result.principle.push(parts[1]+'を利用します。');result.image.push(parts[2]);}
    else if(/高信号|低信号|信号欠損|明るく|暗く|描出され/.test(line)&&!/(原理|利用し|基づ)/.test(line))result.image.push(line);
    else if(line)result.principle.push(line);
  }
  return Object.fromEntries(Object.entries(result).map(([key,lines])=>[key,lines.join('\n')]).filter(([,text])=>text));
}

// Reading objectives for the registered examinations. These are educational
// annotations of the local list, not endorsements of its acquisition settings.
const publicReadingTargets = {
  'deck-s1-breast':'乳房内の位置、造影される広がりと左右差',
  'deck-s1-liver-eob':'肝病変と背景肝の信号、造影時相間の変化',
  'deck-s1-heart':'心腔・心筋の形態、壁運動と造影の分布',
  'deck-s1-enterography':'腸管の拡張状態、壁肥厚と周囲組織',
  'deck-s2-spine-routine':'椎間板、椎体骨髄、脊柱管と神経の位置関係',
  'deck-s2-spine-contrast':'椎体・脊柱管周囲の病変と造影の範囲',
  'deck-s2-whole-spine-heme':'椎体ごとの骨髄信号と分布',
  'deck-s2-whole-spine-neuro':'髄内信号変化の高さと頭尾方向の範囲',
  'deck-s2-whole-spine-meta':'椎体骨髄および脊柱管内の病変分布',
  'deck-s2-spine-treatment':'治療対象と脊髄・周囲臓器の位置関係',
  'deck-s3-mediastinum':'縦隔病変の局在、心血管・気道との境界',
  'deck-s3-chest-other':'胸部病変の境界と胸壁・胸膜との位置関係',
  'deck-s4-mrcp':'胆道・膵管の連続性、拡張や途絶の分布',
  'deck-s4-pancreas':'膵実質の形態、病変と膵管・周囲血管との位置関係',
  'deck-s4-kidney':'腎・副腎病変の局在と組成、造影変化',
  'deck-s4-mru':'腎盂・尿管の連続性と拡張の部位',
  'deck-s4-abdomen':'腹部病変の局在と周囲臓器との関係',
  'deck-s5-pregnancy':'依頼部位の解剖と周囲組織との位置関係',
  'deck-s5-uterus-ovary':'子宮・付属器の局在、内部成分、周囲との関係',
  'deck-s5-prostate-bladder':'前立腺・膀胱の形態と病変の局在',
  'deck-s6-rotator-cuff':'腱板の連続性、付着部、筋の形態',
  'deck-s6-shoulder-labrum':'関節唇の形態と関節窩・骨頭の位置関係',
  'deck-s6-elbow':'靱帯、関節面および骨髄の信号',
  'deck-s6-hip':'大腿骨頭・関節面・周囲軟部組織の信号',
  'deck-s6-knee':'半月板、靱帯、軟骨と骨髄の所見',
  'deck-s6-acl':'再建靱帯の走行、骨孔と周囲組織',
  'deck-s6-ankle':'腱・靱帯の連続性、関節面と骨髄',
  'deck-s7-hand-mass':'腫瘤と腱・神経血管・骨との位置関係',
  'deck-s7-hand-bone':'骨髄および腱鞘・関節周囲の信号分布',
  'deck-s7-extremity-mass':'腫瘤の内部成分と筋膜区画、神経血管との境界',
  'deck-s7-extremity-bone':'骨髄と軟部組織への信号変化の広がり',
  'deck-s7-full-muscle':'筋群ごとの信号、脂肪置換、左右差',
  'deck-s7-body-dwi':'全身の高信号の分布と対応する解剖・ADC',
  'deck-s8-ms':'白質・皮質近傍や後頭蓋窩の病変分布と既往画像との差',
  'deck-s8-als':'運動系の構造と症状を説明しうる併存病変',
  'deck-s8-pd':'構造性病変や血管性変化など、症状の鑑別に関わる所見',
  'deck-s8-parkinsonism':'基底核・脳幹・小脳の形態と併存所見',
  'deck-s8-vap':'ラクナ・白質病変の分布と臨床所見の対応',
  'deck-s8-drug-parkinsonism':'薬歴・経過との対比に用いる構造性病変の有無',
  'deck-s8-ad':'内側側頭葉、頭頂葉の形態と血管性所見',
  'deck-s8-msa':'橋・小脳・被殻の形態と信号',
  'deck-s8-cbd':'前頭頭頂葉の形態・左右差と併存病変',
  'deck-s8-cbs':'症状側と前頭頭頂葉の左右差・構造性病変',
  'deck-s8-drpla':'小脳・脳幹・白質の形態と信号分布',
  'deck-s8-hd':'線条体の形態と側脳室との関係',
  'deck-s8-psp':'中脳と橋の形態、他の構造性病変',
  'deck-s8-et':'振戦の鑑別に関わる構造性所見の有無',
  'deck-s8-melas':'信号変化の分布、血管支配域との関係と時間的変化',
  'deck-s8-epilepsy':'発作の臨床情報と対照した皮質・海馬の形態と信号',
  'deck-s8-ccf':'海綿静脈洞、眼窩静脈、血流関連信号の左右差',
  'deck-s8-moyamoya':'頭蓋内動脈の狭窄と側副血行、実質所見',
  'deck-s8-stenosis':'狭窄が疑われる部位と元画像・周囲血管'
};
const protocolReadingSources = {
  'deck-s1-heart':{title:'SCMR Standardized CMR Protocols（2020）',url:'https://pubmed.ncbi.nlm.nih.gov/32089132/'},
  'deck-s4-mrcp':{title:'Magnetic resonance cholangiopancreatography: the ABC of MRCP',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3292642/'},

  'deck-s8-ms':{title:'2024 MAGNIMS–CMSC–NAIMS MRI診断合意（2025年公表）',url:'https://pubmed.ncbi.nlm.nih.gov/40975102/'},
  'deck-s8-epilepsy':{title:'ILAE Neuroimaging Task Force 構造MRI合意（2019）',url:'https://pubmed.ncbi.nlm.nih.gov/31135062/'},
  'deck-s6-rotator-cuff':{title:'ACR Appropriateness Criteria: Chronic Shoulder Pain（検査選択）',url:'https://acsearch.acr.org/docs/3101482/Narrative/'}
};
const manufacturerReadingSource={title:'GE HealthCare Body MRI for SIGNA（製品呼称の確認）',url:'https://www.gehealthcare.com/en-us/products/magnetic-resonance-imaging/applications/body-mri-for-signa'};
const protocolSpecificSignals = {
  'deck-s8-ms':{pattern:/FLAIR|T2W/i,text:'脱髄病変はT2/FLAIRで高信号を示し得ます。分布や形態、経時変化を併読し、高信号だけで診断しません。'},
  'deck-s8-epilepsy':{pattern:/FLAIR|T2W/i,text:'海馬硬化では海馬の萎縮とT2/FLAIR高信号を伴うことがあります。撮像面と左右差を確認します。'}
};
function publicReadingContext(id,label){
  const target=publicReadingTargets[id];
  if(!target)return null;
  const research=/\b(?:DTI|fMRI|QSM)\b/i.test(label);
  const technique=/DWI|ADC/i.test(label)?['DWI高信号と対応するADCを対比し、T2 shine-throughも確認する。','低ADCを伴うかは原因や時期に依存します。']:
    /TOF|MRA/i.test(label)?['投影像と元画像を対比し、血管の連続性を確認する。','流入・乱流・飽和による信号低下は実際の狭窄と区別が必要です。']:
    /STIR|T2|FLAIR/i.test(label)?['高信号の位置と分布をほかのコントラストや断面と対比する。','高信号は異なる組織や病態で生じます。抑制むらや体動を確認します。']:
    ['位置・範囲・左右差を別断面とほかのコントラストで対比する。','装置、条件、病変の成分で信号は変わります。単一系列から所見を確定しません。'];
  const specific=protocolSpecificSignals[id];
  const role=/DWI|ADC/i.test(label)?'拡散の情報をほかの撮像と対比する。':
    /TOF|MRA/i.test(label)?'血管の走行と連続性を確認する。':
    /FLAIR/i.test(label)?'液体抑制像で周囲との信号差を確認する。':
    /T2|STIR/i.test(label)?'水分に敏感なコントラストで信号の分布を確認する。':
    /T1W/i.test(label)?'解剖とT1コントラストをほかの撮像と対比する。':'';
  const manufacturer=/LAVA|VIBRANT|IDEAL IQ|CUBE/i.test(label)?manufacturerReadingSource:null;
  return {target,manufacturer,objective:role?'この検査の読影目標：'+target+'。系列の一般的な役割：'+role:'',
    reading:technique[0],caution:technique[1],signal:specific?.pattern.test(label)?specific.text:'',
    status:research?'定量・研究利用を含む手法。適用と解釈は施設手順・検証資料で確認。':'登録系列。疾患に対する適応と撮像条件は施設の承認済み手順を確認。'};
}
