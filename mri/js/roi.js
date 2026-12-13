'use strict';

const mriRoi = (() => {
  function measure(pixels,size,roi){
    let count=0,mean=0,m2=0;
    const radius=roi.radius*size, cx=roi.x*size, cy=roi.y*size;
    for(let y=Math.max(0,Math.ceil(cy-radius));y<Math.min(size,cy+radius);y++){
      for(let x=Math.max(0,Math.ceil(cx-radius));x<Math.min(size,cx+radius);x++){
        if(roi.shape==='circle'&&(x-cx)**2+(y-cy)**2>radius**2)continue;
        const sample=pixels[y*size+x];count++;
        const delta=sample-mean;
        mean+=delta/count;m2+=delta*(sample-mean);
      }
    }
    return {count,mean,sd:count>1?Math.sqrt(m2/(count-1)):null};
  }
  function summarize(pixels,size,a,b){
    const first=measure(pixels,size,a),second=measure(pixels,size,b);
    const dof=first.count+second.count-2;
    const pooled=first.sd!==null&&second.sd!==null&&dof>0?Math.sqrt(((first.count-1)*first.sd**2+(second.count-1)*second.sd**2)/dof):null;
    return {first,second,snr:first.sd>0?first.mean/first.sd:null,cnr:pooled>0?Math.abs(first.mean-second.mean)/pooled:null};
  }
  return {measure,summarize};
})();
