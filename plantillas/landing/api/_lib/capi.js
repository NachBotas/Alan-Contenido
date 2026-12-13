// Eventos de los paneles a la API de conversiones de Meta (SOP, sección 11).
// Cada evento sale UNA sola vez por lead: lo enviado queda en tracking.capi_sent.
// Si Meta falla, se reintenta solo en el próximo guardado de ese lead.
//   SubmitApplication     el SDR confirma "es realmente calificado"
//   Schedule              agendó con un closer
//   CompleteRegistration  se presentó a la llamada
//   Purchase              cerró con monto (value = monto, USD)
// Usa META_PIXEL_ID, META_CAPI_TOKEN y, para probar, META_TEST_EVENT_CODE.
// Los datos del que se registró (IP, navegador, fbp, fbc) vienen del tracking del registro.
const crypto = require("crypto");
const supabase = require("./supabase");
const marca = require("./marca");

const META_API_VERSION = process.env.META_API_VERSION || "v23.0";

const EVENTOS = [
  { name: "SubmitApplication", cuando: function (l) { return l.calificado_real === true; } },
  { name: "Schedule", cuando: function (l) { return l.agendo === true; } },
  { name: "CompleteRegistration", cuando: function (l) { return l.show_up === true; } },
  { name: "Purchase", cuando: function (l) { return l.outcome === "cerrado" && Number(l.monto) > 0; } }
];

function sha(v) { return v ? [crypto.createHash("sha256").update(v).digest("hex")] : undefined; }

function userData(l) {
  const t = l.tracking || {};
  const email = String(l.email || "").trim().toLowerCase();
  const real = email && !/@sin-email\.local$/.test(email);
  const partes = String(l.name || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const ud = {
    em: real ? sha(email) : undefined,
    ph: sha(String(l.phone || "").replace(/\D/g, "")),
    fn: sha(partes[0] || ""),
    ln: sha(partes.slice(1).join(" ")),
    external_id: real ? sha(email) : sha(l.id),
    client_ip_address: t.ip || undefined,
    client_user_agent: t.ua || undefined,
    fbp: t.fbp || undefined,
    fbc: t.fbc || undefined
  };
  Object.keys(ud).forEach(function (k) { if (ud[k] === undefined) delete ud[k]; });
  return ud;
}

function pendientes(l) {
  const enviados = (l.tracking || {}).capi_sent || {};
  return EVENTOS.filter(function (e) { return e.cuando(l) && !enviados[e.name]; }).map(function (e) { return e.name; });
}

async function enviar(l, nombres) {
  const pixel = (process.env.META_PIXEL_ID || "").trim();
  const token = (process.env.META_CAPI_TOKEN || "").trim();
  if (!pixel || !token) throw new Error("falta META_PIXEL_ID o META_CAPI_TOKEN");
  const t = l.tracking || {};
  const ahora = Math.floor(Date.now() / 1000);
  const data = nombres.map(function (n) {
    const ev = {
      event_name: n,
      event_id: l.id + "_" + n,          // el mismo id si se reintenta: Meta no lo cuenta dos veces
      event_time: ahora,
      action_source: "website",
      event_source_url: t.page || (marca.urlBase() + "/"),
      user_data: userData(l),
      custom_data: { content_name: l.ventas_dia || undefined }
    };
    if (n === "Purchase") ev.custom_data = { value: Number(l.monto), currency: "USD", content_name: l.programa || marca.PROGRAMA };
    return ev;
  });
  const body = { data: data };
  if (process.env.META_TEST_EVENT_CODE) body.test_event_code = process.env.META_TEST_EVENT_CODE.trim();
  const r = await fetch("https://graph.facebook.com/" + META_API_VERSION + "/" + encodeURIComponent(pixel) +
    "/events?access_token=" + encodeURIComponent(token), {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(6000)
  });
  if (!r.ok) { const txt = await r.text().catch(function () { return ""; }); throw new Error("HTTP " + r.status + " " + txt.slice(0, 300)); }
}

// Manda lo que falte para este lead y lo marca como enviado. Devuelve el lead actualizado.
// Nunca hace fallar el guardado del panel.
async function sincronizar(lead) {
  try {
    if (!lead || (lead.tracking || {}).no_contar) return lead;
    const nombres = pendientes(lead);
    if (!nombres.length) return lead;
    await enviar(lead, nombres);
    const ahora = new Date().toISOString();
    for (let i = 0; i < 3; i++) {
      const filas = await supabase.rest("GET", "pipeline?select=*&id=eq." + encodeURIComponent(lead.id));
      const actual = filas && filas[0];
      if (!actual) return lead;
      const tr = Object.assign({}, actual.tracking || {});
      tr.capi_sent = Object.assign({}, tr.capi_sent);
      nombres.forEach(function (n) { tr.capi_sent[n] = ahora; });
      const rows = await supabase.patch("pipeline", "id=eq." + lead.id + "&updated_at=eq." + encodeURIComponent(actual.updated_at), { tracking: tr });
      if (rows && rows.length) return rows[0];
    }
    return lead;
  } catch (e) {
    console.error("Meta CAPI (paneles):", e.message);
    return lead;
  }
}

module.exports = { sincronizar: sincronizar, pendientes: pendientes, EVENTOS: EVENTOS };
