const MODEL_MAP = {
  'techgeek-reasoning': process.env.DEEPSEEK_REASONING_MODEL || 'deepseek-reasoner',
  'techgeek-fast': process.env.DEEPSEEK_FAST_MODEL || 'deepseek-chat'
};

function jsonError(res, status, message, type = 'invalid_request_error') {
  return res.status(status).json({ error: { message, type } });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return jsonError(res, 405, 'Only POST is supported.', 'method_not_allowed');
  }

  const expectedKey = process.env.GATEWAY_API_KEY;
  const auth = req.headers.authorization || '';
  if (!expectedKey || auth !== `Bearer ${expectedKey}`) {
    return jsonError(res, 401, 'Invalid gateway credentials.', 'authentication_error');
  }

  if (!process.env.DEEPSEEK_API_KEY) {
    return jsonError(res, 503, 'DeepSeek provider is not configured.', 'configuration_error');
  }

  const body = req.body || {};
  const requestedModel = body.model || 'techgeek-reasoning';
  const providerModel = MODEL_MAP[requestedModel] || requestedModel;
  if (!body.messages || !Array.isArray(body.messages)) {
    return jsonError(res, 400, 'messages must be an array.');
  }

  const upstream = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ ...body, model: providerModel })
  });
  const text = await upstream.text();
  let payload;
  try { payload = JSON.parse(text); } catch { payload = { error: { message: text || 'Provider returned invalid JSON.' } }; }
  if (!upstream.ok) {
    return res.status(upstream.status).json(payload);
  }
  if (payload && payload.model) payload.model = requestedModel;
  return res.status(200).json(payload);
}
