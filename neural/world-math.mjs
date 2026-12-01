import {Quaternion, Euler, Vector3, MathUtils} from './vendor/three.module.min.js';
const correction = new Quaternion(-Math.sqrt(.5),0,0,Math.sqrt(.5));
export function deviceQuaternion(event, screenAngle = 0) {
  const r=MathUtils.degToRad;
  return new Quaternion().setFromEuler(new Euler(r(event.beta||0),r(event.alpha||0),-r(event.gamma||0),'YXZ'))
    .multiply(correction).multiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1),-r(screenAngle)));
}
export function headingOffset(q) {
  const look = new Vector3(0,0,-1).applyQuaternion(q);
  return Math.atan2(look.x,-look.z);
}
export function centreOrientation(q, offset) {
  return new Quaternion().setFromAxisAngle(new Vector3(0,1,0),offset).multiply(q);
}
