# Campaña de captación en Meta — Alan (clase del jueves 10/12/26, 19 hs)

**PUBLICADA** el 03/12 a la noche. Arranca a gastar el viernes 04/12 a la
01:00 (hora de Argentina). Cuenta publicitaria tradg (`1102484862313230`).

## Estructura

- **Campaña:** `a1012 - Captación - Registro calificado` (`120252043075920219`)
  - Objetivo: clientes potenciales (OUTCOME_LEADS). Presupuesto por conjunto
    (ABO).
  - Categoría especial: ninguna.
- **12 conjuntos, uno por video.** Cada conjunto tiene un solo anuncio
  (`playbooks/anuncios.md`: ABO con un conjunto por anuncio).
- **Optimización:** conversiones en el sitio, evento personalizado
  `LeadCalificado` del píxel `1494522192027468`. La landing lo manda cuando
  la respuesta califica (navegador y CAPI).
- **Segmentación:** solo Argentina, desde 18 años, sin exclusiones (lo pidió
  Felipe). Público Advantage+ y ubicaciones Advantage+.
- **Atribución:** 7 días después del clic y 1 día después de ver el anuncio.
- **Fechas:** del viernes 04/12 a la 01:00 al jueves 10/12 a las 19:00
  (hora de Argentina).

## Presupuesto: bloques

Cada conjunto arranca en el bloque de USD 30 por día. Los bloques son 30,
50, 75 y 100. No hay aumentos programados: se mueve a mano según cómo rinde.

- Si rinde bien, sube al bloque siguiente.
- Si rinde mal, baja un bloque.
- Si sigue mal en el bloque de abajo, se apaga.

Lo que se mira para decidir es el costo por registro calificado.

**Cuenta:** 12 conjuntos × USD 30 son USD 360 por día. Si no se toca nada,
hasta el jueves a las 19 son unos USD 2.400, por encima de los USD 1.800 de
captación. El tope real lo dan las bajas y los apagados.

## Anuncios

| Video | Conjunto | Anuncio |
|---|---|---|
| ALAN-01-cuentas-quemadas | 120252043076960219 | 120252043097610219 |
| ALAN-02-tres-confirmaciones | 120252043091090219 | 120252043111090219 |
| ALAN-03-en-esta-clase | 120252043091580219 | 120252043111150219 |
| ALAN-04-retiraste-una-vez | 120252043091640219 | 120252043111540219 |
| ALAN-05-sistema-c3 | 120252043091730219 | 120252043111610219 |
| ALAN-07-estrategia-compleja | 120252043092280219 | 120252043111680219 |
| ALAN-08-te-paralizas | 120252043092720219 | 120252043111730219 |
| ALAN-09-demasiadas-confirmaciones | 120252043093020219 | 120252043111810219 |
| ALAN-10-vendehumos | 120252043093040219 | 120252043111900219 |
| ALAN-11-50-clases-grabadas | 120252043093320219 | 120252043111970219 |
| ALAN-12-sin-lamborghini | 120252043093540219 | 120252043112110219 |
| ALAN-13-profesionalizar | 120252043093760219 | 120252043112170219 |

Los 12 comparten estos datos:

- **Identidad:** página Tradg y el Instagram alanmiqueas.tt.
- **Botón:** Registrarte. Lleva a https://clase.alanmiqueas.com
- **Titular:** Clase en vivo y gratis · Jueves 10/12, 19 hs (ARG)
- **UTM:** `utm_source=fb&utm_medium=paid&utm_campaign={{campaign.name}}&utm_content={{ad.id}}&utm_term={{adset.name}}`
- **Mejoras automáticas de Advantage+ creativo:** apagadas.
- **Miniatura:** la que Meta toma por defecto del video.

### Texto del anuncio (el mismo para los 12)

Sale de los textos aprobados de los estáticos. No suma datos nuevos.

