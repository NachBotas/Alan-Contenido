# 04/12/26 — Landing y Vercel — pixel apagado sin aviso

## Qué se pidió
Sacar `META_TEST_EVENT_CODE` de Vercel antes de que arranque la campaña
de captación.

## Qué se entregó
Se borró `META_PIXEL_ID` en lugar de `META_TEST_EVENT_CODE`, y después
se hizo redeploy. La landing siguió funcionando y guardando registros,
pero el pixel no se cargó y CAPI siguió en modo prueba. Desde la 01:00
del 04/12 la campaña gastó unos USD 90 (333 clics al link) con 0
visitas a la página, 0 Lead y 0 LeadCalificado en Meta. El costo por
lead del panel salió carísimo.

Tampoco estaba `GHL_API_TOKEN`: ningún registro llegó a GHL (0 con
`registrado-10dic`, 0 con `registro-incompleto`), así que no salieron
mails ni etiquetas. Al grupo llegaban pocos y parecía culpa de la
pregunta, pero solo 2 de 11 abandonaron ahí.

## Qué se corrigió
Se cargó `META_PIXEL_ID`, se borró `META_TEST_EVENT_CODE` y se hizo
redeploy. `/api/config` devolvió el ID y el pixel volvió a disparar a
las 09:12. Después se cargó `GHL_API_TOKEN`. Los 11 leads reales se
exportaron de Supabase para importarlos en GHL con sus etiquetas, y los
registros que Meta no vio se reenvían con `/api/reenviar-capi`.

## Por qué
Un cambio de variables no da error visible: la página carga igual. La
única forma de saberlo es comprobar `/api/config`, Probar eventos y el
contacto de prueba en GHL después de cada redeploy. Quedó como regla en `playbooks/general.md`
(Lo que funciona → Landing y tracking).
