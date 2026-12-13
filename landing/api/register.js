// Recibe el registro de la optin, crea o actualiza el contacto en GHL y manda el
// evento a la API de conversiones de Meta.
// Variables de entorno en Vercel:
//   GHL_API_TOKEN         Token de la integración privada de GHL (pit-..., Sensitive).
//                         Permisos: ver y editar contactos, ver campos personalizados.
//   GHL_LOCATION_ID       ID de la subcuenta de GHL.
//   GHL_TAG_REGISTRADO    Opcional. Tag del registro completo. Default: registrado-<SLUG_LANZAMIENTO de marca.js>.
//   GHL_WEBHOOK_URL       Solo si no hay token: reenvía el registro a un webhook entrante.
//   META_PIXEL_ID         ID del píxel de Meta.
//   META_CAPI_TOKEN       Token de la API de conversiones (Sensitive). Nunca va al front.
//   META_TEST_EVENT_CODE  Opcional. Código de "Probar eventos" para ver los eventos del
//                         servidor en la prueba. Sacarlo cuando termines de probar.
// Llega dos veces por persona: con parcial: true al completar nombre, mail y WhatsApp,
// y completo cuando contesta la pregunta de calificación. A Meta solo va el completo,
// que es cuando el navegador dispara el Lead: así los dos se deduplican por event_id.
//   SUPABASE_URL          Base del War Room. Sin estas dos variables, no se guarda ahí.
//   SUPABASE_SERVICE_KEY  Clave service_role (o sb_secret_...) de Supabase (Sensitive).
//   DISCORD_WEBHOOK_URL   Opcional. Aviso al canal del equipo por cada calificado nuevo.
// Etiquetas, campos de GHL y opciones de la pregunta: api/_lib/marca.js.
// (La respuesta se guarda en las columnas ventas_dia / ventas_dia_piso: el nombre quedó del primer lanzamiento.)
const crypto = require("crypto");
const supabase = require("./_lib/supabase");
const marca = require("./_lib/marca");

const META_API_VERSION = process.env.META_API_VERSION || "v23.0";

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Solo POST" });
  }
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || !body.email) {
    return res.status(400).json({ ok: false, error: "Falta el email" });
  }

  // Meta y la base del War Room van en paralelo con GHL y nunca hacen fallar el registro.
  const meta = body.parcial
    ? Promise.resolve()
    : sendToMeta(req, body).catch(function (e) { console.error("Meta CAPI:", e.message); });
  const db = supabase.config()
    ? saveToDb(body, req).catch(function (e) { console.error("Supabase:", e.message); })
    : Promise.resolve();

  let status = 200;
  let out = { ok: true };
  const token = (process.env.GHL_API_TOKEN || "").trim();
  const locationId = (process.env.GHL_LOCATION_ID || "").trim();
  const url = process.env.GHL_WEBHOOK_URL;
  if (token && locationId) {
    try {
      await saveToGhl(token, locationId, body);
    } catch (e) {
      console.error("GHL API:", e.message);
      status = 502;
      out = { ok: false, error: "No se pudo guardar en GHL" };
    }
  } else if (url) {
    try {
      await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
    } catch (e) {
      status = 502;
      out = { ok: false, error: "No respondió el webhook" };
    }
  } else {
    console.error("Faltan GHL_API_TOKEN y GHL_LOCATION_ID: el registro no llega a GHL");
    status = 500;
    out = { ok: false, error: "Falta la configuración de GHL" };
  }

  await Promise.all([meta, db]);
  return res.status(status).json(out);
};

/* ---------- Base del War Room (Supabase) ---------- */

