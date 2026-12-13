# Landing y página de gracias — textos — webinar de Alan (jueves 10/12/26)

**BORRADOR.** Textos para los marcadores `{{...}}` de
`plantillas/landing/index.html` y `gracias.html` (ver
`plantillas/landing/CONFIGURAR.md`). El código se completa cuando estén los
links (dominio, Panda, grupo, calendario).

**Al armar el HTML:** no hay regalo en vivo (Felipe, 01/12/26), así que se
borran enteros los `<p class="gift">` de `index.html` y de `gracias.html`.
El naranja de la plantilla se reemplaza por verde lima en todas las
variables de color (ver `playbooks/limitless-constructor-optin.md`).

---

## Datos comunes

| Marcador | Texto |
|---|---|
| `{{NOMBRE_INFOPRODUCTOR}}` | Alan |
| `{{NOMBRE_MARCA}}` | Trading AM |
| `{{TITULO_PESTANA}}` | Clase en vivo de Alan Miqueas |
| `{{LOGO_TEXTO}}` / `{{LOGO_RESALTADO}}` | Trading / AM |
| `{{ANIO}}` | 2026 |
| `{{AVISO_LEGAL}}` | El trading implica riesgo de pérdida. Los resultados mostrados son casos individuales y no garantizan resultados futuros. Este sitio no forma parte de Meta ni de Facebook. |
| `{{FECHA_CLASE}}` | Jueves 10 de diciembre |
| `{{HORA_CLASE}}` | 19:00 hs, hora argentina |
| `{{HORA_CLASE_CORTA}}` | 19:00 |
| `{{FECHA_HORA_CLASE}}` | jueves 10 de diciembre a las 19 hs (ARG) |
| `{{FECHA_CLASE_ISO}}` | 2026-12-10T19:00:00-03:00 |
| `{{FECHA_CLASE_CORTA}}` | 10/12 |
| `{{DIA_CLASE}}` | jueves |
| `{{SLUG_LANZAMIENTO}}` | FALTA (propuesta: `10dic`, que arma `/gracias-10dic` y la etiqueta `registrado-10dic`) |
| `{{DOMINIO}}`, `{{PANDA_HOST}}` | FALTA |

---

## Landing (`index.html`)

**`{{META_DESCRIPCION}}`**
Clase en vivo y gratis con Alan Miqueas: el Sistema C3 para operar
1 a 2 horas por día, sin indicadores. Jueves 10 de diciembre, 19 hs (ARG).

**`{{TITULAR}}`**
```html
Descubre El Sistema De 3 Confirmaciones Que Utilizo Para <span class="hl hl-1">Vivir Del Trading Hace +3 Años</span> Y Retirar <span class="hl hl-2">Más De 20K Al Mes Operando Solo 1 Hora Al Día</span>
```

**`{{TITULAR_SIN_RESALTADOS}}`**
Descubre El Sistema De 3 Confirmaciones Que Utilizo Para Vivir Del Trading Hace +3 Años Y Retirar Más De 20K Al Mes Operando Solo 1 Hora Al Día

**`{{SUBTITULO}}`**
```html
En esta clase en vivo abro mi gráfico y te muestro las únicas 3 cosas que miro antes de entrar. Sin indicadores, sin señales y sin 8 horas frente a la pantalla. <b>Jueves 10 de diciembre, 19 hs (ARG).</b> <span class="todo">100% gratis.</span>
```

### Pregunta de calificación

Opciones y corte definidos por Felipe (01/12/26). La plantilla solo deja
pasar 2 opciones como calificadas (P1 y P2).

| Marcador | Texto |
|---|---|
| `{{PREGUNTA_CALIFICACION}}` | `<b>¿Qué describe mejor tu situación hoy?</b>` (04/12) |
| `{{OPCION_1_TEXTO}}` / `{{OPCION_1_PISO}}` | Tengo un buen ingreso y quiero dedicarme 100% al trading. / 4 (P1) |
| `{{OPCION_2_TEXTO}}` / `{{OPCION_2_PISO}}` | Tengo un buen ingreso y quiero sumar un ingreso extra con el trading. / 3 (P2) |
| `{{OPCION_3_TEXTO}}` / `{{OPCION_3_PISO}}` | No estoy conforme con lo que gano y quiero que el trading me dé un ingreso extra. / 2 (P3) |
| `{{OPCION_4_TEXTO}}` / `{{OPCION_4_PISO}}` | Estoy sin trabajo y necesito empezar a generar ingresos ya. / 1 (P3) |
| `{{CORTE_CALIFICADO}}` | 1000 (opción 3 = P2, opción 4 = P1; opción 2 = P3) |

