'use strict';

const mriRenderClient=(()=>{
  const frameCache=new Map();
  let worker, active=false, pending;
  function releaseWorker(){
    worker?.terminate();
    worker=null;
  }
  function dispatch(){
    if(active||!pending)return;
    const request=pending;
    pending=null;
    active=true;
    let settled=false, timer;
    function done(error,pixels){
      if(settled)return;
      settled=true;
      clearTimeout(timer);
      if(pixels){
        frameCache.set(request.key,pixels);
        if(frameCache.size>8)frameCache.delete(frameCache.keys().next().value);
      }
      active=false;
      try{request.finish(error,pixels);}finally{dispatch();}
    }
    function fallback(){
      clearTimeout(timer);
      releaseWorker();
      setTimeout(()=>{
        let pixels;
        try{pixels=consoleModel.frame(request.config);}
        catch(error){done(error.message);return;}
        done(null,pixels);
      },0);
    }
    try{
      if(!worker)worker=new Worker('./js/console-render-worker.js');
      worker.onmessage=({data})=>{
        if(data.id===request.key)done(data.error,data.pixels);
      };
      worker.onerror=event=>{event.preventDefault();fallback();};
      worker.onmessageerror=fallback;
      timer=setTimeout(fallback,4500);
      worker.postMessage({id:request.key,config:request.config});
    }catch{fallback();}
  }
  function frame(config,key,finish){
    if(frameCache.has(key)){queueMicrotask(()=>finish(null,frameCache.get(key)));return;}
    pending={config,key,finish};
    dispatch();
  }
  function pair(before,after,current,finish){
    frame(before,JSON.stringify(before),(error,first)=>{
      if(!current())return;
      if(error){finish(error);return;}
      frame(after,JSON.stringify(after),(nextError,second)=>{
        if(current())finish(nextError,[first,second]);
      });
    });
  }
  return {pair};
})();
