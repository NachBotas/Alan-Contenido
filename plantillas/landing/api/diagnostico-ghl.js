// GET /api/diagnostico-ghl → compara los registros guardados en la base (Supabase)
// con los contactos de GHL, para ver quién se registró y no llegó a GHL o llegó sin
// la etiqueta de registro. Solo lee: no cambia nada en ningún lado.
// Clave: header x-dash-key con RESULTADOS_KEY (la misma de /resultados).
const supabase = require("./_lib/supabase");
const { sinAcceso } = require("./_lib/equipo");
const marca = require("./_lib/marca");

const GHL_BASE = "https://services.leadconnectorhq.com";

function diaArg(iso) {
  return new Date(new Date(iso).getTime() - 3 * 3600e3).toISOString().slice(0, 10);
}
function horaArg(iso) {
  return new Date(new Date(iso).getTime() - 3 * 3600e3).toISOString().slice(0, 13).replace("T", " ") + " hs";
}
function tel(p) {
  const d = String(p || "").replace(/\D/g, "");
  return d.length >= 8 ? d.slice(-10) : "";
}

async function contactosGhl(token, locationId) {
  const out = [];
  let after = null, afterId = null;
  for (let page = 0; page < 200; page++) {
    let url = GHL_BASE + "/contacts/?locationId=" + encodeURIComponent(locationId) + "&limit=100";
    if (afterId) url += "&startAfterId=" + encodeURIComponent(afterId) + "&startAfter=" + encodeURIComponent(after);
    const r = await fetch(url, {
      headers: { Authorization: "Bearer " + token, Version: "2021-07-28", Accept: "application/json" },
      signal: AbortSignal.timeout(10000)
    });
    const text = await r.text().catch(function () { return ""; });
    if (!r.ok) throw new Error("GHL GET /contacts → HTTP " + r.status + " " + text.slice(0, 300));
    const j = JSON.parse(text || "{}");
    const lote = j.contacts || [];
    out.push.apply(out, lote);
    const m = j.meta || {};
    if (lote.length < 100 || !m.startAfterId) break;
    afterId = m.startAfterId; after = m.startAfter;
  }
  return out;
}

module.exports = async function handler(req, res) {
  if (sinAcceso(req, res, "RESULTADOS_KEY")) return;
  if (req.method !== "GET") return res.status(405).json({ ok: false, error: "Solo GET" });
  const token = (process.env.GHL_API_TOKEN || "").trim();
  const locationId = (process.env.GHL_LOCATION_ID || "").trim();
  if (!token || !locationId) return res.status(500).json({ ok: false, error: "Faltan GHL_API_TOKEN o GHL_LOCATION_ID en Vercel" });
  const tagReg = marca.tagRegistrado().toLowerCase();
  const tagIncompleto = marca.GHL.TAG_INCOMPLETO.toLowerCase();

  try {
    const [leads, contactos] = await Promise.all([
      supabase.selectAll("leads", "select=created_at,name,email,phone,completo,calificado,ventas_dia&order=created_at.asc"),
      contactosGhl(token, locationId)
    ]);

    const porMail = {}, porTel = {};
    contactos.forEach(function (c) {
      const tags = (c.tags || []).map(function (t) { return String(t).toLowerCase(); });
      const item = { tags: tags };
      if (c.email) porMail[String(c.email).trim().toLowerCase()] = item;
      const t = tel(c.phone);
      if (t) porTel[t] = item;
    });

    // Contactos de GHL que no vienen de la landing (sin registrado ni incompleto): de dónde salieron
    const otros = contactos.filter(function (c) {
      const tags = (c.tags || []).map(function (x) { return String(x).toLowerCase(); });
      return tags.indexOf(tagReg) === -1 && tags.indexOf(tagIncompleto) === -1;
    });
    const top = function (arr, fn, n) {
      const m = {};
      arr.forEach(function (c) { [].concat(fn(c)).forEach(function (k) { k = k || "(vacío)"; m[k] = (m[k] || 0) + 1; }); });
      const o = {};
      Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).slice(0, n).forEach(function (k) { o[k] = m[k]; });
      return o;
    };
    const otrosGhl = {
      total: otros.length,
      por_origen: top(otros, function (c) { return c.source || (c.attributionSource && (c.attributionSource.medium || c.attributionSource.sessionSource)) || ""; }, 15),
      por_dia_de_alta: top(otros, function (c) { return c.dateAdded ? diaArg(c.dateAdded) : ""; }, 40),
      etiquetas_mas_comunes: top(otros, function (c) { return (c.tags && c.tags.length) ? c.tags : ["(sin etiquetas)"]; }, 20),
      con_telefono: otros.filter(function (c) { return !!c.phone; }).length,
      con_mail: otros.filter(function (c) { return !!c.email; }).length
    };

    const completos = leads.filter(function (l) { return l.completo; });
    const faltan = [], sinEtiqueta = [];
    let conEtiqueta = 0, porTelefono = 0;
    completos.forEach(function (l) {
      let c = porMail[String(l.email || "").toLowerCase()];
      if (!c && tel(l.phone)) { c = porTel[tel(l.phone)]; if (c) porTelefono++; }
      const fila = { fecha: l.created_at, nombre: l.name, email: l.email, telefono: l.phone, respuesta: l.ventas_dia, calificado: !!l.calificado };
      if (!c) faltan.push(fila);
      else if (c.tags.indexOf(tagReg) === -1) sinEtiqueta.push(Object.assign(fila, { etiquetas: c.tags.join(", ") }));
      else conEtiqueta++;
    });

    const contar = function (filas, fn) {
      const m = {};
      filas.forEach(function (f) { const k = fn(f.fecha); m[k] = (m[k] || 0) + 1; });
      return m;
    };
    const ultimoDia = faltan.length ? diaArg(faltan[faltan.length - 1].fecha) : null;

    return res.status(200).json({
      ok: true,
      base: { registros_completos: completos.length, incompletos: leads.length - completos.length },
      ghl: { contactos_totales: contactos.length },
      otros_ghl: otrosGhl,
      cruce: {
        en_ghl_con_etiqueta: conEtiqueta,
        en_ghl_sin_etiqueta: sinEtiqueta.length,
        no_estan_en_ghl: faltan.length,
        encontrados_por_telefono: porTelefono
      },
      faltan_por_dia: contar(faltan, diaArg),
      faltan_por_hora_ultimo_dia: ultimoDia ? contar(faltan.filter(function (f) { return diaArg(f.fecha) === ultimoDia; }), horaArg) : {},
      sin_etiqueta_por_dia: contar(sinEtiqueta, diaArg),
      faltan: faltan.slice(-300).reverse(),
      sin_etiqueta: sinEtiqueta.slice(-300).reverse()
    });
  } catch (e) {
    console.error("Diagnóstico GHL:", e.message);
    return res.status(502).json({ ok: false, error: e.message.slice(0, 400) });
  }
};
