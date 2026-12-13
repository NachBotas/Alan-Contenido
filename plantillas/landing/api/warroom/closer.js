// POST /api/warroom/closer → acciones del panel closer. Header x-dash-key (DASH_KEY).
// Body: { accion, closer, id, ... }. Solo el closer asignado puede tocar la llamada.
//   asistencia  { estado: "si" | "no_show" | "cancelo" | "reagendo" | null, motivo?, call_at? }
//               Reagendó: cambia la hora y la llamada sigue en Próximas.
//   update      { campos: { outcome, programa, monto, medio_pago, comprobante, notas, forma_pago } }
//               La primera vez que pasa a "cerrado" con monto: hito "vendido" + festejo en Discord.
//   derivar     { a: "<otro closer>" } → queda registro de quién, a quién y cuándo.
const supabase = require("../_lib/supabase");
const capi = require("../_lib/capi");
const { equipo, sinAcceso, leerBody } = require("../_lib/equipo");

const OUTCOMES = ["cerrado", "no_cerrado", "seguimiento"];
const FORMAS = ["completo", "sena"];

async function leer(id) {
  const rows = await supabase.rest("GET", "pipeline?select=*&id=eq." + encodeURIComponent(id));
  return rows && rows[0];
}

// Lee, aplica el cambio y guarda solo si nadie lo tocó en el medio (hasta 3 intentos).
async function guardar(id, closer, cambiar) {
  for (let i = 0; i < 3; i++) {
    const actual = await leer(id);
    if (!actual) return { status: 404, body: { ok: false, error: "No existe" } };
    if (actual.assigned_closer !== closer) return { status: 409, body: { ok: false, error: "Esta llamada es de " + (actual.assigned_closer || "nadie"), lead: actual } };
    const tr = JSON.parse(JSON.stringify(actual.tracking || {}));
    const r = cambiar(actual, tr);
    if (r.error) return { status: 400, body: { ok: false, error: r.error } };
    const rows = await supabase.patch("pipeline",
      "id=eq." + id + "&updated_at=eq." + encodeURIComponent(actual.updated_at),
      Object.assign({}, r.campos, { tracking: tr }));
    if (rows && rows.length) return { status: 200, body: { ok: true, lead: rows[0] }, antes: actual, despues: rows[0] };
  }
  return { status: 409, body: { ok: false, error: "Otro la estaba editando, recargá" } };
}

async function festejar(lead) {
  const url = (process.env.DISCORD_WEBHOOK_URL || "").trim();
  if (!url) return;
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content: "🎉 **¡VENTA!** " + lead.assigned_closer + " cerró a " + lead.name +
        (lead.programa ? " · " + lead.programa : "") + " · USD " + Number(lead.monto).toLocaleString("es-AR") +
        (lead.assigned_sdr ? " · SDR: " + lead.assigned_sdr : ""),
      allowed_mentions: { parse: [] }
    }),
    signal: AbortSignal.timeout(5000)
  });
  if (!r.ok) throw new Error("HTTP " + r.status);
}

