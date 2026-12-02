import * as T from './vendor/three.module.min.js';

const noise = n => { const t = Math.sin(n * 61.17 + .53) * 43758.55; return t - Math.floor(t); };
const identity = (x,y,z) => [x,y,z];

// Flat-colour faces and pen strokes share two draws per layer, including the windows and rigging.
function drawing() {
  const vertices = [], tints = [], strokes = [], inks = [], color = new T.Color();
  let project = identity;
  function append(points, positions, colors, hex, shade = 1) {
    color.set(hex).multiplyScalar(shade);
    for (const p of points) {
      positions.push(...project(...p));
      colors.push(color.r, color.g, color.b);
    }
  }
  function face(hex, points, shade = 1) {
    for (let i=1; i<points.length-1; i++) append([points[0],points[i],points[i+1]],vertices,tints,hex,shade);
  }
  function stroke(hex,...points) {
    for(let i=1;i<points.length;i++) append([points[i-1],points[i]],strokes,inks,hex);
  }
  function block(x,y,z,w,h,d,hex) {
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h;
    face(hex,[[a,y,r],[b,y,r],[b,t,r],[a,t,r]]);
    face(hex,[[a,y,l],[a,t,l],[b,t,l],[b,y,l]],.62);
    face(hex,[[a,y,l],[a,y,r],[a,t,r],[a,t,l]],.78);
    face(hex,[[b,y,l],[b,t,l],[b,t,r],[b,y,r]],.6);
    face(hex,[[a,t,r],[b,t,r],[b,t,l],[a,t,l]],1.15);
  }
  function finish(parent) {
    for(const [positions, colors, lines] of [[vertices,tints,false],[strokes,inks,true]]) {
      if(!positions.length) continue;
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      const obj=lines ? new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true})) :
        new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
      parent.add(obj);
    }
  }
  return {face,stroke,block,finish,frame(fn){project=fn;}};
}

