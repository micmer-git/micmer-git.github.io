import * as T from './vendor/three.module.min.js';

const tau = Math.PI * 2;
const point = (x,y,z) => new T.Vector3(x,y,z);
const finishes = new Map();
function finish(color, metal = false) {
  const key = color + metal;
  if (!finishes.has(key)) finishes.set(key, new T.MeshStandardMaterial({
    color, metalness: metal ? .28 : .02, roughness: metal ? .38 : .79
  }));
  return finishes.get(key);
}
const inkRed = '#ff6d68', inkBlue = '#51bdd6';
const black = '#302e41', nickel = '#b3bdc7', brass = '#deb389';

function mesh(parent, geometry, material, x=0, y=0, z=0) {
  const item = new T.Mesh(geometry,material);
  item.position.set(x,y,z);parent.add(item);return item;
}
function cylinder(parent, x,y,z, top,base,height,material,segments=40) {
  return mesh(parent,new T.CylinderGeometry(top,base,height,segments),material,x,y,z);
}
function ring(parent,x,y,z,radius,thickness,color) {
  const item = mesh(parent,new T.TorusGeometry(radius,thickness,8,56),finish(color,true),x,y,z);
  item.rotation.x = Math.PI/2;
  return item;
}
function join(parent, a, b, radius, material) {
  const axis = b.clone().sub(a);
  const pipe = mesh(parent,new T.CylinderGeometry(radius,radius,axis.length(),12),material);
  pipe.position.addVectors(a,b).multiplyScalar(.5);
  pipe.quaternion.setFromUnitVectors(point(0,1,0),axis.normalize());
  return pipe;
}
function tube(parent, vertices, width, material, segments=48) {
  return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(vertices),segments,width,8),material);
}

// Rails, timber strips and fasteners share a draw call in each room.
function batchBoxes(parent, pieces) {
  const block = new T.InstancedMesh(new T.BoxGeometry(),finish('#ffffff'),pieces.length);
  const transform = new T.Object3D();
  pieces.forEach(([x,y,z,w,h,d,color,rz=0],i) => {
    transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.rotation.z=rz;transform.updateMatrix();
    block.setMatrixAt(i,transform.matrix);block.setColorAt(i,new T.Color(color));
  });
  parent.add(block);return block;
}

function contactShadow(parent,x,y,z,w,d) {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
  const c=canvas.getContext('2d'),g=c.createRadialGradient(48,48,1,48,48,48);
  g.addColorStop(0,'#101427da');g.addColorStop(.55,'#1c1c315e');g.addColorStop(1,'#14152600');
  c.fillStyle=g;c.fillRect(0,0,96,96);
  const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false});
  const s=mesh(parent,new T.PlaneGeometry(w,d),mat,x,y,z);s.rotation.x=-Math.PI/2;
}

// Each action has a piece of hardware and a small engraved legend. The entire
// bay around the switch takes input, including the space around its handle.
function instrument(parent,kit,x,y,z,spacing,settings) {
  const desk=new T.Group();desk.position.set(x,y,z);desk.rotation.x=-.24;parent.add(desk);
  const height=spacing*.78, width=spacing*settings.length+.08;
  batchBoxes(desk,[[0,0,-.055,width,height,.16,'#424756'],[0,-height*.5,-.025,width,.028,.18,'#ba9e83']]);
  const clearHit=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});
  let lever, lamp, dial;
  settings.forEach(([label,callback,color],i)=>{
    const bay=new T.Group();bay.position.x=(i-(settings.length-1)/2)*spacing;desk.add(bay);
    mesh(bay,new T.BoxGeometry(spacing*.94,height*.93,.10),clearHit,0,0,.04);
    const r=spacing*.156, yy=spacing*.10;
    const bezel=cylinder(bay,0,yy,.061,r*1.12,r*1.12,.031,finish(nickel,true),24);bezel.rotation.x=Math.PI/2;
    if(i===2){
      const knob=cylinder(bay,0,yy,.092,r,r,.062,finish(color,true),12);knob.rotation.x=Math.PI/2;
      dial=new T.Group();dial.position.set(0,yy,.127);bay.add(dial);
      batchBoxes(dial,[[r*.22,r*.29,0,.013,r*.86,.011,'#3f4754',-.61]]);
    }else if(i===0){
      lever=new T.Group();lever.position.set(0,yy,.078);bay.add(lever);
      join(lever,point(0,0,0),point(-r*.36,r*.52,.065),r*.27,finish('#c8c0b4',true));
      mesh(lever,new T.SphereGeometry(r*.50,12,8),finish(color),-r*.36,r*.52,.070);
    }else{
      const material=finish(color).clone();material.emissive.set(color);
      lamp=cylinder(bay,0,yy,.089,r*.84,r*.9,.039,material,24);lamp.rotation.x=Math.PI/2;
    }
    kit.text(bay,label,0,-spacing*.21,.045,{size:spacing*.125,maxWidth:spacing*.89,color:'#f2e7cf'});
    kit.action(bay,label,callback);
  });
  return (on,lit,angle)=>{
    lever.rotation.z=on?-1.35:.38;
    lamp.material.emissiveIntensity=lit ? .55 : .03;
    dial.rotation.z=-angle;
  };
}

