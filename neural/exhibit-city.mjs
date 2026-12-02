import * as T from './vendor/three.module.min.js';

function piece(parent,geometry,color,x,y,z,metalness=.15){
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.48,metalness}));
  mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function rod(parent,a,b,width,color){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),delta=end.clone().sub(start);
  const mesh=piece(parent,new T.CylinderGeometry(width,width,delta.length(),10),color,0,0,0);
  mesh.position.copy(start).lerp(end,.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return mesh;
}
function wheel(parent,radius,color){
  const shape=new T.Shape();
  for(let i=0;i<56;i++){
    const r=i%4===0||i%4===3 ? radius*.83 : radius;
    const a=2*Math.PI*i/56;shape[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);
  }
  shape.closePath();const hole=new T.Path();hole.absarc(0,0,radius*.57,0,2*Math.PI,true);shape.holes.push(hole);
  return piece(parent,new T.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:1}),color,0,0,0,.42);
}
function profile(group,kit){
  const instrument=new T.Group();instrument.position.set(0,-.08,-3.85);group.add(instrument);
  const stone='#394e52',bronze='#b58450',gold='#ffd38e',ivory='#fff0c8';
  const base=(r,y,h,c)=>piece(instrument,new T.CylinderGeometry(r,r*1.04,h,48),c,0,y,0);
  base(.91,-2.36,.3,stone);base(.42,-1.69,1.24,'#526463');base(.91,-.96,.21,bronze);
  base(.89,-.82,.12,stone);
  // An armillary sculpture in the public square. Each setting places a different
  // piece of Michele's work inside the brass meridian.
  const rim=piece(instrument,new T.TorusGeometry(.74,.035,10,72),bronze,0,.05,0,.57);
  rim.rotation.y=-.35;
  for(const s of [-1,1])rod(instrument,[s*.76,-.77,0],[s*.73,.07,0],.047,bronze);
  const exhibits=[new T.Group(),new T.Group(),new T.Group()];
  exhibits.forEach(g=>{g.position.y=.045;instrument.add(g);});
  const gear=wheel(exhibits[0],.51,'#e1a566');gear.rotation.set(.16,-.45,.12);
  for(let i=0;i<5;i++){
    const a=i/5*Math.PI*2;
    rod(gear,[0,0,.08],[Math.cos(a)*.32,Math.sin(a)*.32,.08],.034,'#c8945f');
  }
  const hub=piece(gear,new T.CylinderGeometry(.113,.14,.23,20),'#c4c6b8',0,0,.09,.46);
  hub.rotation.x=Math.PI/2;
  for(let i=0;i<18;i++){
    const a=-2.2+i*.18;
    piece(exhibits[0],new T.SphereGeometry(.017+(i%4)*.009,8,6),'#76d4dc',Math.sin(a)*.60,-.04-Math.cos(a)*.47,.26);
  }
  for(let i=0;i<5;i++){
    const m=piece(exhibits[1],new T.TorusGeometry(.28+i*.038,.026,8,48),'#dac39c',0,0,(i-2)*.13);
    m.rotation.set(.37,-.7,.1);m.scale.y=.7+i*.06;
  }
  const nodes=[[-.42,-.22,.13],[-.18,.37,-.10],[.12,.02,.28],[.45,.24,-.05],[.3,-.36,-.16]];
  for(const [i,n] of nodes.entries()){
    piece(exhibits[2],new T.IcosahedronGeometry(i===2?.14:.093,1),i===2?gold:'#8ed5d1',...n);
    if(i!==2)rod(exhibits[2],n,nodes[2],.019,bronze);
  }
  // Front lettering belongs to the plinth and marquee, visible even with the sky behind.
  for(const side of [-1,1])rod(instrument,[side*.96,-.85,-.26],[side*.96,.91,-.26],.021,bronze);
  rod(instrument,[-1.28,.92,-.23],[1.28,.92,-.23],.022,bronze);
  kit.text(instrument,'Michele Merelli',.014,1.015,-.24,{size:.211,maxWidth:2.61,color:'#293e42',depth:.09});
  kit.text(instrument,'Michele Merelli',0,1.036,-.151,{size:.211,maxWidth:2.61,color:ivory,depth:.065});
  const fascia=piece(instrument,new T.BoxGeometry(2.21,.47,.32),stone,0,-.97,.94);
  const caption=kit.text(fascia,'',0,.116,.176,{size:.089,maxWidth:2.07,color:ivory});
  const names=['Particleworks','Design studies','Engineering AI'];
  const descriptions=['Eight years of particle simulation','Exploring designs with modeFRONTIER','A solver that agents can run'];
  let selected=0;
  const markers=[];
  function choose(i,report=true){
    selected=i;exhibits.forEach((g,j)=>g.visible=i===j);caption.userData.setText(descriptions[i]);
    markers.forEach((m,j)=>m.material.color.set(i===j?'#ffe5ab':'#899792'));
    if(report)kit.announce(names[i]+'. '+descriptions[i]+'.');
  }
  names.forEach((name,i)=>{
    const key=new T.Group();key.position.set((i-1)*.71,-.108,.185);fascia.add(key);
    const bezel=piece(key,new T.CylinderGeometry(.074,.086,.053,24),bronze,-.245,0,.008);
    bezel.rotation.x=Math.PI/2;
    const marker=piece(key,new T.CylinderGeometry(.053,.053,.04,24),gold,-.245,0,.044);
    marker.rotation.x=Math.PI/2;markers.push(marker);
    kit.text(key,name,.083,0,.028,{size:.058,maxWidth:.49,color:ivory});
    const hit=new T.Mesh(new T.BoxGeometry(.67,.16,.10),new T.MeshBasicMaterial({visible:false}));
    key.add(hit);kit.action(key,name,()=>choose(i));
  });
  kit.action(rim,'Turn the career sculpture',()=>choose((selected+1)%3),{dwell:false});
  exhibits.forEach(g=>kit.action(g,'Turn the career sculpture',()=>choose((selected+1)%3),{dwell:false}));
  choose(0,false);
  return {enter:()=>choose(0,false),update(t){gear.rotation.z=.12+t*.15;exhibits[1].rotation.y=Math.sin(t*.25)*.37;exhibits[2].rotation.y=t*.19;}};
}

