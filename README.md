# Orbyth CRM Upsert API (Serverless, Node.js on Vercel)

This is a tiny, secure endpoint you can deploy to **api.orbyth.com** so Voiceflow can upsert leads.

- Endpoint: `POST https://api.orbyth.com/api/crm/leads/upsert`
- Auth: `Authorization: Bearer <CRM_TOKEN>`
- Body: JSON with lead fields (email required)
- Response: `201 { "id": "lead_XXXX", "status": "created" }`

It also includes a `vercel.json` so you can call **without** `/api`:
- `POST https://api.orbyth.com/crm/leads/upsert` → rewrites to `/api/crm/leads/upsert`

---

## 1) Deploy to Vercel

1. Create a GitHub repo and push this folder.
2. Go to https://vercel.com → **New Project** → Import your repo.
3. Use defaults (Framework: “Other / Node.js”).

## 2) Add your secret token

In your Vercel project:
- **Settings → Environment Variables → Add**
  - **Name:** `CRM_TOKEN`
  - **Value:** a long random string (keep it secret)
- Redeploy.

## 3) Put it on your domain `api.orbyth.com`

- Vercel Project → **Settings → Domains → Add** → `api.orbyth.com`
- DNS: create a **CNAME** record:
  - **Name/Host:** `api`
  - **Target:** the Vercel CNAME value they show (e.g., `cname.vercel-dns.com`)
- Wait a few minutes for DNS to propagate. HTTPS is automatic.

## 4) Test the API

Replace `YOUR_SECRET_TOKEN` with the value you set in Vercel:

```bash
curl -X POST "https://api.orbyth.com/api/crm/leads/upsert"     -H "Authorization: Bearer YOUR_SECRET_TOKEN"     -H "Content-Type: application/json"     -d '{ "email": "alex@acme.com", "first_name": "Alex" }'
```

Expected:
```json
{ "id": "lead_xxxxxx", "status": "created" }
```

If you added the rewrite, this also works:
```bash
curl -X POST "https://api.orbyth.com/crm/leads/upsert"     -H "Authorization: Bearer YOUR_SECRET_TOKEN"     -H "Content-Type: application/json"     -d '{ "email": "alex@acme.com", "first_name": "Alex" }'
```

## 5) Connect Voiceflow

**API Block config**

- Method: `POST`
- URL: `https://api.orbyth.com/api/crm/leads/upsert` (or `/crm/leads/upsert` if using rewrite)
- Headers:
  - `Authorization: Bearer {{CRM_TOKEN}}`  ← add `CRM_TOKEN` as a Secret in Voiceflow
  - `Content-Type: application/json`
- Body (JSON):
```json
{
  "first_name": "{lead.first_name}",
  "last_name": "{lead.last_name}",
  "email": "{lead.email}",
  "phone": "{lead.phone}",
  "company": "{lead.company}",
  "role": "{lead.role}",
  "industry": "{lead.industry}",
  "website": "{lead.website}",
  "source_channel": "{channel.source}",
  "service": "{service.selected}",
  "problem": "{problem_statement}",
  "budget": "{qual.budget}",
  "company_size": "{qual.company_size}",
  "timeline": "{qual.timeline}",
  "lead_score": {lead_score}
}
```
- Capture response:
  - `id` → `lead.crm_id`
  - `status` → `crm_status`
- Failure path: enable and route to your error handler.

## 6) Replace the placeholder with a real CRM

In `api/crm/leads/upsert.js`, replace the TODO with calls to your vendor (HubSpot, Salesforce, etc.). Keep the same response shape so Voiceflow doesn’t need changes.

## Notes
- Do not log Authorization headers.
- Rotate `CRM_TOKEN` periodically.
- Consider handling retries with an `Idempotency-Key` header in the future.
