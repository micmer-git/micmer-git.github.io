import * as T from './vendor/three.module.min.js';

const tau = Math.PI * 2;
const v = (x,y,z) => new T.Vector3(x,y,z);
const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
const hash = n => {const a=Math.sin(n*57.17+2.01)*43758.55;return a-Math.floor(a);};
const yAxis = v(0,1,0);

// Batch the structural steel, masonry and instrument fittings. Dynamic instruments stay separate.
function architecture(group) {
  const geometries = {
    box: new T.BoxGeometry(1,1,1), cylinder:new T.CylinderGeometry(1,1,1,32),
    sphere:new T.SphereGeometry(1,16,12), gem:new T.IcosahedronGeometry(1,0)
  };
  const material=new T.MeshBasicMaterial({vertexColors:true});
  const batches=new Map(),tmp=new T.Object3D();
  for(const geometry of Object.values(geometries)){
    const n=geometry.attributes.normal, rgb=[];
    for(let i=0;i<n.count;i++){
      const shade=.64+.19*n.getY(i)+.11*n.getZ(i)-.12*n.getX(i);
      rgb.push(shade,shade+.013,shade+.033);
    }
    geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  }
  function part(kind,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
    tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix();
    if(!batches.has(kind))batches.set(kind,[]);
    batches.get(kind).push([tmp.matrix.clone(),new T.Color(color)]);
  }
  function strut(a,b,r,color){
    const delta=b.clone().sub(a);
    tmp.position.copy(a).lerp(b,.5);tmp.quaternion.setFromUnitVectors(yAxis,delta.clone().normalize());
    tmp.scale.set(r,delta.length(),r);tmp.updateMatrix();
    if(!batches.has('cylinder'))batches.set('cylinder',[]);
    batches.get('cylinder').push([tmp.matrix.clone(),new T.Color(color)]);
  }
  return {part,box:(...args)=>part('box',...args),strut,finish(){
    for(const [kind,batch] of batches){
      const mesh=new T.InstancedMesh(geometries[kind],material,batch.length);
      batch.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
      group.add(mesh);
    }
    for(const [kind,geometry] of Object.entries(geometries))if(!batches.has(kind))geometry.dispose();
  }};
}

function stroke(segments,color,opacity=1){
  return new T.LineSegments(new T.BufferGeometry().setFromPoints(segments),new T.LineBasicMaterial({
    color,transparent:opacity<1,opacity,depthWrite:opacity===1
  }));
}
function ring(parent,radius,tube,color,x,y,z,rx=0,ry=0,rz=0){
  const mesh=new T.Mesh(new T.TorusGeometry(radius,tube,8,64),new T.MeshStandardMaterial({color,metalness:.27,roughness:.48}));
  mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);parent.add(mesh);return mesh;
}
function bodyGeometry(kind) {
  const shape=new T.Shape();
  if(kind===0)shape.absellipse(0,0,.42,.42,0,tau,false,0);
  if(kind===1){shape.moveTo(-.67,-.29);shape.lineTo(.64,-.29);shape.lineTo(.64,.34);shape.closePath();}
  if(kind===2){shape.moveTo(-.74,-.01);shape.bezierCurveTo(-.69,.55,.13,.29,.88,-.055);shape.bezierCurveTo(.12,-.05,-.63,-.31,-.74,-.01);}
  const g=new T.ExtrudeGeometry(shape,{depth:.65,bevelEnabled:true,bevelThickness:.033,bevelSize:.034,bevelSegments:2,curveSegments:26});
  g.translate(0,0,-.325);return g;
}
function tracerPosition(kind,x,j){
  // Schematic streamlines around three cross-sections, deliberately without measured quantities.
  const sign=j%2?1:-1,band=Math.floor(j/2)%6,layer=Math.floor(j/12);
  const y=sign*(.09+band*.119),z=(layer-1)*.31;
  const rise=[.51,.47,.35][kind], width=[.79,1.08,1.23][kind];
  const offset=(x-(kind===1 ? .26 : -.06))/width;
  const crest=Math.exp(-offset*offset);
  const wake=x>.55?Math.sin((x-.55)*7.4+band*.35)*Math.exp(-(x-.55)*1.45)*(1-Math.exp(-(x-.55)*3)):0;
  return [x,y+sign*(rise*crest/(1+.24*band)+[.11,.16,.032][kind]*wake/(1+.31*band)),z];
}

