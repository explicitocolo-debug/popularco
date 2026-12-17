const { readStore, writeStore } = require('./_store');

module.exports = async function handler(req, res) {
  const store = readStore();
  const now = Math.floor(Date.now() / 1000);

  if (req.method === 'GET') {
    const clients = Object.values(store.sessions).map((s) => ({
      ...s,
      is_online: now - (s.last_seen || s.updated_at || 0) <= 45
    }));
    return res.status(200).json({ ok: true, clients });
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string'
      ? Object.fromEntries(new URLSearchParams(req.body))
      : (req.body || {});

    const { action, id, status } = body;
    if (id && store.sessions[id]) {
      if (action === 'set_status' && status) {
        store.sessions[id].status = status;
        store.sessions[id].updated_at = now;
      } else if (action === 'delete') {
        delete store.sessions[id];
      }
      writeStore(store);
    }
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
};
