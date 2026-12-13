'use strict';

const mriRenderClient=(()=>{
  const frameCache=new Map();
  let worker, active=false, pending;
  function dispatch(){
    if(active||!pending)return;
    const request=pending;
    pending=null;active=true;
    function done(error,pixels){
      active=false;
      if(pixels){
        frameCache.set(request.key,pixels);
        if(frameCache.size>8)frameCache.delete(frameCache.keys().next().value);
      }
      request.finish(error,pixels);
      dispatch();
    }
    try{
      if(!worker)worker=new Worker('./js/console-render-worker.js');
      worker.onmessage=({data})=>done(data.error,data.pixels);
      worker.onerror=()=>{worker.terminate();worker=null;fallback();};
      worker.postMessage({id:request.key,config:request.config});
    }catch{fallback();}
    function fallback(){
      setTimeout(()=>{
        try{done(null,consoleModel.frame(request.config));}
        catch(error){done(error.message);}
      },0);
    }
  }
  function frame(config,key,finish){
    if(frameCache.has(key)){finish(null,frameCache.get(key));return;}
    pending={config,key,finish};dispatch();
  }

  return {frame};
})();
