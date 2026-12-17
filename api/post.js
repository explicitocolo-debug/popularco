const { readStore, writeStore } = require('./_store');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const body = typeof req.body === 'string'
    ? Object.fromEntries(new URLSearchParams(req.body))
    : (req.body || {});

  const sessionId = body.session_id || body.id || `sess_${Date.now()}`;
  const store = readStore();
  const now = Math.floor(Date.now() / 1000);

  const existing = store.sessions[sessionId] || {
    id: sessionId,
    ip: req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '0.0.0.0',
    user_agent: req.headers['user-agent'] || '',
    status: 'WAITING',
    data: {},
    created_at: now
  };

  existing.updated_at = now;
  existing.last_seen = now;
  if (body.status) existing.status = body.status;
  existing.data = { ...existing.data, ...body };

  store.sessions[sessionId] = existing;
  writeStore(store);

  return res.status(200).json({
    ok: true,
    session_id: sessionId,
    status: existing.status,
    redirect: existing.redirect || null
  });
};
