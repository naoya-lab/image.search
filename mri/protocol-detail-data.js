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