```
Hoy retiro más de 20K por mes de empresas de fondeo con una sola estrategia de scalping, en un máximo de dos horas por día. Busco 3 confirmaciones: si se dan las 3, opero. Si no, cierro la computadora y vuelvo al día siguiente.

El jueves 10 de diciembre doy una clase en vivo y 100% gratis donde te muestro:
✅ Mis 3 confirmaciones, las que opero hace más de 3 años, marcadas en un gráfico real.
✅ Mi estrategia para pasar cuentas de fondeo de forma simple.
✅ Mi bot de psicotrading, el que evita que sobreopere.

🇦🇷🇨🇱 19 hs · 🇵🇪🇨🇴🇪🇨 17 hs · 🇲🇽 16 hs

Tocá el botón y registrate.
```

## Para tener en cuenta

- El texto del anuncio todavía tiene la línea de horarios de otros países.
  Con la campaña solo en Argentina sobra, pero no molesta. Para sacarla hay
  que crear anuncios nuevos.
- Categoría especial: va sin ninguna. Si Meta rechaza algún anuncio por ser
  de servicios financieros, hay que declararla.

## Después de activar (`playbooks/anuncios.md`)

- El primer día, comparar el gasto con el de Ads Manager.
- Al escalar, mirar el costo por registro calificado, no el costo por
  registro.
- `META_TEST_EVENT_CODE`: Felipe lo borró de Vercel. Hace falta un deploy
  después de borrarlo para que deje de usarse.

## Registro de cambios