// leads: todos. El parcial solo crea la fila si no existe (nunca pisa un registro
// completo); el completo la actualiza con la respuesta y el tracking.
// pipeline: calificados y respuestas P3 (marca.P3.RESPUESTAS). Si ya existe, no se toca (no pisa el trabajo del SDR/closer).
async function saveToDb(body, req) {
  const email = String(body.email || "").trim().toLowerCase();
  if (!email) return;
  const row = {
    name: String(body.name || "").trim() || email,
    email: email,
    phone: body.phone || null,
    // IP y navegador de quien se registró: Meta los usa para reconocerlo en los eventos de los paneles
    tracking: Object.assign({}, body.tracking || {}, {
      ip: clientIp(req) || undefined,
      ua: (req && req.headers["user-agent"]) || undefined,
      page: body.page || undefined
    }),
    page: body.page || null
  };
  if (body.parcial) {
    await supabase.upsert("leads", [Object.assign({ completo: false }, row)], "email", "ignore");
    return;
  }
  const piso = Number(body.ventas_dia_piso);
  await supabase.upsert("leads", [Object.assign({}, row, {
    ventas_dia: body.ventas_dia || null,
    ventas_dia_piso: isNaN(piso) ? null : piso,
    calificado: !!body.calificado,
    completo: true
  })], "email", "merge");
  // Al War Room: los calificados y las respuestas P3 de marca.js (P3.RESPUESTAS).
  const esP3 = !body.calificado && marca.esRespuestaP3(body.ventas_dia);
  if (body.calificado || esP3) {
    const nuevos = await supabase.upsert("pipeline", [{
      name: row.name, email: email, phone: row.phone,
      ventas_dia: body.ventas_dia || null, tracking: row.tracking
    }], "email", "ignore", true);
    // Solo si es nuevo en el pipeline (no si ya estaba y se volvió a registrar).
    if (nuevos && nuevos.length) {
      await avisarDiscord(nuevos[0], body.page, esP3).catch(function (e) { console.error("Discord:", e.message); });
    }
  }
}

// Aviso al canal del equipo: entra un calificado sin dueño. DISCORD_WEBHOOK_URL en Vercel.
// 🔴 P1 · 🟡 P2 · ⚪ P3 según las opciones de marca.js (mismo criterio que el War Room).
function prioridadDiscord(ventas) {
  const p = marca.prioridad(ventas);
  if (p === 1) return "🔴 P1 ·";
  if (p === 2) return "🟡 P2 ·";
  return "⚪ P3 ·";
}

async function avisarDiscord(lead, page, esP3) {
  const url = (process.env.DISCORD_WEBHOOK_URL || "").trim();
  if (!url) return;
  const t = lead.tracking || {};
  const origen = t.utm_content ? (/^\d{6,}$/.test(t.utm_content) ? "anuncio " : "") + t.utm_content + (t.utm_campaign ? " (" + t.utm_campaign + ")" : "")
    : (t.utm_source || (t.referrer ? "referido: " + t.referrer : "directo / sin pauta"));
  let panel = "";
  try { panel = new URL("/warroom", page || marca.urlBase()).href; } catch (e) { panel = marca.urlBase() + "/warroom"; }
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content: (esP3 ? "⚪ P3 · **Nuevo P3 sin asignar:** " : prioridadDiscord(lead.ventas_dia) + " **Nuevo calificado sin asignar:** ") + lead.name + " · " + (lead.ventas_dia || "¿?") +
        " · vino de " + origen + "\n👉 " + panel,
      allowed_mentions: { parse: [] }
    }),
    signal: AbortSignal.timeout(5000)
  });
  if (!r.ok) throw new Error("HTTP " + r.status);
}

/* ---------- GHL (API v2) ---------- */

const GHL_BASE = "https://services.leadconnectorhq.com";
const TAG_INCOMPLETO = marca.GHL.TAG_INCOMPLETO;
const TAG_CALIFICADO = marca.GHL.TAG_CALIFICADO;

