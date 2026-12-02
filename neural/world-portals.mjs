import * as T from './vendor/three.module.min.js';

// Each lens looks into the same illustrated place that the visitor enters.
// The baked panoramas also let the canvas renderer show those places without WebGL.
export function createPortals(scene, chapters, places, textPlane, select) {
  const maps = new Map();
  const loader = new T.TextureLoader();
  const glass = new T.SphereGeometry(1,48,32);
  const orbitGeometry = new T.TorusGeometry(1.13,.007,5,72,Math.PI*1.72);
  return chapters.map(chapter => {
    if (!maps.has(chapter.destination)) {
      const url = new URL('./assets/world-'+chapter.destination+'.webp',import.meta.url);
      const texture = loader.load(url.href);
      texture.colorSpace = T.SRGBColorSpace;
      maps.set(chapter.destination,texture);
    }
    const panorama = maps.get(chapter.destination);
    const group = new T.Group();
    const featured = chapter.id === 'lake';
    const radius = featured ? .83 : .67;
    const distance = featured ? 6.8 : 7.5;
    const height = featured ? 2.92 : 3.06 + Math.sin(chapter.angle*4)*.26;
    group.position.set(Math.sin(chapter.angle)*distance,height,-Math.cos(chapter.angle)*distance);
    const material = new T.ShaderMaterial({
      uniforms:{panorama:{value:panorama}, tint:{value:new T.Color(chapter.color)}, focus:{value:0}},
      transparent:true, depthWrite:false,
      vertexShader:`
        varying vec3 lens;
        void main(){
          lens=normal;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform sampler2D panorama;
        uniform vec3 tint;
        uniform float focus;
        varying vec3 lens;
        void main(){
          vec3 n=normalize(lens);
          float facing=max(0.,n.z), fresnel=pow(1.-facing,2.);
          vec2 uv=vec2(.5+atan(n.x,max(.12,n.z))*.16,.51+asin(clamp(n.y,-1.,1.))*.25);
          vec3 view=texture2D(panorama,uv).rgb;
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
    return {chapter,group,sphere,orbit,label,radius,height,panorama,place:places.get(chapter.id)};
  });
}
