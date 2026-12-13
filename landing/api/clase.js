// GET /clase → link de la clase en vivo.
// Antes de ABRE_DESDE muestra una página de espera (el link no se habilita).
// Desde ABRE_DESDE redirige a la sala.
// El link, la hora y los textos se cambian en api/_lib/marca.js (CLASE).
const marca = require("./_lib/marca");

const ZOOM_URL = marca.CLASE.URL_SALA;
const ABRE_DESDE = marca.CLASE.ABRE_DESDE;

function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (Date.now() >= new Date(ABRE_DESDE).getTime()) {
    res.statusCode = 302;
    res.setHeader("Location", ZOOM_URL);
    return res.end();
  }
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  return res.end(PAGINA);
};

const PAGINA = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>La clase todavía no empezó</title>
<style>
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#FFE600;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1F1F1F;padding:16px;box-sizing:border-box}
  .card{max-width:440px;width:100%;background:#fff;border-radius:14px;padding:28px 22px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.12)}
  h1{font-size:22px;line-height:1.25;margin:0 0 12px}
  p{font-size:16px;line-height:1.5;margin:0 0 18px}
  .when{font-weight:800;font-size:18px}
  a{display:inline-block;background:#3483FA;color:#fff;text-decoration:none;font-weight:800;padding:13px 20px;border-radius:8px}
</style>
</head>
<body>
  <div class="card">
    <h1>La clase todavía no empezó</h1>
    <p class="when">${esc(marca.CLASE.TEXTO_CUANDO)}</p>
    <p>${esc(marca.CLASE.TEXTO_ESPERA)}</p>
    <a href="/calendario">Agendar la clase</a>
  </div>
</body>
</html>`;
