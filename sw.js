'use strict';
const CACHE_NAME='imaging-assist-pages-v16-ct-technical';
const PREFIX='imaging-assist-pages-';
const root=new URL(self.registration.scope);
const shell=new URL('index.html',root).href;
const assets=['ct-assist/styles.css','ct-assist/data.js','ct-assist/app.js','ct-assist/local-images.js','ct-assist/guideline-2021.js','guideline-2021.html','guidelines.html','ct-technical-guide.html','ct-assist/ct-technical-data.js','guideline-2026.html','ct-assist/guideline-2026.js','manifest.webmanifest'].map(path=>new URL(path,root).href);
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_NAME);
    await cache.addAll([shell,...assets].map(url=>new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    await Promise.all((await caches.keys()).filter(name=>name.startsWith(PREFIX)&&name!==CACHE_NAME).map(name=>caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);url.search='';url.hash='';
  const key=url.href===root.href?shell:url.href;
  // Do not intercept the MRI app or other projects within the root scope.
  if(key!==shell&&!assets.includes(key))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    try{
      const response=await fetch(key===shell?shell:request,{cache:'no-store'});
      if(response.ok)await cache.put(key,response.clone());
      return response;
    }catch{return (await cache.match(key))||Response.error();}
  })());
});
