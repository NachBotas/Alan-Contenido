# Cómo trabaja Claude en este repo

## Al empezar cada sesión

Si [`PENDIENTES.md`](PENDIENTES.md) tiene tareas, avisarlas antes de
arrancar con lo que se pida.

## Antes de crear cualquier pieza

1. Leer [`CONTEXTO.md`](CONTEXTO.md). Si las secciones que necesita la
   pieza están vacías, pedir los datos antes de escribir. Nunca inventar
   números, casos ni testimonios.
2. Leer [`playbooks/general.md`](playbooks/general.md) y el playbook del
   agente en `playbooks/` (columna "Playbook" de la tabla de abajo), si
   existe.
3. Leer todo `feedback/`. Las correcciones de ahí mandan sobre el prompt
   del agente.

## Agentes

Están en `.claude/skills/`. Los playbooks traen criterio aprendido en
otras marcas (`webinar-gero` y `webinar-nico-nov`), sin sus datos; cada
regla dice de qué corrección sale. De esas marcas se lleva el criterio,
nunca un número, caso ni ejemplo.

**Contenido orgánico**

| Agente | Para qué sirve | Playbook |
|---|---|---|
| `limitless-agente-guiones-reels` | Guiones de reels | — |
| `limitless-agente-secuencias-historias` | Secuencias de historias de Instagram | `limitless-agente-secuencias-historias.md` |
| `limitless-calendario-historias` | Qué historia va cada día del lanzamiento | `limitless-agente-secuencias-historias.md` (sección "Serie y calendario") |
| `limitless-agente-copy` | Copy en general: anuncios, mails, captions, YouTube | `limitless-agente-copy.md`, `anuncios.md` (si es un anuncio) |
| `limitless-agente-optimizacion-perfil` | Bio, destacadas y posts fijados de Instagram | `limitless-agente-optimizacion-perfil.md` |

**Anuncios**

| Agente | Para qué sirve | Playbook |
|---|---|---|
| `limitless-configurador-ads` | Configuración de los ads de adquisición | `anuncios.md` |
| `limitless-ads-nutricion-copy` / `-configuracion` | Ads de nutrición | `anuncios.md` |
| `limitless-ads-reminder-copy` / `-configuracion` | Ads de reminder | `anuncios.md` |
| `limitless-ads-post-webinar-copy` / `-configuracion` | Ads post webinar | `anuncios.md` |
| `limitless-lazarus-copy` / `-configuracion` | Ads Lazarus | `anuncios.md` |

**Registro, nutrición y webinar**

| Agente | Para qué sirve | Playbook |
|---|---|---|
| `limitless-agente-vsl-registro` | VSL del lanzamiento | `limitless-agente-vsl-registro.md` |
| `limitless-constructor-optin` | Página de registro | `limitless-constructor-optin.md` |
| `limitless-constructor-thank-you` | Thank you page | — |
| `limitless-guionista-typ` | Video de la thank you page | `limitless-guionista-typ.md` |
| `limitless-emails-nutricion` | Mails de nutrición | `limitless-emails-nutricion.md` |
| `limitless-emails-post-webinar` | Mails post webinar | `limitless-emails-nutricion.md` (tipos de mail y formato) |
| `limitless-calendario-nutricion` | Calendario de nutrición por WhatsApp | `limitless-calendario-nutricion.md` |
| `limitless-contenido-dia-nutricion` | Contenido de un día de nutrición | `limitless-contenido-dia-nutricion.md` |
| `limitless-mensajes-dia-webinar` | Recordatorios por WhatsApp del día del webinar | `whatsapp-lanzamiento.md` |
| `limitless-agente-creador-webinars` | Guion y estructura del webinar | `limitless-agente-creador-webinars.md` |
| `limitless-agente-sala` | Plataforma para el webinar | — |
| `limitless-vsl-asiento-vip` | VSL asiento VIP | — |
| `limitless-agente-vsl-chat` | VSL de chat | — |

**Oferta, producto e investigación**

| Agente | Para qué sirve | Playbook |
|---|---|---|
| `limitless-arquitecto-oferta` | Definir la oferta | `limitless-arquitecto-oferta.md` |
| `limitless-diagnostico-validacion` | Validar la oferta | — |
| `limitless-arquitecto-producto-mvp` | Crear el producto | — |
| `limitless-arquitecto-estructura-producto` | Estructura del producto | — |
| `limitless-arquitecto-roadmaps` | Roadmap del cliente | — |
| `limitless-analista-research` | Investigación de mercado | — |
| `limitless-analisis-investigacion` | Análisis de investigación y avatar | — |
| `limitless-generador-sops` | SOPs | — |
| `limitless-diagnostico-dns-ghl` | Dominio en GHL para pages y mails | — |
| `limitless-llamadas-upsell` | Preparar llamadas de upsell con clientes | — |

**Los agentes no se editan.** Lo que se aprende va a `playbooks/` y a
`feedback/`, que se leen antes de cada pieza.

## Después de crear una pieza

1. Guardarla en `outputs/`.
2. Preguntar: *"¿Quedó bien o hay algo que ajustar?"*
   - Si se corrige: registrar la corrección en `feedback/` con el formato
     de [`feedback/README.md`](feedback/README.md).
   - Si una corrección se repite o es un criterio general, sugerir
     sumarla al playbook del agente
     ([`playbooks/README.md`](playbooks/README.md)).

## Reglas

- No tomar decisiones ni actuar sin pedido. Sugerir está bien.
- Tono directo, sin relleno.

## Sheet de contenido (Google Sheets, pestaña "Reels")

- Planilla: https://docs.google.com/spreadsheets/d/1EnaKQNp6-TRr1M8m2YrOzOQ0o1_MXxsg8rvzUb7GtcU (pestaña Reels).
- Nunca reemplazar contenido existente: solo completar las filas vacías de la semana indicada en la columna A (ej. "Dic Sem 3").
- 2 contenidos por día, de lunes a domingo (columna B, valores del desplegable: Lunes, Martes, Miercoles, Jueves, Viernes, Sabado, Domingo).
- Horas (columna C) en formato 24 h: primer contenido del día 17:00, segundo 21:00. Siempre en **negrita** y con fuente **Poppins**.
- No alterar el alto de las filas ni el ancho de las columnas. Escribir solo valores; si una escritura cambia el alto, devolverlo a 22 px.
- Si el equipo corrigió el texto de una celda, no reescribirlo: solo agregar lo que se pida.