// Campos personalizados que se cargan si existen en GHL. Se buscan por nombre
// (sin importar tildes ni mayúsculas) o por su clave, así no hay que copiar IDs.
// Los nombres están en marca.js (GHL.CAMPOS); además se acepta la clave (ej. utm_source).
const C = marca.GHL.CAMPOS;
const CUSTOM_FIELDS = [
  { names: C.respuesta, value: function (b) { return b.ventas_dia; } },
  { names: C.calificado, value: function (b) { return b.parcial ? undefined : (b.calificado ? "Sí" : "No"); } },
  { names: C.utm_source.concat(["utm_source"]), value: function (b) { return t(b).utm_source; } },
  { names: C.utm_medium.concat(["utm_medium"]), value: function (b) { return t(b).utm_medium; } },
  { names: C.utm_campaign.concat(["utm_campaign"]), value: function (b) { return t(b).utm_campaign; } },
  { names: C.utm_content.concat(["utm_content"]), value: function (b) { return t(b).utm_content; } },
  { names: C.utm_term.concat(["utm_term"]), value: function (b) { return t(b).utm_term; } }
];

function t(b) { return b.tracking || {}; }

function norm(s) {
  return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/^contact\./, "").replace(/[^a-z0-9]+/g, "");
}

async function ghl(token, method, path, data) {
  const r = await fetch(GHL_BASE + path, {
    method: method,
    headers: {
      Authorization: "Bearer " + token,
      Version: "2021-07-28",
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(6000)
  });
  const text = await r.text().catch(function () { return ""; });
  if (!r.ok) throw new Error(method + " " + path.split("?")[0] + " → HTTP " + r.status + " " + text.slice(0, 300));
  try { return text ? JSON.parse(text) : {}; } catch (e) { return {}; }
}

// Se piden una vez por instancia de la función y quedan en memoria.
let fieldMapPromise = null;
function customFieldMap(token, locationId) {
  if (!fieldMapPromise) {
    fieldMapPromise = ghl(token, "GET", "/locations/" + encodeURIComponent(locationId) + "/customFields?model=contact")
      .then(function (r) {
        const map = {};
        (r.customFields || []).forEach(function (f) {
          if (f.name) map[norm(f.name)] = f.id;
          if (f.fieldKey) map[norm(f.fieldKey)] = f.id;
        });
        return map;
      })
      .catch(function (e) {
        fieldMapPromise = null; // se reintenta en el próximo registro
        console.error("GHL campos personalizados:", e.message);
        return {};
      });
  }
  return fieldMapPromise;
}

async function saveToGhl(token, locationId, body) {
  const map = await customFieldMap(token, locationId);
  const customFields = [];
  CUSTOM_FIELDS.forEach(function (cf) {
    const v = cf.value(body);
    if (v === undefined || v === null || v === "") return;
    const id = cf.names.map(norm).map(function (k) { return map[k]; }).filter(Boolean)[0];
    if (id) customFields.push({ id: id, field_value: String(v) });
  });

  const parts = String(body.name || "").trim().split(/\s+/).filter(Boolean);
  const contact = {
    locationId: locationId,
    firstName: parts[0] || undefined,
    lastName: parts.slice(1).join(" ") || undefined,
    email: String(body.email).trim().toLowerCase(),
    phone: body.phone || undefined,
    source: marca.GHL.FUENTE + " " + marca.tagRegistrado().replace(/^registrado-/, ""),
    customFields: customFields.length ? customFields : undefined
  };
  // Si GHL rechaza un campo personalizado (por ejemplo, un desplegable que no tiene
  // la opción que mandó la landing), se reintenta sin campos: el contacto y sus
  // etiquetas tienen que quedar igual, que es lo que disparan los workflows.
  let up;
  try {
    up = await ghl(token, "POST", "/contacts/upsert", contact);
  } catch (e) {
    if (!contact.customFields || !/HTTP 4\d\d/.test(e.message)) throw e;
    console.error("GHL upsert rechazó los campos personalizados, reintento sin ellos:", e.message);
    delete contact.customFields;
    up = await ghl(token, "POST", "/contacts/upsert", contact);
  }
  const c = up.contact || {};
  if (!c.id) throw new Error("upsert sin id de contacto");
  const id = encodeURIComponent(c.id);
  const tagRegistrado = marca.tagRegistrado();

  // Los tags van aparte: agregar no borra los que el contacto ya tenía.
  if (body.parcial) {
    // Si ya había completado el registro, no se lo marca como incompleto.
    if ((c.tags || []).indexOf(tagRegistrado) === -1) {
      await ghl(token, "POST", "/contacts/" + id + "/tags", { tags: [TAG_INCOMPLETO] });
    }
    return;
  }
  const tags = [tagRegistrado];
  if (body.calificado) tags.push(TAG_CALIFICADO);
  await ghl(token, "POST", "/contacts/" + id + "/tags", { tags: tags });
  if ((c.tags || []).indexOf(TAG_INCOMPLETO) !== -1 || up.new === false) {
    await ghl(token, "DELETE", "/contacts/" + id + "/tags", { tags: [TAG_INCOMPLETO] })
      .catch(function (e) { console.error("GHL sacar tag incompleto:", e.message); });
  }
}

/* ---------- API de conversiones de Meta ---------- */

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function hashed(value) {
  return value ? [sha256(value)] : undefined;
}

function clientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  if (fwd) return String(fwd).split(",")[0].trim();
  return req.headers["x-real-ip"] || (req.socket && req.socket.remoteAddress) || undefined;
}

