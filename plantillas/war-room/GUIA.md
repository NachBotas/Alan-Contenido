# Sistema de ventas: guía completa

Todo lo que se arma para vender el lanzamiento por webinar, ordenado:
landing, War Room (SDR y closer), supervisión, resultados y atribución.
Cómo instalarlo: `plantillas/landing/CONFIGURAR.md`.

Los `{{MARCADORES}}` se reemplazan con los datos de la marca. Excepción:
`{{ad.id}}` es un parámetro de Meta y va tal cual.

---

## 1. El mapa

| Qué | Dónde | Quién lo usa | Acceso |
|---|---|---|---|
| Landing de registro | `{{DOMINIO}}` | Los leads | Pública |
| Página de gracias | `{{DOMINIO}}/gracias-{{SLUG_LANZAMIENTO}}` | Los leads | Solo registrados (marca en el navegador) |
| Recursos del CONFIRMO | `{{DOMINIO}}/recursos` | Los leads | Pública |
| Sala de la clase | `{{DOMINIO}}/clase` | Los leads | Página de espera hasta la hora de apertura |
| **War Room: modo SDR** | `{{DOMINIO}}/warroom` | SDRs | Clave del equipo (`DASH_KEY`) |
| **War Room: modo Closer** | `{{DOMINIO}}/warroom` → botón "Closer" | Closers | Clave del equipo |
| **Supervisión** | `{{DOMINIO}}/supervisor` | Dueño y responsable del lanzamiento | Clave de Resultados · solo lectura |
| **Resultados** | `{{DOMINIO}}/resultados` | Dueño y responsable del lanzamiento | Clave aparte (`RESULTADOS_KEY`) |
| **Atribución** | `{{DOMINIO}}/atribucion` | Responsable de los anuncios | `ATRIBUCION_KEY` o, si no está, la de Resultados |
| Registros vs GHL | `{{DOMINIO}}/diagnostico-ghl` | Responsable de sistemas | Clave de Resultados |
| Base de datos | Supabase, un proyecto por marca | Nadie a mano (la usan los paneles) | Cuenta de Supabase |
| Contactos y mensajes | GHL, subcuenta de la marca | Workflows de mail y WhatsApp | Cuenta de GHL |
| Avisos al equipo | Canal de Discord | Todo el equipo | Discord |

Las claves están en Vercel → Settings → Environment Variables. No se
escriben en ningún archivo.

## 2. El recorrido de un lead

1. **Ve un anuncio** de una campaña `{{PREFIJO_CAMPANAS}} - …` con
   `utm_content={{ad.id}}` en el link.
2. **Se registra en la landing.** El registro sale a 3 lugares a la vez:
   - **GHL:** crea el contacto con nombre, mail, WhatsApp, la respuesta a
     la pregunta de calificación, "Calificado", UTMs y etiquetas.
   - **Meta:** `Lead` a todos, y `LeadCalificado` a los que pasan el corte.
     Llegan desde el navegador y desde el servidor, deduplicados por
     `event_id`.
   - **Supabase:** guarda el lead con todo su tracking (de qué anuncio vino,
     cookies de Meta, IP y navegador).
3. **Si es calificado:**
   - entra al **pipeline** del War Room;
   - llega un **aviso a Discord** con nombre, respuesta, prioridad y de qué
     anuncio vino.
4. **GHL le manda el mail "{{ASUNTO_MAIL_CONFIRMACION}}"** (workflow de
   registro). Si responde {{PALABRA_CONFIRMACION}}, le llegan los recursos.
   Además recibe los mails de nutrición.
5. **Un SDR lo toma en el War Room**, lo llama y lo califica.
   - Si es realmente calificado → Meta recibe `SubmitApplication`.
   - Si agenda con un closer → Meta recibe `Schedule`.
6. **El closer hace la llamada** y carga cómo fue.
   - Si se presentó → Meta recibe `CompleteRegistration`.
   - Si compra → Meta recibe `Purchase` con el monto, y llega el
     **🎉 festejo a Discord**.
7. **Todo queda con fecha y autor** y se ve en Resultados y Atribución.

## 3. Cómo lo usa cada uno

### SDR (`/warroom`, modo SDR)

