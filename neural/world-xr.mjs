import * as T from './vendor/three.module.min.js';

const forward = new T.Vector3(0, 0, -1);
const up = new T.Vector3(0, 1, 0);
const dwellTime = 1450;

export function createXRViewer({renderer, scene, camera, button, targets, onStart, onEnd, onFrame, onPoint, onError}) {
  const xr = navigator.xr;
  button.hidden = true;
  let session = null, pending = false, started = false, generation = 0;
  let savedCamera, baseSpace, landing, headingOffset = 0;
  let dwellTarget = null, dwellSince = 0, dwellFired = false, lastAction = -Infinity;
  const ray = new T.Raycaster();
  const intersections = [];
  const orientation = new T.Quaternion(), direction = new T.Vector3();
  let grab=null, primary=null;
  const presses=new Set(), suppressedPresses=new Set(), releasedAt=new WeakMap();
  const gripRotation=new T.Quaternion(), deltaRotation=new T.Quaternion();
  const gripPosition=new T.Vector3(), travel=new T.Vector3(), lateral=new T.Vector3();
  const rotationAxis=new T.Vector3(), wristForward=new T.Vector3();
  const inputEvents=[
    ['select',select],['selectstart',selectStart],['selectend',selectEnd],
    ['squeezestart',squeezeStart],['squeezeend',squeezeEnd],
    ['inputsourceschange',sourcesChanged],['visibilitychange',visibilityChanged]
  ];
  const visuals = new T.Group(), pointers = new Map();
  const lineGeometry = new T.BufferGeometry().setFromPoints([new T.Vector3(), forward]);
  const dotGeometry = new T.SphereGeometry(1, 8, 6);
  const lineMaterial = new T.LineBasicMaterial({color: '#c4e9fc', transparent: true, opacity: .58, depthWrite: false});
  const dotMaterial = new T.MeshBasicMaterial({color: '#ffe1a4', depthTest: false, depthWrite: false});
  const cursor = new T.Mesh(new T.RingGeometry(.012, .017, 36), new T.MeshBasicMaterial({
    color: '#ffffff', side: T.DoubleSide, depthTest: false, depthWrite: false
  }));
  cursor.renderOrder = 20;
  visuals.add(cursor);

  function clearDwell() {
    dwellTarget = null;
    dwellSince = 0;
    dwellFired = false;
    cursor.visible = false;
  }

  function teleport(position, yaw) {
    if (!session) return;
    landing = {position: new T.Vector3().copy(position), yaw};
    release();
    clearDwell();
  }

  // WebXR reference spaces describe the inverse of the scene transform. Move the
  // reference space at a frame boundary; the runtime retains pitch, roll and room-scale tracking.
  function land(frame) {
    const pose = frame.getViewerPose(baseSpace);
    if (!pose) return;
    const {position, yaw} = landing;
    if (Number.isFinite(yaw)) {
      direction.copy(forward).applyQuaternion(orientation.copy(pose.transform.orientation));
      headingOffset = yaw - Math.atan2(-direction.x, -direction.z);
    }
    orientation.setFromAxisAngle(up, -headingOffset);
    const origin = direction.copy(position).applyQuaternion(orientation).negate().add(pose.transform.position);
    const transform = new XRRigidTransform({x: origin.x, y: origin.y, z: origin.z}, {
      x: orientation.x, y: orientation.y, z: orientation.z, w: orientation.w
    });
    renderer.xr.setReferenceSpace(baseSpace.getOffsetReferenceSpace(transform));
    landing = null;
  }

  function aim(pose, objects) {
    ray.ray.origin.copy(pose.transform.position);
    ray.ray.direction.copy(forward).applyQuaternion(orientation.copy(pose.transform.orientation));
    intersections.length = 0;
    return ray.intersectObjects(objects, false, intersections)[0];
  }

  function pulse(source, strength, duration) {
    const pad=source.gamepad;
    try {
      const actuator=pad?.hapticActuators?.[0];
      const feedback=actuator?.pulse ? actuator.pulse(strength,duration) :
        pad?.vibrationActuator?.playEffect?.('dual-rumble',{duration,weakMagnitude:strength,strongMagnitude:strength*.5});
      feedback?.catch?.(()=>{});
    } catch { /* An input source may disappear between the event and the haptic command. */ }
  }
  function release() {
    if(!grab)return;
    releasedAt.set(grab.source,performance.now());
    grab=null;
  }
  function selectStart(event) {
    const source=event.inputSource;
    presses.add(source);
    if(grab?.source===source||performance.now()-(releasedAt.get(source)??-Infinity)<320)suppressedPresses.add(source);
    else suppressedPresses.delete(source);
  }
  function selectEnd(event) { presses.delete(event.inputSource); }
  function squeezeStart(event) {
    if(!started||landing||grab||session.visibilityState!=='visible')return;
    const source=event.inputSource, space=renderer.xr.getReferenceSpace();
    const pointerPose=event.frame.getPose(source.targetRaySpace,space);
    if(!pointerPose)return;
    const turn=aim(pointerPose,targets())?.object.userData.turnExhibit;
    if(typeof turn!=='function')return;
    const basis=source.gripSpace||source.targetRaySpace;
    const palm=event.frame.getPose(basis,space);
    if(!palm)return;
    grab={source,basis,turn,position:new T.Vector3().copy(palm.transform.position),
      orientation:new T.Quaternion().copy(palm.transform.orientation),carry:0};
    primary=source;
    if(presses.has(source))suppressedPresses.add(source);
    clearDwell();pulse(source,.36,35);
  }
  function squeezeEnd(event) { if(grab?.source===event.inputSource)release(); }
  function sourcesChanged(event) {
    for(const source of event.removed){
      if(source===grab?.source)release();
      if(source===primary)primary=null;
      presses.delete(source);suppressedPresses.delete(source);
    }
  }
  function visibilityChanged() {
    if(session?.visibilityState!=='visible'){
      release();clearDwell();visuals.visible=false;onPoint?.(null);
    }
  }
  function updateGrab(frame,space) {
    if(!grab)return;
    const pose=frame.getPose(grab.basis,space);
    if(!pose){release();return;}
    gripPosition.copy(pose.transform.position);
    gripRotation.copy(pose.transform.orientation);
    travel.copy(gripPosition).sub(grab.position);
    deltaRotation.copy(grab.orientation).invert().premultiply(gripRotation).normalize();
    wristForward.copy(forward).applyQuaternion(grab.orientation);
    grab.position.copy(gripPosition);grab.orientation.copy(gripRotation);
    // Work in the short quaternion hemisphere. Yaw turns an upright wrist;
    // twist about the pointer axis also works with a seated or angled wrist.
    const halfAngle=Math.acos(Math.min(1,Math.abs(deltaRotation.w)));
    if(halfAngle>.53||travel.lengthSq()>.09){grab.carry=0;return;}
    const signedScale=(deltaRotation.w<0?-1:1)*(halfAngle>.00001?2*halfAngle/Math.sin(halfAngle):2);
    rotationAxis.set(deltaRotation.x,deltaRotation.y,deltaRotation.z).multiplyScalar(signedScale);
    const yaw=rotationAxis.y,roll=rotationAxis.dot(wristForward);
    lateral.set(1,0,0).applyQuaternion(camera.quaternion);lateral.y=0;lateral.normalize();
    grab.carry+=(Math.abs(yaw)>Math.abs(roll)?yaw:roll)+travel.dot(lateral)*3.1;
    if(Math.abs(grab.carry)<.012)return;
    grab.turn(T.MathUtils.clamp(grab.carry,-.5,.5));
    grab.carry=0;
  }
  function select(event) {
    if (!started || landing || session?.visibilityState !== 'visible') return;
    const source=event.inputSource, now=performance.now();
    if(grab?.source===source||suppressedPresses.has(source)||now-(releasedAt.get(source)??-Infinity)<320)return;
    const pose = event.frame.getPose(source.targetRaySpace, renderer.xr.getReferenceSpace());
    if (!pose) return;
    const hit = aim(pose, targets());
    if (!hit?.object.userData.action || now - lastAction < 300) return;
    primary=source;
    lastAction = now;
    dwellTarget = hit.object;
    dwellFired = true;
    pulse(source,.23,22);
    hit.object.userData.action();
  }

  function drawPointer(source, pose, objects) {
    let pointer = pointers.get(source);
    if (!pointer) {
      pointer = new T.Group();
      const line = new T.Line(lineGeometry, lineMaterial);
      const dot = new T.Mesh(dotGeometry, dotMaterial);
      dot.renderOrder = 20;
      pointer.add(line, dot);
      visuals.add(pointer);
      pointers.set(source, pointer);
    }
    pointer.visible = !!pose;
    if (!pose) return;
    const hit = aim(pose, objects);
    const [line, dot] = pointer.children;
    pointer.position.copy(pose.transform.position);
    pointer.quaternion.copy(pose.transform.orientation);
    line.scale.z = hit?.distance ?? 1.65;
    dot.visible = !!hit;
    if (hit) {
      dot.position.z = -hit.distance;
      dot.scale.setScalar(Math.max(.009, hit.distance * .006));
    }
    return hit;
  }

  function gaze(now, pose, objects) {
    const hit = aim(pose, objects);
    const target = hit?.object ?? null;
    if (target !== dwellTarget) {
      dwellTarget = target;
      dwellSince = now;
      dwellFired = false;
    }
    const dwell=!!target && target.userData.allowDwell!==false;
    const fraction = dwell ? Math.min(1, (now - dwellSince) / dwellTime) : 0;
    const distance = hit?.distance ?? 1.5;
    cursor.visible = true;
    cursor.position.copy(ray.ray.origin).addScaledVector(ray.ray.direction, distance);
    cursor.quaternion.copy(pose.transform.orientation);
    cursor.scale.setScalar(distance * .6 * (target ? 1 + .65 * fraction : 1));
    cursor.material.color.set(target ? '#ffda93' : '#f3f8ff');
    if (dwell && !dwellFired && fraction === 1 && now - lastAction >= 300) {
      dwellFired = true;
      lastAction = now;
      target.userData.action?.();
    }
    return hit;
  }

  function draw(now, frame) {
    if (!started || frame?.session !== session) return;
    if (landing) {
      land(frame);
      onPoint?.(null);
      // Three has already acquired both eye views for the previous space this frame.
      return;
    }
    const space = renderer.xr.getReferenceSpace();
    const viewer = frame.getViewerPose(space);
    if (!viewer) { release();clearDwell();onPoint?.(null);return; }
    camera.position.copy(viewer.transform.position);
    camera.quaternion.copy(viewer.transform.orientation);
    camera.updateMatrixWorld();
    onFrame(now);
    if(session.visibilityState==='visible')updateGrab(frame,space);
    scene.updateMatrixWorld();
    const objects = targets();
    const sources = session.inputSources;
    for (const [source, pointer] of pointers) {
      if (!Array.prototype.includes.call(sources, source)) { visuals.remove(pointer); pointers.delete(source); }
    }
    visuals.visible = session.visibilityState === 'visible';
    let hoverHit=null;
    if (visuals.visible) {
      let tracked = false, gazePose = viewer;
      let priority=-1;
      for (const source of sources) {
        if (source.targetRayMode === 'tracked-pointer') {
          tracked = true;
          const hit=drawPointer(source,frame.getPose(source.targetRaySpace,space),objects);
          const score=source===grab?.source?3:source===primary?2:source.handedness==='right'?1:0;
          if(hit && score>priority){hoverHit=hit;priority=score;}
        } else if (source.targetRayMode === 'gaze') {
          gazePose = frame.getPose(source.targetRaySpace, space) || viewer;
        }
      }
      if (tracked) clearDwell();
      else hoverHit=gaze(now, gazePose, objects);
    } else clearDwell();
    onPoint?.(landing?null:hoverHit??null);
    renderer.render(scene, camera);
  }

  function finish(ended) {
    if (ended !== session) return;
    for(const [type,handler] of inputEvents)ended.removeEventListener(type,handler);
    release();presses.clear();suppressedPresses.clear();primary=null;onPoint?.(null);
    renderer.setAnimationLoop(null);
    renderer.xr.setReferenceSpace(null);
    renderer.xr.enabled = false;
    scene.remove(visuals);
    for (const pointer of pointers.values()) visuals.remove(pointer);
    pointers.clear();
    clearDwell();
    landing = baseSpace = null;
    session = null;
    button.disabled = false;
    button.textContent = 'Enter VR';
    button.setAttribute('aria-pressed', 'false');
    camera.copy(savedCamera, false);
    camera.updateMatrixWorld();
    started = pending = false;
    onEnd();
  }

  async function end() {
    generation++;
    pending = false;
    if (!session) { button.disabled = false; return; }
    const ended = session;
    try { await ended.end(); }
    catch { if (ended === session) onError('Use the headset menu to leave VR.'); }
  }

  async function start() {
    if (pending || started) return;
    const attempt = ++generation;
    pending = true;
    button.disabled = true;
    let requested;
    try {
      requested = await xr.requestSession('immersive-vr');
      if (attempt !== generation) { await requested.end(); return; }
      session = requested;
      savedCamera = camera.clone(false);
      headingOffset = 0;
      lastAction = -Infinity;
      teleport(camera.position, camera.rotation.y);
      renderer.xr.enabled = true;
      renderer.xr.setReferenceSpaceType('local');
      renderer.setAnimationLoop(draw);
      // Register cleanup before binding in case initialization rejects or the headset exits early.
      requested.addEventListener('end', () => queueMicrotask(() => finish(requested)), {once: true});
      await renderer.xr.setSession(requested);
      if (attempt !== generation || requested !== session) return;
      baseSpace = renderer.xr.getReferenceSpace();
      for(const [type,handler] of inputEvents)requested.addEventListener(type,handler);
      scene.add(visuals);
      clearDwell();
      pending = false;
      started = true;
      button.disabled = false;
      button.textContent = 'Exit VR';
      button.setAttribute('aria-pressed', 'true');
      onStart();
    } catch (error) {
      if (requested && requested === session) {
        try { await requested.end(); } catch { /* The runtime may already have ended the session. */ }
        finish(requested);
      }
      if (attempt !== generation) return;
      pending = false;
      button.disabled = false;
      onError(error?.name === 'NotAllowedError' ? 'VR permission was declined. You can keep exploring here.' :
        'The headset could not start VR. You can keep exploring here.');
    }
  }

  if (typeof xr?.isSessionSupported === 'function' && renderer.xr && !renderer.light) {
    xr.isSessionSupported('immersive-vr').then(supported => { button.hidden = !supported; }).catch(() => {});
    button.addEventListener('click', () => { if (started) end(); else start(); });
  }
  return {isPresenting: () => !!session, teleport, end};
}
