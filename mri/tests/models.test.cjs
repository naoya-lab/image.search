'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const {test}=require('node:test');
const sources=[['js','models'],['js','kspace'],['js','console-model'],['data','console-catalog'],['data','console-data'],['js','roi']];
const source=sources.map(([group,name])=>fs.readFileSync(path.join(__dirname,'..',group,name+'.js'),'utf8')).join('\n');
function check(text){vm.runInNewContext(source+'\n'+text,{assert});}
test('console catalog has six groups, 72 entries and matching full descriptions',()=>check(`
  assert.equal(consoleCatalog.length,6);
  assert.equal(consoleCatalog.flatMap(entry=>entry[1]).length,72);
  assert.equal(consoleCatalog[0][1].join(','),'Brain Stroke');
  consoleCatalog.forEach((entry,index)=>{
    assert.equal(entry[1].length,consoleRows[index].length);
    assert.ok(consoleRows[index].every(row=>row[0]&&row[2]&&row[3]));
  });
`));
test('NEX, g-factor, acquisition matrix and phase oversampling share one model',()=>check(`
 const {defaults:p,derived}=consoleModel;
 const a=derived(p), n=derived({...p,nex:4}), accel=derived({...p,r:2,g:1.7}), wrap=derived({...p,wrap:true});
 assert.equal(n.snr/a.snr,2);assert.equal(n.seconds/a.seconds,4);
 assert.ok(Math.abs(accel.snr/a.snr-1/(1.7*Math.sqrt(2)))<1e-12);
 assert.equal(derived({...p,freqMatrix:96}).dx,a.dx*2);
 assert.equal(derived({...p,freqMatrix:96}).seconds,a.seconds);
 assert.equal(wrap.acquired,a.acquired*2);
 assert.equal(wrap.dy,a.dy);
 assert.equal(mriModels.percent(a.snr,a.snr),'100.0%');
 assert.equal(mriModels.chemicalHz(3),2*mriModels.chemicalHz(1.5));
`));
test('sequence presets are valid; DWI, relaxation and timing constraints',()=>check(`
 for(const name of Object.keys(mriModels.sequenceNotes)){
   const p=mriModels.settings(name);
   assert.equal(mriModels.validate(name,p),'');
   assert.ok(mriModels.metrics(name,p).signals.every(Number.isFinite));
 }
 assert.notEqual(mriModels.validate('SE',{...mriModels.settings('SE'),tr:10}), '');
 assert.notEqual(mriModels.validate('STIR',{...mriModels.settings('STIR'),ti:5000}), '');
 const t=mriModels.tissues[0], p=mriModels.settings('DWI');
 const ratio=mriModels.signal('DWI',t,{...p,b:1000})/mriModels.signal('DWI',t,{...p,b:0});
 assert.ok(Math.abs(ratio-Math.exp(-1000*t.adc))<1e-12);
`));
test('FFT identity, partial sampling, deterministic images and ROI',()=>check(`
 const impulse=new Float32Array(64);impulse[20]=1;
 const full=mriKspace.reconstruct(impulse,8,{freq:8,phase:8});
 assert.ok(Math.abs(full.real[20]-1)<1e-12);
 const partial=mriKspace.reconstruct(impulse,8,{freq:8,phase:8,partial:.625});
 assert.ok(partial.real[20]<1);
 const p=consoleModel.defaults;
 const before=consoleModel.frame(p);
 assert.equal(before.length,512**2);assert.deepEqual(before,consoleModel.frame({...p}));
 assert.notDeepEqual(before,consoleModel.frame({...p,phaseMatrix:64}));
 assert.notDeepEqual(before,consoleModel.frame({...p,slice:11}));
 const roi=mriRoi.measure(new Float32Array(16).fill(2),4,{x:.5,y:.5,radius:.5,shape:'rectangle'});
 assert.equal(roi.mean,2);assert.equal(roi.sd,0);assert.equal(roi.count,16);
`));

test('Dixon, finite TR null, TOF saturation, EPI shift and signed phase correction',()=>check(`
 const exact=mriModels.dixon(.65,.35,Math.PI);
 assert.ok(Math.abs(exact.water-.65)<1e-12);
 assert.ok(Math.abs(exact.fat-.35)<1e-12);
 const fluid=mriModels.tissues[2], tr=9000;
 const signal=mriModels.signal('FLAIR',fluid,{tr,te:100,ti:mriModels.inversionNull(fluid.t1,tr)});
 assert.ok(signal<1e-12);
 const profile=mriModels.tofProfile(1200,20,25,20);
 assert.ok(profile.at(-1)<profile[0]);
 assert.equal(mriModels.epiShift(50,1,100),5);
 const image=new Float32Array(64).fill(1);
 const corrected=mriKspace.reconstruct(image,8,{freq:8,phase:8,phaseRamp:Math.PI,reconstruction:'phase'});
 assert.ok(Math.abs(corrected.display[0]-1)<Math.abs(corrected.real[0]-1));
 const a=new Float32Array([1,2,3,4]);
 const result=mriRoi.summarize(a,2,{x:0,y:0,radius:.01,shape:'rectangle'},{x:1,y:1,radius:.01,shape:'rectangle'});
 assert.equal(result.cnr,null);
`));
