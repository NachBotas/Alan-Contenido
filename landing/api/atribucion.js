// GET /api/atribucion?desde=AAAA-MM-DD&hasta=AAAA-MM-DD → panel de atribución (SOP, sección 8).
// Clave: ATRIBUCION_KEY si está; si no, RESULTADOS_KEY (nunca la del equipo).
// Variables de Meta (si faltan, el panel funciona igual sin columnas de gasto):
//   META_ADS_TOKEN        Token de usuario del sistema con ads_read (Sensitive). No es el de CAPI.
//   META_AD_ACCOUNT       IDs de las cuentas publicitarias, sin act_, separados por coma. Siempre se suman
//                         también las de marca.js (META.CUENTAS_PUBLICITARIAS); el token tiene que tener acceso a todas.
//   META_ARS_POR_USD      Opcional. Pesos por dólar para pasar a USD el gasto de las cuentas en ARS.
//                         Si no está, se usa el dólar oficial (venta) del día, de dolarapi.com.
//   META_CAMPAIGN_PREFIX  Texto que llevan todas las campañas del lanzamiento. Default: META.PREFIJO_CAMPANAS de marca.js.
// CPL, CPL calificado, % calificado y conversión se calculan solo sobre leads de pauta, como Ads Manager.
const supabase = require("./_lib/supabase");
const { sinAcceso } = require("./_lib/equipo");
const { embudo } = require("./_lib/tasas");
const marca = require("./_lib/marca");

const META_API_VERSION = process.env.META_API_VERSION || "v23.0";
const TZ = "America/Argentina/Buenos_Aires";
const fDia = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });

function limite(dia, fin) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia || "")) return null;
  return new Date(dia + (fin ? "T23:59:59.999" : "T00:00:00.000") + "-03:00").getTime();
}
function adId(t) { const v = String((t || {}).utm_content || ""); return /^\d{6,}$/.test(v) ? v : null; }
function esPauta(t) {
  t = t || {};
  return String(t.utm_medium || "").toLowerCase() === "paid" || /^(fb|facebook|ig|instagram|meta)$/i.test(String(t.utm_source || "")) || !!t.fbclid;
}
function fuente(t) {
  t = t || {};
  if (t.origen_manual) return "manual: " + t.origen_manual;
  if (t.utm_source) return t.utm_source + " / " + (t.utm_medium || "—");
  if (t.fbclid) return "Meta (sin UTMs)";
  if (t.referrer) { try { return "referido: " + new URL(t.referrer).hostname; } catch (e) { /* sigue */ } }
  return "directo";
}
function div(a, b, dec) { if (!b || a == null) return null; const m = Math.pow(10, dec || 0); return Math.round((a / b) * m) / m; }
function accion(actions, tipo) {
  const a = (actions || []).find(function (x) { return x.action_type === tipo; });
  return a ? Number(a.value) || 0 : 0;
}

// Cuentas publicitarias del lanzamiento que se suman siempre (marca.js). Usan el mismo píxel.
const CUENTAS_LANZAMIENTO = marca.META.CUENTAS_PUBLICITARIAS.map(String);
function cuentas() {
  const env = String(process.env.META_AD_ACCOUNT || "").split(",").map(function (c) { return c.trim().replace(/^act_/, ""); }).filter(Boolean);
  return env.concat(CUENTAS_LANZAMIENTO).filter(function (c, i, a) { return /^\d+$/.test(c) && a.indexOf(c) === i; });
}

// Suma el día por día de varias cuentas en una fila por fecha.
function sumarDias(listas) {
  const m = {};
  listas.forEach(function (l) {
    l.forEach(function (d) {
      const x = m[d.date_start] = m[d.date_start] || { date_start: d.date_start, spend: 0, impressions: 0, inline_link_clicks: 0, lpv: 0 };
      x.spend += Number(d.spend) || 0; x.impressions += Number(d.impressions) || 0;
      x.inline_link_clicks += Number(d.inline_link_clicks) || 0; x.lpv += accion(d.actions, "landing_page_view");
    });
  });
  return Object.keys(m).sort().map(function (k) {
    const x = m[k];
    return { date_start: x.date_start, spend: x.spend, impressions: x.impressions, inline_link_clicks: x.inline_link_clicks,
      actions: [{ action_type: "landing_page_view", value: x.lpv }] };
  });
}

// Moneda de cada cuenta: el gasto de Meta viene en esa moneda y el panel muestra todo en USD.
async function monedaCuenta(cuenta) {
  const token = (process.env.META_ADS_TOKEN || "").trim();
  const r = await fetch("https://graph.facebook.com/" + META_API_VERSION + "/act_" + encodeURIComponent(cuenta) +
    "?fields=currency&access_token=" + encodeURIComponent(token), { signal: AbortSignal.timeout(8000) });
  const j = await r.json().catch(function () { return {}; });
  if (!r.ok || j.error) throw new Error((j.error && j.error.message) || ("HTTP " + r.status));
  return String(j.currency || "USD").toUpperCase();
}

