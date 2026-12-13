# Feedback

Cada vez que corregís una pieza que hizo Claude, la corrección se guarda
acá. Claude lee esta carpeta antes de cada pieza, así no repite el error.

**Un archivo por corrección**, con este nombre:
`AAAA-MM-DD-agente-tema.md`. Por ejemplo,
`2026-10-28-limitless-agente-guiones-reels-hook-generico.md`.

Claude lo crea solo cuando corregís algo. También lo podés escribir vos.

---

## Formato

```markdown
# [fecha] — [agente] — [tema en 3 palabras]

## Qué se pidió
[el pedido original]

## Qué se entregó
[lo que hizo Claude, o el fragmento que estuvo mal]

## Qué se corrigió
[el cambio concreto]

## Por qué
[el criterio detrás de la corrección]
```

**El "por qué" es lo más importante.** Sin el por qué, Claude arregla esa
pieza pero vuelve a cometer el error en la siguiente.
