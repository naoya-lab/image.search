'use strict';

const mriModels = (() => {
  const tissues = [
    {name:'組織A', density:0.86, t1:850, t2:75, t2star:45, adc:0.00075},
    {name:'組織B', density:1, t1:1350, t2:100, t2star:65, adc:0.0011},
    {name:'液体', density:1, t1:3500, t2:600, t2star:180, adc:0.0027}
  ];
  const base={tr:2500,te:80,ti:450,flip:15,bw:250,nex:1,fov:240,matrix:192,slice:4,etl:8,r:1,b:800};
  function settings(model){
    if(model==='GRE')return {...base,tr:18,te:4};
    if(model==='IR')return {...base,tr:9000,te:100,ti:2000};
    if(model==='DWI')return {...base,tr:5000,te:85};
    return {...base};
  }
  function signal(model,tissue,p){
    const {density,t1,t2,t2star,adc}=tissue;
    const e1=Math.exp(-p.tr/t1);
    if(model==='GRE'){
      const angle=p.flip*Math.PI/180;
      return density*Math.sin(angle)*(1-e1)/(1-e1*Math.cos(angle))*Math.exp(-p.te/t2star);
    }
    if(model==='IR')return density*Math.abs(1-2*Math.exp(-p.ti/t1)+e1)*Math.exp(-p.te/t2);
    const se=density*(1-e1)*Math.exp(-p.te/t2);
    return model==='DWI'?se*Math.exp(-p.b*adc):se;
  }
  function metrics(model,p){
    const pixel=p.fov/p.matrix;
    const volume=pixel*pixel*p.slice;
    // Unitless proxy at unchanged coil/reconstruction and fixed g=1.
    const noiseScale=Math.sqrt(p.bw/250)*Math.sqrt(p.r/p.nex)*((240/192)**2*4)/volume;
    const signals=tissues.map(tissue=>signal(model,tissue,p));
    const contrast=Math.abs(signals[0]-signals[1]);
    const lines=Math.ceil(p.matrix/p.r);
    const scanSeconds=model==='FSE'?p.tr*Math.ceil(lines/p.etl)*p.nex/1000:
      model==='SE'?p.tr*lines*p.nex/1000:null;
    return {signals,contrast,snr:signals[0]/noiseScale,cnr:contrast/noiseScale,pixel,volume,scanSeconds,
      chemicalShift:220/p.bw};
  }
  return {tissues,settings,signal,metrics};
})();
