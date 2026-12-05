'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.MRI_CHROMIUM,args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
  try{
    const page=await browser.newPage({viewport:{width:320,height:760},permissions:['camera']});
    page.setDefaultTimeout(12000);
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('dialog',dialog=>dialog.accept());
    await page.route('https://**/*',route=>route.abort());
    await page.goto((process.env.MRI_URL||'http://127.0.0.1:3000/mri/')+'index.html#settings');
    const archive=await page.evaluate(async()=>{
      const db=await openReferenceDb();
      const canvas=document.createElement('canvas');canvas.width=canvas.height=3;
      const ctx=canvas.getContext('2d');
      const fixture={id:'audit-target',purpose:'画像管理試験',region:'頭部',sequences:['DWI'],reference:{images:[{title:'既存',localImageIds:['used']}] }};
      const stored=JSON.parse(localStorage.getItem(STORAGE_KEY));
      stored.push(fixture);
      localStorage.setItem(STORAGE_KEY,JSON.stringify(stored));
      for(const [id,color] of [['used','red'],['identical','red'],['unique','green']]){
        ctx.fillStyle=color;ctx.fillRect(0,0,3,3);
        await saveLocalReferenceImage(id,await new Promise(resolve=>canvas.toBlob(resolve)));
      }
      const backup=await mriBackup.create(db);
      db.close();
      ctx.fillStyle='blue';ctx.fillRect(0,0,3,3);
      backup.images.push({id:'archived',type:'image/png',data:canvas.toDataURL().split(',')[1]});
      const archiveProtocols=JSON.parse(backup.storage['protocols.v1']);
      archiveProtocols.at(-1).reference.images.push({title:'元のタイトル',description:'元の説明',sequence:'DWI',localImageIds:['archived']});
      backup.storage['protocols.v1']=JSON.stringify(archiveProtocols);
      return backup;
    });
    await page.reload();
    await page.getByText('重複プロトコルと保存画像の点検',{exact:true}).click();
    await page.locator('#scanDataAudit').click();
    await page.getByText(/完全一致の画像あり/).waitFor();
    await page.getByText(/保存領域内で同一データなし/).waitFor();
    await page.waitForFunction(()=>document.querySelector('img[data-local-image-id=unique]')?.naturalWidth===3);
    await page.getByRole('button',{name:'未使用候補 uniqueを拡大'}).click();
    await page.locator('dialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('[data-unused-image][value=unique]').check();
    await page.locator('[data-unused-image][value=identical]').check();
    await page.locator('.image-audit-fields select').first().selectOption('audit-target');
    await page.locator('.image-audit-fields select').nth(1).selectOption('DWI');
    await page.getByRole('button',{name:'選択した画像を再紐付け'}).click();
    await page.getByText('2枚を再紐付けしました。').waitFor();
    await page.locator('#compareImageBackupFile').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(archive))});
    await page.getByText('失われた画像参照の候補 1件').waitFor();
    assert.equal(await page.evaluate(()=>referenceIds(protocols.find(p=>p.id==='audit-target')).length),3);
    await page.locator('#imageBackupComparison input').check();
    await page.getByRole('button',{name:'選択した画像参照を復旧'}).click();
    await page.getByText('1件の画像参照を復旧しました。').waitFor();
    const recovered=await page.evaluate(async()=>{
      const p=JSON.parse(localStorage.getItem(STORAGE_KEY)).find(p=>p.id==='audit-target');
      const db=await openReferenceDb();
      const backup=await mriBackup.create(db);
      const extra=backup.images.find(image=>image.id===p.reference.images.at(-1).localImageId);
      backup.images.push({...extra,id:'same-backup-body'});
      const entries=JSON.parse(backup.storage['protocols.v1']);
      const group=entries.find(p=>p.id==='audit-target').reference.images.at(-1);
      group.localImageIds.push('same-backup-body');
      group.photoDetails.push({id:'same-backup-body',title:'同じ本体・別タイトル'});
      backup.storage['protocols.v1']=JSON.stringify(entries);
      const sizes=[];
      for(let i=0;i<2;i++){
        await mriBackup.restore(db,backup);
        sizes.push((await mriBackup.inspectImages(db)).total);
      }
      db.close();
      const photo=p.reference.images.at(-1);
      const restored=JSON.parse(localStorage.getItem(STORAGE_KEY)).find(p=>p.id==='audit-target');
      const duplicatePhoto=restored.reference.images.at(-1);
      return {title:photo.title,description:photo.description,sequence:photo.sequence,sizes,
        duplicateTitle:duplicatePhoto.photoDetails[0].title,sameId:duplicatePhoto.localImageId===photo.localImageId,
        blob:Boolean(await getLocalReferenceImage(photo.localImageId))};
    });
    assert.deepEqual(recovered,{title:'元のタイトル',description:'元の説明',sequence:'DWI',sizes:[4,4],duplicateTitle:'同じ本体・別タイトル',sameId:true,blob:true});

    await page.reload();
    await page.locator('#facilityEditor > summary').click();
    await page.locator('#pPurpose').fill('撮影保存テスト');
    await page.locator('[data-sequence-field=name]').first().fill('T2');
    await page.getByText('参考画像を登録（任意）',{exact:true}).click();
    await page.locator('#addReferenceImage').click();
    await page.locator('[data-reference-field=title]').fill('疑似カメラ画像');
    await page.locator('[data-open-reference-camera]').click();
    await page.waitForFunction(()=>document.querySelector('.reference-camera-video')?.videoWidth>0);
    await page.locator('[data-capture-reference]').click();
    await page.getByText('撮影画像と下書きの紐付けを確認しました。').waitFor();
    const id=await page.evaluate(()=>JSON.parse(localStorage.getItem(DRAFT_KEY)).referenceImages[0].localImageIds[0]);
    await page.locator('#saveProtocol').click();
    await page.waitForFunction(id=>JSON.parse(localStorage.getItem(STORAGE_KEY)).some(p=>referenceIds(p).includes(id)),id);
    assert.equal(await page.evaluate(async id=>Boolean((await getLocalReferenceImage(id))?.size),id),true);
    await page.locator('#pPurpose').fill('保存失敗テスト');
    await page.locator('[data-sequence-field=name]').first().fill('T1');
    const saved=await page.evaluate(()=>{
      referenceImagesDraft.push({id:'invalid-group',title:'参照切れ',localImageIds:['nonexistent']});
      saveRegistrationDraft();
      return localStorage.getItem(STORAGE_KEY);
    });
    await page.locator('#saveProtocol').click();
    await page.getByText(/プロトコルを保存できませんでした。.*nonexistent/).waitFor();
    assert.equal(await page.evaluate(()=>localStorage.getItem(STORAGE_KEY)),saved);
    assert.match(await page.evaluate(()=>localStorage.getItem(DRAFT_KEY)),/nonexistent/);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    assert.deepEqual(errors,[]);
    console.log('320px thumbnails, enlargement, SHA-256, bulk relinking, selected backup recovery, restore reuse, and camera references passed.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