### Todo Lo Que Incluye La Clase En Vivo (debajo de los retiros)

**Cambiado el 04/12/26 (Felipe).** Reemplaza a «Lo que vas a ver en vivo»
(Primero / Segundo / Y tercero), que se sacó. 10 tarjetas con imagen,
número y título, y el botón al final.

| # | Título | Imagen |
|---|---|---|
| 01 | Las 3 confirmaciones que opero hace +3 años | De ejemplo [CONFIRMAR: captura real de Alan] |
| 02 | Cuándo no entrar: si falta una, no opero | De ejemplo [CONFIRMAR: captura real de Alan] |
| 03 | Por qué un gráfico limpio rinde más que uno lleno de líneas | De ejemplo [CONFIRMAR: captura real de Alan] |
| 04 | Mi estrategia para pasar cuentas de fondeo | Certificado FTMO de Alan |
| 05 | Por qué comprar más cuentas no te acerca al retiro | De ejemplo [CONFIRMAR: captura real de Alan] |
| 06 | El bot de psicotrading que me frena cuando quiero sobreoperar | De ejemplo [CONFIRMAR: captura del bot] |
| 07 | Mi rutina de 1 a 2 horas por día | Captura de la herramienta |
| 08 | Calculadora de riesgo para fondeo | Captura de la herramienta |
| 09 | Analizador de perfil de trader | Captura de la herramienta |
| 10 | Regalos para los que estén en vivo | Sistema copia y pega · Mapa de resultados rápidos · Estrategia de fondeo rápido (bonos del webinar, CONTEXTO) |

### Prueba (retiros de Alan, debajo del registro)

**Cambiado el 04/12/26 (Felipe).** Ya no van las capturas de alumnos
(Eugenio, Sofía, Iván). Ahora va una franja con los retiros de Alan que se
desliza sola, en una sola fila, como la referencia que pasó Felipe.

- **Título:** +200.000 retirados en cuentas de fondeo este año (Felipe, 05/12/26: sin el «este año» no se entiende de cuándo es)
- **Imágenes:** 16 retiros de la carpeta de Drive «Retiros» (FTMO, Lucid,
  Orion, 7Fund, Neomaaa, FX2, The5ers, Rise, IC Markets, Binance), en
  `landing/img/retiros/`, de 440 px de alto. (Felipe sacó la de IC Markets por 7.000, la que tiene los datos tachados en negro.)
- [CONFIRMAR: que Alan respalde el «+200.000». Es un número que dio Felipe, no sale de CONTEXTO.]

### Testimonios de alumnos (después de «Todo lo que incluye», antes del anfitrión)

**Agregado el 04/12/26 (Felipe).** Título: «Personas como vos entraron a esta
clase, aplicaron la estrategia y **esto nos contaron**». Debajo, un mosaico
de 14 capturas de alumnos (2 columnas en celu, 3 en compu). Al tocar una se
ve grande. Botón «Quiero reservar mi lugar» al final.

Capturas de la carpeta de Drive de Felipe: Juan Manuel, Ricardo, Nicolás,
Roxana, Nazareno, Alonso, Julia, Sofía, Bautista, Iván, Guillermo, Nelson,
Erica y Willy. El símbolo de dólar va tapado en rojo en todas (por Meta) y
están recortadas para que el mensaje se lea de cerca. Nicolás y Sofía estaban
repetidos: se usó la versión que ya venía con el símbolo tapado.

### Anfitrión

**Copy final de Felipe (04/12/26), tal cual:**

**Soy Alan, y también estuve donde estás vos.**

Antes de vivir del trading, fui policía, trabajé en una pollería y fui albañil. Aprovechaba cada minuto libre para estudiar y operar, porque veía en el trading una oportunidad para cambiar mi vida.

Pero durante mucho tiempo, nada funcionaba.

Probé Smart Money, ICT, ondas de Elliott. Perdí plata, me estafaron y cambié tantas veces de estrategia que llegué a preguntarme si realmente servía para esto.

