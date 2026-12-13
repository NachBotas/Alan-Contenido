# Configurar la landing y el War Room para una marca nueva

Proyecto de Vercel: HTML estático + funciones en `api/`. Hace el registro
(GHL + Meta píxel y API de conversiones deduplicados + Supabase + Discord),
la página de gracias, recursos, grabación, `/clase` y el War Room (SDR,
closer, supervisión, resultados, atribución).

Tres lugares para completar, y nada más:

1. **Marcadores `{{EN_MAYUSCULAS}}`** en los HTML y en `vercel.json`: el
   copy lo escribe el agente de cada página (`limitless-constructor-optin`,
   `limitless-constructor-thank-you`). Los datos salen de `CONTEXTO.md`.
   Nunca inventar números ni casos.
2. **`api/_lib/marca.js`**: datos de la marca que no son secretos.
3. **Variables de entorno en Vercel**: secretos e IDs de cuentas.

Para ver lo que falta: `grep -rn '{{' --exclude=CONFIGURAR.md .` tiene que
quedar vacío.

---

## 1. Marcadores

Los que se repiten en varios archivos llevan el mismo dato en todos.

### Comunes

| Marcador | Dónde | Qué va |
|---|---|---|
| `{{NOMBRE_INFOPRODUCTOR}}` | index | Nombre con el que se presenta (ej. "Juan") |
| `{{NOMBRE_MARCA}}` | index, gracias, warroom, resultados, atribucion, `marca.js` | Marca o programa |
| `{{NOMBRE_LANZAMIENTO}}` | warroom, supervisor, resultados, atribucion | Cómo se llama el lanzamiento en los paneles (ej. "Clase 15/3") |
| `{{TITULO_PESTANA}}` | index, gracias, grabacion | Título de la pestaña (ej. "Clase en vivo de Juan") |
| `{{LOGO_TEXTO}}` / `{{LOGO_RESALTADO}}` | index, gracias | Logo de texto: la segunda parte va resaltada |
| `{{ANIO}}` / `{{AVISO_LEGAL}}` | index, gracias | Año del © y aviso legal del footer (ej. "no está afiliado a…") |
| `{{SLUG_LANZAMIENTO}}` | index, gracias, grabacion, `vercel.json`, `marca.js` | Corto y sin espacios (ej. `15mar`). Arma `/gracias-15mar`, la etiqueta `registrado-15mar` y la marca de registro del navegador. **El mismo en todos** |
| `{{DOMINIO}}` | gracias, `marca.js` | Sin `https://` (ej. `clase.tumarca.com`) |
| `{{PANDA_HOST}}` | index, gracias | Host del reproductor de Panda (ej. `player-vz-xxxxxxxx-xxx.tv.pandavideo.com`): sale del embed de cualquier video | **Listo (03/12):** se usa vturb; el preconnect apunta a scripts.converteai.net.
| `{{FECHA_CLASE}}` | index, gracias | "Miércoles 15 de marzo" |
| `{{HORA_CLASE}}` | index, gracias | "19:00 hs, hora argentina" |
| `{{HORA_CLASE_CORTA}}` | gracias | "19:00" |
| `{{FECHA_HORA_CLASE}}` | index, recursos, `marca.js` | Fecha y hora en una línea: "miércoles 15 de marzo a las 19 hs (ARG)" |
| `{{FECHA_CLASE_ISO}}` | index, gracias | Con zona: `2026-03-15T19:00:00-03:00`. Mueve el contador y el calendario |
| `{{FECHA_CLASE_CORTA}}` | grabacion | "15/3" |
| `{{DIA_CLASE}}` | gracias | "miércoles" |
| `{{REGALO_EN_VIVO}}` | index, gracias, recursos | Qué se llevan los que estén en vivo |
| `{{PUNTO_1..3_TITULO}}` | index, grabacion | Los 3 temas de la clase |

### `index.html` (landing)

