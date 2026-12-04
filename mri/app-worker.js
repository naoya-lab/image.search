'use strict';

const cacheName = 'mri-assist-shell-v3';
const files = [
  'index.html','learning.html','protocol-guide.html','protocol-guide-v2.html',
  'assist.css','workflow.css','protocol-guide.css','protocol-guide-v2.css',
  'library.js','protocol-data.js','workflow.js','guide.js','term-catalog.js','term-data.js',
  'console.html','console.css','console-catalog.js','console-data.js','console-model.js','console-compare.js','console.js','console-links.js',
  'term-panel.js','parameter-data.js','models.js','figures.js','learning.js','manifest.webmanifest'
];
const root = self.registration.scope;
const assets = new Set(files.map(file => new URL(file,root).href));
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll([...assets])));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(
    keys.filter(key=>key.startsWith('mri-assist-shell-')&&key!==cacheName).map(key=>caches.delete(key))
  )).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const {request}=event;
  const url=new URL(request.url);
  if(request.mode==='navigate'){url.hash='';url.search='';}
  const key=url.href===root?new URL('index.html',root).href:url.href;
  if(request.method!=='GET'||!assets.has(key))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    try {
      const response=await fetch(request);
      if(response.ok)event.waitUntil(cache.put(key,response.clone()).catch(()=>{}));
      return response;
    } catch {
      return await cache.match(key)||Response.error();
    }
  })());
});
