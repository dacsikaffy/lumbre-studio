# Monetización de Lumbre: palabra clave → DM → tienda, y comunidad de WhatsApp

Embudo:
- **Video** → "comenta **FE**" → DM automático con el enlace de la tienda (Shopify, PDF de $4.99)
- **Video** → pop-up "Únete a la comunidad Lumbre" → canal de WhatsApp (enlace en el primer comentario en FB, en el perfil en TikTok/IG)

## 1. En el guion (lo revisa `npm run check-script`)

Cierre con palabra clave, ≤ 14 palabras, terminando en el conector del loop:

> Si quieres la guía completa, comenta FE y te la envío, porque…

Variantes (misma palabra en todos los videos = un solo disparador en ManyChat):
- "¿Quieres los 30 días de oración? Comenta FE y te los envío, porque…"
- "Comenta FE y te envío la guía, y compártelo con esa amiga, porque…" (con compartir; 13 palabras)

Fórmulalo como **oferta** ("si quieres… te la envío"), nunca como reacción ("comenta FE si estás de acuerdo"): Meta baja el alcance del *engagement bait*.

En el archivo del video: `comment: {text: 'FE', at: 'comenta'}` → la burbuja escribe "FE" sola.

## 2. En el render (automático)

`npm run make -- <Id>` crea además:
- `out/<id>.fb.mp4`: pop-up "Enlace en el primer comentario ↓"
- `out/<id>.tt.mp4` y `out/<id>.ig.mp4`: "Enlace en mi perfil ↑"

El pop-up entra ~2 s después del primer punto (aún mira la mayoría) y dura 3.4 s; nunca encima del re-gancho ni en los últimos 3 s.
`promo: {at: 'palabra'}` lo mueve; `promo: false` lo quita. Videos ya renderizados: `npm run make -- <Id> --promo-only`.
Texto del pop-up: `src/components/CommunityPopup.tsx` (`PROMO_TITLE`, `PROMO_WHERE`). Al cambiarlo, los overlays se vuelven a renderizar solos.

**Sube a cada red SU versión**: .fb a Facebook, .tt a TikTok, .ig a Instagram.

## 3. La automatización (la configuras tú; Claude no entra en tus cuentas)

**Facebook + Instagram:** ManyChat (o las automatizaciones de Meta Business Suite).
1. Conecta la página de Lumbre y la cuenta de Instagram.
2. Automatización: disparador "comentario en publicación" → **cualquier publicación** → palabra clave **FE** (y variantes: "fe", "Fe", "FÉ").
3. Respuesta pública al comentario (rota 3 textos para que no parezca spam): "¡Te lo envié por mensaje! 🤍", "Revisa tus mensajes 🙏", "Ya te llegó, revisa tu bandeja ✨".
4. DM (abajo). Revisa precios y límites del plan actual de ManyChat.

**TikTok:** la automatización comentario → DM es limitada (ManyChat la tuvo en beta; comprueba si tu cuenta califica). Si no: el enlace va en el perfil (puede requerir cuenta Business o 1 000 seguidores) y responde a mano algunos "FE" con un video-respuesta.

### Texto del DM (es)

> ¡Hola! 🤍 Gracias por escribir FE.
>
> Aquí tienes la guía completa: **La persona que Dios eligió para ti**
> 👉 https://lumbrebiblia.myshopify.com/cart/68658631704797:1
>
> Y si quieres recibir cada día una palabra para tu corazón, únete a nuestra comunidad en WhatsApp:
> 👉 [enlace del canal]
>
> Dios está obrando en tu historia, aunque todavía no lo veas. 🙏
>
> (Si tu tarjeta no pasa, prueba con PayPal o Google/Apple Pay: algunas tarjetas de débito tienen bloqueadas las compras internacionales.)

Seguimiento a las 23 h (solo si no hizo clic; dentro de la ventana de 24 h de Meta):

> ¿Pudiste ver la guía? El día 1 empieza con una oración muy sencilla por tu futura pareja; quizá es justo lo que tu corazón necesita hoy. 🤍 👉 [enlace]

## 4. Prueba antes de ponerlo en todo

El alcance es el negocio. Durante 3–4 días: la mitad de los videos con "comenta FE" y la otra mitad con la declaración normal ("escribe Confío"). Compara vistas a las 72 h, % de comentarios, DMs enviados, clics y ventas. Si el alcance de los de FE cae > 20 %, vuelve a la declaración y deja la tienda solo en el DM del WhatsApp y en la bio.

Cuentas aproximadas (supuestos): 200 000 vistas/día × 0.5 % que comenta FE ≈ 1 000 DMs → 30 % clic → 2–3 % compra ≈ 6–9 ventas/día.

## Audiencia y pagos (nov-2026)

40 % México (sobre todo CDMX), 10 % EE. UU., 10 % Colombia, el resto Argentina, Perú, Chile…
- Precios en moneda local con Shopify Markets (MX$89, COP 19 900…), redondeados.
- PayPal activado además de Shopify Payments (Google/Apple Pay).
- Si los clics no se convierten: probar un checkout latino con pagos locales (OXXO, SPEI, PSE), p. ej. Hotmart, solo para México/Colombia.

## Tienda (Shopify, nov-2026)

- Producto: "La persona que Dios eligió para ti", $4.99, entrega con la app Digital Products.
- **Enlace directo al pago** (para DMs y WhatsApp, salta la tienda): https://lumbrebiblia.myshopify.com/cart/68658631704797:1
- Página del producto: https://lumbrebiblia.myshopify.com/products/la-persona-que-dios-eligio
- La portada de la tienda vende esta guía; la página de Navidad sigue en las plantillas `page.navidad` y `product.navidad`. Los productos de Navidad usan la plantilla `navidad`.
