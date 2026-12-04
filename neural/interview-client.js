'use strict';
// The public site stores a password-wrapped routing capability. The revocable
// host stores encrypted content and checks a separate token for every object.
const interviewCodec = new TextEncoder();
async function openInterviewEnvelope(key, response, label) {
  if (!response.ok) throw new Error('View unavailable');
  const blob = new Uint8Array(await response.arrayBuffer());
  return crypto.subtle.decrypt({
    name: 'AES-GCM', iv: blob.subarray(0, 12), additionalData: interviewCodec.encode(label)
  }, key, blob.subarray(12));
}
async function getInterviewObject(route, name, label) {
  if (!/^[a-f0-9]{64}\.bin$/.test(name)) throw new Error('Invalid asset');
  const response = await fetch(new URL('/objects/' + name, route.origin), {
    headers: {Authorization: 'Bearer ' + route.token}, cache: 'no-store', mode: 'cors',
    credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer'
  });
  return openInterviewEnvelope(route.key, response, label);
}
async function openInterviewRoute(session) {
  const response = await fetch(new URL('interview/route.bin', root), {cache: 'no-store'});
  const payload = await openInterviewEnvelope(session.aes, response, 'external-interview');
  const route = JSON.parse(new TextDecoder().decode(payload));
  const endpoint = new URL(route.origin);
  const local = ['127.0.0.1','localhost'].includes(root.hostname) &&
    endpoint.protocol === 'http:' && endpoint.hostname === '127.0.0.1';
  if (endpoint.origin !== route.origin ||
      !(local || (endpoint.protocol === 'https:' && endpoint.hostname.endsWith('.workers.dev')))) {
    throw new Error('Invalid asset origin');
  }
  route.key = await crypto.subtle.importKey('raw', Uint8Array.from(atob(route.key), c => c.charCodeAt(0)),
    'AES-GCM', false, ['decrypt']);
  const listing = await getInterviewObject(route, route.manifest, 'files');
  route.list = JSON.parse(new TextDecoder().decode(listing));
  return route;
}
function interviewRange(value, size) {
  if (!value) return [0, size - 1];
  const m = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!m || (!m[1] && !m[2])) return null;
  const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= size) return null;
  return [start, end];
}
async function serveInterview(request, path, session) {
  if (!session.interview) session.interview = openInterviewRoute(session).catch(error => {
    delete session.interview;
    throw error;
  });
  const route = await session.interview;
  const row = Object.hasOwn(route.list.files, path) && route.list.files[path];
  if (!row) return new Response('File unavailable.', {status: 404});
  const [type, size, names] = row;
  const range = request.headers.get('Range');
  const window = interviewRange(range, size);
  const headers = {'Content-Type': type, 'Cache-Control': 'private, no-store', 'X-Private-View': '1',
    'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff'};
  if (!window) {
    headers['Content-Range'] = 'bytes */' + size;
    return new Response(null, {status: 416, headers});
  }
  const [start, end] = window;
  const length = end - start + 1;
  headers['Content-Length'] = String(length);
  if (range) headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size;
  const options = {headers, status: range ? 206 : 200};
  if (request.method === 'HEAD' || !length) return new Response(null, options);
  const block = route.list.block;
  let chunk = Math.floor(start / block);
  let cancelled = false;
  return new Response(new ReadableStream({
    async pull(controller) {
      const offset = chunk * block;
      const bytes = await getInterviewObject(route, names[chunk], path + ':' + chunk);
      if (cancelled) return;
      controller.enqueue(new Uint8Array(bytes).subarray(Math.max(0, start - offset), end - offset + 1));
      if (++chunk > Math.floor(end / block)) controller.close();
    },
    cancel() { cancelled = true; }
  }), options);
}