function printCourt(group,kit) {
  const pieces=[
    [0,-1.86,-2.5,13.3,.42,15.2,'#766576'],
    [0,-1.67,-4.75,6.1,.10,7.85,'#aa8c91'],
    [0,.83,-8.6,12.6,5.02,.37,'#66536a'],
    [0,3.54,-4.3,12.75,.23,8.85,'#654e62'],
    [0,3.18,-8.4,12.55,.18,.28,'#b08d89']
  ];
  for (const x of [-5.98,5.98]){
    pieces.push([x,-.96,-2.6,.24,1.39,13.4,'#826778']);
    for (const z of [-8.15,-5.7,-3.22,-.74,1.8,4.2]) {
      pieces.push([x,.72,z,.165,4.7,.16,'#9b7781']);
      pieces.push([x-Math.sign(x)*.66,2.81,z,.16,2.12,.16,'#b9968e',-Math.sign(x)*.69]);
    }
    pieces.push([x,1.22,-2.45,.12,.08,13.56,'#ac8c88']);
    pieces.push([x,3.03,-2.45,.16,.13,13.56,'#be9c88']);
  }
  for(let i=0;i<43;i++){
    const x=-6+i*.285;
    pieces.push([x,.82,-8.34,.073,4.87,.13,['#a58788','#a08086','#9c7d82'][i%3]]);
  }
  for(const z of [-7.4,-5.28,-3.16,-1.04]){
    pieces.push([0,3.22,z,11.93,.20,.14,'#745c70']);
    for(const x of [-3.35,3.35])pieces.push([x,3.08,z,3.22,.047,.09,'#f8cbad']);
  }
  for(const side of [-1,1]) {
    pieces.push([side*4.12,-.91,-4.5,1.63,.18,4.18,'#bc9690']);
    pieces.push([side*4.12,-1.28,-4.5,1.45,.59,3.91,'#715967']);
  }
  for(const x of [-3.35,3.35]){
    pieces.push([x,.32,-8.10,3.35,.96,.2,'#483d51']);
    pieces.push([x,.81,-7.98,3.35,.031,.042,'#d7ad8b']);
  }
  batchBoxes(group,pieces);
  kit.text(group,'ORIGINAL METHOD',-3.35,.58,-7.98,{size:.096,color:'#ffc7a6'});
  kit.text(group,'Natalie Larson et al.\nNature · 2022',-3.35,.20,-7.98,{size:.16,maxWidth:3.05,color:'#fff0d6'});
  kit.text(group,'PARTICLEWORKS RECONSTRUCTION',3.35,.58,-7.98,{size:.096,maxWidth:3.03,color:'#ffc7a6'});
  kit.text(group,'Michele Merelli\nMassimo Galbiati',3.35,.20,-7.98,{size:.16,maxWidth:3.05,color:'#fff0d6'});
  contactShadow(group,0,-1.608,-3.65,5.6,4.85);
}

