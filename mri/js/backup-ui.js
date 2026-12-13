'use strict';

const backupExport=document.getElementById('completeExport');
const backupImport=document.getElementById('completeImport');
const backupFile=document.getElementById('completeBackupFile');
const backupStatus=document.getElementById('completeBackupStatus');
function backupBusy(busy){backupExport.disabled=backupImport.disabled=busy;}
function downloadCompleteBackup(snapshot,filename='mri-assist-complete-v1.json'){
  const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot)],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;link.download=filename;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
backupExport.onclick=async()=>{
  backupBusy(true);
  let db;
  try{
    db=await openReferenceDb();
    const snapshot=await mriBackup.create(db);
    downloadCompleteBackup(snapshot);
    backupStatus.textContent='画像本体を含む完全バックアップを書き出しました。';
  }catch(error){backupStatus.textContent=error.message;}
  finally{db?.close();backupBusy(false);}
};
async function restoreCompleteBackup(snapshot){
  const {storage,images}=mriBackup.validate(snapshot);
  if(!confirm('検証済みの施設プロトコル '+(storage['protocols.v1']?.length??0)+' 件と画像 '+images.size+' 枚を復元します。現在の施設プロトコル、下書き、設定、お気に入り、履歴をバックアップの内容に置き換えます。続けますか？'))return;
  const db=await openReferenceDb();
  try{
    const previous=await mriBackup.create(db);
    downloadCompleteBackup(previous,'mri-assist-before-restore.json');
    await mriBackup.restore(db,snapshot);
  }finally{db.close();}
  location.reload();
}
backupImport.onclick=()=>backupFile.click();
backupFile.onchange=async()=>{
  const file=backupFile.files[0];backupFile.value='';
  if(!file)return;
  backupBusy(true);
  try{await restoreCompleteBackup(JSON.parse(await file.text()));}
  catch(error){backupStatus.textContent='復元できませんでした。'+error.message;}
  finally{backupBusy(false);}
};
const recoverButton=document.getElementById('recoverReferenceImages');
const recoverFile=document.getElementById('recoverReferenceFile');
recoverButton.onclick=()=>recoverFile.click();
recoverFile.onchange=async()=>{
  const file=recoverFile.files[0];recoverFile.value='';
  if(!file)return;
  recoverButton.disabled=true;backupBusy(true);
  let db;
  try{
    const snapshot=JSON.parse(await file.text());
    db=await openReferenceDb();
    const result=await mriBackup.recoverImages(db,snapshot);
    await loadLocalReferenceImages(document);
    backupStatus.textContent='不足画像を '+result.recovered+' 枚復旧しました。参照先が未確認の画像は '+result.remaining+' 枚です。';
  }catch(error){backupStatus.textContent='画像を復旧できませんでした。'+error.message;}
  finally{db?.close();backupBusy(false);recoverButton.disabled=false;}
};
