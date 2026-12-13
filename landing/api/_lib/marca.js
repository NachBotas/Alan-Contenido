// Datos de la marca que NO son secretos. Es lo que se toca en api/ para una marca nueva.
// Los secretos y los IDs de cuentas van en Vercel → Environment Variables (ver CONFIGURAR.md).
// Si una variable de entorno existe, manda sobre lo de acá (ej. GHL_TAG_REGISTRADO, P3_TAG,
// META_CAMPAIGN_PREFIX, EQUIPO_SDR, EQUIPO_CLOSER).
//
// Reemplazá cada marcador {{…}} por el dato real. Los que están en un comentario /* {{…}} */
// son números: borrá el null y escribí el número.

const MARCA = {
  NOMBRE_MARCA: "Trading AM",          // Marca o programa, ej. para el Purchase y los avisos
  DOMINIO: "clase.alanmiqueas.com",                  // Sin https:// ni barra final, ej. clase.tumarca.com
  SLUG_LANZAMIENTO: "10dic",  // Corto y sin espacios, ej. 15mar. Arma la etiqueta registrado-<slug>
  PROGRAMA: "Trading AM - Fondeo 72H + Primer Retiro",           // Lo que se vende (content_name del Purchase si el closer no eligió plan)

  // Pregunta de calificación del paso 2 del formulario (index.html).
  // texto: EXACTAMENTE el texto de la opción en index.html (es lo que se guarda en ventas_dia).
  // prioridad: 1 (P1, 🔴), 2 (P2, 🟡) o 3 (P3, ⚪). Ordena "Por asignar" en el War Room y el aviso de Discord.
  // alias: textos viejos que todavía deben contar con esa prioridad (si se cambió la pregunta a mitad del lanzamiento).
  // Cuáles entran al War Room NO se decide acá: entra el que pasa CORTE_CALIFICADO en index.html
  // (el value de la opción >= corte). Que las opciones con prioridad 1 y 2 sean las que pasan el corte.
  PREGUNTA: {
    ETIQUETA: "Inversión disponible",      // Nombre corto de la respuesta para los paneles, ej. "Inversión disponible"
    OPCIONES: [
      { texto: "Más de 2.000 dólares", prioridad: 1, alias: ["Tengo un buen ingreso y quiero dedicarme 100% al trading."] },  // alias: pregunta de situación (04/12 al 07/12)
      { texto: "Entre 1.000 y 2.000 dólares", prioridad: 2, alias: ["Tengo un buen ingreso y quiero sumar un ingreso extra con el trading."] },
      { texto: "Entre 500 y 1.000 dólares", prioridad: 3, alias: [] },
      { texto: "Menos de 500 dólares", prioridad: 3, alias: [] }
    ]
  },

  // P3: leads que no pasaron el corte pero después mostraron interés (ej. en el chat de WhatsApp).
  // Un workflow de GHL les pone la etiqueta TAG y llama a /api/p3, que los suma al War Room.
  P3: {
    // Respuestas del formulario que entran directo al War Room como P3 (sin pasar el corte:
    // no disparan LeadCalificado ni llevan la etiqueta "calificado"). Texto exacto de la opción.
    RESPUESTAS: ["No estoy conforme con lo que gano y quiero que el trading me dé un ingreso extra."],
    TAG: "p3",                                // Etiqueta de GHL que marca a un P3 (P3_TAG en Vercel la pisa)
    DETALLE: "Mostró interés en el chat de WhatsApp", // Qué dijo para ser P3, se ve en la tarjeta y en Discord
    ORIGEN: "chat de WhatsApp"
  },

  // GHL: etiquetas y campos personalizados. Hay que crearlos en la subcuenta ANTES de publicar.
  GHL: {
    TAG_INCOMPLETO: "registro-incompleto",   // Dejó nombre, mail y WhatsApp pero no contestó la pregunta
    TAG_CALIFICADO: "calificado",            // Pasó el corte
    // TAG_REGISTRADO: se arma solo como "registrado-" + SLUG_LANZAMIENTO (GHL_TAG_REGISTRADO lo pisa)
    FUENTE: "Landing clase",                 // Fuente del contacto en GHL: "Landing clase <slug>"
    // Campos personalizados: se buscan por nombre (sin importar tildes ni mayúsculas) o por clave.
    // Si un campo no existe en GHL, se saltea sin romper el registro.
    CAMPOS: {
      respuesta: ["Inversión disponible"],  // Guarda la respuesta a la pregunta de calificación
      calificado: ["Calificado"],              // "Sí" / "No"
      utm_source: ["UTM source"],
      utm_medium: ["UTM medium"],
      utm_campaign: ["UTM campaign"],
      utm_content: ["UTM content"],
      utm_term: ["UTM term"]
    }
  },

  // Meta
  META: {
    PREFIJO_CAMPANAS: "a1012", // Texto que llevan TODAS las campañas del lanzamiento (META_CAMPAIGN_PREFIX lo pisa)
    // Cuentas publicitarias (solo números, sin act_) que se suman siempre en Atribución, además de META_AD_ACCOUNT.
    // Dejar vacío si alcanza con META_AD_ACCOUNT.
    CUENTAS_PUBLICITARIAS: ["1102484862313230", "1617023423511594", "1616797246796398", "1688541592902402"] // tradg, Alan M #4, #3, USD #2
  },

  // Equipo del War Room. EQUIPO_SDR y EQUIPO_CLOSER en Vercel lo pisan (nombres separados por coma).
  // Los closers también pueden trabajar como SDR; SOLO_SDR son los que únicamente hacen SDR.
  EQUIPO: {
    CLOSERS: ["Javier", "Josue", "Sebastian"],
    SOLO_SDR: []
  },

  // Planes que elige el closer al cerrar. monto = lo que se cobra en la primera cuota, en USD (completa solo el monto).
  PLANES: [
    { nombre: "Pago completo (997)", monto: 997 },
    { nombre: "2 pagos de 550", monto: 550 },
    { nombre: "3 pagos de 450", monto: 450 }
  ],
  MEDIOS_PAGO: ["Skrill", "PayPal", "Débito", "Crédito", "USDT", "Binance", "Otro"],

  // /clase: antes de ABRE_DESDE muestra una página de espera; desde ABRE_DESDE redirige a la sala.
  CLASE: {
    URL_SALA: "{{LINK_SALA}}",                  // Zoom u otra plataforma
    ABRE_DESDE: "{{APERTURA_SALA_ISO}}",        // Con zona, ej. 2026-12-02T10:00:00-03:00
    TEXTO_CUANDO: "Jueves 10 de diciembre · 19 hs (Argentina)",       // Ej. "Miércoles 2 de diciembre · 19 hs (Argentina)"
    TEXTO_ESPERA: "{{TEXTO_SALA_ESPERA}}"       // Ej. "El link se habilita el mismo día. Volvé unos minutos antes."
  }
};

