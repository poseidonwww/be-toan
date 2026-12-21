// API đồng bộ tiến độ và ảnh nền giữa các máy. Trang (public/index.html) do Cloudflare phục vụ trực tiếp.
const H = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,PUT,OPTIONS',
  'access-control-allow-headers': 'content-type',
};

async function store(req, env, key, maxLen, valid) {
  if (req.method === 'GET') {
    return new Response((await env.KV.get(key.k)) || key.empty, {
      headers: { ...H, 'content-type': key.type, 'cache-control': 'no-store' },
    });
  }
  if (req.method === 'PUT') {
    const t = await req.text();
    if (t.length > maxLen) return new Response('too big', { status: 413, headers: H });
    if (!valid(t)) return new Response('bad', { status: 400, headers: H });
    await env.KV.put(key.k, t);
    return new Response('ok', { headers: H });
  }
  return new Response('method not allowed', { status: 405, headers: H });
}

const isJson = (t) => { try { JSON.parse(t); return true; } catch { return false; } };

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });

    const s = u.pathname.match(/^\/api\/s\/([A-Z0-9]{6,8})$/);
    if (s) return store(req, env, { k: 's:' + s[1], empty: '{}', type: 'application/json' }, 2e6, isJson);

    const bg = u.pathname.match(/^\/api\/bg\/([A-Z0-9]{6,8})$/);
    if (bg) return store(req, env, { k: 'bg:' + bg[1], empty: '', type: 'text/plain' }, 3e6,
      (t) => t === 'none' || t.startsWith('data:image/'));

    const im = u.pathname.match(/^\/api\/im\/([A-Z0-9]{6,8})\/([a-z0-9]{1,12})$/);
    if (im) return store(req, env, { k: 'im:' + im[1] + ':' + im[2], empty: '', type: 'text/plain' }, 1e6,
      (t) => t === 'none' || t.startsWith('data:image/'));

    return new Response('Not found', { status: 404 });
  },
};
