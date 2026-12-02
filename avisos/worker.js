// NOZ arquitectos · Enviador de notificaciones al celular (Cloudflare Worker).
// Recibe {ws, aviso} desde la app con el token de Google del usuario, lee el aviso y los
// celulares del destinatario en Firestore (con los permisos de ese usuario) y envía el push.
// Variables: VAPID_PUBLIC (texto), VAPID_PRIVATE (secreto, JWK), PROJECT_ID, ORIGIN.

const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
async function hmac(key, data) { const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC', k, data)); }

// Cifrado aes128gcm (RFC 8291)
async function encrypt(sub, text) {
  const uaPub = unb64u(sub.p256dh), authSecret = unb64u(sub.auth);
  const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, kp.privateKey, 256));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prkKey = await hmac(authSecret, shared);
  const ikm = await hmac(prkKey, cat(enc.encode('WebPush: info\0'), uaPub, asPub, new Uint8Array([1])));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, cat(enc.encode('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, cat(enc.encode('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(enc.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([65]), asPub, ct);
}

async function vapid(endpoint, env) {
  const aud = new URL(endpoint).origin;
  const h = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const p = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'mailto:info@nozarquitectos.com' })));
  const key = await crypto.subtle.importKey('jwk', JSON.parse(env.VAPID_PRIVATE), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(h + '.' + p));
  return `vapid t=${h}.${p}.${b64u(sig)}, k=${env.VAPID_PUBLIC}`;
}

const val = f => f && (f.stringValue ?? f.timestampValue ?? f.booleanValue ?? f.integerValue);

export default {
  async fetch(req, env) {
    const origin = env.ORIGIN || 'https://arqdbendezu-coder.github.io';
    const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    const out = (s, b) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return out(405, { error: 'método' });
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer /, '');
    let body; try { body = await req.json(); } catch { return out(400, { error: 'json' }); }
    if (!token || !/^[\w-]{1,80}$/.test(body.ws || '') || !/^[\w-]{1,80}$/.test(body.aviso || '')) return out(400, { error: 'datos' });

    const base = `https://firestore.googleapis.com/v1/projects/${env.PROJECT_ID || 'noz-arquitectos'}/databases/(default)/documents/workspaces/${body.ws}`;
    const auth = { Authorization: 'Bearer ' + token };
    // 1. El aviso (las reglas solo dejan leerlo a quien lo creó o lo recibe).
    const ar = await fetch(`${base}/avisos/${body.aviso}`, { headers: auth });
    if (!ar.ok) return out(403, { error: 'aviso' });
    const a = (await ar.json()).fields || {};
    if (Date.now() - Date.parse(val(a.fecha)) > 5 * 60 * 1000) return out(410, { error: 'aviso antiguo' });
    const para = val(a.para), texto = String(val(a.texto) || '').slice(0, 300);
    // 2. Los celulares del destinatario.
    const qr = await fetch(`${base}:runQuery`, { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'push' }], where: { fieldFilter: { field: { fieldPath: 'uid' }, op: 'EQUAL', value: { stringValue: para } } }, limit: 10 } }) });
    if (!qr.ok) return out(403, { error: 'push' });
    const subs = (await qr.json()).filter(r => r.document).map(r => ({ endpoint: val(r.document.fields.endpoint), p256dh: val(r.document.fields.p256dh), auth: val(r.document.fields.auth) }));
    // 3. Enviar.
    const payload = JSON.stringify({ titulo: 'NOZ arquitectos', texto, aviso: body.aviso });
    const res = await Promise.all(subs.filter(s => /^https:\/\//.test(s.endpoint || '')).map(async s => {
      try {
        const r = await fetch(s.endpoint, { method: 'POST', headers: { Authorization: await vapid(s.endpoint, env), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high' }, body: await encrypt(s, payload) });
        return r.status;
      } catch (e) { return 0; }
    }));
    return out(200, { enviados: res.filter(x => x >= 200 && x < 300).length, total: res.length });
  },
};