// Normalización que pide Meta antes de hashear: minúsculas, sin espacios;
// teléfono solo dígitos con código de país (el front ya lo arma como +549...).
function userData(req, body) {
  const tracking = body.tracking || {};
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").replace(/\D/g, "");
  const parts = String(body.name || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const fn = parts[0] || "";
  const ln = parts.slice(1).join(" ");

  const ud = {
    em: hashed(email),
    ph: hashed(phone),
    fn: hashed(fn),
    ln: hashed(ln),
    external_id: hashed(email),
    client_ip_address: clientIp(req),
    client_user_agent: req.headers["user-agent"] || undefined,
    fbp: tracking.fbp || undefined,
    fbc: tracking.fbc || undefined
  };
  Object.keys(ud).forEach(function (k) { if (ud[k] === undefined) delete ud[k]; });
  return ud;
}

async function sendToMeta(req, body) {
  const pixelId = (process.env.META_PIXEL_ID || "").trim();
  const token = (process.env.META_CAPI_TOKEN || "").trim();
  if (!pixelId || !token) {
    console.warn("Meta CAPI apagada: falta META_PIXEL_ID o META_CAPI_TOKEN");
    return;
  }

  const tracking = body.tracking || {};
  // Mismo event_id que el fbq del navegador: es lo que le permite a Meta deduplicar.
  const eventId = tracking.event_id || crypto.randomUUID();
  const base = {
    event_time: Math.floor(Date.now() / 1000),
    action_source: "website",
    event_source_url: body.page || undefined,
    user_data: userData(req, body),
    custom_data: body.ventas_dia ? { content_name: String(body.ventas_dia) } : undefined
  };

  const data = [Object.assign({ event_name: "Lead", event_id: eventId }, base)];
  if (body.calificado) {
    data.push(Object.assign({ event_name: "LeadCalificado", event_id: eventId + "_q" }, base));
  }

  const payload = { data: data };
  if (process.env.META_TEST_EVENT_CODE) payload.test_event_code = process.env.META_TEST_EVENT_CODE.trim();

  const endpoint = "https://graph.facebook.com/" + META_API_VERSION + "/" + encodeURIComponent(pixelId) +
    "/events?access_token=" + encodeURIComponent(token);
  const r = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(5000)
  });
  if (!r.ok) {
    const text = await r.text().catch(function () { return ""; });
    throw new Error("HTTP " + r.status + " " + text.slice(0, 500));
  }
}
