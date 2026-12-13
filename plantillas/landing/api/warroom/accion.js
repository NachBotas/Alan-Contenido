// POST /api/warroom/accion → acciones del panel SDR. Header x-dash-key (DASH_KEY).
// Body: { accion, sdr, id?, campos? }
//   claim    Asignarme el lead. Atómico: solo si nadie lo tiene (si dos tocan a la vez, gana uno).
//   release  Devolver un lead tomado por error (solo quien lo tiene).
//   update   Guardar campos del flujo (solo quien lo tiene). Nunca toca assigned_sdr.
//   crear    Alta manual (referido, DM, evento): entra asignado a quien lo carga.
// Cada paso queda con fecha y autor en tracking (dials_log, hitos, no_contar).
const crypto = require("crypto");
const supabase = require("../_lib/supabase");
const capi = require("../_lib/capi");
const { equipo, sinAcceso, leerBody } = require("../_lib/equipo");

// Campos que el SDR puede escribir desde el guardado normal.
const EDITABLES = {
  dials: "int", contacted: "bool", meaningful: "bool", calificado_real: "bool",
  sdr_qualification: ["preventa", "nutricion"], agendo: "bool", assigned_closer: "closer",
  call_at: "fecha", notas: "texto", name: "texto", phone: "texto"
};
// Pasos que guardan cuándo pasaron (para el reporte diario).
const HITOS = { contacted: "contestó", meaningful: "conversación", calificado_real: "calificado_real", agendo: "agendado" };

function limpiar(campos, closers) {
  const out = {};
  Object.keys(campos || {}).forEach(function (k) {
    const tipo = EDITABLES[k];
    let v = campos[k];
    if (!tipo) return;
    if (v === "" || v === undefined) v = null;
    if (v === null) { if (k !== "dials") out[k] = null; return; }
    if (tipo === "int") { v = Math.max(0, Math.min(99, parseInt(v, 10) || 0)); }
    else if (tipo === "bool") { if (typeof v !== "boolean") return; }
    else if (tipo === "closer") { if (closers.indexOf(v) === -1) return; }
    else if (tipo === "fecha") { const d = new Date(v); if (isNaN(d)) return; v = d.toISOString(); }
    else if (tipo === "texto") { v = String(v).slice(0, 4000); }
    else if (Array.isArray(tipo)) { if (tipo.indexOf(v) === -1) return; }
    out[k] = v;
  });
  return out;
}

async function leer(id) {
  const rows = await supabase.rest("GET", "pipeline?select=*&id=eq." + encodeURIComponent(id));
  return rows && rows[0];
}

module.exports = async function handler(req, res) {
  if (sinAcceso(req, res)) return;
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "Solo POST" });
  const b = leerBody(req);
  const eq = equipo();
  const sdr = b.sdr;
  if (eq.sdrs.indexOf(sdr) === -1) return res.status(400).json({ ok: false, error: "Elegí tu nombre" });
  const ahora = new Date().toISOString();

  try {
    if (b.accion === "crear") {
      const c = b.campos || {};
      const name = String(c.name || "").trim();
      const phone = String(c.phone || "").trim();
      if (!name || !phone) return res.status(400).json({ ok: false, error: "Faltan nombre y teléfono" });
      const email = String(c.email || "").trim().toLowerCase() || ("manual-" + crypto.randomUUID() + "@sin-email.local");
      try {
        const rows = await supabase.insert("pipeline", [{
          name: name, phone: phone, email: email, ventas_dia: c.ventas_dia || null,
          assigned_sdr: sdr, assigned_at: ahora,
          tracking: { origen_manual: String(c.origen || "Otro").slice(0, 60), creado_por: sdr, creado_at: ahora }
        }]);
        return res.status(200).json({ ok: true, lead: rows[0] });
      } catch (e) {
        if (/409|23505/.test(e.message)) return res.status(409).json({ ok: false, error: "Ya hay un lead con ese mail" });
        throw e;
      }
    }

    const id = String(b.id || "");
    if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ ok: false, error: "Falta el lead" });

    if (b.accion === "claim") {
      const rows = await supabase.patch("pipeline", "id=eq." + id + "&assigned_sdr=is.null",
        { assigned_sdr: sdr, assigned_at: ahora });
      if (rows && rows.length) return res.status(200).json({ ok: true, lead: rows[0] });
      const actual = await leer(id);
      return res.status(409).json({ ok: false, error: actual ? "Ya lo tomó " + actual.assigned_sdr : "No existe", lead: actual || null });
    }

    if (b.accion === "release") {
      const rows = await supabase.patch("pipeline", "id=eq." + id + "&assigned_sdr=eq." + encodeURIComponent(sdr),
        { assigned_sdr: null, assigned_at: null });
      if (rows && rows.length) return res.status(200).json({ ok: true, lead: rows[0] });
      return res.status(409).json({ ok: false, error: "No es tuyo", lead: (await leer(id)) || null });
    }

    if (b.accion === "update") {
      const campos = limpiar(b.campos, eq.closers);
      const noContar = typeof (b.campos || {}).no_contar === "boolean" ? b.campos.no_contar : undefined;
      // Lee, arma el tracking y guarda solo si nadie lo cambió en el medio (hasta 3 intentos).
      for (let intento = 0; intento < 3; intento++) {
        const actual = await leer(id);
        if (!actual) return res.status(404).json({ ok: false, error: "No existe" });
        if (actual.assigned_sdr !== sdr) return res.status(409).json({ ok: false, error: "Este lead es de " + (actual.assigned_sdr || "nadie"), lead: actual });
        const tr = Object.assign({}, actual.tracking || {});
        if ("dials" in campos) {
          const log = (tr.dials_log || []).slice();
          for (let i = actual.dials; i < campos.dials; i++) log.push({ at: ahora, by: sdr });
          for (let i = campos.dials; i < actual.dials; i++) log.pop();
          tr.dials_log = log;
        }
        Object.keys(HITOS).forEach(function (k) {
          if (campos[k] === true && actual[k] !== true) { tr.hitos = Object.assign({}, tr.hitos); tr.hitos[HITOS[k]] = { at: ahora, by: sdr }; }
        });
        if (noContar === true) tr.no_contar = { by: sdr, at: ahora };
        if (noContar === false) delete tr.no_contar;
        const body = Object.assign({}, campos, { tracking: tr });
        const rows = await supabase.patch("pipeline",
          "id=eq." + id + "&updated_at=eq." + encodeURIComponent(actual.updated_at), body);
        if (rows && rows.length) return res.status(200).json({ ok: true, lead: await capi.sincronizar(rows[0]) });
      }
      return res.status(409).json({ ok: false, error: "Otro lo estaba editando, recargá" });
    }

    return res.status(400).json({ ok: false, error: "Acción desconocida" });
  } catch (e) {
    console.error("warroom/accion:", e.message);
    return res.status(502).json({ ok: false, error: "No se pudo guardar" });
  }
};
