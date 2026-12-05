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
  $('scanDataAudit').onclick=async()=>{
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
      for(const id of result.orphaned){
        const label=node(node(list,'li'),'label');
        const check=node(label,'input');check.type='checkbox';check.value=id;check.dataset.unusedImage='1';
        node(label,'span',' 未使用候補 '+id);
      }
      candidates=result.orphaned;
      remove.hidden=!candidates.length||result.missing.length>0;
      status.textContent='点検が完了しました。';
    }catch(error){status.textContent=error.message;}
    finally{db?.close();}
  };
  remove.onclick=async()=>{
    const selected=[...root.querySelectorAll('[data-unused-image]:checked')].map(input=>input.value).filter(id=>candidates.includes(id));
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
