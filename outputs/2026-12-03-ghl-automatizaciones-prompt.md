# GHL: copiar las automatizaciones de Nico a la subcuenta de Alan — prompt para la extensión

**BORRADOR.** Sirve para Claude in Chrome. Se hace en dos tandas:

1. **Tanda 1 (este prompt):** la extensión copia los workflows de Nico a la
   subcuenta de Alan con un snapshot. Después les cambia todo lo que no es
   texto (disparadores, fechas, dominios, etiquetas y campos) y te devuelve
   todos los textos tal como vinieron.
2. **Tanda 2:** le pasás esos textos a Claude Code. Con eso escribe los de
   Alan y te da el segundo prompt para reemplazarlos.

Todo queda en **borrador**. No se publica nada hasta la prueba de punta a
punta. En la subcuenta de Nico no se toca nada.

Datos de Alan que usa el prompt (de `landing/api/_lib/marca.js` y
`CONTEXTO.md`):

| Dato | Valor |
|---|---|
| Etiqueta de registro (la pone la landing) | `registrado-10dic` |
| Otras etiquetas de la landing | `registro-incompleto`, `calificado` |
| Etiqueta de confirmación | `confirmo-10dic` |
| Clase | jueves 10/12/2026, 19 hs (Argentina) |
| Dominio | `clase.alanmiqueas.com` |
| Asunto del mail de confirmación | Tu lugar para la clase del jueves 10/12 (respondé CONFIRMO) |
| Prefijo | `A1012` |

---

## Prompt (tanda 1)

Pegalo en la extensión con GHL abierto en Chrome, en la vista de agencia.

```
Necesito copiar las automatizaciones de una subcuenta de GoHighLevel a otra.
Origen: la subcuenta de Nico (Vexicom / Mercado Libre). Destino: la
subcuenta de Alan Miqueas (Trading AM).

REGLAS
- En la subcuenta de Nico NO cambies, publiques, pauses ni borres nada. Solo
  mirar y crear el snapshot.
- En la de Alan, todo queda en BORRADOR (Draft). No publiques ningún
  workflow.
- Antes de cada paso que crea o importa algo, mostrame qué vas a hacer y
  ESPERÁ MI OK.
- Si algo no coincide con lo que te digo o GHL marca un error, frená y
  contame. No lo resuelvas por tu cuenta.

PASO 1 — Inventario (solo mirar)
En la subcuenta de Nico, andá a Automation → Workflows y pasame una tabla
con TODOS los workflows: nombre, carpeta, estado (publicado o borrador) y
disparador. Marcá cuáles son de envío programado a toda la base (mensajes
con fecha y hora fija, sin que el contacto haga nada). Esperá mi OK.

PASO 2 — Snapshot
Agencia → Snapshots → crear snapshot de la subcuenta de Nico. Nombre:
"Nico → Alan A1012". Esperá mi OK.

PASO 3 — Cargarlo en la subcuenta de Alan
Cargá el snapshot en la subcuenta de Alan importando SOLO:
- los workflows que yo te confirme en el paso 1 (el registro y mail de
  confirmación, la respuesta CONFIRMO, el chat de registro W2, el aviso al
  equipo W5 y el de P3, si existe);
- los campos personalizados y las etiquetas que usan esos workflows.
NO importes los de envío programado a toda la base. NO importes
calendarios, pipelines, formularios, páginas, ni mails o mensajes sueltos.
Si GHL pide elegir qué hacer con lo que ya existe, elegí no pisar nada y
avisame. Esperá mi OK antes de confirmar la importación.

PASO 4 — Ajustes que no son texto (en la subcuenta de Alan)
Para cada workflow importado:
1. Renombralo: cambiá el prefijo de Nico (N0212, W1011 o similar) por
   "A1012". Ejemplo: "A1012 - W2 Chat registro".
2. Configuración: zona horaria America/Argentina/Buenos_Aires. "Permitir
   reingreso" apagado. "Detener al responder" apagado.
3. Disparadores:
   - donde diga "Etiqueta agregada" con la etiqueta de registro de Nico
     (registrado-…), cambiala por: registrado-10dic
   - donde una acción ponga la etiqueta de confirmación de Nico
     (confirmo-…), cambiala por: confirmo-10dic
4. Condiciones de fecha: en los recuadros Condition con "Current Day of
   month" u otra fecha, cambiá el día de la clase de Nico (9) por 10. Si hay
   horas, la clase de Alan es a las 19:00 de Argentina.
5. Webhooks: si una acción Webhook apunta a un dominio de Nico (vexicom u
   otro), cambiá solo el dominio por clase.alanmiqueas.com y dejá la misma
   ruta (por ejemplo /api/p3). Pasame la lista de las que cambiaste.
6. Remitente de mails y número de WhatsApp: tienen que ser los de Alan. Si
   quedó el de Nico o está vacío, NO lo completes: avisame.
7. Plantillas de WhatsApp: no van a existir en la cuenta de Alan. Dejá esos
   pasos como están y pasame la lista (workflow, paso y nombre de la
   plantilla de Nico).
8. W5 (aviso al equipo): pasame a quién avisa hoy (usuarios, número o
   canal). No lo cambies.

PASO 5 — Campos y etiquetas que necesita la landing
En la subcuenta de Alan, Settings → Custom Fields (Contacto). Creá los que
falten, con este nombre exacto:
- "Inversión disponible": desplegable con estas 4 opciones, exactas:
  Más de 2.000 dólares / Entre 1.000 y 2.000 dólares / Entre 500 y 1.000
  dólares / Menos de 500 dólares
- "Calificado": desplegable con Sí / No
- "UTM source", "UTM medium", "UTM campaign", "UTM content", "UTM term":
  texto
Etiquetas (Settings → Tags), si faltan: registrado-10dic,
registro-incompleto, calificado, confirmo-10dic.

PASO 6 — Devolverme los textos
Para cada workflow importado, en el orden en que aparecen los pasos,
copiame TEXTUALMENTE:
- cada mail: nombre del paso, asunto y cuerpo completo;
- cada WhatsApp o SMS: nombre del paso, texto completo, y botones con su
  texto exacto y a qué rama va cada uno;
- cada valor que se guarda en un campo personalizado (por ejemplo
  w1011_linea_i4): nombre del campo y texto;
- las esperas (cuánto tiempo) y las condiciones (qué evalúan).
No cambies ningún texto. Solo copialos. Al final, pasame un resumen: qué se
importó, qué cambiaste y qué quedó pendiente.
```

---

## Después de la tanda 1

Pegale a Claude Code lo que te devuelva la extensión en el paso 6. Con eso
escribe los textos de Alan y te da el prompt de la tanda 2:

- el mail de confirmación;
- el aviso del mail;
- los 3 botones de "qué te frena" (los 3 dolores);
- la calificación con los tramos de Alan;
- la oferta del chat;
- la respuesta a "Por ahora no".

Para usar las plantillas `a1012_…`, Meta tiene que haberlas aprobado.
