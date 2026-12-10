function jsonResponse(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status: status,
    headers: {
      "Access-Control-Allow-Origin": origin || "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (request.method === "OPTIONS") return jsonResponse({}, 200, origin);
    if (new URL(request.url).pathname !== "/view") return jsonResponse({ error: "Not found" }, 404, origin);
    if (request.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405, origin);

    try {
      await env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS site_counter (id INTEGER PRIMARY KEY CHECK (id = 1), page_views INTEGER NOT NULL DEFAULT 0)"
      ).run();
      const results = await env.DB.batch([
        env.DB.prepare("INSERT OR IGNORE INTO site_counter (id, page_views) VALUES (1, 0)"),
        env.DB.prepare("UPDATE site_counter SET page_views = page_views + 1 WHERE id = 1"),
        env.DB.prepare("SELECT page_views FROM site_counter WHERE id = 1")
      ]);
      return jsonResponse({ pageViews: results[2].results[0].page_views }, 200, origin);
    } catch (error) {
      console.error("Page-view counter failed:", error);
      return jsonResponse({ error: "Counter storage unavailable" }, 503, origin);
    }
  }
};
