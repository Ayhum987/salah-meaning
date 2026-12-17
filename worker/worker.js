// Salah Meaning helper (Cloudflare Worker).
// Takes a short voice clip from the glasses app and asks OpenAI to turn it into text.
// Your OpenAI key is stored in Cloudflare as a secret named OPENAI_API_KEY, never in the app.

const ALLOWED_ORIGINS = ['https://ayhum987.github.io'];
const MAX_BYTES = 1_500_000; // about 45 seconds of audio
const MODEL = 'whisper-1';

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

function json(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = corsHeaders(origin);
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method === 'GET' && url.pathname === '/') return json({ ok: true, key: Boolean(env.OPENAI_API_KEY) }, 200, headers);
    if (request.method !== 'POST') return json({ error: 'Not found' }, 404, headers);
    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: 'Not allowed' }, 403, headers);

    const mode = url.pathname === '/transcribe' ? 'transcriptions' : url.pathname === '/translate' ? 'translations' : null;
    if (!mode) return json({ error: 'Not found' }, 404, headers);
    if (!env.OPENAI_API_KEY) return json({ error: 'The OpenAI key is not set up yet' }, 500, headers);

    const audio = await request.arrayBuffer();
    if (!audio.byteLength || audio.byteLength > MAX_BYTES) return json({ error: 'Clip is empty or too long' }, 413, headers);

    const form = new FormData();
    form.append('file', new Blob([audio], { type: 'audio/wav' }), 'clip.wav');
    form.append('model', MODEL);
    form.append('response_format', 'json');
    form.append('temperature', '0');
    if (mode === 'transcriptions') {
      form.append('language', 'ar');
      const prompt = (url.searchParams.get('prompt') || '').slice(0, 200);
      if (prompt) form.append('prompt', prompt);
    }

    const upstream = await fetch('https://api.openai.com/v1/audio/' + mode, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.OPENAI_API_KEY },
      body: form,
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = (data && data.error && data.error.message) || 'OpenAI error ' + upstream.status;
      return json({ error: message }, 502, headers);
    }
    return json({ text: data.text || '' }, 200, headers);
  },
};
