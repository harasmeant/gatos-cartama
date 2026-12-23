// Navegación, catálogo de adopción y donaciones. Cada juego tiene su módulo y su lógica en Rust (tres_bigotes.wasm).
import { $, cambiar } from './comun.js';
import './tres.js';
import './sudoku.js';
import './salto.js';
import './teclas.js';
import './ordena.js';

// --- Navegación por pestañas ---
function mostrar() {
  const id = location.hash.slice(1) || 'jugar';
  for (const s of document.querySelectorAll('main section')) s.hidden = s.id !== id;
  const juego = $('#' + id)?.classList.contains('juego');
  $('#barra').hidden = !juego && id !== 'jugar';
  $('#cartel').hidden = true;
  for (const a of document.querySelectorAll('nav a')) a.toggleAttribute('aria-current', a.hash === (juego ? '#jugar' : '#' + id));
}
addEventListener('hashchange', mostrar);
mostrar();

// --- Adopción: la asociación edita animales.json ---
fetch('animales.json').then((r) => r.json()).then((lista) => {
  const caja = $('#animales');
  if (!lista.length) caja.innerHTML = '<p>Pronto publicaremos aquí los animales en adopción.</p>';
  for (const a of lista) {
    const d = document.createElement('article');
    d.className = 'animal';
    if (a.foto) d.append(Object.assign(document.createElement('img'), { src: a.foto, alt: a.nombre }));
    for (const [t, v] of [['h3', a.nombre], ['p', a.descripcion], ['p', a.contacto]]) {
      if (v) d.append(Object.assign(document.createElement(t), { textContent: v })); // textContent: nada de HTML del JSON
    }
    caja.append(d);
  }
});

// --- Donar ---
for (const b of document.querySelectorAll('[data-copiar]')) {
  b.onclick = () => navigator.clipboard.writeText(b.dataset.copiar).then(() => (b.textContent = 'Copiado'));
}

// shortcut: se fía de quien dona (Bizum y PayPal no avisan a la app), comprobarlo exigiría un servidor.
$('#donado').onclick = () => {
  cambiar(10);
  $('#donado').hidden = true; // una vez por visita
  $('#gracias').innerHTML = '¡Gracias por salvar vidas! Tienes 10 energías más. <a href="#jugar">A jugar</a>';
};

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
