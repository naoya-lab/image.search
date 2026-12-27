'use strict';

const {chromium}=require('playwright');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const assert=require('node:assert/strict');

(async()=>{
  const directory=path.resolve(__dirname,'..');
  let revision='';
  let tamper=false;
  const server=http.createServer(async(request,response)=>{
    const url=new URL(request.url,'http://localhost');
    const name=decodeURIComponent(url.pathname.replace(/^\/mri\//,'')||'index.html');
    const filePath=path.resolve(directory,name);
    if(filePath!==directory&&!filePath.startsWith(directory+path.sep)){response.writeHead(404).end();return;}
    try{
      let content=await fs.readFile(filePath);
      if(name==='app-release.js'&&revision)content=Buffer.from(content.toString().replace(/("version": "[^"]+)/,'$1'+revision));
      if(name==='data/console-catalog.js'&&tamper)content=Buffer.concat([content,Buffer.from('\n// damaged')]);
      const type={html:'text/html',js:'text/javascript',css:'text/css',webmanifest:'application/manifest+json'}[name.split('.').at(-1)];
      response.writeHead(200,{'Content-Type':type||'application/octet-stream','Cache-Control':'no-store'}).end(content);
    }catch{response.writeHead(404).end();}
  });
  await new Promise((resolve,reject)=>{server.on('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const browserPath=process.env.MRI_CHROMIUM;
  let browser;
  try{
    browser=await chromium.launch(browserPath?{executablePath:browserPath,args:['--no-sandbox']}:undefined);
    const context=await browser.newContext();
    const page=await context.newPage();
    const base='http://127.0.0.1:'+server.address().port+'/mri/';
    await page.goto(base);
    await page.evaluate(()=>navigator.serviceWorker.ready);
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    const label=()=>page.locator('.app-version span').first().innerText();
    const original=await label();
    await page.evaluate(()=>localStorage.setItem('imagingAssistMRI.library.v1','{"favorites":[]}'));
    revision='-bad';tamper=true;
    await page.getByRole('button',{name:'アプリを更新'}).click();
    await page.waitForFunction(()=>!document.querySelector('.app-version button')?.disabled);
    assert.equal(await label(),original);
    assert.ok(!(await page.evaluate(()=>caches.keys())).some(name=>name.endsWith('-bad')));
    revision='-next';tamper=false;
    await page.getByRole('button',{name:'アプリを更新'}).click();
    await page.waitForFunction(()=>document.querySelector('.app-version span')?.textContent.includes('-next'));
    await page.getByText('アプリを更新しました。',{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>localStorage.getItem('imagingAssistMRI.library.v1')),'{"favorites":[]}');
    await context.setOffline(true);
    await page.goto(base+'console.html#lab');
    await page.getByRole('heading',{name:'MRI学習ラボ'}).waitFor();
    assert.match(await label(),/-next/);
    await page.getByRole('button',{name:'アプリを更新'}).click();
    await page.waitForFunction(()=>document.querySelector('.app-version [role="status"]')?.textContent.includes('インターネットに接続できません'));
    await page.waitForFunction(()=>!document.querySelector('.app-version button')?.disabled);
    console.log('PWA rejects mixed assets, activates valid updates, preserves storage, loads offline and explains offline update errors.');
  }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
