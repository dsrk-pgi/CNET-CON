import { getStore } from "@netlify/blobs";

export function store() {
  return getStore("cnet-applications");
}

export function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json"
    }
  });
}

export function generateId() {
  const part = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `CNET${part}${rand}`;
}

export function nowIndia() {
  return new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour12: true
  });
}

export function cleanRecord(record) {
  const out = { ...record };

  delete out.password;
  delete out.confirm_password;

  Object.keys(out).forEach(k => {
    if (typeof out[k] === "string") out[k] = out[k].trim();
  });

  return out;
}

export function requireAdmin(request) {
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected) {
    return {
      ok: false,
      response: json({ ok: false, error: "ADMIN_PASSWORD is not configured in Netlify." }, 500)
    };
  }

  const received = request.headers.get("x-admin-password");

  if (received !== expected) {
    return {
      ok: false,
      response: json({ ok: false, error: "Unauthorized." }, 401)
    };
  }

  return { ok: true };
}