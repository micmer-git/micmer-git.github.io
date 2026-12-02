import * as T from './vendor/three.module.min.js';
import {capHeight, glyphs} from './assets/world-letterforms.mjs';

// Extrude the same Geist outlines used on the page. A whole inscription is one
// mesh, so letters acquire depth and parallax without a draw call per glyph.
function inscription(value, align, depth) {
  const shapes = [];
  const lines=String(value).split('\n');
  for(const [row,line] of lines.entries()){
    const letters=Array.from(line,c=>glyphs[c] || glyphs[c.normalize('NFD')[0]] || glyphs['?']);
    const width=letters.reduce((sum,[advance])=>sum+advance,0)/capHeight;
    let x=align==='left'?0:align==='right'?-width:-width/2;
    const y=((lines.length-1)/2-row)*1.48-.5;
    for(const [advance,commands] of letters){
      const path=new T.ShapePath();
      let i=0;
      const px=()=>commands[i++]/capHeight+x,py=()=>commands[i++]/capHeight+y;
      while(i<commands.length){
        switch(commands[i++]){
          case 'M': path.moveTo(px(),py());break;
          case 'L': path.lineTo(px(),py());break;
          case 'Q': path.quadraticCurveTo(px(),py(),px(),py());break;
          case 'C': path.bezierCurveTo(px(),py(),px(),py(),px(),py());break;
          case 'Z': path.currentPath.closePath();break;
        }
      }
      shapes.push(...path.toShapes(false));
      x+=advance/capHeight;
    }
  }
  if(!shapes.length)return new T.BufferGeometry();
  const geo=new T.ExtrudeGeometry(shapes,{depth,bevelEnabled:false,curveSegments:3});
  const normals=geo.getAttribute('normal'),colors=new Float32Array(normals.count*3);
  for(let i=0;i<normals.count;i++){
    const light=normals.getZ(i)>.8?1:.27+.22*(1+normals.getY(i))*.5;
    colors.fill(light,i*3,i*3+3);
  }
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  geo.computeBoundingBox();
  return geo;
}

export function spatialText(parent,value,x,y,z,{size=.13,maxWidth=3.4,color='#fff0d6',align='center',depth=size*.09}={}){
  const group=new T.Group();
  const lettering=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color,vertexColors:true}));
  group.position.set(x,y,z);group.add(lettering);parent.add(group);
  let previous;
  group.userData.setText=next=>{
    if(next===previous)return;
    previous=next;group.name=String(next);
    lettering.geometry.dispose();
    lettering.geometry=inscription(next,align,depth/size);
    const box=lettering.geometry.boundingBox;
    const scale=box?Math.min(size,maxWidth/Math.max(.001,box.max.x-box.min.x)):size;
    lettering.scale.setScalar(scale);
    lettering.visible=!!box;
  };
  group.userData.setText(value);
  return group;
}

export function createExhibitKit(announce,changed,motionAllowed){
  const actions=[];
  function action(object,label,callback,{dwell=true,hint=true}={}){
    const entry={object,meshes:[],hint,label:typeof label==='function'?label:()=>label,invoke:()=>{
      callback();changed();
    }};
    object.traverse(child=>{
      if(child.isMesh){
        entry.meshes.push(child);
        child.userData.allowDwell=dwell;
        child.userData.action=entry.invoke;
        child.userData.exhibitAction=entry;
      }
    });
    actions.push(entry);
    return object;
  }
  function button(parent,label,x,y,z,callback,{width=1.1,height=.29,color='#d2aa78'}={}){
    const group=new T.Group();group.position.set(x,y,z);parent.add(group);
    const key=new T.Mesh(new T.BoxGeometry(width,height,.07),new T.MeshStandardMaterial({color:'#162a36',roughness:.65}));
    group.add(key);
    const stripe=new T.Mesh(new T.BoxGeometry(width*.77,.012,.014),new T.MeshBasicMaterial({color}));
    stripe.position.set(0,-height*.4,.043);group.add(stripe);
    spatialText(group,typeof label==='function'?label():label,0,.009,.048,{size:height*.41,maxWidth:width*.87,color:'#fff1d8'});
    return action(group,label,callback);
  }
  function turnable(object,move){
    // Visitors can study a specimen indefinitely. Its nearby switches accept
    // dwell, while manipulating the specimen itself takes an intentional input.
    object.traverse(child=>{if(child.isMesh){child.userData.turnExhibit=move;child.userData.allowDwell=false;}});
  }
  return {text:spatialText,action,button,turnable,announce,changed,actions,motionAllowed};
}

// The caption stays by the material under the ray. Both eyes see the letters
// at the object's depth, including when a visitor leans towards it.
export function createRayCaption(scene){
  const tag=new T.Group();scene.add(tag);tag.visible=false;
  const letters=spatialText(tag,'',0,0,0,{size:.017,maxWidth:.36,color:'#fff6d8'});
  const face=letters.children[0];
  const shadow=new T.Mesh(face.geometry,new T.MeshBasicMaterial({color:'#162535'}));
  shadow.position.set(.00085,-.00095,-.0004);letters.add(shadow);
  const offset=new T.Vector3();
  let previousHint,since=0;
  return (hit,camera)=>{
    const entry=hit?.object.userData.exhibitAction;
    const label=entry?.hint ? entry.label() : '';
    const now=performance.now();
    if(label!==previousHint){previousHint=label;since=now;}
    tag.visible=!!label && now-since<1400;
    if(!tag.visible)return;
    letters.userData.setText(label);
    shadow.geometry=face.geometry;shadow.scale.copy(face.scale);
    tag.quaternion.copy(camera.quaternion);
    const distance=Math.max(.35,camera.position.distanceTo(hit.point));
    tag.scale.setScalar(distance);
    offset.set(0,-.041,.055).multiplyScalar(distance).applyQuaternion(camera.quaternion);
    tag.position.copy(hit.point).add(offset);
  };
}