| Marcador | Qué va |
|---|---|
| `{{META_DESCRIPCION}}` | Descripción para Google y al compartir |
| `{{TITULAR}}` | Titular. Resaltados con `<span class="hl hl-1">`, `hl-2`, `hl-3` (ver comentario) |
| `{{SUBTITULO}}` | Bajada. Admite `<b>`, `<span class="todo">`, `<span class="pill">` |
| `{{VIDEO_VSL_PANDA}}` | ID del VSL en Panda (lo que va después de `?v=`). Si es vturb, pegar el código en `VSL_EMBED_HTML` | **Listo (03/12):** código vturb en `VSL_EMBED_HTML`.
| `{{PREGUNTA_CALIFICACION}}` | Pregunta del paso 2. Admite `<b>` |
| `{{OPCION_1..4_TEXTO}}` | Texto de cada opción. **Igual, letra por letra, al de `marca.js`** |
| `{{OPCION_1..4_PISO}}` | Número **entero** de cada opción (va a `ventas_dia_piso`, columna `int`). Se compara con el corte |
| `{{CORTE_CALIFICADO}}` | Número desde el que se es calificado (`piso >= corte`): dispara `LeadCalificado`, la etiqueta `calificado` y la entrada al War Room |
| `{{PRUEBA_ARIA}}`, `{{PRUEBA_TITULO}}` | Etiqueta accesible y título del carrusel de pruebas |
| `{{PRUEBA_1..3_IMAGEN}}` | Nombre del archivo en `img/` (ej. `panel.jpg`) |
| `{{PRUEBA_1..3_ALT}}`, `_TITULO`, `_TEXTO`, `_FALTA` | Texto alternativo, epígrafe (negrita + texto) y qué se ve si falta la imagen |
| `{{PUNTO_1..3_ETIQUETA}}`, `_TEXTO` | Etiqueta y texto de cada tema de la clase |
| `{{FOTO_INFOPRODUCTOR}}`, `{{FOTO_EPIGRAFE}}` | Foto vertical 4:5 en `img/` y su epígrafe |
| `{{BIO_PARRAFO_1..4}}`, `{{BIO_FRASE_DESTACADA}}` | Bio. Sumar o sacar párrafos sin problema |
| `{{DATO_1..3_NUMERO}}`, `_TEXTO` | Los 3 números de autoridad (solo con comprobante) |
| `{{FAQ_1..8_PREGUNTA}}`, `_RESPUESTA` | Preguntas frecuentes. Sumar o sacar `<details>` sin problema |
| `{{TITULAR_SIN_RESALTADOS}}` | El titular en texto plano, para el bloque final |

### `gracias.html`

| Marcador | Qué va |
|---|---|
| `{{GRACIAS_BAJADA}}` | Bajada bajo "Tu lugar está reservado" |
| `{{VIDEO_GRACIAS_PANDA}}` | ID del video de gracias en Panda (o código vturb en `VIDEO_EMBED_HTML`) | **Listo (03/12):** código vturb en `VIDEO_EMBED_HTML`.
| `{{ANALOGIA_PASOS}}` | Frase de por qué hacer los pasos |
| `{{GRACIAS_CIERRE}}` | Texto del bloque final |
| `{{ASUNTO_MAIL_CONFIRMACION}}` | Asunto **exacto** del mail de confirmación de GHL |
| `{{PALABRA_CONFIRMACION}}` | Palabra que tienen que responder (ej. CONFIRMO) |
| `{{EVENTO_TITULO_CALENDARIO}}`, `{{EVENTO_DESCRIPCION_CALENDARIO}}` | Título y descripción del evento (solo si `CALENDAR_URL` queda vacío y se usa Google Calendar) |

### `recursos.html`

`{{RECURSOS_TITULO_PESTANA}}`, `{{RECURSOS_META_DESCRIPCION}}`,
`{{RECURSOS_ANTETITULO}}`, `{{RECURSOS_TITULAR}}`, `{{RECURSOS_BAJADA}}` y,
por cada recurso, `{{RECURSO_N_TITULO}}`, `_TEXTO`, `_BOTON`. Los botones
abren `/recurso-1..3` (links en `vercel.json`).

### `grabacion.html`

| Marcador | Qué va |
|---|---|
| `{{GRABACION_TITULAR}}`, `{{GRABACION_BAJADA}}` | Titular (resaltado con `<mark>`) y bajada |
| `{{ID_GRABACION_DRIVE}}` | ID del archivo en Drive (compartido "cualquiera con el link") |
| `{{GRABACION_CTA_TEXTO}}` | Texto de la tarjeta de agenda |
| `{{GRABACION_PUNTO_1..3_TEXTO}}` | Bajada de cada tema |
| `{{LINK_AGENDA_LLAMADA}}` | Link del calendario de llamadas |

`/grabacion` hoy redirige a `/` (en `vercel.json`): borrar esas dos
redirecciones cuando la grabación esté lista.

### `vercel.json`

| Marcador | Qué va |
|---|---|
| `{{LINK_GRUPO_WHATSAPP}}` | Invitación al grupo (`/grupo`) |
| `{{LINK_CALENDARIO}}` | Evento de AddEvent (`/calendario`) |
| `{{LINK_VIDEO_1..3}}` | Videos que se mandan en los mails (`/video-N`) |
| `{{LINK_RECURSO_1..3}}` | PDFs del CONFIRMO (`/recurso-N`) |
| `{{SLUG_LANZAMIENTO}}` | El de arriba: arma `/gracias-<slug>` |

Si sobra alguna redirección, se borra entera. Vercel no publica si queda un
`{{…}}`.

