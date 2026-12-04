# Pendientes del try-on

Actualizado: 4 de diciembre de 2026. **La iteración de DEV está desplegada en Tryon LIVE para pruebas**, con la revisión `idony-tryon-preview-ea1c1cd068b2` y el commit de código `ea1c1cd`. Se han verificado el dominio `tryon.idonycosmetics.com`, el mismo JavaScript de la revisión candidata y la selección de los 12 tonos. Los puntos de aceptación siguen abiertos hasta la revisión visual en móvil; este despliegue no publica el tema de Shopify ni aprueba los acabados.

## Iteración DEV · 17 de noviembre

- Cámara frontal en espejo: se invierte únicamente el canvas final con el rostro y el maquillaje; los controles y textos conservan su orientación.
- Beauty común antes del maquillaje en todas las familias, incluidos Lip Bloom y Ethereal. Suaviza e ilumina el rostro con luz neutra; protege ojos y boca y deja el fondo sin tratamiento. El seguimiento sigue leyendo la cámara original.
- Flush: referencia `#bb465c`, depósito más bajo y menor extensión hacia los ojos.
- Bronzer: referencia `#8c5145`, aplicación solo en el hueso del pómulo y distribución más estrecha y gradual. Se retiraron las regiones extra: los puntos etiquetados como «temples» correspondían a la mandíbula.
- Blush: posición ligeramente más baja, colores de Ibiza y Chelsea conservados y un único campo difuso de nariz sin recortes poligonales ni la segunda franja de contorno.
- Lip Bloom: nueva calibración más luminosa de los tres tonos, pigmento mezclado con el sustrato real dentro del material 3D y ajuste moderado del brillo. Conserva el anclaje existente. También se corrigió una textura de cámara que podía quedarse en el fotograma anterior al cambiar la resolución.

Comprobaciones: build de producción con Webpack y TypeScript correctos; 17 pruebas automáticas; comparación visual antes/después en Safari con una captura guardada y la fotografía de marketing; shaders sin errores; renderer GPU de los cuatro productos de rostro con diferencia máxima de 1 nivel por canal frente a CPU. Cámara sin rostro y fondo de Lip Bloom sin maquillaje conservados píxel a píxel, incluso tras cambiar resolución. La ruta ngrok de DEV sirve el código nuevo.

- [ ] Revisar en el tema **Live_Idony Try-On** el espejo, el nivel de beauty, los tres tonos de Lip Bloom y las posiciones de los productos de rostro, con luz natural e interior.
- [ ] Validar fluidez, anclaje y jitter con movimientos y cambios de tono en un móvil real; las pruebas estáticas no cierran esta aceptación.
- [ ] Aprobar los acabados antes de publicar el tema de Shopify para clientes.

## Prioridad 1 · Labios

- [ ] Validar juntos anclaje y jitter de **Lipstick y Lip Bloom Oil & Tint** en el build live. Alex confirmó el anclaje inmediato, pero reapareció jitter; el último ajuste contra la imagen está implementado y pendiente de validación visual.
- [ ] Comprobar reposo, giros de cabeza, sonrisa, apertura/cierre, fruncir y apretar los labios. El pigmento debe seguir el contorno sin retraso, vibración ni desplazamiento sobre dientes o piel.
- [ ] Confirmar que cambiar de tono y cerrar/reabrir la cámara conservan la estabilidad y la fluidez.

La intensidad de Lipstick aumentada un 40 % fue validada por Alex: **mantener esa calibración**. La referencia de integración y anclaje es el probador de Violette FR observado en Chrome.

### Lip Bloom Oil & Tint · Feedback de marketing del 17/11

- [ ] Corregir los colores: se ven **demasiado oscuros, tirando a negro y con aspecto sombreado**, en lugar de la luminosidad y viveza del producto real. Revisar Ruby Vice, Clover Club y Barbados; las capturas de IDONY recibidas muestran Ruby Vice y Clover Club. La descripción de marketing «más hacia el blanco que hacia el negro» expresa la mayor luminosidad buscada en el color, además del brillo del acabado.
- [ ] Corregir la cobertura **demasiado opaca**, que oculta la textura natural del labio. La fórmula real es **muy fina y ligera**: deben seguir viéndose los surcos, pliegues y el relieve propio del labio bajo el color, con más jugosidad y brillo.
- [ ] Usar las capturas del probador de **Violette FR** como referencia conjunta de color vibrante, textura del labio visible y acabado jugoso/brillante. Marketing indica que tres de sus tonos son similares a los de nuestros productos; queda pendiente identificar la correspondencia concreta entre tonos.

Criterio visual solicitado: **textura real del labio conservada, color luminoso y vibrante y acabado fino, jugoso y brillante**. Color y textura son dos problemas distintos que deben revisarse juntos; aumentar únicamente el reflejo no recoge todo el feedback. Causa técnica todavía sin diagnosticar.

Referencias locales recibidas el 17/11 (sin incorporar las imágenes al repositorio):