function studio(group,kit) {
  printCourt(group,kit);
  const baseZ=-3.48;
  const deck=finish('#7e6371',true);
  cylinder(group,0,-1.35,baseZ,1.16,1.32,.52,deck,64);
  cylinder(group,0,-1.04,baseZ,1.27,1.23,.12,finish('#c8a287',true),64);
  cylinder(group,0,-.94,baseZ,1.15,1.19,.10,finish(black),64);
  ring(group,0,-.88,baseZ,.93,.018,'#e9b18f');
  // Two slim rails leave the print visible from the center and the sides.
  const turntable=new T.Group();turntable.position.z=baseZ;group.add(turntable);
  const frame=[];
  for(const x of [-.88,.88]){
    frame.push([x,.16,-.59,.11,2.15,.17,'#546078']);
    frame.push([x-.01,.16,-.482,.03,2.02,.045,'#d7c5a6']);
  }
  frame.push([0,1.25,-.59,1.94,.13,.19,'#806375']);
  frame.push([0,1.21,-.48,1.65,.029,.03,'#eeb698']);
  batchBoxes(turntable,frame);
  const model=new T.Group();model.position.y=-.84;turntable.add(model);
  const filament=new T.Group();model.add(filament);
  const length=1.10, turns=2.22, steps=160;
  const twists=[];
  for (const [phase,color] of [[0,inkRed],[Math.PI,inkBlue]]) {
    const path=[];
    for(let i=0;i<=steps;i++){
      const t=i/steps, a=t*tau*turns+phase;
      path.push(point(.157*Math.cos(a),length*t,.157*Math.sin(a)));
    }
    twists.push(tube(filament,path,.088,finish(color),steps));
  }
  const clear = new T.MeshBasicMaterial({color:'#bee4f2',transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide});
  // Intact and removed sectors share a centerline with the embedded materials.
  // Moving the front segment physically reveals the remaining section surface.
  const sleeve=new T.Group();filament.add(sleeve);
  const back=mesh(sleeve,new T.CylinderGeometry(.278,.278,length,48,1,true,Math.PI*.57,Math.PI*.86),clear,0,length/2);
  const slice=mesh(sleeve,new T.CylinderGeometry(.278,.278,length,48,1,true,-Math.PI*.57,Math.PI*1.14),clear,0,length/2);
  const cutEdges=new T.Group();sleeve.add(cutEdges);
  for(const a of [-Math.PI*.57,Math.PI*.57]){
    cylinder(cutEdges,.278*Math.sin(a),length/2,.278*Math.cos(a),.007,.007,length,finish('#dfede6'),8);
  }
  const topLip=ring(sleeve,0,length,0,.277,.011,'#bad0de');
  ring(filament,0,.008,0,.278,.011,'#99b6c8');
  // A carriage advances with the nozzle. The four reservoirs and channels rotate
  // as a unit; the coloured pair correspond to the two materials in this exhibit.
  const carriage=new T.Group();model.add(carriage);
  batchBoxes(carriage,[[0,.40,-.38,1.63,.15,.25,'#776b7d'],[-.76,.38,-.54,.18,.37,.22,'#647086'],[.76,.38,-.54,.18,.37,.22,'#647086']]);
  const head=new T.Group();carriage.add(head);
  cylinder(head,0,.14,0,.29,.26,.18,finish(nickel,true));
  cylinder(head,0,.04,0,.26,.246,.10,finish('#a58c89',true));
  cylinder(head,0,.29,0,.34,.29,.13,finish('#52576c',true));
  ring(head,0,.24,0,.299,.033,brass);
  for(let i=0;i<4;i++) {
    const a=i*Math.PI/2,x=.194*Math.cos(a),z=.194*Math.sin(a);
    const material=finish([inkRed,'#c2cacb',inkBlue,'#a6a8b7'][i]);
    cylinder(head,x,.61,z,.070,.070,.45,material,16);
    cylinder(head,x,.87,z,.085,.081,.060,finish(nickel,true),16);
    cylinder(head,x,.94,z,.041,.046,.09,finish(black),12);
    cylinder(head,x,.36,z,.052,.034,.084,finish(brass,true),16);
    tube(head,[point(x,.36,z),point(x*.95,.22,z*.95),point(x*.80,.045,z*.80)],.027,material,16);
  }
  const frontShell=mesh(head,new T.CylinderGeometry(.355,.333,.34,40,1,true,-Math.PI*.52,Math.PI*1.04),finish('#8f91a0',true),0,.46);
  const rearShell=mesh(head,new T.CylinderGeometry(.355,.333,.34,40,1,true,Math.PI*.52,Math.PI*.96),finish('#9a9ca9',true),0,.46);
  ring(head,0,.655,0,.345,.034,brass);
  const bolts=[];
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    bolts.push([Math.cos(a)*.33,.68,Math.sin(a)*.33,.032,.039,.032,'#c2b9ba']);
  }
  batchBoxes(head,bolts);
  let open=false, fraction=1, playing=false, previousTime, phase=0, indicators;
  function draw() {
    const indices=Math.max(0,Math.floor(fraction*steps))*8*6;
    for(const t of twists)t.geometry.setDrawRange(0,indices);
    sleeve.scale.y=Math.max(.001,fraction);carriage.position.y=length*fraction;
    head.rotation.y=-fraction*tau*turns;
    frontShell.visible=!open;slice.visible=!open;cutEdges.visible=open;
    back.visible=true;rearShell.visible=true;topLip.visible=fraction>.012;
    turntable.rotation.y=phase;
    indicators?.(open,playing || fraction<1,phase);
  }
  function report(message){kit.announce(message);}
  function section() {
    open=!open;draw();
    report(open?'Cutaway open. Both materials twist inside the clear filament.':'Filament and nozzle sleeve restored.');
  }
  function replay() {
    if(!kit.motionAllowed()) {
      fraction=fraction>=.99 ? .25 : Math.min(1,fraction+.25);
      playing=false;draw();report('Deposition '+Math.round(fraction*100)+'%.');return;
    }
    fraction=0;playing=true;previousTime=undefined;draw();
    report('Depositing the two materials.');
  }
  function twist(radians){
    phase=(phase+radians)%tau;turntable.rotation.y=phase;
    indicators?.(open,playing || fraction<1,phase);
  }
  function turn(){twist(Math.PI/4);report('Specimen turned 45°.');}
  kit.action(filament,()=>open?'Restore filament sleeve':'Cut away filament sleeve',section);
  kit.action(head,()=>kit.motionAllowed()?'Replay deposition':'Advance deposition',replay);
  kit.turnable(filament,twist);
  kit.turnable(head,twist);
  indicators=instrument(group,kit,0,-.91,-2.13,.41,[['Cutaway',section,'#d19aa6'],['Deposit',replay,'#8dc6c7'],['Turn',turn,brass]]);
  draw();
  return {
    enter(){open=false;fraction=1;phase=0;playing=false;previousTime=undefined;draw();},
    leave(){playing=false;},
    update(time){
      if(!playing)return;
      const dt=previousTime===undefined?0:Math.min(.10,Math.max(0,time-previousTime));
      previousTime=time;fraction=Math.min(1,fraction+dt/4.5);draw();
      if(fraction===1){playing=false;indicators(open,false,phase);report('Deposition complete.');}
    }
  };
}

