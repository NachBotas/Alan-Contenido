// P3 al War Room: los que no pasaron el corte de la pregunta de calificación pero después
// mostraron interés (ej. en el chat de WhatsApp). GHL les pone la etiqueta P3.TAG de marca.js.
//
// Lo llama un workflow de GHL ("P3 al War Room"): disparador "Etiqueta agregada:
// <P3.TAG>" → acción Webhook (POST) a https://<DOMINIO>/api/p3.
// Para los que ya tenían la etiqueta: se los suma a mano a ese mismo workflow.
//
// No lleva clave: el endpoint solo usa el id del contacto, lo busca en GHL con el
// token del servidor y lo carga únicamente si de verdad tiene la etiqueta.
// Si el lead ya está en el War Room (por ejemplo, un P1 o P2), no se toca.
//
// Variables de entorno: las mismas del registro (GHL_API_TOKEN, GHL_LOCATION_ID,
// SUPABASE_URL, SUPABASE_SERVICE_KEY, DISCORD_WEBHOOK_URL).
//   P3_TAG  Opcional. Etiqueta que marca a un P3. Default: P3.TAG de marca.js.
const supabase = require("./_lib/supabase");
const marca = require("./_lib/marca");

const GHL_BASE = "https://services.leadconnectorhq.com";

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Solo POST" });
  }
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  body = body || {};
  const contactId = String(
    body.contact_id || body.contactId || (body.contact && body.contact.id) || body.id ||
    (req.query && req.query.contact_id) || ""
  ).trim();
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(contactId)) {
    return res.status(400).json({ ok: false, error: "Falta el id del contacto" });
  }

  const token = (process.env.GHL_API_TOKEN || "").trim();
  const locationId = (process.env.GHL_LOCATION_ID || "").trim();
  if (!token || !locationId || !supabase.config()) {
    return res.status(500).json({ ok: false, error: "Falta la configuración de GHL o de Supabase" });
  }
  const tag = (process.env.P3_TAG || marca.P3.TAG).trim().toLowerCase();

  try {
    const c = await contactoGhl(token, contactId);
    if (!c || (c.locationId && c.locationId !== locationId)) {
      return res.status(404).json({ ok: false, error: "No existe el contacto" });
    }
    const tags = (c.tags || []).map(function (x) { return String(x).toLowerCase(); });
    if (tags.indexOf(tag) === -1) {
      return res.status(200).json({ ok: true, cargado: false, motivo: "No tiene la etiqueta " + tag });
    }

    const email = String(c.email || "").trim().toLowerCase() || ("ghl-" + contactId.toLowerCase() + "@sin-email.local");
    const nombre = [c.firstName, c.lastName].filter(Boolean).join(" ").trim() || c.contactName || c.name || email;
    const ahora = new Date().toISOString();

    // Lo que dejó en la landing: su respuesta y de qué anuncio vino.
    const prev = await supabase.rest("GET", "leads?select=ventas_dia,tracking,phone&email=eq." + encodeURIComponent(email));
    const lead = (prev && prev[0]) || {};
    const tracking = Object.assign({}, lead.tracking || {}, {
      p3: { detalle: marca.P3.DETALLE, origen: marca.P3.ORIGEN, ghl_id: contactId, at: ahora }
    });

    const nuevos = await supabase.upsert("pipeline", [{
      name: nombre,
      email: email,
      phone: c.phone || lead.phone || null,
      ventas_dia: lead.ventas_dia || null,
      tracking: tracking
    }], "email", "ignore", true);

    if (!nuevos || !nuevos.length) {
      return res.status(200).json({ ok: true, cargado: false, motivo: "Ya estaba en el War Room" });
    }
    await avisarDiscord(nuevos[0], req).catch(function (e) { console.error("Discord:", e.message); });
    return res.status(200).json({ ok: true, cargado: true });
  } catch (e) {
    console.error("P3:", e.message);
    return res.status(502).json({ ok: false, error: "No se pudo cargar el P3" });
  }
};

async function contactoGhl(token, id) {
  const r = await fetch(GHL_BASE + "/contacts/" + encodeURIComponent(id), {
    headers: { Authorization: "Bearer " + token, Version: "2021-07-28", Accept: "application/json" },
    signal: AbortSignal.timeout(6000)
  });
  if (r.status === 404 || r.status === 400) return null;
  const text = await r.text().catch(function () { return ""; });
  if (!r.ok) throw new Error("GET /contacts → HTTP " + r.status + " " + text.slice(0, 300));
  try { return (JSON.parse(text) || {}).contact || null; } catch (e) { return null; }
}

async function avisarDiscord(lead, req) {
  const url = (process.env.DISCORD_WEBHOOK_URL || "").trim();
  if (!url) return;
  const t = lead.tracking || {};
  const origen = t.utm_content ? (/^\d{6,}$/.test(t.utm_content) ? "anuncio " : "") + t.utm_content + (t.utm_campaign ? " (" + t.utm_campaign + ")" : "")
    : (t.utm_source || "sin pauta o sin dato");
  const host = (req && req.headers && req.headers.host) || marca.DOMINIO;
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content: "⚪ P3 · **Nuevo P3 sin asignar:** " + lead.name + " · " + (lead.ventas_dia || "respuesta sin dato") +
        " · " + marca.P3.DETALLE + " · vino de " + origen + "\n👉 https://" + host + "/warroom",
      allowed_mentions: { parse: [] }
    }),
    signal: AbortSignal.timeout(5000)
  });
  if (!r.ok) throw new Error("HTTP " + r.status);
}
