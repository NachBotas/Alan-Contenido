// GET /api/resultados?desde=AAAA-MM-DD&hasta=AAAA-MM-DD → pantalla del dueño.
// Clave aparte: header x-dash-key con RESULTADOS_KEY (sin fallback a la del equipo).
// Días en hora de Argentina. Sin fechas = todo.
//   embudo:    leads calificados que ENTRARON en el período y todo lo que pasó con ellos.
//   actividad: lo que el equipo HIZO en el período (llamadas, agendas, presentes, ventas), sea del lead que sea.
const supabase = require("./_lib/supabase");
const { sinAcceso } = require("./_lib/equipo");
const { embudo, ranking } = require("./_lib/tasas");

function limite(dia, fin) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia || "")) return null;
  return new Date(dia + (fin ? "T23:59:59.999" : "T00:00:00.000") + "-03:00").getTime();
}

module.exports = async function handler(req, res) {
  if (sinAcceso(req, res, "RESULTADOS_KEY")) return;
  if (req.method !== "GET") return res.status(405).json({ ok: false, error: "Solo GET" });
  const q = req.query || Object.fromEntries(new URL(req.url, "http://x").searchParams);
  const desde = limite(q.desde, false), hasta = limite(q.hasta, true);
  const enRango = function (iso) {
    if (!iso) return false;
    const t = new Date(iso).getTime();
    return (desde === null || t >= desde) && (hasta === null || t <= hasta);
  };

  try {
    const [pipeline, leads] = await Promise.all([
      supabase.selectAll("pipeline", "select=*"),
      supabase.selectAll("leads", "select=created_at,completo,calificado")
    ]);

    const cohorte = pipeline.filter(function (r) { return enRango(r.created_at); });
    const optins = leads.filter(function (r) { return enRango(r.created_at); });
    const completos = optins.filter(function (r) { return r.completo; });
    const calificados = completos.filter(function (r) { return r.calificado; }).length;

    // Actividad del período, por persona
    const act = { dials: 0, agendas: 0, shows: 0, ventas: 0, cash: 0, porPersona: {} };
    const persona = function (n) { return (act.porPersona[n] = act.porPersona[n] || { dials: 0, agendas: 0, shows: 0, ventas: 0, cash: 0 }); };
    pipeline.forEach(function (r) {
      const t = r.tracking || {}, h = t.hitos || {};
      (t.dials_log || []).forEach(function (d) { if (enRango(d.at)) { act.dials++; persona(d.by).dials++; } });
      if (h.agendado && enRango(h.agendado.at)) { act.agendas++; persona(h.agendado.by).agendas++; }
      if (h.show_up && enRango(h.show_up.at)) { act.shows++; persona(h.show_up.by).shows++; }
      if (h.vendido && enRango(h.vendido.at) && r.outcome === "cerrado") {
        const m = Number(r.monto) || 0;
        act.ventas++; act.cash += m; const p = persona(h.vendido.by); p.ventas++; p.cash += m;
      }
    });

    return res.status(200).json({
      ok: true,
      periodo: { desde: q.desde || null, hasta: q.hasta || null },
      registros: {
        optins: completos.length,
        incompletos: optins.length - completos.length,
        calificados: calificados,
        noCalificados: completos.length - calificados,
        pctCalificado: completos.length ? Math.round((calificados / completos.length) * 1000) / 10 : null
      },
      embudo: embudo(cohorte),
      porSdr: ranking(cohorte, "assigned_sdr"),
      porCloser: ranking(cohorte.filter(function (r) { return r.agendo === true || r.show_up === true || r.outcome; }), "assigned_closer"),
      sinAsignar: cohorte.filter(function (r) { return !r.assigned_sdr && !(r.tracking || {}).no_contar; }).length,
      actividad: act
    });
  } catch (e) {
    console.error("resultados:", e.message);
    return res.status(502).json({ ok: false, error: "No se pudo leer la base" });
  }
};
