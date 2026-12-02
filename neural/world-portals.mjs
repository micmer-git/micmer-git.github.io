import * as T from './vendor/three.module.min.js';

// Each lens looks into the same illustrated place that the visitor enters.
// The baked panoramas also let the canvas renderer show those places without WebGL.
export function createPortals(scene, chapters, places, textPlane, select) {
  // Four columns by two rows of square forward-facing crops. The hub needs
  // a single small texture in headset memory; full panoramas serve canvas visits.
  const tiles=['square','lecture','workshop','archive','print','tunnel','observatory'];
  const atlas=new T.TextureLoader().load(new URL('./assets/world-lenses.webp',import.meta.url).href);
  atlas.colorSpace=T.SRGBColorSpace;
  const glass = new T.SphereGeometry(1,48,32);
  const orbitGeometry = new T.TorusGeometry(1.13,.007,5,72,Math.PI*1.72);
  return chapters.map(chapter => {
    const destination=places.get(chapter.id).key;
    const tile=tiles.indexOf(destination),column=tile%4,row=Math.floor(tile/4);
    const group = new T.Group();
    const featured = chapter.id === 'lake';
    const radius = featured ? .83 : .67;
    const distance = featured ? 6.8 : 7.5;
    const height = featured ? 2.92 : 3.06 + Math.sin(chapter.angle*4)*.26;
    group.position.set(Math.sin(chapter.angle)*distance,height,-Math.cos(chapter.angle)*distance);
    const material = new T.ShaderMaterial({
      uniforms:{panorama:{value:atlas},cell:{value:new T.Vector2(column,1-row)},tint:{value:new T.Color(chapter.color)},focus:{value:0}},
      transparent:true, depthWrite:false,
      vertexShader:`
        varying vec3 lens;
        void main(){
          lens=normal;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform sampler2D panorama;
        uniform vec2 cell;
        uniform vec3 tint;
        uniform float focus;
        varying vec3 lens;
        void main(){
          vec3 n=normalize(lens);
          float facing=max(0.,n.z), fresnel=pow(1.-facing,2.);
          vec2 uv=vec2(.5+atan(n.x,max(.12,n.z))*.16,.51+asin(clamp(n.y,-1.,1.))*.25);
          uv.x=(uv.x-.25)*2.;
          vec3 view=texture2D(panorama,(cell+uv)/vec2(4.,2.)).rgb;
          vec3 color=mix(view*1.08,vec3(.035,.06,.10),.07)+tint*.012;
          color=mix(color,mix(tint,vec3(.88,.97,1.),.55),fresnel*.87);
          float sweep=exp(-pow((n.y-.74+n.x*.2)/.052,2.))*(1.-smoothstep(-.3,.72,n.x));
          float arc=exp(-pow((length(n.xy)-.94)/.018,2.))*max(0.,-.65*n.x+n.y);
          float gleam=pow(max(0.,dot(n,normalize(vec3(-.44,.68,.59)))),100.);
          color+=vec3(.85,.94,1.)*(sweep*.28+arc*.66+gleam*.9);
          color+=focus*tint*(.08+fresnel*.4);
          gl_FragColor=vec4(color,.9+.1*fresnel);
          #include <colorspace_fragment>
        }`
    });
    const sphere = new T.Mesh(glass,material);
    sphere.scale.setScalar(radius);
    const orbit = new T.Mesh(orbitGeometry,new T.MeshBasicMaterial({
      color:chapter.color,transparent:true,opacity:.46,depthWrite:false
    }));
    orbit.scale.setScalar(radius);
    orbit.rotation.set(1.17,.08,-.2);
    const label = textPlane(chapter.title,places.get(chapter.id).name.toUpperCase(), '#fff0da',featured?2.36:2.22);
    label.position.y = -radius-.44;
    group.add(sphere,orbit,label);
    const action = () => select(chapter.id);
    sphere.userData.action = label.userData.action = action;
    scene.add(group);
    return {chapter,group,sphere,orbit,label,radius,height,atlas,column,row,place:places.get(chapter.id)};
  });
}
