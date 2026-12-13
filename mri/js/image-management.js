'use strict';

function referenceIds(protocol){
  return (normalizeReference(protocol?.reference)?.images||[]).flatMap(localIdsForReference);
}
function withAdditionalReferences(protocol,groups){
  const existing=protocol.reference?.images;
  const old=Array.isArray(existing)&&existing.length?existing:normalizeReference(protocol.reference)?.images||[];
  return {...protocol,reference:{...protocol.reference,images:[...old,...groups]}};
}
function checkReferenceTarget(id){
  const matches=protocols.filter(p=>p.id===id);
  if(matches.length!==1)throw Error('紐付け先の登録が変わりました。再点検してください。');
  if(editingId===id)throw Error('対象プロトコルの編集中です。編集を保存するか終了してから実行してください。');
  return matches[0];
}
function commitImageLinks(next,previous,expected){
  commitVerifiedProtocols(next,previous,saved=>[...expected].every(([id,ids])=>{
    const entry=saved.find(p=>p.id===id);
    const actual=new Set(referenceIds(entry));
    return Boolean(entry)&&ids.every(imageId=>actual.has(imageId));
  }));
  renderProtocols();
}
async function relinkUnusedImages(db,ids,targetId,sequence,title,description){
  const before=localStorage.getItem(STORAGE_KEY);
  const target=checkReferenceTarget(targetId);
  if(sequence&&!target.sequences.some(entry=>sequenceName(entry)===sequence))throw Error('撮像名を再選択してください。');
  const current=await mriBackup.inspectImages(db);
  const orphaned=new Set(current.orphaned);
  const selected=[...new Set(ids)];
  if(!selected.length||selected.some(id=>!orphaned.has(id)))throw Error('画像の参照状態が変わりました。再点検してください。');
  await mriBackup.verifyImages(db,selected);
  const group={title:title.trim()||'再紐付けした参考画像',sequence,description:description.trim(),localImageIds:selected,localImageId:selected[0]};
  const next=protocols.map(p=>p.id===targetId?withAdditionalReferences(p,[group]):p);
  commitImageLinks(next,before,new Map([[targetId,selected]]));
  return selected.length;
}
async function compareBackupImageLinks(db,backup){
  const before=localStorage.getItem(STORAGE_KEY);
  const {storage,images}=mriBackup.validate(backup);
  const current=await mriBackup.imageCatalog(db);
  const currentHashes=new Map(current.filter(row=>row.hash).map(row=>[row.id,row.hash]));
  const archivedHashes=new Map();
  const rows=[],unmatched=[];
  const relevant=(storage['protocols.v1']||[]).filter(p=>referenceIds(p).length);
  for(const archived of relevant){
    const candidates=protocols.filter(p=>p.id===archived.id&&p.region===archived.region);
    if(candidates.length!==1){unmatched.push(archived.purpose||archived.name);continue;}
    const target=candidates[0];
    const hashes=new Set(referenceIds(target).map(id=>currentHashes.get(id)).filter(Boolean));
    const usedIds=new Set(referenceIds(target));
    for(const group of normalizeReference(archived.reference)?.images||[]){
      for(const id of localIdsForReference(group)){
        const blob=images.get(id);
        if(!blob)continue;
        if(!archivedHashes.has(id))archivedHashes.set(id,await mriBackup.imageFingerprint(blob));
        const hash=archivedHashes.get(id);
        if(hashes.has(hash)||usedIds.has(id))continue;
        hashes.add(hash);
        const photo=group.photoDetails.find(item=>item.id===id);
        const sequence=photo?.sequence||group.sequence;
        rows.push({targetId:target.id,targetName:target.purpose,id,blob,title:photo?.title||group.title,
          description:photo?.description||group.description,sequence});
      }
    }
  }
  return {before,rows,unmatched};
}
async function restoreBackupImageLinks(db,comparison,selected){
  if(localStorage.getItem(STORAGE_KEY)!==comparison.before)throw Error('登録内容が変わりました。バックアップを再比較してください。');
  const entries=comparison.rows.filter((_,i)=>selected.has(i));
  if(!entries.length)throw Error('復旧する参照を選んでください。');
  for(const id of new Set(entries.map(row=>row.targetId)))checkReferenceTarget(id);
  const plan=await mriBackup.planImageReuse(db,new Map(entries.map(row=>[row.id,row.blob])));
  await mriBackup.applyImagePlan(db,plan);
  const grouped=new Map(),expected=new Map();
  for(const row of entries){
    const id=plan.ids.get(row.id);
    if(!grouped.has(row.targetId)){grouped.set(row.targetId,[]);expected.set(row.targetId,[]);}
    grouped.get(row.targetId).push({title:row.title,description:row.description,sequence:row.sequence,localImageId:id,localImageIds:[id],
      photoDetails:[{id,title:row.title,description:row.description,sequence:row.sequence}]});
    expected.get(row.targetId).push(id);
  }
  const next=protocols.map(p=>grouped.has(p.id)?withAdditionalReferences(p,grouped.get(p.id)):p);
  commitImageLinks(next,comparison.before,expected);
  return entries.length;
}
