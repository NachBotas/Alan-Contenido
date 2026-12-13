# 2026-12-05 — limitless-constructor-optin — carrusel de comprobantes sin pausa

## Qué se pidió
La landing de registro de la clase de Alan, con un carrusel horizontal de comprobantes de retiro debajo del formulario.

## Qué se entregó
El carrusel se pausaba al pasar el mouse por encima. En el celu, al tocarlo o al deslizar la página con el dedo sobre él, el toque quedaba «pegado» como si fuera un mouse y el carrusel se trababa hasta tocar en otro lado. Además, las imágenes cargaban recién cuando entraban en pantalla, en plena animación.

## Qué se corrigió
Felipe: «Cuando deslizás en el celular… se tilda el comprobante. Queda medio raro… que nunca se detenga, que no se pause.»

Cambios:
- sin pausa al tocar ni al pasar el mouse;
- los toques sobre el carrusel no hacen nada;
- la animación corre en la placa de video (más fluida);
- los 16 comprobantes (464 KB) cargan de entrada, así no aparecen de golpe mientras se mueven.

Se mantuvo una excepción: si el celu tiene activado «reducir movimiento», el carrusel queda quieto y se desliza a mano. Es una opción de accesibilidad del teléfono y la página entera la respeta.

## Por qué
Un carrusel de prueba social tiene que verse vivo todo el tiempo. Si se frena, parece un error de la página. En el celu no hay mouse, así que cualquier pausa por «hover» termina trabando el carrusel con el dedo.
