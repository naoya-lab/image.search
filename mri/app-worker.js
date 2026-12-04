'use strict';

importScripts('./app-release.js');
const cacheName='mri-assist-shell-'+mriRelease.version;
const root=self.registration.scope;
const assets=new Map(Object.entries(mriRelease.assets).map(([file,hash])=>[new URL(file,root).href,hash]));
const home=new URL('index.html',root).href;
const releaseScript=new URL('app-release.js',root).href;

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    try{
      await cache.put(releaseScript,new Response('const mriRelease = '+JSON.stringify(mriRelease)+';',
        {headers:{'Content-Type':'text/javascript; charset=utf-8'}}));
      await Promise.all([...assets].map(async ([url,expected])=>{
        const request=new URL(url);
        request.searchParams.set('mri-release',mriRelease.version);
        const response=await fetch(request,{cache:'no-store'});
        if(!response.ok)throw Error('Missing MRI asset '+url);
        const bytes=await response.clone().arrayBuffer();
        const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
        if(digest!==expected)throw Error('MRI asset digest mismatch '+url);
        await cache.put(url,response);
      }));
    }catch(error){
      await caches.delete(cacheName);
      throw error;
    }
  })());
});
self.addEventListener('message',event=>{
  if(event.data?.type==='MRI_ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys();
    await Promise.all(names.filter(key=>key.startsWith('mri-assist-shell-')&&key!==cacheName).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  url.search='';url.hash='';
  const key=url.href===root?home:url.href;
  if(key!==releaseScript&&!assets.has(key))return;
  // Keep every controlled client on a complete, verified release.
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(key)).then(response=>response||Response.error()));
});
