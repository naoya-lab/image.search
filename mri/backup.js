'use strict';

const mriBackup = (() => {
  const keys=['protocols.v1','protocolDraft.v1','workerUrl.v1','slideDataVersion.v1','library.v1','learningProgress.v1','textSize.v1'];
  const prefix='imagingAssistMRI.';
  const format='mri-assist-complete';
  const version=1;
  const isComplete=backup=>backup?.format===format;
  const imageTypes=new Set(['image/jpeg','image/png','image/webp','image/gif','image/avif']);
  const isObject=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
  function visitReferences(value,visit){
    if(Array.isArray(value)){value.forEach(item=>visitReferences(item,visit));return;}
    if(!isObject(value))return;
    for(const key of Object.keys(value)){
      if(key==='localImageId'&&value[key])value[key]=visit(value[key]);
      else if(['localImageIds','draftImageIds'].includes(key)){
        if(!Array.isArray(value[key]))throw Error('画像参照の形式が不正です。');
        value[key]=value[key].map(visit);
      }else if(key==='photoDetails'){
        if(!Array.isArray(value[key]))throw Error('画像説明の形式が不正です。');
        for(const detail of value[key]){if(!isObject(detail))throw Error('画像説明の形式が不正です。');if(detail.id)detail.id=visit(detail.id);}
      }else visitReferences(value[key],visit);
    }
  }
  function validate(backup){
    if(!isObject(backup)||backup.format!==format||backup.version!==version||!isObject(backup.storage)||!Array.isArray(backup.images))throw Error('完全バックアップ v1 の形式が必要です。');
    if(keys.some(key=>!['learningProgress.v1','textSize.v1'].includes(key)&&!Object.hasOwn(backup.storage,key)))throw Error('保存項目が不足しています。');
    const storage={};
    for(const key of keys){
      const value=backup.storage[key]??null;
      if(value===null){storage[key]=null;continue;}
      if(typeof value!=='string')throw Error('保存項目の形式が不正です。');
      if(key==='workerUrl.v1'){
        const url=new URL(value);
        if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw Error('Worker URLが不正です。');
        storage[key]=url.origin;
      }else if(key==='textSize.v1'){
        if(!['14','16','18','20'].includes(value))throw Error('文字サイズの設定が不正です。');
        storage[key]=value;
      }else if(key==='slideDataVersion.v1'){
        if(!/^\d+$/.test(value))throw Error('初期プロトコルのバージョンが不正です。');
        storage[key]=value;
      }else storage[key]=JSON.parse(value);
    }
    const protocols=storage['protocols.v1'],draft=storage['protocolDraft.v1'],library=storage['library.v1'];
    if(protocols!==null&&(!Array.isArray(protocols)||protocols.some(p=>!isObject(p)||typeof (p.purpose||p.name)!=='string'||typeof p.region!=='string'||(p.sequences!=null&&(!Array.isArray(p.sequences)||p.sequences.some(x=>typeof x!=='string'&&(!isObject(x)||!['name','sequenceName','sequence_name','sequence','撮像名'].some(key=>typeof x[key]==='string'&&x[key].trim()))))))))throw Error('施設プロトコルの形式が不正です。');
    if(draft!==null&&(!isObject(draft)||(draft.referenceImages!=null&&!Array.isArray(draft.referenceImages))))throw Error('下書きの形式が不正です。');
    if(library!==null&&(!isObject(library)||['favorites','recent'].some(key=>library[key]!==undefined&&(!Array.isArray(library[key])||library[key].some(x=>!isObject(x)||typeof x.label!=='string'||typeof x.url!=='string'||!/^\.\/(?:index|console|learning|protocol-guide(?:-v2)?)\.html#/.test(x.url))))))throw Error('お気に入り・履歴の形式が不正です。');
    const progress=storage['learningProgress.v1'];
    if(progress!==null&&(!isObject(progress)||['correct','incorrect'].some(key=>!isObject(progress[key])||Object.values(progress[key]).some(value=>!Number.isSafeInteger(value)||value<0))))throw Error('学習履歴の形式が不正です。');
    const images=new Map();
    for(const image of backup.images){
      if(!isObject(image)||typeof image.id!=='string'||!image.id||images.has(image.id)||!imageTypes.has(image.type)||typeof image.data!=='string'||!image.data||image.data.length>30_000_000)throw Error('画像の形式・容量・IDが不正です。');
      const bytes=atob(image.data);
      const signatures={
        'image/jpeg':()=>bytes.startsWith('\xff\xd8\xff'),
        'image/png':()=>bytes.startsWith('\x89PNG\r\n\x1a\n'),
        'image/webp':()=>bytes.startsWith('RIFF')&&bytes.slice(8,12)==='WEBP',
        'image/gif':()=>/^GIF8[79]a/.test(bytes),
        'image/avif':()=>bytes.slice(4,12)==='ftypavif'
      };
      if(!signatures[image.type]())throw Error('画像形式がファイルの内容と一致しません。');
      images.set(image.id,new Blob([Uint8Array.from(bytes,c=>c.charCodeAt(0))],{type:image.type}));
    }
    for(const value of [protocols,draft])visitReferences(value,id=>{
      if(typeof id!=='string'||!images.has(id))throw Error('参照先の画像が見つかりません。');
      return id;
    });
    return {storage,images};
  }
  function transaction(db,mode,run){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('images',mode);
      const result=run(tx.objectStore('images'));
      tx.oncomplete=()=>resolve(result?.result);
      tx.onabort=()=>reject(tx.error||Error('画像保存処理が中断されました。'));
    });
  }
  function readBase64(blob){
    return new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(String(reader.result).split(',')[1]);
      reader.onerror=()=>reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }
  async function create(db,local=localStorage){
    const storage=Object.fromEntries(keys.map(key=>[key,local.getItem(prefix+key)]));
    const records=await transaction(db,'readonly',store=>store.getAll());
    const images=await Promise.all(records.map(async entry=>({id:entry.id,type:entry.blob.type,data:await readBase64(entry.blob)})));
    const result={format,version,storage,images};validate(result);
    return result;
  }
  async function imageFingerprint(blob){
    if(!(blob instanceof Blob)||!blob.size)throw Error('画像本体が空、または保存形式が不正です。');
    const bytes=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
    return [...new Uint8Array(bytes)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
  }
  async function imageCatalog(db){
    const ids=await transaction(db,'readonly',store=>store.getAllKeys());
    const records=[];
    // Keep only hashes in memory. A large library can exceed the available image heap.
    for(const id of ids){
      const record=await transaction(db,'readonly',store=>store.get(id));
      if(!record)continue;
      try{records.push({id,hash:await imageFingerprint(record.blob)});}
      catch{records.push({id,hash:null});}
    }
    return records;
  }
  async function planImageReuse(db,images,id=()=>crypto.randomUUID()){
    const catalog=await imageCatalog(db);
    const byHash=new Map(catalog.filter(row=>row.hash).map(row=>[row.hash,row.id]));
    const existing=new Map(catalog.map(row=>[row.id,row.hash]));
    const taken=new Set(existing.keys()),ids=new Map(),added=[];
    for(const [old,blob] of images){
      const hash=await imageFingerprint(blob);
      let target=existing.get(old)===hash?old:byHash.get(hash);
      if(target===undefined){
        target=id();
        if(taken.has(target))throw Error('画像IDを生成できませんでした。');
        taken.add(target);byHash.set(hash,target);added.push({id:target,blob});
      }
      ids.set(old,target);
    }
    return {ids,added};
  }
  async function verifyImages(db,ids){
    const keys=[...new Set(ids)];
    const records=await Promise.all(keys.map(id=>transaction(db,'readonly',store=>store.get(id))));
    const missing=keys.filter((id,index)=>!(records[index]?.blob instanceof Blob)||!records[index].blob.size);
    if(missing.length)throw Error('参照先の画像本体を確認できません：'+missing.join('、'));
  }
  async function applyImagePlan(db,plan){
    if(plan.added.length)await transaction(db,'readwrite',store=>{for(const record of plan.added)store.add(record);});
    await verifyImages(db,plan.ids.values());
  }
  function remapImageGroups(groups,ids){
    return groups.flatMap(group=>{
      const source=group?.localImageIds;
      if(!Array.isArray(source)||new Set(source.map(id=>ids.get(id))).size===source.length)return [group];
      // Separate photos sharing a body so that their individual captions and order remain visible.
      return [...new Set(source)].map((id,index)=>({...group,
        ...(index?{id:crypto.randomUUID(),url:'',imageUrl:''}:{}),
        localImageId:id,localImageIds:[id],
        draftImageIds:(group.draftImageIds||[]).filter(value=>value===id),
        photoDetails:(group.photoDetails||[]).filter(photo=>photo.id===id)
      }));
    });
  }
  async function restore(db,backup,local=localStorage,id=()=>crypto.randomUUID()){
    const {storage,images}=validate(backup);
    const previous=Object.fromEntries(keys.map(key=>[key,local.getItem(prefix+key)]));
    const plan=await planImageReuse(db,images,id);
    for(const protocol of storage['protocols.v1']||[]){
      if(Array.isArray(protocol.reference?.images))protocol.reference.images=remapImageGroups(protocol.reference.images,plan.ids);
    }
    const draft=storage['protocolDraft.v1'];
    if(Array.isArray(draft?.referenceImages))draft.referenceImages=remapImageGroups(draft.referenceImages,plan.ids);
    for(const key of ['protocols.v1','protocolDraft.v1'])visitReferences(storage[key],old=>plan.ids.get(old));
    await applyImagePlan(db,plan);
    let writing=false;
    try{
      for(const key of keys)if(local.getItem(prefix+key)!==previous[key])throw Error('他の画面で保存内容が変更されました。再度お試しください。');
      writing=true;
      for(const key of keys){
        if(['learningProgress.v1','textSize.v1'].includes(key)&&!Object.hasOwn(backup.storage,key))continue;
        const value=storage[key];
        if(value===null)local.removeItem(prefix+key);
        else local.setItem(prefix+key,['workerUrl.v1','slideDataVersion.v1','textSize.v1'].includes(key)?value:JSON.stringify(value));
      }
    }catch(error){
      // Only roll back values modified by this restore operation.
      if(writing){
        for(const key of keys)local.removeItem(prefix+key);
        for(const key of keys)if(previous[key]!==null)local.setItem(prefix+key,previous[key]);
      }
      await transaction(db,'readwrite',store=>{for(const record of plan.added)store.delete(record.id);});
      throw error;
    }
  }
  function currentReferences(local){
    const result=new Set();
    for(const key of ['protocols.v1','protocolDraft.v1']){
      const value=JSON.parse(local.getItem(prefix+key)||'null');
      if(value!==null&&(key==='protocols.v1'?!Array.isArray(value):!isObject(value)))throw Error('保存データを確認できません。');
      visitReferences(value,id=>{
        if(typeof id!=='string'||!id)throw Error('無効な画像参照です。');
        result.add(id);return id;
      });
    }
    return result;
  }
  // Restore missing Blobs under IDs already used by the current protocols.
  // Only stable protocol IDs and unambiguous, ordered image groups are paired.
  async function recoverImages(db,backup,local=localStorage){
    const {storage,images}=validate(backup);
    const available=new Set(await transaction(db,'readonly',store=>store.getAllKeys()));
    const before=Object.fromEntries(['protocols.v1','protocolDraft.v1'].map(key=>[key,local.getItem(prefix+key)]));
    const referenced=currentReferences(local);
    const aliases=new Map(),ambiguous=new Set();
    function ids(group){
      const entries=Array.isArray(group?.localImageIds)?group.localImageIds.filter(id=>typeof id==='string'&&id):[];
      return [...new Set(entries.length?entries:group?.localImageId?[group.localImageId]:[])];
    }
    const groups=ref=>Array.isArray(ref?.images)&&ref.images.length?ref.images:ids(ref).length?[ref]:[];
    const source=storage['protocols.v1']||[];
    for(const current of JSON.parse(before['protocols.v1']||'[]')){
      if(typeof current.id!=='string'||!current.id)continue;
      const matches=source.filter(p=>p.id===current.id&&p.region===current.region);
      if(matches.length!==1)continue;
      const a=groups(current.reference),b=groups(matches[0].reference);
      if(a.length!==b.length)continue;
      a.forEach((group,index)=>{
        const old=b[index],targets=ids(group),original=ids(old);
        // Require the group label, sequence assignment and photo metadata to match.
        if(group.title!==old.title||(group.sequence||'')!==(old.sequence||'')||targets.length!==original.length)return;
        const meta=(entry,id)=>{const item=entry.photoDetails?.find?.(photo=>photo.id===id);return [item?.title||'',item?.description||'',item?.sequence||''];};
        if(!targets.every((id,i)=>JSON.stringify(meta(group,id))===JSON.stringify(meta(old,original[i]))))return;
        for(const [i,id] of targets.entries()){
          if(aliases.has(id)&&aliases.get(id)!==original[i])ambiguous.add(id);
          else aliases.set(id,original[i]);
        }
      });
    }
    const missing=[...referenced].filter(id=>!available.has(id));
    const entries=missing.flatMap(id=>{
      if(ambiguous.has(id))return [];
      const original=aliases.get(id)||id;
      const blob=images.get(original);
      return blob?[{id,blob}]:[];
    });
    for(const [key,value] of Object.entries(before))if(local.getItem(prefix+key)!==value)throw Error('登録内容が変更されました。もう一度実行してください。');
    if(entries.length)await transaction(db,'readwrite',store=>{for(const item of entries)store.add(item);});
    const result=await inspectImages(db,local);
    return {recovered:entries.length,remaining:result.missing.length};
  }
  async function inspectImages(db,local=localStorage){
    const ids=await transaction(db,'readonly',store=>store.getAllKeys()),referenced=currentReferences(local),available=new Set(ids);
    return {orphaned:ids.filter(id=>!referenced.has(id)),missing:[...referenced].filter(id=>!available.has(id)),total:ids.length};
  }
  function removeUnused(db,requested,local=localStorage){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('images','readwrite'),store=tx.objectStore('images');
      let count=0,error;
      const request=store.getAllKeys();
      request.onsuccess=()=>{
        try{
          const ids=new Set(request.result),referenced=currentReferences(local);
          if(requested.some(id=>referenced.has(id)||!ids.has(id))||[...referenced].some(id=>!ids.has(id)))throw Error('画像参照が変わりました。再点検してください。');
          for(const id of new Set(requested)){store.delete(id);count++;}
        }catch(reason){error=reason;tx.abort();}
      };
      tx.oncomplete=()=>resolve(count);
      tx.onabort=()=>reject(error||tx.error||Error('削除処理が中断されました。'));
    });
  }
  return {isComplete,create,restore,validate,inspectImages,removeUnused,recoverImages,imageFingerprint,imageCatalog,planImageReuse,applyImagePlan,verifyImages};
})();