1. Entrar con la clave del equipo y elegir el nombre (queda guardado).
2. **Por asignar:** los calificados sin dueño, ordenados por prioridad.
   - **P1** y **P2**: las opciones de la pregunta que en
     `api/_lib/marca.js` tienen prioridad 1 y 2.
   - **P3**: el resto. Incluye a los que no pasaron el corte pero después
     mostraron interés: el workflow de GHL «P3 al War Room» llama a
     `/api/p3` cuando el contacto recibe la etiqueta `{{TAG_P3}}`. En la
     tarjeta se ve «P3: {{P3_DETALLE}}».

   Dentro de cada prioridad, el más reciente primero. Discord avisa con
   🔴 P1, 🟡 P2 o ⚪ P3. Tocar **Asignarme** apenas aparece uno: el que se
   acaba de registrar es el que más atiende. Si dos lo tocan a la vez,
   gana uno.
3. **Mis leads → En progreso:** abrir la tarjeta y recorrer el flujo:
   - **Llamar** o **WhatsApp** (botones directos).
   - Sumar cada llamada con **+**.
   - ¿Contestó? → ¿Conversación de +2 min? → ¿Es realmente calificado?
   - ¿Preventa o nutrición?
   - ¿Agendó? → elegir **closer** y **día y hora** (los mismos que en el
     calendario de GHL).
   - **Notas para el closer:** su situación, qué lo frena, qué le interesó.
4. La tarjeta pasa a **Finalizados** al cerrarla, cuando quedó agendada,
   en nutrición o como no calificada.
5. **Alarmas:** etiqueta roja "Sin contactar" y la antigüedad en rojo (más de
   30 min sin dueño o más de 2 h sin contacto).
6. **Liberar** (si lo tomó por error) y **No contar** (datos falsos o mal
   cargados) piden dos clics.
7. **+ Nuevo lead:** para referidos, DMs o eventos. Entra asignado a quien lo
   carga.
8. **Buscador:** nombre, mail, teléfono o notas. Tecla `/`.

### Closer (`/warroom`, botón "Closer")

1. **Próximas:** las llamadas que le agendaron, por horario. Arriba, en
   rojo, las que **ya pasaron y no se cargaron**.
2. Abrir la tarjeta: ver las notas del SDR, llamar o escribir.
3. **¿Se presentó?:**
   - **Sí** → aparece "Resultado".
   - **No-show.**
   - **Canceló** → pide el motivo.
   - **Reagendó** → pide nuevo día y hora; sigue en Próximas.
4. **Resultado:** Cerrado, No cerrado o Seguimiento.
5. **Si cerró:**
   - **Programa:** al elegir el plan se completa el monto de la primera
     cuota. Los planes y montos están en `api/_lib/marca.js` (`PLANES`).
   - **Monto cobrado:** se puede corregir.
   - **Forma de pago** (completo o seña), **medio de pago** y **comprobante**
     (link o número de operación).
6. **Derivar:** pasar la llamada a otro closer (dos clics). El otro ve "Te lo
   derivó…".

### Dueño (`/supervisor`, `/resultados` y `/atribucion`)

- **Supervisión:** cuántos leads tiene cada SDR y closer, en qué estado y
  la lista completa con filtros. Solo lectura.
- **Resultados:** registros y % calificado; embudo (contacto, pickup,
  conversación, agenda, show-up, cierre, cash, ticket promedio) con el número
  crudo antes de cada tasa; actividad del período; ranking por SDR y por
  closer. Filtro Hoy / Ayer / 7 días / Todo / rango.
- **Atribución:** inversión, CPM, CTR, conversión de la landing, CPL,
  **% calificado**, **CPL calificado** (la que manda), costo por agenda, CPA y
  ROAS. Día por día, por anuncio, por campaña y por fuente. Avisa si Meta no
  está conectado, si falta el prefijo o si hay leads sin anuncio.
- **Qué mirar cada día:**
  - El **% calificado por día**. Si cae y el CPL sigue bien, Meta está
    trayendo gente que no compra.
  - El **CPL calificado por anuncio**. Escalar lo que lo baja.

## 4. Etiquetas, estados y definiciones

**Etiquetas de GHL**

| Etiqueta | Significa |
|---|---|
| `registrado-{{SLUG_LANZAMIENTO}}` | Completó el registro (lista para mails y recordatorios) |
| `registro-incompleto` | Dejó nombre, mail y WhatsApp pero no contestó la pregunta |
| `calificado` | Pasó el corte de la pregunta de calificación |
| `{{TAG_P3}}` | P3: la pone un workflow y manda el lead al War Room |
| `confirmo-{{SLUG_LANZAMIENTO}}` | Respondió {{PALABRA_CONFIRMACION}} (la pone el workflow de confirmación) |

**Eventos que recibe Meta**

