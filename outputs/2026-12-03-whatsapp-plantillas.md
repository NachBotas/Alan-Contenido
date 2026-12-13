# Plantillas de WhatsApp del registro — Alan (clase del jueves 10/12/26)

**BORRADOR.** Las 3 plantillas del chat 1 a 1 (W2), para la línea de
WhatsApp API de la subcuenta de GHL de Alan. Cada una pasa por la
aprobación de Meta (~24 h). Prefijo: `a1012_` (fecha de la clase).

Reglas que cumplen (`playbooks/whatsapp-lanzamiento.md`):
- Ningún link en el texto: el link va en un botón, por la redirección del
  dominio de Alan (`/grupo`). Si cambia el grupo, la plantilla no vuelve a
  revisión.
- Minúsculas, mensajes cortos, sin ¡ ni ¿, voseo.
- Hora con bandera por país (la audiencia es ~70% Argentina y el resto
  Latam y España).
- `Dale, entendido` va escrito exactamente así: la rama del W2 depende de
  ese texto.

Antes de mandarlas a aprobar:
- La hora (19 hs ARG) está confirmada (03/12). Si llegara a cambiar,
  hay que hacer plantillas nuevas.
- El asunto del mail de la plantilla 3 tiene que ser idéntico al del mail
  de confirmación que se configure en GHL.
- La plantilla 1 lleva un video en el encabezado: hace falta un video de
  Alan para subir como muestra.

---

## 1. `a1012_bienvenida`

- **Categoría:** Marketing
- **Idioma:** Español (Argentina) — `es_AR`. Si no aparece, Español (`es`).
- **Encabezado:** Video. Muestra: el video de bienvenida de Alan (o un
  clip corto suyo; el video que se manda se elige en el workflow).
- **Variable:** `{{1}}` = nombre del contacto. Ejemplo para Meta: `Juan`.
- **Botón:** Visitar sitio web · texto `Entrar al grupo` · URL estática
  `https://clase.alanmiqueas.com/grupo`

**Texto:**

```
{{1}}, ya tenés tu lugar en la clase donde te muestro cómo opero el oro sin indicadores.

es el jueves 10 de diciembre, en vivo y gratis:
🇦🇷🇨🇱🇺🇾 19 hs
🇵🇪🇨🇴🇪🇨 17 hs
🇲🇽 16 hs
🇪🇸 23 hs

mirá el video, que te explico cómo sigue esto.

y entrá al grupo con el botón de abajo: ahí te paso el link de la clase y los avisos del día.
```

## 2. `a1012_bienvenida_2`

- **Categoría:** Marketing
- **Idioma:** el mismo que la 1.
- **Encabezado:** ninguno.
- **Variable:** `{{1}}` = nombre del contacto. Ejemplo para Meta: `Juan`.
- **Botón:** Respuesta rápida · texto `Dale, entendido` (exacto).

**Texto:**

```
{{1}}, te explico cómo funciona este chat antes de la clase del sistema c3.

por acá te hago dos o tres preguntas cortas, con botones, para saber qué te tiene trabado hoy con el trading.

con eso sé qué te sirve a vos y no te lleno el celular de mensajes.

tocá el botón y arrancamos.
```

## 3. `a1012_aviso_mail`

Va en la rama Time Out del W2 (el que no tocó "Dale, entendido").

- **Categoría:** Utility. Si Meta la pasa a Marketing, se acepta igual.
- **Idioma:** el mismo que la 1.
- **Encabezado:** ninguno.
- **Variable:** `{{1}}` = nombre del contacto. Ejemplo para Meta: `Juan`.
- **Botón:** ninguno.

**Texto:**

```
{{1}}, te dejé un mail por la clase del jueves 10 de diciembre, con este asunto:

*Tu lugar para la clase del jueves 10/12 (respondé CONFIRMO)*

abrilo y respondé con una sola palabra: CONFIRMO.

así el link de la clase no te cae en spam. si no lo encontrás, fijate en promociones.
```

---

## Paso a paso para la extensión (Claude in Chrome)

Pegale esto a la extensión con la subcuenta de GHL de Alan abierta en
Chrome. El video del encabezado de la plantilla 1 lo subís vos: la
extensión no puede subir archivos de tu computadora.

```
Necesito que crees 3 plantillas de WhatsApp en la subcuenta de GoHighLevel
que tengo abierta (la de Alan Miqueas / Trading AM). No toques ninguna
otra subcuenta ni ninguna plantilla que ya exista.

Dónde: Settings → WhatsApp → Templates (si no está ahí, buscá "WhatsApp"
en Settings o en Marketing). Antes de crear nada, confirmame que la línea
de WhatsApp que ves conectada es la de Alan y decime su número.

Para cada plantilla: completá todo, mostrame la vista previa y ESPERÁ MI
OK antes de tocar "Submit" / "Enviar a revisión". Copiá los textos
exactos, respetando minúsculas, saltos de línea y emojis.

PLANTILLA 1
- Nombre: a1012_bienvenida
- Categoría: Marketing
- Idioma: Spanish (ARG) / es_AR. Si no existe, Spanish / es.
- Encabezado: Video. Dejalo listo para que yo suba el archivo y avisame.
- Cuerpo:
{{1}}, ya tenés tu lugar en la clase donde te muestro cómo opero el oro sin indicadores.

es el jueves 10 de diciembre, en vivo y gratis:
🇦🇷🇨🇱🇺🇾 19 hs
🇵🇪🇨🇴🇪🇨 17 hs
🇲🇽 16 hs
🇪🇸 23 hs

mirá el video, que te explico cómo sigue esto.

y entrá al grupo con el botón de abajo: ahí te paso el link de la clase y los avisos del día.
- Ejemplo de la variable {{1}}: Juan
- Botón: Call to action → Visit website. Texto: Entrar al grupo. URL
  estática: https://clase.alanmiqueas.com/grupo

PLANTILLA 2
- Nombre: a1012_bienvenida_2
- Categoría: Marketing
- Idioma: el mismo que la 1
- Encabezado: ninguno
- Cuerpo:
{{1}}, te explico cómo funciona este chat antes de la clase del sistema c3.

por acá te hago dos o tres preguntas cortas, con botones, para saber qué te tiene trabado hoy con el trading.

con eso sé qué te sirve a vos y no te lleno el celular de mensajes.

tocá el botón y arrancamos.
- Ejemplo de la variable {{1}}: Juan
- Botón: Quick reply. Texto exacto: Dale, entendido

PLANTILLA 3
- Nombre: a1012_aviso_mail
- Categoría: Utility
- Idioma: el mismo que la 1
- Encabezado: ninguno
- Cuerpo:
{{1}}, te dejé un mail por la clase del jueves 10 de diciembre, con este asunto:

*Tu lugar para la clase del jueves 10/12 (respondé CONFIRMO)*

abrilo y respondé con una sola palabra: CONFIRMO.

así el link de la clase no te cae en spam. si no lo encontrás, fijate en promociones.
- Ejemplo de la variable {{1}}: Juan
- Sin botones

Al terminar, pasame una lista con el nombre de cada plantilla y su estado
(enviada a revisión, pendiente, rechazada y por qué). Si GHL o Meta
marcan algún error (largo, variable, botón, categoría), no lo arregles
cambiando el texto: frená y contame qué dice.
```
