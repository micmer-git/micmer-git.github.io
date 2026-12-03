/* Deterministic supervised example. Input order: blade count, outlet angle [deg],
   flow [m³/h], inlet absolute pressure [kPa]. Output order: hydraulic loss
   [kPa], estimated minimum pressure minus vapour pressure [kPa]. */
(() => {
  'use strict';
  const limits = [[5,9],[20,40],[20,60],[35,95]];
  const vapour = 2.34;
  const maxEpoch = 160;
  function generator(seed) {
    return () => {seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  }
  function reference([blades,angle,flow,inlet]) {
    const area = 0.0025 * (1 - 0.012 * (blades-7));
    const velocity = flow / (3600 * area);
    const dynamic = 998 * velocity * velocity / 2000;
    const incidence = (flow-42)/22 - (angle-30)/34;
    const lossFactor = 0.66 + 0.18*incidence*incidence + 0.014*(blades-7)**2;
    const inletFactor = 2.04 + 0.12*incidence + 0.022*(30-angle) + 0.018*(blades-7);
    return [dynamic*lossFactor, inlet-dynamic*inletFactor-vapour];
  }
  const norm = values => values.map((value,i) => 2*(value-limits[i][0])/(limits[i][1]-limits[i][0])-1);
  const outside = values => values.some((value,i) => value<limits[i][0] || value>limits[i][1]);
  function buildData() {
    const random=generator(30257), sets={train:[],val:[],test:[]};
    for(let i=0;i<5;i++) for(let j=0;j<5;j++) {
      const fold=(i+2*j)%5, subset=fold===1?'val':fold===2?'test':'train';
      for(let k=0;k<4;k++) for(let m=0;m<4;m++) {
        const values=[5+i,20+5*j,20+(k+random())*10,35+(m+random())*15];
        sets[subset].push({x:norm(values),y:reference(values)});
      }
    }
    return sets;
  }
  const count=44;  // 4×6 weights, 6 hidden biases, 6×2 weights, 2 output biases
  function forward(w,x) {
    const h=new Float64Array(6),y=new Float64Array(2);
    for(let j=0;j<6;j++){
      let sum=w[24+j];for(let i=0;i<4;i++) sum+=x[i]*w[i*6+j];
      h[j]=Math.tanh(sum);
    }
    for(let o=0;o<2;o++){
      let sum=w[42+o];for(let j=0;j<6;j++) sum+=h[j]*w[30+j*2+o];y[o]=sum;
    }
    return {h,y};
  }
  function fit() {
    const sets=buildData(), random=generator(1997), means=[0,0], scales=[0,0];
    for(const point of sets.train) for(let j=0;j<2;j++) means[j]+=point.y[j]/sets.train.length;
    for(const point of sets.train) for(let j=0;j<2;j++) scales[j]+=(point.y[j]-means[j])**2/sets.train.length;
    scales.forEach((v,j)=>scales[j]=Math.sqrt(v));
    const w=Float64Array.from({length:count},()=>0);
    for(let i=0;i<count;i++) if(i<24 || i>=30&&i<42) w[i]=(random()-0.5)*0.84;
    const moment=new Float64Array(count),speed=new Float64Array(count),order=sets.train.map((_,i)=>i);
    const history=[]; let iteration=0,best=0;
    const denorm = (value,j)=>value*scales[j]+means[j];
    function score(weights,subset) {
      const mae=[0,0];let squared=0;
      for(const row of subset) {
        const pred=forward(weights,row.x).y;
        for(let o=0;o<2;o++){const delta=(denorm(pred[o],o)-row.y[o]);mae[o]+=Math.abs(delta)/subset.length;squared+=(delta/scales[o])**2/(2*subset.length);}
      }
      return {mae,nrmse:Math.sqrt(squared)};
    }
    function save(epoch) {
      const snap={epoch,w:Array.from(w),train:score(w,sets.train),val:score(w,sets.val)};
      history.push(snap);
      if(snap.val.nrmse < history[best].val.nrmse) best=epoch;
    }
    save(0);
    for(let epoch=1;epoch<=maxEpoch;epoch++) {
      for(let last=order.length-1;last>0;last--){const next=Math.floor(random()*(last+1));[order[last],order[next]]=[order[next],order[last]];}
      for(let start=0;start<order.length;start+=24) {
        const g=new Float64Array(count);
        for(let index=start;index<start+24;index++) {
          const row=sets.train[order[index]],{h,y}=forward(w,row.x),back=new Float64Array(6);
          for(let o=0;o<2;o++){
            const err=(y[o]-(row.y[o]-means[o])/scales[o])/24;g[42+o]+=err;
            for(let j=0;j<6;j++){g[30+j*2+o]+=err*h[j];back[j]+=err*w[30+j*2+o];}
          }
          for(let j=0;j<6;j++){const dh=back[j]*(1-h[j]*h[j]);g[24+j]+=dh;for(let i=0;i<4;i++)g[i*6+j]+=dh*row.x[i];}
        }
        iteration++;
        const a=0.012*Math.sqrt(1-0.999**iteration)/(1-0.9**iteration);
        for(let k=0;k<count;k++){moment[k]=0.9*moment[k]+0.1*g[k];speed[k]=0.999*speed[k]+0.001*g[k]*g[k];w[k]-=a*moment[k]/(Math.sqrt(speed[k])+1e-8);}
      }
      save(epoch);
    }
    const blind=score(history[best].w,sets.test);
    return {history,best,blind,predict(values,epoch=best){
      const x=norm(values),z=forward(history[epoch].w,x);
      return {x,h:z.h,y:Array.from(z.y,denorm),ref:reference(values),outside:outside(values)};
    }};
  }
  const api={fit,reference,limits,maxEpoch,vapour};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  else window.StudioModel=api;
})();
