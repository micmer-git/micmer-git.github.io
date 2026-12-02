import * as T from './vendor/three.module.min.js';

const tau = Math.PI * 2;
const v = (x, y, z) => new T.Vector3(x, y, z);
const noise = n => { const t = Math.sin(n * 78.233 + 4.1) * 43758.55; return t - Math.floor(t); };

// Bake a little directional light into the illustration. Instancing keeps the many
// small architectural parts down to one draw per primitive in each destination.
function shaded(geometry) {
  const normal = geometry.getAttribute('normal'), pos = geometry.getAttribute('position'), colors = [];
  for (let i = 0; i < normal.count; i++) {
    const height = Math.min(1,Math.max(0,pos.getY(i)+.5));
    const light = .53 + .22 * normal.getY(i) + .1 * normal.getZ(i) - .15 * normal.getX(i) + .23 * height;
    colors.push(light*(.95+.08*height), light, Math.min(1, light*(1.12-.13*height)));
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  return geometry;
}

function hippedRoof() {
  const a = [-.5, 0, .5], b = [.5, 0, .5], c = [.5, 0, -.5], d = [-.5, 0, -.5];
  const l = [-.31, 1, 0], r = [.31, 1, 0];
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute([a,b,r, a,r,l, b,c,r, c,d,l, c,l,r, d,a,l].flat(), 3));
  geo.computeVertexNormals();
  return geo;
}

function staticShapes(group, geometries, material) {
  const batches = new Map(), transform = new T.Object3D();
  function part(kind, x, y, z, width, height, depth, color, rx = 0, ry = 0, rz = 0) {
    if (!batches.has(kind)) batches.set(kind, []);
    transform.position.set(x, y, z);
    transform.scale.set(width, height, depth);
    transform.rotation.set(rx, ry, rz);
    transform.updateMatrix();
    batches.get(kind).push([transform.matrix.clone(), new T.Color(color)]);
  }
  return {
    part,
    box: (...args) => part('box', ...args),
    finish() {
      for (const [kind, instances] of batches) {
        const mesh = new T.InstancedMesh(geometries[kind], material, instances.length);
        instances.forEach(([matrix, color], i) => { mesh.setMatrixAt(i, matrix); mesh.setColorAt(i, color); });
        group.add(mesh);
      }
    }
  };
}

function texture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function surface(group, x, y, z, width, height, map, rx = 0, ry = 0, transparent = false) {
  const plane = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({map, transparent, depthWrite: !transparent}));
  plane.position.set(x, y, z); plane.rotation.set(rx, ry, 0); group.add(plane);
  return plane;
}

function shadow(group, x, y, z, width, depth) {
  const map = texture(128, 128, c => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 63);
    g.addColorStop(0, '#131c35a8'); g.addColorStop(.58, '#17243e68'); g.addColorStop(1, '#17243e00');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
  return surface(group, x, y, z, width, depth, map, -Math.PI / 2, 0, true);
}

function glow(group, x, y, z, size, material) {
  const light = new T.Sprite(material);
  light.position.set(x,y,z);light.scale.set(size,size,1);group.add(light);
}

