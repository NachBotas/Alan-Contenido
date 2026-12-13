# Playbooks

Un playbook es el criterio de la marca para un tipo de pieza: lo que se
aprendió que funciona con el avatar y que el agente no sabe. Claude lo lee
antes de cada pieza y manda sobre el prompt del agente.

**De dónde sale el criterio de base:** estos playbooks arrancan con reglas
aprendidas en dos marcas anteriores, `webinar-gero` y `webinar-nico-nov`
(otros infoproductores, otros nichos). Se llevó el criterio, no los datos:
ningún número, caso, nombre ni ejemplo de esas marcas se usa acá. Cada
regla dice de qué corrección sale. Los datos de esta marca salen siempre de
`CONTEXTO.md`.

**Cómo se sigue armando:** no se escribe de una. Se va llenando con las
correcciones de `feedback/`. Cuando una corrección se repite o vale para
cualquier pieza (no solo para una), pasa acá como regla. Si una regla de
base choca con lo que decide el infoproductor, manda lo que decide él: se
registra en `feedback/` y, si es una decisión de fondo, se suma a
"Decisiones de la marca" en [`general.md`](general.md).

**Un archivo por agente**, con el nombre del agente. Por ejemplo,
`playbooks/limitless-agente-guiones-reels.md`. Copiá la plantilla de
abajo.

---

## Plantilla

```markdown
# Playbook — [agente]

## Para qué sirve
[qué piezas salen de este agente y qué tienen que lograr]

## Lo que funciona
- [regla]. — [por qué funciona con este avatar]. ([de qué corrección sale])

## Lo que no va
- [anti-patrón]. — [por qué no funciona]. ([de qué corrección sale])

## Estructura que usamos
[si hay un orden o un molde que siempre se repite]

## Ejemplos aprobados
- [link a outputs/ de una pieza que salió bien y por qué]

## Pendiente de definir para la marca
- [dato que la regla necesita y CONTEXTO.md todavía no tiene]
```
