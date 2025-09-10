// Vercel Node.js Serverless Function
// Endpoint: /api/crm/leads/upsert (with vercel.json, also available at /crm/leads/upsert)
// Auth: Bearer token via Authorization header; value must match process.env.CRM_TOKEN
// Status: returns 201 { id, status } on success
module.exports = async (req, res) => {
  // Only allow POST
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Check Authorization header: "Bearer <token>"
  const auth = req.headers.authorization || '';
  const expected = `Bearer ${process.env.CRM_TOKEN}`;
  if (!process.env.CRM_TOKEN) {
    // Misconfiguration safeguard
    return res.status(500).json({ error: 'Server misconfigured: CRM_TOKEN not set' });
  }
  if (auth !== expected) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Parse body safely (Vercel usually parses JSON for Node functions, but we guard just in case)
  let body = req.body;
  if (!body) {
    try {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const raw = Buffer.concat(chunks).toString('utf8') || '{}';
      body = JSON.parse(raw);
    } catch (e) {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
  } else if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
  }

  try {
    const {
      first_name, last_name, email, phone,
      company, role, industry, website,
      source_channel, service, problem,
      budget, company_size, timeline, lead_score
    } = body || {};

    if (!email) {
      return res.status(400).json({ error: 'email is required' });
    }

    // TODO: Replace this section with your real CRM upsert (HubSpot, Salesforce, etc.).
    // Example outline:
    // const existing = await findLeadByEmail(email)
    // if (existing) { await updateLead(existing.id, body); status = 'updated'; id = existing.id; }
    // else { id = await createLead(body); status = 'created'; }

    // Simulated ID so you can test Voiceflow end-to-end today:
    const id = `lead_${Math.random().toString(36).slice(2, 10)}`;
    const status = 'created';

    return res.status(201).json({ id, status });
  } catch (err) {
    console.error('Upsert error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};