let cambioCache = null;
async function arsPorUsd() {
  const fijo = Number(String(process.env.META_ARS_POR_USD || "").replace(",", "."));
  if (fijo > 0) return { valor: fijo, fuente: "META_ARS_POR_USD" };
  if (cambioCache && Date.now() - cambioCache.t < 3600e3) return cambioCache.v;
  const r = await fetch("https://dolarapi.com/v1/dolares/oficial", { signal: AbortSignal.timeout(5000) });
  const j = await r.json().catch(function () { return {}; });
  const v = Number(j.venta);
  if (!(v > 0)) throw new Error("no se pudo leer el dólar oficial");
  cambioCache = { t: Date.now(), v: { valor: v, fuente: "dólar oficial (venta)" } };
  return cambioCache.v;
}

function aUsd(filas, factor) {
  if (factor === 1) return filas;
  return filas.map(function (f) { return Object.assign({}, f, { spend: (Number(f.spend) || 0) * factor }); });
}

async function metaGet(cuenta, params) {
  const token = (process.env.META_ADS_TOKEN || "").trim();
  let url = "https://graph.facebook.com/" + META_API_VERSION + "/act_" + encodeURIComponent(cuenta) + "/insights?" +
    new URLSearchParams(Object.assign({ access_token: token, limit: "500" }, params)).toString();
  const out = [];
  for (let i = 0; i < 20 && url; i++) {
    const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.error) throw new Error((j.error && j.error.message) || ("HTTP " + r.status));
    out.push.apply(out, j.data || []);
    url = j.paging && j.paging.next;
  }
  return out;
}

async function leerMeta(desdeDia, hastaDia) {
  const token = (process.env.META_ADS_TOKEN || "").trim();
  const prefijo = (process.env.META_CAMPAIGN_PREFIX || marca.META.PREFIJO_CAMPANAS).trim();
  if (!token) return { conectado: false, motivo: "Falta META_ADS_TOKEN en Vercel" };
  const base = { time_range: JSON.stringify({ since: desdeDia, until: hastaDia }) };
  if (prefijo) base.filtering = JSON.stringify([{ field: "campaign.name", operator: "CONTAIN", value: prefijo }]);
  const lista = cuentas();
  let cambio = null;
  const res = await Promise.all(lista.map(function (cuenta) {
    return Promise.all([
      monedaCuenta(cuenta).then(async function (moneda) {
        if (moneda === "USD") return 1;
        if (moneda === "ARS") { cambio = cambio || await arsPorUsd(); return 1 / cambio.valor; }
        throw new Error("la cuenta está en " + moneda + " y el panel solo convierte ARS");
      }),
      metaGet(cuenta, Object.assign({ level: "ad", fields: "ad_id,ad_name,campaign_name,adset_name,spend,impressions,inline_link_clicks,actions" }, base)),
      metaGet(cuenta, Object.assign({ level: "account", time_increment: "1", fields: "spend,impressions,inline_link_clicks,actions" }, base))
    ]).then(function (r) { return { cuenta: cuenta, porAnuncio: aUsd(r[1], r[0]), porDia: aUsd(r[2], r[0]), enPesos: r[0] !== 1 }; },
      function (e) { console.error("Meta insights " + cuenta + ":", e.message); return { cuenta: cuenta, error: e.message }; });
  }));
  const ok = res.filter(function (r) { return !r.error; });
  const fallas = res.filter(function (r) { return r.error; });
  if (!ok.length) return { conectado: false, cuentas: lista, motivo: "Meta respondió: " + fallas.map(function (f) { return f.cuenta + ": " + f.error; }).join(" · ") };
  return {
    conectado: true, prefijo: prefijo || null, cuentas: ok.map(function (r) { return r.cuenta; }),
    cambio: ok.some(function (r) { return r.enPesos; }) && cambio ? cambio : null,
    aviso: fallas.length ? "No se pudo leer la cuenta " + fallas.map(function (f) { return f.cuenta + " (" + f.error + ")"; }).join(" · ") + ": su gasto no está sumado. Revisá que el token tenga acceso a esa cuenta." : null,
    porAnuncio: [].concat.apply([], ok.map(function (r) { return r.porAnuncio; })),
    porDia: sumarDias(ok.map(function (r) { return r.porDia; }))
  };
}