## 2. `api/_lib/marca.js`

| Bloque | Qué completar |
|---|---|
| `NOMBRE_MARCA`, `DOMINIO`, `SLUG_LANZAMIENTO`, `PROGRAMA` | Los mismos datos que en los HTML. `PROGRAMA` es el `content_name` del `Purchase` |
| `PREGUNTA.ETIQUETA` | Nombre corto de la respuesta para el alta manual del War Room |
| `PREGUNTA.OPCIONES` | Una por opción del formulario: `texto` igual al de `index.html` y `prioridad` 1, 2 o 3. Las que pasan el corte tienen que ser P1 y P2. `alias`: textos viejos si se cambia la pregunta con el lanzamiento andando. Ningún texto de P1 o P2 puede estar contenido dentro de otra opción (se busca por "contiene") |
| `P3.TAG`, `P3.DETALLE` | Etiqueta de GHL que suma a un lead como P3 y qué dijo para serlo |
| `GHL.CAMPOS.respuesta` | Nombre del campo de GHL donde va la respuesta. El resto de campos y etiquetas viene armado |
| `META.PREFIJO_CAMPANAS` | Texto que llevan todas las campañas del lanzamiento |
| `META.CUENTAS_PUBLICITARIAS` | Opcional: cuentas que se suman siempre en Atribución |
| `EQUIPO` | Closers (también pueden hacer SDR) y los que solo hacen SDR |
| `PLANES` | Nombre y monto en USD de la primera cuota de cada plan |
| `MEDIOS_PAGO` | Ajustar al país (billeteras locales, PayPal, etc.) |
| `CLASE` | Link de la sala, hora desde la que `/clase` redirige (ISO con zona) y textos de la página de espera |

## 3. Variables de entorno (Vercel → Settings → Environment Variables)

"Sensitive" = marcarla como Sensitive en Vercel.

| Variable | Qué es | De dónde sale |
|---|---|---|
| `GHL_API_TOKEN` | Token de integración privada (`pit-…`). Sensitive | GHL → Settings → Private Integrations → Create. Permisos: ver y editar contactos, ver campos personalizados |
| `GHL_LOCATION_ID` | ID de la subcuenta | GHL → Settings → Business Profile (o en la URL: `/location/<id>/`) |
| `GHL_TAG_REGISTRADO` | Opcional. Pisa `registrado-<slug>` | — |
| `GHL_WEBHOOK_URL` | Solo si no hay token: el registro va a un webhook | GHL → Workflow con disparador Inbound Webhook |
| `P3_TAG` | Opcional. Pisa `P3.TAG` | — |
| `META_PIXEL_ID` | ID del píxel (dataset). La landing lo lee de `/api/config` | Meta → Administrador de eventos → el píxel |
| `META_CAPI_TOKEN` | Token de la API de conversiones. Sensitive | Administrador de eventos → píxel → Configuración → API de conversiones → Generar token |
| `META_TEST_EVENT_CODE` | Solo para probar. **Borrarla después** | Administrador de eventos → Probar eventos (ej. `TEST12345`) |
| `META_ADS_TOKEN` | Leer el gasto en Atribución (`ads_read`). Sensitive. No es el de CAPI | Configuración del negocio → Usuarios del sistema → Generar token con `ads_read` y las cuentas asignadas |
| `META_AD_ACCOUNT` | Cuentas publicitarias, sin `act_`, separadas por coma | Administrador de anuncios → selector de cuenta |
| `META_CAMPAIGN_PREFIX` | Opcional. Pisa `META.PREFIJO_CAMPANAS` | — |
| `META_API_VERSION` | Opcional. Default `v23.0` | — |
| `META_ARS_POR_USD` | Opcional. Pesos por dólar si la cuenta está en ARS (si no, usa el oficial del día) | — |
| `SUPABASE_URL` | URL del proyecto (con o sin `/rest/v1`) | Supabase → Project Settings → Data API |
| `SUPABASE_SERVICE_KEY` | Clave secreta (`sb_secret_…` o `service_role`). Sensitive | Supabase → Project Settings → API Keys |
| `DISCORD_WEBHOOK_URL` | Avisos de calificados y ventas. Sensitive | Discord → Editar canal → Integraciones → Webhooks → Copiar URL |
| `DASH_KEY` | Clave del equipo para `/warroom`. Sensitive | Inventarla (larga y al azar: `openssl rand -base64 18`) |
| `RESULTADOS_KEY` | Clave del dueño: `/resultados`, `/supervisor`, `/diagnostico-ghl`. Sensitive | Inventarla, distinta a `DASH_KEY` |
| `ATRIBUCION_KEY` | Opcional. Clave aparte para `/atribucion` (si no está, usa `RESULTADOS_KEY`) | Inventarla |
| `EQUIPO_SDR`, `EQUIPO_CLOSER` | Opcional. Pisan `EQUIPO` de `marca.js` (nombres separados por coma) | — |

