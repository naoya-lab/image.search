'use strict';
const STORAGE_KEY='imagingAssistMRI.protocols.v1', WORKER_KEY='imagingAssistMRI.workerUrl.v1', DRAFT_KEY='imagingAssistMRI.protocolDraft.v1';
const SEED_KEY='imagingAssistMRI.slideDataVersion.v1';

const defaultWorker='https://imaging-assist-normalizer.zshijintian.workers.dev';
const $=id=>document.getElementById(id);
function centerCameraPanel(panel){if(!panel)return;requestAnimationFrame(()=>requestAnimationFrame(()=>panel.scrollIntoView({behavior:'smooth',block:'center',inline:'nearest'})))}
let protocols=loadProtocols(), editingId=null, lastTerms=[], sequenceDraft=[{name:'',explanation:''}];
function loadProtocols(){try{const stored=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');const saved=Array.isArray(stored)?stored.map(x=>({...x,id:x.id||crypto.randomUUID(),purpose:x.purpose||x.name||'',region:x.region||'その他',department:x.department||({'deck-s2-whole-spine-heme':'血液内科','deck-s2-whole-spine-neuro':'神経内科','deck-s2-spine-treatment':'腫瘍放射線科'}[x.id]||''),sequences:Array.isArray(x.sequences)?x.sequences:(Array.isArray(x.keywords)?x.keywords:[]),sequenceExplanations:Array.isArray(x.sequenceExplanations)?x.sequenceExplanations:[],explanation:typeof x.explanation==='string'?x.explanation.slice(0,4000):'',details:x.details||'',reference:normalizeReference(x.reference)})).filter(x=>x.purpose):[];const version=Number(localStorage.getItem(SEED_KEY)||0);if(version<3){const byId=new Map(saved.map(x=>[x.id,x]));DEFAULT_PROTOCOLS.forEach(x=>{if(!byId.has(x.id))byId.set(x.id,x);else if(x.reference){const savedItem=byId.get(x.id),oldRef=savedItem.reference||{};if(!savedItem.reference)byId.set(x.id,{...savedItem,reference:x.reference});else if((x.reference.literatureUrl&&!oldRef.literatureUrl)||(x.reference.literatureTitle&&!oldRef.literatureTitle))byId.set(x.id,{...savedItem,reference:{...oldRef,literatureTitle:oldRef.literatureTitle||x.reference.literatureTitle,literatureUrl:oldRef.literatureUrl||x.reference.literatureUrl}})}});const merged=[...byId.values()];localStorage.setItem(STORAGE_KEY,JSON.stringify(merged));localStorage.setItem(SEED_KEY,'3');return merged}return saved}catch{return DEFAULT_PROTOCOLS}}
function persist(){localStorage.setItem(STORAGE_KEY,JSON.stringify(protocols));renderProtocols()}
function parseSequenceNames(text){const signature=/(?:T[12]\w*|PD\w*|FLAIR|STIR|DWI|DTI|ADC|SWI|SWAN|QSM|MRA|MRV|MRCP|MRU|LAVA|VIBE|FIESTA|CISS|CUBE|SPACE|PROPELLER|SSFSE|FSE|TSE|EPI|IDEAL|VIBRANT|CINE|TOF|ASL|T1強調|T2強調|拡散強調)/i;const out=[];String(text||'').replace(/\r/g,'').split(/[\n\t]+/).forEach(raw=>{const line=raw.trim().replace(/^(?:プロトコル名|プロトコル|撮像プロトコル|シーケンス|撮像シーケンス|Sequence(?:\s+Name)?|Protocol(?:\s+Name)?)\s*[:：]\s*/i,'').replace(/^\s*(?:[•・●▪◦*]|[-–—]|\d+[.．)）])\s*/,'').trim();let parts=[],part='',depth=0;for(const ch of line){if(ch==='('||ch==='（'||ch==='['||ch==='{')depth++;if(depth===0&&/[,，、;；|.．]/.test(ch)){if(part.trim())parts.push(part.trim());part='';continue}part+=ch;if(ch===')'||ch==='）'||ch===']'||ch==='}')depth=Math.max(0,depth-1)}if(part.trim())parts.push(part.trim());parts.forEach(value=>{const name=value.replace(/^(?:プロトコル名|プロトコル|撮像プロトコル|シーケンス|撮像シーケンス|Sequence(?:\s+Name)?|Protocol(?:\s+Name)?)\s*[:：]\s*/i,'').trim();if(name&&signature.test(name)&&!out.some(x=>x.toLocaleLowerCase('ja-JP')===name.toLocaleLowerCase('ja-JP')))out.push(name)})});return out.slice(0,40)}
function appendRecognizedSequences(text){const names=parseSequenceNames(text),known=new Set(sequenceDraft.filter(x=>x.name.trim()).map(x=>x.name.trim().toLocaleLowerCase('ja-JP'))),added=names.filter(name=>!known.has(name.toLocaleLowerCase('ja-JP'))).slice(0,Math.max(0,40-sequenceDraft.filter(x=>x.name.trim()).length));sequenceDraft=[...sequenceDraft.filter(x=>x.name.trim()),...added.map(name=>({name,explanation:''}))];renderSequenceDraft();return added.length}
function updateReferenceSequences(){
  $('referenceSequences').replaceChildren(...sequenceDraft.filter(item=>item.name.trim()).map(item=>{
    const option=document.createElement('option');option.value=item.name.trim();return option;
  }));
}
function renderSequenceDraft(){updateReferenceSequences();const box=$('sequenceList');if(!box)return;if(!sequenceDraft.length)sequenceDraft=[{name:'',explanation:''}];box.innerHTML=sequenceDraft.map((item,i)=>'<div class="sequence-entry" data-sequence-index="'+i+'"><div class="sequence-entry-head"><strong>シーケンス '+(i+1)+'</strong><button class="danger" type="button" data-remove-sequence="'+i+'">削除</button></div><label>シーケンス名</label><input class="field" data-sequence-field="name" maxlength="160" value="'+safe(item.name)+'" placeholder="例：T1Ax"><label>説明</label><textarea class="field" data-sequence-field="explanation" maxlength="2000" placeholder="撮像の目的、画像の特徴など">'+safe(item.explanation)+'</textarea></div>').join('')}
$('sequenceList').addEventListener('input',e=>{const row=e.target.closest('[data-sequence-index]'),field=e.target.dataset.sequenceField;if(!row||!field)return;const item=sequenceDraft[Number(row.dataset.sequenceIndex)];if(item){item[field]=e.target.value;updateReferenceSequences();saveRegistrationDraft()}});
$('sequenceList').addEventListener('click',e=>{const remove=e.target.closest('[data-remove-sequence]');if(!remove)return;sequenceDraft.splice(Number(remove.dataset.removeSequence),1);renderSequenceDraft();saveRegistrationDraft()});
$('addSequence').onclick=()=>{sequenceDraft.push({name:'',explanation:''});renderSequenceDraft();saveRegistrationDraft();$('sequenceList').lastElementChild?.querySelector('[data-sequence-field="name"]')?.focus()};
const REFERENCE_DB='imagingAssistMRI.referenceImages.v1';let referenceImagesDraft=[];const localImageUrls=new Map();
function openReferenceDb(){return new Promise((resolve,reject)=>{const req=indexedDB.open(REFERENCE_DB,1);req.onupgradeneeded=()=>req.result.createObjectStore('images',{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function saveLocalReferenceImage(id,file){const blob=await compressReferenceImage(file);const db=await openReferenceDb();await new Promise((resolve,reject)=>{const tx=db.transaction('images','readwrite');tx.objectStore('images').put({id,blob});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}
async function getLocalReferenceImage(id){const db=await openReferenceDb();const value=await new Promise((resolve,reject)=>{const req=db.transaction('images','readonly').objectStore('images').get(id);req.onsuccess=()=>resolve(req.result?.blob||null);req.onerror=()=>reject(req.error)});db.close();return value}
async function deleteLocalReferenceImage(id){try{const db=await openReferenceDb();await new Promise((resolve,reject)=>{const tx=db.transaction('images','readwrite');tx.objectStore('images').delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close();const url=localImageUrls.get(id);if(url)URL.revokeObjectURL(url);localImageUrls.delete(id)}catch{}}
async function loadLocalReferenceImages(root){for(const img of root.querySelectorAll('img[data-local-image-id]')){img.tabIndex=0;const id=img.dataset.localImageId;try{const blob=await getLocalReferenceImage(id);if(!blob)continue;let url=localImageUrls.get(id);if(!url){url=URL.createObjectURL(blob);localImageUrls.set(id,url)}img.src=url}catch{}}}
function compressReferenceImage(file){return new Promise((resolve,reject)=>{const url=URL.createObjectURL(file),image=new Image();image.onload=()=>{URL.revokeObjectURL(url);const scale=Math.min(1,1800/Math.max(image.naturalWidth,image.naturalHeight)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('圧縮に失敗しました')),'image/jpeg',.88)};image.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('画像を読み込めません'))};image.src=url})}
let referenceCameraStream=null,activeReferenceCameraId=null;
function stopReferenceCamera(){if(referenceCameraStream){referenceCameraStream.getTracks().forEach(track=>track.stop());referenceCameraStream=null}if(activeReferenceCameraId){const row=document.querySelector('[data-reference-id="'+activeReferenceCameraId+'"]');if(row){const video=row.querySelector('.reference-camera-video');if(video)video.srcObject=null;row.querySelector('[data-reference-camera-panel]')?.classList.add('hidden')}}activeReferenceCameraId=null}
async function openReferenceCamera(id){stopReferenceCamera();if(!navigator.mediaDevices?.getUserMedia){alert('このブラウザーではカメラを起動できません。HTTPSで開き、対応ブラウザーをご利用ください。');return}try{const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});const row=document.querySelector('[data-reference-id="'+id+'"]');if(!row||$('settingsPanel').hidden){stream.getTracks().forEach(track=>track.stop());return}referenceCameraStream=stream;activeReferenceCameraId=id;const video=row.querySelector('.reference-camera-video');video.srcObject=stream;const panel=row.querySelector('[data-reference-camera-panel]');panel.classList.remove('hidden');await video.play().catch(()=>{});centerCameraPanel(panel)}catch(err){alert(err.name==='NotAllowedError'?'カメラの使用が許可されませんでした。ブラウザーの設定を確認してください。':'カメラを起動できませんでした。HTTPS接続とカメラ設定を確認してください。')}}
function captureReferenceImage(id){if(activeReferenceCameraId!==id)return;const row=document.querySelector('[data-reference-id="'+id+'"]'),video=row?.querySelector('.reference-camera-video'),item=referenceImagesDraft.find(x=>x.id===id);if(!video?.videoWidth||!item){alert('カメラ映像の準備中です。少し待ってからもう一度押してください。');return}const canvas=document.createElement('canvas');canvas.width=video.videoWidth;canvas.height=video.videoHeight;canvas.getContext('2d').drawImage(video,0,0);canvas.toBlob(blob=>{if(!blob){alert('撮影画像を作成できませんでした。もう一度撮影してください。');return}const imageId=crypto.randomUUID();saveLocalReferenceImage(imageId,blob).then(()=>{item.localImageIds=localIdsForReference(item);item.localImageIds.push(imageId);item.draftImageIds=[...new Set([...(item.draftImageIds||[]),imageId])];stopReferenceCamera();renderReferenceDraft();saveRegistrationDraft()}).catch(()=>{alert('撮影画像を端末内に保存できませんでした。空き容量を確認して再試行してください。');stopReferenceCamera()})},'image/jpeg',.92)}
function renderReferenceDraft(){stopReferenceCamera();const root=$('referenceImageList');root.replaceChildren();referenceImagesDraft.forEach((item,index)=>{item.localImageIds=localIdsForReference(item);const row=document.createElement('div');row.className='reference-entry';row.dataset.referenceId=item.id;row.innerHTML='<div class="reference-entry-head"><b>画像 '+(index+1)+'（'+item.localImageIds.length+'枚）</b><button class="danger" type="button" data-remove-reference="'+safe(item.id)+'">削除</button></div><label class="label">画像タイトル</label><input class="field" data-reference-field="title" maxlength="160" required placeholder="例：冠状断T2脂肪抑制の腱板断裂例"><label class="label">出典ページURL（任意）</label><input class="field" data-reference-field="url" type="url" placeholder="https://…"><label class="label">画像URL（任意）</label><input class="field" data-reference-field="imageUrl" type="url" placeholder="https://…"><label class="label">院内参考画像（任意）</label><button class="secondary reference-pick" type="button" data-open-reference-camera>'+(item.localImageIds.length?'＋この枠に画像を追加（'+item.localImageIds.length+'枚）':'📷 カメラで撮影')+'</button><section class="camera-panel hidden" data-reference-camera-panel><video class="reference-camera-video" autoplay playsinline muted></video><p class="micro">撮影画像はこの枠に追加され、端末内に保存されます。</p><div class="actions"><button class="primary" type="button" data-capture-reference>撮影してこの枠に追加</button><button class="secondary" type="button" data-close-reference-camera>カメラを閉じる</button></div></section><div class="reference-preview'+(item.localImageIds.length?'':' hidden')+'"><div class="reference-preview-gallery"></div><small>'+item.localImageIds.length+'枚をこの枠に登録'+(item.draftImageIds?.length?'予定':'済み')+'です。タップすると拡大表示できます。</small></div>';row.querySelector('[data-reference-field="title"]').value=item.title||'';
const fields=document.createElement('div');
fields.innerHTML='<label>画像の説明<textarea class="field" data-reference-field="description" maxlength="600"></textarea></label><label>対応するシーケンス<input class="field" data-reference-field="sequence" maxlength="160" list="referenceSequences"></label><div class="actions"><button type="button" class="secondary" data-move-reference="-1">上へ</button><button type="button" class="secondary" data-move-reference="1">下へ</button></div>';
fields.querySelector('[data-reference-field="description"]').value=item.description||'';
fields.querySelector('[data-reference-field="sequence"]').value=item.sequence||'';
fields.querySelector('[data-move-reference="-1"]').disabled=index===0;
fields.querySelector('[data-move-reference="1"]').disabled=index===referenceImagesDraft.length-1;
row.querySelector('[data-reference-field="title"]').after(fields);row.querySelector('[data-reference-field="url"]').value=item.url||'';row.querySelector('[data-reference-field="imageUrl"]').value=item.imageUrl||'';const gallery=row.querySelector('.reference-preview-gallery');item.localImageIds.forEach((imageId,imageIndex)=>{const thumb=document.createElement('div');thumb.className='reference-thumb';const img=document.createElement('img');img.dataset.localImageId=imageId;img.alt=(item.title||'院内参考画像')+'（'+(imageIndex+1)+'枚目）';const remove=document.createElement('button');remove.type='button';remove.dataset.removeReferencePhoto=imageId;remove.textContent='削除';remove.setAttribute('aria-label','画像 '+(imageIndex+1)+' を削除');thumb.append(img,remove,referencePhotoFields(item,imageId,imageIndex));gallery.append(thumb)});root.append(row)});loadLocalReferenceImages(root)}
$('addReferenceImage').onclick=()=>{referenceImagesDraft.push({id:crypto.randomUUID(),title:'',url:'',imageUrl:'',file:null,localImageIds:[],draftImageIds:[]});renderReferenceDraft();saveRegistrationDraft()};
$('referenceImageList').addEventListener('input',event=>{
  const row=event.target.closest('.reference-entry');
  const item=row&&referenceImagesDraft.find(entry=>entry.id===row.dataset.referenceId);
  if(!item)return;
  const {referenceField,photoField}=event.target.dataset;
  if(referenceField)item[referenceField]=event.target.value;
  else if(photoField){
    const id=event.target.closest('[data-photo-id]').dataset.photoId;
    const existing=referencePhotoDetails(item);
    const photo=existing.find(detail=>detail.id===id)||{id};
    photo[photoField]=event.target.value;
    item.photoDetails=[...existing.filter(detail=>detail.id!==id),photo];
  } else return;
  saveRegistrationDraft();
});
$('referenceImageList').addEventListener('click',e=>{const photoMove=e.target.closest('[data-move-photo]');
if(photoMove){
  const item=referenceImagesDraft.find(entry=>entry.id===photoMove.closest('.reference-entry').dataset.referenceId);
  const id=photoMove.closest('[data-photo-id]').dataset.photoId;
  const position=item.localImageIds.indexOf(id), next=position+Number(photoMove.dataset.movePhoto);
  if(position>=0&&next>=0&&next<item.localImageIds.length){
    const [photo]=item.localImageIds.splice(position,1);
    item.localImageIds.splice(next,0,photo);
    renderReferenceDraft();
    saveRegistrationDraft();
    const details=[...$('referenceImageList').querySelectorAll('[data-photo-id]')].find(node=>node.dataset.photoId===id);
    details.open=true;details.querySelector('summary').focus();
  }
  return;
}
const move=e.target.closest('[data-move-reference]');
if(move){
  const position=referenceImagesDraft.findIndex(item=>item.id===move.closest('.reference-entry').dataset.referenceId);
  const next=position+Number(move.dataset.moveReference);
  if(position>=0&&next>=0&&next<referenceImagesDraft.length){
    const [item]=referenceImagesDraft.splice(position,1);
    referenceImagesDraft.splice(next,0,item);
    renderReferenceDraft();
    saveRegistrationDraft();
    $('referenceImageList').children[next].querySelector('input')?.focus();
  }
  return;
}
const open=e.target.closest('[data-open-reference-camera]');if(open){openReferenceCamera(open.closest('.reference-entry').dataset.referenceId);return}const capture=e.target.closest('[data-capture-reference]');if(capture){captureReferenceImage(capture.closest('.reference-entry').dataset.referenceId);return}const close=e.target.closest('[data-close-reference-camera]');if(close){stopReferenceCamera();return}const removePhoto=e.target.closest('[data-remove-reference-photo]');if(removePhoto){const row=removePhoto.closest('.reference-entry'),item=referenceImagesDraft.find(x=>x.id===row?.dataset.referenceId),photoId=removePhoto.dataset.removeReferencePhoto;if(item){item.localImageIds=localIdsForReference(item).filter(id=>id!==photoId);item.draftImageIds=(item.draftImageIds||[]).filter(id=>id!==photoId);if(!savedReferenceImageIds().has(photoId))deleteLocalReferenceImage(photoId);renderReferenceDraft();saveRegistrationDraft()}return}const button=e.target.closest('[data-remove-reference]');if(!button)return;const item=referenceImagesDraft.find(x=>x.id===button.dataset.removeReference);if(item?.previewUrl)URL.revokeObjectURL(item.previewUrl);const savedIds=savedReferenceImageIds();localIdsForReference(item).forEach(id=>{if((item?.draftImageIds||[]).includes(id)&&!savedIds.has(id))deleteLocalReferenceImage(id)});referenceImagesDraft=referenceImagesDraft.filter(x=>x.id!==button.dataset.removeReference);renderReferenceDraft();saveRegistrationDraft()});
function safe(v){return String(v||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function norm(v){return String(v||'').normalize('NFKC').toLocaleLowerCase('ja-JP')}
function httpsUrl(v){try{const u=new URL(String(v||''));return u.protocol==='https:'?u.href:''}catch{return''}}
function localIdsForReference(x){const ids=Array.isArray(x?.localImageIds)?x.localImageIds.filter(id=>typeof id==='string'&&id):[];if(!ids.length&&typeof x?.localImageId==='string'&&x.localImageId)ids.push(x.localImageId);return[...new Set(ids)]}
function savedReferenceImageIds(){return new Set(protocols.flatMap(p=>(normalizeReference(p.reference)?.images||[]).flatMap(localIdsForReference)))}
function referencePhotoDetails(group){
  const ids=localIdsForReference(group);
  const details=Array.isArray(group.photoDetails)?group.photoDetails:[];
  return details.filter(photo=>photo&&ids.includes(photo.id)).map(photo=>({
    id:photo.id,title:String(photo.title||'').slice(0,160),
    description:String(photo.description||'').slice(0,600),sequence:String(photo.sequence||'').slice(0,160)
  }));
}
function referencePhotoFields(item,imageId,index){
  const meta=referencePhotoDetails(item).find(photo=>photo.id===imageId)||{};
  const details=document.createElement('details');
  details.className='photo-fields';
  details.innerHTML='<summary>画像 '+(index+1)+' の情報</summary><label>タイトル<input class="field" data-photo-field="title" maxlength="160"></label><label>説明<textarea class="field" data-photo-field="description" maxlength="600"></textarea></label><label>対応シーケンス<input class="field" list="referenceSequences" data-photo-field="sequence" maxlength="160"></label><div class="app-controls"><button type="button" class="secondary" data-move-photo="-1">前へ移動</button><button type="button" class="secondary" data-move-photo="1">後ろへ移動</button></div>';
  details.dataset.photoId=imageId;
  for(const input of details.querySelectorAll('[data-photo-field]'))input.value=meta[input.dataset.photoField]||'';
  details.querySelector('[data-move-photo="-1"]').disabled=index===0;
  details.querySelector('[data-move-photo="1"]').disabled=index===item.localImageIds.length-1;
  return details;
}
function normalizeReference(v){if(!v||typeof v!=='object')return null;const literatureUrl=httpsUrl(v.literatureUrl),rawImages=Array.isArray(v.images)?v.images:((v.url||v.imageUrl||v.localImageId||v.localImageIds)?[{title:v.title,url:v.url,imageUrl:v.imageUrl,localImageId:v.localImageId,localImageIds:v.localImageIds}]:[]),images=rawImages.filter(x=>x&&typeof x==='object').map(x=>{const localImageIds=localIdsForReference(x);return{title:String(x.title||'参考画像').slice(0,160),photoDetails:referencePhotoDetails(x),description:String(x.description||'').slice(0,600),sequence:String(x.sequence||'').slice(0,160),url:httpsUrl(x.url),imageUrl:httpsUrl(x.imageUrl),localImageIds,localImageId:localImageIds[0]||''}}).filter(x=>x.url||x.imageUrl||x.localImageIds.length||x.title);if(!images.length&&!literatureUrl)return null;const first=images[0]||{};return{images,title:first.title||'',url:first.url||first.imageUrl||'',imageUrl:first.imageUrl||'',localImageId:first.localImageId||'',note:String(v.note||'').slice(0,500),literatureTitle:String(v.literatureTitle||'').slice(0,240),literatureUrl}}
function translatePageUrl(url){return'https://translate.google.com/translate?sl=auto&tl=ja&u='+encodeURIComponent(url)}
function totalReferenceImages(ref){return ref.images.reduce((count,item)=>count+localIdsForReference(item).length+Number(Boolean(item.imageUrl)),0)}
function referenceMarkup(v,part){const r=normalizeReference(v);if(!r)return'';const cards=r.images.map((x,i)=>{const localImageIds=localIdsForReference(x),imageTags=localImageIds.map((id,j)=>{
  const meta=x.photoDetails.find(photo=>photo.id===id)||{};
  const title=meta.title||x.title+'（'+(j+1)+'枚目）';
  return '<figure class="reference-photo"><img loading="lazy" data-local-image-id="'+safe(id)+'" alt="'+safe(title)+'"><figcaption>'+safe(title)+(meta.description?'<br>'+safe(meta.description):'')+(meta.sequence?'<br>対応シーケンス：'+safe(meta.sequence):'')+'</figcaption></figure>';
});if(x.imageUrl)imageTags.push('<img tabindex="0" loading="lazy" referrerpolicy="no-referrer" src="'+safe(x.imageUrl)+'" alt="'+safe(x.title)+'">');const gallery=imageTags.length?'<div class="reference-gallery">'+imageTags.map(img=>x.url?'<a href="'+safe(x.url)+'" target="_blank" rel="noopener noreferrer">'+img+'</a>':img).join('')+'</div>':'';return'<section class="reference-card"><b>'+safe(x.title||'参考画像 '+(i+1))+'</b><p>'+(localImageIds.length?'院内参考画像（この端末内・'+localImageIds.length+'枚）':'参考画像')+'</p>'+gallery+(x.description?'<p>'+safe(x.description)+'</p>':'')+(x.sequence?'<p>対応シーケンス：'+safe(x.sequence)+'</p>':'')+(x.url?'<div class="reference-actions"><a class="translate-link" href="'+safe(translatePageUrl(x.url))+'" target="_blank" rel="noopener noreferrer">日本語訳で開く ↗</a><a href="'+safe(x.url)+'" target="_blank" rel="noopener noreferrer">画像出典ページ ↗</a></div><p>翻訳元の言語は自動検出されます。翻訳表示に対応しないページやPDFでは原文を開いてください。</p>':'')+'</section>'}).join('');const literature=r.literatureUrl?'<section class="reference-card"><b>参考文献</b><div class="reference-actions"><a href="'+safe(translatePageUrl(r.literatureUrl))+'" target="_blank" rel="noopener noreferrer">文献を日本語訳で開く ↗</a><a href="'+safe(r.literatureUrl)+'" target="_blank" rel="noopener noreferrer">参考文献（原文） ↗</a></div><p>'+safe(r.literatureTitle||'関連文献')+'</p></section>':'';const note=r.note?'<section class="reference-card"><p>'+safe(r.note)+'</p></section>':'';const compare=totalReferenceImages(r)>1?'<button type="button" class="secondary" data-compare-reference>画像を比較</button>':'';
if(part==='images')return cards?'<details class="protocol-references"><summary>参考画像</summary>'+compare+cards+note+'</details>':'';if(part==='literature')return literature?'<details class="protocol-references"><summary>参考文献</summary>'+literature+'</details>':'';if(!cards&&!literature&&!note)return'';const totalImages=r.images.reduce((n,x)=>n+localIdsForReference(x).length+(x.imageUrl?1:0),0),label=cards?'参考画像を開く（'+totalImages+'枚）':'参考文献を開く';return'<details class="protocol-references"><summary>'+label+'</summary>'+compare+cards+literature+note+(cards?'<p class="micro">参考症例の画像です。施設の承認済み撮像手順・診断の代わりにはなりません。</p>':'')+'</details>'}
function favoriteMarkup(p){
  const item=protocolLibraryItem(p);
  const active=mriLibrary.get('favorites').some(entry=>entry.url===item.url);
  return '<button type="button" class="secondary" data-favorite="'+safe(p.id)+'" aria-pressed="'+active+'">'+(active?'★ お気に入り登録済み':'☆ お気に入りに追加')+'</button>';
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-favorite]');
  const p=button&&protocols.find(item=>item.id===button.dataset.favorite);
  if(!p)return;
  mriLibrary.toggle(protocolLibraryItem(p));
  document.querySelectorAll('[data-favorite]').forEach(node=>{
    if(node.dataset.favorite===p.id)node.outerHTML=favoriteMarkup(p);
  });
});
function sequenceName(value){
  return typeof value==='string'?value:firstText([value],['name','sequenceName','sequence_name','sequence','撮像名']);
}
function firstText(records,keys){
  for(const record of records)for(const key of keys){
    const value=record?.[key];
    if(typeof value==='string'&&value.trim())return value.trim();
  }
  return '';
}
function explanationKey(text){
  return norm(text).replace(/[\s。．.!！]+/g,'');
}
function containsExplanation(text,other){
  return Boolean(explanationKey(other))&&explanationKey(text).includes(explanationKey(other));
}
const clinicalFields=['clinicalPurpose','clinical_purpose','clinicalRationale','clinical_rationale','clinicalReason','clinical_reason','clinicalIndication','clinical_indication','臨床的な検査目的','臨床的になぜこの撮像をするのか','臨床目的'];
const sequenceSections=[
  ['撮像原理',['principle','imagingPrinciple','imaging_principle','撮像原理']],
  ['画像の特徴',['imageCharacteristics','image_characteristics','imageFeatures','image_features','imageAppearance','image_appearance','画像の特徴']],
  ['臨床的になぜこの撮像をするのか',[...clinicalFields,'clinicalRole','clinical_role','purpose']]
];
function renderSequenceList(p){
  if(!p.sequences?.length)return '<h3>撮像構成</h3><p>撮像構成は未登録です。</p>';
  return '<h3>撮像構成</h3><p class="micro">登録順です。実際の撮像順は施設手順を確認してください。</p><ol class="sequence-diagram">'+p.sequences.map((sequence,index)=>{
    const description=p.sequenceExplanations?.[index];
    const records=[sequence,description];
    const legacy=typeof description==='string'?description.trim():firstText(records,['explanation','description']);
    const label=sequenceName(sequence);
    const labeled=Object.create(null);
    const blocks=legacy.split(/(?:^|\n)[\t ]*(撮像原理|画像の特徴|臨床的になぜこの撮像をするのか)[：:]\s*/);
    for(let i=1;i<blocks.length;i+=2)labeled[blocks[i]]=blocks[i+1].trim();
    const values=sequenceSections.map(([heading,keys])=>firstText(records,keys)||labeled[heading]||'');
    const remaining=blocks[0].split(/(?<=。)|\n/).map(text=>text.trim()).filter(text=>
      explanationKey(text)!==explanationKey(label)&&!values.some(value=>containsExplanation(value,text))
    ).join('\n');
    return '<li><details class="protocol-sequence"><summary>'+safe(label)+'</summary><div class="protocol-sequence-body">'+
      sequenceSections.map(([heading],i)=>'<h4>'+heading+'</h4><p>'+safe(values[i]||'未登録')+'</p>').join('')+
      (remaining?'<h4>既存の説明</h4><p>'+safe(remaining)+'</p>':'')+'</div></details></li>';
  }).join('')+'</ol>';
}
function protocolDetail(p){
  const purpose=firstText([p],clinicalFields);
  const examGoal=purpose||p.explanation||p.purpose;
  const supplementary=Array.from(new Set([p.details,purpose?p.explanation:''].filter(value=>
    typeof value==='string'&&value.trim()&&!containsExplanation(examGoal,value)).map(value=>value.trim())));
  return '<h3>臨床的な検査目的</h3><p>'+safe(examGoal)+'</p>'+renderSequenceList(p)+
    '<h3>撮像時の注意点・補足</h3>'+ (supplementary.length?supplementary.map(value=>'<p>'+safe(value)+'</p>').join(''):'<p>施設の承認済み手順を確認してください。</p>')+
    protocolGuideLink(p)+referenceMarkup(p.reference,'images')+referenceMarkup(p.reference,'literature');
}
function protocolGuideLink(p){const guide=DEFAULT_PROTOCOLS.find(d=>d.id===p.id);if(!guide)return'';return'<div class="protocol-guide-link"><a href="./protocol-guide-v2.html#guide-'+safe(guide.id)+'">公開登録時の構成と原理を見る ↗</a></div>'}
function filterFacilityProtocols(){
  const query=norm($('facilityQuery').value.trim());
  const cards=[...$('protocolList').querySelectorAll('[data-protocol]')];
  let count=0;
  for(const [index,card] of cards.entries()){
    const p=protocols[index];
    const words=[p.purpose,p.region,p.department,...p.sequences.map(sequenceName)].map(norm).join(' ');
    card.hidden=!words.includes(query);
    if(!card.hidden)count++;
  }
  $('facilitySearchCount').textContent='表示 '+count+'件 / 登録 '+protocols.length+'件';
}
$('facilityQuery').addEventListener('input',filterFacilityProtocols);
function renderProtocols(){const box=$('protocolList');if(!protocols.length){box.innerHTML='<div class="empty">登録はまだありません。</div>';filterFacilityProtocols();return}box.innerHTML=protocols.map(p=>'<details class="protocol" data-protocol="'+safe(p.id)+'"><summary>'+safe(p.purpose)+' · '+safe(p.region)+' · '+safe(p.department||'診療科未設定')+'</summary><div class="protocol-content">'+protocolDetail(p)+favoriteMarkup(p)+'<button class="secondary" data-edit="'+safe(p.id)+'">編集</button><button class="danger" data-delete="'+safe(p.id)+'">削除</button></div></details>').join('');box.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editProtocol(b.dataset.edit));box.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>deleteProtocol(b.dataset.delete));(box).querySelectorAll('[data-protocol]').forEach(card=>card.addEventListener('toggle',()=>{const p=protocols.find(item=>item.id===card.dataset.protocol);if(card.open&&p)mriLibrary.visit(protocolLibraryItem(p))}));filterFacilityProtocols();loadLocalReferenceImages(box)}
function startNewProtocolFromSearch(text,region,terms=[]){if(!canReplaceDraft())return;clearEdit();setTab('settings');$('facilityEditor').open=true;const unique=[];(Array.isArray(terms)?terms:[]).forEach(x=>{const term=String(x||'').trim();if(term&&!unique.some(y=>norm(y)===norm(term)))unique.push(term)});$('pPurpose').value=unique.join(', ').slice(0,300);const regionOption=[...$('pRegion').options].find(o=>norm(o.value)===norm(region));if(regionOption)$('pRegion').value=regionOption.value;$('protocolImageStatus').textContent=unique.length?'Geminiで抽出した検査目的用語を引き継ぎました。撮像プロトコルなどを入力して保存してください。':'検査目的用語は未抽出です。必要な用語を入力してください。撮像プロトコルなどを登録できます。';saveRegistrationDraft();$('pPurpose').focus()}
let lastSearch=null;
function findCandidates(criteria){
const text=criteria?.text??$('request').value.trim(),region=criteria?.region??$('region').value,requestText=norm(text),regionOnly=!text&&Boolean(region);
if(!text&&!region){$('status').textContent='依頼文か部位を入力してください。';return}
const searchTerms=criteria?.terms??lastTerms;
lastSearch={text,region,terms:searchTerms};
storeRequestSession();
const extracted=searchTerms.map(norm).filter(Boolean);
const scored=protocols.map(p=>{const purposes=String(p.purpose||'').split(/[,、\n]/).map(norm).filter(Boolean);const hits=purposes.filter(term=>requestText.includes(term)||extracted.some(x=>x===term||x.includes(term)||term.includes(x)));const sameRegion=Boolean(region&&norm(p.region)===norm(region));let score=hits.length*3;if(sameRegion)score+=2;return{p,score,hits,sameRegion}}).filter(x=>regionOnly?x.sameRegion:x.hits.length>0).sort((a,b)=>regionOnly?0:b.score-a.score);
const out=$('results');
if(!scored.length){out.className='empty';out.replaceChildren();const message=document.createElement('p');message.textContent=protocols.length?(regionOnly?'選択した部位に登録プロトコルはありません。':'登録した検査目的と一致するものはありません。'):'プロトコルが未登録です。';const add=document.createElement('button');add.type='button';add.className='primary';add.textContent='この検査を新規登録';add.onclick=()=>startNewProtocolFromSearch(text,region,searchTerms);out.append(message,add);$('status').textContent=regionOnly?'部位で検索しました。':'登録した検査目的との一致を検索しました。';return}
out.className='';
out.innerHTML=scored.slice(0,20).map(({p,score})=>'<article class="result" data-result-protocol="'+safe(p.id)+'"><h3>検査目的：'+safe(p.purpose)+'</h3>'+(regionOnly?'':'<span class="meta">一致度 '+score+'</span>')+'<p>撮影部位：'+safe(p.region)+'</p><p>診療科：'+safe(p.department||'未設定')+'</p>'+protocolDetail(p)+favoriteMarkup(p)+'</article>').join('');
loadLocalReferenceImages(out);
out.querySelectorAll('article > details').forEach(detail=>detail.addEventListener('toggle',()=>{
  if(!detail.open)return;
  const p=protocols.find(item=>item.id===detail.parentElement.dataset.resultProtocol);
  if(p)mriLibrary.visit(protocolLibraryItem(p));
}));
const addWrap=document.createElement('div');addWrap.className='new-protocol-action';const addNote=document.createElement('p');addNote.textContent='適したプロトコルが見つからない場合は、検索内容を引き継いで新規登録できます。';const addButton=document.createElement('button');addButton.type='button';addButton.className='secondary';addButton.textContent='適したプロトコルがないため新規登録';addButton.onclick=()=>startNewProtocolFromSearch(text,region,searchTerms);addWrap.append(addNote,addButton);out.append(addWrap);
$('status').textContent=regionOnly?'部位「'+region+'」の候補 '+scored.length+' 件。': '候補 '+scored.length+' 件。検査目的との一致順です。'
}
function canReplaceDraft(){
  saveRegistrationDraft();
  try{return !localStorage.getItem(DRAFT_KEY)||confirm('入力途中の施設プロトコルがあります。現在の下書きを置き換えますか？');}
  catch{return confirm('施設プロトコルの入力欄を置き換えますか？');}
}
function editProtocol(id){const p=protocols.find(x=>x.id===id);if(!p||!canReplaceDraft())return;clearEdit();$('facilityEditor').open=true;editingId=id;$('pPurpose').value=p.purpose;$('pRegion').value=p.region;$('pDepartment').value=p.department||'';sequenceDraft=(p.sequences||[]).map((sequence,i)=>{
  const description=p.sequenceExplanations?.[i];
  return {name:sequenceName(sequence),explanation:typeof description==='string'?description:firstText([description,sequence],['explanation','description']),
    ...(typeof sequence==='object'&&sequence?{sequence}:{}),...(typeof description==='object'&&description?{description}:{})};
});renderSequenceDraft();$('pExplanation').value=p.explanation||'';$('pDetails').value=p.details||'';const ref=normalizeReference(p.reference)||{};referenceImagesDraft=(ref.images||[]).map(x=>({...x,id:crypto.randomUUID(),file:null,localImageIds:localIdsForReference(x),draftImageIds:[]}));$('pLiteratureTitle').value=ref.literatureTitle||'';$('pLiteratureUrl').value=ref.literatureUrl||'';renderReferenceDraft();$('saveProtocol').textContent='変更を保存';$('cancelEdit').classList.remove('hidden');saveRegistrationDraft();$('pPurpose').focus()}
function clearEdit(){editingId=null;const referencedImageIds=savedReferenceImageIds();referenceImagesDraft.forEach(x=>{if(x.previewUrl)URL.revokeObjectURL(x.previewUrl);(x.draftImageIds||[]).forEach(id=>{if(!referencedImageIds.has(id))deleteLocalReferenceImage(id)})});referenceImagesDraft=[];localStorage.removeItem(DRAFT_KEY);$('protocolForm').reset();sequenceDraft=[{name:'',explanation:''}];renderSequenceDraft();renderReferenceDraft();$('protocolImageReviewBox').classList.add('hidden');$('protocolImageReview').value='';$('protocolImageStatus').textContent='';$('saveProtocol').textContent='プロトコルを保存';$('cancelEdit').classList.add('hidden')}
function deleteProtocolImages(p){const ref=normalizeReference(p?.reference),retained=savedReferenceImageIds();(ref?.images||[]).flatMap(localIdsForReference).filter(id=>!retained.has(id)).forEach(deleteLocalReferenceImage)}function deleteProtocol(id){if(!confirm('このプロトコルを削除しますか？'))return;const old=protocols.find(p=>p.id===id);protocols=protocols.filter(p=>p.id!==id);persist();if(old)deleteProtocolImages(old)}
$('protocolForm').addEventListener('input',saveRegistrationDraft);$('protocolForm').addEventListener('change',saveRegistrationDraft);$('protocolForm').addEventListener('submit',async e=>{e.preventDefault();const seqItems=sequenceDraft.filter(x=>x.name.trim());if(!seqItems.length){alert('シーケンスを1つ以上入力してください。');return}const hasNewImages=referenceImagesDraft.some(x=>x.file);if(hasNewImages&&!confirm('院内画像はPACSで匿名化し、施設の許可を得たものですか？画像はこの端末にだけ保存されます。続けますか？'))return;const previousProtocols=protocols.slice(), id=editingId||crypto.randomUUID(),oldProtocol=protocols.find(p=>p.id===id),oldRef=normalizeReference(oldProtocol?.reference),newLocalIds=[];try{const images=[];for(const x of referenceImagesDraft){const title=x.title.trim().slice(0,160),url=httpsUrl(x.url),imageUrl=httpsUrl(x.imageUrl),localImageIds=localIdsForReference(x);if(x.file){const localImageId=crypto.randomUUID();await saveLocalReferenceImage(localImageId,x.file);newLocalIds.push(localImageId);localImageIds.push(localImageId)}if(title||url||imageUrl||localImageIds.length)images.push({title:title||'参考画像',description:x.description,sequence:x.sequence,photoDetails:referencePhotoDetails(x),url,imageUrl,localImageIds,localImageId:localImageIds[0]||''})}const first=images[0]||{},reference=normalizeReference({images,title:first.title,url:first.url||first.imageUrl,imageUrl:first.imageUrl,localImageId:first.localImageId,literatureTitle:$('pLiteratureTitle').value.trim(),literatureUrl:$('pLiteratureUrl').value.trim(),note:oldRef?.note});const item={...oldProtocol,id,purpose:$('pPurpose').value.trim().slice(0,300),region:$('pRegion').value,department:$('pDepartment').value.trim().slice(0,120),sequences:seqItems.map(x=>x.sequence?{...x.sequence,name:x.name.trim()}:x.name.trim()).slice(0,40),sequenceExplanations:seqItems.map(x=>x.description?{...x.description,explanation:x.explanation.trim().slice(0,2000)}:x.explanation.trim().slice(0,2000)).slice(0,40),explanation:$('pExplanation').value.trim().slice(0,4000),details:$('pDetails').value.trim().slice(0,4000),reference};if(editingId)protocols=protocols.map(p=>p.id===editingId?item:p);else protocols.push(item);persist();const retained=new Set(images.flatMap(localIdsForReference));(oldRef?.images||[]).flatMap(localIdsForReference).forEach(id=>{if(!retained.has(id)&&!savedReferenceImageIds().has(id))deleteLocalReferenceImage(id)});clearEdit()}catch(err){protocols=previousProtocols;newLocalIds.forEach(deleteLocalReferenceImage);alert('院内画像を端末に保存できませんでした。画像サイズとブラウザーの空き容量を確認してください。');console.error(err)}});
$('cancelEdit').onclick=clearEdit;
$('deleteAllBtn').onclick=()=>{if(protocols.length&&confirm('登録した施設プロトコルをすべて削除しますか？')){const previous=protocols;protocols=[];persist();previous.forEach(deleteProtocolImages)}};
$('exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify({format:'imaging-assist-mri',version:1,protocols},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='imaging-assist-mri-protocols.json';a.click();URL.revokeObjectURL(a.href)};
$('importBtn').onclick=()=>$('backupInput').click();
$('backupInput').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;try{const obj=JSON.parse(await file.text()),items=Array.isArray(obj)?obj:obj.protocols;if(!Array.isArray(items)||!items.every(p=>p&&typeof (p.purpose||p.name)==='string'&&typeof p.region==='string'))throw Error();if(!confirm(items.length+'件のデータを読み込み、現在の登録に追加しますか？'))return;protocols=[...protocols,...items.map(p=>({...p,id:crypto.randomUUID(),purpose:String(p.purpose||p.name).slice(0,300),region:p.region,department:typeof p.department==='string'?p.department.slice(0,120):'',sequences:Array.isArray(p.sequences)?p.sequences:(Array.isArray(p.keywords)?p.keywords.filter(x=>typeof x==='string').slice(0,40):[]),sequenceExplanations:Array.isArray(p.sequenceExplanations)?p.sequenceExplanations:[],explanation:typeof p.explanation==='string'?p.explanation.slice(0,4000):'',details:typeof p.details==='string'?p.details.slice(0,4000):'',reference:normalizeReference(p.reference)}))];persist();alert('読み込みました。')}catch{alert('形式を確認できませんでした。MRI AssistのバックアップJSONを選んでください。')}};
$('searchBtn').onclick=()=>findCandidates();$('request').addEventListener('input',()=>{lastTerms=[];$('termBox').classList.add('hidden')});
$('clearBtn').onclick=()=>{lastSearch=null;queueMicrotask(storeRequestSession);stopRequestCamera();$('requestOcrText').value='';$('requestOcrReview').classList.add('hidden');$('request').value='';$('region').value='';lastTerms=[];$('results').className='empty';$('results').textContent='依頼内容を入力して検索してください。プロトコル未登録の場合、候補は表示されません。';$('status').textContent='';$('termBox').classList.add('hidden')};
function setTab(which){
  const hash = '#'+which;
  if (location.hash !== hash) history.pushState(null, '', hash);
  renderRoute();
}
function protocolLibraryItem(p){
  return {label:p.purpose+' · '+p.region, url:'./index.html#protocol/'+encodeURIComponent(p.id)};
}
function renderRoute(){
  storeRequestSession();
  const route = location.hash.slice(1) || 'home';
  const protocolRoute = route.startsWith('protocol/');
  const view = protocolRoute ? 'settings' : route;
  $('homePanel').hidden = ['request','settings','favorites','recent'].includes(view);
  $('requestPanel').hidden = view !== 'request';
  $('settingsPanel').hidden = view !== 'settings';
  $('libraryPanel').hidden = view !== 'favorites' && view !== 'recent';
  if (view !== 'request') stopRequestCamera();
  if (view !== 'settings') { stopProtocolCamera(); stopReferenceCamera(); }
  if (!$('libraryPanel').hidden) {
    $('libraryTitle').textContent = view === 'favorites' ? 'お気に入り' : '最近閲覧した項目';
    const links = mriLibrary.get(view).filter(item => /^\.\/(?:index|learning|console|protocol-guide(?:-v2)?)\.html#/.test(item.url));
    $('libraryItems').replaceChildren();
    if (!links.length) $('libraryItems').textContent = '表示する項目がありません。';
    for (const item of links) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.className = 'app-link';
      a.href = item.url;
      a.textContent = item.label;
      p.append(a);
      $('libraryItems').append(p);
    }
  }
  if (protocolRoute) {
    const card = [...$('protocolList').querySelectorAll('[data-protocol]')].find(node => encodeURIComponent(node.dataset.protocol) === route.slice(9));
    if (card) { if(card.hidden){$('facilityQuery').value='';filterFacilityProtocols();}card.open = true; requestAnimationFrame(() => card.scrollIntoView({block:'start'})); }
  } else window.scrollTo(0,0);
}
const workerInput=$('workerUrl');workerInput.value=localStorage.getItem(WORKER_KEY)||defaultWorker;
$('saveWorker').onclick=()=>{try{const u=new URL(workerInput.value);if(!['https:','http:'].includes(u.protocol))throw Error();localStorage.setItem(WORKER_KEY,u.origin);$('workerStatus').textContent='保存しました';}catch{$('workerStatus').textContent='URLを確認してください'}};
function workerBase(){try{return new URL(localStorage.getItem(WORKER_KEY)||defaultWorker).origin}catch{return defaultWorker}}
async function imageToBase64(file){const bytes=new Uint8Array(await file.arrayBuffer());let bin='';for(let i=0;i<bytes.length;i+=0x8000)bin+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(bin)}
let protocolCameraStream=null;
function stopProtocolCamera(){if(protocolCameraStream){protocolCameraStream.getTracks().forEach(track=>track.stop());protocolCameraStream=null}$('protocolCameraVideo').srcObject=null;$('protocolCameraPanel').classList.add('hidden')}
$('readProtocolImage').onclick=async()=>{if(!navigator.mediaDevices?.getUserMedia){$('protocolImageStatus').textContent='このブラウザではアプリ内カメラを使えません。写真を選択してください。';$('protocolImageStatus').className='status error';return}try{stopProtocolCamera();protocolCameraStream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});if($('settingsPanel').hidden){stopProtocolCamera();return;}$('protocolCameraVideo').srcObject=protocolCameraStream;$('protocolCameraPanel').classList.remove('hidden');centerCameraPanel($('protocolCameraPanel'));$('protocolImageStatus').textContent='資料全体が明るく、まっすぐ映るようにしてください。'}catch(err){$('protocolImageStatus').textContent=err.name==='NotAllowedError'?'カメラの使用が許可されませんでした。ブラウザの設定を確認してください。':'カメラを開始できませんでした。写真を選択してください。';$('protocolImageStatus').className='status error'}};
$('stopProtocolCamera').onclick=()=>{stopProtocolCamera();$('protocolImageStatus').textContent='カメラを閉じました。'};
$('takeProtocolPhoto').onclick=()=>{const video=$('protocolCameraVideo');if(!video.videoWidth){$('protocolImageStatus').textContent='カメラ映像の準備中です。少し待ってからもう一度押してください。';$('protocolImageStatus').className='status error';return}const canvas=document.createElement('canvas');canvas.width=video.videoWidth;canvas.height=video.videoHeight;canvas.getContext('2d').drawImage(video,0,0);stopProtocolCamera();canvas.toBlob(blob=>{if(blob)transcribeProtocolImage(blob);else{$('protocolImageStatus').textContent='撮影画像を作成できませんでした。';$('protocolImageStatus').className='status error'}},'image/jpeg',.92)};
$('chooseProtocolImage').onclick=()=>$('protocolImageInput').click();
$('protocolImageInput').onchange=e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;if(!file.type.startsWith('image/')){$('protocolImageStatus').textContent='画像ファイルを選択してください。';$('protocolImageStatus').className='status error';return}if(file.size>15*1024*1024){$('protocolImageStatus').textContent='画像は15 MB以下のものを選択してください。';$('protocolImageStatus').className='status error';return}transcribeProtocolImage(file)};
async function transcribeProtocolImage(image){if(!confirm('施設プロトコル画像をCloudflare Worker経由でGoogle Gemini APIへ送信して文字起こしします。患者情報を含まない施設承認済み資料であることを確認してください。続けますか？'))return;$('protocolImageReviewBox').classList.add('hidden');$('protocolImageStatus').textContent='画像を圧縮してGeminiで文字起こししています…';$('protocolImageStatus').className='status';try{const imageBase64=await compressRequestImage(image);const res=await fetch(workerBase()+'/transcribe-protocol',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({imageBase64,mimeType:'image/jpeg'})});const j=await res.json().catch(()=>({}));if(!res.ok)throw Error(j.error||'AI Workerの応答エラー（'+res.status+'）');if(typeof j.text!=='string'||!j.text.trim())throw Error('Geminiから文字起こし結果が返りませんでした。');$('protocolImageReview').value=j.text.trim();$('protocolImageReviewBox').classList.remove('hidden');if($('protocolImageTarget').value==='pSequences'){const added=appendRecognizedSequences(j.text.trim());$('protocolImageStatus').textContent=added?'文字起こし完了。シーケンス名を'+added+'件、入力欄へ追加しました。読み取り結果と合わせて確認してください。':'文字起こし完了。シーケンス名を自動判定できませんでした。読み取り結果を修正し「確認した内容を反映」を押してください。'}else $('protocolImageStatus').textContent='文字起こし結果を確認・修正してから登録欄へ反映してください。'}catch(err){$('protocolImageStatus').textContent=err.message||'Gemini文字起こしに失敗しました。Worker設定を確認してください。';$('protocolImageStatus').className='status error'}};
const purposeCategoryLabels={symptom:'症状',disease:'病名・病態',injury:'外傷',anatomy:'解剖部位',exam_purpose:'検査目的',other:'その他'};
function renderProtocolPurposeTerms(terms){const box=$('protocolPurposeTermReview'),list=$('protocolPurposeTermChoices');list.replaceChildren();if(!terms.length){const p=document.createElement('p');p.className='micro';p.textContent='検査目的・検索語の候補は見つかりませんでした。読み取り結果を確認・修正して再度お試しください。';list.appendChild(p)}else{terms.forEach(term=>{const label=document.createElement('label');label.className='term-option';const check=document.createElement('input');check.type='checkbox';check.value=term.canonicalTerm;const text=document.createElement('span');const source=term.sourcePhrase&&term.sourcePhrase!==term.canonicalTerm?'（原文：'+term.sourcePhrase+'）':'';const category=purposeCategoryLabels[term.category]||'その他';text.textContent=term.canonicalTerm+source+' · '+category;label.append(check,text);list.appendChild(label)})}box.classList.remove('hidden');const button=$('addProtocolPurposeTerms');button.disabled=!terms.length}
$('extractProtocolPurposeTerms').onclick=async()=>{const text=$('protocolImageReview').value.trim();if(!text){$('protocolImageStatus').textContent='先に文字起こし結果を入力してください。';$('protocolImageStatus').className='status error';return}if(text.length>4000){$('protocolImageStatus').textContent='抽出に使う文章は4000文字以内にしてください。';$('protocolImageStatus').className='status error';return}if(!confirm('文字起こし結果をCloudflare Worker経由でGeminiへ送信し、明記された検査目的・症状・病名・部位の用語候補を抽出します。患者情報を含まないことを確認してください。続けますか？'))return;$('protocolPurposeTermReview').classList.add('hidden');$('protocolImageStatus').textContent='Geminiで検査目的・検索語を抽出しています…';$('protocolImageStatus').className='status';try{const res=await fetch(workerBase()+'/extract-terms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text})});const j=await res.json().catch(()=>({}));if(!res.ok)throw Error(j.error||'AI Workerの応答エラー（'+res.status+'）');const terms=Array.isArray(j.terms)?j.terms.filter(x=>x&&typeof x.canonicalTerm==='string'&&x.canonicalTerm.trim()):[];const splitPurpose=value=>String(value||'').split(/[,、;；\n]/).map(x=>norm(x.trim())).filter(Boolean);const registered=new Set(protocols.flatMap(p=>splitPurpose(p.purpose)));splitPurpose($('pPurpose').value).forEach(x=>registered.add(x));const fresh=terms.filter(x=>!registered.has(norm(x.canonicalTerm.trim())));const skipped=terms.length-fresh.length;renderProtocolPurposeTerms(fresh);$('protocolImageStatus').textContent=fresh.length?(skipped?'登録済みの候補 '+skipped+' 件を除外しました。新しい候補を確認して選択してください。':'抽出候補を表示しました。内容を確認し、必要な語を選んでください。'):skipped?'抽出候補はすべて登録済みのため除外しました。':'該当する用語候補はありませんでした。'}catch(err){$('protocolImageStatus').textContent=err.message||'Geminiでの用語抽出に失敗しました。';$('protocolImageStatus').className='status error'}};
$('protocolPurposeTermChoices').onchange=()=>{$('addProtocolPurposeTerms').disabled=!$('protocolPurposeTermChoices').querySelector('input[type="checkbox"]:checked')};
$('addProtocolPurposeTerms').onclick=()=>{const selected=[...$('protocolPurposeTermChoices').querySelectorAll('input[type="checkbox"]:checked')].map(x=>x.value.trim()).filter(Boolean);if(!selected.length){$('protocolImageStatus').textContent='追加する用語を選択してください。';return}const current=$('pPurpose').value.trim(),parts=current.split(/[,、\n]/).map(x=>x.trim()).filter(Boolean),seen=new Set(parts.map(norm));const additions=selected.filter(x=>!seen.has(norm(x)));const next=[...parts,...additions].join(', ');if(next.length>300){$('protocolImageStatus').textContent='検査目的欄は300文字までです。追加する語を減らしてください。';$('protocolImageStatus').className='status error';return}$('pPurpose').value=next;$('protocolPurposeTermReview').classList.add('hidden');$('protocolImageStatus').textContent=additions.length?'選択した用語を検査目的・検索語へ追加しました。重複語は省きました。':'選択した用語はすでに登録されています。'};
$('closeProtocolPurposeTerms').onclick=()=>$('protocolPurposeTermReview').classList.add('hidden');
$('protocolImageReview').addEventListener('input',()=>{$('protocolPurposeTermReview').classList.add('hidden')});
$('applyProtocolImageText').onclick=()=>{const text=$('protocolImageReview').value.trim(),target=$('protocolImageTarget').value;if(!text){$('protocolImageStatus').textContent='反映する文字がありません。';return}if(target==='pPurpose')$('pPurpose').value=[$('pPurpose').value.trim(),text].filter(Boolean).join(', ');else if(target==='pSequences'){const added=appendRecognizedSequences(text);$('protocolImageStatus').textContent=added?added+'件のシーケンス名を追加しました。内容を確認してください。':'追加できる新しいシーケンス名はありません。読み取り結果を修正して再度反映できます。';$('protocolImageStatus').className='status';return}else if(target==='pDepartment')$('pDepartment').value=text.slice(0,120);else if(target==='pDetails')$('pDetails').value=[$('pDetails').value.trim(),text].filter(Boolean).join('\n');else{const option=[...$('pRegion').options].find(o=>norm(o.value)===norm(text));if(option)$('pRegion').value=option.value;else{$('pDetails').value=[$('pDetails').value.trim(),'画像から読み取った部位候補：'+text].filter(Boolean).join('\n');$('protocolImageStatus').textContent='部位候補は登録選択肢と一致しないため、メモ欄へ追加しました。部位は選択欄で確認してください。';return}}$('protocolImageStatus').textContent='選択した欄へ追加しました。内容を確認し、必要なら手修正してください。'};
let requestCameraStream=null;
function stopRequestCamera(){if(requestCameraStream){requestCameraStream.getTracks().forEach(track=>track.stop());requestCameraStream=null}$('requestCameraVideo').srcObject=null;$('requestCameraPanel').classList.add('hidden')}
$('cameraBtn').onclick=async()=>{if(!navigator.mediaDevices?.getUserMedia){$('status').textContent='このブラウザではカメラを使えません。写真を選択してください。';$('status').className='status error';return}try{stopRequestCamera();requestCameraStream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});if($('requestPanel').hidden){stopRequestCamera();return;}$('requestCameraVideo').srcObject=requestCameraStream;$('requestCameraPanel').classList.remove('hidden');centerCameraPanel($('requestCameraPanel'));$('status').textContent='依頼文が明るく、まっすぐ映るようにしてください。'}catch(err){$('status').textContent=err.name==='NotAllowedError'?'カメラの使用が許可されませんでした。ブラウザの設定を確認してください。':'カメラを開始できませんでした。写真を選択してください。';$('status').className='status error'}};
$('stopRequestCamera').onclick=()=>{stopRequestCamera();$('status').textContent='カメラを閉じました。'};
$('takeRequestPhoto').onclick=()=>{const video=$('requestCameraVideo');if(!video.videoWidth){$('status').textContent='カメラ映像の準備中です。少し待ってからもう一度押してください。';$('status').className='status error';return}const canvas=document.createElement('canvas');canvas.width=video.videoWidth;canvas.height=video.videoHeight;canvas.getContext('2d').drawImage(video,0,0);stopRequestCamera();canvas.toBlob(blob=>{if(blob)transcribeRequestImage(blob);else{$('status').textContent='撮影画像を作成できませんでした。';$('status').className='status error'}},'image/jpeg',.92)};
$('chooseRequestPhoto').onclick=()=>$('imageInput').click();
$('imageInput').onchange=e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;if(!file.type.startsWith('image/')){$('status').textContent='画像ファイルを選択してください。';$('status').className='status error';return}if(file.size>15*1024*1024){$('status').textContent='画像は15 MB以下のものを選択してください。';$('status').className='status error';return}transcribeRequestImage(file)};
function compressRequestImage(image){return new Promise((resolve,reject)=>{const url=URL.createObjectURL(image),source=new Image();source.onload=()=>{URL.revokeObjectURL(url);const scale=Math.min(1,2200/Math.max(source.naturalWidth,source.naturalHeight));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(source.naturalWidth*scale));canvas.height=Math.max(1,Math.round(source.naturalHeight*scale));canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);let dataUrl=canvas.toDataURL('image/jpeg',.88);if(dataUrl.length>4_000_000)dataUrl=canvas.toDataURL('image/jpeg',.72);if(dataUrl.length>4_000_000){reject(new Error('画像を十分に圧縮できませんでした。写真を切り抜いてから再試行してください。'));return}resolve(dataUrl.split(',')[1])};source.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('画像を開けませんでした。別の写真を選んでください。'))};source.src=url})}
async function transcribeRequestImage(image){if(!confirm('画像をWorkerとGeminiへ送信します。架空の画像、または施設手順に沿って患者識別情報を完全に除去した画像だけ送信できます。画像全体を確認済みですか？'))return;$('requestOcrReview').classList.add('hidden');$('status').textContent='画像を圧縮してGeminiで文字起こししています…';$('status').className='status';try{const imageBase64=await compressRequestImage(image);const res=await fetch(workerBase()+'/transcribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({imageBase64,mimeType:'image/jpeg'})});const j=await res.json().catch(()=>({}));if(!res.ok)throw Error(j.error||'AI Workerの応答エラー（'+res.status+'）');if(typeof j.text!=='string'||!j.text.trim())throw Error('Geminiから文字起こし結果が返りませんでした。');$('requestOcrText').value=j.text.trim();$('requestOcrReview').classList.remove('hidden');$('status').textContent='Geminiの結果を確認・修正してください。依頼文への反映はまだ行われていません。';$('requestOcrText').focus()}catch(err){$('status').textContent=err.message||'Gemini文字起こしに失敗しました。Worker設定を確認してください。';$('status').className='status error'}}
$('applyRequestOcr').onclick=()=>{const recognized=$('requestOcrText').value.trim();if(!recognized){$('status').textContent='読み取り結果が空です。';$('status').className='status error';return}$('request').value=$('request').value.trim()?$('request').value.trim()+'\n'+recognized:recognized;$('request').dispatchEvent(new Event('input',{bubbles:true}));$('requestOcrReview').classList.add('hidden');$('request').focus();$('status').textContent='確認済みの読み取り結果を依頼文へ反映しました。候補を確認してください。'};
$('discardRequestOcr').onclick=()=>{$('requestOcrText').value='';$('requestOcrReview').classList.add('hidden');$('status').textContent='読み取り結果を破棄しました。'};
$('extractBtn').onclick=async()=>{const text=$('request').value.trim();if(!text){$('status').textContent='先に依頼文を入力してください。';return}if(!confirm('依頼文をCloudflare Worker経由でGeminiへ送信し、用語を抽出します。患者氏名・IDなどが含まれていないことを確認してください。続けますか？'))return;try{$('status').textContent='Geminiで用語を抽出中…';const res=await fetch(workerBase()+'/extract-terms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text})});const j=await res.json();if(!res.ok)throw Error(j.error||'用語抽出に失敗しました');lastTerms=(j.terms||[]).map(x=>x.canonicalTerm).filter(Boolean);const box=$('termBox');box.classList.remove('hidden');box.innerHTML='<p class="micro">抽出語（検索に使用）：'+safe(lastTerms.join('、')||'なし')+'</p><button type="button" class="primary" id="searchWithTerms">抽出語で登録プロトコルを検索</button>'; $('searchWithTerms').onclick=()=>findCandidates();storeRequestSession();$('status').textContent='抽出語を確認してください。自動診断は行いません。'}catch(err){$('status').textContent=err.message||'通信に失敗しました';$('status').className='status error'}};
function saveRegistrationDraft(){try{const draft={editingId,purpose:$('pPurpose').value,region:$('pRegion').value,department:$('pDepartment').value,sequenceDraft:sequenceDraft.map(x=>({...x,name:x.name||'',explanation:x.explanation||''})),explanation:$('pExplanation').value,details:$('pDetails').value,literatureTitle:$('pLiteratureTitle').value,literatureUrl:$('pLiteratureUrl').value,referenceImages:referenceImagesDraft.map(x=>({id:x.id,title:x.title||'',description:x.description||'',sequence:x.sequence||'',photoDetails:referencePhotoDetails(x),url:x.url||'',imageUrl:x.imageUrl||'',localImageIds:localIdsForReference(x),draftImageIds:x.draftImageIds||[]}))};if(!draft.purpose.trim()&&!draft.department.trim()&&!draft.explanation.trim()&&!draft.details.trim()&&!draft.sequenceDraft.some(x=>x.name.trim()||x.explanation.trim())&&!draft.referenceImages.length&&!draft.literatureTitle.trim()&&!draft.literatureUrl.trim()&&!draft.editingId){localStorage.removeItem(DRAFT_KEY);return}localStorage.setItem(DRAFT_KEY,JSON.stringify(draft));const status=$('draftStatus');if(status)status.textContent='入力内容をこの端末に自動保存しています';}catch(err){const status=$('draftStatus');if(status)status.textContent='自動保存できませんでした。ブラウザーの空き容量を確認してください。'}}
function restoreRegistrationDraft(){try{const draft=JSON.parse(localStorage.getItem(DRAFT_KEY)||'null');if(!draft||typeof draft!=='object')return false;editingId=typeof draft.editingId==='string'&&protocols.some(p=>p.id===draft.editingId)?draft.editingId:null;$('pPurpose').value=typeof draft.purpose==='string'?draft.purpose.slice(0,300):'';$('pRegion').value=[...$('pRegion').options].some(o=>o.value===draft.region)?draft.region:$('pRegion').value;$('pDepartment').value=typeof draft.department==='string'?draft.department.slice(0,120):'';sequenceDraft=Array.isArray(draft.sequenceDraft)?draft.sequenceDraft.slice(0,40).map(x=>({...x,name:typeof x?.name==='string'?x.name.slice(0,160):'',explanation:typeof x?.explanation==='string'?x.explanation.slice(0,2000):''})):[{name:'',explanation:''}];if(!sequenceDraft.length)sequenceDraft=[{name:'',explanation:''}];$('pExplanation').value=typeof draft.explanation==='string'?draft.explanation.slice(0,4000):'';$('pDetails').value=typeof draft.details==='string'?draft.details.slice(0,4000):'';$('pLiteratureTitle').value=typeof draft.literatureTitle==='string'?draft.literatureTitle.slice(0,240):'';$('pLiteratureUrl').value=typeof draft.literatureUrl==='string'?draft.literatureUrl.slice(0,500):'';referenceImagesDraft=Array.isArray(draft.referenceImages)?draft.referenceImages.slice(0,20).map(x=>({id:typeof x?.id==='string'?x.id:crypto.randomUUID(),title:typeof x?.title==='string'?x.title.slice(0,160):'',photoDetails:referencePhotoDetails(x),description:typeof x.description==='string'?x.description.slice(0,600):'',sequence:typeof x.sequence==='string'?x.sequence.slice(0,160):'',url:typeof x?.url==='string'?x.url:'',imageUrl:typeof x?.imageUrl==='string'?x.imageUrl:'',file:null,localImageIds:Array.isArray(x?.localImageIds)?x.localImageIds.filter(id=>typeof id==='string'):(typeof x?.localImageId==='string'&&x.localImageId?[x.localImageId]:[]),draftImageIds:Array.isArray(x?.draftImageIds)?x.draftImageIds.filter(id=>typeof id==='string'):(x?.draftImage&&typeof x?.localImageId==='string'?[x.localImageId]:[])})):[];renderSequenceDraft();renderReferenceDraft();$('saveProtocol').textContent=editingId?'変更を保存':'プロトコルを保存';$('cancelEdit').classList.toggle('hidden',!editingId);const status=$('draftStatus');if(status)status.textContent='前回の入力途中の内容を復元しました。続きから登録できます。';$('facilityEditor').open=true;return true}catch{return false}}
restoreRegistrationDraft();let lastOpenedReferenceImage=null;
function openReferenceImage(img){
  if(!img?.currentSrc&&!img?.getAttribute('src'))return;
  const box=$('imageLightbox');
  lastOpenedReferenceImage=img;
  $('imageComparePanel').hidden=true;
  $('imageSinglePanel').hidden=false;
  $('imageZoom').value=1;
  $('imageLightboxImage').style.width='';
  $('imageLightboxImage').src=img.currentSrc||img.src;
  $('imageLightboxImage').alt=img.alt;
  $('imageLightboxCaption').textContent=img.alt||'参考画像';
  if(!box.open)box.showModal();
}
function compareReferenceImages(button){
  const images=[...button.closest('details').querySelectorAll('.reference-gallery img')].filter(img=>img.currentSrc||img.getAttribute('src'));
  if(images.length<2){alert('比較する画像の読み込み後にお試しください。');return;}
  lastOpenedReferenceImage=button;
  $('imageSinglePanel').hidden=true;
  $('imageComparePanel').hidden=false;
  for(const [index,side] of ['A','B'].entries()){
    const select=$('compareSelect'+side), output=$('compareImage'+side);
    select.replaceChildren(...images.map((img,i)=>new Option((i+1)+' · '+img.alt,String(i))));
    select.value=index;
    select.onchange=()=>{
      const img=images[Number(select.value)];
      output.src=img.currentSrc||img.src;
      output.alt=img.alt;
    };
    select.onchange();
  }
  $('imageLightbox').showModal();
}
$('closeImageLightbox').onclick=()=>$('imageLightbox').close();
$('imageLightbox').addEventListener('close',()=>{
  for(const id of ['imageLightboxImage','compareImageA','compareImageB'])$(id).removeAttribute('src');
  lastOpenedReferenceImage?.focus();
  lastOpenedReferenceImage=null;
});
$('imageZoom').oninput=()=>{$('imageLightboxImage').style.width=($('imageZoom').value*100)+'%';};
document.addEventListener('click',event=>{
  const compare=event.target.closest('[data-compare-reference]');
  if(compare){compareReferenceImages(compare);return;}
  const img=event.target.closest('.reference-card img,.reference-thumb img');
  if(img){event.preventDefault();openReferenceImage(img);}
});
document.addEventListener('keydown',event=>{
  if(['Enter',' '].includes(event.key)&&event.target.matches('img[data-local-image-id],.reference-card img')){
    event.preventDefault();openReferenceImage(event.target);
  }
});
function storeRequestSession(){
  try{
    sessionStorage.setItem('imagingAssistMRI.requestSession.v1', JSON.stringify({
      text:$('request').value,region:$('region').value,terms:lastTerms,search:lastSearch,
      ocr:$('requestOcrText').value,review:!$('requestOcrReview').classList.contains('hidden')
    }));
  }catch{/* In-memory navigation remains available. */}
}
function restoreRequestSession(){
  try{
    const saved=JSON.parse(sessionStorage.getItem('imagingAssistMRI.requestSession.v1')||'null');
    if(!saved)return;
    $('request').value=saved.text||'';
    $('region').value=saved.region||'';
    $('requestOcrText').value=saved.ocr||'';
    $('requestOcrReview').classList.toggle('hidden',!saved.review);
    lastTerms=Array.isArray(saved.terms)?saved.terms:[];
    if(lastTerms.length){
      const paragraph=document.createElement('p');
      paragraph.className='micro';
      paragraph.textContent='抽出語（検索に使用）：'+lastTerms.join('、');
      $('termBox').replaceChildren(paragraph);
      $('termBox').classList.remove('hidden');
    }
    if(saved.search)findCandidates(saved.search);
  }catch{/* Ignore an unreadable session. */}
}
$('requestPanel').addEventListener('input',storeRequestSession);
$('requestPanel').addEventListener('change',storeRequestSession);
window.addEventListener('pagehide',storeRequestSession);
renderReferenceDraft();renderSequenceDraft();renderProtocols();
restoreRequestSession();

window.addEventListener('hashchange',renderRoute);
window.addEventListener('popstate',renderRoute);
renderRoute();
