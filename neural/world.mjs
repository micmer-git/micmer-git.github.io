import * as T from './vendor/three.module.min.js';
import {worldShell} from './world-shell.mjs?v=3';
import {createPlaces} from './world-places.mjs?v=3';
import {createExhibitKit,createRayCaption} from './exhibit-kit.mjs';
import {buildCityExhibit} from './exhibit-city.mjs';
import {buildMachineExhibit} from './exhibit-machines.mjs';
import {buildArchive} from './exhibit-archive.mjs';
import {buildSystemsExhibit} from './exhibit-systems.mjs';
import {createShore} from './world-shore.mjs';
import {createPortals} from './world-portals.mjs?v=3';
import {createNudgeControl} from './world-nudge.mjs';
import {createXRViewer} from './world-xr.mjs?v=3';
import {createLightRenderer} from './world-lite.mjs?v=3';
import {deviceQuaternion, headingOffset, centreOrientation} from './world-math.mjs';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const clean = node => { if(!node)return '';const copy=node.cloneNode(true);copy.querySelectorAll('br').forEach(br=>br.replaceWith(' '));return copy.textContent.replace(/\s+/g,' ').trim(); };
const seed = n => { const x = Math.sin(n * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

// Read the actual portfolio, so this second view cannot become a second source of facts.
function chapters() {
  const specs = [
    ['lake', 'Meet Michele', 'CAREER OVERVIEW', '#ffcf9c', 0],
    ['field', 'Conferences', 'IN THE FIELD', '#a8dfe5', .48],
    ['simulation', 'Simulation', 'FOLLOW THE OIL', '#ffb998', -.48],
    ['papers', 'Paper trail', 'IDEAS, PUBLISHED', '#a9cefb', -.99],
    ['award', 'The helix', '3D PIONEERS', '#ffacb3', .99],
    ['agents', 'Engineering AI', 'TOOLS FOR AGENTS', '#a8e7d2', 1.56],
    ['automation', 'Design studies', 'ONE RUN, MANY DESIGNS', '#c4b8ff', -1.56]
  ];
  return specs.map(([id, title, caption, color, angle]) => {
    const section = document.getElementById(id);
    const heading = clean(section.querySelector('h2'));
    let pages;
    if (id === 'lake') {
      pages = [
        {title:'Michele Merelli', text:clean(section.querySelector('.hero-deck')), note:'Particleworks · Design exploration · Engineering AI'},
        {title:'Engineering AI', text:clean(document.querySelector('#agents li:nth-child(2)')), note:clean(document.querySelector('#agents li:nth-child(3)'))},
        {title:'What I’d bring to Lausanne', text:clean(document.querySelector('.closing .lead'))}
      ];
    } else if (id === 'papers') {
      pages = [...section.querySelectorAll('.paper')].map(p => ({
        title: clean(p.querySelector('h3')), text: clean(p.querySelector('p')),
        image: p.querySelector('img')?.src, note: clean(p.querySelector('small'))
      }));
      const p = section.querySelector('.polestar');
      if (p) pages.push({title:clean(p.querySelector('h3')),text:clean(p.querySelector('.polestar-copy>p:not(.eyebrow)')),image:p.querySelector('img')?.src,note:'Polestar · IEEE IEMDC 2023'});
    } else if (id === 'field') {
      pages = [...section.querySelectorAll('.event')].map(p => ({title:clean(p.querySelector('h3')),text:clean(p.querySelector('p')),note:clean(p.querySelector('small'))}));
      pages.unshift({title:'From the conference floor', text:clean(section.querySelector('.lead')), note:pages.map(page=>page.title+' · '+page.note).join('   /   ')});
    } else {
      const items = [...section.querySelectorAll('.story-points li')];
      pages = items.map((li, i) => ({title:heading, text:clean(li),
        image: id === 'simulation' ? new URL(i ? 'assets/polestar-stator.png' : 'assets/gearbox.png', import.meta.url).href
          : id === 'award' ? new URL(i === 2 ? 'assets/award-erfurt.jpg' : 'assets/helix-film.jpg', import.meta.url).href : null,
        note: id === 'simulation' ? 'Illustrated study · the full chapter includes the interactive model' : ''
      }));
    }
    return {id,title,caption,color,angle,pages:pages.length ? pages : [{title:heading,text:clean(section.querySelector('p:not(.eyebrow)'))}]};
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
    c.textAlign = 'center'; c.fillStyle = color; c.shadowColor='#081126';c.shadowBlur=6;
    c.font = '550 56px Geist, sans-serif'; c.fillText(text, 384, 66);
    c.fillStyle = '#e2e8ef'; c.font = '30px "Geist Mono", monospace'; c.fillText(sub, 384, 123);
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(width, width * 180/768), new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide}));
  return mesh;
}

export async function createWorld({onNavigate=()=>{}}={}) {
  await document.fonts.ready;
  const data = chapters();
  const root = document.createElement('section');
  root.className = 'lake-world'; root.hidden = true; root.setAttribute('role','dialog');
  root.setAttribute('aria-modal','true'); root.setAttribute('aria-label','Lausanne lake world');
  root.innerHTML = worldShell();
  const $ = sel => root.querySelector(sel);
  let renderer;
  try { renderer = new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'}); }
  catch { renderer = createLightRenderer(); }
  renderer.domElement.className = 'world-canvas'; renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute('aria-label','Illustrated Lausanne lake. Drag to look around or use the chapter buttons.');
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6)); renderer.outputColorSpace = T.SRGBColorSpace;
  root.prepend(renderer.domElement); document.body.append(root);
  const scene = new T.Scene();
  const rayCaption=createRayCaption(scene);
  const camera = new T.PerspectiveCamera(65,1,.05,480); camera.position.set(0,2.7,0); camera.rotation.order = 'YXZ';
  const stereoCamera = new T.StereoCamera(); stereoCamera.eyeSep = .064; stereoCamera.aspect = .5;
  const leftRT = new T.WebGLRenderTarget(1,1), rightRT = new T.WebGLRenderTarget(1,1);
  const lensScene = new T.Scene(), lensCamera = new T.OrthographicCamera(-1,1,1,-1,0,1);
  const lensMaterial = new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{map:{value:leftRT.texture},strength:{value:.18}},
    vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform sampler2D map; uniform float strength; varying vec2 vUv; void main(){vec2 p=(vUv-.5)*2.;float r2=dot(p,p);vec2 uv=.5+.5*p*(1.+strength*r2)/(1.+strength*.5);if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))gl_FragColor=vec4(0.,0.,0.,1.);else gl_FragColor=texture2D(map,uv);\n#include <colorspace_fragment>\n}' });
  lensScene.add(new T.Mesh(new T.PlaneGeometry(2,2),lensMaterial));
  const ray = new T.Raycaster(), cursor = new T.Vector2();
  let active = false, stereo = false, selected = null, pageIndex = 0, yaw = 0, pitch = 0;
  let pointer = null, moved = false, frame = 0, lastTime = 0, elapsed = 0, sensorTimer;
  let sensorReady = false, sensorWanted = false, latestOrientation = null, sensorOffset = 0;
  let gazeTarget = null, gazeStart = 0, gazeFired = false, oldFocus, hiddenSiblings = [], oldMotion;
  const home = camera.position.clone();
  let trip = null, travel = null, nudgeEnabled = false, xr, sessionAttempt = 0;
  let hover = null, fov = 75, statusTimeout;
  const inViewer = () => stereo || !!xr?.isPresenting();
  const places = createPlaces(scene,(id,stage,architecture)=>{
    const kit=createExhibitKit(message=>say(message,3200),refreshActions,()=>!reduced());
    let exhibit;
    if(id==='lake'||id==='field')exhibit=buildCityExhibit(id,stage,kit,architecture);
    else if(id==='simulation'||id==='award')exhibit=buildMachineExhibit(id,stage,kit,architecture);
    else if(id==='papers')exhibit=buildArchive(stage,kit);
    else exhibit=buildSystemsExhibit(id,stage,kit);
    return {...exhibit,actions:kit.actions};
  });
  const reduced = () => (active ? root.dataset.worldMotion : document.documentElement.dataset.motion) === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const say = (text, duration = 5500) => { clearTimeout(statusTimeout); $('.world-status').textContent = text; if(duration)statusTimeout=setTimeout(()=>$('.world-status').textContent='',duration); };
  const bursts = [];
  

  // The sky and water share a warm reflection off the western shore.
  const sky = new T.Mesh(new T.SphereGeometry(340,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 vPos;void main(){vPos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 vPos;
      void main(){
        vec3 dir=normalize(vPos);
        float west=pow(max(0.,dot(dir,normalize(vec3(.4,.1,-1.)))),5.);
        vec3 dusk=mix(vec3(.35,.34,.47),vec3(.88,.52,.45),west);
        vec3 col=mix(dusk,vec3(.17,.18,.31),smoothstep(-.06,.42,dir.y));
        col=mix(col,vec3(.025,.055,.12),smoothstep(.20,.75,dir.y));
        gl_FragColor=vec4(col,1.);
      }` })); scene.add(sky);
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
    fragmentShader:`uniform float time;varying vec3 wp;
      void main(){
        float d=length(wp.xz);
        float swell=sin(wp.x*.45+wp.z*.68+time*.42)+sin(wp.x*.17-wp.z*.51-time*.28);
        float band=wp.z*3.1+.63*swell+.29*sin(wp.x*2.0+time*.34);
        float aa=fwidth(band);
        float crest=smoothstep(.70,1.,sin(band*3.14))*(1.-smoothstep(.32,1.3,aa));
        float chop=.5+.5*sin(wp.x*4.8+wp.z*.58+swell+time*.25);
        float spray=.5+.5*sin(wp.x*8.4-wp.z*1.25+swell-time*.43);
        float streak=crest*(.055+.945*chop*chop)*(.29+.71*spray);
        float beam=exp(-abs(wp.x+wp.z*.385+swell*.29)/(1.+d*.064));
        vec3 col=mix(vec3(.041,.094,.155),vec3(.22,.27,.39),smoothstep(0.,130.,d));
        col+=vec3(.009,.014,.019)*swell+vec3(.12,.19,.25)*streak;
        col+=vec3(.83,.48,.30)*beam*(.044+1.6*streak);
        gl_FragColor=vec4(col,1.);
      }` }));water.rotation.x=-Math.PI/2;scene.add(water);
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
  const shore=renderer.light ? null : createShore(scene);

  const bubbles = createPortals(scene, data, places, textPlane, selectChapter);
  const interactables = bubbles.flatMap(b => [b.sphere,b.label]);
  for (const chapter of data) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = chapter.title;
    button.dataset.chapter = chapter.id;
    button.dataset.place = places.get(chapter.id).name;
    button.style.setProperty('--portal-color',chapter.color);
    button.setAttribute('aria-pressed','false');
    button.title = chapter.title + ' · ' + button.dataset.place;
    button.onclick = () => selectChapter(chapter.id);
    button.onfocus = button.onpointerenter = () => { hover = bubbles.find(b => b.chapter === chapter).sphere; };
    button.onblur = button.onpointerleave = () => { hover = null; };
    $('.world-dock').append(button);
  }
  // In-viewer HUD uses real 3D surfaces, duplicated by the stereo camera.
  const hud=new T.Group();camera.add(hud);scene.add(camera);hud.visible=false;
  const hudControls=new T.Group();hudControls.position.copy(camera.position);scene.add(hudControls);hudControls.visible=false;
  const reticle=new T.Mesh(new T.RingGeometry(.012,.017,28),new T.MeshBasicMaterial({color:'#fff0df',depthTest:false,transparent:true,opacity:.8}));reticle.position.z=-1.5;reticle.renderOrder=10;hud.add(reticle);
  const progress=new T.Mesh(new T.RingGeometry(.023,.028,40,1,0,Math.PI*2),new T.MeshBasicMaterial({color:'#ffc49c',depthTest:false}));progress.position.z=-1.5;progress.renderOrder=11;progress.visible=false;hud.add(progress);
  const hudActions=[];
  function viewerButton(title,width,height,action){
    const close=title==='×',w=close?128:256,h=close?128:96;
    const map=canvasTexture(w,h,c=>{
      c.fillStyle='#213449';c.beginPath();c.roundRect(2,2,w-4,h-4,close?32:34);c.fill();
      c.strokeStyle='#b9ccdc';c.lineWidth=3;c.stroke();
      if(close){
        c.beginPath();c.strokeStyle='#fff4e3';c.lineWidth=9;c.lineCap='round';
        c.moveTo(40,40);c.lineTo(88,88);c.moveTo(88,40);c.lineTo(40,88);c.stroke();
      }else{
        c.fillStyle='#fff4e3';c.textAlign='center';c.textBaseline='middle';
        c.font='550 50px Geist,sans-serif';c.fillText(title,w/2,h/2);
      }
    });
    const mesh=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,transparent:true}));
    mesh.userData.action=action;
    return mesh;
  }
  function hudButton(title,x,action){
    const mesh=viewerButton(title,.49,.18,action);mesh.position.set(x,-1.34,-1.55);
    hudControls.add(mesh);hudActions.push(mesh);
  }
  hudButton('Lake',-.58,closePanel);
  hudButton('Centre',0,recenter);
  hudButton('Exit',.58,()=>xr?.isPresenting() ? xr.end() : exitStereo());

  hudActions[0].visible=false;
  // The text reader is available on request, and opens automatically for the
  // canvas fallback. In headset mode the actual exhibit owns the whole view.
  function updatePanel(){
    if(!selected)return;
    const p=selected.pages[pageIndex];$('[data-mini-label]').textContent=selected.caption;
    $('[data-place-name]').textContent=selected.id==='field' ? 'EPFL lecture room · illustrated' : trip.place.name;
    $('.world-mini-body').scrollTop=0;
    $('.world-mini h3').textContent=p.title;$('.mini-copy').textContent=p.text;$('.mini-source').textContent=p.note||'';
    const img=$('.world-mini img');img.hidden=!p.image;
    if(p.image){img.src=p.image;img.alt=p.title;img.onerror=()=>{img.hidden=true;};}
    $('.world-mini output').textContent=(pageIndex+1)+' / '+selected.pages.length;
    $('[data-prev]').disabled=pageIndex===0;$('[data-next]').disabled=pageIndex===selected.pages.length-1;
  }
  function burst(position,color){
    if(reduced())return;
    const count=100,geo=new T.BufferGeometry(),pts=[],vel=[];
    for(let i=0;i<count;i++){pts.push(position.x,position.y,position.z);vel.push((seed(i+100)-.5)*3,(seed(i+200)-.3)*2.5,(seed(i+300)-.5)*3);}
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));const mesh=new T.Points(geo,new T.PointsMaterial({color,size:.065,transparent:true,depthWrite:false}));scene.add(mesh);bursts.push({mesh,vel,life:0});
  }
  function setSetup(open) {
    $('.world-calibration').hidden = !open;
    $('[data-calibrate]').setAttribute('aria-expanded',String(open));
    if(open) $('[data-calibration-close]').focus();
  }
  function positionViewerControls(position, heading) {
    hudControls.position.copy(position);
    hudControls.rotation.y=heading;hudActions[0].visible=!!trip;
  }
  const guide=$('.world-mini'),toolsBar=$('.exhibit-tools'),actionList=$('[data-exhibit-actions]');
  const actionButtons=new Map();
  function refreshActions(){
    if(!selected || !actionList || guide.hidden)return;
    const entries=places.actions().filter(entry=>visible(entry.object));
    const seen=new Set(),available=new Set();
    for(const entry of entries){
      const label=entry.label();
      if(seen.has(label))continue;
      seen.add(label);available.add(entry);
      let button=actionButtons.get(entry);
      if(!button){
        button=document.createElement('button');button.type='button';button.onclick=entry.invoke;
        actionButtons.set(entry,button);actionList.append(button);
      }
      button.textContent=label;
    }
    for(const [entry,button] of actionButtons){
      if(!available.has(entry)){button.remove();actionButtons.delete(entry);}
    }
    actionList.hidden=!available.size;
  }
  function setGuide(open,focus=false){
    guide.hidden=!open;$('[data-exhibit-guide]').setAttribute('aria-expanded',String(open));
    if(open){updatePanel();refreshActions();if(focus)$('[data-guide-close]').focus({preventScroll:true});}
    else if(focus)$('[data-exhibit-guide]').focus({preventScroll:true});
  }
  function showExhibit(){
    root.classList.add('world-has-panel');
    root.dataset.exhibit=selected.id;
    places.arrive();
    toolsBar.hidden=inViewer();
    setGuide(renderer.light&&!inViewer());
    if(!inViewer())surface.focus({preventScroll:true});
  }
  function resetLake(focus=false) {
    const previous=trip;
    travel=null;trip=null;selected=null;toolsBar.hidden=true;delete root.dataset.exhibit;
    camera.position.copy(home);
    yaw=previous?.homeYaw ?? 0;pitch=previous?.homePitch ?? 0;
    camera.rotation.set(pitch,yaw,0,'YXZ');
    if(stereo && previous)sensorOffset=previous.sensorOffset;
    if(xr?.isPresenting())xr.teleport(home,yaw);
    positionViewerControls(home,yaw);
    places.hide();rayCaption(null,camera);bubbles.forEach(b=>b.group.visible=true);
    resize();
    root.classList.remove('world-away','world-travelling','world-has-panel','world-on-target');
    $('.world-mini').hidden=true;$('.world-heading').removeAttribute('aria-hidden');
    $('[data-travel-label]').textContent='';
    root.querySelectorAll('[data-chapter]').forEach(b=>b.setAttribute('aria-pressed','false'));
    gazeTarget=null;hover=null;nudge.reset();
    if(focus && previous && !inViewer())root.querySelector('[data-chapter="'+previous.chapter.id+'"]')?.focus({preventScroll:true});
  }
  function beginTravel(to) {
    const from=trip.progress;
    root.classList.add('world-away','world-travelling');
    root.classList.remove('world-has-panel','world-on-target');
    setGuide(false);toolsBar.hidden=true;$('[data-exhibit-aim]').textContent='';places.depart();hover=null;pointer=null;
    $('[data-travel-label]').textContent=to ? 'Flying to '+trip.place.name : 'Returning to Lac Léman';
    nudge.reset();
    travel={from,to,start:performance.now(),duration:Math.abs(to-from)*(to ? 1350 : 1050)};
    // A headset keeps its tracked pose. Reduced-motion and canvas visitors also travel by cut.
    if(inViewer() || reduced() || renderer.light) advanceTravel(1);
    else if(!inViewer()) $('[data-lake-back]').focus({preventScroll:true});
  }
  function advanceTravel(fraction) {
    if(!travel)return;
    const {from,to}=travel;
    trip.progress=from+(to-from)*fraction;
    const t=trip.progress*trip.progress*(3-2*trip.progress);
    trip.curve.getPoint(t,camera.position);
    yaw=trip.homeYaw+trip.turn*t;pitch=trip.homePitch*(1-t);
    if(fraction<1)return;
    travel=null;
    if(!to){resetLake(true);return;}
    root.classList.remove('world-travelling');$('[data-travel-label]').textContent='';
    const place=trip.place;yaw=place.yaw;pitch=0;
    if(stereo&&sensorReady) sensorOffset=headingOffset(orientationQuaternion(latestOrientation))+yaw;
    if(xr?.isPresenting())xr.teleport(place.position,yaw);
    positionViewerControls(place.position,yaw);
    showExhibit();
  }
  function selectChapter(id) {
    if(!active||trip)return;
    const chapter=data.find(d=>d.id===id);
    if(!chapter)return;
    setSetup(false);say('');$('[data-exhibit-aim]').textContent='';
    const place=places.get(id);
    const heading=inViewer() ? new T.Euler().setFromQuaternion(camera.quaternion,'YXZ').y : yaw;
    trip={chapter,place,homeYaw:heading,homePitch:pitch,sensorOffset,progress:0,
      turn:Math.atan2(Math.sin(place.yaw-heading),Math.cos(place.yaw-heading)),
      curve:new T.QuadraticBezierCurve3(home,place.via,place.position)};
    selected=chapter;pageIndex=0;
    resize();
    const bubble=bubbles.find(b=>b.chapter===chapter);
    if(!inViewer())burst(bubble.group.position,chapter.color);
    bubbles.forEach(b=>b.group.visible=false);
    if(!renderer.light)places.show(id);
    $('.world-heading').setAttribute('aria-hidden','true');
    root.querySelector('[data-chapter="'+id+'"]').setAttribute('aria-pressed','true');
    onNavigate(id);
    beginTravel(1);
  }
  function closePanel() {
    if(!trip || travel?.to===0)return;
    onNavigate('hub');
    beginTravel(0);
  }
  function go(id) {
    if(!data.some(chapter=>chapter.id===id))return;
    if(trip?.chapter.id===id){
      if(travel?.to===0){onNavigate(id);beginTravel(1);}
      return;
    }
    if(trip)resetLake();
    selectChapter(id);
  }
  function changePage(delta){
    if(!selected||travel)return;
    pageIndex=clamp(pageIndex+delta,0,selected.pages.length-1);
    updatePanel();nudge.reset();
  }
  $('[data-lake-back]').onclick=closePanel;
  $('[data-exhibit-guide]').onclick=()=>setGuide(guide.hidden,true);
  $('[data-guide-close]').onclick=()=>setGuide(false,true);
  $('[data-prev]').onclick=()=>changePage(-1);$('[data-next]').onclick=()=>changePage(1);
  $('[data-exhibit-read]').onclick=$('[data-read-chapter]').onclick=()=>{
    if(!selected)return;
    const section=document.getElementById(selected.id);
    close();section.scrollIntoView({behavior:'instant'});
    const heading=section.querySelector('h1,h2');heading.tabIndex=-1;heading.focus({preventScroll:true});
  };
  $('[data-leave]').onclick=close;
  $('[data-calibrate]').onclick=()=>setSetup($('.world-calibration').hidden);
  $('[data-calibration-close]').onclick=()=>{setSetup(false);$('[data-calibrate]').focus();};
  $('[data-fov]').oninput=e=>{fov=+e.target.value;$('[data-fov-out]').textContent=fov+'°';resize();};
  $('[data-ipd]').oninput=e=>{stereoCamera.eyeSep=+e.target.value/1000;$('[data-ipd-out]').textContent=e.target.value+' mm';};
  $('[data-lens]').oninput=e=>{lensMaterial.uniforms.strength.value=+e.target.value/100;$('[data-lens-out]').textContent=e.target.value+'%';};

  function orientationQuaternion(event){ return deviceQuaternion(event,screen.orientation?.angle??window.orientation??0); }
  function recenter(){
    const heading=trip?.place.yaw ?? 0;
    if(stereo&&sensorReady&&latestOrientation)sensorOffset=headingOffset(orientationQuaternion(latestOrientation))+heading;
    if(xr?.isPresenting())xr.teleport(trip?.place.position ?? home,heading);
    yaw=heading;pitch=0;gazeTarget=null;gazeFired=true;nudge.reset();
  }
  function onOrientation(event){
    if(!sensorWanted||!Number.isFinite(event.alpha)||!Number.isFinite(event.beta))return;
    latestOrientation=event;
    if(!sensorReady){sensorReady=true;clearTimeout(sensorTimer);recenter();}
  }
  async function enterStereo(){
    if(inViewer())return;
    if(renderer.light){say('Phone viewer needs WebGL. You can explore every chapter here.',8000);return;}
    const attempt=++sessionAttempt;
    const permissionRequest=typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'
      ?DeviceOrientationEvent.requestPermission().catch(()=> 'denied'):Promise.resolve('granted');
    const fullscreenRequest=root.requestFullscreen?.().catch(()=>{});
    const permission=await permissionRequest==='granted';await fullscreenRequest;
    if(!active||attempt!==sessionAttempt||xr?.isPresenting())return;
    if(!permission){if(document.fullscreenElement===root)document.exitFullscreen?.().catch(()=>{});say('Head tracking permission was declined. Drag to look around.',9000);return;}
    setSetup(false);stereo=true;root.classList.add('world-stereo');
    sensorWanted=true;sensorReady=false;latestOrientation=null;
    addEventListener('deviceorientation',onOrientation);
    hud.visible=true;hudControls.visible=true;
    if(travel)advanceTravel(1);
    if(trip)showExhibit();
    recenter();resize();surface.focus();
    sensorTimer=setTimeout(()=>{if(stereo&&!sensorReady){exitStereo();say('No head tracking readings. Drag to look around, or open Phone viewer on a phone.',9000);}},3500);
    try{await screen.orientation?.lock?.('landscape');}catch{}
  }
  function exitStereo(){
    if(!stereo)return;
    sessionAttempt++;stereo=false;sensorWanted=false;clearTimeout(sensorTimer);removeEventListener('deviceorientation',onOrientation);
    root.classList.remove('world-stereo');hud.visible=false;hudControls.visible=false;
    resetLake();if(active)onNavigate('hub');resize();
    if(document.fullscreenElement===root)document.exitFullscreen?.().catch(()=>{});
    try{screen.orientation?.unlock?.();}catch{}
    say('Back at the lake.');$('[data-headset]').focus();
  }
  $('[data-headset]').onclick=enterStereo;
  document.addEventListener('fullscreenchange',()=>{if(stereo&&!document.fullscreenElement)exitStereo();});
  function resize(){
    if(xr?.isPresenting())return;
    const w=innerWidth,h=innerHeight;renderer.setSize(w,h);
    camera.aspect=w/h;camera.fov=stereo?fov:(w<650?72:62);
    if(!stereo && !renderer.light && camera.aspect<.78 && selected?.id==='lake'){
      const vertical=2*Math.atan(Math.tan(T.MathUtils.degToRad(26))/camera.aspect);
      camera.fov=Math.min(105,Math.max(camera.fov,T.MathUtils.radToDeg(vertical)));
    }
    camera.updateProjectionMatrix();
    if(!stereo)return;
    const ratio=renderer.getPixelRatio();leftRT.setSize(Math.floor(w*ratio/2),Math.floor(h*ratio));rightRT.setSize(Math.floor(w*ratio/2),Math.floor(h*ratio));
  }
  addEventListener('resize',resize);
  const visible = object => {let p=object;while(p){if(!p.visible)return false;p=p.parent;}return true;};
  function targets(){
    if(travel)return [];
    const objects=trip ? places.actions().flatMap(entry=>entry.meshes) : [...interactables];
    if(inViewer())objects.push(...hudActions);
    return objects.filter(visible);
  }
  function hitAt(x,y){
    cursor.set(x,y);ray.setFromCamera(cursor,camera);
    return ray.intersectObjects(targets(),false)[0];
  }
  const targetAt=(x,y)=>hitAt(x,y)?.object;
  function aimAction(){
    if(travel || !$('.world-calibration').hidden)return;
    if(!inViewer() && !guide.hidden){
      const control=document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('button');
      if(control?.matches('[data-prev],[data-next],[data-guide-close],[data-lake-back],[data-exhibit-actions] button')&&!control.disabled)control.click();
    }else{
      const target=targetAt(0,0);
      if(target){gazeTarget=target;gazeFired=true;target.userData.action();}
    }
  }
  const nudge=createNudgeControl({
    button:$('[data-nudge]'),note:$('[data-nudge-note]'),
    canAct:()=>active && !travel && !xr?.isPresenting() && $('.world-calibration').hidden,
    onChange:enabled=>{nudgeEnabled=enabled;root.classList.toggle('world-nudge',enabled);},
    onConfirm:aimAction,onBack:closePanel
  });
  const surface=renderer.domElement;
  surface.addEventListener('pointerdown',e=>{
    if(travel || pointer || e.button!==0)return;
    const grab=!inViewer()&&trip ? targetAt(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1)?.userData.turnExhibit : null;
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,grab};
    moved=false;surface.setPointerCapture(e.pointerId);
  });
  surface.addEventListener('pointermove',e=>{
    if(pointer?.id===e.pointerId){
      if(Math.hypot(e.clientX-pointer.startX,e.clientY-pointer.startY)>6)moved=true;
      if(pointer.grab&&!travel&&moved){
        pointer.grab((e.clientX-pointer.x)*.012);
      }else if(!inViewer()&&!travel&&moved){
        yaw-=(e.clientX-pointer.x)*.004;
        pitch=clamp(pitch-(e.clientY-pointer.y)*.003,-.8,.85);
      }
      pointer.x=e.clientX;pointer.y=e.clientY;
    }
    else if(!inViewer()&&!travel){
      hover=targetAt(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);
      surface.style.cursor=hover?'pointer':'grab';
      const action=hover?.userData.exhibitAction;
      $('[data-exhibit-aim]').textContent=action ? action.label()+(hover.userData.turnExhibit?' · drag to turn':'') : '';
    }
  });
  surface.addEventListener('pointerup',e=>{
    if(pointer?.id!==e.pointerId)return;
    pointer=null;
    if(!moved&&!travel){
      if(stereo)aimAction();
      else targetAt(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1)?.userData.action?.();
    }
  });
  surface.addEventListener('pointercancel',()=>{pointer=null;});
  surface.addEventListener('pointerleave',()=>{hover=null;$('[data-exhibit-aim]').textContent='';});
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      e.preventDefault();e.stopPropagation();
      if(!$('.world-calibration').hidden)$('[data-calibration-close]').click();
      else if(!guide.hidden&&!renderer.light)setGuide(false,true);
      else if(trip)closePanel();else if(stereo)exitStereo();else close();
    }
    if(e.target===surface&&!travel){
      if(e.key==='Enter'||e.key===' '){e.preventDefault();aimAction();}
      if(!inViewer()&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
        e.preventDefault();if(e.key==='ArrowLeft')yaw+=.12;if(e.key==='ArrowRight')yaw-=.12;
        if(e.key==='ArrowUp')pitch+=.08;if(e.key==='ArrowDown')pitch-=.08;
        pitch=clamp(pitch,-.8,.85);
      }
    }
    if(e.key==='Tab'){
      const list=[...root.querySelectorAll('button:not(:disabled),input,[tabindex="0"]')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
      const first=list[0],last=list.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
    }
  });
  let contextLost=false;
  surface.addEventListener('webglcontextlost',event=>{
    event.preventDefault();contextLost=true;cancelAnimationFrame(frame);frame=0;
    say('Graphics paused. You can return to Page view while the lake reconnects.',0);
  });
  surface.addEventListener('webglcontextrestored',()=>{
    contextLost=false;
    if(active){say('');resize();if(!frame&&!xr.isPresenting())frame=requestAnimationFrame(animate);}
  });

  function updateScene(now,nativeXR){
    if(travel)advanceTravel(travel.duration===0?1:clamp((now-travel.start)/travel.duration,0,1));
    const dt=Math.min(.05,(now-(lastTime||now))/1000);lastTime=now;const moving=!reduced();if(moving)elapsed+=dt;
    water.material.uniforms.time.value=elapsed;
    shore?.update(elapsed);
    if(stereo&&sensorReady){camera.quaternion.copy(centreOrientation(orientationQuaternion(latestOrientation),sensorOffset));}
    else if(!nativeXR)camera.rotation.set(pitch,yaw,0,'YXZ');
    places.update(elapsed,dt);
    for(const [i,b] of bubbles.entries()){
      if(!b.group.visible)continue;
      b.group.position.y=b.height+(moving?Math.sin(elapsed*.65+i)*.047:0);
      b.group.lookAt(camera.position);
      b.orbit.rotation.z=-.22+Math.sin(elapsed*.18+i)*.18;
      const focus=hover===b.sphere||hover===b.label||gazeTarget===b.sphere||gazeTarget===b.label;
      b.sphere.material.uniforms.focus.value=focus?1:0;
      b.group.scale.setScalar(focus?1.055:1);
    }
    for(let i=bursts.length-1;i>=0;i--){const b=bursts[i];b.life+=dt;const a=b.mesh.geometry.attributes.position;for(let j=0;j<a.count;j++){a.array[j*3]+=b.vel[j*3]*dt;a.array[j*3+1]+=b.vel[j*3+1]*dt;a.array[j*3+2]+=b.vel[j*3+2]*dt;}a.needsUpdate=true;b.mesh.material.opacity=Math.max(0,1-b.life/1.1);if(b.life>1.1){scene.remove(b.mesh);b.mesh.geometry.dispose();b.mesh.material.dispose();bursts.splice(i,1);}}
    camera.updateMatrixWorld();scene.updateMatrixWorld();
    if(stereo){
      const hit=sensorReady ? hitAt(0,0) : null;
      rayCaption(hit,camera);
      const target=hit?.object;
      if(target!==gazeTarget){gazeTarget=target;gazeStart=now;gazeFired=false;}
      const dwell=!!target && !nudgeEnabled && target.userData.allowDwell!==false;
      progress.visible=dwell&&!gazeFired;const fraction=clamp((now-gazeStart)/1450,0,1);
      progress.geometry.setDrawRange(0,6*Math.floor(40*fraction));
      reticle.material.color.set(target?'#ffc49c':'#ffffff');
      if(dwell&&!gazeFired&&fraction===1){gazeFired=true;progress.visible=false;target.userData.action?.();}
    }
    else if(nudgeEnabled&&!nativeXR){
      gazeTarget=targetAt(0,0);
      root.classList.toggle('world-on-target',!!gazeTarget);
    }
  }
  function animate(now){
    if(!active||contextLost||document.hidden||xr?.isPresenting()){frame=0;lastTime=0;return;}
    updateScene(now,false);
    if(stereo){
      stereoCamera.update(camera);hud.visible=true;
      renderer.setRenderTarget(leftRT);renderer.render(scene,stereoCamera.cameraL);
      renderer.setRenderTarget(rightRT);renderer.render(scene,stereoCamera.cameraR);
      renderer.setRenderTarget(null);const w=innerWidth,h=innerHeight;renderer.setScissorTest(true);
      renderer.setViewport(0,0,w/2,h);renderer.setScissor(0,0,w/2,h);lensMaterial.uniforms.map.value=leftRT.texture;renderer.render(lensScene,lensCamera);
      renderer.setViewport(w/2,0,w/2,h);renderer.setScissor(w/2,0,w/2,h);lensMaterial.uniforms.map.value=rightRT.texture;renderer.render(lensScene,lensCamera);renderer.setScissorTest(false);
    }else{renderer.setRenderTarget(null);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.render(scene,camera);if(renderer.light)renderer.renderLake(camera,bubbles,bursts,trip?.chapter);}
    frame=requestAnimationFrame(animate);
  }
  xr=createXRViewer({
    renderer,scene,camera,button:$('[data-xr]'),targets,onPoint:hit=>rayCaption(hit,camera),
    onStart:()=>{
      cancelAnimationFrame(frame);frame=0;lastTime=0;
      setSetup(false);hud.visible=false;hudControls.visible=true;root.classList.add('world-stereo');
      if(travel)advanceTravel(1);
      if(trip){xr.teleport(trip.place.position,trip.place.yaw);showExhibit();}
      else xr.teleport(home,yaw);
    },
    onEnd:()=>{
      hud.visible=false;hudControls.visible=false;root.classList.remove('world-stereo');
      if(!active)return;
      resetLake();onNavigate('hub');resize();lastTime=0;
      if(!frame&&!document.hidden)frame=requestAnimationFrame(animate);
      $('[data-xr]').focus();
    },
    onFrame:now=>updateScene(now,true),onError:say
  });
  document.addEventListener('visibilitychange',()=>{
    if(active&&!document.hidden&&!frame&&!xr.isPresenting())frame=requestAnimationFrame(animate);
  });
  function open(){
    if(active)return;active=true;oldFocus=document.querySelector('[data-world-toggle]');root.hidden=false;document.body.classList.add('world-open');
    document.querySelector('[data-world-toggle]').setAttribute('aria-pressed','true');
    hiddenSiblings=[...document.body.children].filter(el=>el!==root&&el.tagName!=='SCRIPT').map(el=>[el,el.inert]);hiddenSiblings.forEach(([el])=>el.inert=true);
    oldMotion=document.documentElement.dataset.motion;document.documentElement.dataset.motion='off';
    // Background portfolio animations pause. The world follows the saved motion preference separately.
    root.dataset.worldMotion=oldMotion||'on';
    if(renderer.light)say('Lightweight lake · drag to look around. Headset mode requires WebGL.',6500);
    yaw=0;pitch=0;resize();requestAnimationFrame(()=>root.classList.add('is-open'));surface.focus();lastTime=0;frame=requestAnimationFrame(animate);
    onNavigate('hub');
  }
  function close(){
    if(!active)return;
    ++sessionAttempt;active=false;xr.end();exitStereo();setSetup(false);nudge.stop();resetLake();pointer=null;say('');
    $('[data-nudge-note]').textContent='A side nudge selects the target. A back nudge returns you to the lake.';
    if(document.fullscreenElement===root)document.exitFullscreen?.().catch(()=>{});
    cancelAnimationFrame(frame);frame=0;root.hidden=true;root.classList.remove('is-open');document.body.classList.remove('world-open');
    hiddenSiblings.forEach(([el,inert])=>el.inert=inert);hiddenSiblings=[];
    if(oldMotion===undefined)delete document.documentElement.dataset.motion;else document.documentElement.dataset.motion=oldMotion;
    document.querySelector('[data-world-toggle]').setAttribute('aria-pressed','false');oldFocus?.focus();
    onNavigate('page');
  }
  resize();return {open,close,go,back:closePanel};
}