function windTunnel(group,kit){
  const a=architecture(group),{box,part,strut}=a;
  const navy='#233a49',steel='#69858c',base='#344c5c',paint='#e8a94b',white='#eaf3db';
  const z=-5.15,cy=.12;
  // Sawtooth northlights, gusseted trusses and maintenance galleries of a small test hall.
  box(0,-1.81,-3.6,15,.31,14,'#566776');box(0,1.0,-9.6,15,5.62,.24,navy);
  for(const x of [-7.4,7.4]){
    box(x,.52,-3.6,.2,4.7,12.2,navy);
    for(const zz of [-8,-5.5,-3,-.5]){
      box(x*.993,1.55,zz,.21,1.5,2.1,'#577681');
      box(x*.986,1.55,zz,.1,.049,2.1,'#a9b5b3');
    }
  }
  for(let i=0;i<5;i++){
    const zz=-8.5+i*2.35;
    box(0,3.55,zz,15.2,.12,2.26,'#445765',-.16);
    box(0,3.4,zz+1.06,15,.42,.075,'#9fb5b5');
    box(0,2.96,zz+.86,15.1,.14,.12,steel);
    for(const x of [-7.05,-4.7,-2.35,0,2.35,4.7]){
      strut(v(x,2.95,zz+.86),v(x+1.175,3.4,zz+.86),.026,steel);
      strut(v(x+1.175,3.4,zz+.86),v(x+2.35,2.95,zz+.86),.026,steel);
    }
  }
  for(let i=0;i<24;i++)box(-6.9+i*.6,.13,-9.36,.1,3.36,.12,'#364d5c');
  for(const x of [-6.6,6.6]){
    box(x,-.62,-5.3,.7,1.68,6.6,'#465d68');box(x,.26,-5.3,1.25,.126,6.6,steel);
    for(let i=0;i<11;i++)box(x-Math.sign(x)*.56,.65,-8.25+i*.58,.034,.76,.038,paint);
    box(x-Math.sign(x)*.56,1.0,-5.35,.052,.059,6,paint);
  }
  box(0,-1.56,z,9.3,.15,3.3,'#334c58');
  for(const x of [-3.43,3.43]){
    box(x,-1.05,z,.3,.97,1.54,steel);box(x,-1.49,z,.85,.14,1.95,base);
    box(x,-.66,z,.69,.19,1.93,paint);
  }
  // The viewing section is open towards the visitor. The intake and fan share its flow axis.
  const rear = new T.Mesh(new T.PlaneGeometry(5.2,1.65),new T.MeshBasicMaterial({color:'#3e6268',transparent:true,opacity:.43,depthWrite:false}));
  rear.position.set(0,cy,z-.81);group.add(rear);
  for(const yy of [-.7,.93]){
    for(const zz of [-.82,.82])box(0,yy,z+zz,5.69,.10,.10,steel);
    box(0,yy+.043,z+.83,5.7,.024,.021,white);
  }
  for(const x of [-2.82,2.82]){
    for(const zz of [-.82,.82])box(x,cy,z+zz,.12,1.73,.12,paint);
    // Thin perimeter bands catch the warm work lights on the casing.
    for(let i=0;i<3;i++)ring(group,.97+i*.075,.061,i===1?paint:steel,x+Math.sign(x)*(.22+i*.21),cy,z,0,Math.PI/2);
  }
  const fan=new T.Group();fan.position.set(3.21,cy,z);group.add(fan);
  const bladeGeo=new T.BoxGeometry(.067,.65,.25),bladeMat=new T.MeshStandardMaterial({color:'#779396',roughness:.38});
  const blades=new T.InstancedMesh(bladeGeo,bladeMat,11),tmp=new T.Object3D();
  for(let i=0;i<11;i++){
    const t=i*tau/11;tmp.position.set(0,.52*Math.cos(t),.52*Math.sin(t));tmp.rotation.set(t,.08,.24);tmp.updateMatrix();blades.setMatrixAt(i,tmp.matrix);
  }
  fan.add(blades);part('cylinder',3.21,cy,z,.19,.52,.19,paint,0,0,Math.PI/2);
  box(0,-1.27,z,6.36,.38,1.77,navy);box(0,-1.047,z,6.45,.055,1.87,steel);
  part('cylinder',0,-.76,z,.052,1.06,.052,steel);
  const candidates=[0,1,2].map(bodyGeometry);
  const modelMat=new T.MeshStandardMaterial({color:'#eaa751',emissive:'#63401d',emissiveIntensity:.35,metalness:.24,roughness:.37});
  const model=new T.Mesh(candidates[0],modelMat);model.position.set(0,cy,z);model.rotation.set(.16,-.32,0);group.add(model);
  const outlines=candidates.map(g=>new T.EdgesGeometry(g,32));
  const edge=new T.LineSegments(outlines[0],new T.LineBasicMaterial({color:'#edae6c',transparent:true,opacity:.78}));
  model.add(edge);
  const lines=Array.from({length:3},(_,k)=>{
    const points=[];
    for(let j=0;j<36;j++)for(let m=0;m<52;m++)for(let end=0;end<2;end++){
      const x=-2.8+(m+end)/52*5.6,p=tracerPosition(k,x,j);points.push(v(...p));
    }
    const obj=stroke(points,k===1?'#e7d5a1':'#addfd0',.38);obj.position.set(0,cy,z);group.add(obj);return obj;
  });
  const dotCount=108,traces=new T.BufferGeometry();
  const dots=new T.BufferAttribute(new Float32Array(dotCount*3),3);dots.setUsage(T.DynamicDrawUsage);traces.setAttribute('position',dots);
  const mist=new T.Points(traces,new T.PointsMaterial({color:'#d9ffea',size:.04,transparent:true,opacity:.92,depthWrite:false}));
  mist.position.set(0,cy,z);mist.frustumCulled=false;group.add(mist);

  // Three interchangeable profile cartridges on a sloped workbench directly beneath the channel.
  const names=['Round','Wedge','Foil'], lamps=[],backs=[];
  box(0,-1.34,-3.95,2.71,.56,.58,base);box(0,-1.08,-3.95,2.75,.1,.64,steel);
  kit.text(group,'Design wind tunnel',0,1.77,-5.85,{size:.245,maxWidth:4.52,color:'#fff0cc'});
  const status=kit.text(group,'',0,1.52,-5.85,{size:.101,maxWidth:3.15,color:'#dbf2e7'});
  let choice=0,time=0;
  function sample(time){
    for(let i=0;i<dotCount;i++){
      const x=((time*(.74+.12*(i%3))+hash(i+6)*5.58)%5.58)-2.79;
      const [px,py,pz]=tracerPosition(choice,x,i%36);dots.setXYZ(i,px,py,pz);
    }
    dots.needsUpdate=true;
  }
  function setChoice(index,notify=true){
    choice=index;model.geometry=candidates[index];edge.geometry=outlines[index];
    lines.forEach((line,i)=>line.visible=i===index);
    lamps.forEach((lamp,i)=>lamp.material.color.set(i===index?'#fff1a8':'#657c80'));
    backs.forEach((back,i)=>back.material.color.set(i===index?'#52706c':'#283e4c'));
    status.userData.setText(names[index]+' body  ·  illustrative flow');
    sample(time);
    if(notify)kit.announce(names[index]+' body in the test section.');
  }
  names.forEach((name,i)=>{
    const x=(i-1)*.80;
    const button=new T.Mesh(new T.BoxGeometry(.74,.37,.45),new T.MeshBasicMaterial({color:base}));
    button.position.set(x,-.93,-3.86);group.add(button);backs.push(button);
    const mini=new T.Mesh(candidates[i],modelMat);mini.scale.setScalar(.31);mini.position.set(x,-.67,-3.87);mini.rotation.y=-.19;group.add(mini);
    const led=new T.Mesh(new T.BoxGeometry(.51,.029,.03),new T.MeshBasicMaterial());led.position.set(x,-.82,-3.62);group.add(led);lamps.push(led);
    kit.text(group,name,x,-.925,-3.57,{size:.117,maxWidth:.65,color:'#fff4dc'});
    const hit=new T.Mesh(new T.BoxGeometry(.76,.60,.55),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));
    hit.position.set(x,-.83,-3.83);group.add(hit);
    kit.action(hit,'Test '+name.toLowerCase()+' body',()=>setChoice(i));
  });
  a.finish();setChoice(0,false);
  return {enter(){setChoice(0,false);},update(elapsed){time=elapsed;fan.rotation.x=elapsed*1.17;sample(elapsed);}};
}