Había días en los que ganaba y sentía que por fin lo había entendido, pero al día siguiente volvía a perder. Cuanto más estudiaba, más complicado se volvía operar.

Hasta que entendí algo que me cambió la vida: **no me faltaba conocimiento, me sobraban cosas en el gráfico.**

Empecé a eliminar todo lo innecesario hasta quedarme con solo **3 confirmaciones.** Si están las tres, opero. Si falta una, no.

Ese sistema me permitió pasar de perder plata constantemente a gestionar cientos de miles de dólares en cuentas de fondeo y retirar **más de 20.000 dólares por mes, operando solo 1 a 2 horas por día.**

Hoy vivo del trading, formé a más de **300 traders**, participé en más de 15 seminarios y sigo operando en vivo con mis alumnos, mostrándoles exactamente lo que hago con mi propio capital de fondeo.

Y por eso preparé esta clase. Porque sé lo frustrante que es dedicarle años al trading sin ver resultados, y quiero enseñarte lo que me hubiera gustado que alguien me enseñara desde el primer día.

Debajo: +20.000 dólares por mes en retiros · +300 alumnos · +15 seminarios internacionales.

### Preguntas frecuentes

**Sumadas el 04/12/26 (Felipe):**
- **¿Cuánto tiempo por día necesito operar?** Yo opero entre una y dos horas por día. No necesitás estar 8 horas frente a la pantalla: esperás tu escenario, si están las 3 confirmaciones entrás, y si no, cerrás el gráfico y seguís con tu día.
- **¿Qué activos operan?** Mayormente operamos el oro y el Nasdaq. Pero la estrategia sirve para cualquier activo, porque está basada en patrones del mercado, no en un activo en particular.

Sin la pregunta «¿Por qué el oro?»: Felipe la sacó el 04/12/26 porque no se habla del activo.

1. **¿Cuánto cuesta la clase?**
   Nada. Es una clase en vivo y 100% gratis.
2. **¿Cuánto dura?**
   FALTA (duración de la clase, §6).
3. **¿Necesito experiencia?**
   La clase está pensada para quien ya opera o estudió trading y todavía no
   es consistente. Si estás arrancando, también te sirve para no perder
   tiempo con lo que no funciona.
4. **¿Necesito tener capital para operar?**
   En la clase te muestro el plan para encarar una prueba de fondeo, que es
   la forma de operar una cuenta grande sin poner tu capital.
5. **¿Me van a vender algo?**
   La clase es gratis y te llevás el sistema igual. Al final te cuento cómo
   trabajar conmigo si querés que te acompañe.

---

## Página de gracias (`gracias.html`)

| Marcador | Texto |
|---|---|
| `{{GRACIAS_BAJADA}}` | El jueves 10 de diciembre a las 19 hs (ARG) te muestro el Sistema C3 en vivo, sobre un gráfico real del oro. Mirá el video y hacé los pasos de abajo. |
| `{{ANALOGIA_PASOS}}` | Es como una entrada: si no respetás el plan, no importa lo buena que sea. Estos pasos son tu plan para no perderte la clase. |
| `{{GRACIAS_CIERRE}}` | Llegá con el gráfico del oro abierto y con lo que te tiene trabado hoy. Esa clase es para eso. |
| `{{ASUNTO_MAIL_CONFIRMACION}}` | Tu lugar para la clase del jueves 10/12 (respondé CONFIRMO) — **tiene que ser idéntico al asunto del mail de GHL** |
| `{{PALABRA_CONFIRMACION}}` | CONFIRMO |
| `{{EVENTO_TITULO_CALENDARIO}}` | Clase en vivo: Sistema C3 con Alan Miqueas |
| `{{EVENTO_DESCRIPCION_CALENDARIO}}` | Clase en vivo y gratis. Las tres confirmaciones del Sistema C3 sobre un gráfico real del oro, el plan para encarar una prueba de fondeo y el bot de psicotrading que uso. |
| `{{VIDEO_GRACIAS_PANDA}}` | FALTA (video de la página de gracias: guion pendiente) |

Los 3 pasos ya vienen en la plantilla: responder el mail con CONFIRMO,
unirse al grupo de WhatsApp y agendar la clase.
