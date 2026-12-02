import * as T from './vendor/three.module.min.js';

const folios = [
  { title: 'E-drive cooling', lines: ['E-drive', 'cooling'], label: 'Read E-drive cooling', color: '#365761', ink: '#f5cb91', file: 'emotors-e-drive-spray-cooling.pdf', pages: 5, publisher: 'Futurities', issue: 'Spring 2022' },
  { title: 'Anti-aquaplaning', lines: ['Anti-', 'aquaplaning'], label: 'Read Anti-aquaplaning', color: '#384963', ink: '#d1e8e5', file: 'easyrain-anti-aquaplaning.pdf', pages: 4, publisher: 'Futurities', issue: 'Autumn 2022' },
  { title: 'Pelton runner', lines: ['Pelton', 'runner'], label: 'Read Pelton runner', color: '#733f39', ink: '#efcca1', file: 'pelton-runner.pdf', pages: 4, publisher: 'EnginSoft Newsletter', issue: '2020' }
];
const assets = new URL('./assets/', import.meta.url);

function coverTexture(folio, index) {
  const tile = document.createElement('canvas');
  tile.width = 400; tile.height = 558;
  const c = tile.getContext('2d');
  c.fillStyle = folio.color; c.fillRect(0, 0, tile.width, tile.height);
  c.fillStyle = '#0c18214d'; c.fillRect(0, 0, 23, tile.height);
  c.strokeStyle = folio.ink; c.strokeRect(32, 18, 351, 522);
  c.fillStyle = folio.ink;
  c.font = '17px "Geist Mono", monospace';
  c.fillText(folio.publisher.toUpperCase(), 52, 59);
  c.save();
  c.translate(209, 195);
  c.lineWidth = 2;
  for (let i = 0; i < (index === 0 ? 13 : index === 1 ? 8 : 10); i++) {
    c.beginPath();
    if (index === 0) {
      c.rotate(Math.PI * 2 / 13);
      c.moveTo(20, -8); c.lineTo(59, -8); c.lineTo(68, 0); c.lineTo(54, 8); c.lineTo(20, 8);
    } else if (index === 1) {
      const o = i * 6;
      c.moveTo(-92, 48-o); c.bezierCurveTo(-40, 48-o, -34, -60+o, 17, -63+o);
      c.bezierCurveTo(47, -64+o, 46, 1+o, 93, -20+o);
    } else {
      c.rotate(Math.PI / 5);
      c.moveTo(16, 0); c.bezierCurveTo(25, -37, 83, -23, 71, -3);
      c.bezierCurveTo(62, 16, 32, 18, 16, 0);
    }
    c.stroke();
  }
  c.restore();
  c.font = '54px Georgia, serif';
  folio.lines.forEach((line, i) => c.fillText(line, 47, 343 + i*53));
  c.fillRect(51, 451, 42, 2);
  c.font = '20px "Geist Mono", monospace';
  c.fillText(folio.issue.toUpperCase(), 51, 500);
  const texture = new T.CanvasTexture(tile);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

const cube = new T.BoxGeometry(1,1,1);
const cream = '#e6d5aa';
function box(parent, x, y, z, width, height, depth, material) {
  const mesh = new T.Mesh(cube, material);
  mesh.position.set(x,y,z);
  mesh.scale.set(width,height,depth);
  parent.add(mesh);
  return mesh;
}
function matte(color) { return new T.MeshStandardMaterial({color, roughness: .88, metalness: .04}); }

// Each shelf and its brass lettering are real volumes; the book stacks batch
// into a single draw call for both eyes of a phone viewer.
function readingHall(group) {
  const pieces = [];
  const dummy = new T.Object3D();
  function timber(x,y,z,w,h,d,color,angle=0) {
    dummy.position.set(x,y,z); dummy.rotation.set(0,0,angle); dummy.scale.set(w,h,d);
    dummy.updateMatrix();
    pieces.push([dummy.matrix.clone(),new T.Color(color)]);
  }
  const walnut = '#624335', darkWood = '#392e2a', oak = '#987454', brass = '#c9ab72';
  const binding = ['#715247','#8a624c','#4f5c53','#43565c','#955f4b','#766752','#555667'];
  timber(0,-1.72,-2,10.6,.14,11.8,'#675341');
  for (let i=0;i<34;i++) {
    const x=-5+i*.306;
    timber(x,-1.644,-2,.29,.012,11.7,['#78624b','#8b7055','#806951'][i%3]);
  }
  timber(0,-1.63,-3,3.8,.018,8.4,'#59665b');
  for (const x of [-1.83,1.83]) timber(x,-1.614,-3,.034,.014,8.3,'#c7af84');
  timber(0,1.21,-7.65,10.7,5.75,.22,'#64776b');
  for (const x of [-5.14,5.14]) timber(x,1.05,-2,.22,5.5,11.8,'#758071');
  for (let bay=0;bay<5;bay++) {
    const x=(bay-2)*1.99;
    timber(x,.52,-7.34,1.9,4.0,.29,darkWood);
    for(const side of [-.97,.97]) timber(x+side,.53,-7.03,.095,4.2,.46,oak);
    for(let shelf=0;shelf<6;shelf++) {
      const y=-1.38+shelf*.7;
      timber(x,y,-7.03,1.94,.085,.54,walnut);
      timber(x,y+.008,-6.755,1.92,.025,.02,brass);
      if (shelf===5) continue;
      for(let j=0;j<12;j++) {
        const h=.38+.14*(.5+.5*Math.sin(bay*32+shelf*17+j*1.7));
        const bx=x-.81+j*.144;
        timber(bx,y+.05+h/2,-6.99,.127,h,.35,binding[(bay+shelf*3+j)%binding.length]);
        timber(bx,y+.12,-6.808,.113,.015,.013,brass);
      }
    }
  }
  // Slim radial ribs trace a barrel vault above the reader. Narrow glazing
  // strips between them catch the blue sky over the timber-lined hall.
  const radius=5.1, spring=1.77, rise=2.31;
  for (let seg=0;seg<24;seg++) {
    const a=seg*Math.PI/24,b=(seg+1)*Math.PI/24;
    const ax=Math.cos(a)*radius, ay=spring+Math.sin(a)*rise;
    const bx=Math.cos(b)*radius, by=spring+Math.sin(b)*rise;
    const span=Math.hypot(ax-bx,ay-by)+.03, angle=Math.atan2(by-ay,bx-ax);
    timber((ax+bx)/2,(ay+by)/2+.13,-2,span,.13,11.9,seg>7&&seg<16?'#889d9c':'#977c59',angle);
    for(const z of [-7.3,-4.55,-1.8,.95,3.55])
      timber((ax+bx)/2,(ay+by)/2,z,span,.15,.13,walnut,angle);
  }
  // Leaded fanlight above the stacks. Separate glass wedges glow even when
  // the late lake light reaches the reader from behind.
  const glassVertices=[],glassColors=[];
  const stained=['#628583','#809797','#a6adb0','#bfa795','#c6ab86','#b29c88'];
  for(let i=0;i<14;i++){
    const a=i*Math.PI/14,b=(i+1)*Math.PI/14;
    const x=Math.cos(a)*3.94,y=Math.sin(a)*1.48;
    const bx=Math.cos(b)*3.94,by=Math.sin(b)*1.48;
    glassVertices.push(0,2.38,-7.18,x,2.38+y,-7.18,bx,2.38+by,-7.18);
    const tint=new T.Color(stained[Math.min(i,13-i)%stained.length]);
    for(let n=0;n<3;n++)glassColors.push(tint.r,tint.g,tint.b);
    timber(x/2,2.38+y/2,-7.14,Math.hypot(x,y),.027,.023,walnut,Math.atan2(y,x));
  }
  const fan=new T.BufferGeometry();
  fan.setAttribute('position',new T.Float32BufferAttribute(glassVertices,3));
  fan.setAttribute('color',new T.Float32BufferAttribute(glassColors,3));
  group.add(new T.Mesh(fan,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
  for(const x of [-4.84,4.84]) {
    for(const z of [-7.3,-4.55,-1.8,.95,3.55]) {
      timber(x,.08,z,.21,3.45,.23,walnut);
      timber(x,-1.03,z,.27,.54,.32,oak);
    }
    for (let z=-5.85;z<=1.4;z+=2.75) {
      timber(x*.997,.85,z,.055,1.62,2.38,'#9bbaa8');
      timber(x*.985,.85,z,.06,.055,2.4,walnut);
      for (const dz of [-.75,0,.75]) timber(x*.985,.85,z+dz,.06,1.63,.045,walnut);
    }
  }
  // Open entrance, catalogue counter, inclined document rests and reading lamps.
  timber(0,-1.24,-3.39,3.58,.82,1.37,walnut);
  timber(0,-.81,-3.39,3.86,.13,1.53,'#a47a53');
  timber(0,-.731,-3.37,3.74,.026,1.44,'#495f56');
  timber(0,-.906,-2.61,3.82,.034,.034,brass);
  timber(0,-.99,-2.49,1.63,.045,.30,oak);
  for(const x of [-1.34,1.34]){
    for(const y of [-1.14,-1.47]) {
      timber(x,y,-2.686,.61,.26,.055,oak);
      timber(x,y+.045,-2.646,.18,.035,.064,brass);
    }
  }
  const shadeGeo=new T.CylinderGeometry(1,1,1,20,1,false,0,Math.PI);
  const green=matte('#4c8874'), luminous=new T.MeshBasicMaterial({color:'#fff1bc'});
  for (const x of [-1.55,1.55]) {
    timber(x,-.70,-3.39,.31,.06,.26,darkWood);
    timber(x,-.48,-3.39,.038,.44,.038,brass);
    timber(x,-.245,-3.43,.052,.04,.30,brass);
    const shade=new T.Mesh(shadeGeo,green);
    shade.rotation.z=Math.PI/2;shade.position.set(x,-.24,-3.40);shade.scale.set(.125,.63,.125);group.add(shade);
    const warm=new T.Mesh(new T.PlaneGeometry(.59,.22),luminous);
    warm.rotation.x=Math.PI/2;warm.position.set(x,-.245,-3.40);group.add(warm);
  }
  const architecture=new T.InstancedMesh(cube,matte('#ffffff'),pieces.length);
  for(let i=0;i<pieces.length;i++){
    architecture.setMatrixAt(i,pieces[i][0]); architecture.setColorAt(i,pieces[i][1]);
  }
  group.add(architecture);
  const fill=new T.DirectionalLight('#ffe8c8',1.35);
  fill.position.set(1.8,3,1);fill.target.position.set(0,0,-5);
  group.add(fill,fill.target);
}

function curvedLeaf(width, height) {
  const geo=new T.PlaneGeometry(width,height,22,12);
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++) {
    const u=pos.getX(i)/width+.5, v=pos.getY(i)/height+.5;
    const edge=.018*Math.pow(Math.abs(u-.5)*2,3);
    const tip=.044*Math.pow(u*v,8);
    pos.setZ(i,edge+tip);
  }
  pos.needsUpdate=true; geo.computeVertexNormals();
  return geo;
}

export function buildArchive(group, kit) {
  readingHall(group);
  const overhead=new T.Group();
  group.add(overhead);
  box(overhead,0,3.54,-6.84,3.98,.49,.11,matte('#385249'));
  const rim=matte('#c9ab72');
  for(const y of [3.33,3.75])box(overhead,0,y,-6.775,3.88,.018,.018,rim);
  kit.text(overhead,'The paper archive',0,3.54,-6.75,{size:.27,maxWidth:3.58,color:'#fff3df'});
  const covers=folios.map(coverTexture);
  const leather=matte('#624335'), gold=matte('#c8a572');
  const paper=matte('#e4d7b8');
  const reader=new T.Group();
  group.add(reader);
  const width=1.22, height=width*Math.SQRT2;
  const leafMaterial=new T.MeshBasicMaterial({map:covers[0],side:T.DoubleSide});
  const leaf=new T.Mesh(curvedLeaf(width,height),leafMaterial);
  reader.add(leaf);
  box(reader,0,-.012,-.037,width+.048,height+.056,.042,leather);
  for(let i=0;i<4;i++) box(reader,.002*i,-.003*i,-.007*i-.011,width+.006*i,height+.006*i,.009,paper);
  for(const x of [-.42,.42]) box(reader,x,height/2-.022,.049,.105,.034,.015,gold);

  let index=0, page=1, total=folios[0].pages;
  let active=false, zoomed=false, detail=0, ready=false, failure=false;
  let loadTask=null, renderTask=null, documentProxy=null, map=null;
  let bookRevision=0, pageRevision=0, landedAt=null;
  const names = kit.text(group,'',0,-1.27,-2.53,{size:.047,maxWidth:2.33,color:cream});
  const ribbons = [];
  const rack=new T.Group();
  group.add(rack);
  folios.forEach((folio,i)=>{
    const book=new T.Group(); book.position.set((i-1)*.52,-.731,-2.47);book.rotation.x=-.32;
    book.rotation.y=(1-i)*.08; rack.add(book);
    const cloth=matte(folio.color);
    box(book,0,.018,0,.395,.50,.05,paper);
    box(book,0,.018,-.033,.42,.53,.019,cloth);
    const cover=box(book,0,.018,.034,.42,.53,.018,cloth);
    const print=new T.Mesh(new T.PlaneGeometry(.42,.53),new T.MeshBasicMaterial({map:covers[i]}));
    print.position.set(0,.018,.045);book.add(print);
    box(book,-.207,.018,-.003,.022,.536,.091,cloth);
    const ribbon=box(book,.135,-.258,.001,.038,.055,.009,gold);
    ribbons.push(ribbon);
    kit.action(cover,folio.label,()=>choose(i));
  });
  const enamel=matte('#24433d');
  box(reader,0,-height/2-.09,.003,.77,.13,.035,enamel);
  const register=kit.text(reader,'',0,-height/2-.09,.024,{size:.057,maxWidth:.72,color:'#fff3ce'});
  const loupe=new T.Group(); reader.add(loupe);
  loupe.position.set(0,height/2+.18,.02);
  box(loupe,.094,0,-.015,.56,.154,.052,enamel);
  const band=new T.Mesh(new T.TorusGeometry(.091,.014,8,32),matte('#ffe1a3'));
  band.position.set(-.24,.018,.032);loupe.add(band);
  const glass=new T.Mesh(new T.SphereGeometry(1,24,12),new T.MeshStandardMaterial({
    color:'#aad1c0',emissive:'#365e53',roughness:.18,transparent:true,opacity:.8
  }));
  glass.scale.set(.084,.084,.025);glass.position.copy(band.position);loupe.add(glass);
  const handle=box(loupe,-.151,-.074,.031,.034,.127,.043,gold);
  handle.rotation.z=.78;
  const zoomLabel=kit.text(loupe,'Magnify',.094,0,.017,{size:.074,maxWidth:.49,color:'#fff2d6'});
  const hitMaterial=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false});
  function hit(parent,x,y,w,h,label,callback){
    const target=new T.Mesh(new T.PlaneGeometry(w,h),hitMaterial);
    target.position.set(x,y,.066);parent.add(target);kit.action(target,label,callback);
    return target;
  }
  hit(loupe,0,0,.70,.245,()=>zoomed?'Show whole PDF page':'Magnify PDF page',()=>magnify(!zoomed));
  kit.action(leaf,()=>failure?'Retry PDF page':zoomed?'Advance magnifying glass':'Inspect printed sheet',()=>{
    if(failure) { if(documentProxy) draw(); else choose(index,true); }
    else if(zoomed) stepDetail(1);
    else magnify(true);
  },{dwell:false,hint:false});

  // Real turned corners can be pointed at from either eye; their hit areas
  // include the margin outside the sheet so they remain easy to catch.
  function pageTab(side) {
    const tab=new T.Group();tab.position.set(side*(width/2+.08),-height*.32,.035);reader.add(tab);
    box(tab,0,0,0,.22,.275,.055,gold);
    box(tab,0,0,.023,.20,.251,.023,enamel);
    kit.text(tab,side<0?'‹':'›',0,.006,.047,{size:.162,maxWidth:.185,color:'#ffffe4'});
    hit(tab,0,0,.26,.34,side<0?'Previous PDF page':'Next PDF page',()=>turn(side));
    return tab;
  }
  const previous=pageTab(-1), next=pageTab(1);
  function detailTab(side) {
    const tab=new T.Group();tab.position.set(side*.41,height/2+.18,.04);reader.add(tab);
    box(tab,0,0,0,.137,.16,.04,enamel);
    kit.text(tab,side<0?'‹':'›',0,0,.026,{size:.123,maxWidth:.12,color:'#fff2d6'});
    hit(tab,0,0,.21,.23,side<0?'Previous reading detail':'Next reading detail',()=>stepDetail(side));
    return tab;
  }
  const detailPrev=detailTab(-1),detailNext=detailTab(1);

  function status(message) {
    kit.announce?.(message);
  }
  function controls() {
    previous.visible=page>1;
    next.visible=page<total;
    detailPrev.visible=zoomed;
    detailNext.visible=zoomed;
    ribbons.forEach((r,i)=>r.visible=i===index);
    const folio=folios[index];
    const label=failure?'Page unavailable · select to retry':
      !ready?'Opening the original…':zoomed?'Detail '+(detail+1)+' / 16':'Page '+page+' / '+total;
    register.userData.setText(label);
    names.userData.setText(folio.publisher+' · '+folio.issue+'   /   © EnginSoft');
    zoomLabel.userData.setText(zoomed?'Whole page':'Magnify');
    kit.changed?.();
  }
  function placeReader() {
    overhead.visible=!zoomed;
    rack.visible=!zoomed;
    names.position.y=zoomed?-1.49:-1.27;
    const distance=Math.max(1.88,1.17/Math.min(1,innerWidth/innerHeight));
    reader.position.set(0, zoomed ? .05 : .50, zoomed ? -distance : -3.69);
    reader.rotation.x=zoomed?0:-.045;
  }
  function crop() {
    if(!map) return;
    if(zoomed) {
      const span=.275;
      map.repeat.set(span,span);
      map.offset.set((detail%4)*(1-span)/3,(3-Math.floor(detail/4))*(1-span)/3);
    } else {
      map.repeat.set(1,1); map.offset.set(0,0);
    }
  }
  function stepDetail(direction) {
    if(!ready||!zoomed)return;
    detail=(detail+direction+16)%16;
    crop();controls();
    status('Reading detail '+(detail+1)+' of 16');
  }
  function magnify(on) {
    if(!ready)return;
    zoomed=on;detail=on?8:0;crop();placeReader();controls();
    status(on?'Magnified page. Select the sheet for the next detail.':'Whole page');
  }
  function replaceMap(nextMap) {
    const old=map;
    map=nextMap;
    leafMaterial.map=map || covers[index];
    leafMaterial.needsUpdate=true;
    if(old){ old.dispose(); old.image.width=1;old.image.height=1; }
  }
  async function draw() {
    if(!documentProxy||!active)return;
    const run=++pageRevision;
    const current=documentProxy;
    const wanted=()=>active&&run===pageRevision&&current===documentProxy;
    renderTask?.cancel();
    ready=false;failure=false;replaceMap(null);controls();
    let raster;
    try {
      const source=await current.getPage(page);
      if(!wanted())return;
      raster=document.createElement('canvas');
      const base=source.getViewport({scale:1});
      const view=source.getViewport({scale:Math.min(1536/base.width,2176/base.height)});
      raster.width=Math.ceil(view.width); raster.height=Math.ceil(view.height);
      const task=source.render({canvas:raster,viewport:view});
      renderTask=task;
      await task.promise;
      if(!wanted())return;
      const painted=new T.CanvasTexture(raster);raster=null;
      painted.colorSpace=T.SRGBColorSpace;
      painted.anisotropy=4;
      replaceMap(painted); crop();
      ready=true;failure=false;landedAt=null;
      controls();
    } catch (error) {
      if(!wanted())return;
      failure=true;controls();
      status('This page could not load. Select the paper to retry.');
    } finally {
      if(raster){raster.width=1;raster.height=1;}
      if(wanted())renderTask=null;
    }
  }
  function releaseDocument() {
    ++bookRevision;++pageRevision;
    renderTask?.cancel(); renderTask=null;
    const old=loadTask;
    loadTask=null;documentProxy=null;
    if(old)old.destroy().catch(()=>{});
    ready=false;failure=false;
    replaceMap(null);
  }
  async function choose(i, force=false) {
    if(!active)return;
    if(!force && i===index && loadTask && !failure) {
      if(page!==1){page=1;detail=0;draw();}
      return;
    }
    releaseDocument();
    index=i;page=1;total=folios[i].pages;detail=0;zoomed=false;
    leafMaterial.map=covers[i];
    placeReader();controls();
    const run=bookRevision;
    const wanted=()=>active&&run===bookRevision;
    try {
      const pdfjs=await import('./vendor/pdfjs/pdf.min.mjs');
      if(!wanted())return;
      pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdfjs/pdf.worker.min.mjs',import.meta.url).href;
      const task=pdfjs.getDocument({url:new URL(folios[i].file,assets).href,isEvalSupported:false});
      loadTask=task;
      const pdf=await task.promise;
      if(!wanted())return;
      documentProxy=pdf;total=pdf.numPages;page=Math.min(page,total);
      await draw();
    } catch(error) {
      if(!wanted())return;
      failure=true;controls();status('This paper could not load. Select its cover to retry.');
    }
  }
  function turn(direction) {
    const nextPage=page+direction;
    if(nextPage<1||nextPage>total)return;
    page=nextPage;detail=0;controls();
    draw();
    status(folios[index].title+', page '+page+' of '+total);
  }

  placeReader();controls();
  return {
    enter(){active=true;choose(0,true);},
    leave(){active=false;releaseDocument();zoomed=false;detail=0;placeReader();},
    update(elapsed){
      if(!ready)return;
      if(landedAt===null)landedAt=elapsed;
      const amount=kit.motionAllowed?.()===false?0:Math.max(0,1-(elapsed-landedAt)/.35);
      leaf.rotation.y=amount>0?-.045*amount:0;
      leaf.position.z=.036*amount;
    }
  };
}
