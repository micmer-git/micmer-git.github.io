(() => {
  'use strict';
  const tau=Math.PI*2;
  const mono='GeistMono,Consolas,monospace';
  function surface(canvas){
    const r=canvas.getBoundingClientRect(), dpr=Math.min(window.devicePixelRatio||1,2);
    if(!r.width||!r.height)return null;
    const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,r.width,r.height);
    return {ctx,w:r.width,h:r.height};
  }
  function path(ctx,pts,close=false){
    ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);
    for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);
    if(close)ctx.closePath();
  }
  const polar=(r,a,z)=>({x:r*Math.cos(a),y:r*Math.sin(a),z});
  function rotor(canvas,values,time,phase) {
    const s=surface(canvas);if(!s)return;
    const {ctx,w,h}=s,[blades,angle,flow,inlet]=values;
    const k=Math.min(w*.365,h*.65), cx=w*.49,cy=h*.565;
    function proj(v){return {x:cx+v.x*k,y:cy+(-v.y*.61-v.z*.82)*k,d:-v.y*.8+v.z*.61};}
    function trace(pts,stroke,width=1,closed=false){
      path(ctx,pts.map(proj),closed);ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();
    }
    // Axonometric datum and projection marks are fixed to the housing.
    for(let i=-5;i<=5;i++){
      const a=i/4;trace([{x:a,y:-1.22,z:-.22},{x:a,y:1.22,z:-.22}],'#253034',.6);
      trace([{x:-1.25,y:a,z:-.22},{x:1.25,y:a,z:-.22}],'#253034',.6);
    }
    const orbit=(r,z,a=0,b=tau,n=84)=>Array.from({length:n+1},(_,i)=>polar(r,a+(b-a)*i/n,z));
    ctx.setLineDash([2,4]);trace(orbit(1.13,-.17),'#607778',.8);ctx.setLineDash([]);
    const faces=[];
    function face(pts,paint,edge=''){
      const v=pts.map(proj);faces.push({v,d:v.reduce((a,p)=>a+p.d,0)/v.length,paint,edge});
    }
    function paintFaces(){
      faces.sort((a,b)=>a.d-b.d);ctx.lineWidth=.6;ctx.lineJoin='round';
      for(const f of faces){path(ctx,f.v,true);ctx.fillStyle=f.paint;ctx.fill();if(f.edge){ctx.strokeStyle=f.edge;ctx.stroke();}}
      faces.length=0;
    }
    const ring=(r1,z1,r2,z2,top=false,base=0)=>{
      for(let j=0;j<90;j++){
        const a=tau*j/90,b=tau*(j+1)/90,lit=(1+Math.cos(a+1.6))/2;
        const g=Math.round((top?58:38)+(top?28:59)*lit+base);
        const color=top?'rgb('+g+','+(g+10)+','+(g+12)+')':'rgb('+g+','+(g+7)+','+(g+6)+')';
        face([polar(r1,a,z1),polar(r1,b,z1),polar(r2,b,z2),polar(r2,a,z2)],color,color);
      }
    };
    ring(.23,-.145,1.015,-.145,true);ring(1.015,-.145,1.015,-.08);
    ring(1.015,-.08,1.00,-.05,false,35);ring(1.00,-.05,.23,-.05,true);
    paintFaces();
    ring(.277,-.04,.245,.21,false,40);ring(.245,.21,.205,.26,true,35);ring(.205,.26,.12,.26,true,50);
    ring(.12,.26,.115,.14,false,-8);ring(.115,.14,0,.14,true,-38);
    const rot=-.45+time*.07;
    for(let blade=0;blade<blades;blade++){
      const start=tau*blade/blades+rot, twist=.38+(50-angle)*.034;
      function bladePoint(t,side,top){
        const r=.255+t*.718, a=start-twist*(.18*t+.82*t*t)+side*(.033-.014*t);
        return polar(r,a,top?.255-.09*t+.038*Math.sin(Math.PI*t):-.047);
      }
      for(let j=0;j<26;j++){
        const t=j/26,u=(j+1)/26,mid=(t+u)/2;
        const facet=start-twist*(.18*mid+.82*mid*mid)-1.2*mid;
        for(const side of [-1,1]){
          const direction=bladePoint(u,side,true).x-bladePoint(t,side,true).x;
          if(side*direction>0)continue;
          const light=.5+.5*side*Math.cos(facet+.8);
          const level=Math.round(64+light*99+22*Math.sin(Math.PI*mid));
          const color='rgb('+(level+12)+','+(level+9)+','+(level+2)+')';
          face([bladePoint(t,side,false),bladePoint(u,side,false),bladePoint(u,side,true),bladePoint(t,side,true)],color,color);
        }
        const hi=Math.round(178+42*(.5+.5*Math.sin(facet)));
        const top='rgb('+(hi+12)+','+(hi+9)+','+(hi-1)+')';
        face([bladePoint(t,-1,true),bladePoint(u,-1,true),bladePoint(u,1,true),bladePoint(t,1,true)],top,top);
      }
      for(const end of [0,1])face([bladePoint(end,-1,false),bladePoint(end,1,false),bladePoint(end,1,true),bladePoint(end,-1,true)],'#8d968f','#8d968f');
    }
    paintFaces();
    // Stream traces are illustrative. Speed follows input Q; hue flags low suction pressure.
    const tint=inlet<43&&flow>50?'255,133,117':'145,228,209';
    for(let i=0;i<blades;i++){
      const start=i*tau/blades+rot+.32;
      const line=t=>polar(.27+t*1.03,start-(.53+(48-angle)*.031)*t*t,.32-.17*t+.07*t*t);
      const t0=(time*(.05+flow*.0012)+i*.217)%1;
      trace(Array.from({length:34},(_,n)=>line(n/33)),'rgba('+tint+',.25)',.85);
      const end=Math.min(1,t0+.11);
      trace(Array.from({length:7},(_,n)=>line(t0+(end-t0)*n/6)),'rgba('+tint+',.91)',1.55);
      const d=proj(line(end));ctx.fillStyle='rgba('+tint+',1)';ctx.fillRect(d.x-1.2,d.y-1.2,2.4,2.4);
    }
    // Fixed eye reference so geometry changes can be compared at a glance.
    const center=proj({x:0,y:0,z:.28});
    const step=w<220?5:10, origin={x:w*.75,y:h*.12};
    ctx.strokeStyle='#9ba9a5';ctx.lineWidth=.7;path(ctx,[{x:center.x+2,y:center.y-4},{x:origin.x-step,y:origin.y+step},{x:origin.x+step,y:origin.y+step}]);ctx.stroke();
    if(w>240){ctx.fillStyle='#aab6b0';ctx.font='9px '+mono;ctx.textAlign='left';ctx.fillText('Occhio',origin.x-3,origin.y+4);}
  }
  function network(canvas,values,model,epoch,time) {
    const s=surface(canvas);if(!s)return;
    const {ctx,w,h}=s, {x,h:hidden,y}=model.predict(values,epoch),weights=model.history[epoch].w;
    const compact=w<230,pad=compact?19:31, left=pad+4,middle=w*.49,right=w-pad;
    const col=(n,xp,start,end)=>Array.from({length:n},(_,i)=>({x:xp,y:h*(start+(end-start)*i/(n-1))}));
    const inputs=col(4,left,.18,.80),mid=col(6,middle,.12,.85),outs=col(2,right,.34,.65);
    function link(a,b,weight,phase){
      const length=Math.abs(weight),positive=weight>=0, rgb=positive?'132,213,200':'242,101,110';
      const opacity=.13+Math.min(.6,length*.45),bw=compact?.65:.95;
      ctx.strokeStyle='rgba('+rgb+','+opacity+')';ctx.lineWidth=bw+Math.min(1.9,length*1.12);
      path(ctx,[a,b]);ctx.stroke();
      if(length>.20){const t=(time*.52+phase)%1;ctx.beginPath();ctx.arc(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,1.25+Math.min(.8,length*.33),0,tau);ctx.fillStyle='rgba('+rgb+',.87)';ctx.fill();}
    }
    inputs.forEach((a,i)=>mid.forEach((b,j)=>link(a,b,weights[i*6+j],(i*.15+j*.19)%1)));
    mid.forEach((a,j)=>outs.forEach((b,o)=>link(a,b,weights[30+j*2+o],(j*.13+o*.37)%1)));
    function node(p,size,v){
      ctx.beginPath();ctx.arc(p.x,p.y,size,0,tau);ctx.fillStyle='#171d20';ctx.fill();ctx.strokeStyle=v>=0?'#99ccbd':'#de9295';ctx.lineWidth=1.3;ctx.stroke();
      ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1.5,size*.48*Math.min(1.4,.28+Math.abs(v))),0,tau);ctx.fillStyle=v>=0?'#a5e5d6':'#f2939c';ctx.fill();
    }
    const size=compact?4.7:7.1;inputs.forEach((p,i)=>node(p,size,x[i]));mid.forEach((p,j)=>node(p,size,hidden[j]));outs.forEach((p,i)=>node(p,size+1,y[i]/35));
    ctx.font=(compact?'9':'11')+'px '+mono;ctx.fillStyle='#c9d6d1';
    ['Z','β','Q','p'].forEach((label,i)=>{ctx.textAlign='right';ctx.fillText(label,inputs[i].x-size-5,inputs[i].y+3);});
    ['Δp','M'].forEach((label,i)=>{ctx.textAlign='left';ctx.fillText(label,outs[i].x+size+4,outs[i].y+3);});
  }
  function chart(canvas,model,epoch){
    const s=surface(canvas);if(!s)return;
    const {ctx,w,h}=s,n=model.history.length-1, hh=h-6, xa=e=>2+(w-5)*e/n, ya=v=>2+hh*(1-Math.log(1+v*20)/Math.log(1+model.history[0].val.nrmse*22));
    for(let i=0;i<4;i++){ctx.strokeStyle='#354143';ctx.lineWidth=.6;path(ctx,[{x:0,y:3+hh*i/3},{x:w,y:3+hh*i/3}]);ctx.stroke();}
    for(const [type,color] of [['train','#b1b9b4'],['val','#93e0ca']]){
      const pts=model.history.slice(0,epoch+1).map((snap,i)=>({x:xa(i),y:ya(snap[type].nrmse)}));
      path(ctx,pts);ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke();
    }
    const marker=xa(epoch);ctx.strokeStyle='#f97882';ctx.setLineDash([2,3]);path(ctx,[{x:marker,y:0},{x:marker,y:h}]);ctx.stroke();ctx.setLineDash([]);
  }
  window.StudioDraw={rotor,network,chart};
})();
