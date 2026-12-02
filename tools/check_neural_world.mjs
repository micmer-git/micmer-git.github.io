import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Vector3,PerspectiveCamera,StereoCamera,Scene} from '../neural/vendor/three.module.min.js';
import {createPlaces} from '../neural/world-places.mjs';
import {deviceQuaternion,headingOffset,centreOrientation} from '../neural/world-math.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const html=readFileSync(resolve(root,'neural/index.html'),'utf8');
for(const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)){
  const p=match[1];if(/^(https?:|mailto:|\/)/.test(p))continue;
  assert.ok(existsSync(resolve(root,'neural',p.split(/[?#]/)[0])),`Missing ${p}`);
}
// Every portal has a real portfolio source, a landing pose and a matching fallback panorama.
const places=createPlaces(new Scene());
const routes={lake:'square',papers:'archive',award:'print',field:'lecture',agents:'observatory',simulation:'workshop',automation:'tunnel'};
const landings=new Set();
for(const [id,panorama] of Object.entries(routes)){
  assert.ok(existsSync(resolve(root,'neural/assets',`world-${panorama}.webp`)),`Missing panorama ${panorama}`);
  const place=places.get(id);
  assert.equal(place.key,panorama);
  assert.ok(place.name && Number.isFinite(place.yaw) && place.position.length()>10 && place.via.y>0);
  assert.ok(html.includes(`id="${id}"`),`Missing chapter ${id}`);
  landings.add(place.position.toArray().join(','));
}
assert.equal(landings.size,7,'Each portal must have its own destination');
// Recentring must remove compass heading without removing pitch or rolling the head.
for(const alpha of [0,45,90,180,270,359])for(const beta of [65,90,115]){
  const q=deviceQuaternion({alpha,beta,gamma:0},0),before=new Vector3(0,0,-1).applyQuaternion(q);
  const after=new Vector3(0,0,-1).applyQuaternion(centreOrientation(q,headingOffset(q)));
  assert.ok(Math.abs(after.x)<1e-8,'Recenter leaves horizontal drift');assert.ok(after.z<0,'Recenter looks backwards');
  assert.ok(Math.abs(after.y-before.y)<1e-8,'Recenter incorrectly resets pitch');
}
for(const angle of [0,90,180,270])assert.ok(Math.abs(deviceQuaternion({alpha:32,beta:84,gamma:18},angle).length()-1)<1e-8,'Invalid orientation');
// Actual stereo cameras must have distinct eyes, and a nearer object larger disparity.
const cam=new PerspectiveCamera(75,2,.05,480);cam.position.set(0,2.7,0);cam.updateMatrixWorld();
const stereo=new StereoCamera();stereo.eyeSep=.064;stereo.update(cam);
for(const eye of [stereo.cameraL,stereo.cameraR])eye.matrixWorldInverse.copy(eye.matrixWorld).invert();
assert.ok(Math.abs(stereo.cameraL.matrixWorld.elements[12]-stereo.cameraR.matrixWorld.elements[12])>.06);
const disparity=z=>{const p=new Vector3(0,2.7,z);return Math.abs(p.clone().project(stereo.cameraL).x-p.clone().project(stereo.cameraR).x);};
assert.ok(disparity(-2)>disparity(-7),'Stereo lacks depth disparity');
console.log('PASS: portfolio assets, seven distinct spatial exhibits and panoramas, 18 recenter/pitch cases, screen rotation, stereo baseline and depth.');
