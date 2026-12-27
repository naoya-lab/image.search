'use strict';

const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.MRI_URL||'http://127.0.0.1:3000/mri/';
const browserPath=process.env.MRI_CHROMIUM;

(async()=>{
  const browser=await chromium.launch(browserPath?{executablePath:browserPath,args:['--no-sandbox']}:undefined);
  try{
    const context=await browser.newContext({viewport:{width:Number(process.env.MRI_WIDTH)||390,height:844}});
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'console.html');
    assert.equal(await page.locator('#console-tabs a').count(),6);
    assert.equal(await page.locator('#console-items a').count(),1);
    const items=await page.evaluate(()=>consoleCatalog.flatMap(([,names],g)=>names.map((name,i)=>[g,i,name])));
    assert.equal(items.length,72);
    for(const [group,item,name] of items){
      await page.evaluate(hash=>{location.hash=hash;},'group-'+group+'/item-'+item);
      await page.locator('#console-detail h2').getByText(name,{exact:true}).waitFor();
      assert.ok(await page.getByRole('heading',{name:'概要',exact:true}).isVisible());
      assert.ok(await page.getByRole('heading',{name:'参考文献',exact:true}).isVisible());
    }
    await page.goto(base+'console.html');
    await page.locator('#console-query').fill('NEX');
    await page.getByRole('link',{name:/^# of Acqs/}).click();
    await page.getByRole('button',{name:'お気に入りに追加'}).click();
    await page.getByRole('link',{name:'← 項目一覧へ'}).click();
    await page.locator('#console-query').waitFor();
    assert.equal(await page.locator('#console-query').inputValue(),'NEX');
    await page.locator('#console-query').fill('');
    await page.locator('#console-saved').selectOption('favorites');
    assert.equal(await page.locator('#console-items a').count(),1);
    const te=items.find(([, ,name])=>name==='TE');
    await page.goto(base+'console.html#group-'+te[0]+'/item-'+te[1]);
    await page.locator('.console-images').waitFor();
    const tePixels=()=>page.locator('.console-images canvas').evaluateAll(images=>images.map(canvas=>
      [...canvas.getContext('2d').getImageData(256,256,1,1).data]));
    const initialTe=await tePixels();
    assert.deepEqual(initialTe[0],initialTe[1]);
    assert.ok(initialTe[0][0]>0&&initialTe[0][3]===255);
    await page.locator('[data-control=te]').fill('150');
    await page.waitForFunction(()=>{
      const images=[...document.querySelectorAll('.console-images canvas')];
      const value=canvas=>canvas.getContext('2d').getImageData(256,256,1,1).data[0];
      return value(images[0])>value(images[1]);
    });
    await page.goto(base+'console.html#group-1/item-3');
    await page.locator('[data-control=wrap]').waitFor();
    await page.waitForFunction(()=>document.querySelector('canvas')?.getContext('2d').getImageData(256,256,1,1).data[3]===255);
    const initial=await page.locator('.console-images canvas').evaluateAll(list=>list.map(canvas=>canvas.toDataURL()));
    assert.equal(initial[0],initial[1]);
    await page.locator('[data-control=wrap]').check();
    await page.waitForFunction(()=>document.querySelector('.console-metrics')?.textContent.includes('200.0%'));
    await page.locator('[data-control=mode]').selectOption('multi');
    await page.locator('.console-adjustments summary').click();
    await page.locator('[data-control=phaseFov]').fill('50');
    await page.waitForFunction(()=>document.querySelector('.console-metrics')?.textContent.includes('120 / 240'));
    assert.match(await page.locator('.console-comparison').innerText(),/有効な変更/);
    const roi=page.locator('[data-control=roi]');
    await roi.check();
    await page.getByText(/基準 ROI測定/).waitFor();
    await page.locator('[data-control=roi-shape]').selectOption('rectangle');
    await page.locator('.console-images canvas').last().click();
    assert.ok(await page.getByText(/変更後 ROI測定/).isVisible());
    await page.locator('[data-control=mode]').selectOption('single');
    await page.waitForFunction(()=>document.querySelector('.console-metrics')?.textContent.includes('240 / 480'));
    assert.equal(await page.locator('[data-control=phaseFov]').count(),0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.goto(base+'console.html#lab');
    await page.getByRole('heading',{name:'MRI学習ラボ'}).waitFor();
    await page.getByRole('img',{name:/取得k空間/}).waitFor();
    await page.goto(base+'learning.html#parameter/TR');
    await page.locator('#parameterValue').waitFor();
    await page.locator('#parameterValue').fill('3000');
    assert.match(await page.locator('#parameterDetail').innerText(),/%/);
    await page.goto(base+'index.html#settings');
    assert.ok(await page.locator('#protocolList details').count()>=52);
    await page.locator('#facilityDepartment').selectOption('unset');
    assert.ok(await page.locator('#protocolList > details:not([hidden])').count()>0);
    await page.goto(base+'index.html#request');
    await page.locator('#request').fill('急性期脳梗塞');
    await page.locator('#searchBtn').click();
    await page.getByText('一致する施設プロトコルはありません。').waitFor();
    await page.getByRole('link',{name:'DWIの用語解説'}).waitFor();
    await page.getByRole('button',{name:'この検査を新規登録'}).click();
    assert.equal(await page.locator('#pPurpose').inputValue(),'急性期脳梗塞');
    await page.reload();
    assert.equal(await page.locator('#pPurpose').inputValue(),'急性期脳梗塞');
    await page.goto(base+'learning.html#terms');
    await page.locator('#termCategory').selectOption('メーカー固有名称');
    await page.locator('#termQuery').fill('LAVA');
    await page.getByRole('button',{name:/LAVA/}).click();
    await page.locator('.term-sheet[open] h2').waitFor();
    await page.getByRole('button',{name:'閉じる',exact:true}).click();
    assert.equal(await page.locator('#termQuery').inputValue(),'LAVA');
    await page.goto(base+'index.html#settings');
    const backup=await page.evaluate(async()=>{
      const db=await openReferenceDb();
      try{
        const cv=document.createElement('canvas');cv.width=cv.height=2;
        const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'));
        await new Promise((resolve,reject)=>{
          const tx=db.transaction('images','readwrite');
          tx.objectStore('images').add({id:'test-image',blob});
          tx.oncomplete=resolve;tx.onerror=reject;
        });
        const old=localStorage.getItem(STORAGE_KEY);
        const seed=JSON.parse(old);
        seed.push({id:'backup-fixture',purpose:'テスト施設',region:'頭部',sequences:['T1'],reference:{images:[{title:'参照',localImageIds:['test-image'],photoDetails:[{id:'test-image',title:'同一画像'}]}]}});
        localStorage.setItem(STORAGE_KEY,JSON.stringify(seed));
        localStorage.setItem(DRAFT_KEY,JSON.stringify({purpose:'下書き',referenceImages:[{localImageIds:['test-image']}]}));
        const full=await mriBackup.create(db);
        const bad={...full,images:[]};
        let rejected=false;
        try{await mriBackup.restore(db,bad);}catch{rejected=true;}
        if(!rejected||localStorage.getItem(STORAGE_KEY)!==JSON.stringify(seed))throw Error('Invalid restore changed current protocols');
        const snapshot=Object.fromEntries([STORAGE_KEY,DRAFT_KEY,SEED_KEY,WORKER_KEY].map(key=>[key,localStorage.getItem(key)]));
        let failOnce=true,rolledBack=false;
        const quota={getItem:key=>localStorage.getItem(key),removeItem:key=>localStorage.removeItem(key),
          setItem(key,value){if(failOnce&&key===DRAFT_KEY){failOnce=false;throw new DOMException('Quota','QuotaExceededError');}localStorage.setItem(key,value);}};
        try{await mriBackup.restore(db,full,quota);}catch{rolledBack=true;}
        if(!rolledBack||Object.entries(snapshot).some(([key,value])=>localStorage.getItem(key)!==value))throw Error('Storage rollback failed');
        await mriBackup.restore(db,full);
        const restored=JSON.parse(localStorage.getItem(STORAGE_KEY)).at(-1);
        const newId=restored.reference.images[0].localImageIds[0];
        const newBlob=await getLocalReferenceImage(newId);
        return {protocol:restored.purpose,reused:newId==='test-image',imageCount:(await mriBackup.inspectImages(db)).total,sameSize:newBlob.size===blob.size,
          sameMetadata:restored.reference.images[0].photoDetails[0].id===newId,
          draft:JSON.parse(localStorage.getItem(DRAFT_KEY)).referenceImages[0].localImageIds[0]===newId};
      }finally{db.close();}
    });
    assert.deepEqual(backup,{protocol:'テスト施設',reused:true,imageCount:1,sameSize:true,sameMetadata:true,draft:true});
    await page.evaluate(()=>navigator.serviceWorker.ready);
    await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/mri/app-worker.js'));
    await context.setOffline(true);
    await page.goto(base+'console.html#lab');
    await page.getByRole('heading',{name:'MRI学習ラボ'}).waitFor();
    assert.ok(await page.getByRole('button',{name:'アプリを更新'}).count());
    assert.deepEqual(errors,[]);
    console.log('72 console details, search, favorites, compare, ROI, backup/rollback, protocols, mobile width and offline checked.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