module.exports = async function handler(req, res) {
  const clave = process.env.ATRIBUCION_KEY ? "ATRIBUCION_KEY" : "RESULTADOS_KEY";
  if (sinAcceso(req, res, clave)) return;
  if (req.method !== "GET") return res.status(405).json({ ok: false, error: "Solo GET" });
  const q = req.query || Object.fromEntries(new URL(req.url, "http://x").searchParams);
  const desde = limite(q.desde, false), hasta = limite(q.hasta, true);
  const enRango = function (iso) {
    if (!iso) return false;
    const t = new Date(iso).getTime();
    return (desde === null || t >= desde) && (hasta === null || t <= hasta);
  };

  try {
    const [leadsAll, pipelineAll] = await Promise.all([
      supabase.selectAll("leads", "select=created_at,email,completo,calificado,tracking"),
      supabase.selectAll("pipeline", "select=*")
    ]);
    const leads = leadsAll.filter(function (l) { return l.completo && enRango(l.created_at); });
    const pipeline = pipelineAll.filter(function (r) { return enRango(r.created_at); });

    // Rango de días para Meta: el pedido, o desde el primer lead hasta hoy
    const hoy = fDia.format(new Date());
    const primero = leadsAll.reduce(function (m, l) { return !m || l.created_at < m ? l.created_at : m; }, null);
    const desdeDia = q.desde || (primero ? fDia.format(new Date(primero)) : hoy);
    const hastaDia = q.hasta || hoy;
    const meta = await leerMeta(desdeDia, hastaDia);

    const anuncios = {};   // ad_id → datos de Meta
    if (meta.conectado) meta.porAnuncio.forEach(function (a) { anuncios[a.ad_id] = a; });

    // ---------- Por anuncio (solo leads de pauta) ----------
    const filas = {};
    const fila = function (id) {
      const m = anuncios[id] || {};
      return (filas[id] = filas[id] || { ad_id: id, anuncio: m.ad_name || null, campana: m.campaign_name || null, conjunto: m.adset_name || null,
        gasto: m.spend != null ? Number(m.spend) : null, impresiones: Number(m.impressions) || 0, clics: Number(m.inline_link_clicks) || 0,
        vistas: accion(m.actions, "landing_page_view"), leads: 0, calificados: 0, pipe: [] });
    };
    leads.forEach(function (l) {
      if (!esPauta(l.tracking)) return;
      const f = fila(adId(l.tracking) || "sin-anuncio");
      if (!f.campana && l.tracking.utm_campaign) f.campana = l.tracking.utm_campaign;
      f.leads++; if (l.calificado) f.calificados++;
    });
    pipeline.forEach(function (r) { const t = r.tracking || {}; if (esPauta(t)) fila(adId(t) || "sin-anuncio").pipe.push(r); });
    Object.keys(anuncios).forEach(function (id) { fila(id); }); // anuncios con gasto y sin leads también aparecen

    const metricas = function (f) {
      const e = embudo(f.pipe);
      return { ad_id: f.ad_id, anuncio: f.anuncio, campana: f.campana, conjunto: f.conjunto, gasto: f.gasto,
        impresiones: f.impresiones, clics: f.clics, vistas: f.vistas, leads: f.leads, calificados: f.calificados,
        pctCalificado: div(f.calificados * 100, f.leads, 1), cpl: div(f.gasto, f.leads, 2), cplCalificado: div(f.gasto, f.calificados, 2),
        agendas: e.agendados, costoAgenda: div(f.gasto, e.agendados, 2), ventas: e.ventas, cpa: div(f.gasto, e.ventas, 2),
        cash: e.cash, roas: div(e.cash, f.gasto, 2), ctr: div(f.clics * 100, f.impresiones, 2), cpm: div((f.gasto || 0) * 1000, f.impresiones, 2) };
    };
    const porAnuncio = Object.keys(filas).map(function (id) { return metricas(filas[id]); })
      .sort(function (a, b) { return (b.gasto || 0) - (a.gasto || 0) || b.leads - a.leads; });

    // ---------- Por campaña ----------
    const camp = {};
    Object.keys(filas).forEach(function (id) {
      const f = filas[id], k = f.campana || (id === "sin-anuncio" ? "Sin anuncio identificable" : "Sin nombre");
      const c = camp[k] = camp[k] || { ad_id: null, anuncio: null, campana: k, gasto: null, impresiones: 0, clics: 0, vistas: 0, leads: 0, calificados: 0, pipe: [] };
      if (f.gasto != null) c.gasto = (c.gasto || 0) + f.gasto;
      c.impresiones += f.impresiones; c.clics += f.clics; c.vistas += f.vistas;
      c.leads += f.leads; c.calificados += f.calificados; c.pipe = c.pipe.concat(f.pipe);
    });
    const porCampana = Object.keys(camp).map(function (k) { return metricas(camp[k]); })
      .sort(function (a, b) { return (b.gasto || 0) - (a.gasto || 0) || b.leads - a.leads; });

    // ---------- Por fuente (todos los leads: pauta, sin pauta, manual) ----------
    const fu = {};
    leads.forEach(function (l) { const k = fuente(l.tracking); const x = fu[k] = fu[k] || { fuente: k, leads: 0, calificados: 0, pipe: [] }; x.leads++; if (l.calificado) x.calificados++; });
    pipelineAll.filter(function (r) { return enRango(r.created_at); }).forEach(function (r) {
      const k = fuente(r.tracking); const x = fu[k] = fu[k] || { fuente: k, leads: 0, calificados: 0, pipe: [] }; x.pipe.push(r);
    });
    const porFuente = Object.keys(fu).map(function (k) {
      const x = fu[k], e = embudo(x.pipe);
      return { fuente: k, leads: x.leads, calificados: x.calificados, pctCalificado: div(x.calificados * 100, x.leads, 1), agendas: e.agendados, ventas: e.ventas, cash: e.cash };
    }).sort(function (a, b) { return b.leads - a.leads; });

    // ---------- Día por día ----------
    const dias = {};
    const dia = function (d) { return (dias[d] = dias[d] || { dia: d, leads: 0, calificados: 0, gasto: null, impresiones: 0, clics: 0, vistas: 0 }); };
    leads.forEach(function (l) { if (!esPauta(l.tracking)) return; const d = dia(fDia.format(new Date(l.created_at))); d.leads++; if (l.calificado) d.calificados++; });
    if (meta.conectado) meta.porDia.forEach(function (m) {
      const d = dia(m.date_start); d.gasto = Number(m.spend) || 0; d.impresiones = Number(m.impressions) || 0;
      d.clics = Number(m.inline_link_clicks) || 0; d.vistas = accion(m.actions, "landing_page_view");
    });
    const porDia = Object.keys(dias).sort().map(function (k) {
      const d = dias[k];
      return Object.assign(d, { pctCalificado: div(d.calificados * 100, d.leads, 1), cpl: div(d.gasto, d.leads, 2), cplCalificado: div(d.gasto, d.calificados, 2),
        cpm: div((d.gasto || 0) * 1000, d.impresiones, 2), ctr: div(d.clics * 100, d.impresiones, 2), conversion: div(d.leads * 100, d.vistas, 1) });
    });

    // ---------- Totales de pauta ----------
    const pauta = leads.filter(function (l) { return esPauta(l.tracking); });
    const ePauta = embudo(pipeline.filter(function (r) { return esPauta(r.tracking); }));
    const gasto = meta.conectado ? meta.porDia.reduce(function (s, m) { return s + (Number(m.spend) || 0); }, 0) : null;
    const impresiones = meta.conectado ? meta.porDia.reduce(function (s, m) { return s + (Number(m.impressions) || 0); }, 0) : 0;
    const clics = meta.conectado ? meta.porDia.reduce(function (s, m) { return s + (Number(m.inline_link_clicks) || 0); }, 0) : 0;
    const vistas = meta.conectado ? meta.porDia.reduce(function (s, m) { return s + accion(m.actions, "landing_page_view"); }, 0) : 0;
    const califPauta = pauta.filter(function (l) { return l.calificado; }).length;
    const sinAnuncio = pauta.filter(function (l) { return !adId(l.tracking); }).length;

    return res.status(200).json({
      ok: true,
      periodo: { desde: desdeDia, hasta: hastaDia },
      meta: { conectado: meta.conectado, motivo: meta.motivo || null, prefijo: meta.prefijo || null,
        aviso: meta.aviso || null, cambio: meta.cambio || null, cuenta: (meta.cuentas || cuentas()).join(" + ") },
      totales: {
        gasto: gasto, impresiones: impresiones, cpm: div((gasto || 0) * 1000, impresiones, 2), ctr: div(clics * 100, impresiones, 2),
        vistas: vistas, conversion: div(pauta.length * 100, vistas, 1),
        leadsPauta: pauta.length, leadsTotales: leads.length, calificadosPauta: califPauta,
        pctCalificado: div(califPauta * 100, pauta.length, 1), cpl: div(gasto, pauta.length, 2), cplCalificado: div(gasto, califPauta, 2),
        agendas: ePauta.agendados, costoAgenda: div(gasto, ePauta.agendados, 2), ventas: ePauta.ventas, cpa: div(gasto, ePauta.ventas, 2),
        cash: ePauta.cash, roas: div(ePauta.cash, gasto, 2), sinAnuncio: sinAnuncio
      },
      porAnuncio: porAnuncio, porCampana: porCampana, porFuente: porFuente, porDia: porDia
    });
  } catch (e) {
    console.error("atribucion:", e.message);
    return res.status(502).json({ ok: false, error: "No se pudo leer la base" });
  }
};