function motorBench(group,kit,architecture) {
  const motor=architecture?.getObjectByName('atelier-motor');
  if(!motor)return;
  const rotor=motor.getObjectByName('atelier-rotor'), stator=motor.getObjectByName('atelier-stator');
  const shaft=motor.getObjectByName('atelier-shaft'), mountingYaw=motor.rotation.y;
  const darkSteel=finish('#596c79',true), alloy=finish('#9eb7bc',true);
  const copper=finish('#e4aa74',true), manifold=finish('#678891',true);
  // The copper end turns protrude from the stationary laminated core, giving
  // the oil jets real winding surfaces to land on in either assembly state.
  const hairpin = new T.CatmullRomCurve3([
    point(-.083,-.018,-.08),point(-.078,.075,.035),point(-.03,.095,.105),
    point(.073,.055,.137),point(.09,-.061,.051),point(.076,-.09,-.067)
  ]);
  const ends = new T.InstancedMesh(new T.TubeGeometry(hairpin,18,.034,7),copper,26);
  const transform=new T.Object3D();
  for(let i=0;i<26;i++){
    const a=i/26*tau;
    transform.position.set(Math.sin(a)*.92,Math.cos(a)*.92,-.34);
    transform.rotation.z=-a;transform.updateMatrix();ends.setMatrixAt(i,transform.matrix);
  }
  stator.add(ends);
  const feeds=new T.Group();motor.add(feeds);
  tube(feeds,[point(-1.3,-.47,-.68),point(-1.52,.62,-.69),point(-1.11,1.45,-.5),point(0,1.62,-.45),point(.99,1.38,-.39)],.055,manifold);
  const jets=new T.Group();motor.add(jets);
  const trajectories=[];
  for (const [i,a] of [.55,1.45,2.48].entries()) {
    const end=point(Math.cos(a)*.93,Math.sin(a)*.93,-.21);
    const start=point(end.x*1.35,1.30+.1*Math.sin(a),.04);
    const inlet=point(end.x*1.40,1.52,-.41);
    const tip=start.clone().lerp(end,.19);
    tube(feeds,[inlet,point(start.x,start.y+.1,start.z-.12),start],.042,alloy,16);
    join(feeds,start,tip,.059,darkSteel);
    const curve=new T.CatmullRomCurve3([tip,tip.clone().lerp(end,.49).add(point(.008,.045,0)),end]);
    jets.add(new T.Mesh(new T.TubeGeometry(curve,24,.022,8),new T.MeshBasicMaterial({color:'#abe7d1',transparent:true,opacity:.77})));
    trajectories.push(curve);
    // Two smaller runoff paths wrap the hot copper face after impact.
    for (const direction of [-1,1]) {
      const finishAngle=a+direction*.39;
      const mid=point(Math.cos(a+direction*.18)*.96,Math.sin(a+direction*.18)*.96,-.12);
      const exit=point(Math.cos(finishAngle)*.97,Math.sin(finishAngle)*.97-.07,-.20);
      const runoff=new T.CatmullRomCurve3([end.clone().add(point(0,0,.013)),mid,exit,exit.clone().add(point(direction*.035,-.19-.045*i,.057))]);
      jets.add(new T.Line(new T.BufferGeometry().setFromPoints(runoff.getPoints(26)),
        new T.LineBasicMaterial({color:'#a9e3ce',transparent:true,opacity:.81})));
      trajectories.push(runoff);
    }
  }
  const drops=new T.InstancedMesh(new T.SphereGeometry(.024,6,5),new T.MeshBasicMaterial({color:'#d8ffe3'}),trajectories.length*6);
  drops.frustumCulled=false;jets.add(drops);
  let exploded=true, spraying=true, amount=1, angle=0, previousTime, indicators;
  const fixedStatus=kit.text(group,'',.04,-1.76,-4.14,{size:.080,maxWidth:1.83,color:'#deeedc'});
  const statusText=()=> (exploded?'SECTION OPEN':'ASSEMBLED') + '   /   JETS ' + (spraying?'ON':'OFF');
  function applyAssembly(){
    rotor.position.z=-.72+amount*1.87;
    shaft.position.z=-.67+amount*1.12;
    motor.rotation.y=mountingYaw+angle;
  }
  function updateStatus(){fixedStatus.userData.setText(statusText());indicators?.(exploded,spraying,angle);}
  function split(){
    exploded=!exploded;
    if(!kit.motionAllowed()){amount=+exploded;applyAssembly();}
    updateStatus();kit.announce(exploded?'Rotor withdrawn from the stator.':'Rotor seated inside the stator.');
  }
  function spray(){
    spraying=!spraying;jets.visible=spraying;updateStatus();
    kit.announce(spraying?'Oil jets are striking the copper end windings.':'Oil jets stopped.');
  }
  function twist(radians){
    angle=(angle+radians)%tau;motor.rotation.y=mountingYaw+angle;
    indicators?.(exploded,spraying,angle);
  }
  function turn(){twist(Math.PI/6);kit.announce('Motor turned 30°.');}
  kit.action(rotor,()=>exploded?'Reassemble rotor':'Withdraw rotor',split);
  kit.action(stator,()=>spraying?'Stop oil jets':'Start oil jets',spray);
  kit.turnable(rotor,twist);
  kit.turnable(stator,twist);
  indicators=instrument(group,kit,0,-1.10,-4.13,.69,[['Assembly',split,'#d5b08c'],['Oil jets',spray,'#9ecdc5'],['Turn',turn,'#b9c9d2']]);
  function particles(time) {
    let i=0;
    for(const [pathIndex,path] of trajectories.entries())for(let d=0;d<6;d++){
      const progress=(time*(pathIndex%3===0?1.7:.8)+d/6+pathIndex*.061)%1;
      transform.position.copy(path.getPoint(progress));
      transform.rotation.set(0,0,0);transform.scale.setScalar(pathIndex%3===0?1:.64);
      transform.updateMatrix();drops.setMatrixAt(i++,transform.matrix);
    }
    drops.instanceMatrix.needsUpdate=true;
  }
  function reset(){
    exploded=spraying=true;amount=1;angle=0;previousTime=undefined;jets.visible=true;
    applyAssembly();particles(0);updateStatus();
  }
  reset();
  return {
    enter:reset,
    leave(){jets.visible=false;motor.rotation.y=mountingYaw;},
    update(time){
      const dt=previousTime===undefined?0:Math.min(.1,Math.max(0,time-previousTime));
      previousTime=time;
      if(amount!==+exploded){
        const step=kit.motionAllowed()?dt*2.6:1;
        amount=exploded?Math.min(1,amount+step):Math.max(0,amount-step);
        applyAssembly();
      }
      if(spraying)particles(time);
    }
  };
}

export function buildMachineExhibit(id,group,kit,architecture) {
  if(id==='award')return studio(group,kit);
  if(id==='simulation')return motorBench(group,kit,architecture);
}