/* ---------- Ayudas: no hace falta tocarlas ---------- */

function tagRegistrado() {
  return (process.env.GHL_TAG_REGISTRADO || ("registrado-" + MARCA.SLUG_LANZAMIENTO)).trim();
}

function urlBase() {
  return "https://" + MARCA.DOMINIO;
}

// Prioridad (1, 2 o 3) de una respuesta. Busca en orden de prioridad, como el War Room.
function prioridad(respuesta) {
  const v = String(respuesta || "").toLowerCase();
  const ops = MARCA.PREGUNTA.OPCIONES.slice().sort(function (a, b) { return a.prioridad - b.prioridad; });
  for (let i = 0; i < ops.length; i++) {
    const textos = [ops[i].texto].concat(ops[i].alias || []);
    for (let j = 0; j < textos.length; j++) {
      const t = String(textos[j] || "").trim().toLowerCase();
      if (t && v.indexOf(t) !== -1) return ops[i].prioridad;
    }
  }
  return 3;
}

// true si la respuesta entra al War Room como P3 aunque no pase el corte (P3.RESPUESTAS).
function esRespuestaP3(respuesta) {
  const v = String(respuesta || "").trim().toLowerCase();
  if (!v) return false;
  return (MARCA.P3.RESPUESTAS || []).some(function (t) {
    const x = String(t || "").trim().toLowerCase();
    return x && v.indexOf(x) !== -1;
  });
}

// Lo que necesitan los paneles del War Room (va en la respuesta de /api/warroom/leads y /api/supervisor).
function publico() {
  return {
    nombre: MARCA.NOMBRE_MARCA,
    etiquetaRespuesta: MARCA.PREGUNTA.ETIQUETA,
    opciones: MARCA.PREGUNTA.OPCIONES.map(function (o) { return { texto: o.texto, prioridad: o.prioridad, alias: o.alias || [] }; }),
    planes: MARCA.PLANES.map(function (p) { return { nombre: p.nombre, monto: p.monto }; }),
    medios: MARCA.MEDIOS_PAGO.slice()
  };
}

module.exports = Object.assign({}, MARCA, { tagRegistrado: tagRegistrado, urlBase: urlBase, prioridad: prioridad, esRespuestaP3: esRespuestaP3, publico: publico });
