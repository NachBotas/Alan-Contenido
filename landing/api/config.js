// Le pasa al navegador el ID del píxel de Meta que está en Vercel (META_PIXEL_ID),
// así se carga en un solo lugar y no hay que escribirlo en cada HTML.
// El ID del píxel es público; el token de la API de conversiones NUNCA sale de acá.
module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "public, max-age=300, s-maxage=300");
  return res.status(200).json({
    metaPixelId: (process.env.META_PIXEL_ID || "").trim()
  });
};