// Low embankments physically join the destinations to the distant shore. Their
// sloping faces extend below the moving waterline throughout the flight.
function embankment(group, outline, level, topColor, stoneColor) {
  const vertices=[], colors=[];
  const top=new T.Color(topColor), stone=new T.Color(stoneColor), base=new T.Color('#535c6c');
  const centre=v(0,level,-8);
  for(let i=0;i<outline.length;i++) {
    const [x,z]=outline[i], [nx,nz]=outline[(i+1)%outline.length];
    const a=v(x,level,z), b=v(nx,level,nz);
    const c=v(nx*1.10,-1.62,nz*1.09), d=v(x*1.10,-1.62,z*1.09);
    for (const p of [centre,a,b,a,d,c,a,c,b])vertices.push(p.x,p.y,p.z);
    for (const color of [top,top,top,stone,base,base,stone,base,stone])colors.push(color.r,color.g,color.b);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  group.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
}

function wallFace(type, palette) {
  // The paint is a façade elevation: reveals, mullions and shutters sit on the
  // same plane, while roofs, ledges, shade and the clock project into the square.
  const hall = type === 'hall', w = hall ? 1408 : 432, h = 640;
  return texture(w, h, c => {
    const grad = c.createLinearGradient(0, 0, w * .6, h);
    grad.addColorStop(0, palette[0]); grad.addColorStop(1, palette[1]); c.fillStyle = grad; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffebc916';
    for (let i = 0; i < w * .85; i++) c.fillRect(noise(i) * w, noise(i + 1500) * h, 2 + noise(i + 71) * 8, 2);
    const cols = hall ? 7 : 3, cell = w / cols;
    for (let row = 0; row < 2; row++) for (let col = 0; col < cols; col++) {
      const x = (col + .5) * cell, y = 52 + row * 150, ww = cell * .38, hh = 110;
      c.fillStyle = '#292a3c50'; c.fillRect(x - ww * .61, y - 5, ww * 1.22, hh + 17);
      c.fillStyle = '#f6d4ad'; c.fillRect(x - ww / 2 - 3, y - 3, ww + 6, hh + 6);
      c.fillStyle = (col + row) % 3 === 0 ? '#e5b97f' : '#596578'; c.fillRect(x - ww / 2, y, ww, hh);
      c.fillStyle = '#344251'; c.fillRect(x - 2, y, 4, hh); c.fillRect(x - ww / 2, y + hh * .41, ww, 3);
      c.fillStyle = '#262d4340'; c.fillRect(x - ww / 2, y, ww, 13);
      if (!hall || row === 0) for (const side of [-1, 1]) {
        const sx = side === -1 ? x - ww * .91 : x + ww * .55;
        c.fillStyle = palette[2]; c.fillRect(sx, y, ww * .36, hh);
        c.fillStyle = '#25344745'; for (let j = 1; j < 11; j++) c.fillRect(sx + 2, y + j * 9, ww * .36 - 4, 2);
      }
    }
    c.fillStyle = '#754f5359'; c.fillRect(0, 345, w, 15); c.fillStyle = '#ead0aa'; c.fillRect(0, 343, w, 5);
    const count = hall ? 7 : 2;
    for (let i = 0; i < count; i++) {
      const x = (i + .5) * w / count, radius = w / count * .365, y = 461;
      c.beginPath(); c.arc(x, y, radius + 10, Math.PI, 0); c.lineTo(x + radius + 10, h); c.lineTo(x - radius - 10, h); c.fillStyle = '#e6c6a5'; c.fill();
      c.beginPath(); c.arc(x, y, radius, Math.PI, 0); c.lineTo(x + radius, h); c.lineTo(x - radius, h);
      const light = c.createLinearGradient(0, y - radius, 0, h); light.addColorStop(0, '#323c51'); light.addColorStop(1, hall ? '#675453' : '#ba8966'); c.fillStyle = light; c.fill();
      c.fillStyle = '#c99c76'; c.fillRect(x - radius * .53, y + 29, radius * 1.05, 93);
      c.fillStyle = '#655351'; c.fillRect(x - 2, y + 29, 4, 93); c.fillRect(x - radius * .53, y + 56, radius * 1.05, 4);
    }
  });
}

function square(group, shapes) {
  const {box, part} = shapes;
  embankment(group,[[-24,9],[-21,15],[-7,16.3],[6,16.4],[22,13.4],[26,5],[25,-32],[-22,-32]],-.18,'#8e9280','#897e82');
  // Stone steps come down to the quay at the end of the lane.
  box(0,-.17,14.65,7.3,.26,1.35,'#b4a69e');
  box(0,-.26,15.72,7.45,.18,.94,'#a39490');
  const cobbles = texture(256, 256, c => {
    c.fillStyle = '#6e6470'; c.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 16; row++) for (let col = -1; col <= 8; col++) {
      const p = 93 + Math.round(noise(row * 92 + col) * 27);
      c.fillStyle = 'rgb(' + (p + 29) + ',' + (p + 14) + ',' + (p + 17) + ')';
      c.beginPath(); c.roundRect(col * 32 + row % 2 * 16, row * 16, 30, 14, 3); c.fill();
    }
  });
  cobbles.wrapS = cobbles.wrapT = T.RepeatWrapping; cobbles.repeat.set(14, 12);
  surface(group, 0, .011, -2, 39, 32, cobbles, -Math.PI / 2);
  box(0, -.36, -2, 39.12, .72, 32.12, '#a99591');
  const makeBuilding = (x, z, w, h, d, colors, hall = false) => {
    box(x, h / 2, z - d / 2, w, h, d, colors[0]);
    surface(group, x, h / 2, z + .016, w, h, wallFace(hall ? 'hall' : 'house', colors));
    box(x, h * .46, z + .07, w + .08, .1, .2, '#cdae9c');
    box(x, h + .04, z - d / 2, w + .43, .22, d + .4, '#715b68');
    part('roof', x, h + .12, z - d / 2, w + .5, hall ? 2.45 : 1.8, d + .6, colors[3]);
    for (let k = -1; k <= 1; k += 2) {
      box(x + k * w * .27, h + 1.1, z - d * .48, .36, 1.4, .49, '#bc988c');
    }
  };
  makeBuilding(-3.1, -8.7, 14.4, 7.1, 5, ['#deba9d','#b98d86','#837c72','#996b65'], true);
  makeBuilding(-13.2, -7.3, 5.5, 7.9, 4.8, ['#e1ae94','#bd8b84','#648c92','#7a6571']);
  makeBuilding(7.1, -8.1, 5.7, 8.25, 4.6, ['#ece0bd','#c7aa91','#915d68','#a57969']);
  makeBuilding(13, -7, 5.9, 6.7, 5.2, ['#ceaaa2','#b77f79','#637e8a','#81636c']);
  makeBuilding(-17.5, -4.8, 3.8, 7, 4.2, ['#d4c3b0','#b89c9a','#947368','#84646b']);
  const sideColors=[
    ['#ceb8a7','#b78d80','#71858b','#846d70'],
    ['#c5b3ad','#b69593','#746874','#886a68'],
    ['#d9b795','#bd9c86','#66848b','#886d66']
  ];
  // Shopfronts continue around both flanks of the square and leave an open
  // street on its lake side through which the visitor actually arrives.
  for(const side of [-1,1]) {
    const yaw=-side*Math.PI/2, bx=side*15.3;
    for(let i=0;i<3;i++) {
      const z=-2+i*6.05, h=5.8+(i%2)*1.24, colors=sideColors[(i+(side===1?1:0))%3];
      box(bx,h/2,z,4.2,h,5.97,colors[0]);
      surface(group,bx-side*2.114,h/2,z,5.97,h,wallFace('house',colors),0,yaw);
      box(bx,h+.07,z,4.51,.19,6.1,'#77616a');
      part('roof',bx,h+.13,z,6.2,1.76,4.62,colors[3],0,yaw);
      box(bx-side*2.47,2.1,z,.84,.11,4.32,colors[2],0,0,-side*.12);
    }
    box(side*11,.38,13.3,15.2,.76,.35,'#b4a298');
    box(side*11,.79,13.3,15.4,.11,.44,'#d7c6ad');
    for(const z of [6.9,10.45]) {
      const x=side*8.15;
      part('pole',x,.26,z,.45,.5,.45,'#ad8e7c');
      part('pole',x,.91,z,.075,1.05,.075,'#776967');
      part('ico',x,1.94,z,.76,1.02,.68,'#71867b');
      part('ico',x+side*.36,2.12,z+.14,.48,.61,.45,'#889282');
    }
  }
  // A small civic clock tower above the long Vaudois roof.
  const tx = -3.1, tz = -11.2;
  box(tx, 9.2, tz, 1.48, 2.4, 1.27, '#dbc9b4');
  box(tx, 10.48, tz, 1.62, .18, 1.43, '#697382');
  part('cone', tx, 11.18, tz, 1.02, 1.36, 1.02, '#657382', 0, Math.PI / 4);
  part('pole', tx, 12.02, tz, .055, .65, .055, '#d7bd99');
  const clock = texture(128,128,c => {
    c.fillStyle = '#e5d4ac'; c.beginPath(); c.arc(64,64,59,0,tau); c.fill(); c.strokeStyle='#59606d'; c.lineWidth=7; c.stroke();
    for(let i=0;i<12;i++){const a=i*tau/12;c.beginPath();c.moveTo(64+Math.sin(a)*44,64-Math.cos(a)*44);c.lineTo(64+Math.sin(a)*50,64-Math.cos(a)*50);c.lineWidth=3;c.stroke();}
    c.beginPath();c.moveTo(41,49);c.lineTo(64,64);c.lineTo(83,38);c.lineWidth=5;c.stroke();
  });
  surface(group,tx,9.74,tz+.646, .96,.96,clock,0,0,true);
  // Two flags catch the evening light above the old arcade.
  const flag=texture(192,144,c=>{
    const g=c.createLinearGradient(0,0,192,50);g.addColorStop(0,'#943e44');g.addColorStop(.47,'#d96a60');g.addColorStop(1,'#b8494e');
    c.fillStyle=g;c.fillRect(0,0,192,144);c.fillStyle='#ffead8';c.fillRect(80,30,27,84);c.fillRect(51,58,85,27);
  });
  for(const x of [-7.2,.95]) {
    const cloth=new T.PlaneGeometry(1.02,.76,8,2), points=cloth.getAttribute('position');
    for(let i=0;i<points.count;i++) {
      const u=(points.getX(i)+.51)/1.02;
      points.setY(i,points.getY(i)-u*.115);
      points.setZ(i,Math.sin(u*6)*.14);
    }
    const m=new T.Mesh(cloth,new T.MeshBasicMaterial({map:flag,side:T.DoubleSide}));
    m.position.set(x+.47,4.27,-8.05);m.rotation.y=-.23;group.add(m);
    part('pole',x,4.04,-8.13,.027,1.56,.027,'#e5c7a6',.22);
  }
  // A twelve-sided basin and the coloured figure of Justice with her scales.
  const fx = -1.65, fz = -.95;
  shadow(group,fx,.023,fz,6.1,4.7);
  part('pole',fx,.13,fz,1.67,.24,1.67,'#b3a5a1');
  part('pole',fx,.36,fz,1.53,.39,1.53,'#84909b');
  part('pole',fx,.58,fz,1.62,.17,1.62,'#ddd1bd');
  part('pole',fx,.672,fz,1.43,.045,1.43,'#64b5b5');
  part('pole',fx,.99,fz,.41,.69,.41,'#b9987b');
  part('pole',fx,1.61,fz,.19,.77,.19,'#c38f75');
  part('pole',fx,2.03,fz,.34,.15,.34,'#d7ad79');
  part('cone',fx,2.51,fz,.34,.85,.31,'#587e91');
  part('ico',fx,2.95,fz,.18,.24,.14,'#bf755c');
  part('ico',fx,3.21,fz,.13,.16,.13,'#c1a47d');
  box(fx-.25,2.92,fz,.39,.09,.11,'#bc9273',0,0,.4);
  box(fx-.45,2.94,fz,.51,.029,.035,'#d5af6c');
  for (const side of [-1,1]) {
    const px=fx-.45+side*.22; box(px,2.83,fz,.014,.21,.014,'#e1bd7c');
    part('cone',px,2.71,fz,.09,.08,.09,'#c39c68',Math.PI);
  }
  const ringMat=new T.MeshBasicMaterial({color:'#bee4d2',transparent:true,opacity:.58});
  const ripples=[];
  for(const angle of [0,Math.PI*.67,Math.PI*1.33]) {
    const dx=Math.cos(angle),dz=Math.sin(angle), arc=[];
    for(let i=0;i<=14;i++){const f=i/14;arc.push(v(fx+dx*(.23+f*.59),1.23+.14*Math.sin(Math.PI*f)-.53*f*f,fz+dz*(.23+f*.59)));}
    group.add(new T.Line(new T.BufferGeometry().setFromPoints(arc),new T.LineBasicMaterial({color:'#c6ecdc',transparent:true,opacity:.82})));
    const ring=new T.Mesh(new T.RingGeometry(.18,.19,32),ringMat);ring.rotation.x=-Math.PI/2;ring.position.set(fx+dx*.82,.709,fz+dz*.82);group.add(ring);ripples.push(ring);
  }
  const halo = new T.SpriteMaterial({map:texture(96,96,c=>{
    const g=c.createRadialGradient(48,48,1,48,48,48);g.addColorStop(0,'#fff0c8ab');g.addColorStop(.24,'#ffc98046');g.addColorStop(1,'#fdb67c00');
    c.fillStyle=g;c.fillRect(0,0,96,96);
  }),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  // Slender lamps and the droop of a strand of warm market lights frame the view.
  for(const [x,z] of [[-5.8,1.5],[5.3,-2.4],[-8.9,-4.8]]) {
    part('pole',x,1.61,z,.04,3.2,.04,'#465064');
    part('pole',x,3.35,z,.12,.33,.12,'#ffdea2');
    part('cone',x,3.58,z,.21,.15,.21,'#545869');
    glow(group,x,3.36,z,1.3,halo);
  }
  for(const x of [-12.5,8.35]) {
    // Café parasols and two bistro tables give the plaza a human scale.
    const z=-3.9;
    shadow(group,x,.025,z,4.1,3.5);
    part('pole',x,1.38,z,.035,2.7,.035,'#5d616b');
    part('cone',x,2.58,z,1.46,.47,1.46,'#ab756c');
    part('pole',x,.88,z,.61,.09,.61,'#bfaa94');
    for(const dir of [-1,1]){
      box(x+dir*.85,.51,z,.44,.08,.51,'#8e9a94');
      box(x+dir*1.04,.74,z,.08,.51,.51,'#83958c',0,0,-dir*.11);
      for(const dz of [-.17,.17])box(x+dir*.86,.26,z+dz,.052,.48,.052,'#65686c');
    }
  }
  const cable = [];
  for(let i=0;i<=26;i++) {
    const x=-12+i, y=6.9-.94*Math.sin(i/26*Math.PI), z=-3.3-.12*x;
    cable.push(v(x,y,z)); if(i%2===0) {
      box(x,y-.07,z,.017,.14,.017,'#4e4b59'); part('ico',x,y-.19,z,.069,.092,.069,'#ffe9b7');
    }
  }
  group.add(new T.Line(new T.BufferGeometry().setFromPoints(cable),new T.LineBasicMaterial({color:'#636070'})));
  return time => {ripples.forEach((ring,i)=>ring.scale.setScalar(.9+.28*Math.sin(time*1.5+i*2)));};
}

function lecture(group, shapes) {
  const {box, part} = shapes;
  const width = 17.4, depth = 22;
  embankment(group,[[-16,-30],[15,-30],[15.4,3],[12,13],[5,15.6],[-4.8,15.6],[-14.5,11]],-.12,'#858d7e','#958777');
  box(0,-.041,12.76,3.8,.12,5.75,'#c1b6a2');
  for(const x of [-10.3,10.6])for(const z of [-5,2.4,10.1]){
    part('pole',x,.98,z,.095,2.1,.095,'#816e62');
    part('ico',x,2.74,z,1.12,1.43,1.05,'#71867b');
    part('ico',x+.37,3.22,z+.13,.78,.88,.84,'#91a18b');
  }
  box(0,-.25,-1,width,.5,depth,'#7c756f');
  box(0,3.8,-11.5,width,7.6,.5,'#786962');
  box(0,7.64,-1,width,.26,depth,'#a6a39f');
  box(0,.27,-8.9,width-.45,.54,4.65,'#bf9573');
  box(0,.56,-6.59,width-.45,.05,.06,'#f3d9aa');
  // Narrow timber battens leave alternating warm and cool marks across the stage wall.
  for(let i=0;i<99;i++) {
    const x=-8.53+i*.174;
    box(x,3.8,-11.18,.098,7.55,.14,['#aa8772','#ba977d','#ac8973','#c19b7c'][i%4]);
  }
  for(const side of [-1,1]) {
    const x=side*width*.49;
    box(x,1.14,-1,.22,2.28,depth,'#9b795f');
    box(x,6.69,-1,.22,1.95,depth,'#716960');
    box(x,2.32,-1,.37,.11,depth,'#d1a888');
    for(let i=0;i<9;i++) {
      box(x,4.13,-11+i*2.7,.19,3.65,.115,'#57595d');
    }
    box(x,4.84,-1,.17,.064,depth,'#5d6164');
  }
  // Glazed lobby, open center doors and acoustic panels behind the last row.
  for(const side of [-1,1]){
    const x=side*5.25;
    box(x,1.36,9.94,6.62,2.72,.25,'#927964');
    box(x,6.06,9.94,6.62,3.01,.25,'#797267');
    for(const offset of [-2.4,-.78,.78,2.4])box(x+offset,3.63,9.94,.085,1.8,.22,'#615f5a');
    box(side*1.91,2.32,9.94,.27,4.64,.35,'#9b8872');
  }
  box(0,6.05,9.94,3.69,3.01,.25,'#887b6d');
  box(0,4.49,9.76,3.92,.1,.35,'#dbbd99');
  const auditorium=texture(768,226,c=>{
    c.fillStyle='#aa4c44';c.fillRect(0,0,768,226);
    c.fillStyle='#fff0d6';c.font='650 117px Geist, Arial';c.fillText('EPFL',38,128);
    c.font='500 33px "Geist Mono", monospace';c.fillText('AUDITOIRE',43,190);
  });
  surface(group,0,5.73,10.08,2.94,.865,auditorium);
  for(const side of [-1,1]) {
    for(let i=0;i<8;i++)box(side*(2.25+i*.82),6.08,10.08,.055,2.94,.07,'#b1967a');
    box(side*1.53,.61,12.44,.09,1.26,.09,'#626767');
    box(side*1.53,1.25,12.44,.11,.09,.11,'#ffdea4');
  }
  for(let i=0;i<9;i++) {
    const z=-10+i*2.45;
    box(0,7.31,z,width,.29,.145,'#736c68');
    for(const x of [-4.6,4.6]) box(x,7.11,z,3.55,.057,.12,'#fff1c8');
  }
  const screenX=-1.24, screenY=4.02;
  box(screenX,screenY,-10.98,9.24,5.08,.24,'#353f4b');
  const slide=texture(1152,616,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#1c344f');g.addColorStop(.63,'#264e63');g.addColorStop(1,'#596f70');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#98d9cb';c.fillRect(61,62,38,5);
    c.font='500 23px "Geist Mono", monospace';c.fillText('CONFERENCE ATLAS',62,116);
    c.fillStyle='#fcf1d7';c.font='500 96px Geist, Arial';c.fillText('In the field',56,240);
    c.fillStyle='#c9dcd4';c.font='29px Geist, Arial';c.fillText('Simulation in practice',61,299);
    c.strokeStyle='#91b6b232';c.lineWidth=1;
    for(let x=650;x<w;x+=42){c.beginPath();c.moveTo(x,55);c.lineTo(x,h-50);c.stroke();}
    for(let y=69;y<h-50;y+=42){c.beginPath();c.moveTo(612,y);c.lineTo(w-41,y);c.stroke();}
    // A deliberately schematic route diagram, drawn for the projection.
    const stops=[[690,431],[839,326],[990,157]];
    c.strokeStyle='#ffc69e';c.lineWidth=5;c.beginPath();c.moveTo(...stops[0]);c.bezierCurveTo(745,343,792,381,...stops[1]);c.bezierCurveTo(893,259,939,258,...stops[2]);c.stroke();
    for(const [i,[x,y]] of stops.entries()) {
      c.fillStyle=i===1?'#c5e1cd':'#ffc69e';c.beginPath();c.arc(x,y,9,0,tau);c.fill();
      c.strokeStyle='#d3e2cf70';c.lineWidth=1.5;c.beginPath();c.arc(x,y,19,0,tau);c.stroke();
    }
    c.fillStyle='#dde5d7';c.font='19px "Geist Mono", monospace';c.fillText('VALENCIA',634,484);c.fillText('LAUSANNE',859,350);c.fillText('BERLIN',968,119);
    c.fillStyle='#a5c4c1';c.font='22px "Geist Mono", monospace';c.fillText('ICEM   /   CTI SYMPOSIUM',61,h-65);
  });
  surface(group,screenX,screenY,-10.845,8.94,4.78,slide).name='Auditorium projection';
  box(-5.65,1.19,-8,.89,1.27,.64,'#915d50');
  box(-5.65,1.88,-8,1.15,.095,.85,'#d6a77e',-.12);
  box(-5.68,2.02,-7.95,.024,.22,.024,'#4e4b50');
  // A central aisle keeps the fly-in clear, with seatbacks climbing toward the entry.
  for(let row=0; row<7; row++) {
    const z=-4.95+row*1.77, rise=.10+row*.16;
    box(0,rise/2,z,width-.48,rise,1.8,'#92857c');
    box(0,rise+.016,z,1.67,.028,1.79,'#697079');
    for(const side of [-1,1]){
      box(side*.83,rise+.037,z+.77,.085,.03,.13,'#ffe8b1');
      for(let seat=0; seat<6; seat++) {
        const x=side*(1.55+seat*1.12);
        const red=['#b35d52','#aa5c54','#bd6858'][(seat+row)%3];
        box(x,rise+.29,z,.12,.58,.21,'#464d56');
        box(x,rise+.54,z,.81,.115,.61,red);
        box(x,rise+.79,z+.29,.81,.56,.14,red,-.12);
        box(x,rise+.96,z-.34,.98,.066,.36,'#c79878');
        box(x+.33,rise+.69,z-.34,.045,.53,.06,'#6a655f');
      }
    }
  }
  // Projector suspended behind the first rows.
  box(2.2,6.61,-2.5,.075,.94,.075,'#565858');
  box(2.2,6.03,-2.5,.66,.28,.59,'#bebbb1');
  part('pole',2.2,6.03,-2.81,.085,.065,.085,'#bfdfda',Math.PI/2);
}

function workshop(group, shapes) {
  const {box,part}=shapes;
  // A timber landing and its piles carry the open-front boathouse out from
  // the shoreline. The passage through the front is clear for either flight.
  embankment(group,[[-11.3,-32],[11.3,-32],[11,-6.8],[5.3,-4.6],[-6.3,-5],[-11.3,-8]],-.19,'#899083','#858782');
  box(0,-.21,10.53,18.3,.29,2.02,'#98897b');
  for(let i=0;i<8;i++)box(0,-.052,9.67+i*.248,18.28,.032,.226,'#b29b83');
  for(const x of [-8.65,-4.86,4.86,8.65]){
    part('pole',x,-.09,11.38,.13,1.48,.13,'#6f655e');
    part('pole',x,.59,11.38,.144,.075,.144,'#baad93');
  }
  box(0,-.31,-.5,17.4,.62,20.8,'#697d87');
  const floor = texture(256,256,(c,w,h)=>{
    c.fillStyle='#586f7c';c.fillRect(0,0,w,h);c.fillStyle='#69808a';c.fillRect(5,5,247,247);
    c.fillStyle='#d2c19a17';for(let i=0;i<280;i++)c.fillRect(noise(i)*w,noise(i+90)*h,1+noise(i+111)*4,1);
    c.fillStyle='#4f6974';for(const x of [13,243])for(const y of [13,243]) {c.beginPath();c.arc(x,y,2,0,tau);c.fill();}
  });
  floor.wrapS=floor.wrapT=T.RepeatWrapping;floor.repeat.set(8,10);
  surface(group,0,.012,-.5,17.37,20.76,floor,-Math.PI/2);
  // The workshop is a glazed boathouse; the lake and mountains remain visible
  // through the industrial sash and the open doors behind the landing.
  for(const z of [-10.2,-4.7,.8,6.3,9.7]){
    for(const x of [-8.35,8.35]) {
      box(x,3.5,z,.23,7,.25,'#4d656c');
      box(x,6.67,z,.85,.11,.15,'#657c80',0,0,Math.sign(x)*.63);
    }
    box(0,7.03,z,17.1,.2,.24,'#5e757e');
  }
  for(const x of [-8.35,8.35]){
    box(x,.64,-.25,.25,1.28,20,'#667b80');
    for(const y of [3.15,5.55,7.13])box(x,y,-.25,.15,.11,20,'#60777c');
  }
  for(const x of [-8.35,-5.57,-2.78,0,2.78,5.57,8.35]) box(x,4.04,-10.2,.12,6.15,.19,'#627880');
  for(const y of [1.32,3.25,5.55,7.13])box(0,y,-10.2,16.9,.13,.19,'#677f85');
  box(0,.65,-10.2,16.92,1.3,.24,'#73868a');
  for(const x of [-6.5,-2.4,2.1,6.3]){
    box(x,7.15,-.25,.13,.16,20,'#6f8588');
    box(x,7.42,-.25,3.9,.1,20,'#869ba4');
  }
  for(const z of [-8,-2,4.5]) {
    box(-1.6,6.55,z,6.5,.14,.27,'#576672');
    box(-1.6,6.46,z,6.13,.08,.19,'#f5dab2');
  }
  // The warm bridge crane and striped hoist read as a single silhouette from the water.
  box(0,5.91,-2.55,16.65,.35,.47,'#d8a666');
  box(0,5.68,-2.55,16.65,.10,.65,'#b48454');
  box(3.75,5.47,-2.55,.66,.4,.7,'#d2995c');
  box(3.75,4.48,-2.55,.042,1.58,.042,'#485a60');
  part('pole',3.75,3.64,-2.55,.19,.15,.19,'#d8a363');
  const ax=.12,az=-.25;
  shadow(group,ax,.032,az,8,7.2);
  box(ax,.54,az,5.72,.99,3.6,'#384f5c');
  box(ax,1.1,az,5.91,.17,3.77,'#8ca7a9');
  box(ax,.84,az+1.79,5.4,.08,.055,'#a1c9be');
  // Local axis runs through the motor. The diagonal mounting reveals both the
  // stator face and the physical gap to the copper rotor.
  const motor=new T.Group(); motor.name='atelier-motor';motor.position.set(ax,2.65,az);motor.rotation.y=-.83;group.add(motor);
  const stator=new T.Group();stator.name='atelier-stator';motor.add(stator);
  const rim=(radius,tube,z,color,parent=stator)=>{
    const mesh=new T.Mesh(new T.TorusGeometry(radius,tube,8,64),new T.MeshStandardMaterial({color,roughness:.5,metalness:.18}));
    mesh.position.z=z;parent.add(mesh);return mesh;
  };
  for(const z of [-.97,-.72,-.48])rim(1.09,.162,z,'#b1ceca');
  rim(1.11,.095,-1.16,'#546d78');rim(.73,.09,-.45,'#536778');
  const teeth=new T.InstancedMesh(new T.BoxGeometry(.185,.34,.73),new T.MeshStandardMaterial({color:'#e4ae78',roughness:.48}),22);
  const t=new T.Object3D();
  for(let i=0;i<22;i++){
    const a=i/22*tau;t.position.set(Math.cos(a)*.89,Math.sin(a)*.89,-.72);t.rotation.z=a-Math.PI/2;t.updateMatrix();teeth.setMatrixAt(i,t.matrix);
  }
  stator.add(teeth);
  const rotor=new T.Group();rotor.name='atelier-rotor';rotor.position.z=.83;motor.add(rotor);
  const hub=new T.Mesh(new T.CylinderGeometry(.56,.56,.94,36),new T.MeshStandardMaterial({color:'#c58762',roughness:.55}));
  hub.rotation.x=Math.PI/2;rotor.add(hub);
  for(const z of [-.45,-.28,-.11,.06,.23,.4])rim(.565,.043,z,'#e3ac78',rotor);
  const vents=new T.InstancedMesh(new T.BoxGeometry(.115,.19,.018),new T.MeshBasicMaterial({color:'#734e49'}),12);
  for(let i=0;i<12;i++){
    const a=i/12*tau;t.position.set(Math.cos(a)*.38,Math.sin(a)*.38,.479);t.rotation.z=a-.4;t.updateMatrix();vents.setMatrixAt(i,t.matrix);
  }
  rotor.add(vents);rim(.262,.034,.485,'#e6b684',rotor);
  const axle=new T.Mesh(new T.CylinderGeometry(.13,.13,2.88,24),new T.MeshStandardMaterial({color:'#a7c7c7',roughness:.46}));
  axle.name='atelier-shaft';axle.rotation.x=Math.PI/2;axle.position.z=.38;motor.add(axle);
  for (const z of [-1.03,.86]){
    const p=v(0,-1.04,z).applyAxisAngle(v(0,1,0),motor.rotation.y);
    box(ax+p.x,1.42,az+p.z,.33,.68,.37,'#687f84');
  }
  for (const x of [-6.7,5.75]) {
    box(x,1.12,-6.9,2.55,.15,1.1,'#9da9a1');
    box(x,.56,-6.9,2.17,1.02,.92,'#657b80');
    for(let j=0;j<3;j++)box(x,.36+j*.22,-6.43,1.86,.037,.03,'#a5b0a7');
    for(let j=0;j<4;j++)box(x-.61+j*.34,1.41,-6.95,.17,.41,.18,['#88a4a5','#b7ab8e'][j%2]);
  }
  return time => {rotor.rotation.z=time*.38;};
}

const locations = {
  square: {name:'Place de la Palud', build:square, origin:v(1,.33,-57), yaw:-.015, eye:2.6, entrance:7.6, via:v(-3.9,5.4,-20)},
  lecture: {name:'EPFL lecture room', build:lecture, origin:v(31,.66,-49), yaw:-.55, eye:2.72, entrance:7.1, via:v(15,4.5,-16)},
  workshop: {name:'Lakeside atelier', build:workshop, origin:v(-28,.57,-39), yaw:.63, eye:2.55, entrance:5.85, via:v(-11.5,4.3,-11)},
  archive: {name:'The paper archive', origin:v(-53,.39,-34), yaw:1.00, eye:1.65, entrance:0, via:v(-22,4.2,-12)},
  print: {name:'Co-extrusion studio', origin:v(51,.38,-32), yaw:-1.02, eye:1.65, entrance:0, via:v(21,4.1,-13)},
  tunnel: {name:'Design wind tunnel', origin:v(-57,.42,2), yaw:1.6, eye:1.65, entrance:0, via:v(-23,3.8,0)},
  observatory: {name:'Signal observatory', origin:v(61,.75,1), yaw:-1.55, eye:1.65, entrance:0, via:v(25,4.7,-1)}
};
const routes = {lake:'square',papers:'archive',award:'print',field:'lecture',agents:'observatory',simulation:'workshop',automation:'tunnel'};

export function createPlaces(scene, buildExhibit) {
  const geometry = {
    box:shaded(new T.BoxGeometry(1,1,1)), roof:shaded(hippedRoof()),
    pole:shaded(new T.CylinderGeometry(1,1,1,12)), cone:shaded(new T.ConeGeometry(1,1,8)),
    ico:shaded(new T.IcosahedronGeometry(1,0))
  };
  const material = new T.MeshBasicMaterial({vertexColors:true});
  const places = new Map(), poses = new Map();
  let current;
  for (const [key, spec] of Object.entries(locations)) {
    const position=v(0,spec.eye,spec.entrance).applyAxisAngle(v(0,1,0),spec.yaw).add(spec.origin);
    poses.set(key,{key,name:spec.name,position,yaw:spec.yaw,via:spec.via});
  }
  function depart() {
    if(current?.entered){current.entered=false;current.exhibit?.leave?.();}
  }
  function hide() { depart();if(current)current.group.visible=false;current=null; }
  function arrive() {
    if(current&&!current.entered){current.entered=true;current.exhibit?.enter?.();}
  }
  function show(id) {
    const key=routes[id],spec=locations[key];
    if(!spec){hide();return;}
    if(!places.has(key)) {
      const group=new T.Group();group.position.copy(spec.origin);group.rotation.y=spec.yaw;group.name=spec.name;
      const shapes=staticShapes(group,geometry,material), tick=spec.build?.(group,shapes);
      if(!spec.build)embankment(group,[[-9,2],[-7,4.2],[1,4.6],[8,3.1],[12,-8],[17,-34],[-15,-34],[-10,-10]],-.14,'#738078','#656473');
      shapes.finish();
      const stage=new T.Group();stage.position.set(0,spec.eye,spec.entrance);group.add(stage);
      const exhibit=buildExhibit?.(id,stage,group);
      group.visible=false;scene.add(group);places.set(key,{group,tick,exhibit,entered:false});
    }
    hide();current=places.get(key);current.group.visible=true;
  }
  return {get:id=>poses.get(routes[id]),show,hide,arrive,depart,
    actions:()=>current?.entered ? current.exhibit?.actions || [] : [],
    update(time,dt){current?.tick?.(time);current?.exhibit?.update?.(time,dt);}
  };
}
