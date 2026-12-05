'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const binary=process.env.MRI_CHROMIUM;
const browser=await chromium.launch(binary?{executablePath:binary,args:['--no-sandbox']}:undefined);
try{
 const page=await browser.newPage({viewport:{width:320,height:760}});
 page.setDefaultTimeout(9000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://**/*',route=>route.abort());
 page.on('dialog',dialog=>dialog.accept());
 const root=process.env.MRI_URL||'http://127.0.0.1:3000/mri/';
 await page.goto(root+'index.html#search');
 await page.locator('#unifiedQuery').fill('Dixon');
 await page.getByRole('heading',{name:/シミュレーション/}).waitFor();
 await page.getByRole('link',{name:'Dixonの水脂肪分離'}).click();
 await page.getByText('脂肪の推定',{exact:true}).waitFor();
 await page.getByText('MRI理解度テスト',{exact:true}).click();
 await page.getByRole('button',{name:'どちらも2倍',exact:true}).click();
 await page.getByText(/誤答履歴 1問/).first().waitFor();
 await page.reload();
 await page.getByText('MRI理解度テスト',{exact:true}).click();
 await page.getByText(/誤答履歴 1問/).first().waitFor();
 await page.goto(root+'index.html#settings');
 await page.evaluate(async()=>{
  const stored=JSON.parse(localStorage.getItem(STORAGE_KEY));
  const a={id:'phase3-1',purpose:'画像点検',region:'頭部',sequences:['AxT2','DWI'],sequenceExplanations:['短い説明','【臨床的な撮像目的】テスト'],
   reference:{images:[{title:'T2画像',localImageIds:['phase3-used'],sequence:'AxT2'}]}};
  stored.push(a,{...a,id:'phase3-2',sequences:['T1']});
  localStorage.setItem(STORAGE_KEY,JSON.stringify(stored));
  const db=await openReferenceDb(),cv=document.createElement('canvas');cv.width=cv.height=2;
  const blob=await new Promise(resolve=>cv.toBlob(resolve));
  await new Promise((resolve,reject)=>{
   const tx=db.transaction('images','readwrite');
   for(const id of ['phase3-used','phase3-unused'])tx.objectStore('images').put({id,blob});
   tx.oncomplete=resolve;tx.onabort=reject;
  });db.close();
 });
 await page.reload();
 await page.getByText('重複プロトコルと保存画像の点検',{exact:true}).click();
 await page.locator('#scanDataAudit').click();
 await page.getByText(/重複候補 1組/).waitFor();
 await page.getByText(/未使用候補 1件/).waitFor();
 await page.locator('input[data-unused-image][value="phase3-unused"]').check();
 await page.locator('#removeUnusedImages').click();
 await page.getByText(/1件を整理しました/).waitFor();
 assert.ok(await page.evaluate(async()=>getLocalReferenceImage('phase3-used')));
 assert.equal(await page.evaluate(async()=>getLocalReferenceImage('phase3-unused')),null);
 await page.evaluate(()=>{location.hash='protocol/phase3-1';});
 const protocol=page.locator('[data-protocol="phase3-1"]');
 const first=protocol.locator('.protocol-sequence').first();
 await first.locator('summary').first().click();
 await first.getByText('この撮像の参考画像',{exact:true}).click();
 assert.ok(await first.getByText(/T2画像/).first().isVisible());
 const sequence=protocol.locator('.protocol-sequence').nth(1);
 await sequence.locator('summary').first().click();
 const figure=sequence.locator('[data-protocol-figure]');
 await figure.getByRole('button',{name:'再生',exact:true}).click();
 await sequence.locator('summary').first().click();
 await sequence.locator('summary').first().click();
 await figure.getByRole('button',{name:'一時停止',exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(errors,[]);
 console.log('320px search, simulations, quiz progress, duplicates, image audit and cleanup, inline references and replay passed');
}finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
