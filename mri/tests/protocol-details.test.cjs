'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const dir=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(dir,name+'.js'),'utf8');
const workflow=read('workflow');
const fragment=workflow.slice(workflow.indexOf('function sequenceName'),workflow.indexOf('function filterFacilityProtocols'));
const ctx=vm.createContext({assert,URL,document:{addEventListener(){}},
  norm:value=>String(value??'').normalize('NFKC').toLowerCase(),safe:value=>String(value??''),normalizeReference:()=>null,referenceMarkup:()=>''});
vm.runInContext(['protocol-data','protocol-explanations','protocol-detail-data','term-catalog','term-data'].map(read).join('\n')+'\n'+fragment,ctx);
const run=body=>vm.runInContext('{'+body+'}',ctx);
test('all 52 public protocols and 170 sequence names match without generic sequence-only lookup',()=>run(`
 assert.equal(DEFAULT_PROTOCOLS.length,52);
 assert.equal(DEFAULT_PROTOCOLS.reduce((sum,p)=>sum+p.sequences.length,0),170);
 for(const p of DEFAULT_PROTOCOLS){
   const published=publicProtocol(p);
   assert.equal(published[0],p.id);
   p.sequences.forEach((name,i)=>{
     assert.equal(publicSequence(p,i,published[1]).row.name,name);
     const fields=sequenceDetails(p,i,published).fields;
     assert.ok(fields[0].some(Boolean)||fields[1].some(Boolean),p.id+' '+name);
   });
   assert.equal((protocolDetail(p).match(/class="protocol-sequence"/g)||[]).length,p.sequences.length);
 }
 const spine=DEFAULT_PROTOCOLS.find(p=>p.id==='deck-s2-spine-contrast');
 assert.equal(publicProtocol({...spine,purpose:'神経根評価'}),undefined);
 assert.equal(publicProtocol({...spine,id:'fixture-myoma',purpose:'子宮筋腫',region:'骨盤内臓器'}),undefined);
`));
test('legacy brackets, mixed labeled and named/reordered clinical arrays',()=>run(`
 const p={id:'nerve-fixture',purpose:'神経根評価',region:'脊椎',
   sequences:['T2W','T1W'],
   sequenceExplanations:['【撮像原理・特徴】T2差を利用し、液体が高信号になります。【臨床的な撮像目的】神経根の走行を確認。'],
   sequenceClinicalPurposes:[{name:'T1W',clinicalPurpose:'周囲脂肪を評価'},{name:'T2W',clinicalPurpose:'別の説明'}]};
 const first=sequenceDetails(p,0), second=sequenceDetails(p,1);
 assert.match(first.fields[0][0],/T2差/);
 assert.match(first.fields[1][0],/高信号/);
 assert.match(first.fields[2][0],/神経根/);
 assert.equal(second.fields[2][0],'周囲脂肪を評価');
 assert.match(protocolDescriptionBlocks('（画像の特徴）低信号').image,/低信号/);
`));
test('a local edit wins field by field, MRI dictionary supplies no disease-specific reason',()=>run(`
 const p=DEFAULT_PROTOCOLS[0];
 const d=sequenceDetails({...p,sequenceExplanations:[{userExplanation:'【画像の特徴】施設で確認した特徴',clinicalPurpose:'取り込み済みの目的'}]},0,publicProtocol(p));
 assert.equal(d.fields[1][0],'施設で確認した特徴');
 assert.equal(d.fields[2][0],'取り込み済みの目的');
 assert.ok(d.fields[0][1]);
 const fixture={id:'myoma-fixture',purpose:'子宮筋腫',region:'骨盤内臓器',sequences:['T2W']};
 const general=sequenceDetails(fixture,0);
 assert.ok(general.fields[1][2]);
 assert.ok(!general.fields[2].some(Boolean));
 const view=protocolDetail({...fixture,clinicalPurpose:'施設目的',details:'施設目的。\\n体動を確認。\\n参考文献：https://example.org/paper',
   clinicalReferences:[{title:'研究資料',url:'https://example.org/paper'}]});
 assert.equal(view.match(/施設目的/g).length,1);
 assert.match(view,/体動を確認/);
 assert.equal(view.match(/href="https:\\/\\/example.org\\/paper"/g).length,1);
`));
