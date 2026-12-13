'use strict';
importScripts('./models.js','./kspace.js','./console-model.js');
self.onmessage=({data:{id,config}})=>{
  try{
    const error=consoleModel.validate(config);
    if(error)throw Error(error);
    const pixels=consoleModel.frame(config);
    self.postMessage({id,pixels},[pixels.buffer]);
  }catch(error){self.postMessage({id,error:error.message});}
};
