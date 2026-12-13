# 2026-12-04 — limitless-emails-nutricion — Sin pedir CONFIRMO

## Qué se pidió
Cargar en GHL el mail de registro y el de CONFIRMO, y configurar la
automatización del registro.

## Qué se entregó
Dos mails: uno de registro que pedía responder CONFIRMO (copiando el asunto
de la página de gracias) y otro que salía al responder, con un workflow de
"Customer Replied".

## Qué se corrigió
Felipe: no hace falta el workflow de CONFIRMO, porque en este lanzamiento
no se le pide al registrado que confirme. Al registrarse llega un solo mail,
que manda al grupo de WhatsApp. Los recursos se entregan por el grupo.

## Por qué
En este lanzamiento el canal de entrega es el grupo de WhatsApp, no la
respuesta al mail. Pedir una respuesta suma un paso que no entrega nada.
Antes de armar un flujo de respuesta, hay que chequear qué canal eligió el
equipo para entregar los recursos en este lanzamiento. La regla del
playbook ("el regalo se pide respondiendo una palabra al mail") no aplica
acá.

Pendiente: la página de gracias y el video de bienvenida todavía piden
responder CONFIRMO. Hay que alinearlos con el mail.
