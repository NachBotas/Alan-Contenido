// Acceso a Supabase (PostgREST) desde el servidor. Lo usan el registro y los paneles.
// Variables de entorno: SUPABASE_URL y SUPABASE_SERVICE_KEY (service_role o sb_secret_...).
// Los archivos de api/ que empiezan con "_" no se publican como endpoints.

function config() {
  // Acepta la URL del proyecto con o sin /rest/v1 al final (la de "Data API" lo trae).
  const url = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
  const key = (process.env.SUPABASE_SERVICE_KEY || "").trim();
  return url && key ? { url: url, key: key } : null;
}

function headers(key, extra) {
  const h = { apikey: key, "Content-Type": "application/json" };
  // Las claves nuevas (sb_secret_...) no son JWT: van solo en apikey.
  if (!key.startsWith("sb_")) h.Authorization = "Bearer " + key;
  return Object.assign(h, extra || {});
}

async function rest(method, path, body, extraHeaders) {
  const c = config();
  if (!c) throw new Error("Faltan SUPABASE_URL o SUPABASE_SERVICE_KEY");
  const r = await fetch(c.url + "/rest/v1/" + path, {
    method: method,
    headers: headers(c.key, extraHeaders),
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000)
  });
  const text = await r.text().catch(function () { return ""; });
  if (!r.ok) throw new Error(method + " " + path.split("?")[0] + " → HTTP " + r.status + " " + text.slice(0, 300));
  try { return text ? JSON.parse(text) : null; } catch (e) { return null; }
}

// Inserta; si ya existe una fila con el mismo valor en `conflict`:
//   mode "merge"  → actualiza solo las columnas enviadas
//   mode "ignore" → no toca nada
// Con returning: true devuelve las filas escritas (con "ignore", solo las que se insertaron).
function upsert(table, rows, conflict, mode, returning) {
  const resolution = mode === "ignore" ? "ignore-duplicates" : "merge-duplicates";
  return rest("POST", table + "?on_conflict=" + encodeURIComponent(conflict), rows,
    { Prefer: "resolution=" + resolution + ",return=" + (returning ? "representation" : "minimal") });
}

function insert(table, rows) {
  return rest("POST", table, rows, { Prefer: "return=representation" });
}

// PATCH con filtros de PostgREST (ej. "id=eq.123&assigned_sdr=is.null"). Devuelve las filas cambiadas.
function patch(table, filters, body) {
  return rest("PATCH", table + "?" + filters, body, { Prefer: "return=representation" });
}

// SELECT paginado de a 1.000 filas (Supabase corta ahí cada pedido).
async function selectAll(table, query) {
  const out = [];
  const size = 1000;
  for (let from = 0; ; from += size) {
    const page = await rest("GET", table + "?" + (query || "select=*"), undefined,
      { "Range-Unit": "items", Range: from + "-" + (from + size - 1) });
    out.push.apply(out, page || []);
    if (!page || page.length < size) return out;
  }
}

module.exports = { config: config, rest: rest, upsert: upsert, insert: insert, patch: patch, selectAll: selectAll };
