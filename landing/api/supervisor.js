// GET /api/supervisor → vista de supervisión del War Room: todos los leads del pipeline
// y el equipo, para ver cuántos tiene cada uno y en qué estado. Solo lectura.
// Clave: header x-dash-key con RESULTADOS_KEY (la del dueño, no la del equipo).
const supabase = require("./_lib/supabase");
const { equipo, sinAcceso } = require("./_lib/equipo");
const marca = require("./_lib/marca");

module.exports = async function handler(req, res) {
  if (sinAcceso(req, res, "RESULTADOS_KEY")) return;
  if (req.method !== "GET") return res.status(405).json({ ok: false, error: "Solo GET" });
  try {
    const leads = await supabase.selectAll("pipeline", "select=*&order=created_at.desc");
    return res.status(200).json({ ok: true, equipo: equipo(), marca: marca.publico(), ahora: new Date().toISOString(), leads: leads });
  } catch (e) {
    console.error("supervisor:", e.message);
    return res.status(502).json({ ok: false, error: "No se pudo leer la base" });
  }
};
