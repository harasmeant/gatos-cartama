// Lo que comparten los juegos: el módulo de Rust, la energía y los anuncios.
import { energia, sumar } from './energia.js';

export const $ = (s) => document.querySelector(s);
export const w = (await WebAssembly.instantiateStreaming(fetch('tres_bigotes.wasm'))).instance.exports;
export const semilla = () => (Math.random() * 2 ** 32) >>> 0;

// shortcut: modo de pruebas (abrir con ?dev): energía sin límite y sin anuncios. QUITAR antes de difundir la app.
const DEV = new URLSearchParams(location.search).has('dev');

export function cambiar(cuanto) {
  sumar(cuanto);
  $('#energia').textContent = DEV ? '∞' : energia();
}
cambiar(0);

/** Una partida cuesta 1 energía, que se gasta en la primera jugada, no al abrir el juego. */
export function partida() {
  let pagada = false;
  return {
    puede() {
      const si = DEV || pagada || energia() > 0;
      $('#cartel').hidden = si;
      if (!si) sinEnergia();
      return si;
    },
    pagar() {
      if (!pagada && !DEV) cambiar(-1);
      pagada = true;
    },
  };
}

// --- Vídeos recompensados (Google H5 Games Ads) ---
const CLIENTE = ''; // 'ca-pub-…' de la asociación; vacío = sin anuncios
if (CLIENTE) {
  window.adsbygoogle = window.adsbygoogle || [];
  const s = Object.assign(document.createElement('script'), {
    async: true,
    crossOrigin: 'anonymous',
    src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENTE}`,
  });
  document.head.append(s);
}

let pidiendo = false;
function hayVideo(si) {
  $('#video').hidden = !si;
}
function sinEnergia() {
  $('#cartel').hidden = false;
  $('#cartel').scrollIntoView({ block: 'nearest' });
  if (!CLIENTE || pidiendo) return;
  pidiendo = true;
  window.adsbygoogle.push({
    type: 'reward',
    name: 'energia',
    beforeAd() {},
    afterAd() {},
    beforeReward(verAnuncio) {
      $('#ver').onclick = () => { hayVideo(false); verAnuncio(); };
      hayVideo(true);
    },
    adDismissed() {}, // cerrado antes de tiempo: sin premio
    adViewed() {
      cambiar(1);
      $('#cartel').hidden = true;
    },
    adBreakDone(info) {
      pidiendo = false;
      hayVideo(false);
      if (info.breakStatus === 'dismissed') sinEnergia(); // vuelve a ofrecer otro vídeo
    },
  });
}

/** Anuncio automático entre jugadas. Google decide si toca enseñarlo (limita la frecuencia). */
export function anuncioAutomatico(nombre) {
  if (CLIENTE && !DEV) window.adsbygoogle.push({ type: 'next', name: nombre, beforeAd() {}, afterAd() {} });
}
