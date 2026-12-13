// GET /api/reenviar-capi → reenvía a la API de conversiones de Meta los registros que no le llegaron.
// Uso de una sola vez: el 04/12/26 la campaña corrió desde la 01:00 sin META_PIXEL_ID en Vercel,
// así que ni el pixel ni el servidor le mandaron a Meta los Lead / LeadCalificado de esas horas.
//
// Clave: RESULTADOS_KEY, en el header x-dash-key o en ?clave=... (para abrirlo desde el navegador).
// Sin &enviar=1 es solo vista previa: muestra qué se mandaría y no manda nada.
//
// Parámetros (opcionales):
//   desde, hasta   Rango de registro (ISO). Default: el 04/12 desde la 01:00 hasta las 10:45 (ARG).
//   enviar=1       Manda de verdad.
//   organicos=1    Incluye registros sin UTM ni fbc (por default se saltean: son las pruebas del equipo).
//   forzar=1       Vuelve a mandar los que ya se reenviaron.
//
// Es seguro repetirlo: cada evento sale con el mismo event_id que usó la landing al registrarse
// (tracking.event_id y event_id + "_q"), así que si Meta ya lo tenía, lo deduplica y no lo cuenta dos veces.
// Solo van los registros completos (los que contestaron la pregunta), igual que en el registro normal.
// Lo enviado queda marcado en leads.tracking.capi_reenviado.
const crypto = require("crypto");
const supabase = require("./_lib/supabase");
const { sinAcceso } = require("./_lib/equipo");

const META_API_VERSION = process.env.META_API_VERSION || "v23.0";
const DESDE = "2026-12-04T04:00:00Z"; // 01:00 ARG: arranque de la campaña
const HASTA = "2026-12-04T13:45:00Z"; // 10:45 ARG: antes de las pruebas con todo andando
const SIETE_DIAS = 7 * 24 * 3600;

function sha(v) { return v ? [crypto.createHash("sha256").update(v).digest("hex")] : undefined; }

