import { store, json } from "./_store.js";

export default async function handler(request) {
  if (request.method !== "GET") {
    return json({ ok: false, error: "Method not allowed." }, 405);
  }

  try {
    const url = new URL(request.url);
    const id = String(url.searchParams.get("id") || "").trim().toUpperCase();

    if (!id) {
      return json({ ok: false, error: "Application ID is required." }, 400);
    }

    const record = await store().get(id, { type: "json" });

    if (!record) {
      return json({ ok: false, error: "No application found with this ID." }, 404);
    }

    return json({ ok: true, record });
  } catch (error) {
    return json({
      ok: false,
      error: error.message || "Could not load application."
    }, 500);
  }
}