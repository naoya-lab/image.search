'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const binary=process.env.MRI_CHROMIUM;
  const browser=await chromium.launch(binary?{executablePath:binary,args:['--no-sandbox']}:undefined);
  try{
    const page=await browser.newPage({viewport:{width:320,height:760}});
    page.setDefaultTimeout(9000);
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.route('https://**/*',route=>route.abort());
    const root=process.env.MRI_URL||'http://127.0.0.1:3000/mri/';
    await page.goto(root+'index.html#settings');
    const complete=await page.evaluate(async()=>{
      const c=document.createElement('canvas');c.width=c.height=2;
      const original=Array.from({length:70},(_,i)=>'synthetic-'+i);
      const groups=Array.from({length:7},(_,i)=>{
        const ids=original.slice(i*10,Math.min((i+1)*10,67));
        return {id:'fixture-'+i,purpose:'復旧テスト'+i,region:'頭部',sequences:['T2 Ax','DWI'],
          reference:{images:[{title:'架空の院内画像',sequence:'T2 Ax',description:'架空データ',localImageIds:ids,localImageId:ids[0],
            photoDetails:ids.map((id,index)=>({id,title:'テスト画像 '+(index+1),description:'説明 '+(index+1),sequence:index===1?'DWI':''}))}]}};
      });
      groups.push({id:'no-image-duplicate',purpose:'復旧テスト0',region:'頭部',sequences:['T2 Ax']});
      const images=original.map((id,i)=>{
        const ctx=c.getContext('2d');ctx.fillStyle='rgb('+i+',0,0)';ctx.fillRect(0,0,2,2);
        return {id,type:'image/png',data:c.toDataURL().split(',')[1]};
      });
      const storage={'protocols.v1':JSON.stringify(groups),'protocolDraft.v1':JSON.stringify({purpose:'下書き',referenceImages:[{localImageIds:[original[69]]}]}),
        'workerUrl.v1':null,'slideDataVersion.v1':'3','library.v1':null};
      const backup={format:'mri-assist-complete',version:1,storage,images};
      const db=await openReferenceDb();
      try{await mriBackup.restore(db,backup);}finally{db.close();}
      return backup;
    });
    await page.reload();
    const original=page.locator('[data-protocol="fixture-0"]');
    const duplicate=page.locator('[data-protocol="no-image-duplicate"]');
    assert.match(await original.locator('summary').first().innerText(),/10枚.*同名候補/);
    assert.match(await duplicate.locator('summary').first().innerText(),/0枚.*同名候補/);
    await original.locator('summary').first().click();
    await original.getByText('参考画像（10枚登録）',{exact:true}).click();
    const references=original.locator('.protocol-content > .protocol-references').first();
    await references.locator('img').first().waitFor();
    await page.waitForFunction(()=>document.querySelector('[data-protocol="fixture-0"] .protocol-content > .protocol-references img')?.naturalWidth===2);
    await original.getByText('DWI',{exact:true}).first().click();
    await original.getByText('この撮像の参考画像（1枚登録）',{exact:true}).click();
    assert.ok(await original.getByText('テスト画像 2',{exact:false}).first().count());
    const mapped=await page.evaluate(async()=>{
      const p=JSON.parse(localStorage.getItem(STORAGE_KEY)),draft=JSON.parse(localStorage.getItem(DRAFT_KEY));
      const all=p.flatMap(item=>item.reference?.images?.flatMap(g=>g.localImageIds)||[]);
      if(all.length!==67||all.some(id=>id.startsWith('synthetic-')))throw Error('Portfolio refs not correctly remapped');
      if((await Promise.all(all.map(getLocalReferenceImage))).some(blob=>!(blob instanceof Blob)))throw Error('Lost an image');
      const group=p[0].reference.images[0];
      if(group.photoDetails.some((photo,i)=>photo.id!==group.localImageIds[i])||group.localImageId!==all[0])throw Error('Metadata not remapped');
      if(!await getLocalReferenceImage(draft.referenceImages[0].localImageIds[0]))throw Error('Draft reference lost');
      // Simulate a missing body in this isolated test context only.
      await deleteLocalReferenceImage(all[0]);
      return {id:all[0],saved:localStorage.getItem(STORAGE_KEY),draft:localStorage.getItem(DRAFT_KEY)};
    });
    await page.reload();
    await original.locator('summary').first().click();
    await original.getByText('参考画像（10枚登録）',{exact:true}).click();
    await page.getByText('参照ID '+mapped.id+' の画像がこの端末の保存領域に見つかりません。',{exact:true}).last().waitFor();
    await references.getByRole('button',{name:'画像を再読み込み'}).click();
    await references.getByRole('button',{name:'画像参照を診断'}).click();
    await page.getByText('参照先なし：'+mapped.id,{exact:false}).first().waitFor();
    await page.locator('#recoverReferenceFile').setInputFiles({name:'fictional-backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(complete))});
    await page.getByText('不足画像を 1 枚復旧しました。参照先が未確認の画像は 0 枚です。').waitFor({state:'attached'});
    assert.equal(await page.evaluate(()=>localStorage.getItem(STORAGE_KEY)),mapped.saved);
    assert.equal(await page.evaluate(()=>localStorage.getItem(DRAFT_KEY)),mapped.draft);
    await page.waitForFunction(()=>document.querySelector('[data-protocol="fixture-0"] .protocol-content > .protocol-references img')?.naturalWidth===2);
    assert.deepEqual(errors,[]);
    console.log('320px: 70 synthetic blobs, 67 references, metadata order, duplicate, diagnostics, in-place recovery');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
