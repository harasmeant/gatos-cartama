# 7 Vidas Coín — app de donaciones

App sencilla para recaudar fondos para la [Asociación Felina 7 Vidas Coín](https://asociacionfelina7vidascoin.org) (Málaga).
Todo lo que genere va al cuidado de gatos y perros: veterinario, tratamientos y castraciones (CES).

## Apartados

1. **Juegos** — minijuegos casuales propios (tipo "une tres", bloques que caen, etc.),
   con mecánicas genéricas pero nombres, arte y temática originales (gatos), para no copiar ningún juego existente.
2. **Anuncios voluntarios** — el usuario elige ver un anuncio ("mira un anuncio = una lata de comida").
   Excepción: en el sudoku sale uno automático al completar fila, bloque o número. Mostrar lo recaudado y en qué se gasta.
3. **Catálogo de adopción** — fichas de animales: foto, nombre, edad, sexo, carácter, si está castrado/vacunado y contacto.
4. **Donar** — cómo donar, con botón de PayPal y datos de Bizum de la asociación.

## Estado

- PWA en `web/` (HTML + CSS + una capa mínima de JS): pestañas Jugar, Adoptar y Donar.
- Juegos, con la lógica en Rust (`src/`) compilada a WebAssembly sin dependencias; el JS solo dibuja, suena y recoge toques:
  - **Sudoku de Gatitos**: tres niveles, siempre con solución única.
  - **Salto Gatuno**: cruzar la carretera; cada nivel va más rápido.
  - **Teclas Gatunas**: melodías de dominio público (`web/canciones.js`). Las marcadas `larga` son de pago y están ocultas
    hasta que haya forma de cobrar. Las notas van en el código público: el bloqueo no es una protección real.
  - **Ordena Gatitos**: juntar gatos del mismo color en cestas; siempre tiene solución.
  - **Tres Bigotes**: unir tres fichas en línea, 25 movimientos.
- Energía (`web/energia.js`): 3 al día, 1 por partida, +10 al donar (se confía en la palabra, no se comprueba) y +1 por vídeo visto. Los vídeos están apagados hasta poner `CLIENTE` en `web/app.js`.
- Donar: Bizum al código de ONG **12125**, PayPal, Teaming y transferencia, con los datos del cartel de la asociación.
- `sitio/`: propuesta de web nueva para la asociación (una sola página, sin dependencias). Sin publicar.
- Adoptar: lee `web/animales.json` (vacío de momento).

## Compilar y probar

```sh
cargo test                                                    # pruebas del juego
node tests/energia.test.mjs && node tests/canciones.test.mjs  # pruebas de la energía y las canciones
cargo build --release --target wasm32-unknown-unknown
cp target/wasm32-unknown-unknown/release/tres_bigotes.wasm web/
python3 -m http.server -d web 8765                            # abrir http://localhost:8765
```

El `.wasm` compilado se sube al repo para poder servir `web/` tal cual.

## Publicar

La app se sirve con GitHub Pages desde la rama `gh-pages`, que es una copia de `web/`: <https://harasmeant.github.io/gatos-cartama/>.
Tras hacer commit en `main`:

```sh
git push && git subtree push --prefix web origin gh-pages
```

## Añadir animales en adopción

Editar `web/animales.json`:

```json
[
  { "nombre": "Michi", "foto": "fotos/michi.jpg", "descripcion": "2 años, cariñosa, castrada y vacunada.", "contacto": "Llama al 600 000 000" }
]
```

## Decisiones a tomar

- **Formato**: web instalable (PWA) es lo más barato y rápido (sin tiendas, se comparte por enlace/QR).
  Los anuncios recompensados también existen en web: Google H5 Games Ads (AdSense), sujeto a que aprueben la cuenta.
- **Anuncios**: antes de activarlos hay que cambiar el texto del cartel o usar otra red. Las normas de Google para
  [anuncios con recompensa](https://support.google.com/admob/answer/7313578) no permiten textos que empujen a verlos
  (su ejemplo: "watch this ad to support our business"). Junto al botón solo debería ir la recompensa: "Ver vídeo: +1 energía".
  Tampoco permiten [anuncios que interrumpan el juego](https://support.google.com/adsense/answer/9959170), así que el automático
  del sudoku (`anuncioAutomatico`) debería pasar al final de la partida si se usa Google.
  Hace falta también consentimiento de cookies (RGPD).
- **Bizum**: código de ONG 12125 (hecho).
- **Canciones de pago**: precio, forma de cobro y si la asociación puede vender (una venta no es una donación; consultar con su gestoría).
- **PayPal**: botón de donación de PayPal (cuenta de la asociación, idealmente cuenta de organización sin ánimo de lucro).
- **Catálogo**: ¿quién lo actualiza? Lo más simple: un fichero JSON / hoja de cálculo que la asociación edite.
- **Legal**: nombre y CIF de la asociación visibles, política de privacidad (RGPD) si hay anuncios o formularios.

## Antes de difundir la app

- **Quitar el modo de pruebas** (`?dev`): borrar `DEV` y sus usos en `web/comun.js`.

## Por confirmar con la asociación

- Logo original (el permiso por escrito ya está).
- Fotos y datos de los animales en adopción.
