'use strict';

const mriKspace = (() => {
  function transform(real,imag,inverse){
    const n=real.length;
    for(let i=1,j=0;i<n;i++){
      let bit=n>>1;
      for(;j&bit;bit>>=1)j^=bit;
      j^=bit;
      if(i<j){[real[i],real[j]]=[real[j],real[i]];[imag[i],imag[j]]=[imag[j],imag[i]];}
    }
    for(let length=2;length<=n;length*=2){
      const angle=(inverse?2:-2)*Math.PI/length;
      const c=Math.cos(angle),s=Math.sin(angle),half=length/2;
      for(let i=0;i<n;i+=length){
        let wr=1,wi=0;
        for(let j=0;j<half;j++){
          const a=i+j,b=a+half,vr=real[b]*wr-imag[b]*wi,vi=real[b]*wi+imag[b]*wr;
          real[b]=real[a]-vr;imag[b]=imag[a]-vi;real[a]+=vr;imag[a]+=vi;
          const next=wr*c-wi*s;
          wi=wr*s+wi*c;wr=next;
        }
      }
    }
    if(inverse)for(let i=0;i<n;i++){real[i]/=n;imag[i]/=n;}
  }
  function transform2(real,imag,size,inverse){
    const r=new Float64Array(size), i=new Float64Array(size);
    for(let y=0;y<size;y++)transform(real.subarray(y*size,(y+1)*size),imag.subarray(y*size,(y+1)*size),inverse);
    for(let x=0;x<size;x++){
      for(let y=0;y<size;y++){r[y]=real[y*size+x];i[y]=imag[y*size+x];}
      transform(r,i,inverse);
      for(let y=0;y<size;y++){real[y*size+x]=r[y];imag[y*size+x]=i[y];}
    }
  }
  function reconstruct(samples,size,config){
    const {freq,phase,horizontal=true,partial=1,filter='rect',returnSpectrum=false,reconstruction='real',phaseRamp=0,phaseWeight}=config;
    const real=Float64Array.from(samples), imag=new Float64Array(samples.length);
    if(phaseRamp)for(let i=0;i<real.length;i++){
      const phaseAngle=phaseRamp*(i%size/size-.5),value=real[i];
      real[i]=value*Math.cos(phaseAngle);imag[i]=value*Math.sin(phaseAngle);
    }
    transform2(real,imag,size,false);
    const phaseReal=reconstruction==='phase'?new Float64Array(real.length):null;
    const phaseImag=phaseReal&&new Float64Array(real.length);
    const spectrum=returnSpectrum?new Float32Array(real.length):null;
    const signed=i=>i<size/2?i:i-size;
    const freqMin=-Math.floor(freq/2), phaseMin=-Math.floor(phase/2);
    const phaseMax=phaseMin+phase;
    const partialMin=phaseMax-Math.ceil(phase*partial);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const kf=signed(horizontal?x:y),kp=signed(horizontal?y:x),i=y*size+x;
      let weight=Number(kf>=freqMin&&kf<freqMin+freq&&kp>=partialMin&&kp<phaseMax);
      if(weight&&filter==='hann')weight=(.5+.5*Math.cos(2*Math.PI*kf/freq))*(.5+.5*Math.cos(2*Math.PI*kp/phase));
      if(weight&&phaseWeight)weight*=phaseWeight(kp,phase);
      real[i]*=weight;imag[i]*=weight;
      // Estimate a slowly varying image phase from symmetrically acquired data.
      if(phaseReal&&Math.abs(kp)<Math.max(1,Math.min(-partialMin,phaseMax-1))&&Math.abs(kf)<freq/2){
        phaseReal[i]=real[i];phaseImag[i]=imag[i];
      }
      if(spectrum){
        const shifted=((y+size/2)%size)*size+(x+size/2)%size;
        spectrum[shifted]=Math.log1p(Math.hypot(real[i],imag[i]));
      }
    }
    transform2(real,imag,size,true);
    if(phaseReal)transform2(phaseReal,phaseImag,size,true);
    let display=real;
    if(reconstruction==='magnitude')display=Float64Array.from(real,(value,i)=>Math.hypot(value,imag[i]));
    if(phaseReal)display=Float64Array.from(real,(value,i)=>{
      const angle=Math.atan2(phaseImag[i],phaseReal[i]);
      return value*Math.cos(angle)+imag[i]*Math.sin(angle);
    });
    return {real,imag,spectrum,display};
  }
  return {transform2,reconstruct};
})();
