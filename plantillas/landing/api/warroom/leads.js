// GET /api/warroom/leads → todos los leads del pipeline (calificados) + el equipo
// + los datos de la marca que usa el panel (opciones de la pregunta, planes, medios de pago).
// Header x-dash-key con la clave del equipo (DASH_KEY).
const supabase = require("../_lib/supabase");
const { equipo, sinAcceso } = require("../_lib/equipo");
const marca = require("../_lib/marca");

module.exports = async function handler(req, res) {
  if (sinAcceso(req, res)) return;
  if (req.method !== "GET") return res.status(405).json({ ok: false, error: "Solo GET" });
  try {
    const leads = await supabase.selectAll("pipeline", "select=*&order=created_at.desc");
    return res.status(200).json({ ok: true, equipo: equipo(), marca: marca.publico(), ahora: new Date().toISOString(), leads: leads });
  } catch (e) {
    console.error("warroom/leads:", e.message);
    return res.status(502).json({ ok: false, error: "No se pudo leer la base" });
  }
};