| Evento | Cuándo sale | Desde |
|---|---|---|
| `Lead` | Se registra | Navegador y servidor |
| `LeadCalificado` | Se registra y pasa el corte | Navegador y servidor |
| `SubmitApplication` | El SDR confirma que es calificado | War Room |
| `Schedule` | Agendó con un closer | War Room |
| `CompleteRegistration` | Se presentó a la llamada | War Room |
| `Purchase` | Cerró, con el monto en USD | War Room |

Cada evento del War Room sale una sola vez por lead.

**Tasas.** Las definiciones completas están en "Cómo se calcula cada número",
abajo de `/resultados`. El embudo es acumulativo: si agendó, cuenta como
contactado aunque el SDR no lo haya marcado. Los "No contar" quedan afuera.

## 5. Variables de Vercel

La lista completa, con de dónde se saca cada una, está en
`plantillas/landing/CONFIGURAR.md`. Después de cambiar cualquier variable:
**Redeploy**.

## 6. Dónde está cada cosa

| Archivo | Qué es |
|---|---|
| `index.html`, `gracias.html`, `recursos.html`, `grabacion.html` | Landing, gracias, recursos y grabación |
| `warroom.html`, `supervisor.html`, `resultados.html`, `atribucion.html`, `diagnostico-ghl.html` | Los paneles |
| `vercel.json` | Redirecciones (`/grupo`, `/calendario`, `/video-N`, `/recurso-N`), `/clase` y tiempos de las funciones |
| `api/_lib/marca.js` | Datos de la marca: pregunta y prioridades, etiquetas y campos de GHL, equipo, planes, sala |
| `api/register.js` | Registro: GHL + Meta + Supabase + Discord |
| `api/p3.js` | Suma P3 al War Room desde un workflow de GHL |
| `api/clase.js` | `/clase`: espera y después redirige a la sala |
| `api/warroom/leads.js`, `accion.js` | Panel SDR |
| `api/warroom/closer.js` | Modo closer |
| `api/supervisor.js`, `api/resultados.js`, `api/atribucion.js`, `api/diagnostico-ghl.js` | Supervisión, resultados, atribución y cruce con GHL |
| `api/_lib/` | Piezas compartidas: marca, base, equipo y claves, tasas, eventos a Meta |
| `war-room/01-tablas.sql`, `02-hora-de-llamada.sql` | Tablas de Supabase |

## 7. Mantenimiento

- **Cambiar un link** (grupo, calendario, videos, recursos): en
  `vercel.json`. No hay que tocar GHL ni los mensajes.
- **Cambiar la sala o la hora de apertura de `/clase`:** `CLASE` en
  `api/_lib/marca.js`.
- **Sumar o sacar a alguien del equipo:** `EQUIPO_SDR` y `EQUIPO_CLOSER` en
  Vercel, o `EQUIPO` en `api/_lib/marca.js`.
- **Cambiar una clave:** cambiar la variable y hacer Redeploy. Todos tienen
  que volver a entrar.
- **Antes de que entren leads reales:** borrar los leads de prueba de
  `leads` y `pipeline`, porque si tienen estado mandan eventos a Meta.
- **Para el próximo lanzamiento de la misma marca:** nuevo
  `SLUG_LANZAMIENTO` (etiqueta y URL de gracias), nuevo prefijo de campañas
  y nuevas fechas en la landing. La base sigue siendo la misma: un lead =
  una fila.

**Si algo falla:** Vercel → Logs. Cada error empieza con el nombre de la pieza.

| En el log aparece | Mirar |
|---|---|
| `GHL API:` | El token de GHL o sus permisos |
| `GHL upsert rechazó los campos personalizados` | Un campo desplegable de GHL no tiene la opción que mandó la landing |
| `Supabase:` | Las claves de Supabase (401 = clave equivocada) |
| `Meta CAPI:` / `Meta CAPI (paneles):` | El token de la API de conversiones |
| `Meta insights:` | El token de ads_read (también aparece arriba en `/atribucion`) |
| `Discord:` | El webhook del canal |
| `P3:` | El workflow de GHL que llama a `/api/p3` |
| `warroom/…`, `resultados:`, `atribucion:`, `supervisor:` | Leer la base desde los paneles |

## 8. Antes de lanzar

- Que todas las campañas de Meta lleven `{{PREFIJO_CAMPANAS}}` en el nombre
  y `utm_content={{ad.id}}` en los parámetros de URL.
- Probar los eventos del registro y del War Room en Meta → Probar eventos.
- `/clase` con el link de la sala y la hora de apertura, a más tardar dos
  días antes de la clase.