function steamer() {
  const group = new T.Group(), pen = drawing(), {face,stroke,block} = pen;
  const ivory='#e9cfab', brass='#d89d61', rail='#b4a296', dark='#283246';
  // Sheer and beam follow the bow and counter stern, with a slim painted boot stripe.
  const stations=[[-4.9,.05,.66],[-4.62,.45,.58],[-4.06,.76,.53],[-3.1,.88,.51],[2.35,.86,.52],[3.58,.65,.56],[4.32,.37,.62],[4.98,.012,.82]];
  for(let i=1;i<stations.length;i++){
    const [xa,wa,ya]=stations[i-1], [xb,wb,yb]=stations[i];
    for(const s of [-1,1]){
      for(const [lo,hi,hex] of [[0,.22,'#67434b'],[.22,.84,dark],[.84,.91,brass],[.91,1,ivory]]){
        const point=(x,w,y,f)=>[x,(y+.09)*f-.09,s*w*(.64+.36*f)];
        face(hex,[point(xa,wa,ya,lo),point(xb,wb,yb,lo),point(xb,wb,yb,hi),point(xa,wa,ya,hi)]);
      }
    }
    face('#94705d',[[xa,ya,-wa],[xb,yb,-wb],[xb,yb,wb],[xa,ya,wa]]);
  }

  // Lower saloon, upper smoking salon, bridge and aft awning.
  block(-.62,.51,0,6.7,.54,1.3,ivory);
  block(-.42,1.05,0,7.53,.1,1.68,'#f2dfbd');
  block(-.63,1.14,0,3.8,.47,1.04,'#c7af94');
  block(-.63,1.60,0,4,.09,1.23,'#f4dcc0');
  block(1.71,1.13,0,.92,.58,1.25,ivory);
  block(1.71,1.70,0,1.16,.09,1.46,'#ded1bb');
  block(-3.14,1.58,0,1.9,.075,1.39,'#c9b8a4');
  for(const s of [-1,1]){
    for(let i=0;i<18;i++){
      const x=-3.77+i*.37;
      block(x,.66,s*.657,.247,.25,.014,i%5===1?'#bd8b64':'#ffd396');
      stroke('#886b63',[x+.035,.67,s*.668],[x+.035,.91,s*.668]);
    }
    for(let i=0;i<10;i++)block(-2.31+i*.36,1.23,s*.526,.25,.28,.018,i%4===0?'#69717e':'#dba779');
    for(let i=0;i<3;i++)block(1.4+i*.3,1.42,s*.633,.22,.21,.012,'#65768a');
    for(let i=0;i<=18;i++){
      const x=-4+i*.395;
      stroke(ivory,[x,1.11,s*.784],[x,1.40,s*.784]);
    }
    for(const y of [1.28,1.40])stroke(rail,[-4,y,s*.784],[3.11,y,s*.784]);
    for(const x of [-3.96,-3.32,-2.61])stroke(ivory,[x,1.14,s*.65],[x,1.58,s*.65]);

    // Radial vents in each paddle box. The ochre lip also carries the upper deck outboard.
    const circle=(r,a,z)=>[-.07+r*Math.cos(a),.345+r*Math.sin(a),s*z];
    for(let i=0;i<20;i++){
      const a=i*Math.PI/20,b=(i+1)*Math.PI/20;
      face(ivory,[circle(.72,a,.74),circle(.72,b,.74),circle(.72,b,1.10),circle(.72,a,1.10)]);
      face('#efe0bf',[circle(0,a,1.10),circle(.72,a,1.10),circle(.72,b,1.10)]);
      face('#624b4c',[circle(.15,a,1.11),circle(.54,a,1.11),circle(.54,b,1.11),circle(.15,b,1.11)]);
      face(brass,[circle(.56,a,1.12),circle(.6,a,1.12),circle(.6,b,1.12),circle(.56,b,1.12)]);
      if(i%2===0) stroke(ivory,circle(.16,a,1.125),circle(.55,a,1.125));
    }
    // Vermilion and cream liferings on the upper rails.
    for(const x of [-2.97,2.52])for(let i=0;i<20;i++){
      const a=i*Math.PI/10,b=(i+1)*Math.PI/10;
      const pt=(r,k)=>[x+r*Math.cos(k),1.31+r*Math.sin(k),s*.80];
      face(i%5<2?'#f4e3bf':'#be5c4d',[pt(.103,a),pt(.14,a),pt(.14,b),pt(.103,b)]);
    }
  }
  // Raked funnel, cap and brass band.
  for(const [bottom,top,rad,hex] of [[1.63,2.48,.20,'#d7a663'],[2.48,2.56,.21,'#b77950'],[2.56,2.8,.215,'#343c50']]){
    const funnel=(y,a)=>[.06-(y-1.6)*.19+Math.cos(a)*rad,y,Math.sin(a)*rad];
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
      face(hex,[funnel(bottom,a),funnel(bottom,b),funnel(top,b),funnel(top,a)],.83+.18*Math.cos(a-.75));
    }
  }
  for(const [x,top] of [[-3.85,2.8],[3.25,3.15]]){
    const tip=[x-.09,top,0];
    stroke('#c0a485',[x,.62,0],tip);
    for(const s of [-1,1])stroke('#8f8490',[x*.75,.67,s*.67],tip,[x*1.21,.66,s*.2]);
  }
  stroke('#8c8490',[-3.94,2.8,0],[-.4,2.46,0],[3.16,3.15,0]);
  // A square Swiss ensign, folded slightly along its fly.
  stroke('#c5a185',[-4.54,.56,0],[-4.75,1.92,0]);
  const cloth=(u,v,bias=0)=>[-4.75-u*.62,1.85-v*.58+u*.06,.1*Math.sin(u*5)+bias];
  for(let i=0;i<8;i++){
    const a=i/8,b=(i+1)/8;
    face('#c95151',[cloth(a,0),cloth(b,0),cloth(b,1),cloth(a,1)],.85+.14*Math.sin(a*6));
  }
  for(const s of [-1,1])for(const [a,b,c,d] of [[.42,.58,.2,.8],[.22,.78,.42,.58]]){
    face('#fff0d6',[cloth(a,c,s*.009),cloth(b,c,s*.009),cloth(b,d,s*.009),cloth(a,d,s*.009)]);
  }
  // A broken wake behind the stern and a scattering of cabin light across the water.
  for(let i=0;i<42;i++){
    const n=noise(i+1),s=i%2?1:-1,x=-4.1-n*4.4,z=s*(.25+n*1.4+noise(i+90)*.22);
    face(i%4?'#8497ab':'#b8b1ac',[[x,.035,z],[x-.4-n*.4,.035,z+s*.11],[x-.24,.035,z+s*.025]]);
  }
  for(let i=0;i<62;i++){
    const x=-3.5+noise(i+443)*6.7, z=.98+noise(i+567)**2*2.7;
    const w=.08+noise(i+699)*.42;
    face(i%4?'#7d7781':'#a48b77',[[x-w,.036,z],[x+w,.036,z-.05],[x+w*.64,.036,z+.08],[x-w*.72,.036,z+.055]]);
  }
  pen.finish(group);
  return group;
}

