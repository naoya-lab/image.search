'use strict';

function duplicateProtocols(items){
  const groups=new Map();
  for(const p of items){
    const purpose=norm(p.purpose).split(/[,、\n]/).map(x=>x.trim()).filter(Boolean).sort().join('、');
    if(!purpose)continue;
    const key=JSON.stringify([norm(p.region).trim(),purpose]);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(p);
  }
  return [...groups.values()].filter(group=>group.length>1);
}
function mountDataAudit(){
  const root=$('dataAuditResults'),status=$('dataAuditStatus'),remove=$('removeUnusedImages');
  let candidates=[];
  function node(parent,tag,text){
    const child=document.createElement(tag);if(text)child.textContent=text;parent.append(child);return child;
  }
  const scan=$('scanDataAudit');
  const compareRoot=$('imageBackupComparison');
  const compareFile=$('compareImageBackupFile');
  const previewUrls=new Set();
  function addThumbnail(parent,id,title,src){
    const frame=node(parent,'figure');frame.className='reference-photo';
    const button=node(frame,'button');button.type='button';button.className='secondary';
    button.setAttribute('aria-label',title+'を拡大');
    const img=node(button,'img');img.alt=title;img.loading='lazy';
    if(src)img.src=src;else img.dataset.localImageId=id;
    button.onclick=()=>openReferenceImage(img);
    return img;
  }
  const checked=()=>[...root.querySelectorAll('[data-unused-image]:checked')].map(input=>input.value).filter(id=>candidates.includes(id));
  function addRelinkForm(){
    const form=node(root,'form');form.className='image-audit-fields';
    const target=node(node(form,'label','紐付け先の施設プロトコル'),'select');
    target.add(new Option('選択してください',''));
    for(const p of protocols)target.add(new Option(p.purpose+' · '+p.region+'（'+p.id+'）',p.id));
    const sequence=node(node(form,'label','対応する撮像'),'select');
    const refreshSequence=()=>{
      sequence.replaceChildren(new Option('指定なし（プロトコル全体）',''));
      const p=protocols.find(item=>item.id===target.value);
      if(p)for(const name of new Set(p.sequences.map(sequenceName).filter(Boolean)))sequence.add(new Option(name,name));
    };
    refreshSequence();target.onchange=refreshSequence;
    const title=node(node(form,'label','画像グループのタイトル（任意）'),'input');title.maxLength=160;
    const description=node(node(form,'label','説明（任意）'),'textarea');description.maxLength=600;
    const submit=node(form,'button','選択した画像を再紐付け');submit.type='submit';submit.className='secondary';
    form.onsubmit=async event=>{
      event.preventDefault();
      const ids=checked();
      const p=protocols.find(item=>item.id===target.value);
      if(!ids.length||!p){status.textContent='画像と紐付け先を選んでください。';return;}
      if(!confirm(ids.length+'枚を「'+p.purpose+'」（'+p.id+'）の'+(sequence.value||'プロトコル全体')+'に紐付けますか？'))return;
      let db;submit.disabled=true;
      try{
        db=await openReferenceDb();
        const count=await relinkUnusedImages(db,ids,p.id,sequence.value,title.value,description.value);
        await scan.onclick();
        status.textContent=count+'枚を再紐付けしました。';
      }catch(error){status.textContent=error.message;}
      finally{db?.close();submit.disabled=false;}
    };
  }
  $('compareImageBackup').onclick=()=>compareFile.click();
  compareFile.onchange=async()=>{
    const file=compareFile.files[0];compareFile.value='';
    if(!file)return;
    for(const url of previewUrls)URL.revokeObjectURL(url);
    previewUrls.clear();compareRoot.replaceChildren();
    let db;
    try{
      status.textContent='バックアップと現在の画像参照を比較しています…';
      db=await openReferenceDb();
      const comparison=await compareBackupImageLinks(db,JSON.parse(await file.text()));
      node(compareRoot,'h4','失われた画像参照の候補 '+comparison.rows.length+'件');
      if(comparison.unmatched.length)node(compareRoot,'p','一致する登録ID・撮影部位が確認できないため比較対象外：'+comparison.unmatched.join('／'));
      if(!comparison.rows.length){status.textContent='比較が完了しました。';return;}
      const list=node(compareRoot,'ul');list.className='image-audit-grid';
      for(const [index,row] of comparison.rows.entries()){
        const item=node(list,'li'),src=URL.createObjectURL(row.blob);previewUrls.add(src);
        addThumbnail(item,row.id,row.title,src);
        const label=node(item,'label');
        const input=node(label,'input');input.type='checkbox';input.value=String(index);
        node(label,'span',' '+row.title);
        node(item,'p','紐付け先：'+row.targetName+'（'+row.targetId+'） · '+(row.sequence||'プロトコル全体'));
        if(row.description)node(item,'p',row.description);
      }
      const apply=node(compareRoot,'button','選択した画像参照を復旧');apply.type='button';apply.className='secondary';
      apply.onclick=async()=>{
        const indices=new Set([...list.querySelectorAll('input:checked')].map(input=>Number(input.value)));
        if(!indices.size){status.textContent='復旧する参照を選んでください。';return;}
        if(!confirm(indices.size+'件の画像参照を、表示された施設プロトコルに復旧しますか？'))return;
        let connection;apply.disabled=true;
        try{
          connection=await openReferenceDb();
          const count=await restoreBackupImageLinks(connection,comparison,indices);
          compareRoot.replaceChildren();
          for(const url of previewUrls)URL.revokeObjectURL(url);previewUrls.clear();
          await scan.onclick();
          status.textContent=count+'件の画像参照を復旧しました。';
        }catch(error){status.textContent=error.message;}
        finally{connection?.close();apply.disabled=false;}
      };
      status.textContent='画像と紐付け先を確認し、復旧する参照を選んでください。';
    }catch(error){status.textContent='バックアップを比較できませんでした。'+error.message;}
    finally{db?.close();}
  };
  scan.onclick=async()=>{
    if(scan.disabled)return;
    scan.disabled=true;status.textContent='端末内の画像と参照を点検しています…';
    root.replaceChildren();remove.hidden=true;candidates=[];
    const duplicates=duplicateProtocols(protocols);
    node(root,'h4','重複候補 '+duplicates.length+'組');
    for(const [index,group] of duplicates.entries()){
      const block=node(root,'details');node(block,'summary',index+1+' · '+group[0].purpose+'（'+group[0].region+'）');
      for(const p of group){
        const item=node(block,'section');
        node(item,'h4','登録ID '+p.id);
        node(item,'p','撮像順：'+p.sequences.map(sequenceName).join(' → '));
        node(item,'p','検査目的・説明：'+[firstText([p],clinicalFields),p.explanation,p.details].filter(Boolean).join('／'));
        const list=node(item,'ul');
        p.sequences.forEach((_,i)=>{
          const d=sequenceDetails(p,i);
          node(list,'li',d.label+'：'+(d.fields.map(field=>field[0]).filter(Boolean).join('／')||'個別説明なし'));
        });
        for(const image of normalizeReference(p.reference)?.images||[]){
          node(item,'p','参考画像：'+[image.title,image.description,image.sequence,...localIdsForReference(image),image.url,image.imageUrl].filter(Boolean).join('／'));
        }
        const link=node(item,'a','プロトコルを開く');link.href='#protocol/'+encodeURIComponent(p.id);
      }
    }
    let db;
    try{
      db=await openReferenceDb();
      const result=await mriBackup.inspectImages(db);
      node(root,'h4','画像参照の点検');
      node(root,'p','保存画像 '+result.total+'件 · 未使用候補 '+result.orphaned.length+'件 · 参照先なし '+result.missing.length+'件');
      const list=node(root,'ul');
      for(const id of result.missing){
        const owners=protocols.filter(p=>(normalizeReference(p.reference)?.images||[]).some(image=>localIdsForReference(image).includes(id)));
        const missing=node(list,'li','参照先なし：'+id);
        for(const p of owners){
          const link=node(missing,'a',' '+p.purpose+'（'+p.id+'）');
          link.href='#protocol/'+encodeURIComponent(p.id);
        }
        if(!owners.length)node(missing,'span',' · 下書きまたは旧形式の参照');
      }
      if(result.missing.length)node(root,'p','完全バックアップがある場合は「不足している参考画像を復旧」で画像本体を補えます。');
      if(result.orphaned.length){
        const catalog=await mriBackup.imageCatalog(db);
        const hashes=new Map(),counts=new Map();
        for(const {id,hash} of catalog){
          hashes.set(id,hash);
          if(hash)counts.set(hash,(counts.get(hash)||0)+1);
        }
        const grid=node(root,'ul');grid.className='image-audit-grid';
        for(const id of result.orphaned){
          const item=node(grid,'li');
          addThumbnail(item,id,'未使用候補 '+id);
          const label=node(item,'label');
          const check=node(label,'input');check.type='checkbox';check.value=id;check.dataset.unusedImage='1';
          node(label,'span',' 未使用候補 '+id);
          const hash=hashes.get(id),count=counts.get(hash);
          node(item,'p',hash?(count>1?'完全一致の画像あり（同じ内容 '+count+'件）':'保存領域内で同一データなし'):'画像本体を照合できません');
        }
        addRelinkForm();
        void loadLocalReferenceImages(grid);
      }
      candidates=result.orphaned;
      remove.hidden=!candidates.length||result.missing.length>0;
      status.textContent='点検が完了しました。';
    }catch(error){status.textContent=error.message;}
    finally{db?.close();scan.disabled=false;}
  };
  remove.onclick=async()=>{
    const selected=checked();
    if(!selected.length){status.textContent='整理する候補を選んでください。';return;}
    if(!confirm('選んだ未使用画像 '+selected.length+' 件を整理します。直前の完全バックアップを書き出してから削除しますか？'))return;
    let db;
    remove.disabled=true;
    try{
      db=await openReferenceDb();
      const snapshot=await mriBackup.create(db);
      downloadCompleteBackup(snapshot,'mri-assist-before-image-cleanup.json');
      const count=await mriBackup.removeUnused(db,selected);
      for(const id of selected){
        if(localImageUrls.has(id))URL.revokeObjectURL(localImageUrls.get(id));
        localImageUrls.delete(id);
      }
      root.replaceChildren();remove.hidden=true;
      status.textContent=count+'件を整理しました。';
    }catch(error){status.textContent=error.message;}
    finally{db?.close();remove.disabled=false;}
  };
}
mountDataAudit();
