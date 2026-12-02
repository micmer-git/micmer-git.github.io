// A nudge is one short, predominantly sideways or screen-normal impulse after rest.
const QUIET_ACCEL = 2.4; // m/s², after gravity removal
const NUDGE_ACCEL = 6.5;
const QUIET_MS = 180;
const RISE_MS = 110;
const COOLDOWN_MS = 650;

function hasAxes(vector) {
  return vector && Number.isFinite(vector.x) && Number.isFinite(vector.y) && Number.isFinite(vector.z);
}

export function createNudgeControl({ button, note, onChange, onConfirm, onBack, canAct }) {
  let state = 'off';
  let generation = 0;
  let sampleTimeout;
  let gravity, previousSample, quietSince, lastQuiet, armed, blockedUntil;

  function report(message) {
    if (typeof note === 'function') note(message);
    else if (note) note.textContent = message;
  }

  function reset() {
    gravity = null;
    previousSample = quietSince = lastQuiet = null;
    armed = false;
    blockedUntil = 0;
  }

  function stop() {
    generation++;
    const wasActive = state === 'active';
    state = 'off';
    clearTimeout(sampleTimeout);
    window.removeEventListener('devicemotion', onMotion);
    document.removeEventListener('visibilitychange', reset);
    reset();
    button.setAttribute('aria-pressed', 'false');
    button.removeAttribute('aria-busy');
    if (wasActive) onChange?.(false);
  }

  function onMotion(event) {
    if (document.hidden || (state !== 'listening' && state !== 'active')) return;
    const linear = hasAxes(event.acceleration);
    const source = linear ? event.acceleration : event.accelerationIncludingGravity;
    if (!hasAxes(source)) return;

    const now = performance.now();
    const gap = previousSample === null ? 0 : now - previousSample;
    if (gap > 250) reset();
    previousSample = now;
    let { x, y, z } = source;
    if (!linear) {
      // Some phones only expose gravity-inclusive readings. Seed at rest before arming.
      gravity ??= { x, y, z };
      x -= gravity.x;
      y -= gravity.y;
      z -= gravity.z;
      const gain = 1 - Math.exp(-gap / 350);
      gravity.x += x * gain;
      gravity.y += y * gain;
      gravity.z += z * gain;
    } else {
      gravity = null;
    }

    if (state === 'listening') {
      clearTimeout(sampleTimeout);
      state = 'active';
      button.removeAttribute('aria-busy');
      button.setAttribute('aria-pressed', 'true');
      onChange?.(true);
      report('Nudges on. Nudge sideways to select what you aim at. Nudge the back to return to the lake.');
    }

    // Measure the side relative to the displayed screen, including landscape phone viewers.
    const angle = window.screen.orientation?.angle ?? window.orientation ?? 0;
    const landscape = Math.abs(angle % 180) === 90;
    const side = Math.abs(landscape ? y : x);
    const up = Math.abs(landscape ? x : y);
    const depth = Math.abs(z);
    const rotation = event.rotationRate;
    const turning = rotation && Math.hypot(rotation.alpha || 0, rotation.beta || 0, rotation.gamma || 0) > 85;
    if (turning || now < blockedUntil || !canAct()) {
      quietSince = null;
      armed = false;
      return;
    }
    if (Math.hypot(x, y, z) < QUIET_ACCEL) {
      quietSince ??= now;
      lastQuiet = now;
      if (now - quietSince >= QUIET_MS) armed = true;
      return;
    }

    quietSince = null;
    if (!armed) return;
    if (now - lastQuiet > RISE_MS) {
      armed = false;
      return;
    }
    if (Math.max(side, up, depth) < NUDGE_ACCEL) return;
    // Consume every strong pulse, including ambiguous ones, before processing its rebound.
    armed = false;
    blockedUntil = now + COOLDOWN_MS;
    if (side > Math.max(up, depth) * 1.65) onConfirm();
    else if (depth > Math.max(up, side) * 1.65) onBack();
  }

  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', async () => {
    if (state !== 'off') {
      stop();
      report('Phone nudges off.');
      return;
    }
    const Motion = window.DeviceMotionEvent;
    if (!window.isSecureContext || !Motion) {
      report('Phone motion is unavailable here. Use the on-screen controls.');
      return;
    }
    reset();
    state = 'requesting';
    const attempt = ++generation;
    button.setAttribute('aria-busy', 'true');
    try {
      // Call directly from the click so the permission prompt has transient user activation.
      const permission = typeof Motion.requestPermission === 'function' ? await Motion.requestPermission() : 'granted';
      if (attempt !== generation) return;
      if (permission !== 'granted') {
        stop();
        report('Motion permission was declined. Use the on-screen controls.');
        return;
      }
    } catch {
      if (attempt !== generation) return;
      stop();
      report('Motion access is unavailable. Use the on-screen controls.');
      return;
    }
    state = 'listening';
    report('Checking phone motion…');
    window.addEventListener('devicemotion', onMotion);
    document.addEventListener('visibilitychange', reset);
    sampleTimeout = setTimeout(() => {
      stop();
      report('No motion readings received. Use the on-screen controls.');
    }, 3500);
  });
  return { stop, reset };
}
