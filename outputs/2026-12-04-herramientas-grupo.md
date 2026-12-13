# Las 3 herramientas del grupo de WhatsApp — Alan (clase del jueves 10/12/26)

**BORRADOR.** Son las 3 que promete el mail de registro
(`outputs/2026-12-04-mails-ghl.md`), con los mismos nombres. Están hechas
como páginas de la landing, con los colores de la marca. Se entregan solo
por el grupo:

| Día | Herramienta | Link |
|---|---|---|
| Sáb 05/12 | Calculadora de riesgo para fondeo | https://clase.alanmiqueas.com/calculadora |
| Dom 06/12 | Analizador de perfil de trader | https://clase.alanmiqueas.com/perfil |
| Mar 08/12 | Rutina de 1 a 2 horas | https://clase.alanmiqueas.com/rutina |

Las 3 terminan con el bloque de la clase: los 3 entregables, la fecha con
el horario de cada país, el botón "Agendar la clase" (`/calendario`) y el
link al registro. No se indexan en Google (noindex). No guardan datos: lo
que completa cada uno queda solo en su celular.

Todo lo que dicen sale de los reels de Alan
(`research/alan/referencias/banco-guiones-reels.md`) y de `CONTEXTO.md`.
No hay números ni casos nuevos.

---

## 1. Calculadora de riesgo para fondeo (`/calculadora`)

- **Datos que se cargan:**
  - tamaño de la cuenta;
  - riesgo por operación (%);
  - pérdida máxima diaria y pérdida máxima total de la empresa de fondeo;
  - distancia del stop, en dólares de precio o en pips.
- **Lo que devuelve:**
  - el lotaje (redondeado hacia abajo);
  - cuánto pierde si salta el stop;
  - cuántas pérdidas seguidas aguanta antes de la pérdida máxima total y
    en un mismo día.
- **Avisos:**
  - si una sola pérdida toca o pasa el límite diario;
  - si ni el lote mínimo entra en el riesgo.
- **Tabla:** el mismo stop con 0,25%, 0,5%, 1% y 2% de riesgo.
- **Contrato:** por defecto, 1 lote = 100 onzas (cada dólar que se mueve
  el oro son USD 100 por lote). Se puede cambiar en "Valor del contrato".
- **Valores de ejemplo con que arranca:** cuenta de 10.000, 1% de riesgo,
  5% diario, 10% total y stop de 5 dólares. Son editables. No son la regla
  de Alan.
  - [CONFIRMAR: si Alan quiere que arranque con su propio riesgo por
    operación.]
- **"Cómo la uso yo":** frases de sus reels: "antes de entrar ya sé cuánto
  estoy arriesgando…", "un día arriesgás 1%, al otro 3%…" y "una sola
  operación por día", que es lo que hace el bot.

## 2. Analizador de perfil de trader (`/perfil`)

- 8 preguntas con 4 opciones. Cada opción suma a uno de 4 perfiles. Los
  perfiles salen de los dolores del avatar (CONTEXTO §2):

| Perfil | Frase (textual de las llamadas, CONTEXTO §2) |
|---|---|
| El que analiza de más | "Me paro en el gráfico y no sé por dónde empezar." |
| El que cambia de estrategia | "No soy consistente, creo que mi estrategia no es buena." |
| El que sobreopera | "Lo que retiré, en las semanas siguientes perdí." |
| El que opera con miedo | "No logro controlar mis emociones al operar." |

- **El resultado muestra:**
  - el perfil principal;
  - una descripción;
  - 3 cosas para cuidar;
  - el peso de cada perfil en sus respuestas.
- Lo que hay que cuidar en cada perfil sigue lo que Alan dice en sus
  reels: sacar en vez de sumar, reglas que se cumplen o no, el mismo
  riesgo en cada operación, una operación por día y cerrar el gráfico.
  Nunca adelanta las 3 confirmaciones.

## 3. Rutina de 1 a 2 horas (`/rutina`)

- **Horario:** la sesión de Nueva York, con un selector de país. Va de
  9:30 a 11:30 de Nueva York, que son de 11:30 a 13:30 en Argentina.
  - [CONFIRMAR con Alan antes del martes: su ventana exacta. Sale de sus
    reels: el rango se marca hasta las 9:30 de Nueva York y él opera 1 o
    2 horas. En algunos reels dice otros horarios. Si cambia, se toca una
    sola línea (`VENTANA_NY`, arriba del script).]
- **Checklist del día en 8 pasos:**
  - **Antes:** abrir el oro, calcular el riesgo con la calculadora y
    repasar las reglas.
  - **Durante:** esperar el escenario, entrar solo si están todas las
    confirmaciones y hacer una sola operación.
  - **Después:** anotarla en la bitácora y cerrar el gráfico.
  - Se reinicia solo cada día.
- **"Lo que no hago":**
  - operar fuera del horario;
  - la revancha;
  - cambiar el riesgo;
  - quedarse horas frente al gráfico ("si operás más de dos horas al día,
    ya sé por qué no sos rentable", de sus reels).
- Las 3 confirmaciones se nombran pero no se explican: "te las muestro en
  la clase".

## Antes de mandarlas

- Que Alan las mire. Sobre todo:
  - el horario de la rutina;
  - si quiere que la calculadora arranque con su riesgo.
- Los mensajes del grupo que entregan cada herramienta van en el
  calendario del grupo, que todavía no está.