function waterfront(scene) {
  const pen=drawing(), {face,stroke,block}=pen;
  const facades=['#686577','#786c79','#747182','#626475','#77727c','#6d6777'];
  const roofs=['#434257','#514b60','#4e495a','#585366'];
  // Each facade faces the lake. Local x follows the quay, positive z points towards the water.
  const local=(angle,radius)=>(x,y,z)=>[Math.sin(angle)*(radius-z)+Math.cos(angle)*x,y,-Math.cos(angle)*(radius-z)+Math.sin(angle)*x];
  const hillAt=a=>1+3.1*Math.exp(-((a+.59)**2)/.115)+1.2*Math.exp(-((a-.33)**2)/.055);
  for(let i=0;i<76;i++){
    const a=-1.29+i*.029,b=a+.029;
    for(let tier=0;tier<3;tier++){
      const ledge=angle=>local(angle,75+tier*5.7)(0,.48+tier*hillAt(angle),0);
      const rise=angle=>local(angle,75+(tier+1)*5.7)(0,.48+(tier+1)*hillAt(angle),0);
      face(tier===0?'#505c65':tier===1?'#555968':'#636172',[ledge(a),ledge(b),rise(b),rise(a)]);
    }
  }
  for(let row=0;row<3;row++){
    const count=[32,29,25][row];
    for(let i=0;i<count;i++){
      const n=i+row*173;
      if(row===0 && (i%9===2 || i%11===5))continue;
      const a=-1.24+(i+.3+noise(n)*.32)/count*2.14;
      const radius=77+row*5.7+noise(n+28)*1.8;
      pen.frame(local(a,radius));
      const w=2.2+noise(n+44)*2.1,d=2.1+noise(n+11)*1.5;
      const hill=hillAt(a);
      const terrace=.55+row*hill, h=2+noise(n+81)*2.35;
      const wall=facades[Math.floor(noise(n+27)*facades.length)],roof=roofs[n%4];
      block(0,0,0,w,terrace,d,'#555765');
      block(0,terrace,0,w,h,d,wall);
      const eave=terrace+h;
      block(0,eave-.11,0,w+.15,.13,d+.17,'#847b87');
      const x=w*.53,z=d*.54,tip=w*.28,height=.68+noise(n+82)*.66;
      const corners=[[-x,eave,z],[x,eave,z],[x,eave,-z],[-x,eave,-z]];
      const l=[-tip,eave+height,0],r=[tip,eave+height,0];
      face(roof,[corners[0],corners[1],r,l],1.12);face(roof,[corners[1],corners[2],r],.74);
      face(roof,[corners[2],corners[3],l,r],.72);face(roof,[corners[3],corners[0],l],.94);
      if(i%3!==0)block(-w*.24,eave+height*.48,-.14,.28,.61,.35,'#665b6b');
      if(i%4===0){
        const crown=eave+height*.48,rz=z*.69;
        face('#817986',[[-.3,crown,rz],[.3,crown,rz],[.3,crown+.3,rz],[0,crown+.56,rz],[-.3,crown+.3,rz]]);
        face('#5b6174',[[-.12,crown,rz+.012],[.12,crown,rz+.012],[.12,crown+.3,rz+.012],[-.12,crown+.3,rz+.012]]);
        stroke('#8e8190',[-.34,crown+.31,rz],[0,crown+.61,rz],[.34,crown+.31,rz]);
      }
      const floors=h>2.9?3:2,cols=w>3.1?4:3;
      for(let f=0;f<floors;f++)for(let j=0;j<cols;j++){
        const cx=w*((j+.5)/cols-.5),cy=terrace+h*(f+.53)/floors,ww=.13,wh=.25;
        const glow=noise(n*29+j+f*16), glass=glow>.84?'#ce9e78':glow>.63?'#9b8078':'#505365';
        face(glass,[[cx-ww,cy-wh,z-.035*d],[cx+ww,cy-wh,z-.035*d],[cx+ww,cy+wh,z-.035*d],[cx-ww,cy+wh,z-.035*d]]);
      }
    }
  }
  // Rounded plane trees break up the stone frontage, particularly between the terraces.
  for(let i=0;i<38;i++){
    const n=i*23,a=-1.21+noise(n+28)*2.02, row=i%3,ground=row*(hillAt(a)*.95)+.68;
    pen.frame(local(a,74.9+row*5.7));
    const crown=ground+1.55+noise(n+12)*.6,w=.47+noise(n+9)*.58,h=w*(1+noise(n+99)*.35);
    block(0,ground,0,.15,crown-ground,.17,'#5e5965');
    const rings=[[-.88,.35],[-.42,.83],[.05,1],[.65,.71],[1,.14]];
    const point=(ring,step)=>{
      const [y,rad]=rings[ring],angle=step*Math.PI/4+.13*ring,r=rad*w*(.94+.08*noise(n+step%8));
      return [Math.cos(angle)*r,crown+h*y,Math.sin(angle)*r];
    };
    for(let r=1;r<rings.length;r++)for(let j=0;j<8;j++){
      face(['#536167','#626b6d','#66716f'][row],[point(r-1,j),point(r-1,j+1),point(r,j+1),point(r,j)],.78+.12*r+.11*Math.cos(j*.78));
    }
  }
  // Lamps stay on the quay; their reflected light fans out towards the viewer as broken brushstrokes.
  for(let i=0;i<60;i++){
    const a=-1.27+i*.0362;
    pen.frame(local(a,72+1.4*Math.cos(a*4)));
    block(0,0,-1.7,2.76,.66,3.55,'#535563');
    block(0,.61,-1.7,2.78,.13,3.64,'#847782');
    if(i%2)continue;
    stroke('#666477',[0,.73,.02],[0,2.1,.02]);
    block(0,1.92,.025,.17,.25,.17,'#f3c08e');
    block(0,2.18,.025,.23,.055,.23,'#80757a');
    for(let j=0;j<20;j++){
      const n=i*100+j, length=(j+.4+noise(n)*.45)*.55;
      const cx=(noise(n+76)-.5)*(.24+length*.11),half=.1+noise(n+53)*.23+length*.042;
      const z=length+.2,depth=.12+noise(n+802)*.20;
      const hex=j<5?'#bc9d88':j<11?'#99868a':'#797a89';
      face(hex,[[cx-half,.032,z],[cx+half,.032,z-depth*.32],[cx+half*.7,.032,z+depth],[cx-half*.64,.032,z+depth*.7]]);
    }
  }
  pen.finish(scene);
}

export function createShore(scene) {
  waterfront(scene);
  const ship=steamer();
  ship.rotation.y=-.16;
  scene.add(ship);
  function update(elapsed) {
    ship.position.set(10.5+2.6*Math.sin(elapsed*.026),0,-36+.6*Math.sin(elapsed*.026));
  }
  update(0);
  return {update};
}
