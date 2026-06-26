import { store, json, requireAdmin, nowIndia } from "./_store.js";

export default async function handler(request) {
  const auth = requireAdmin(request);
  if (!auth.ok) return auth.response;

  const db = store();
  const url = new URL(request.url);
  const action = url.searchParams.get("action") || "list";

  try {
    if (action === "list") {
      const list = await db.list();
      const records = [];

      for (const blob of list.blobs) {
        const record = await db.get(blob.key, { type: "json" });
        if (record) records.push(record);
      }

      records.sort((a, b) => String(b._updatedAt || "").localeCompare(String(a._updatedAt || "")));

      return json({ ok: true, records });
    }

    if (action.startsWith("get")) {
      const id = String(url.searchParams.get("id") || "").trim().toUpperCase();

      if (!id) {
        return json({ ok: false, error: "Application ID is required." }, 400);
      }

      const record = await db.get(id, { type: "json" });

      if (!record) {
        return json({ ok: false, error: "Application not found." }, 404);
      }

      return json({ ok: true, record });
    }

    if (action === "status") {
      if (request.method !== "POST") {
        return json({ ok: false, error: "Method not allowed." }, 405);
      }

      const body = await request.json();
      const id = String(body.id || "").trim().toUpperCase();

      if (!id) {
        return json({ ok: false, error: "Application ID is required." }, 400);
      }

      const record = await db.get(id, { type: "json" });

      if (!record) {
        return json({ ok: false, error: "Application not found." }, 404);
      }

      const updated = {
        ...record,
        status: body.status || record.status || "Submitted",
        admin_notes: body.admin_notes || "",
        _adminUpdatedAt: nowIndia()
      };

      await db.setJSON(id, updated);

      return json({ ok: true, record: updated });
    }

    if (action === "delete") {
      if (request.method !== "POST") {
        return json({ ok: false, error: "Method not allowed." }, 405);
      }

      const body = await request.json();
      const id = String(body.id || "").trim().toUpperCase();

      if (!id) {
        return json({ ok: false, error: "Application ID is required." }, 400);
      }

      await db.delete(id);

      return json({ ok: true });
    }

    return json({ ok: false, error: "Unknown admin action." }, 400);
  } catch (error) {
    return json({
      ok: false,
      error: error.message || "Admin request failed."
    }, 500);
  }
}