| Fecha y hora (ARG) | Cambio | Por qué | Quedan |
|---|---|---|---|
| 04/12 ~15:15 | Pausados ALAN-03 (en esta clase) y ALAN-02 (tres confirmaciones) | 0 leads con USD 16-17 gastados cada uno, más que el CPL del día (USD 13). Hay que bajar de USD 360 a ~240 por día para cerrar en 1.800 (Felipe, 04/12) | 10 × USD 30 = 300/día |
| 05/12 ~10:45 | ALAN-01 (cuentas quemadas) de USD 30 a 50 por día | Es el que más calificados trae. Con 4 rechazados y 2 pausados solo entregan 6 conjuntos y la campaña gastaba por debajo de lo previsto (Felipe, 05/12) | 6 entregando: 01 × 50 + 5 × 30 = 200/día |
| 05/12 | Anuncio nuevo "copy-ingreso" en ALAN-01, 05, 07, 09, 11 y 13, al lado del que ya estaba. Mismo video, titular y link; cambia solo el texto (`outputs/2026-12-05-copy-variante-anuncios-ingreso.md`) | Bajar el costo por lead y atraer más respuestas A/B (ya tienen ingreso). Felipe quiere el lead a USD 2-3 (05/12) | 2 anuncios por conjunto; presupuesto sin cambios |
| 05/12 | Prueba: conjunto nuevo "ALAN-01 - PRUEBA opt Lead" (120252072377310219), igual a ALAN-01 pero optimizado por **Lead** en vez de LeadCalificado. USD 50/día, mismos dos anuncios (original y copy-ingreso) | Ver si optimizar por registro da el calificado más barato. Objetivos de Felipe: lead ≤ USD 3, calificado ≤ USD 10 (05/12). Se compara el **costo por calificado** de los dos conjuntos con el panel de atribución (`utm_term`), no con Meta. Lectura el lunes 07/12 o con ~USD 100 gastados por lado | 7 entregando: 01 × 50 + prueba × 50 + 5 × 30 = 250/día |
| 05/12 ~16:40 | Pausados ALAN-07 (estrategia compleja) y ALAN-09 (demasiadas confirmaciones) | ~USD 40 gastados cada uno y 0 calificados (Felipe, 05/12) | 5 entregando: 01 × 50 + prueba × 50 + 05, 11 y 13 × 30 = 190/día |
| 05/12 ~18:30 (publicadas) | 3 cuentas nuevas (Alan M #4, Alan M #3, Alan M USD #2), cada una con una campaña igual a esta pero CBO de USD 35/día, un conjunto y los 4 videos que mejor andan: ALAN-01, 11, 13 y 05, texto original. Detalle en "Cuentas nuevas" | Probar si el costo alto es de la cuenta tradg o del embudo, y llegar a los USD 1.800 de captación el jueves (Felipe, 05/12) | 190 + 3 × 35 = ~295/día |
| 05/12 ~19:00 | Revisión de Meta en las cuentas nuevas: 10 de 12 aprobados. En Alan M #4 rechazaron ALAN-01 y ALAN-05 (los mismos anuncios se aprobaron en #3 y USD #2). Meta no da el motivo por la API | — | #4 entrega solo con ALAN-11 y 13 (sus USD 35 se reparten entre los dos). Falta que Felipe vea el motivo en Ads Manager y pida revisión |
| 06/12 ~17:00 | Más rechazos en las cuentas nuevas: 7 de 12 rechazados. En #4 cayó también ALAN-11 (queda solo ALAN-13). En USD #2 rechazaron los 4 después de haberlos aprobado. #3 sigue con los 4 activos. Desde la publicación: USD 25,57 gastados (#4 12,47 · #3 10,13 · USD #2 2,97), 57 clics, 37 visitas a la landing, 3 leads según Meta (#4 1 · #3 2), 0 calificados | Los mismos anuncios están aprobados en tradg: el filtro parece de las cuentas nuevas | Entregan #3 completa y #4 con un anuncio; USD #2 no entrega. Bastante por debajo de los 3 × 35. Falta que Felipe pida revisión de los 7 en Ads Manager |
| 06/12 ~17:45 (publicados) | 9 conjuntos nuevos de estáticos (EST-01 a EST-09), uno por placa, USD 30/día cada uno. Misma configuración que los videos (LeadCalificado, solo Argentina, Advantage+, 7d clic / 1d vista, termina jue 10/12 19:00). Texto original de los videos **sin la línea de horarios de otros países**; mismo titular, botón, link y UTM. Mejoras automáticas apagadas. Detalle en "Estáticos" | Levantar volumen: la campaña viene gastando muy por debajo de lo previsto (Felipe, 06/12) | Nominal en tradg: 310 + 9 × 30 = 580/día (entrega real bastante menor). Quedan ~USD 1.470 de captación para ~4 días (~375/día): revisar mañana y apagar los que no traigan calificados |
| 06/12 ~18:30 (publicados) | 10 conjuntos nuevos de videos (ALAN-B01 a ALAN-B10), uno por video, USD 15/día cada uno. Videos normales (no los "-preview"). Misma configuración, texto, titular, botón, link y UTM que los estáticos. Miniatura por defecto de Meta. Detalle en "Videos B" | Felipe subió videos nuevos a tradg (06/12) | Nominal en tradg: 580 + 10 × 15 = 730/día (entrega real menor). El ritmo para los USD 1.800 es ~375/día: revisar mañana y apagar los que no traigan calificados |
| 07/12 (apagados) | Pausados los conjuntos de EST-05 (clase gratis trading) y EST-08 (no es tu psicotrading) | Del 06 al 07/12, EST-05: USD 29, 3 registros, 0 calificados y casi sin clics. EST-08: USD 40, 6 registros, 1 calificado (Meta). Felipe lo confirmó (07/12) | Quedan 7 estáticos de 30 y 9 videos de 15: ~USD 345/día nominal, contra un ritmo de ~290/día |
| 07/12 (públicos) | Creados los públicos de registrados en tradg: "a1012 - Registrados (Lead 30d)" (120252100680820219, evento Lead del pixel) y "a1012 - Registrados (gracias 30d)" (120252100681170219, visitas a /gracias-10dic) | Para la nutrición con los videos que graba Alan (Felipe, 07/12) | Se llenan solos con el pixel e incluyen a los registrados desde el 04/12. Usarlos con Advantage+ apagado |
| 07/12 (ALAN viejos) | Pausados los 9 conjuntos viejos que figuraban activos con gasto 0: ALAN-01, ALAN-01 PRUEBA opt Lead, 04, 05, 08, 10, 11, 12 y 13 | Sumaban USD 310/día de presupuesto sin entregar; si se aprobaba alguno, el gasto subía de golpe. Felipe lo pidió (07/12) | En tradg quedan activos 7 estáticos de 30 y 10 videos B de 15 (B02 rechazado): ~USD 345/día. Con las cuentas #3, #4 y USD #2 (35 c/u, USD #2 sin entregar porque tiene todo rechazado) son ~USD 450/día nominales, ~415 reales. Gasto de captación del 07/12 en las 4 cuentas: ~USD 452. Acumulado del 03 al 07/12: USD 1.039 de 1.800: quedan ~761 para 2,75 días (~275/día) |
| 07/12 (recorte) | Pausados en tradg los videos B01, B03, B04, B05, B08 y B09 y el estático EST-07. Pausadas las campañas de las cuentas #3 (120252577535080276), #4 (52588867222183) y USD #2 (120254813367690020). EST-04 y EST-02 suben de USD 30 a 55/día | 06 y 07/12 según Meta: los 6 videos gastaron USD 136 por 1 calificado, EST-07 salió USD 25,6 por calificado, la #3 gastó USD 56 sin calificados, la #4 sale USD 25 por calificado y la USD #2 no entrega (todo rechazado). EST-04 (7,4) y EST-02 (8,9) son los mejores. Sin cruce con el War Room. Felipe lo aprobó (07/12) | Activos: EST-01, 03, 06 y 09 de 30, EST-02 y 04 de 55, y B06, B07 y B10 de 15 (B02 rechazado): USD 275/día, lo que hace falta para cerrar en los 1.800 |
| 09/12 | Pausado EST-02 (anuncio 120252088801140219) | 08/12: gastó USD 44,80 con 7 leads y 0 calificados; 09/12 hasta el mediodía, USD 7,78 y 0 calificados. Desde el 08/12 figuran rechazados EST-03, 06, 09, B06, B07 y B10 (motivo sin revisar). El 08/12 la cuenta gastó USD 169 por 4 calificados (USD 42 c/u, 12% de los leads). Felipe lo aprobó (09/12) | Activos: EST-01 (30) y EST-04 (55), USD 85/día hasta el jueves 10/12 18:30 |
| 09/12 (cierre) | Pausados EST-01 (120252088797450219) y EST-04 (120252088801550219): captación apagada en las 4 cuentas | Pedido de Felipe (09/12): apagar todo para no quemar plata. 09/12 hasta la pausa: USD 77,80 y 21 leads en tradg; las otras 3 cuentas sin gasto | Sin anuncios activos en tradg, #3, #4 ni USD #2 |

## Estáticos (publicados el 06/12 ~17:45)

Las 9 placas que Felipe subió a tradg el 06/12 (`1.png` a `9.png`, 1638×2048).
Cada una en su conjunto, con un solo anuncio. Quedaron en revisión de Meta.

| Placa | Imagen | Conjunto | Anuncio |
|---|---|---|---|
| EST-01-psicologia-falso | 1.png | 120252088795980219 | 120252088797450219 |
| EST-02-no-es-tu-cabeza | 2.png | 120252088797270219 | 120252088801140219 |
| EST-03-te-faltan-3-confirmaciones | 3.png | 120252088797280219 | 120252088801510219 |
| EST-04-disciplina-reglas | 4.png | 120252088797330219 | 120252088801550219 |
| EST-05-clase-gratis-trading | 5.png | 120252088797340219 | 120252088801600219 |
| EST-06-una-sola-estrategia | 6.png | 120252088797350219 | 120252088801800219 |
| EST-07-no-vienen-de-20-estrategias | 7.png | 120252088797360219 | 120252088801940219 |
| EST-08-no-es-tu-psicotrading | 8.png | 120252088797370219 | 120252088802030219 |
| EST-09-cuantas-cosas-miras | 9.png | 120252088797380219 | 120252088802120219 |

Las 6, 7 y 8 muestran certificados de retiro (Lucid, FTMO y otros) con la
moneda tapada. Si Meta rechaza alguna, empezar a buscar el motivo por ahí.

## Videos B (publicados el 06/12 ~18:30)

Los 10 videos que Felipe subió a tradg el 06/12 (versión normal; cada uno
estaba también como "-preview"). Cada uno en su conjunto de USD 15/día, con
un solo anuncio. Quedaron en revisión de Meta.

| Video | Video ID | Conjunto | Anuncio |
|---|---|---|---|
| ALAN-B01-anos-comprando-challenges | 1208188208820797 | 120252089056800219 | 120252089065220219 |
| ALAN-B02-ganas-3-y-perdes-todo | 2431642670933820 | 120252089056880219 | 120252089065430219 |
| ALAN-B03-no-era-mi-psicologia | 1184308390790564 | 120252089056900219 | 120252089065470219 |
| ALAN-B04-reglas-simples | 1525986156061381 | 120252089057220219 | 120252089065490219 |
| ALAN-B05-no-necesitas-saberlo-todo | 1709975363967038 | 120252089057250219 | 120252089065530219 |
| ALAN-B06-no-vivo-en-dubai | 1776807883390140 | 120252089057260219 | 120252089065600219 |
| ALAN-B07-pasar-un-challenge | 1183905390835729 | 120252089057280219 | 120252089065660219 |
| ALAN-B08-aprender-vs-operar | 29399396219669670 | 120252089057320219 | 120252089066110219 |
| ALAN-B09-gurus-del-trading | 1617584063472336 | 120252089057350219 | 120252089066130219 |
| ALAN-B10-no-es-la-psicologia | 1419834476890262 | 120252089057540219 | 120252089066290219 |

## Cuentas nuevas (publicadas el 05/12 ~18:30)

Las 3 son del business Alan M, en USD, con el mismo píxel. Los videos se
volvieron a subir en cada cuenta (los de tradg no se pueden usar desde otra).

| Cuenta | ID cuenta | Campaña | Conjunto |
|---|---|---|---|
| Alan M #4 | 1617023423511594 | 52588867222183 | 52588867268183 |
| Alan M #3 | 1616797246796398 | 120252577535080276 | 120252577542220276 |
| Alan M USD #2 | 1688541592902402 | 120254813367690020 | 120254813370530020 |

Las 3 tienen la misma configuración:

- **Campaña:** clientes potenciales, presupuesto de campaña (CBO) de USD 35
  por día, termina el jueves 10/12 a las 19:00 (ARG).
- **Conjunto `TOP4 - AR - LeadCalificado`:** conversiones en el sitio con
  `LeadCalificado`, solo Argentina, desde 18 años, público y ubicaciones
  Advantage+, atribución 7 días clic / 1 día vista.
- **Anuncios:** ALAN-01, ALAN-11, ALAN-13 y ALAN-05, con el texto, titular,
  botón, link y UTM de esta campaña. Mejoras automáticas apagadas.

Se armaron en borrador y se publicaron el 05/12 a las ~18:30 (ARG), con
el OK de Felipe. Los IDs no cambiaron al publicar.

Revisión de Meta (05/12 ~19:00): 10 de 12 aprobados. En Alan M #4 están
rechazados ALAN-01 (`52588867992183`) y ALAN-05 (`52588868000183`). Como
los mismos anuncios pasaron en las otras dos cuentas, puede ser algo de la
cuenta y no del anuncio: ver el motivo en Ads Manager y pedir revisión.

Revisión de Meta (06/12 ~17:00): 5 de 12 activos, 7 rechazados.

| Cuenta | Activos | Rechazados |
|---|---|---|
| Alan M #3 | ALAN-01, 11, 13 y 05 | — |
| Alan M #4 | ALAN-13 | ALAN-01, 05 y 11 (`52588867993183`) |
| Alan M USD #2 | — | los 4 (`120254813388920020`, `120254813388940020`, `120254813388970020`, `120254813389070020`) |

Si el motivo es "servicios financieros", puede hacer falta declarar la
categoría especial en esas campañas.

El panel de atribución suma el gasto de las 3 cuentas desde el 05/12
(`META.CUENTAS_PUBLICITARIAS` en `landing/api/_lib/marca.js`). Si el token
no tiene acceso a alguna, el panel lo avisa arriba.

Para revisar en Ads Manager: el límite de gasto diario de cada cuenta nueva.
Si es menor a USD 35, la campaña gasta menos de lo previsto.

Para comparar con tradg: por `utm_campaign` en el panel de atribución (el
nombre de cada campaña termina en el nombre de la cuenta).

Nota del 04/12: de 01:00 a 09:12 la campaña corrió sin pixel (`META_PIXEL_ID`
faltaba en Vercel). Los registros de esas horas se reenviaron a Meta con
`/api/reenviar-capi`. Los números del 04/12 no sirven para comparar con los
días siguientes.
