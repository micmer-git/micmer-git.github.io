import * as T from './vendor/three.module.min.js';

const forward = new T.Vector3(0, 0, -1);
const up = new T.Vector3(0, 1, 0);
const dwellTime = 1450;

export function createXRViewer({renderer, scene, camera, button, targets, onStart, onEnd, onFrame, onError}) {
  const xr = navigator.xr;
  button.hidden = true;
  let session = null, pending = false, started = false, generation = 0;
  let savedCamera, baseSpace, landing, headingOffset = 0;
  let dwellTarget = null, dwellSince = 0, dwellFired = false, lastAction = -Infinity;
  const ray = new T.Raycaster();
  const intersections = [];
  const orientation = new T.Quaternion(), direction = new T.Vector3();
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

  function select(event) {
    if (!started || landing || session?.visibilityState !== 'visible') return;
    const pose = event.frame.getPose(event.inputSource.targetRaySpace, renderer.xr.getReferenceSpace());
    if (!pose) return;
    const hit = aim(pose, targets());
    const now = performance.now();
    if (!hit || now - lastAction < 300) return;
    lastAction = now;
    dwellTarget = hit.object;
    dwellFired = true;
    hit.object.userData.action?.();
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
  }

  function gaze(now, pose, objects) {
    const hit = aim(pose, objects);
    const target = hit?.object ?? null;
    if (target !== dwellTarget) {
      dwellTarget = target;
      dwellSince = now;
      dwellFired = false;
    }
    const fraction = Math.min(1, (now - dwellSince) / dwellTime);
    const distance = hit?.distance ?? 1.5;
    cursor.visible = true;
    cursor.position.copy(ray.ray.origin).addScaledVector(ray.ray.direction, distance);
    cursor.quaternion.copy(pose.transform.orientation);
    cursor.scale.setScalar(distance * .6 * (target ? 1 + .65 * fraction : 1));
    cursor.material.color.set(target ? '#ffda93' : '#f3f8ff');
    if (target && !dwellFired && fraction === 1 && now - lastAction >= 300) {
      dwellFired = true;
      lastAction = now;
      target.userData.action?.();
    }
  }

  function draw(now, frame) {
    if (!started || frame?.session !== session) return;
    if (landing) {
      land(frame);
      // Three has already acquired both eye views for the previous space this frame.
      return;
    }
    const space = renderer.xr.getReferenceSpace();
    const viewer = frame.getViewerPose(space);
    if (!viewer) { clearDwell(); return; }
    camera.position.copy(viewer.transform.position);
    camera.quaternion.copy(viewer.transform.orientation);
    camera.updateMatrixWorld();
    onFrame(now);
    scene.updateMatrixWorld();
    const objects = targets();
    const sources = session.inputSources;
    for (const [source, pointer] of pointers) {
      if (!Array.prototype.includes.call(sources, source)) { visuals.remove(pointer); pointers.delete(source); }
    }
    visuals.visible = session.visibilityState === 'visible';
    if (visuals.visible) {
      let tracked = false, gazePose = viewer;
      for (const source of sources) {
        if (source.targetRayMode === 'tracked-pointer') {
          tracked = true;
          drawPointer(source, frame.getPose(source.targetRaySpace, space), objects);
        } else if (source.targetRayMode === 'gaze') {
          gazePose = frame.getPose(source.targetRaySpace, space) || viewer;
        }
      }
      if (tracked) clearDwell();
      else gaze(now, gazePose, objects);
    } else clearDwell();
    renderer.render(scene, camera);
  }

  function finish(ended) {
    if (ended !== session) return;
    ended.removeEventListener('select', select);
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
      requested.addEventListener('select', select);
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
