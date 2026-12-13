'use strict';

(() => {
  const key='imagingAssistMRI.textSize.v1';
  const choices={'14':'小（14px）','16':'標準（16px）','18':'大（18px）','20':'特大（20px）'};
  const known=value=>Object.hasOwn(choices,value)?value:'16';
  let size='16';
  try{size=known(localStorage.getItem(key));}catch{}
  const html=document.documentElement;
  html.dataset.mriTextSize=size;
  window.addEventListener('storage',event=>{
    if(event.key!==key)return;
    html.dataset.mriTextSize=known(event.newValue);
    const select=document.getElementById('mriTextSize');
    if(select)select.value=html.dataset.mriTextSize;
  });
  document.addEventListener('DOMContentLoaded',()=>{
    const navigation=document.querySelector('.app-nav');
    if(!navigation)return;
    const label=document.createElement('label');
    label.className='mri-text-size-control';
    label.textContent='文字サイズ ';
    const select=document.createElement('select');
    select.id='mriTextSize';
    for(const [value,text] of Object.entries(choices))select.add(new Option(text,value));
    select.value=html.dataset.mriTextSize;
    select.addEventListener('change',()=>{
      html.dataset.mriTextSize=known(select.value);
      try{localStorage.setItem(key,select.value);}catch{}
    });
    label.append(select);navigation.append(label);
  },{once:true});
})();