function observatory(group,kit){
  const arch=architecture(group),{part,box,strut}=arch;
  const brass='#c69c6b', bronze='#826c65', ink='#1d253d', jade='#83cbbf', rose='#e6a680';
  const cz=-4.85, radius=7.6, floor=-1.65;
  part('cylinder',0,floor-.13,cz,7.8,.26,7.8,'#32364d');
  for(const r of [2.78,4.96,7.19])ring(group,r,.018,bronze,0,floor+.015,cz,Math.PI/2);
  const domePoint=(a,h,r)=>v(Math.sin(a)*Math.cos(h)*r,floor+.5+Math.sin(h)*r,cz-Math.cos(a)*Math.cos(h)*r);
  // A cutaway copper cupola. The open entrance has a clear view of its dark celestial vault.
  const verts=[],colors=[], ribs=[], grid=[],stars=[],color=new T.Color(),zenith=new T.Color('#302b47'),cols=48,rows=12;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const theta=k=>-2.03+(i+k)*4.06/cols;
    const height=k=>(j+k)*1.48/rows;
    const a=theta(0),b=theta(1),h=height(0),u=height(1);
    for(const [ang,el] of [[a,h],[a,u],[b,u],[a,h],[b,u],[b,h]]){
      const p=domePoint(ang,el,radius);verts.push(p.x,p.y,p.z);
      color.set('#172134').lerp(zenith,Math.min(1,.17+el*.56));colors.push(color.r,color.g,color.b);
    }
    if(i%6===0)ribs.push(domePoint(a,h,radius-.12),domePoint(a,u,radius-.12));
    if(j===2||j===6||j===10)grid.push(domePoint(a,h,radius-.10),domePoint(b,h,radius-.10));
    if(j===0){
      for(const [angle,lower] of [[a,0],[b,0],[b,1],[a,0],[b,1],[a,1]]){
        const p=domePoint(angle,0,radius);verts.push(p.x,lower?floor-.08:p.y,p.z);
        color.set(lower?'#32384d':'#4a4659');colors.push(color.r,color.g,color.b);
      }
    }
  }
  const vaultGeo=new T.BufferGeometry();
  vaultGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));vaultGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  group.add(new T.Mesh(vaultGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
  group.add(stroke(ribs,'#716477'),stroke(grid,'#61546a',.78));
  for(let i=0;i<550;i++)stars.push(domePoint((hash(i+3)-.5)*3.95,.065+hash(i+984)*1.38,radius-.15));
  group.add(new T.Points(new T.BufferGeometry().setFromPoints(stars),new T.PointsMaterial({color:'#ddd9e5',size:.025,transparent:true,opacity:.76,depthWrite:false})));
  // A few hand-drawn chart figures and radial divisions make the vault read as an instrument.
  const constellations=[];
  for(let i=0;i<8;i++){
    let theta=-1.52+i*.425, height=.42+hash(i+98)*.53;
    for(let j=0;j<4;j++){
      const nextTheta=theta+.038+hash(i*15+j)*.11,nextHeight=height+(hash(i*17+j+107)-.5)*.24;
      constellations.push(domePoint(theta,height,radius-.18),domePoint(nextTheta,nextHeight,radius-.18));
      theta=nextTheta;height=nextHeight;
    }
  }
  group.add(stroke(constellations,'#92849a',.66));
  for(let i=0;i<11;i++){
    const theta=-1.98+i*.396,x=Math.sin(theta)*(radius-.15),z=cz-Math.cos(theta)*(radius-.15);
    part('cylinder',x,floor+.36,z,.175,.94,.175,bronze);
    part('cylinder',x,floor+.87,z,.25,.095,.25,brass);
    part('sphere',x,floor+1,z,.11,.14,.11,'#ebc98e');
  }
  // The equatorial instrument is mounted on a stone pier, beneath its zodiac and hour circles.
  const dialZ=-6.53;
  part('cylinder',0,floor+.13,dialZ,.88,.26,.88,'#515167');
  part('cylinder',0,-.89,dialZ,.41,1.12,.41,'#494757');
  part('cylinder',0,-.3,dialZ,.55,.13,.55,brass);
  const dial=new T.Group();dial.position.set(0,.27,dialZ);group.add(dial);
  ring(dial,1.72,.051,brass,0,0,0,.33,-.19,-.29);
  ring(dial,1.66,.025,bronze,0,0,0,-.43,.92,.35);
  ring(dial,1.56,.028,bronze,0,0,0,1.12,-.29,-.20);
  const ticks=[];
  for(let i=0;i<72;i++){
    const t=i*tau/72,inner=i%6===0?1.54:1.64;
    ticks.push(v(Math.cos(t)*inner,Math.sin(t)*inner,0),v(Math.cos(t)*1.73,Math.sin(t)*1.73,0));
  }
  const divisions=stroke(ticks,'#ba9b7d');divisions.rotation.set(.33,-.19,-.29);dial.add(divisions);

  const anchors=[v(-.96,-.075,-4.7),v(0,.69,-4.96),v(.96,-.075,-4.7)];
  const curves=[
    new T.CatmullRomCurve3([anchors[0],v(-.78,.41,-4.84),v(-.49,.72,-4.92),anchors[1]]),
    new T.CatmullRomCurve3([anchors[1],v(.45,.71,-4.91),v(.78,.42,-4.83),anchors[2]]),
    new T.CatmullRomCurve3([anchors[2],v(.83,-.44,-4.55),v(0,-.65,-4.46),v(-.83,-.44,-4.55),anchors[0]])
  ];
  const cables=curves.map(curve=>{
    const m=new T.MeshBasicMaterial({color:'#6e7184'});
    const obj=new T.Mesh(new T.TubeGeometry(curve,48,.015,7,false),m);group.add(obj);return obj;
  });
  const stationParts=[],lights=[],colorsOfNodes=[rose,'#ead193',jade];
  const names=['Agent','MCP server','Particleworks'],verbs=['Send agent request','Inspect MCP route','Return solver result'];
  const captions=['Agent requests a solver tool','MCP routes the tool call','Particleworks returns a result'];
  const nextLinks=[[0,1,2],[1,2],[2]];
  let time=0,startedAt=0,route=[],lastStep=-1;
  const packet=new T.Mesh(new T.IcosahedronGeometry(.088,1),new T.MeshBasicMaterial({color:'#fff4bb'}));
  packet.visible=false;group.add(packet);
  const ringGeometries=[new T.IcosahedronGeometry(.23,0),new T.TorusGeometry(.23,.04,8,36),new T.SphereGeometry(.055,8,7)];
  for(let i=0;i<3;i++){
    const p=anchors[i],accent=colorsOfNodes[i],baseY=-1.02;
    part('cylinder',p.x,-1.43,p.z,.28,.40,.28,'#4e4a5b');
    strut(v(p.x,baseY-.22,p.z),v(p.x,p.y-.29,p.z),.075,bronze);
    part('cylinder',p.x,p.y-.37,p.z,.225,.063,.225,brass);
    ring(group,.405,.015,brass,p.x,p.y,p.z,.03,.19*(i-1));
    const housing=new T.Group();housing.position.copy(p);group.add(housing);stationParts.push(housing);
    const coreMat=new T.MeshStandardMaterial({color:accent,roughness:.43,metalness:.28,emissive:accent,emissiveIntensity:.25});
    if(i===0){
      const core=new T.Mesh(ringGeometries[0],coreMat);core.rotation.set(.31,-.23,-.26);housing.add(core);
      const cage=new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(.32,0)),new T.LineBasicMaterial({color:'#edbc96'}));housing.add(cage);
    }else if(i===1){
      for(let j=-1;j<=1;j++){
        const gate=new T.Mesh(ringGeometries[1],coreMat);
        gate.position.x=j*.14;gate.rotation.y=.62;housing.add(gate);
      }
    }else{
      const fluid=new T.InstancedMesh(ringGeometries[2],coreMat,52),tmp=new T.Object3D();
      for(let j=0;j<52;j++){
        const theta=j*2.39996,r=.26*Math.sqrt(hash(j+89));
        tmp.position.set(Math.cos(theta)*r,-.15+hash(j+66)*.3+Math.sin(theta)*.075,Math.sin(theta)*r);
        tmp.scale.setScalar(.68+hash(j+419)*.43);tmp.updateMatrix();fluid.setMatrixAt(j,tmp.matrix);
      }
      housing.add(fluid);ring(housing,.29,.012,'#8dc6c0',0,0,0,.78,.27);
    }
    const lamp=new T.Mesh(new T.SphereGeometry(.061,12,8),new T.MeshBasicMaterial({color:'#625d6b'}));
    lamp.position.set(p.x,p.y-.42,p.z+.22);lights.push(lamp);group.add(lamp);
    const plaqueZ=p.z+.25,py=p.y-.54;
    box(p.x,py,plaqueZ,.96,.22,.07,ink);
    kit.text(group,names[i],p.x,py,plaqueZ+.041,{size:.116,maxWidth:.89,color:'#fff2d6'});
    const hit=new T.Mesh(new T.BoxGeometry(.94,1.13,.77),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));
    hit.position.set(p.x,p.y-.13,p.z+.02);group.add(hit);
    kit.action(hit,verbs[i],()=>transmit(i));
  }
  kit.text(group,'Signal observatory',0,1.84,-5.80,{size:.235,maxWidth:4.1,color:'#f2dcad'});
  box(0,-1.06,-4.1,2.62,.26,.115,ink);
  const status=kit.text(group,'',0,-1.06,-4.035,{size:.111,maxWidth:2.48,color:'#e9d8bd'});
  function reset(){
    route=[];lastStep=-1;packet.visible=false;
    cables.forEach(c=>c.material.color.set('#737388'));lights.forEach(l=>l.material.color.set('#82736f'));
    status.userData.setText('Select a tool station');
  }
  function transmit(i){
    route=nextLinks[i];startedAt=time;lastStep=-1;packet.visible=true;
    cables.forEach((c,j)=>c.material.color.set(route.includes(j)?'#d8b781':'#676a79'));
    lights.forEach((l,j)=>l.material.color.set(i===j?colorsOfNodes[j]:'#79717b'));
    packet.position.copy(anchors[i]);status.userData.setText(captions[i]);
    if(kit.motionAllowed && !kit.motionAllowed()){
      for(const link of route)lights[link].material.color.set(colorsOfNodes[link]);
      packet.position.copy(anchors[0]);lights[0].material.color.set(rose);route=[];
      status.userData.setText('Solver result returned to the agent');
    }
    kit.announce(captions[i]+'.');
  }
  arch.finish();reset();
  return {enter:reset,update(elapsed){
    time=elapsed;
    stationParts[0].rotation.y=elapsed*.13;stationParts[2].rotation.y=-elapsed*.10;
    if(!route.length)return;
    const progress=Math.max(0,elapsed-startedAt)/1.2,step=Math.floor(progress);
    if(step>=route.length){
      packet.visible=false;route=[];lights[0].material.color.set(rose);
      status.userData.setText('Solver result returned to the agent');return;
    }
    const link=route[step];
    if(step!==lastStep){
      lights[link].material.color.set(colorsOfNodes[link]);
      status.userData.setText(captions[link]);lastStep=step;
    }
    curves[link].getPointAt(clamp(progress-step,0,1),packet.position);
  }};
}

export function buildSystemsExhibit(id,group,kit){
  if(id==='automation'||id==='tunnel')return windTunnel(group,kit);
  if(id==='agents'||id==='observatory')return observatory(group,kit);
}
