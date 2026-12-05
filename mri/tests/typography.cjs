'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const binary=process.env.MRI_CHROMIUM;
  const browser=await chromium.launch(binary?{executablePath:binary,args:['--no-sandbox']}:undefined);
  try{
    const page=await browser.newPage({viewport:{width:320,height:760}});
    const root=process.env.MRI_URL||'http://127.0.0.1:3000/mri/';
    await page.route('https://**/*',route=>route.abort());
    await page.goto(root+'index.html#settings');
    const box=page.locator('#protocolList > details').first();
    await box.locator('summary').first().click();
    const sequence=box.locator('.protocol-sequence').first();
    await sequence.locator(':scope > summary').click();
    const sizes=await sequence.evaluate(el=>{
      const size=s=>getComputedStyle(el.querySelector(s)).fontSize;
      return [size('summary'),size('h4'),size('p'),getComputedStyle(el.querySelector('p')).lineHeight];
    });
    assert.deepEqual(sizes,['18px','17px','16px','28px']);
    const option=page.locator('#mriTextSize');
    assert.equal(await option.inputValue(),'16');
    for(const value of ['14','16','18','20']){
      await option.selectOption(value);
      assert.equal(await page.evaluate(()=>getComputedStyle(document.body).fontSize),value+'px');
    }
    for(const route of ['index.html#request','learning.html#terms','console.html#lab','protocol-guide-v2.html','protocol-guide.html','index.html#home']){
      await page.goto(root+route);
      assert.equal(await page.locator('#mriTextSize').inputValue(),'20',route);
      assert.equal(await page.evaluate(()=>getComputedStyle(document.body).fontSize),'20px',route);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,route);
    }
    console.log('320px: standard content sizes, 1.75 line height, all four settings, shared and persisted across pages.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
