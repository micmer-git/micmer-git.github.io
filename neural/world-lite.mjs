/* Lightweight, non-headset view for devices without WebGL. Same navigation model. */
import {Vector3, Euler} from './vendor/three.module.min.js';
export function createLightRenderer() {
  const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)throw new Error('Canvas unavailable');
  let width=1,height=1,ratio=1;
  const art=new Image();art.src=new URL('./assets/lausanne.png',import.meta.url).href;
  const projection=new Vector3(), euler=new Euler();
  function point(position,camera){
    const local=position.clone().applyMatrix4(camera.matrixWorldInverse);
    if(local.z>=-.05)return null;
    projection.copy(position).project(camera);return {x:(projection.x*.5+.5)*width,y:(-.5*projection.y+.5)*height,depth:-local.z};
  }
  function renderLake(camera,bubbles,bursts,time){
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#18223c';ctx.fillRect(0,0,width,height);
    euler.setFromQuaternion(camera.quaternion,'YXZ');
    const artH=Math.max(height*1.05,width*.43),artW=artH*(art.naturalWidth||1050)/(art.naturalHeight||578);
    const shift=euler.y*artW/2.1, y=height*.55-artH*.75+euler.x*height;
    if(art.complete&&art.naturalWidth){
      ctx.fillStyle='#213e60';ctx.fillRect(0,Math.max(0,y+artH-2),width,height);
      ctx.imageSmoothingEnabled=false;
      for(let i=-3;i<=3;i++){
        const x=width/2-artW/2+((shift% (artW*2))+i*artW);
        ctx.save();if(Math.abs(i)%2===1){ctx.translate(x+artW,0);ctx.scale(-1,1);ctx.drawImage(art,0,y,artW,artH);}else ctx.drawImage(art,x,y,artW,artH);ctx.restore();
      }
      ctx.imageSmoothingEnabled=true;
    }
    const shade=ctx.createLinearGradient(0,0,0,height);shade.addColorStop(0,'#060e2840');shade.addColorStop(.55,'#060e2800');shade.addColorStop(1,'#060e2870');ctx.fillStyle=shade;ctx.fillRect(0,0,width,height);
    const focal=height/(2*Math.tan(camera.fov*Math.PI/360));
    for(const b of [...bubbles].sort((a,b)=>b.group.position.distanceTo(camera.position)-a.group.position.distanceTo(camera.position))){
      if(!b.group.visible)continue;
      const p=point(b.group.position,camera);if(!p)continue;
      const r=focal*.58/p.depth;if(p.x < -r*2 || p.x>width+r*2)continue;
      const glow=ctx.createRadialGradient(p.x-r*.3,p.y-r*.45,0,p.x,p.y,r);
      glow.addColorStop(0,b.chapter.color+'6b');glow.addColorStop(.2,b.chapter.color+'17');glow.addColorStop(.7,'#16264155');glow.addColorStop(1,b.chapter.color+'55');
      ctx.fillStyle=glow;ctx.strokeStyle=b.chapter.color+'b0';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.ellipse(p.x,p.y,r*1.28,r*.24,-.3,0,Math.PI*2);ctx.strokeStyle=b.chapter.color+'65';ctx.stroke();
      ctx.fillStyle=b.chapter.color;
      for(const cube of b.icon.children){const wp=cube.getWorldPosition(new Vector3()),cp=point(wp,camera);if(cp){const side=focal*.055/cp.depth;ctx.fillRect(cp.x-side/2,cp.y-side/2,side,side);}}
      const label=point(b.label.getWorldPosition(new Vector3()),camera);if(label){
        ctx.textAlign='center';ctx.shadowColor='#080c22';ctx.shadowBlur=10;
        ctx.font=`500 ${Math.max(14,focal*.16/p.depth)}px Geist,sans-serif`;ctx.fillStyle=b.chapter.color;ctx.fillText(b.chapter.title,label.x,label.y-8);
        ctx.font=`${Math.max(9,focal*.065/p.depth)}px "Geist Mono",monospace`;ctx.fillStyle='#d5dfef';ctx.fillText(b.chapter.caption,label.x,label.y+13);ctx.shadowBlur=0;
      }
    }
    for(const burst of bursts){const a=burst.mesh.geometry.attributes.position;ctx.fillStyle='#ffcfad';ctx.globalAlpha=Math.max(0,1-burst.life/1.1);for(let i=0;i<a.count;i++){const p=point(new Vector3(a.array[i*3],a.array[i*3+1],a.array[i*3+2]),camera);if(p){const s=focal*.065/p.depth;ctx.fillRect(p.x,p.y,s,s);}}ctx.globalAlpha=1;}
  }
  return {domElement:canvas,setPixelRatio(r){ratio=Math.min(r,1.5);},getPixelRatio(){return ratio;},setSize(w,h){width=w;height=h;canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);},setRenderTarget(){},setViewport(){},render(){},renderLake,light:true};
}
