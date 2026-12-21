# Gatos Cártama — app de donaciones

App sencilla para recaudar fondos para una asociación de gatos de Cártama (Málaga).
Todo lo que genere va al cuidado de gatos y perros: veterinario, tratamientos y castraciones (CES).

## Apartados

1. **Juegos** — minijuegos casuales propios (tipo "une tres", bloques que caen, etc.),
   con mecánicas genéricas pero nombres, arte y temática originales (gatos), para no copiar ningún juego existente.
2. **Anuncios voluntarios** — el usuario elige ver un anuncio ("mira un anuncio = una lata de comida").
   Nunca anuncios forzados. Mostrar lo recaudado y en qué se gasta.
3. **Catálogo de adopción** — fichas de animales: foto, nombre, edad, sexo, carácter, si está castrado/vacunado y contacto.
4. **Donar** — cómo donar, con botón de PayPal y datos de Bizum de la asociación.

## Decisiones a tomar

- **Formato**: web instalable (PWA) es lo más barato y rápido (sin tiendas, se comparte por enlace/QR).
  Pega: los anuncios recompensados (AdMob) solo funcionan en app nativa. Opción: empezar PWA y
  empaquetarla para Android (Capacitor) cuando toque meter anuncios.
- **Anuncios**: AdMob (app) o AdSense (web). Revisar sus normas sobre ONG y anuncios "por causa benéfica".
- **Bizum**: no hay API pública para particulares; la asociación necesita *Bizum para ONG* (código de donación)
  a través de su banco. En la app, mostrar el código/número.
- **PayPal**: botón de donación de PayPal (cuenta de la asociación, idealmente cuenta de organización sin ánimo de lucro).
- **Catálogo**: ¿quién lo actualiza? Lo más simple: un fichero JSON / hoja de cálculo que la asociación edite.
- **Legal**: nombre y CIF de la asociación visibles, política de privacidad (RGPD) si hay anuncios o formularios.

## Por confirmar con la asociación

- Nombre, logo y colores.
- Cuenta PayPal y código Bizum.
- Fotos y datos de los animales en adopción.
