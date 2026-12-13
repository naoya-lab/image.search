'use strict';

const mriSequenceName=(()=>{
  const normalize=value=>String(value??'').normalize('NFKC').trim();
  const boundaries=(text,pattern)=>new RegExp('(?:^|[^a-z0-9])(?:'+pattern+')(?=$|[^a-z0-9])','i').test(text);
  function parse(original){
    const text=normalize(original)
      .replace(/\b(Ax|Sag|Cor|obCor)(?=(?:T[12]|PD|DWI|FLAIR|STIR))/gi,'$1 ')
      .replace(/(T[12]W?|PDW?|DWI|FLAIR|STIR)(Ax|Sag|Cor)\b/gi,'$1 $2');
    const token=pattern=>boundaries(text,pattern);
    const entries={
      method:[['MRCP','MRCP'],['DWI','DWI|DWIBS'],['EPI','EPI'],['FSE / TSE','SSFSE|FSE|TSE|TURBO SPIN ECHO'],['SPGR','SPGR|SPoiled GRE'],['GRE','GRE|FFE|FLASH'],['SE','SE|SPIN ECHO'],['Dixon','DIXON'],['TOF','TOF'],['bSSFP','BSSFP']],
      contrast:[['T1強調','T1W?|T1強調'],['T2強調','T2W?|T2強調'],['T2*強調','T2\\*|T2STAR'],['PD強調','PDW?|PD強調'],['拡散強調','DWI|DWIBS|拡散強調'],['FLAIR','FLAIR'],['STIR','STIR']],
      plane:[['横断','AX|AXIAL'],['矢状断','SAG|SAGITTAL'],['冠状断','COR|CORONAL'],['斜冠状断','OBCOR'],['心臓短軸','SHORT AXIS|SAX'],['心臓長軸','LONG AXIS|LAX'],['四腔断面','4CHAMBER|4CH']],
      fatSuppression:[['STIR','STIR'],['水脂肪分離','DIXON|IDEAL'],['脂肪抑制（方式未確認）','FS|FATSAT|FAT SAT|脂肪抑制'],['SPAIR','SPAIR'],['SPIR','SPIR']],
      phase:[['造影前','PRE|PRECONTRAST|造影前'],['動脈相','ARTERIAL|動脈相'],['門脈相','PORTAL|門脈相'],['遅延相','DELAYED|遅延相'],['肝細胞相','HBP|肝細胞相'],['多時相','DYNAMIC|ダイナミック']],
      breathing:[['息止め','BH|BREATH HOLD|息止め'],['自由呼吸','FB|FREE BREATHING|自由呼吸'],['呼吸同期','RESP TRIG|呼吸同期']],
      acceleration:[['ARC','ARC'],['ASSET','ASSET'],['SENSE','SENSE'],['GRAPPA','GRAPPA'],['Compressed sensing','COMPRESSED SENSING|HYPERSENSE']],
      reconstruction:[['AIR Recon DL','AIR RECON DL'],['Deep Resolve','DEEP RESOLVE'],['MIP','MIP'],['MPR','MPR'],['ADC','ADC']]
    };
    const fields=Object.fromEntries(Object.entries(entries).map(([key,list])=>[key,list.filter(([,pattern])=>token(pattern)).map(([label])=>label)]));
    if(fields.contrast.includes('T2*強調')&&!/T2W/i.test(text))fields.contrast=fields.contrast.filter(v=>v!=='T2強調');
    fields.contrastInjection=[...new Set([
      ...(token('NONCONTRAST|NON CONTRAST|単純|造影前|PRE')?['単純・造影前の記載']:[]),
      ...(token('CE|POST|POSTCONTRAST|造影後|造影')?['造影の記載']:[])
    ])];
    fields.strength=[...text.matchAll(/(?:recon\s*dl|deep\s*resolve|強度)\s*[:=]?\s*(low|medium|high|低|中|高)\b/gi)].map(m=>m[1]);
    fields.b=[...text.matchAll(/\bb\s*[:=]?\s*(\d{1,5})(?!\d)/gi)].map(m=>Number(m[1]));
    fields.thickness=[...text.matchAll(/(?:thk|slice(?:\s*thickness)?|厚さ|スライス厚)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*mm/gi)].map(m=>Number(m[1]));
    const fragments=normalize(original).split(/[、,;\n]|\s+\/\s+/).map(s=>s.trim()).filter(Boolean);
    const candidates=fragments.filter(fragment=>/T[12]W?|DWI|FLAIR|STIR|MRCP|LAVA|CUBE|ADC|TOF|FSE|SPGR|SWI|CINE/i.test(fragment));
    const vendor=[...new Set(text.match(/\b(?:LAVA(?:-Flex)?|VIBRANT(?:-Flex)?|IDEAL(?: IQ)?|Cube|BRAVO|FIESTA|VIBE|SPACE|PROPELLER|SITR)\b/gi)||[])];
    return {original,fields,vendor,candidates:candidates.length>1?candidates:[]};
  }
  const labels={method:'撮像方式',contrast:'コントラスト',plane:'撮像断面',fatSuppression:'脂肪抑制',contrastInjection:'造影',phase:'造影時相',breathing:'呼吸条件',acceleration:'加速',reconstruction:'再構成',strength:'再構成強度',b:'b値（s/mm²）',thickness:'スライス厚（mm）'};
  return {parse,labels};
})();
