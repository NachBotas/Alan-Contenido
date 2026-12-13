// Embudo y tasas del War Room, con las definiciones del SOP (sección 7).
// Lo usan /api/resultados y, después, la atribución: una sola definición para todo.
//
// Embudo acumulativo: si vendió, se presentó; si se presentó, agendó; si agendó,
// contestó y fue contactado (aunque el SDR no lo haya marcado). Así ninguna tasa pasa del 100%.
// Los marcados "No contar" quedan afuera de las tasas y se informan aparte.

function pasos(r) {
  const vendido = r.outcome === "cerrado" && Number(r.monto) > 0;
  const show = r.show_up === true || vendido;
  const agendado = r.agendo === true || show;
  const contesto = r.contacted === true || agendado || r.meaningful === true || r.calificado_real === true || r.calificado_real === false;
  const contactado = (r.dials || 0) > 0 || contesto;
  return { vendido: vendido, show: show, agendado: agendado, contesto: contesto, contactado: contactado, conversacion: r.meaningful === true };
}

function tasa(n, d) { return { n: n, d: d, pct: d ? Math.round((n / d) * 1000) / 10 : null }; }

function embudo(rows) {
  const base = rows.filter(function (r) { return !(r.tracking || {}).no_contar; });
  const c = { leads: base.length, contactados: 0, contestaron: 0, conversaciones: 0, agendados: 0, shows: 0, ventas: 0, cash: 0, dials: 0 };
  base.forEach(function (r) {
    const p = pasos(r);
    if (p.contactado) { c.contactados++; c.dials += r.dials || 0; }
    if (p.contesto) c.contestaron++;
    if (p.conversacion) c.conversaciones++;
    if (p.agendado) c.agendados++;
    if (p.show) c.shows++;
    if (p.vendido) { c.ventas++; c.cash += Number(r.monto) || 0; }
  });
  c.noContar = rows.length - base.length;
  c.tasas = {
    contacto: tasa(c.contactados, c.leads),
    pickup: tasa(c.contestaron, c.contactados),
    conversacion: tasa(c.conversaciones, c.contestaron),
    agenda: tasa(c.agendados, c.contestaron),
    showup: tasa(c.shows, c.agendados),
    cierre: tasa(c.ventas, c.shows)
  };
  c.dialsProm = c.contactados ? Math.round((c.dials / c.contactados) * 10) / 10 : null;
  c.aov = c.ventas ? Math.round(c.cash / c.ventas) : null;
  return c;
}

// Agrupa y calcula el embudo de cada grupo. Ordena por tasa de cierre, después por ventas.
function ranking(rows, campo) {
  const grupos = {};
  rows.forEach(function (r) { const k = r[campo]; if (k) (grupos[k] = grupos[k] || []).push(r); });
  return Object.keys(grupos).map(function (k) { return Object.assign({ nombre: k }, embudo(grupos[k])); })
    .sort(function (a, b) { return (b.tasas.cierre.pct || 0) - (a.tasas.cierre.pct || 0) || b.ventas - a.ventas || b.agendados - a.agendados; });
}

module.exports = { pasos: pasos, embudo: embudo, ranking: ranking, tasa: tasa };
