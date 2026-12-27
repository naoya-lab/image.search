'use strict';

(() => {
  const row=document.createElement('aside');
  row.className='app-version';
  const label=document.createElement('span');
  const button=document.createElement('button');
  button.type='button';button.textContent='アプリを更新';
  const status=document.createElement('span');status.setAttribute('role','status');
  label.textContent='MRI Assist '+mriRelease.version;
  const refreshConnection=()=>{
    if(!navigator.onLine)status.textContent='オフラインです。接続後に更新できます。';
    else if(/^(オフラインです|インターネットに接続できません)/.test(status.textContent))status.textContent='';
  };
  window.addEventListener('offline',refreshConnection);
  window.addEventListener('online',refreshConnection);
  refreshConnection();
  try{
    if(sessionStorage.getItem('mri-update-from')!==null&&sessionStorage.getItem('mri-update-from')!==mriRelease.version){
      sessionStorage.removeItem('mri-update-from');
      status.textContent='アプリを更新しました。';
    }
  }catch{}
  row.append(label,button,status);
  const footer=document.querySelector('footer');
  if(footer)footer.append(row);else document.body.append(row);
  if(!('serviceWorker' in navigator)||location.protocol==='file:'){
    button.disabled=true;
    status.textContent='この環境ではオフライン更新を利用できません。';
    return;
  }
  let activating=false;
  const previousController=navigator.serviceWorker.controller;
  const registration=navigator.serviceWorker.register('./app-worker.js',{scope:'./',updateViaCache:'none'});
  registration.catch(()=>{status.textContent='オフライン機能を準備できませんでした。';});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(activating||previousController)location.reload();
  });
  function waitForInstall(worker){
    if(!worker||['installed','activated','redundant'].includes(worker.state))return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{worker.removeEventListener('statechange',check);reject(Error('更新の取得に時間がかかっています。'));},20000);
      function check(){
        if(!['installed','activated','redundant'].includes(worker.state))return;
        clearTimeout(timer);worker.removeEventListener('statechange',check);resolve();
      }
      worker.addEventListener('statechange',check);
    });
  }
  button.onclick=async()=>{
    if(!navigator.onLine){
      status.textContent='インターネットに接続できません。接続後にもう一度「アプリを更新」を押してください。';
      return;
    }
    button.disabled=true;status.textContent='更新を確認しています…';
    try{
      const reg=await registration;
      if(!reg.waiting)await reg.update();
      const installing=reg.installing;
      await waitForInstall(installing);
      if(installing?.state==='redundant'&&!reg.waiting)throw Error('配信ファイルの整合性を確認できませんでした。');
      if(reg.waiting){
        activating=true;
        try{sessionStorage.setItem('mri-update-from',mriRelease.version);}catch{}
        reg.waiting.postMessage({type:'MRI_ACTIVATE_UPDATE'});
        status.textContent='新しいバージョンを開いています…';
      }else status.textContent=reg.active?'表示中のバージョンは最新です。':'キャッシュを準備しています。';
    }catch(error){
      console.warn('[MRI Assist] update failed',error);
      const message=String(error?.message||error||'');
      if(!navigator.onLine){
        status.textContent='インターネットに接続できません。接続後にもう一度「アプリを更新」を押してください。';
      }else if(message.includes('整合性')||message.includes('digest mismatch')||message.includes('Missing MRI asset')){
        status.textContent='更新ファイルの確認に失敗しました。少し待ってから再試行してください。';
      }else if(message.includes('時間がかかっています')){
        status.textContent='更新の確認がタイムアウトしました。通信状態を確認して再試行してください。';
      }else{
        status.textContent='更新サーバーへの確認に失敗しました。ページを再読み込みしてから再試行してください。';
      }
    }
    finally{if(!activating)button.disabled=false;}
  };
})();
