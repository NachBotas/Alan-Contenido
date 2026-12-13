// Equipo del War Room y control de acceso de los paneles.
// Variables de entorno:
//   DASH_KEY       Clave del equipo para el panel SDR (y closer). Sin ella, el panel no abre.
//   EQUIPO_SDR     Opcional. Nombres separados por coma. Default: closers + SOLO_SDR de marca.js.
//   EQUIPO_CLOSER  Opcional. Ídem para closers. Default: CLOSERS de marca.js.
const crypto = require("crypto");
const marca = require("./marca");

const EQUIPO = marca.EQUIPO.CLOSERS.slice();
const SDRS = EQUIPO.concat(marca.EQUIPO.SOLO_SDR);

function lista(env, porDefecto) {
  const v = (process.env[env] || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
  return v.length ? v : porDefecto.slice();
}

function equipo() {
  return { sdrs: lista("EQUIPO_SDR", SDRS), closers: lista("EQUIPO_CLOSER", EQUIPO) };
}

function igual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// Devuelve null si la clave es correcta; si no, responde el error y devuelve true.
function sinAcceso(req, res, envName) {
  const esperada = (process.env[envName || "DASH_KEY"] || "").trim();
  res.setHeader("Cache-Control", "no-store");
  if (!esperada) { res.status(500).json({ ok: false, error: "Falta " + (envName || "DASH_KEY") + " en Vercel" }); return true; }
  const dada = req.headers["x-dash-key"] || "";
  if (!igual(dada, esperada)) { res.status(401).json({ ok: false, error: "Clave incorrecta" }); return true; }
  return null;
}

function leerBody(req) {
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = null; } }
  return b || {};
}

module.exports = { equipo: equipo, sinAcceso: sinAcceso, leerBody: leerBody };
