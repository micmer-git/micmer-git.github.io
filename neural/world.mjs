import * as T from './vendor/three.module.min.js';
import {createLightRenderer} from './world-lite.mjs';
import {deviceQuaternion, headingOffset, centreOrientation} from './world-math.mjs';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const clean = node => { if(!node)return '';const copy=node.cloneNode(true);copy.querySelectorAll('br').forEach(br=>br.replaceWith(' '));return copy.textContent.replace(/\s+/g,' ').trim(); };
const seed = n => { const x = Math.sin(n * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

// Read the actual portfolio, so this second view cannot become a second source of facts.
function chapters() {
  const specs = [
    ['simulation', 'Simulation', 'FOLLOW THE OIL', '#ffbc91', -0.46, 2.85, 'gear'],
    ['papers', 'Paper trail', 'IDEAS, PUBLISHED', '#9cdae9', 0, 3.2, 'paper'],
    ['award', 'The helix', '3D PIONEERS', '#ff9fa4', 0.46, 2.85, 'helix'],
    ['agents', 'Engineering AI', 'TOOLS FOR AGENTS', '#a8e7d2', 0.96, 3.6, 'nodes'],
    ['automation', 'Design studies', 'ONE RUN, MANY DESIGNS', '#c4b8ff', -0.96, 3.6, 'grid'],
    ['field', 'In the field', 'ENGINEERING, TOGETHER', '#ffd398', 1.65, 2.9, 'signal']
  ];
  return specs.map(([id, title, caption, color, angle, height, icon]) => {
    const section = document.getElementById(id);
    const heading = clean(section.querySelector('h2'));
    let pages;
    if (id === 'papers') {
      pages = [...section.querySelectorAll('.paper')].map(p => ({
        title: clean(p.querySelector('h3')), text: clean(p.querySelector('p')),
        image: p.querySelector('img')?.src, note: clean(p.querySelector('small'))
      }));
      const p = section.querySelector('.polestar');
      if (p) pages.push({title:clean(p.querySelector('h3')),text:clean(p.querySelector('.polestar-copy>p:not(.eyebrow)')),image:p.querySelector('img')?.src,note:'Polestar · IEEE IEMDC 2023'});
    } else if (id === 'field') {
      pages = [...section.querySelectorAll('.event')].map(p => ({title:clean(p.querySelector('h3')),text:clean(p.querySelector('p')),note:clean(p.querySelector('small'))}));
    } else {
      const items = [...section.querySelectorAll('.story-points li')];
      pages = items.map((li, i) => ({title:heading, text:clean(li),
        image: id === 'simulation' ? new URL(i ? 'assets/polestar-stator.png' : 'assets/gearbox.png', import.meta.url).href
          : id === 'award' ? new URL(i === 2 ? 'assets/award-erfurt.jpg' : 'assets/helix-film.jpg', import.meta.url).href : null,
        note: id === 'simulation' ? 'Portfolio illustration · see full chapter for the interactive model' : caption
      }));
    }
    return {id,title,caption,color,angle,height,icon,pages:pages.length ? pages : [{title:heading,text:clean(section.querySelector('p:not(.eyebrow)'))}]};
  });
}

function canvasTexture(w, h, draw) {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  draw(canvas.getContext('2d'));
  const texture = new T.CanvasTexture(canvas); texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
function textPlane(text, sub, color = '#fff1df', width = 2.6) {
  const tex = canvasTexture(768, 180, c => {
    c.textAlign = 'center'; c.fillStyle = color; c.font = '500 54px Geist, sans-serif'; c.fillText(text, 384, 66);
    c.fillStyle = '#d5dced'; c.font = '22px "Geist Mono", monospace'; c.fillText(sub, 384, 118);
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(width, width * 180/768), new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide}));
  return mesh;
}

export async function createWorld() {
  await document.fonts.ready;
  const data = chapters();
  const root = document.createElement('section');
  root.className = 'lake-world'; root.hidden = true; root.setAttribute('role','dialog');
  root.setAttribute('aria-modal','true'); root.setAttribute('aria-label','Lausanne lake world');
  root.innerHTML = `
    <div class="world-top"><div class="world-brand">micmer<span style="color:#ffc7a6">.</span> <em>×</em> Neural</div><div class="world-actions"><button data-calibrate aria-expanded="false">Viewer setup</button><button data-headset>Enter headset</button><button data-leave>Page view</button></div></div>
    <div class="world-heading"><p>LAUSANNE / BLUE HOUR</p><h2>A different<br><em>point of view.</em></h2><p class="world-subtitle">An illustrated world of engineering.<br>Choose a bubble. Follow an idea.</p></div>
    <div class="world-bottom"><nav class="world-dock" aria-label="World chapters"></nav><p class="world-help">Drag to look · select a bubble<span>ILLUSTRATED LÉMAN · 360°</span></p></div>
    <p class="world-status" role="status" aria-live="polite"></p>
    <article class="world-mini" aria-label="Chapter preview" hidden><header><p data-mini-label></p><button data-mini-close aria-label="Close chapter">×</button></header><h3></h3><img alt="" hidden><p class="mini-copy"></p><p class="mini-source"></p><footer><div><button data-prev aria-label="Previous card">Previous</button><output></output><button data-next aria-label="Next card">Next</button></div><button class="mini-read" data-read-chapter title="Return to the full chapter in Page view">Full chapter</button></footer></article>
    <div class="world-calibration" hidden><label>Field of view <input data-fov type="range" min="55" max="95" value="75"><output data-fov-out>75°</output></label><label>Eye spacing <input data-ipd type="range" min="55" max="75" value="64"><output data-ipd-out>64 mm</output></label><label>Lens correction <input data-lens type="range" min="0" max="45" value="18"><output data-lens-out>18%</output></label><p>Match your viewer before inserting the phone. Head tracking needs motion access. In headset: look down for Back, Centre and Exit. This illustrated view tracks rotation, not walking.</p><button data-calibration-close>Done</button></div>
    <div class="world-rotate">Rotate your phone to landscape.<br><small>Then place it in the viewer.</small></div>
    <p class="world-sr">Use chapter buttons to open a card. Escape closes the card, then the world. Arrow keys look around. In headset mode, hold the centre dot over a control to select it.</p>`;
  const $ = sel => root.querySelector(sel);
  let renderer;
  try { renderer = new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'}); }
  catch { renderer = createLightRenderer(); }
  renderer.domElement.className = 'world-canvas'; renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute('aria-label','Illustrated Lausanne lake. Drag to look around or use the chapter buttons.');
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6)); renderer.outputColorSpace = T.SRGBColorSpace;
  root.prepend(renderer.domElement); document.body.append(root);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(65,1,.05,480); camera.position.set(0,2.7,0); camera.rotation.order = 'YXZ';
  const stereoCamera = new T.StereoCamera(); stereoCamera.eyeSep = .064;
  const leftRT = new T.WebGLRenderTarget(1,1), rightRT = new T.WebGLRenderTarget(1,1);
  const lensScene = new T.Scene(), lensCamera = new T.OrthographicCamera(-1,1,1,-1,0,1);
  const lensMaterial = new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{map:{value:leftRT.texture},strength:{value:.18}},
    vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform sampler2D map; uniform float strength; varying vec2 vUv; void main(){vec2 p=(vUv-.5)*2.;float r2=dot(p,p);vec2 uv=.5+.5*p*(1.+strength*r2)/(1.+strength*.5);if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))gl_FragColor=vec4(0.,0.,0.,1.);else gl_FragColor=texture2D(map,uv);}' });
  lensScene.add(new T.Mesh(new T.PlaneGeometry(2,2),lensMaterial));
  const ray = new T.Raycaster(), cursor = new T.Vector2();
  let active = false, stereo = false, selected = null, pageIndex = 0, yaw = 0, pitch = 0;
  let pointer = null, moved = false, frame = 0, lastTime = 0, elapsed = 0, sensorTimer;
  let sensorReady = false, sensorWanted = false, latestOrientation = null, sensorOffset = 0;
  let gazeTarget = null, gazeStart = 0, gazeFired = false, oldFocus, hiddenSiblings = [], oldMotion;
  let fov = 75, disposed = false, statusTimeout;
  const reduced = () => (active ? root.dataset.worldMotion : document.documentElement.dataset.motion) === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const say = (text, duration = 5500) => { clearTimeout(statusTimeout); $('.world-status').textContent = text; if(duration)statusTimeout=setTimeout(()=>$('.world-status').textContent='',duration); };
  const interactables = [], bubbles = [], bursts = [], images = new Map();
  

  // Procedural atmosphere: static viewpoint, illustrated skyline, no simulated walking.
  const sky = new T.Mesh(new T.SphereGeometry(340,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    uniforms:{top:{value:new T.Color('#121b39')},horizon:{value:new T.Color('#cf8e91')}},
    vertexShader:'varying vec3 vPos;void main(){vPos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 top;uniform vec3 horizon;varying vec3 vPos;void main(){float h=normalize(vPos).y;vec3 col=mix(horizon,top,smoothstep(-.05,.65,h));gl_FragColor=vec4(col,1.);}' })); scene.add(sky);
  const starsPos = [];
  for(let i=0;i<620;i++){const a=seed(i)*Math.PI*2,h=.2+seed(i+1500)*1.25;starsPos.push(Math.sin(a)*240*Math.cos(h),Math.sin(h)*240,Math.cos(a)*240*Math.cos(h));}
  const starGeo=new T.BufferGeometry();starGeo.setAttribute('position',new T.Float32BufferAttribute(starsPos,3));
  scene.add(new T.Points(starGeo,new T.PointsMaterial({color:'#fff2d6',size:.35,transparent:true,opacity:.8,sizeAttenuation:true})));
  const moon = new T.Mesh(new T.CircleGeometry(7.5,32),new T.MeshBasicMaterial({color:'#ffdfb1'})); moon.position.set(56,56,-145);moon.lookAt(camera.position);scene.add(moon);
  const halo = new T.Sprite(new T.SpriteMaterial({map:canvasTexture(128,128,c=>{const g=c.createRadialGradient(64,64,5,64,64,64);g.addColorStop(0,'#ffd9a980');g.addColorStop(.4,'#ffb49030');g.addColorStop(1,'#ffb49000');c.fillStyle=g;c.fillRect(0,0,128,128);}),transparent:true,depthWrite:false}));halo.position.copy(moon.position).multiplyScalar(.99);halo.scale.set(34,34,1);scene.add(halo);
  scene.add(new T.AmbientLight('#a5b8e4',2)); const sun=new T.DirectionalLight('#ffcfab',3);sun.position.set(-20,60,-40);scene.add(sun);
  for(let layer=0;layer<3;layer++){
    const vertices=[],colors=[]; const r=155-layer*24, base=-7, steps=192;
    const color=new T.Color(['#8f819b','#555d7d','#303e60'][layer]);
    const height=a=> 8+Math.pow(.5+.5*Math.sin(a*7+layer),2)*15+Math.pow(.5+.5*Math.sin(a*17+2),4)*12+(layer===0?10:0);
    for(let i=0;i<steps;i++){
      const a=i/steps*Math.PI*2,b=(i+1)/steps*Math.PI*2,ha=height(a),hb=height(b);
      const ax=Math.sin(a)*r,az=-Math.cos(a)*r,bx=Math.sin(b)*r,bz=-Math.cos(b)*r;
      vertices.push(ax,base,az,bx,base,bz,ax,ha,az, bx,base,bz,bx,hb,bz,ax,ha,az);
      for(let j=0;j<6;j++){const c=color.clone().multiplyScalar(.8+seed(i*6+j+layer)*.3);colors.push(c.r,c.g,c.b);}
      if(layer===0&&ha>23){const c=new T.Color('#ddb1ba');vertices.push(ax,ha,az,bx,hb,bz,(ax+bx)/2,Math.min(ha,hb)-4,(az+bz)/2);for(let j=0;j<3;j++)colors.push(c.r,c.g,c.b);}
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
  }
  const water = new T.Mesh(new T.PlaneGeometry(600,600),new T.ShaderMaterial({uniforms:{time:{value:0}},
    vertexShader:'varying vec3 wp;void main(){vec4 world=modelMatrix*vec4(position,1.);wp=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}',
    fragmentShader:`uniform float time;varying vec3 wp;void main(){float d=length(wp.xz);float wave=sin(wp.x*1.6+wp.z*3.1+time*.6)+sin(wp.x*3.3-wp.z*1.4-time*.4);float grid=step(.78,fract(wp.z*2.+sin(wp.x*.5)*.8+time*.04));float light=pow(max(0.,1.-abs(wp.x+wp.z*.38)/(4.+d*.075)),5.);vec3 col=mix(vec3(.035,.095,.17),vec3(.25,.29,.43),smoothstep(0.,170.,d));col+=vec3(.11,.18,.25)*grid*(.25+.25*sin(wp.x*2.+wave));col+=vec3(.75,.38,.24)*light*grid*(.5+.25*wave);gl_FragColor=vec4(col,1.);}` }));water.rotation.x=-Math.PI/2;scene.add(water);
  const blockGeo=new T.BoxGeometry(1,1,1), buildingMat=new T.MeshStandardMaterial({color:'#35415c',roughness:1});
  const city = new T.InstancedMesh(blockGeo,buildingMat,210), m=new T.Object3D();
  const windowPositions=[];
  for(let i=0;i<210;i++){
    const a=-1.05+i/210*1.55, r=86+seed(i+7)*9, h=1+seed(i+22)*3;
    const x=Math.sin(a)*r,z=-Math.cos(a)*r;m.position.set(x,h/2,z);m.scale.set(1+seed(i+50)*1.5,h,1.2);m.rotation.y=-a;m.updateMatrix();city.setMatrixAt(i,m.matrix);
    if(i%2===0)windowPositions.push(x,h*.7,z+1);
  }scene.add(city);
  const windows=new T.BufferGeometry();windows.setAttribute('position',new T.Float32BufferAttribute(windowPositions,3));scene.add(new T.Points(windows,new T.PointsMaterial({color:'#ffc784',size:.48,sizeAttenuation:true})));
  const cathedral=new T.Group();
  function box(parent,x,y,z,sx,sy,sz,color){const o=new T.Mesh(blockGeo,new T.MeshStandardMaterial({color,roughness:.85}));o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
  box(cathedral,0,3,0,5,6,9,'#66708a');box(cathedral,0,7,-2,2,8,2,'#8e8b9b');
  const spire=new T.Mesh(new T.ConeGeometry(1.9,6,4),new T.MeshStandardMaterial({color:'#b5a0ac'}));spire.position.set(0,14,-2);cathedral.add(spire);
  for(const x of [-2,2]){box(cathedral,x,5,3,1.5,10,1.5,'#827c92');const roof=new T.Mesh(new T.ConeGeometry(1.2,4,4),new T.MeshStandardMaterial({color:'#b5a0ac'}));roof.position.set(x,12,3);cathedral.add(roof);}
  cathedral.position.set(-48,0,-70);cathedral.rotation.y=.3;scene.add(cathedral);
  // Quiet, recognisable paddle steamer, continuing the illustration on the page.
  const boat=new T.Group();box(boat,0,.4,0,6,.45,1.5,'#e7b394');box(boat,0,.8,0,4,.5,1.2,'#fff0cf');box(boat,.7,1.3,0,1.5,.5,.8,'#efd3b2');box(boat,.8,1.9,0,.3,.7,.3,'#765c68');boat.position.set(7,0,-40);scene.add(boat);

  const bubbleMat = color => new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,uniforms:{color:{value:new T.Color(color)}},
    vertexShader:'varying vec3 n;varying vec3 eye;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);eye=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform vec3 color;varying vec3 n;varying vec3 eye;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(eye))),2.8);float shine=pow(max(0.,dot(normalize(n),normalize(vec3(-.4,.7,1.)))),40.);gl_FragColor=vec4(color*.5+vec3(shine),.055+f*.48+shine*.45);}' });
  function pixelIcon(kind,color){
    const group=new T.Group(),mat=new T.MeshBasicMaterial({color});
    for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){
      const d=Math.hypot(x,y);let on=false;
      if(kind==='gear')on=(d>2&&d<3.6)||(Math.abs(x)%3===0&&Math.abs(y)%3===0&&d>3.1&&d<4.8);
      if(kind==='paper')on=(Math.abs(x)===3&&Math.abs(y)<=4)||(Math.abs(y)===4&&Math.abs(x)<=3)||(y%2===0&&x>-2&&x<2);
      if(kind==='helix')on=Math.abs(x-Math.sin(y*.75)*2.5)<.8||Math.abs(x+Math.sin(y*.75)*2.5)<.8;
      if(kind==='nodes')on=(Math.abs(x)%3===0&&Math.abs(y)%3===0)||(Math.abs(x)===Math.abs(y)&&d<4);
      if(kind==='grid')on=(x%3===0||y%3===0)&&Math.abs(x)<4&&Math.abs(y)<4;
      if(kind==='signal')on=x>=-3&&x<=3&&y<=x*.6+2&&y>=-3&&x%2!==0;
      if(on){const cube=new T.Mesh(blockGeo,mat);cube.position.set(x*.074,y*.074,0);cube.scale.setScalar(.055);group.add(cube);}
    }return group;
  }
  for(const chapter of data){
    const group=new T.Group();group.position.set(Math.sin(chapter.angle)*7.5,chapter.height,-Math.cos(chapter.angle)*7.5);
    const sphere=new T.Mesh(new T.SphereGeometry(.58,32,24),bubbleMat(chapter.color));group.add(sphere);
    const icon=pixelIcon(chapter.icon,chapter.color);group.add(icon);
    const label=textPlane(chapter.title,chapter.caption,chapter.color,2.3);label.position.y=-.95;group.add(label);
    const orbit=new T.Mesh(new T.TorusGeometry(.74,.007,4,60),new T.MeshBasicMaterial({color:chapter.color,transparent:true,opacity:.3}));orbit.rotation.x=1.2;group.add(orbit);
    sphere.userData.action=()=>selectChapter(chapter.id);interactables.push(sphere);bubbles.push({chapter,group,sphere,icon,orbit,label});scene.add(group);
    const b=document.createElement('button');b.textContent=chapter.title;b.dataset.chapter=chapter.id;b.addEventListener('click',()=>selectChapter(chapter.id));$('.world-dock').append(b);
  }
  // In-viewer HUD uses real 3D surfaces, duplicated by the stereo camera.
  const hud=new T.Group();camera.add(hud);scene.add(camera);hud.visible=false;
  const hudControls=new T.Group();hudControls.position.copy(camera.position);scene.add(hudControls);hudControls.visible=false;
  const reticle=new T.Mesh(new T.RingGeometry(.012,.017,28),new T.MeshBasicMaterial({color:'#fff0df',depthTest:false,transparent:true,opacity:.8}));reticle.position.z=-1.5;reticle.renderOrder=10;hud.add(reticle);
  const progress=new T.Mesh(new T.RingGeometry(.023,.028,40,1,0,Math.PI*2),new T.MeshBasicMaterial({color:'#ffc49c',depthTest:false}));progress.position.z=-1.5;progress.renderOrder=11;progress.visible=false;hud.add(progress);
  const hudActions=[];
  function hudButton(title,x,action){const mesh=textPlane(title,'','#ffdbbf',.54);mesh.position.set(x,-.62,-1.6);mesh.userData.action=action;mesh.material.depthTest=false;mesh.renderOrder=10;hudControls.add(mesh);hudActions.push(mesh);}
  hudButton('Back',-.58,()=>{closePanel();});hudButton('Centre',0,()=>recenter());hudButton('Exit',.58,()=>exitStereo());
  const hudHint=textPlane('Hold the dot to select','LOOK DOWN FOR CONTROLS','#d4e4f4',1.25);hudHint.position.set(0,.52,-1.8);hudHint.material.depthTest=false;hudHint.renderOrder=10;hud.add(hudHint);

  const vrPanel=new T.Group();scene.add(vrPanel);vrPanel.visible=false;
  const panelCanvas=document.createElement('canvas');panelCanvas.width=1024;panelCanvas.height=850;
  const panelTexture=new T.CanvasTexture(panelCanvas);panelTexture.colorSpace=T.SRGBColorSpace;
  const panelMesh=new T.Mesh(new T.PlaneGeometry(3.5,3.5*850/1024),new T.MeshBasicMaterial({map:panelTexture,transparent:true,side:T.DoubleSide}));vrPanel.add(panelMesh);
  const panelActions=[];
  for(const [label,x,fn] of [['Previous',-1.08,()=>changePage(-1)],['Next',0,()=>changePage(1)],['Close',1.08,()=>closePanel()]]){
    const mesh=textPlane(label,'','#ffd3b4',.85);mesh.position.set(x,-1.25,.025);mesh.userData.action=fn;vrPanel.add(mesh);panelActions.push(mesh);
  }
  function wrap(c,text,x,y,maxWidth,lineHeight){
    const words=text.split(' ');let line='';for(const word of words){const test=line?line+' '+word:word;if(c.measureText(test).width>maxWidth&&line){c.fillText(line,x,y);line=word;y+=lineHeight;}else line=test;}if(line)c.fillText(line,x,y);return y+lineHeight;
  }
  function paintPanel(){
    if(!selected)return;
    const p=selected.pages[pageIndex],c=panelCanvas.getContext('2d');c.clearRect(0,0,1024,850);
    c.fillStyle='#13233af5';c.beginPath();c.roundRect(2,2,1020,846,30);c.fill();c.strokeStyle=selected.color;c.lineWidth=2;c.stroke();
    c.fillStyle=selected.color;c.font='24px "Geist Mono",monospace';c.fillText(selected.title.toUpperCase()+'  /  '+(pageIndex+1)+' OF '+selected.pages.length,48,57);
    c.fillStyle='#fff0e2';c.font='500 48px Geist,sans-serif';let y=wrap(c,p.title,48,123,928,57)+20;
    const img=images.get(p.image);
    if(img?.complete&&img.naturalWidth){const h=210,w=Math.min(928,img.naturalWidth/img.naturalHeight*h);c.fillStyle='#e7e8e9';c.fillRect(48,y,928,h);c.drawImage(img,48+(928-w)/2,y,w,h);y+=h+42;}
    c.fillStyle='#e0e8f7';c.font='32px Geist,sans-serif';y=wrap(c,p.text,48,y,928,45);
    c.fillStyle='#a5b9d1';c.font='19px "Geist Mono",monospace';wrap(c,'Published portfolio · Full sources in Page view',48,730,928,25);
    c.strokeStyle='#8296b344';c.beginPath();c.moveTo(48,755);c.lineTo(976,755);c.stroke();panelTexture.needsUpdate=true;
  }
  function updatePanel(){
    if(!selected)return;
    const p=selected.pages[pageIndex];$('[data-mini-label]').textContent=selected.caption;
    $('.world-mini h3').textContent=p.title;$('.mini-copy').textContent=p.text;$('.mini-source').textContent=p.note||'From the published portfolio';
    const img=$('.world-mini img');img.hidden=!p.image;if(p.image){img.src=p.image;img.alt=p.title;
      if(!images.has(p.image)){const im=new Image();im.onload=()=>paintPanel();im.onerror=()=>{if(img.src===p.image)img.hidden=true;};im.src=p.image;images.set(p.image,im);}
    }
    $('.world-mini output').textContent=(pageIndex+1)+' / '+selected.pages.length;
    $('[data-prev]').disabled=pageIndex===0;$('[data-next]').disabled=pageIndex===selected.pages.length-1;
    panelActions[0].visible=pageIndex>0;panelActions[1].visible=pageIndex<selected.pages.length-1;
    paintPanel();
  }
  function burst(position,color){
    if(reduced())return;
    const count=100,geo=new T.BufferGeometry(),pts=[],vel=[];
    for(let i=0;i<count;i++){pts.push(position.x,position.y,position.z);vel.push((seed(i+100)-.5)*3,(seed(i+200)-.3)*2.5,(seed(i+300)-.5)*3);}
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));const mesh=new T.Points(geo,new T.PointsMaterial({color,size:.065,transparent:true,depthWrite:false}));scene.add(mesh);bursts.push({mesh,vel,life:0});
  }
  function selectChapter(id){
    selected=data.find(d=>d.id===id);if(!selected)return;pageIndex=0;
    const bubble=bubbles.find(b=>b.chapter.id===id);burst(bubble.group.position,selected.color);
    root.classList.add('world-has-panel');$('.world-heading').setAttribute('aria-hidden','true');$('.world-mini').hidden=stereo;
    bubbles.forEach(b=>b.group.visible=false);
    if(stereo){
      // Anchor the page in front of the current gaze, never attach it to the head.
      const direction=new T.Vector3(0,0,-1).applyQuaternion(camera.quaternion);direction.y=0;direction.normalize();
      vrPanel.position.copy(camera.position).addScaledVector(direction,4.2);vrPanel.lookAt(camera.position);vrPanel.visible=true;
    }else{vrPanel.visible=false;setTimeout(()=>{if(selected&&!stereo)$('[data-mini-close]').focus();},30);}
    updatePanel();
    root.querySelectorAll('[data-chapter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.chapter===id)));
  }
  function closePanel(){const old=selected;selected=null;vrPanel.visible=false;$('.world-mini').hidden=true;root.classList.remove('world-has-panel');$('.world-heading').removeAttribute('aria-hidden');bubbles.forEach(b=>b.group.visible=true);root.querySelectorAll('[data-chapter]').forEach(b=>b.setAttribute('aria-pressed','false'));if(old&&!stereo)root.querySelector(`[data-chapter="${old.id}"]`)?.focus();}
  function changePage(delta){if(selected){pageIndex=clamp(pageIndex+delta,0,selected.pages.length-1);updatePanel();}}
  $('[data-mini-close]').onclick=closePanel;$('[data-prev]').onclick=()=>changePage(-1);$('[data-next]').onclick=()=>changePage(1);
  $('[data-read-chapter]').onclick=()=>{const id=selected?.id;close();if(id){document.getElementById(id).scrollIntoView({behavior:'instant'});const h=document.getElementById(id).querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true});}};
  $('[data-leave]').onclick=()=>close();
  $('[data-calibrate]').onclick=()=>{const p=$('.world-calibration');p.hidden=!p.hidden;$('[data-calibrate]').setAttribute('aria-expanded',String(!p.hidden));};
  $('[data-calibration-close]').onclick=()=>{$('.world-calibration').hidden=true;$('[data-calibrate]').setAttribute('aria-expanded','false');$('[data-calibrate]').focus();};
  $('[data-fov]').oninput=e=>{fov=+e.target.value;$('[data-fov-out]').textContent=fov+'°';resize();};
  $('[data-ipd]').oninput=e=>{stereoCamera.eyeSep=+e.target.value/1000;$('[data-ipd-out]').textContent=e.target.value+' mm';};
  $('[data-lens]').oninput=e=>{lensMaterial.uniforms.strength.value=+e.target.value/100;$('[data-lens-out]').textContent=e.target.value+'%';};

  function orientationQuaternion(event){ return deviceQuaternion(event,screen.orientation?.angle??window.orientation??0); }
  function recenter(){
    if(sensorReady&&latestOrientation){sensorOffset=headingOffset(orientationQuaternion(latestOrientation));}
    yaw=0;pitch=0;gazeTarget=null;gazeFired=true;
  }
  function onOrientation(event){if(!sensorWanted||event.alpha===null||event.beta===null)return;latestOrientation=event;if(!sensorReady){sensorReady=true;clearTimeout(sensorTimer);recenter();} }
  addEventListener('deviceorientation',onOrientation);
  async function enterStereo(){
    if(stereo)return;
    if(renderer.light){say('Headset mode needs WebGL. This browser is using the lightweight lake; try your phone’s Chrome or Safari browser.',10000);return;}
    let permission=true;
    // Motion and fullscreen requests originate directly in the button gesture.
    const permissionRequest=typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'
      ?DeviceOrientationEvent.requestPermission().catch(()=> 'denied'):Promise.resolve('granted');
    const fullscreenRequest=root.requestFullscreen?.().catch(()=>{});
    permission=(await permissionRequest)==='granted';await fullscreenRequest;
    sensorWanted=permission;sensorReady=false;latestOrientation=null;stereo=true;root.classList.add('world-stereo');hud.visible=true;hudControls.visible=true;
    closePanel();recenter();resize();
    if(permission){sensorTimer=setTimeout(()=>{if(stereo&&!sensorReady){exitStereo();say('No motion sensor detected. Use drag-to-look here, or open this page in your phone browser.',9000);}},3500);}
    else{exitStereo();say('Motion access was denied. Allow motion access in the browser, then try Enter headset again.',9000);}
    try{await screen.orientation?.lock?.('landscape');}catch{}
  }
  function exitStereo(){
    const was=stereo;stereo=false;sensorWanted=false;clearTimeout(sensorTimer);root.classList.remove('world-stereo');hud.visible=false;hudControls.visible=false;vrPanel.visible=false;
    closePanel();yaw=0;pitch=0;camera.quaternion.identity();resize();
    if(document.fullscreenElement===root)document.exitFullscreen?.().catch(()=>{});
    try{screen.orientation?.unlock?.();}catch{}
    if(was){say('Back at the lake. Drag to look around.');$('[data-headset]').focus();}
  }
  $('[data-headset]').onclick=enterStereo;
  document.addEventListener('fullscreenchange',()=>{if(stereo&&!document.fullscreenElement)exitStereo();});
  function resize(){
    if(disposed)return;
    const w=innerWidth,h=innerHeight;renderer.setSize(w,h);
    camera.aspect=w/h;camera.fov=stereo?fov:(w<650?72:62);camera.updateProjectionMatrix();
    const ratio=renderer.getPixelRatio();leftRT.setSize(Math.floor(w*ratio/2),Math.floor(h*ratio));rightRT.setSize(Math.floor(w*ratio/2),Math.floor(h*ratio));
  }
  addEventListener('resize',resize);
  const visible = object => {let p=object;while(p){if(!p.visible)return false;p=p.parent;}return true;};
  function targetAt(x,y){cursor.set(x,y);ray.setFromCamera(cursor,camera);const objects=stereo?[...interactables,...panelActions,...hudActions]:interactables;return ray.intersectObjects(objects.filter(visible),false)[0]?.object;}
  const surface=renderer.domElement;
  surface.addEventListener('pointerdown',e=>{if(stereo)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};moved=false;surface.setPointerCapture(e.pointerId);});
  surface.addEventListener('pointermove',e=>{
    if(pointer&&pointer.id===e.pointerId&&!selected){const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;yaw-=dx*.004;pitch=clamp(pitch-dy*.003,-.6,.65);pointer.x=e.clientX;pointer.y=e.clientY;if(Math.hypot(e.clientX-pointer.startX,e.clientY-pointer.startY)>7)moved=true;}
    else if(!stereo&&!selected){surface.style.cursor=targetAt(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1)?'pointer':'grab';}
  });
  surface.addEventListener('pointerup',e=>{if(!pointer)return;if(!moved&&!stereo&&!selected)targetAt(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1)?.userData.action?.();pointer=null;});
  surface.addEventListener('pointercancel',()=>pointer=null);
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(stereo)exitStereo();else if(selected)closePanel();else close();}
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)&&e.target===surface){e.preventDefault();if(e.key==='ArrowLeft')yaw+=.12;if(e.key==='ArrowRight')yaw-=.12;if(e.key==='ArrowUp')pitch+=.08;if(e.key==='ArrowDown')pitch-=.08;pitch=clamp(pitch,-.6,.65);}
    if(e.key==='Tab'){
      const list=[...root.querySelectorAll('button:not(:disabled),input,canvas[tabindex]')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
      const first=list[0],last=list.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
    }
  });
  surface.addEventListener('webglcontextlost',event=>{event.preventDefault();cancelAnimationFrame(frame);say('The 3D view paused. Return to Page view, then reload to try again.',0);});

  function animate(now){
    if(!active||document.hidden){frame=0;lastTime=0;return;}
    const dt=Math.min(.05,(now-(lastTime||now))/1000);lastTime=now;const moving=!reduced();if(moving)elapsed+=dt;
    water.material.uniforms.time.value=elapsed;
    boat.position.x=7+Math.sin(elapsed*.025)*12;boat.position.y=Math.sin(elapsed*.7)*.035;
    if(stereo&&sensorReady){camera.quaternion.copy(centreOrientation(orientationQuaternion(latestOrientation),sensorOffset));}
    else camera.rotation.set(pitch,yaw,0,'YXZ');
    bubbles.forEach((b,i)=>{b.group.position.y=b.chapter.height+(moving?Math.sin(elapsed*.65+i)*.07:0);b.group.lookAt(camera.position);b.orbit.rotation.z=moving?elapsed*.13+i:i;});
    for(let i=bursts.length-1;i>=0;i--){const b=bursts[i];b.life+=dt;const a=b.mesh.geometry.attributes.position;for(let j=0;j<a.count;j++){a.array[j*3]+=b.vel[j*3]*dt;a.array[j*3+1]+=b.vel[j*3+1]*dt;a.array[j*3+2]+=b.vel[j*3+2]*dt;}a.needsUpdate=true;b.mesh.material.opacity=Math.max(0,1-b.life/1.1);if(b.life>1.1){scene.remove(b.mesh);b.mesh.geometry.dispose();b.mesh.material.dispose();bursts.splice(i,1);}}
    camera.updateMatrixWorld();scene.updateMatrixWorld();
    if(stereo){
      const target=targetAt(0,0);
      if(target!==gazeTarget){gazeTarget=target;gazeStart=now;gazeFired=false;}
      progress.visible=!!target&&!gazeFired;const fraction=clamp((now-gazeStart)/1450,0,1);progress.scale.setScalar(.6+.4*fraction);
      reticle.material.color.set(target?'#ffc49c':'#ffffff');
      if(target&&!gazeFired&&fraction===1){gazeFired=true;progress.visible=false;target.userData.action?.();}
    }
    if(stereo){
      stereoCamera.update(camera);hud.visible=true;
      renderer.setRenderTarget(leftRT);renderer.render(scene,stereoCamera.cameraL);
      renderer.setRenderTarget(rightRT);renderer.render(scene,stereoCamera.cameraR);
      renderer.setRenderTarget(null);const w=innerWidth,h=innerHeight;renderer.setScissorTest(true);
      renderer.setViewport(0,0,w/2,h);renderer.setScissor(0,0,w/2,h);lensMaterial.uniforms.map.value=leftRT.texture;renderer.render(lensScene,lensCamera);
      renderer.setViewport(w/2,0,w/2,h);renderer.setScissor(w/2,0,w/2,h);lensMaterial.uniforms.map.value=rightRT.texture;renderer.render(lensScene,lensCamera);renderer.setScissorTest(false);
    }else{renderer.setRenderTarget(null);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.render(scene,camera);if(renderer.light)renderer.renderLake(camera,bubbles,bursts,elapsed);}
    frame=requestAnimationFrame(animate);
  }
  document.addEventListener('visibilitychange',()=>{if(active&&!document.hidden&&!frame)frame=requestAnimationFrame(animate);});
  function open(){
    if(active)return;active=true;oldFocus=document.activeElement;root.hidden=false;document.body.classList.add('world-open');
    document.querySelector('[data-world-toggle]').setAttribute('aria-pressed','true');
    hiddenSiblings=[...document.body.children].filter(el=>el!==root&&el.tagName!=='SCRIPT').map(el=>[el,el.inert]);hiddenSiblings.forEach(([el])=>el.inert=true);
    oldMotion=document.documentElement.dataset.motion;document.documentElement.dataset.motion='off';
    // Background portfolio animations pause. The world follows the saved motion preference separately.
    root.dataset.worldMotion=oldMotion||'on';
    if(renderer.light)say('Lightweight lake · drag to look around. Headset mode requires WebGL.',6500);
    yaw=0;pitch=0;resize();requestAnimationFrame(()=>root.classList.add('is-open'));surface.focus();lastTime=0;frame=requestAnimationFrame(animate);
  }
  function close(){
    if(!active)return;exitStereo();closePanel();active=false;cancelAnimationFrame(frame);frame=0;root.hidden=true;root.classList.remove('is-open');document.body.classList.remove('world-open');
    hiddenSiblings.forEach(([el,inert])=>el.inert=inert);hiddenSiblings=[];
    if(oldMotion===undefined)delete document.documentElement.dataset.motion;else document.documentElement.dataset.motion=oldMotion;
    document.querySelector('[data-world-toggle]').setAttribute('aria-pressed','false');oldFocus?.focus();
  }
  resize();return {open,close};
}