function conferences(group,kit,architecture){
  const screen=architecture.getObjectByName('Auditorium projection');
  const canvas=document.createElement('canvas');canvas.width=1440;canvas.height=770;
  const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  screen.material.map=texture;screen.material.needsUpdate=true;
  const talks=[
    {city:'Valencia',name:'ICEM 2022',lines:['Oil jets and winding cooling','in electric machines.'],accent:'#8eddd1'},
    {city:'Berlin',name:'CTI Symposium',lines:['Splash lubrication and','churning losses in e-drives.'],accent:'#ffc394'}
  ];
  let index=0;
  const body=new T.Group();body.position.set(0,-.89,-3.3);group.add(body);
  piece(body,new T.BoxGeometry(1.86,.13,.8),'#855a41',0,0,0);
  for(const x of [-.79,.79])for(const z of [-.29,.29])rod(body,[x,-1.80,z],[x,-.06,z],.05,'#816c53');
  const selectors=[],mint='#a1ded2';
  function project(i,report=true){
    index=i;const talk=talks[i],w=canvas.width,h=canvas.height;
    ctx.fillStyle='#182f3a';ctx.fillRect(0,0,w,h);
    ctx.fillStyle=talk.accent;ctx.fillRect(68,76,80,7);
    ctx.font='500 33px Geist Mono, monospace';ctx.fillText('CONFERENCE  /  '+talk.city.toUpperCase(),68,148);
    ctx.fillStyle='#fff0d6';ctx.font='560 88px Geist, Arial';ctx.fillText(talk.name,66,294);
    ctx.font='42px Geist, Arial';talk.lines.forEach((line,n)=>ctx.fillText(line,70,410+n*61));
    ctx.font='29px Geist, Arial';ctx.fillStyle=talk.accent;ctx.fillText('Michele Merelli  ·  Particleworks',70,h-78);
    // Original explanatory diagrams for the two subjects; the talk is selected
    // by its physical slide, and the light changes on the auditorium screen.
    ctx.save();ctx.translate(1092,364);
    if(i===0){
      for(let j=0;j<24;j++){
        ctx.save();ctx.rotate(j*Math.PI/12);ctx.fillStyle='#849d9e';
        ctx.fillRect(-13,-188,26,70);ctx.strokeStyle='#eda476';ctx.lineWidth=7;
        ctx.beginPath();ctx.roundRect(-17,-153,34,61,11);ctx.stroke();ctx.restore();
      }
      ctx.strokeStyle='#b8c5bd';ctx.lineWidth=13;ctx.beginPath();ctx.arc(0,0,186,0,Math.PI*2);ctx.stroke();
      for(let j=0;j<5;j++){
        ctx.strokeStyle=j%2?'#79f8e4':'#60a9bc';ctx.lineWidth=4-j*.4;ctx.beginPath();
        ctx.moveTo(-182,-196);ctx.quadraticCurveTo(-145+j*7,-178,-101+j*9,-111+j*3);ctx.stroke();
      }
    }else{
      function gear(cx,cy,r,n){
        ctx.beginPath();for(let j=0;j<n*4;j++){
          const a=j/(n*4)*Math.PI*2,rr=j%4===0||j%4===3?r*.87:r;
          ctx[j?'lineTo':'moveTo'](cx+rr*Math.cos(a),cy+rr*Math.sin(a));
        }
        ctx.closePath();ctx.strokeStyle='#e7b384';ctx.lineWidth=8;ctx.stroke();
        ctx.beginPath();ctx.arc(cx,cy,r*.46,0,Math.PI*2);ctx.stroke();
      }
      gear(-68,40,113,16);gear(66,-64,80,11);
      ctx.strokeStyle='#88cdce';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-191,136);
      ctx.bezierCurveTo(-12,93,30,181,185,120);ctx.stroke();
      for(let j=0;j<18;j++){const a=j/18*1.9;ctx.beginPath();ctx.arc(-67-Math.cos(a)*139,47-Math.sin(a)*151,2+j%4,0,Math.PI*2);ctx.fillStyle='#96dce1';ctx.fill();}
    }
    ctx.textAlign='center';ctx.font='25px Geist Mono, monospace';ctx.fillStyle=talk.accent;
    ctx.fillText(i?'GEAR MESH  /  SPLASH':'STATOR  /  OIL JET',0,246);ctx.restore();
    texture.needsUpdate=true;
    selectors.forEach((s,j)=>{s.position.y=i===j?.24:.12;s.rotation.z=i===j?-.06:.045;});
    if(report)kit.announce(talk.city+'. '+talk.name+'. '+talk.lines.join(' '));
  }
  talks.forEach((talk,i)=>{
    const slide=new T.Group();slide.position.set((i-.5)*.84,.12,.02);body.add(slide);
    piece(slide,new T.BoxGeometry(.74,.52,.06),'#ece0bd',0,.23,0);
    piece(slide,new T.BoxGeometry(.62,.27,.012),i?'#57392f':'#163f4b',0,.275,.038);
    const art=wheel(slide,.082,i?'#f4b080':mint);art.position.set(-.19,.28,.05);art.scale.z=.12;
    kit.text(slide,i?'CTI':'ICEM',.079,.268,.051,{size:.083,maxWidth:.32});
    kit.text(slide,talk.city,0,.048,.045,{size:.068,maxWidth:.63,color:'#1d343a',depth:.008});
    selectors.push(slide);kit.action(slide,'Project '+talk.city,()=>project(i));
  });
  const projector=piece(body,new T.BoxGeometry(.46,.29,.48),'#263942',-1.10,.12,-.32);
  const lens=piece(projector,new T.CylinderGeometry(.108,.13,.23,18),'#d0b782',0,.02,-.31);lens.rotation.x=Math.PI/2;
  kit.action(projector,'Change projected talk',()=>project(1-index));
  kit.text(body,'Select a slide to project the talk',0,-.015,.412,{size:.064,maxWidth:1.55,color:'#fff0cc'});
  project(0,false);
  return {enter:()=>project(0,false)};
}
export function buildCityExhibit(id,group,kit,architecture){
  return id==='lake'?profile(group,kit):conferences(group,kit,architecture);
}
