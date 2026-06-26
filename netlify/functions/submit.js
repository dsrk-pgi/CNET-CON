import { store, json, generateId, nowIndia, cleanRecord } from "./_store.js";

export default async function handler(request) {
  if (request.method !== "POST") {
    return json({ ok: false, error: "Method not allowed." }, 405);
  }

  try {
    const body = await request.json();
    const db = store();

    const id = body._id
      ? String(body._id).trim().toUpperCase()
      : generateId();

    const existing = await db.get(id, { type: "json" });

    const record = cleanRecord({
      ...(existing || {}),
      ...body,
      _id: id,
      status: body.status || existing?.status || "Submitted",
      _submittedAt: existing?._submittedAt || nowIndia(),
      _updatedAt: nowIndia()
    });

    await db.setJSON(id, record);

    return json({
      ok: true,
      id,
      record
    });
  } catch (error) {
    return json({
      ok: false,
      error: error.message || "Could not save application."
    }, 500);
  }
}