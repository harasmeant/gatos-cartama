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

## Estado

- PWA en `web/` (HTML + CSS + una capa mínima de JS): pestañas Jugar, Adoptar y Donar.
- Primer juego, **Tres Bigotes** (une tres fichas en línea, 25 movimientos): lógica en Rust (`src/lib.rs`),
  compilada a WebAssembly sin dependencias. El JS solo dibuja el tablero.
- Donar: Bizum al código de ONG **12125**. PayPal pendiente.
- Adoptar: lee `web/animales.json` (vacío de momento).

## Compilar y probar

```sh
cargo test                                                    # pruebas del juego
cargo build --release --target wasm32-unknown-unknown
cp target/wasm32-unknown-unknown/release/tres_bigotes.wasm web/
python3 -m http.server -d web 8765                            # abrir http://localhost:8765
```

El `.wasm` compilado se sube al repo para poder servir `web/` tal cual.

## Añadir animales en adopción

Editar `web/animales.json`:

```json
[
  { "nombre": "Michi", "foto": "fotos/michi.jpg", "descripcion": "2 años, cariñosa, castrada y vacunada.", "contacto": "Llama al 600 000 000" }
]
```

## Decisiones a tomar

- **Formato**: web instalable (PWA) es lo más barato y rápido (sin tiendas, se comparte por enlace/QR).
  Pega: los anuncios recompensados (AdMob) solo funcionan en app nativa. Opción: empezar PWA y
  empaquetarla para Android (Capacitor) cuando toque meter anuncios.
- **Anuncios**: AdMob (app) o AdSense (web). Revisar sus normas sobre ONG y anuncios "por causa benéfica".
- **Bizum**: código de ONG 12125 (hecho).
- **PayPal**: botón de donación de PayPal (cuenta de la asociación, idealmente cuenta de organización sin ánimo de lucro).
- **Catálogo**: ¿quién lo actualiza? Lo más simple: un fichero JSON / hoja de cálculo que la asociación edite.
- **Legal**: nombre y CIF de la asociación visibles, política de privacidad (RGPD) si hay anuncios o formularios.

## Por confirmar con la asociación

- Nombre, logo y colores.
- Cuenta PayPal.
- Fotos y datos de los animales en adopción.