- IDONY: `/Users/alexmainarluque/Downloads/WhatsApp Image 2026-11-17 at 16.35.52 (1).jpeg` y `/Users/alexmainarluque/Downloads/WhatsApp Image 2026-11-17 at 16.35.52.jpeg`.
- Violette FR: `/Users/alexmainarluque/Downloads/WhatsApp Image 2026-11-17 at 16.36.23 (1).jpeg`, `/Users/alexmainarluque/Downloads/WhatsApp Image 2026-11-17 at 16.36.24 (1).jpeg`, `/Users/alexmainarluque/Downloads/WhatsApp Image 2026-11-17 at 16.36.24.jpeg` y `/Users/alexmainarluque/Downloads/WhatsApp Image 2026-11-17 at 16.36.23.jpeg`.

## Prioridad 2 · Flush & Bloom

- [ ] Bajar la aplicación de los pómulos: actualmente sube demasiado y queda muy cerca de los ojos. Debe partir de la **zona central del pómulo y extenderse hacia arriba**, sin invadir el contorno de ojos.
- [ ] Corregir Temptation: el resultado actual es **demasiado malva/violeta**. La referencia es un **rosa frambuesa**; código de la textura obtenido en Canva y aportado por marketing: **`#bb465c`**. Pendiente de validar su apariencia aplicada sobre piel.

Referencia recibida el 17/11: `/Users/alexmainarluque/Downloads/WhatsApp Image 2026-11-17 at 16.20.29.jpeg`.

## Prioridad 3 · Dream Paint Blush

- [ ] Bajar ligeramente la aplicación de los pómulos: actualmente queda demasiado arriba.
- [ ] Corregir la aplicación de la nariz: se sigue viendo una franja recta y dura; marketing observa **rayas con Chelsea**.
- [ ] Hacer gradual la distribución del pigmento desde el centro hacia los bordes, con una transición difuminada que conserve presencia de producto.

**Ibiza y Chelsea están bien de color según marketing: conservar ambos tonos.**

Referencia recibida el 17/11: `/Users/alexmainarluque/Downloads/WhatsApp Image 2026-11-17 at 16.27.14.jpeg`.

## Prioridad 4 · Dream Paint Bronzer

- [ ] Resolver el aspecto de manchas señalado por marketing.
- [ ] Quitar la aplicación de la mandíbula y la sombra que aparece junto a la boca hacia abajo. Marketing sospecha que procede de la aplicación mandibular y su seguimiento; causa técnica todavía sin diagnosticar.
- [ ] Dejar la aplicación en la **línea del hueso del pómulo**, algo más abajo de su posición actual.
- [ ] Revisar el color con la referencia de textura obtenida en Canva y aportada por marketing: **`#8c5145`** (Sugar Cane). Pendiente de validar su apariencia aplicada sobre piel.

Referencia recibida el 17/11: `/Users/alexmainarluque/Downloads/WhatsApp Image 2026-11-17 at 16.23.03.jpeg`.

## Prioridad 5 · Filtro beauty en todos los productos

- [ ] Retomar el filtro beauty existente, que Alex indica que está actualmente sin actuar; comprobar su estado cuando se autorice la implementación.
- [ ] Aplicar **suavizado e iluminación de toda la cara en todos los productos**, tomando el efecto del probador de **Violette FR** como referencia visual para mejorar la presentación del resultado.

Feedback recibido el 17/11. Implementado en esa iteración y disponible en LIVE de pruebas desde el 4/12; pendiente de validación visual.

## Cámara · Efecto espejo

- [ ] Corregir la vista de la cámara frontal: Alex indica que actualmente **no se ve en espejo**, cuesta centrar la imagen y el movimiento aparece en el sentido contrario al esperado.
- [ ] Mostrar la imagen como un **espejo en todos los productos**, manteniendo el maquillaje alineado con el rostro durante los movimientos.
- [ ] Conservar la orientación legible de los textos y controles de la interfaz.

Incidencia añadida el 17/11. Implementada en esa iteración y disponible en LIVE de pruebas desde el 4/12; pendiente de validación visual.

## Validación del live de pruebas

- [ ] Marketing: recorrer todos los productos y tonos en iPhone/Safari, Android y Chrome de escritorio, con luz natural e interior.
- [ ] Comprobar que la cámara mantiene movimiento continuo con maquillaje aplicado y tras cambiar de producto.
- [ ] Anotar producto, tono, dispositivo/navegador y condiciones de luz de cada incidencia para retomarla después de las pruebas.
- [ ] Cerrar las correcciones y validar el tema de pruebas antes de publicar el tema para clientes. La publicación de Shopify queda a cargo de Alex.

## Base técnica del live anterior · 15 de noviembre

- Un único pipeline mobile para todos los navegadores, con los materiales actuales de Lip Bloom y Ethereal (`ethereal-film-09`).
- Seguimiento de labios compartido por Lipstick y Lip Bloom: anclaje contra imagen, corrección de tamaño/giro y filtrado del ruido residual; los gestos reales liberan el filtro.
- Sin reiniciar el anclaje al cambiar de tono. Un único reloj de cámara y descarte de fotogramas repetidos.
- El pigmento de complexion conserva sus presets y usa WebGL para reducir el trabajo por píxel en CPU; comparación con la referencia CPU verificada con diferencia máxima de 1 nivel por canal en la captura de prueba.
- Las pruebas automáticas y el build complementan la validación visual; el resultado final de labios sigue pendiente de la revisión de marketing.

URLs y procedimiento de despliegue: [DEPLOYMENT.md](DEPLOYMENT.md).
