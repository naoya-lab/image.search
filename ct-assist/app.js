
    // Prototype keyword matching only: this is not a diagnostic or protocol decision engine.
    'use strict';
    const request = document.querySelector('#request'), modality = document.querySelector('#modality'), region = document.querySelector('#region');
    const statusEl=document.querySelector('#scanStatus'), cameraPanel=document.querySelector('#cameraPanel'), video=document.querySelector('#cameraVideo'), ocrReview=document.querySelector('#ocrReview'), ocrText=document.querySelector('#ocrText');
    const aiEndpoint=document.querySelector('#aiEndpoint'), aiOptions=document.querySelector('#aiOptions'), aiReview=document.querySelector('#aiReview');
    const AI_ENDPOINT_KEY='imaging-assist-ai-endpoint-v1';
    let cameraStream=null, aiSuggestions=[], acceptedAiTerms=[], primaryOcrText='', alternateOcrText='', primaryOcrConfidence=0, alternateOcrConfidence=0, showingAlternateOcr=false;
    try{aiEndpoint.value=localStorage.getItem(AI_ENDPOINT_KEY)||''}catch{}
    const allowedCanonicalTerms=[...new Set(ctRules.flatMap(rule=>rule.trigger.flat()))];
    const keywordSearch=document.querySelector('#keywordSearch'), keywordRowContainer=document.querySelector('#keywordRows'), keywordList=document.querySelector('#keywordList');
    let activeKeywordRow='すべて';
    function renderKeywordPicker(){
      const query=normalizedText(keywordSearch.value.trim());
      keywordRowContainer.replaceChildren();
      ['すべて',...Object.keys(keywordRows)].forEach(row=>{
        const count=row==='すべて'?allowedCanonicalTerms.length:keywordRows[row].length;
        const button=document.createElement('button');button.type='button';button.className='keyword-row';button.textContent=(row==='すべて'?'すべて ':row+' ')+count;button.setAttribute('aria-pressed',String(activeKeywordRow===row));button.disabled=count===0;
        button.addEventListener('click',()=>{activeKeywordRow=row;renderKeywordPicker()});keywordRowContainer.append(button);
      });
      keywordList.replaceChildren();
      const visibleRows=activeKeywordRow==='すべて'?Object.keys(keywordRows):[activeKeywordRow];
      let visibleCount=0;
      visibleRows.forEach(row=>{
        const matches=keywordRows[row].filter(term=>!query||normalizedText(term).includes(query));
        if(!matches.length)return;
        visibleCount+=matches.length;
        const heading=document.createElement('div');heading.className='keyword-group-title';heading.textContent=row;keywordList.append(heading);
        matches.forEach(term=>{const button=document.createElement('button');button.type='button';button.className='keyword-term';button.textContent=term;button.setAttribute('aria-label','「'+term+'」を依頼文に追加');button.addEventListener('click',()=>addKeywordToRequest(term));keywordList.append(button)});
      });
      if(!visibleCount){const empty=document.createElement('p');empty.className='keyword-empty';empty.textContent='該当する登録語はありません。';keywordList.append(empty)}
    }
    function addKeywordToRequest(term){
      const current=request.value.trim();
      if(normalizedText(current).includes(normalizedText(term))){setScanStatus('「'+term+'」はすでに依頼文に含まれています。');request.focus();return}
      request.value=current?current+'\n'+term:term;
      request.dispatchEvent(new Event('input',{bubbles:true}));
      request.focus();request.setSelectionRange(request.value.length,request.value.length);
      setScanStatus('「'+term+'」を依頼文に追加しました。');
    }
    keywordSearch.addEventListener('input',renderKeywordPicker);
    renderKeywordPicker();
    function setScanStatus(message,error=false){statusEl.textContent=message;statusEl.classList.toggle('error',error)}
    function stopCamera(){if(cameraStream){cameraStream.getTracks().forEach(track=>track.stop());cameraStream=null}video.srcObject=null;cameraPanel.classList.add('hidden')}
    async function startCamera(){
      if(!navigator.mediaDevices?.getUserMedia){setScanStatus('このブラウザではカメラを使えません。画像ファイルから読み取るか、HTTPSで開いてください。',true);return}
      try{stopCamera();cameraStream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});video.srcObject=cameraStream;cameraPanel.classList.remove('hidden');setScanStatus('書類全体が明るく、まっすぐ映るようにしてください。')}
      catch(error){setScanStatus(error.name==='NotAllowedError'?'カメラの使用が許可されませんでした。ブラウザの設定を確認してください。':'カメラを開始できませんでした。画像ファイルから読み取ってください。',true)}
    }
    function compressImageForGemini(image){
      return new Promise((resolve,reject)=>{
        const url=URL.createObjectURL(image),source=new Image();
        source.onload=()=>{URL.revokeObjectURL(url);const scale=Math.min(1,2200/Math.max(source.naturalWidth,source.naturalHeight));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(source.naturalWidth*scale));canvas.height=Math.max(1,Math.round(source.naturalHeight*scale));canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);let dataUrl=canvas.toDataURL('image/jpeg',.88);if(dataUrl.length>4_000_000)dataUrl=canvas.toDataURL('image/jpeg',.72);if(dataUrl.length>4_000_000){reject(new Error('画像を十分に圧縮できませんでした。写真を切り抜いてから再試行してください。'));return}resolve(dataUrl.split(',')[1])};
        source.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('画像を開けませんでした。別の写真を選んでください。'))};source.src=url;
      });
    }
    async function transcribeImageWithGemini(image){
      const endpoint=aiEndpoint.value.trim();
      if(!endpoint){setScanStatus('先に「AI表記整理の接続設定」でWorker URLを保存してください。',true);document.querySelector('.ai-settings').open=true;aiEndpoint.focus();return}
      let parsed;try{parsed=new URL(endpoint);if(!['https:','http:'].includes(parsed.protocol))throw new Error()}catch{setScanStatus('Worker URLの形式を確認してください。',true);return}
      if(!confirm('画像そのものをCloudflare Worker経由でGoogle Gemini APIへ送信して文字起こしします。画像内に氏名・IDなどが写っている実患者の依頼書は送らないでください。無料枠では送信内容がGoogleのサービス改善に使われる場合があります。架空・匿名化した画像、または施設で承認された画像ですか？'))return;
      ocrReview.classList.add('hidden');setScanStatus('画像を圧縮してGeminiで文字起こししています…');
      try{const imageBase64=await compressImageForGemini(image);const response=await fetch(parsed.href.replace(/\/$/, '')+'/transcribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({imageBase64,mimeType:'image/jpeg'})});const payload=await response.json().catch(()=>({}));if(!response.ok)throw new Error(payload.error||`AI Workerの応答エラー（${response.status}）`);if(typeof payload.text!=='string'||!payload.text.trim())throw new Error('Geminiから文字起こし結果が返りませんでした。');ocrText.value=payload.text.trim();document.querySelector('#ocrConfidence').textContent='Gemini文字起こし案（精度保証なし。必ず原文と照合してください）';ocrReview.classList.remove('hidden');setScanStatus('Geminiの結果を確認・修正してください。依頼文への反映はまだ行われていません。');ocrText.focus()}
      catch(error){setScanStatus(error.message||'Gemini文字起こしに失敗しました。Worker設定を確認してください。',true)}
    }
    document.querySelector('#applyOcr').addEventListener('click',()=>{const recognized=ocrText.value.trim();if(!recognized){setScanStatus('読み取り結果が空です。',true);return}request.value=request.value.trim()?`${request.value.trim()}\n${recognized}`:recognized;request.dispatchEvent(new Event('input',{bubbles:true}));ocrReview.classList.add('hidden');request.focus();setScanStatus('確認済みの読み取り結果を反映しました。候補を確認してください。')});
    document.querySelector('#discardOcr').addEventListener('click',()=>{ocrText.value='';ocrReview.classList.add('hidden');setScanStatus('読み取り結果を破棄しました。')});
    document.querySelector('#startCamera').addEventListener('click',startCamera);
    document.querySelector('#stopCamera').addEventListener('click',stopCamera);
    document.querySelector('#takePhoto').addEventListener('click',()=>{if(!video.videoWidth){setScanStatus('カメラ映像の準備中です。少し待ってからもう一度押してください。',true);return}const canvas=document.createElement('canvas');canvas.width=video.videoWidth;canvas.height=video.videoHeight;canvas.getContext('2d').drawImage(video,0,0);stopCamera();canvas.toBlob(blob=>{if(blob)transcribeImageWithGemini(blob);else setScanStatus('撮影画像を作成できませんでした。',true)},'image/jpeg',.92)});
    document.querySelector('#chooseImage').addEventListener('click',()=>document.querySelector('#imageFile').click());
    document.querySelector('#imageFile').addEventListener('change',event=>{const file=event.target.files?.[0];if(file){if(!file.type.startsWith('image/'))setScanStatus('画像ファイルを選択してください。',true);else if(file.size>15*1024*1024)setScanStatus('画像は15 MB以下のものを選択してください。',true);else transcribeImageWithGemini(file)}event.target.value=''});
    document.querySelectorAll('[data-example]').forEach(b=>b.addEventListener('click',()=>{request.value=b.dataset.example;request.dispatchEvent(new Event('input',{bubbles:true}));request.focus()}));
    document.querySelector('#saveAiEndpoint').addEventListener('click',()=>{try{const parsed=new URL(aiEndpoint.value.trim());if(!['https:','http:'].includes(parsed.protocol))throw new Error();localStorage.setItem(AI_ENDPOINT_KEY,parsed.href.replace(/\/$/,''));aiEndpoint.value=parsed.href.replace(/\/$/,'');document.querySelector('#aiConfigStatus').textContent='この端末のブラウザに保存しました。';}catch{document.querySelector('#aiConfigStatus').textContent='https:// または http:// から始まるWorker URLを入力してください。'}});
    function normalizedText(value){return value.normalize('NFKC').toLowerCase()}
    const tabs={home:document.querySelector('#homeTab'),request:document.querySelector('#requestTab'),facility:document.querySelector('#facilityTab')};
    const panels={home:document.querySelector('#homePanel'),request:document.querySelector('#requestPanel'),facility:document.querySelector('#facilityPanel')};
    function showRoute(){
      const route=Object.hasOwn(tabs,location.hash.slice(1))?location.hash.slice(1):'home';
      if(route!=='facility')stopFacilityCamera();
      if(route!=='request')stopCamera();
      for(const key of Object.keys(tabs)){
        tabs[key].setAttribute('aria-selected',String(key===route));
        tabs[key].tabIndex=key===route?0:-1;
        panels[key].hidden=key!==route;
      }
    }
    function navigate(route){
      if(location.hash!=='#'+route)history.pushState(null,'','#'+route);
      showRoute();window.scrollTo(0,0);
    }
    for(const [key,tab] of Object.entries(tabs))tab.addEventListener('click',()=>navigate(key));
    document.querySelectorAll('[data-route]').forEach(button=>button.addEventListener('click',()=>navigate(button.dataset.route)));
    const tabList=Object.values(tabs);
    tabList.forEach((tab,index)=>tab.addEventListener('keydown',event=>{
      if(!['ArrowRight','ArrowLeft'].includes(event.key))return;
      event.preventDefault();const next=tabList[(index+(event.key==='ArrowRight'?1:tabList.length-1))%tabList.length];next.focus();next.click();
    }));
    window.addEventListener('popstate',showRoute);
    window.addEventListener('hashchange',showRoute);
    const FACILITY_PROTOCOL_KEY='imaging-assist-facility-protocols-v1';
    const facilityForm=document.querySelector('#facilityProtocolForm'), facilityList=document.querySelector('#facilityProtocolList');
    CtLocalImages.init();
    let facilityProtocols=[], editingFacilityProtocolId=null;
    try{const saved=JSON.parse(localStorage.getItem(FACILITY_PROTOCOL_KEY)||'[]');if(Array.isArray(saved))facilityProtocols=saved.filter(p=>p&&typeof p.id==='string'&&typeof p.name==='string'&&typeof p.region==='string'&&Array.isArray(p.terms)&&p.phases&&typeof p.phases==='object')}catch{document.querySelector('#facilitySaveStatus').textContent='保存済みの施設プロトコルを読み込めませんでした。'}
    const exportFacilityProtocolsButton=document.querySelector('#exportFacilityProtocols'), importFacilityProtocolsButton=document.querySelector('#importFacilityProtocols'), facilityBackupFile=document.querySelector('#facilityBackupFile'), facilityBackupStatus=document.querySelector('#facilityBackupStatus');
    exportFacilityProtocolsButton.addEventListener('click',async()=>{
      try{
      const backup={format:'imaging-assist-facility-protocols',version:1,exportedAt:new Date().toISOString(),protocols:facilityProtocols.filter(p=>p.modality==='CT')};
      backup.localImages=await CtLocalImages.pack(backup.protocols);
      const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});
      const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='imaging-assist-facility-protocols-backup.json';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
      facilityBackupStatus.textContent='画像を含むバックアップを作成しました。';
      }catch(error){facilityBackupStatus.textContent=error.message||'バックアップに失敗しました。'}
    });
    importFacilityProtocolsButton.addEventListener('click',()=>facilityBackupFile.click());
    facilityBackupFile.addEventListener('change',async event=>{
      const file=event.target.files?.[0];event.target.value='';if(!file)return;
      if(file.size>50*1024*1024){facilityBackupStatus.textContent='バックアップは50 MB以下のJSONファイルを選択してください。';return}
      try{
        const backup=JSON.parse(await file.text());
        if(backup?.format!=='imaging-assist-facility-protocols'||backup?.version!==1||!Array.isArray(backup.protocols))throw new Error('このアプリのバックアップ形式ではありません。');
        const valid=backup.protocols.filter(p=>p&&typeof p.name==='string'&&typeof p.modality==='string'&&typeof p.region==='string'&&Array.isArray(p.terms)&&p.terms.every(t=>typeof t==='string')&&p.phases&&['arterial','portal','equilibrium','venous'].every(k=>['unset','yes','no'].includes(p.phases[k])));
        if(valid.length!==backup.protocols.length)throw new Error('バックアップ内に読み込めない項目があります。登録内容は変更していません。');
        await CtLocalImages.restore(backup.localImages);
        const identity=p=>p.id||[p.name,p.modality,p.region].join('\u0000');
        const merged=new Map(facilityProtocols.map(p=>[identity(p),p]));
        valid.filter(p=>p.modality==='CT').forEach(p=>{
          const key=identity(p),old=merged.get(key);
          if(!old){merged.set(key,p);return}
          const images=[...(Array.isArray(old.referenceImages)?old.referenceImages:[])];
          for(const ref of Array.isArray(p.referenceImages)?p.referenceImages:[]){
            if(ref&&typeof ref==='object'&&!images.some(r=>r&&(ref.localImageId?r.localImageId===ref.localImageId:r.url===ref.url&&r.imageUrl===ref.imageUrl)))images.push(ref);
          }
          merged.set(key,{...old,name:normalizeCtName(old.name),...(images.length?{referenceImages:images}:{})});
        });
        const before=facilityProtocols.length;facilityProtocols=[...merged.values()];
        if(!saveFacilityProtocols()){facilityProtocols=facilityProtocols.slice(0,before);return}
        renderFacilityProtocols();facilityBackupStatus.textContent=(facilityProtocols.length-before)+'件を追加し、同じIDの参考画像を統合しました（既存の登録を保持）。';
      }catch(error){facilityBackupStatus.textContent=error.message||'バックアップを読み込めませんでした。'}
    });
    function phaseLabel(value){return value==='yes'?'あり':value==='no'?'なし':'未設定'}
    function saveFacilityProtocols(){try{
      let previous=[];try{const raw=JSON.parse(localStorage.getItem(FACILITY_PROTOCOL_KEY)||'[]');if(Array.isArray(raw))previous=raw}catch{}
      localStorage.setItem(FACILITY_PROTOCOL_KEY,JSON.stringify(facilityProtocols));
      CtLocalImages.cleanup(previous,facilityProtocols).catch(()=>{});
      return true
    }catch{document.querySelector('#facilitySaveStatus').textContent='ブラウザ保存に失敗しました。空き容量やプライベートブラウズ設定を確認してください。';return false}}
    function normalizeCtName(name){return name.replace(/単純/g,'P').replace(/造影/g,'CE')}
    function safeImageUrl(value){
      if(typeof value!=='string')return '';
      try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}
    }
    function referenceImageMarkup(protocol){
      const refs=Array.isArray(protocol.referenceImages)?protocol.referenceImages:[];
      return refs.filter(r=>r&&(r.localImageId||safeImageUrl(r.url)||safeImageUrl(r.imageUrl))).map(r=>{
        const image=safeImageUrl(r.imageUrl),source=safeImageUrl(r.url);
        return '<details class="clinical-reference"><summary>臨床参考画像：'+escapeHtml(String(r.title||'参考画像'))+'</summary><p>'+escapeHtml(String(r.description||''))+'</p>'+
          (r.localImageId?'<div class="reference-image-slot" data-local-image="'+escapeHtml(String(r.localImageId))+'"></div>':image?'<div class="reference-image-slot" data-image-url="'+escapeHtml(image)+'"></div>':'')+
          (source?'<p><a href="'+escapeHtml(source)+'" target="_blank" rel="noopener noreferrer">出典文献を開く</a></p>':'')+'<p class="hint">参考画像は施設の撮影条件と異なる場合があります。</p></details>';
      }).join('');
    }
    document.addEventListener('toggle',event=>{
      const details=event.target;
      if(!details.matches?.('details.clinical-reference')||!details.open)return;
      const slot=details.querySelector('.reference-image-slot');
      if(!slot||slot.dataset.loaded)return;
      slot.dataset.loaded='yes';
      if(slot.dataset.localImage){CtLocalImages.show(slot);return}
      const img=document.createElement('img');img.alt='文献の臨床参考画像';img.referrerPolicy='no-referrer';
      img.addEventListener('error',()=>{slot.textContent='画像を読み込めませんでした。出典文献を開いてください。';delete slot.dataset.loaded},{once:true});
      img.src=slot.dataset.imageUrl;slot.append(img);
    },true);
    const facilityRegions=['頭部','頭頸部','胸部','心臓・大血管','腹部・骨盤','泌尿器','産婦人科','乳房','脊椎','骨・関節','四肢','小児','全身','その他'];
    const facilityRegionFilter=document.querySelector('#facilityRegionFilter'),facilityListSearch=document.querySelector('#facilityListSearch');
    for(const label of ['すべて',...facilityRegions,'複数領域']){const o=document.createElement('option');o.value=label;o.textContent=label;facilityRegionFilter.append(o)}
    facilityRegionFilter.addEventListener('change',()=>renderFacilityProtocols());
    facilityListSearch.addEventListener('input',()=>renderFacilityProtocols());
    function protocolRegions(region){
      const s=String(region||'').normalize('NFKC').replace(/頚/g,'頸');
      if(/全身|全体/.test(s))return ['全身'];
      const tags=[];
      const rules=[['頭部',/頭部|頭蓋|脳/],['頭頸部',/頸部|頭頸|頸椎|咽頭|副鼻腔/],['胸部',/胸部|肺|縦隔/],['心臓・大血管',/心臓|冠動脈|大動脈|心血管/],['腹部・骨盤',/腹部|骨盤|肝|胆|膵|消化管/],['泌尿器',/腎|尿路|膀胱|前立腺/],['産婦人科',/子宮|卵巣|婦人|産科/],['乳房',/乳房|乳腺/],['脊椎',/脊椎|脊髄|腰椎|胸椎/],['骨・関節',/骨・関節|関節|骨軟部/],['四肢',/四肢|下肢|上肢|大腿|下腿/],['小児',/小児|乳児/]];
      for(const [tag,re] of rules)if(re.test(s))tags.push(tag);
      if(/[〜～~]/.test(s)&&/頸部/.test(s)&&/骨盤|腹部/.test(s)&&!tags.includes('胸部'))tags.push('胸部');
      return tags.length?tags:['その他'];
    }
    function renderFacilityProtocols(){
      facilityList.replaceChildren();
      if(!facilityProtocols.some(p=>p.modality==='CT')){const empty=document.createElement('p');empty.className='hint';empty.textContent='施設プロトコルはまだ登録されていません。';facilityList.append(empty);return}
      const filter=facilityRegionFilter.value, query=normalizedText(facilityListSearch.value.trim());
      const groups=new Map();
      const visible=facilityProtocols.filter(p=>p.modality==='CT').map(p=>[p,protocolRegions(p.region)]).filter(([p,tags])=>
        (filter==='すべて'||(filter==='複数領域'?tags.length>1:tags.includes(filter)))&&
        (!query||normalizedText([p.name,p.region,...p.terms].join(' ')).includes(query)));
      if(!visible.length){const empty=document.createElement('p');empty.className='hint';empty.textContent='条件に一致する施設プロトコルはありません。';facilityList.append(empty);return}
      for(const [protocol,tags] of visible){
        const group=filter!=='すべて'&&filter!=='複数領域'?filter:tags.length>1?'複数領域':tags[0];
        if(!groups.has(group))groups.set(group,[]);groups.get(group).push(protocol);
      }
      for(const group of [...facilityRegions,'複数領域']){
        const records=groups.get(group);if(!records)continue;
        const section=document.createElement('details');section.className='facility-region-group';section.open=filter!=='すべて'||!!query;
        const label=document.createElement('summary');label.textContent=group+'（'+records.length+'件）';section.append(label);facilityList.append(section);
        records.forEach(protocol=>{
        const item=document.createElement('details');item.className='facility-item';
        const title=document.createElement('strong');title.textContent=protocol.name;
        const summary=document.createElement('p');summary.textContent=protocol.modality+' · '+protocol.region+' · 照合語：'+protocol.terms.join('、');
        const phases=document.createElement('p');phases.className='phase-summary';phases.textContent='動脈相 '+phaseLabel(protocol.phases.arterial)+' / 門脈相 '+phaseLabel(protocol.phases.portal)+' / 平衡相 '+phaseLabel(protocol.phases.equilibrium)+' / 静脈相 '+phaseLabel(protocol.phases.venous);
        const edit=document.createElement('button');edit.type='button';edit.className='secondary';edit.textContent='編集';edit.addEventListener('click',()=>editFacilityProtocol(protocol.id));
        const remove=document.createElement('button');remove.type='button';remove.className='secondary';remove.textContent='削除';remove.addEventListener('click',()=>{if(!confirm('「'+protocol.name+'」をこのブラウザから削除しますか？'))return;facilityProtocols=facilityProtocols.filter(p=>p.id!==protocol.id);if(saveFacilityProtocols()){renderFacilityProtocols();document.querySelector('#facilitySaveStatus').textContent='削除しました。'}});
        const heading=document.createElement('summary');heading.append(title);item.append(heading,summary,phases);const refs=document.createElement('div');refs.innerHTML=referenceImageMarkup(protocol);item.append(refs,edit,remove);section.append(item);
        });
      }
    }
    function resetFacilityForm(){facilityForm.reset();CtLocalImages.reset();editingFacilityProtocolId=null;closeFacilityProtocolNameHistory();document.querySelector('#saveFacilityProtocol').textContent='施設プロトコルを保存'}
    function editFacilityProtocol(id){
      const p=facilityProtocols.find(item=>item.id===id);if(!p)return;
      editingFacilityProtocolId=id;CtLocalImages.reset(p.referenceImages);closeFacilityProtocolNameHistory();document.querySelector('#facilityProtocolName').value=p.name;document.querySelector('#facilityProtocolModality').value=p.modality;document.querySelector('#facilityProtocolRegion').value=p.region;document.querySelector('#facilityProtocolTerms').value=p.terms.join('\n');
      document.querySelector('#phaseArterial').value=p.phases.arterial||'unset';document.querySelector('#phasePortal').value=p.phases.portal||'unset';document.querySelector('#phaseEquilibrium').value=p.phases.equilibrium||'unset';document.querySelector('#phaseVenous').value=p.phases.venous||'unset';
      document.querySelector('#saveFacilityProtocol').textContent='変更を保存';document.querySelector('#facilitySettings').open=true;facilityForm.scrollIntoView({behavior:'smooth',block:'center'});
    }
    const facilityProtocolNameInput=document.querySelector('#facilityProtocolName');
    const facilityProtocolNameHistory=document.querySelector('#facilityProtocolNameHistory');
    function closeFacilityProtocolNameHistory(){
      facilityProtocolNameHistory.hidden=true;
      facilityProtocolNameInput.setAttribute('aria-expanded','false');
    }
    function renderFacilityProtocolNameHistory(query=''){
      facilityProtocolNameHistory.replaceChildren();
      const seen=new Set();
      const saved=[...facilityProtocols].reverse().filter(p=>p.modality==='CT').filter(protocol=>{
        const name=protocol.name.trim();
        if(!name||seen.has(name))return false;
        seen.add(name);return true;
      }).filter(protocol=>!query||protocol.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
      if(!saved.length){
        const empty=document.createElement('p');empty.className='protocol-history-empty';
        empty.textContent=query?'一致する登録名はありません':'登録済みプロトコルはありません';
        facilityProtocolNameHistory.append(empty);
      }else saved.forEach(protocol=>{
        const option=document.createElement('button');option.type='button';option.className='protocol-history-option';option.setAttribute('role','option');
        const name=document.createElement('strong');name.textContent=protocol.name;
        const detail=document.createElement('small');detail.textContent=protocol.modality+' · '+protocol.region;
        option.append(name,detail);
        option.addEventListener('click',()=>{facilityProtocolNameInput.value=protocol.name;closeFacilityProtocolNameHistory();editFacilityProtocol(protocol.id)});
        facilityProtocolNameHistory.append(option);
      });
      facilityProtocolNameHistory.hidden=false;
      facilityProtocolNameInput.setAttribute('aria-expanded','true');
    }
    facilityProtocolNameInput.addEventListener('focus',()=>renderFacilityProtocolNameHistory());
    facilityProtocolNameInput.addEventListener('input',()=>renderFacilityProtocolNameHistory(facilityProtocolNameInput.value.trim()));
    facilityProtocolNameInput.addEventListener('blur',()=>setTimeout(closeFacilityProtocolNameHistory,180));
    facilityProtocolNameHistory.addEventListener('pointerdown',event=>{if(event.target.closest('button'))event.preventDefault()});
    facilityProtocolNameInput.addEventListener('change',event=>{
      const selectedName=event.target.value.trim();
      if(!selectedName)return;
      const saved=[...facilityProtocols].reverse().find(protocol=>protocol.name.trim()===selectedName);
      if(saved)editFacilityProtocol(saved.id);
    });
    let savingFacility=false;
    facilityForm.addEventListener('submit',async event=>{
      event.preventDefault();
      const name=document.querySelector('#facilityProtocolName').value.trim(),regionName=document.querySelector('#facilityProtocolRegion').value.trim();
      const terms=[...new Set(document.querySelector('#facilityProtocolTerms').value.split(/[\n,、，]/).map(term=>term.trim()).filter(Boolean))];
      if(!name||!regionName||!terms.length){document.querySelector('#facilitySaveStatus').textContent='プロトコル名・部位・照合語を入力してください。';return}
      if(terms.some(term=>term.length>80)){document.querySelector('#facilitySaveStatus').textContent='照合語は1語80文字以内で入力してください。';return}
      if(savingFacility)return;
      savingFacility=true;
      let referenceImages;
      try{referenceImages=await CtLocalImages.save()}catch(error){document.querySelector('#facilitySaveStatus').textContent=error.message||'画像を保存できませんでした。';return}finally{savingFacility=false}
      const record={...(facilityProtocols.find(p=>p.id===editingFacilityProtocolId)||{}),referenceImages,id:editingFacilityProtocolId||((globalThis.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2)),name:normalizeCtName(name),modality:document.querySelector('#facilityProtocolModality').value,region:regionName,terms,phases:{arterial:document.querySelector('#phaseArterial').value,portal:document.querySelector('#phasePortal').value,equilibrium:document.querySelector('#phaseEquilibrium').value,venous:document.querySelector('#phaseVenous').value}};
      if(editingFacilityProtocolId)facilityProtocols=facilityProtocols.map(p=>p.id===editingFacilityProtocolId?record:p);else facilityProtocols.push(record);
      if(saveFacilityProtocols()){renderFacilityProtocols();resetFacilityForm();document.querySelector('#facilitySaveStatus').textContent='このブラウザに保存しました。施設の承認済み手順と照合してください。';analyzeIfReady()}
    });
    document.querySelector('#cancelFacilityEdit').addEventListener('click',()=>{resetFacilityForm();document.querySelector('#facilitySaveStatus').textContent='入力をクリアしました。'});
    renderFacilityProtocols();
    const facilityCameraPanel=document.querySelector('#facilityCameraPanel'), facilityCameraVideo=document.querySelector('#facilityCameraVideo');
    const facilityOcrReview=document.querySelector('#facilityOcrReview'), facilityOcrText=document.querySelector('#facilityOcrText');
    const facilityTermReview=document.querySelector('#facilityTermReview'), facilityTermOptions=document.querySelector('#facilityTermOptions');
    let facilityCameraStream=null, facilityExtractedTerms=[];
    function setFacilityScanStatus(message,isError=false){const status=document.querySelector('#facilityScanStatus');status.textContent=message;status.classList.toggle('error',isError)}
    function stopFacilityCamera(){if(facilityCameraStream){facilityCameraStream.getTracks().forEach(track=>track.stop());facilityCameraStream=null}facilityCameraVideo.srcObject=null;facilityCameraPanel.classList.add('hidden')}
    document.querySelector('#facilityStartCamera').addEventListener('click',async()=>{
      if(!navigator.mediaDevices?.getUserMedia){setFacilityScanStatus('このブラウザではカメラを使えません。写真を選択してください。',true);return}
      try{stopFacilityCamera();facilityCameraStream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});facilityCameraVideo.srcObject=facilityCameraStream;facilityCameraPanel.classList.remove('hidden');setFacilityScanStatus('依頼文が明るく、まっすぐ映るようにしてください。')}
      catch(error){setFacilityScanStatus(error.name==='NotAllowedError'?'カメラの使用が許可されませんでした。ブラウザの設定を確認してください。':'カメラを開始できませんでした。写真を選択してください。',true)}
    });
    document.querySelector('#facilityStopCamera').addEventListener('click',()=>{stopFacilityCamera();setFacilityScanStatus('カメラを閉じました。')});
    document.querySelector('#facilityTakePhoto').addEventListener('click',()=>{
      if(!facilityCameraVideo.videoWidth){setFacilityScanStatus('カメラ映像の準備中です。少し待ってからもう一度押してください。',true);return}
      const canvas=document.createElement('canvas');canvas.width=facilityCameraVideo.videoWidth;canvas.height=facilityCameraVideo.videoHeight;canvas.getContext('2d').drawImage(facilityCameraVideo,0,0);stopFacilityCamera();
      canvas.toBlob(blob=>{if(blob)transcribeFacilityImage(blob);else setFacilityScanStatus('撮影画像を作成できませんでした。',true)},'image/jpeg',.92);
    });
    document.querySelector('#facilityChooseImage').addEventListener('click',()=>document.querySelector('#facilityImageFile').click());
    document.querySelector('#facilityImageFile').addEventListener('change',event=>{
      const file=event.target.files?.[0];event.target.value='';if(!file)return;
      if(!file.type.startsWith('image/')){setFacilityScanStatus('画像ファイルを選択してください。',true);return}
      if(file.size>15*1024*1024){setFacilityScanStatus('画像は15 MB以下のものを選択してください。',true);return}
      transcribeFacilityImage(file);
    });
    async function transcribeFacilityImage(image){
      const endpoint=aiEndpoint.value.trim();
      if(!endpoint){setFacilityScanStatus('先にAI Worker URLを保存してください。',true);document.querySelector('.ai-settings').open=true;aiEndpoint.focus();return}
      let parsed;try{parsed=new URL(endpoint);if(!['https:','http:'].includes(parsed.protocol))throw new Error()}catch{setFacilityScanStatus('Worker URLの形式を確認してください。',true);return}
      if(!confirm('画像をCloudflare Worker経由でGoogle Geminiへ送信して文字起こしします。氏名・IDなどの実患者情報を含む依頼書は送信しないでください。架空・匿名化した画像、または施設で承認された画像ですか？'))return;
      facilityOcrReview.classList.add('hidden');facilityTermReview.classList.add('hidden');setFacilityScanStatus('Geminiで文字起こししています…');
      try{
        const imageBase64=await compressImageForGemini(image);
        const response=await fetch(parsed.href.replace(/\/$/,'')+'/transcribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({imageBase64,mimeType:'image/jpeg'})});
        const payload=await response.json().catch(()=>({}));
        if(!response.ok)throw new Error(payload.error||`AI Workerの応答エラー（${response.status}）`);
        if(typeof payload.text!=='string'||!payload.text.trim())throw new Error('Geminiから文字起こし結果が返りませんでした。');
        facilityOcrText.value=payload.text.trim();facilityOcrReview.classList.remove('hidden');setFacilityScanStatus('文字起こし案を原文と照合し、必要なら修正してください。用語抽出はまだ行っていません。');
      }catch(error){setFacilityScanStatus(error.message||'文字起こしに失敗しました。Worker設定を確認してください。',true)}
    }
    function facilityRegisteredTermSet(){
      const formTerms=facilityForm.querySelector('#facilityProtocolTerms').value.split(/[\n,、，]/).map(term=>term.trim()).filter(Boolean);
      const savedTerms=facilityProtocols.flatMap(protocol=>Array.isArray(protocol.terms)?protocol.terms:[]);
      return new Set([...Object.values(keywordRows).flat(),...allowedCanonicalTerms,...savedTerms,...formTerms].map(normalizedText).filter(Boolean));
    }
    const facilityCategoryLabels={symptom:'症状・徴候',disease:'病名・病態',injury:'外傷',anatomy:'部位',exam_purpose:'検査目的',other:'その他'};
    document.querySelector('#facilityExtractTerms').addEventListener('click',async()=>{
      const text=facilityOcrText.value.trim(),endpoint=aiEndpoint.value.trim();
      if(!text){setFacilityScanStatus('先に文字起こし結果を確認してください。',true);facilityOcrText.focus();return}
      if(text.length>4000){setFacilityScanStatus('文章は4000文字以内にしてください。',true);return}
      let parsed;try{parsed=new URL(endpoint);if(!['https:','http:'].includes(parsed.protocol))throw new Error()}catch{setFacilityScanStatus('AI Worker URLの形式を確認してください。',true);return}
      if(!confirm('確認した文字起こし文章をGoogle Geminiへ送信します。Geminiは既存キーワード一覧を参照せず、指示文中の明記された症状・病名・病態などを抽出します。患者氏名・IDなどが含まれていないことを確認してください。続けますか？'))return;
      const button=document.querySelector('#facilityExtractTerms');button.disabled=true;facilityTermReview.classList.add('hidden');setFacilityScanStatus('Geminiが指示文から用語を抽出しています…');
      try{
        const response=await fetch(parsed.href.replace(/\/$/,'')+'/extract-terms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text})});
        const payload=await response.json().catch(()=>({}));
        if(!response.ok)throw new Error(payload.error||`AI Workerの応答エラー（${response.status}）。Workerを更新・再デプロイしてください。`);
        const inputNormalized=normalizedText(text),registered=facilityRegisteredTermSet();
        const categoryKeys=new Set(Object.keys(facilityCategoryLabels));
        const extracted=[...new Map((Array.isArray(payload.terms)?payload.terms:[])
          .filter(item=>item&&typeof item.sourcePhrase==='string'&&typeof item.canonicalTerm==='string'&&item.canonicalTerm.trim().length>0&&item.canonicalTerm.trim().length<=80&&inputNormalized.includes(normalizedText(item.sourcePhrase)))
          .map(item=>[item.sourcePhrase+'\u0000'+item.canonicalTerm,{sourcePhrase:item.sourcePhrase.trim(),canonicalTerm:item.canonicalTerm.trim(),category:categoryKeys.has(item.category)?item.category:'other'}])).values()];
        facilityExtractedTerms=extracted.filter(item=>!registered.has(normalizedText(item.sourcePhrase))||!registered.has(normalizedText(item.canonicalTerm)));
        facilityTermOptions.replaceChildren();
        if(!extracted.length){const empty=document.createElement('p');empty.className='empty';empty.textContent='指示文から明確な症状・病名・病態などを抽出できませんでした。原文を確認し、必要なら下のフォームへ手入力してください。';facilityTermOptions.append(empty)}
        else if(!facilityExtractedTerms.length){const empty=document.createElement('p');empty.className='empty';empty.textContent='抽出した用語はすべて登録済みです。新規候補はありません。';facilityTermOptions.append(empty)}
        facilityExtractedTerms.forEach((item,index)=>{const label=document.createElement('label');label.className='ai-option';const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.value=String(index);checkbox.checked=true;const content=document.createElement('span');content.append(document.createTextNode(item.sourcePhrase===item.canonicalTerm?item.canonicalTerm:`${item.sourcePhrase} → ${item.canonicalTerm}`));const detail=document.createElement('small');detail.textContent='新規候補 · '+facilityCategoryLabels[item.category];content.append(detail);label.append(checkbox,content);facilityTermOptions.append(label)});
        facilityTermReview.classList.remove('hidden');setFacilityScanStatus(`抽出${extracted.length}件から登録済み語を除き、新規候補${facilityExtractedTerms.length}件を表示しました。内容を確認してください。`);
      }catch(error){setFacilityScanStatus(error.message||'用語抽出に失敗しました。Worker設定を確認してください。',true)}
      finally{button.disabled=false}
    });
    document.querySelector('#facilityAddTerms').addEventListener('click',()=>{
      const selected=[...facilityTermOptions.querySelectorAll('input[type="checkbox"]:checked')].map(input=>facilityExtractedTerms[Number(input.value)]).filter(Boolean);
      if(!selected.length){setFacilityScanStatus('登録する用語を1つ以上選択してください。',true);return}
      const registered=facilityRegisteredTermSet(),toAdd=[];
      selected.forEach(item=>[item.sourcePhrase,item.canonicalTerm].forEach(term=>{const key=normalizedText(term);if(key&&!registered.has(key)){registered.add(key);toAdd.push(term)}}));
      if(!toAdd.length){facilityTermReview.classList.add('hidden');setFacilityScanStatus('選択した用語はすでに登録済みです。追加項目はありません。');return}
      const termsField=facilityForm.querySelector('#facilityProtocolTerms');
      const existing=termsField.value.split(/[\n,、，]/).map(term=>term.trim()).filter(Boolean);
      termsField.value=[...existing,...toAdd].join('\n');
      facilityTermReview.classList.add('hidden');termsField.focus();setFacilityScanStatus(`${toAdd.length}件の未登録用語をフォームに追加しました。プロトコル名・部位などを確認して保存してください。`);
    });
    document.querySelector('#facilityDiscardTerms').addEventListener('click',()=>{facilityExtractedTerms=[];facilityTermReview.classList.add('hidden');setFacilityScanStatus('用語案を破棄しました。')});
    document.querySelector('#facilityProtocolForm').addEventListener('submit',()=>stopFacilityCamera());
    function analyzeIfReady(){if(request.value.trim())analyze()}
    function renderAiSuggestions(items){
      aiOptions.replaceChildren();
      if(!items.length){const message=document.createElement('p');message.className='empty';message.textContent='原文から安全に整理できる明確な検索用語はありませんでした。';aiOptions.append(message);return}
      items.forEach((item,index)=>{const label=document.createElement('label');label.className='ai-option';const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.value=String(index);const content=document.createElement('span');content.append(document.createTextNode(`${item.sourcePhrase} → ${item.canonicalTerm}`));const small=document.createElement('small');small.textContent='原文にある表現と標準用語の対応案';content.append(small);label.append(checkbox,content);aiOptions.append(label)});
    }
    document.querySelector('#normalizeAi').addEventListener('click',async()=>{
      const text=request.value.trim(), endpoint=aiEndpoint.value.trim();
      if(!text){setScanStatus('先に依頼文を入力してください。',true);request.focus();return}
      if(!endpoint){setScanStatus('先に「AI表記整理の接続設定」でWorker URLを保存してください。',true);document.querySelector('.ai-settings').open=true;aiEndpoint.focus();return}
      let parsed;try{parsed=new URL(endpoint);if(!['https:','http:'].includes(parsed.protocol))throw new Error()}catch{setScanStatus('Worker URLの形式を確認してください。',true);return}
      if(!confirm('依頼文のテキストをGoogle Gemini APIへ送信して言い換え案を作ります。無料枠では入力内容がGoogleのサービス改善に使われる場合があります。患者氏名・IDなどの個人情報や実際の患者情報を含めず、架空の文で試してください。続けますか？'))return;
      const button=document.querySelector('#normalizeAi');button.disabled=true;setScanStatus('検索用語案を作成しています…');aiReview.classList.add('hidden');
      try{
        const response=await fetch(parsed.href.replace(/\/$/,'')+'/normalize',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text})});
        const payload=await response.json().catch(()=>({}));
        if(!response.ok)throw new Error(payload.error||`AI Workerの応答エラー（${response.status}）`);
        const inputNormalized=normalizedText(text);
        aiSuggestions=(Array.isArray(payload.matches)?payload.matches:[]).filter(item=>item&&typeof item.sourcePhrase==='string'&&typeof item.canonicalTerm==='string'&&item.canonicalTerm.trim().length>0&&item.canonicalTerm.trim().length<=80&&inputNormalized.includes(normalizedText(item.sourcePhrase)));
        aiSuggestions=[...new Map(aiSuggestions.map(item=>[`${item.sourcePhrase}\u0000${item.canonicalTerm}`,item])).values()];
        renderAiSuggestions(aiSuggestions);aiReview.classList.remove('hidden');setScanStatus('AI案を原文と照合し、使う用語を選択してください。');
      }catch(error){setScanStatus(error.message||'AIの接続に失敗しました。Worker URLと設定を確認してください。',true)}
      finally{button.disabled=false}
    });
    document.querySelector('#applyAiTerms').addEventListener('click',()=>{
      const selected=[...aiOptions.querySelectorAll('input[type="checkbox"]:checked')].map(input=>aiSuggestions[Number(input.value)]).filter(Boolean);
      if(!selected.length){setScanStatus('反映する用語を1つ以上選択してください。',true);return}
      acceptedAiTerms=[...new Set(selected.map(item=>item.canonicalTerm))];aiReview.classList.add('hidden');analyze();setScanStatus('選択した用語を候補検索に反映しました。原文は変更していません。');
    });
    document.querySelector('#discardAiTerms').addEventListener('click',()=>{aiSuggestions=[];acceptedAiTerms=[];aiReview.classList.add('hidden');setScanStatus('AIの言い換え案を破棄しました。')});
    document.querySelector('#clear').addEventListener('click',()=>{stopCamera();ocrText.value='';ocrReview.classList.add('hidden');request.value='';modality.value='auto';region.value='';acceptedAiTerms=[];aiSuggestions=[];aiReview.classList.add('hidden');setScanStatus('');document.querySelector('#results').classList.add('hidden');document.querySelector('#placeholder').classList.remove('hidden');request.focus()});
    window.addEventListener('pagehide',stopCamera);
    function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
    function analyze(){
      const text=request.value.trim(); if(!text){request.focus();request.setCustomValidity('依頼文を入力してください');request.reportValidity();request.setCustomValidity('');return}
      const normalized=normalizedText(text), searchText=normalized+' '+acceptedAiTerms.map(normalizedText).join(' ');
      const hits=ctRules.filter(r=>(!region.value||region.value==='全身'||region.value===r.region)&&r.trigger.some(group=>group.every(t=>searchText.includes(normalizedText(t)))));
      const localMatches=facilityProtocols.filter(p=>p.modality==='CT'&&p.terms.some(term=>searchText.includes(normalizedText(term))));
      const terms=[...new Set(hits.flatMap(r=>r.terms.filter(t=>searchText.includes(normalizedText(t)))))];
      let conditions=[], protocols=[], checks=[];
      hits.forEach(r=>{conditions.push(...r.conditions);protocols.push(...r.protocols);checks.push(...r.checks)});
      const chosen='CT';
      protocols=protocols.filter(p=>p[2]===chosen);
      conditions=[...new Map(conditions.map(x=>[x[0],x])).values()];protocols=[...new Map(protocols.map(x=>[x[0],x])).values()];checks=[...new Set(checks)];
      const sources=[...new Map(hits.flatMap(r=>r.sources||[]).map(s=>[s.url,s])).values()];
      const scopeNotes=[...new Set(hits.map(r=>r.scope).filter(Boolean))];
      const searchTerm=region.value&&region.value!=='全身'?region.value:'画像検査';
      const guidelineSearch=`https://jrs-gl.radiology.jp/articles/?keyword=${encodeURIComponent(searchTerm)}`;
      const known=hits.length>0;
      const html=`<div class="result-meta">${known?`キーワード一致：${terms.map(escapeHtml).join('、')}`:'登録済みルールとの一致なし'}${acceptedAiTerms.length?`<br>確認済みAI用語：${acceptedAiTerms.map(escapeHtml).join('、')}`:''} · この一致は確率や診断を意味しません</div>
        ${scopeNotes.length?`<div class="empty">${scopeNotes.map(escapeHtml).join('<br>')}</div>`:''}
        <div class="section"><h3>病態・症状の確認候補</h3>${conditions.length?conditions.map(x=>`<div class="match"><div class="match-top"><span class="match-title">${escapeHtml(x[0])}</span><span class="tag">検討候補</span></div><p>${escapeHtml(x[1])}</p></div>`).join(''):'<div class="empty">候補を自動表示できません。依頼医へ目的・症状を確認してください。</div>'}</div>
        <div class="section"><h3>撮影の要否・プロトコル候補</h3>${protocols.length?protocols.map(x=>`<div class="match protocol"><div class="match-top"><span class="match-title">${escapeHtml(x[0])}</span><span class="tag">${escapeHtml(x[2])} · 要照合</span></div><p>${escapeHtml(x[1])}</p></div>`).join(''):'<div class="empty">この試作の登録範囲に候補がありません。検査種・部位・目的を依頼医に確認してください。</div>'}</div>
        <div class="section"><h3>施設登録プロトコル</h3>${localMatches.length?localMatches.map(p=>`<div class="match protocol"><div class="match-top"><span class="match-title">${escapeHtml(p.name)}</span><span class="tag">${escapeHtml(p.modality)} · 施設登録</span></div><p>部位：${escapeHtml(p.region)}</p><p>照合語：${p.terms.map(escapeHtml).join('、')}</p><p>動脈相：${phaseLabel(p.phases.arterial)} · 門脈相：${phaseLabel(p.phases.portal)} · 平衡相：${phaseLabel(p.phases.equilibrium)} · 静脈相：${phaseLabel(p.phases.venous)}</p><p>このブラウザに登録された内容です。実施前に最新の施設承認手順と照合してください。</p>${referenceImageMarkup(p)}</div>`).join(''):'<div class="empty">依頼文または確認済みAI用語に一致する施設登録プロトコルはありません。</div>'}</div>
        <div class="section"><h3>実施前に確認</h3><ul class="checklist">${(checks.length?checks:['依頼目的と撮影部位・範囲','施設内の承認済みプロトコル','必要な禁忌・造影関連情報']).map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul></div>
        <div class="section"><h3>根拠・参考資料（日本医学放射線学会 画像診断ガイドライン）</h3>${sources.length?sources.map(s=>`<div class="match"><a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.title)}</a><p>最終確認日：${escapeHtml(s.updated)} · 詳細・適用条件は原文を確認</p></div>`).join(''):'<div class="empty">この候補に対する個別の撮像ルールは登録していません。</div>'}<p><a href="${guidelineSearch}" target="_blank" rel="noopener noreferrer">${escapeHtml(searchTerm)}に関するガイドラインを検索</a></p></div>
        <div class="warning"><b>参考表示です。</b>所見や依頼文だけで検査を確定しないでください。依頼医・放射線科医に確認し、施設内の承認済みプロトコルを優先してください。</div>`;
      const result=document.querySelector('#results');
      result.innerHTML=html;
      result.querySelectorAll(':scope > .section').forEach((section,index)=>{
        const heading=section.querySelector('h3');
        if(!heading)return;
        const fold=document.createElement('details');fold.className='ct-result-fold';fold.open=index===1||index===2;
        const summary=document.createElement('summary');summary.textContent=heading.textContent;heading.remove();
        fold.append(summary,...section.childNodes);section.replaceWith(fold);
      });
      result.classList.remove('hidden');document.querySelector('#placeholder').classList.add('hidden');
    }
    document.querySelector('#analyze').addEventListener('click',analyze);
    let analysisTimer=null;
    request.addEventListener('input',()=>{
      acceptedAiTerms=[];aiSuggestions=[];aiReview.classList.add('hidden');
      clearTimeout(analysisTimer);
      if(!request.value.trim()){
        document.querySelector('#results').classList.add('hidden');
        document.querySelector('#placeholder').classList.remove('hidden');
        return;
      }
      analysisTimer=setTimeout(analyze,350);
    });
  


if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
      .catch(error => console.warn('CT Assist offline setup failed:', error));
  });
}
function setupUpdateButton(){
  const button=document.createElement('button');
  button.type='button';button.id='safe-app-update';button.textContent='↻ アプリを更新';
  const status=document.createElement('p');status.setAttribute('role','status');status.className='hint';
  document.querySelector('.footer').append(button,status);
  button.addEventListener('click',async()=>{
    if(!navigator.onLine){status.textContent='オフラインです。接続後に更新してください。';return;}
    button.disabled=true;status.textContent='最新版を確認しています…';
    try{
      if('serviceWorker' in navigator){
        const registration=await navigator.serviceWorker.getRegistration();
        if(registration)await Promise.race([registration.update(),new Promise(resolve=>setTimeout(resolve,7000))]);
      }
      const url=new URL(location.href);if(url.pathname.endsWith('/'))url.pathname+='index.html';url.searchParams.set('_app_refresh',Date.now().toString());
      const response=await fetch(url.href,{cache:'no-store'});
      if(!response.ok)throw Error('HTTP '+response.status);
      location.replace(url.href);
    }catch{status.textContent='更新できませんでした。通信状態を確認してください。';button.disabled=false;}
  });
}
setupUpdateButton();
showRoute();
