# GHL de Alan: lo que hay que tocar a mano (workflows y envíos)

Ya está hecho por API (04/12/26):
- 17 plantillas `A1012 · 01` a `A1012 · 17`, textuales del guion de Felipe en Marketing → Emails → Templates
  (texto en `outputs/2026-12-04-mails-ghl.md`).
- Etiquetas `registrado-10dic` y `confirmo-10dic`.

La API de GHL no deja crear ni editar workflows, así que esto va a mano.
El remitente se pone en cada envío, porque la plantilla no lo guarda:
- **From name:** Alan
- **From email:** alumnos@mail.alanmiqueas.com

El asunto tampoco viaja con la plantilla: se copia de la tabla del final.

## 1. Workflow de registro (reusar "N0212 - Registros")

"N0212 - Registros" se importó el 03/12 desde el lanzamiento de Nico. Abrilo
y dejalo así (o duplicalo como `A1012 · Registro` y despublicá el viejo):

1. **Trigger:** Contact Tag → Added → `registrado-10dic`. Sacá
   `registrado-2dic` o cualquier otra etiqueta de Nico.
2. **Send Email:** plantilla `A1012 · 01` (la confirmación). Asunto: *Tu
   lugar está confirmado. Te falta un solo paso 👇*. Es el mismo que muestra
   la página de gracias. Remitente: Alan / alumnos@mail.alanmiqueas.com.
3. Borrá cualquier otro Send Email, SMS o texto que mencione a Nico,
   MercadoLibre o la clase de Nico.

## 2. CONFIRMO: no va

No se pide confirmar (Felipe, 04/12/26): al registrarse llega un solo mail
y los recursos van por el grupo. Falta alinear la página de gracias y el
video de bienvenida, que todavía piden responder CONFIRMO.

## 3. Mails con fecha (del 02 al 17): campañas programadas

Van a todos los registrados en un día y hora fijos, así que conviene
programarlos como campañas y no como workflow. Marketing → Emails →
Campaigns → New → elegir la plantilla:
- **Destinatarios:** etiqueta `registrado-10dic`.
- **Remitente:** Alan / alumnos@mail.alanmiqueas.com.
- **Zona horaria:** Argentina.

⚠️ **El 02 sale hoy, viernes 4/12, a las 09:00.** Si ya pasó esa hora,
mandalo apenas esté cargado. Si no, sacá la línea "Mañana te cuento…" del 02,
porque el 03 sale igual mañana.

| Plantilla | Cuándo (ARG) | Asunto |
|---|---|---|
| 02 | vie 4/12 09:00 | Me cansé de los traders vendehumo 💨 |
| 03 | sáb 5/12 09:00 | Quemaba cuentas una atrás de la otra 🔥 |
| 04 | dom 6/12 09:00 | ¿Por qué entraste en tu último trade ganador? |
| 05 | lun 7/12 09:00 | Te dieron 50 videos y te largaron solo |
| 06 | mar 8/12 09:00 | Miro 3 cosas. Si falta una, no opero. |
| 07 | mié 9/12 09:00 | Uno de mis retiros (y lo que hay detrás) |
| 08 | mié 9/12 18:00 | Mañana a las 19. Traé tu último trade 📈 |
| 09 | jue 10/12 08:00 | Hoy abro mi gráfico 📈 |
| 10 | jue 10/12 12:00 | ¿Sabés por qué te fue bien el mes que retiraste? |
| 11 | jue 10/12 16:00 | Faltan 3 horas, pero antes te debo algo |
| 12 | jue 10/12 18:00 | Falta una hora. Preparate |
| 13 | jue 10/12 18:45 | En 15 minutos arrancamos |
| 14 | jue 10/12 19:00 | Estamos en VIVO 🔴 |
| 15 | vie 11/12 09:00 | Lo de anoche |
| 16 | sáb 12/12 09:00 | "Más del doble de lo que gano en mi trabajo" |
| 17 | dom 13/12 09:00 | Si no te funciona, te devolvemos la plata (y algo más) |

En rojo, dentro de cada plantilla, quedó lo que falta: capturas, link de la
llamada, duración de la clase, regalos, grabación y bono. No se programa una
campaña con algo en rojo.

## 4. Otros restos de Nico en la subcuenta (no toqué nada)

- Workflows importados el 03/12: "W0212 · 2 · Chat registro", "Aviso al
  equipo", "p3 a war room", "recordatorio clase 1 hora" (borrador). Revisar
  que no tengan textos de Nico ni etiquetas `registrado-2dic`.
- Unas 170 etiquetas `w1011-…` del webinar de Nico, y campos personalizados
  de MercadoLibre ("¿Cuánto facturás actualmente por mes en Mercado Libre?",
  etc.). No molestan a los mails. Si querés, se borran desde Settings, pero
  ojo: borrar un campo borra los datos que tenga.
- Dominio `mail.alanmiqueas.com`: sigue pendiente verificar SPF, DKIM y DMARC
  en Settings → Email Services antes del primer envío.