module.exports = async function handler(req, res) {
  if (sinAcceso(req, res)) return;
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "Solo POST" });
  const b = leerBody(req);
  const eq = equipo();
  const closer = b.closer;
  if (eq.closers.indexOf(closer) === -1) return res.status(400).json({ ok: false, error: "Elegí tu nombre" });
  const id = String(b.id || "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ ok: false, error: "Falta la llamada" });
  const ahora = new Date().toISOString();

  try {
    let out;
    if (b.accion === "asistencia") {
      const estado = b.estado || null;
      if (estado && ["si", "no_show", "cancelo", "reagendo"].indexOf(estado) === -1) return res.status(400).json({ ok: false, error: "Estado inválido" });
      const motivo = String(b.motivo || "").trim().slice(0, 500);
      out = await guardar(id, closer, function (actual, tr) {
        const campos = {};
        tr.hitos = tr.hitos || {};
        if (!estado) { delete tr.asistencia; delete tr.hitos.show_up; campos.show_up = null; return { campos: campos }; }
        if (estado === "cancelo" && !motivo) return { error: "Escribí el motivo de la cancelación" };
        if (estado === "reagendo") {
          const d = new Date(b.call_at);
          if (!b.call_at || isNaN(d)) return { error: "Elegí el nuevo día y hora" };
          tr.reagendas = (tr.reagendas || []).concat([{ de: actual.call_at, a: d.toISOString(), motivo: motivo || null, at: ahora, by: closer }]);
          campos.call_at = d.toISOString();
          campos.show_up = null;
        } else {
          campos.show_up = estado === "si";
        }
        tr.asistencia = { estado: estado, motivo: motivo || null, at: ahora, by: closer };
        if (estado === "si") tr.hitos.show_up = { at: ahora, by: closer };
        else delete tr.hitos.show_up;
        return { campos: campos };
      });
    } else if (b.accion === "update") {
      const c = b.campos || {};
      out = await guardar(id, closer, function (actual, tr) {
        const campos = {};
        if ("outcome" in c) { if (c.outcome !== null && OUTCOMES.indexOf(c.outcome) === -1) return { error: "Resultado inválido" }; campos.outcome = c.outcome; }
        if ("programa" in c) campos.programa = c.programa ? String(c.programa).slice(0, 120) : null;
        if ("monto" in c) {
          if (c.monto === null || c.monto === "") campos.monto = null;
          else { const m = Number(String(c.monto).replace(",", ".")); if (!(m >= 0) || m > 1e7) return { error: "Monto inválido" }; campos.monto = m; }
        }
        if ("medio_pago" in c) campos.medio_pago = c.medio_pago ? String(c.medio_pago).slice(0, 60) : null;
        if ("comprobante" in c) campos.comprobante = c.comprobante ? String(c.comprobante).slice(0, 1000) : null;
        if ("notas" in c) campos.notas = c.notas ? String(c.notas).slice(0, 4000) : null;
        if ("forma_pago" in c) {
          if (c.forma_pago !== null && FORMAS.indexOf(c.forma_pago) === -1) return { error: "Forma de pago inválida" };
          tr.venta = Object.assign({}, tr.venta, { forma_pago: c.forma_pago });
        }
        const outcome = "outcome" in campos ? campos.outcome : actual.outcome;
        const monto = "monto" in campos ? campos.monto : actual.monto;
        tr.hitos = tr.hitos || {};
        if (outcome === "cerrado" && monto > 0 && !tr.hitos.vendido) tr.hitos.vendido = { at: ahora, by: closer };
        return { campos: campos };
      });
      // Festejo una sola vez, aunque después se edite el monto.
      if (out.status === 200) {
        const l = out.despues, tr = l.tracking || {};
        if (l.outcome === "cerrado" && l.monto > 0 && !tr.festejado) {
          await festejar(l).catch(function (e) { console.error("Discord:", e.message); });
          const marcado = await guardar(id, closer, function (a, t) { t.festejado = { at: ahora }; return { campos: {} }; });
          if (marcado.status === 200) out.body.lead = marcado.body.lead;
        }
      }
    } else if (b.accion === "derivar") {
      const a = b.a;
      if (eq.closers.indexOf(a) === -1 || a === closer) return res.status(400).json({ ok: false, error: "Elegí a quién derivarla" });
      out = await guardar(id, closer, function (actual, tr) {
        tr.derivaciones = (tr.derivaciones || []).concat([{ from: closer, to: a, at: ahora }]);
        return { campos: { assigned_closer: a } };
      });
    } else {
      return res.status(400).json({ ok: false, error: "Acción desconocida" });
    }
    if (out.status === 200 && out.body.lead) out.body.lead = await capi.sincronizar(out.body.lead);
    return res.status(out.status).json(out.body);
  } catch (e) {
    console.error("warroom/closer:", e.message);
    return res.status(502).json({ ok: false, error: "No se pudo guardar" });
  }
};
