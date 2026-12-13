# GHL: duplicar el chat 1 a 1 de Nico en la subcuenta de Alan

Solo el chat 1 a 1 del registro (W2) y lo que necesita para funcionar.
Nada de mensajes programados a toda la base: con Nico se cortaron el 14/11
por costo, y la nutrición la hicieron el grupo y los mails.

**Criterio:** en la subcuenta de Nico no se toca nada. Se copia a la de
Alan y ahí se adapta.

---

## 1. Copiar los workflows (snapshot)

Es el mismo camino que usaste con el snapshot de Gero.

- [ ] **Agencia → Snapshots → crear un snapshot** de la subcuenta de Nico.
- [ ] **Cargarlo en la subcuenta de Alan** importando solo:
  - el workflow **`N0212 - W2 Chat registro`** (el clon del 2/12);
  - el **W5 (aviso al equipo)**, porque las ramas del W2 lo disparan con
    `w1011-prioridad` y `w1011-pidio-agentes`;
  - los campos personalizados `w1011_linea_i4`, `w1011_parrafo_i5` y
    `w1011_linea_i5`;
  - las etiquetas `w1011-…` que usa el W2.
- [ ] No importar W7, W8, W9, W10, W11 ni W3 (mensajes programados).

## 2. WhatsApp de Alan (lo que más tarda)

Las plantillas no viajan con el snapshot: están atadas al número de cada
cuenta de WhatsApp.

- [ ] Negocio de Alan verificado en Meta y su número conectado a la línea
      de WhatsApp API de su subcuenta.
- [ ] Billetera de GHL con un monto chico (USD 10–20) y la recarga
      automática apagada. Sin saldo, GHL frena todos los mensajes de la
      línea, incluido el W2.
- [ ] Crear y mandar a aprobar (~24 h cada una) las 3 plantillas, con un
      prefijo de Alan (por ejemplo `a<DDMM>_`):
  - `…_bienvenida`: Marketing, encabezado de video, variable `{{1}}` =
    nombre, botón de link "Entrar al grupo" a `<dominio>/grupo`.
  - `…_bienvenida_2`: Marketing, sin encabezado, variable `{{1}}` = nombre,
    respuesta rápida **`Dale, entendido`**. Ese texto no se cambia: la rama
    del W2 depende de él.
  - `…_aviso_mail`: la de la rama Time Out.
- [ ] Los textos se escriben con el contexto de Alan
      (`limitless-mensajes-dia-webinar` y `playbooks/whatsapp-lanzamiento.md`).

## 3. Adaptar el W2 copiado

**Reglas:**
- Botones de los mensajes interactivos: **hasta 20 caracteres**.
- Si cambiás el texto de un botón, cambiá también el nombre de su rama y
  revisá que siga conectada.
- No toques las acciones de etiquetas `w1011-…`.
- Las variables `{{contact.first_name}}` y `{{contact.w1011_…}}` quedan tal
  cual.
- Formato: minúsculas, sin ¡ ni ¿, una idea por bloque.

**Checklist:**
- [ ] Renombrar el workflow con el prefijo de Alan.
- [ ] Configuración: zona horaria, **Permitir reingreso** apagado y
      **Detener al responder** apagado.
- [ ] Disparador: etiqueta de registro de Alan (`registrado-<slug>`).
- [ ] Recuadros **Condition** con *Current Day of month*: el día de la clase
      de Alan.
- [ ] Plantillas: las 3 de Alan, cuando estén aprobadas.
- [ ] Reemplazar **todos** los textos de Nico. Cada uno nombra a Nico,
      Mercado Libre, sus montos o su fecha:
  - **I.2 Aviso del mail:** el asunto exacto del mail de confirmación de
    Alan.
  - **I.3 Qué lo frena:** 3 botones (los 3 dolores de Alan, CONTEXTO §2) y,
    por rama, `w1011_linea_i4` y `w1011_parrafo_i5` (las 3 partes del método
    que promete su VSL).
  - **I.4 Calificación:** 3 botones con los tramos de Alan. El tramo más
    alto se queda con `w1011-prioridad`. Por rama, `w1011_linea_i5`.
  - **I.5 La oferta del chat:** "alguien de mi equipo te escribe", con sus
    dos ramas.
  - Respuesta a **"Por ahora no"**: día y hora de la clase de Alan.
- [ ] Si aparece una acción **Webhook** a un dominio que no sea de Alan,
      sacarla.
- [ ] **W5:** que avise al equipo de Alan (usuarios, número o canal).

## 4. Prueba antes de publicar

- [ ] Registrarse en la landing de Alan con un WhatsApp de prueba.
- [ ] Llega la bienvenida, tocar "Dale, entendido" y recorrer todas las
      ramas.
- [ ] El tramo más alto dispara el aviso del W5.
- [ ] Recién ahí, publicar.