// Misma normalización que api/register.js
function userData(l) {
  const t = l.tracking || {};
  const email = String(l.email || "").trim().toLowerCase();
  const phone = String(l.phone || "").replace(/\D/g, "");
  const partes = String(l.name || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const ud = {
    em: sha(email),
    ph: sha(phone),
    fn: sha(partes[0] || ""),
    ln: sha(partes.slice(1).join(" ")),
    external_id: sha(email),
    client_ip_address: t.ip || undefined,
    client_user_agent: t.ua || undefined,
    fbp: t.fbp || undefined,
    fbc: t.fbc || undefined
  };
  Object.keys(ud).forEach(function (k) { if (ud[k] === undefined) delete ud[k]; });
  return ud;
}

function eventos(l, ahora) {
  const t = l.tracking || {};
  const eventId = t.event_id || ("reenvio_" + l.id);
  let cuando = Math.floor(new Date(l.created_at).getTime() / 1000);
  if (!(cuando > 0) || cuando > ahora) cuando = ahora;
  if (cuando < ahora - SIETE_DIAS + 60) return null; // Meta rechaza eventos de más de 7 días
  const base = {
    event_time: cuando,
    action_source: "website",
    event_source_url: l.page || t.page || undefined,
    user_data: userData(l),
    custom_data: l.ventas_dia ? { content_name: String(l.ventas_dia) } : undefined
  };
  const out = [Object.assign({ event_name: "Lead", event_id: eventId }, base)];
  if (l.calificado) out.push(Object.assign({ event_name: "LeadCalificado", event_id: eventId + "_q" }, base));
  return out;
}

function hora(iso) {
  return new Date(iso).toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

module.exports = async function handler(req, res) {
  const q = req.query || {};
  if (!req.headers["x-dash-key"] && q.clave) req.headers["x-dash-key"] = String(q.clave);
  if (sinAcceso(req, res, "RESULTADOS_KEY")) return;

  const pixel = (process.env.META_PIXEL_ID || "").trim();
  const token = (process.env.META_CAPI_TOKEN || "").trim();
  const enviar = q.enviar === "1";
  if (enviar && (!pixel || !token)) return res.status(500).json({ ok: false, error: "Falta META_PIXEL_ID o META_CAPI_TOKEN en Vercel" });

  const desde = new Date(q.desde || DESDE), hasta = new Date(q.hasta || HASTA);
  if (isNaN(desde) || isNaN(hasta)) return res.status(400).json({ ok: false, error: "desde / hasta inválidos (formato ISO)" });

  let leads;
  try {
    leads = await supabase.selectAll("leads", "select=*&completo=is.true" +
      "&created_at=gte." + encodeURIComponent(desde.toISOString()) +
      "&created_at=lte." + encodeURIComponent(hasta.toISOString()) + "&order=created_at.asc");
  } catch (e) {
    return res.status(500).json({ ok: false, error: e.message });
  }

  const ahora = Math.floor(Date.now() / 1000);
  const lista = [], data = [], aMarcar = [];
  leads.forEach(function (l) {
    const t = l.tracking || {};
    const fila = { nombre: String(l.name || "").split(/\s+/)[0], hora: hora(l.created_at), calificado: !!l.calificado,
      anuncio: t.utm_term || "", fbc: !!t.fbc };
    if (!q.organicos && !t.utm_source && !t.fbc) { fila.estado = "salteado: sin UTM ni fbc (prueba u orgánico)"; lista.push(fila); return; }
    if (t.capi_reenviado && q.forzar !== "1") { fila.estado = "ya reenviado " + hora(t.capi_reenviado); lista.push(fila); return; }
    const evs = eventos(l, ahora);
    if (!evs) { fila.estado = "salteado: tiene más de 7 días"; lista.push(fila); return; }
    fila.eventos = evs.map(function (e) { return e.event_name; });
    fila.estado = enviar ? "enviado" : "se enviaría";
    lista.push(fila);
    data.push.apply(data, evs);
    aMarcar.push(l);
  });

  const resumen = { ok: true, modo: enviar ? "envío" : "vista previa (agregá &enviar=1 para mandar)",
    rango: hora(desde.toISOString()) + " a " + hora(hasta.toISOString()),
    registros: lista.length, a_enviar: aMarcar.length, eventos: data.length,
    test_event_code: process.env.META_TEST_EVENT_CODE ? "SÍ (van a Probar eventos, no cuentan para los anuncios)" : "no",
    detalle: lista };
  if (!enviar || !data.length) return res.status(200).json(resumen);

  const payload = { data: data };
  if (process.env.META_TEST_EVENT_CODE) payload.test_event_code = process.env.META_TEST_EVENT_CODE.trim();
  let meta;
  try {
    const r = await fetch("https://graph.facebook.com/" + META_API_VERSION + "/" + encodeURIComponent(pixel) +
      "/events?access_token=" + encodeURIComponent(token), {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(10000)
    });
    meta = await r.json().catch(function () { return {}; });
    if (!r.ok || meta.error) return res.status(502).json(Object.assign(resumen, { ok: false, error: (meta.error && meta.error.message) || ("HTTP " + r.status) }));
  } catch (e) {
    return res.status(502).json(Object.assign(resumen, { ok: false, error: e.message }));
  }

  const enviadoEn = new Date().toISOString();
  const fallidos = [];
  for (const l of aMarcar) {
    try {
      await supabase.patch("leads", "id=eq." + encodeURIComponent(l.id),
        { tracking: Object.assign({}, l.tracking || {}, { capi_reenviado: enviadoEn }) });
    } catch (e) { fallidos.push(l.id); console.error("reenviar-capi marcar " + l.id + ":", e.message); }
  }
  return res.status(200).json(Object.assign(resumen, { meta: { events_received: meta.events_received, fbtrace_id: meta.fbtrace_id },
    sin_marcar: fallidos.length ? fallidos : undefined }));
};