Después de cambiar cualquier variable: **Redeploy**.

## 4. GHL: crear antes de publicar

**Campos personalizados** (Contacto). Se buscan por nombre; si falta uno, se
saltea sin romper el registro.

| Campo | Tipo |
|---|---|
| El de `GHL.CAMPOS.respuesta` | Texto. Si es desplegable, con las opciones idénticas a las del formulario |
| `Calificado` | Texto o desplegable `Sí` / `No` |
| `UTM source`, `UTM medium`, `UTM campaign`, `UTM content`, `UTM term` | Texto |

**Etiquetas:** `registrado-<slug>`, `registro-incompleto`, `calificado`,
la de `P3.TAG` y `confirmo-<slug>` (la pone el workflow de confirmación).

**Workflows:**

- **Registro:** disparador "Etiqueta agregada: `registrado-<slug>`" → mail
  con el asunto de `{{ASUNTO_MAIL_CONFIRMACION}}`.
- **Confirmación:** respuesta con `{{PALABRA_CONFIRMACION}}` → etiqueta
  `confirmo-<slug>` y mail con los recursos (`/recursos`).
- **P3 al War Room:** disparador "Etiqueta agregada: `P3.TAG`" → Webhook
  POST a `https://<dominio>/api/p3` (manda el `contact_id` solo).

## 5. Desplegar

1. Copiar `plantillas/landing/` a su carpeta (ej. `outputs/landing-<slug>/`)
   y completar marcadores, `marca.js` e imágenes en `img/`.
2. **Supabase:** proyecto nuevo → SQL Editor → correr
   `plantillas/war-room/01-tablas.sql` y después `02-hora-de-llamada.sql`.
3. **GHL:** campos, etiquetas y workflows del punto 4.
4. **Vercel:** Add New → Project → importar el repo → Root Directory = la
   carpeta de la landing → Framework "Other" → cargar las variables
   (incluida `META_TEST_EVENT_CODE`) → Deploy.
5. **Dominio:** Vercel → Settings → Domains → agregar el dominio y crear el
   CNAME que pide en el DNS.

## 6. Probar

1. Meta → Administrador de eventos → **Probar eventos**, con
   `META_TEST_EVENT_CODE` cargada y redeploy hecho.
2. Abrir la landing con `?utm_source=fb&utm_medium=paid&utm_content=123456`
   y registrarse con un mail propio eligiendo una opción que pase el corte.
3. En Probar eventos tienen que aparecer `PageView`, `Lead` y
   `LeadCalificado`, cada uno desde **navegador y servidor**, marcados como
   deduplicados.
4. **GHL:** el contacto con nombre, WhatsApp, la respuesta en su campo,
   `Calificado = Sí`, UTMs, fuente "Landing clase <slug>" y las etiquetas
   `registrado-<slug>` y `calificado`. Llega el mail de confirmación.
5. **Supabase → Table Editor:** fila en `leads` con `completo = true` y en
   `pipeline`. **Discord:** el aviso 🔴/🟡 con el link al War Room.
6. Repetir completando solo el paso 1: etiqueta `registro-incompleto` y
   `completo = false` en `leads`.
7. **War Room** (`/warroom`, clave `DASH_KEY`): asignarse el lead, marcar
   Contestó → Calificado → Preventa → Agendó con closer y hora. En Probar
   eventos: `SubmitApplication` y `Schedule`. En modo closer: Se presentó y
   Cerrado con monto → `CompleteRegistration`, `Purchase` y festejo en
   Discord.
8. `/gracias` sin haberse registrado (ventana privada) tiene que volver al
   formulario. `/clase` antes de la hora de apertura muestra la espera.
9. Al terminar: borrar las filas de prueba de `leads` y `pipeline` (si
   tienen estado mandan eventos a Meta), borrar `META_TEST_EVENT_CODE` y
   Redeploy.

## 7. Lo que quedó fijo (cambiarlo es tocar código)

- **Zona horaria Argentina (-03:00, sin horario de verano)** en `/clase`,
  contadores de gracias, paneles y APIs de resultados, atribución y
  diagnóstico. La bandera del banner de `index.html` también es la
  argentina.
- **Colores**: variables de `:root` en cada HTML (acento amarillo, botones
  azules). Cambiarlos en todos los HTML y en `api/clase.js`.
- Montos de ventas en **USD**.
- La respuesta se guarda en las columnas `ventas_dia` / `ventas_dia_piso`
  (el nombre quedó del primer lanzamiento; sirve para cualquier pregunta).
- Lista de países del teléfono y su detección por zona horaria.
