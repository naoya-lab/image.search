/* Local-only CT reference images. Never sent to an API. */
'use strict';
const CtLocalImages=(()=>{
  const DB='imaging-assist-ct-images-v1', STORE='images';
  let draft=[], urls=new Set(), host;
  const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  function open(){
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open(DB,1);
      req.onupgradeneeded=()=>req.result.createObjectStore(STORE);
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
      req.onblocked=()=>reject(new Error('画像保存領域が使用中です。'));
    });
  }
  async function transaction(mode,work){
    const db=await open();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,mode);let result;
      try{result=work(tx.objectStore(STORE))}catch(e){tx.abort();db.close();reject(e);return}
      tx.oncomplete=()=>{db.close();resolve(result?.result)};
      tx.onerror=tx.onabort=()=>{db.close();reject(tx.error||new Error('画像保存に失敗しました。'))};
    });
  }
  const get=key=>transaction('readonly',s=>s.get(key));
  const put=entries=>transaction('readwrite',s=>{for(const [key,blob] of entries)s.put(blob,key)});
  function release(){for(const u of urls)URL.revokeObjectURL(u);urls.clear()}
  function preview(img,blob){if(!blob||!img.isConnected)return;const u=URL.createObjectURL(blob);urls.add(u);img.src=u;img.hidden=false}
  function field(label,value,change,placeholder){
    const wrap=document.createElement('label');wrap.textContent=label;
    const input=document.createElement('input');input.type='text';input.value=value||'';input.placeholder=placeholder||'';input.maxLength=500;
    input.addEventListener('input',()=>change(input.value));wrap.append(input);return wrap;
  }
  function button(text,fn){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=text;b.addEventListener('click',fn);return b}
  function draw(){
    release();host.replaceChildren();
    draft.forEach((entry,index)=>{
      const card=document.createElement('div');card.className='ct-image-editor';
      const heading=document.createElement('strong');heading.textContent='参考画像 '+(index+1);card.append(heading);
      const ref=entry.ref;
      card.append(field('画像タイトル',ref.title,v=>ref.title=v,'例：胸部CT 肺野条件'));
      card.append(field('説明（任意）',ref.description,v=>ref.description=v,'画像で確認する点'));
      card.append(field('出典ページURL（任意）',ref.url,v=>ref.url=v,'https://…'));
      card.append(field('画像URL（任意）',ref.imageUrl,v=>ref.imageUrl=v,'https://…'));
      const img=document.createElement('img');img.className='ct-image-preview';img.alt='参考画像のプレビュー';img.hidden=true;card.append(img);
      const choose=(label,camera)=>{
        const input=document.createElement('input');input.type='file';input.accept='image/*';input.hidden=true;
        if(camera)input.setAttribute('capture','environment');
        input.addEventListener('change',()=>{
          const file=input.files?.[0];if(!file)return;
          if(!file.type.startsWith('image/')||file.size>12*1024*1024){alert('12MB以下の画像を選択してください。');input.value='';return}
          entry.file=file;delete ref.localImageId;preview(img,file);
        });
        card.append(button(label,()=>input.click()),input);
      };
      choose('端末の画像を選択',false);choose('カメラで撮影',true);
      card.append(button('この画像を削除',()=>{draft.splice(index,1);draw()}));
      host.append(card);
      if(entry.file)preview(img,entry.file);
      else if(ref.localImageId)get(ref.localImageId).then(b=>preview(img,b)).catch(()=>{});
    });
  }
  function init(){host=document.querySelector('#ctImageEditors');document.querySelector('#addCtImage').addEventListener('click',()=>{draft.push({ref:{}});draw()})}
  function reset(refs=[]){draft=(Array.isArray(refs)?refs:[]).filter(r=>r&&typeof r==='object').map(r=>({ref:{...r}}));draw()}
  async function cleanImage(file){
    const u=URL.createObjectURL(file);
    try{
      const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=()=>no(new Error('画像を開けませんでした。JPEGまたはPNGをお試しください。'));im.src=u});
      const scale=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight));
      const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*scale));c.height=Math.max(1,Math.round(im.naturalHeight*scale));
      const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);
      return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('画像変換に失敗しました。')),'image/jpeg',0.9));
    }finally{URL.revokeObjectURL(u)}
  }
  async function save(){
    const refs=[],entries=[];
    for(const [i,entry] of draft.entries()){
      const ref={...entry.ref};
      for(const k of ['url','imageUrl']){
        if(!ref[k])continue;
        try{const u=new URL(ref[k]);if(u.protocol!=='https:'||u.username||u.password)throw 0;ref[k]=u.href}catch{throw new Error('参考画像 '+(i+1)+' のURLはhttps形式で入力してください。')}
      }
      if(entry.file){const key=id();entries.push([key,await cleanImage(entry.file)]);ref.localImageId=key}
      if(!ref.localImageId&&!ref.url&&!ref.imageUrl&&!ref.title&&!ref.description)continue;
      if(!ref.localImageId&&!ref.url&&!ref.imageUrl)throw new Error('参考画像 '+(i+1)+' に画像かURLを指定してください。');
      ref.title=ref.title||'参考画像 '+(i+1);refs.push(ref);
    }
    if(entries.length)await put(entries);
    return refs;
  }
  async function show(slot){
    try{const b=await get(slot.dataset.localImage);if(!b)throw new Error();
      const im=document.createElement('img'),u=URL.createObjectURL(b);im.alt='院内参考画像';im.src=u;
      slot.replaceChildren(im);slot.addEventListener('toggle',()=>{}, {once:true});
      // Release the temporary URL when the image is removed from the page.
      setTimeout(()=>URL.revokeObjectURL(u),60000);
    }catch{slot.textContent='この端末に画像が見つかりません。画像を含むバックアップを復元してください。'}
  }
  function dataUrl(blob){return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(blob)})}
  async function pack(protocols){
    const keys=new Set(protocols.flatMap(p=>(p.referenceImages||[]).map(r=>r.localImageId).filter(Boolean)));
    const images={};for(const key of keys){const b=await get(key);if(!b)throw new Error('保存画像が見つかりません。');images[key]=await dataUrl(b)}
    return images;
  }
  async function restore(images){
    if(!images||typeof images!=='object')return;
    const entries=[];
    for(const [key,value] of Object.entries(images)){
      if(!/^[a-zA-Z0-9-]{1,100}$/.test(key)||typeof value!=='string'||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value)||value.length>16000000)throw new Error('バックアップの画像形式が不正です。');
      if(await get(key))continue;
      const [type,data]=value.split(','),bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
      entries.push([key,new Blob([bytes],{type:type.slice(5,-7)})]);
    }
    if(entries.length)await put(entries);
  }
  async function cleanup(before,after){
    const keys=ps=>new Set(ps.flatMap(p=>(Array.isArray(p.referenceImages)?p.referenceImages:[]).map(r=>r?.localImageId).filter(Boolean)));
    const old=keys(before),keep=keys(after),removed=[...old].filter(k=>!keep.has(k));
    if(removed.length)await transaction('readwrite',s=>{for(const k of removed)s.delete(k)});
  }
  return {init,reset,save,show,pack,restore,cleanup};
})();
