// Salto Gatuno: dibujo y controles; coches y choques van en Rust.
import { $, w, partida, semilla } from './comun.js';

const COLS = 9, FILAS = 11, C = 60; // C = píxeles por casilla; medidas iguales que en salto.rs
const ctx = $('#sa-lienzo').getContext('2d');
const gato = Object.assign(new Image(), { src: 'gato.svg' });
let p, antes = 0;

function nueva() {
  w.salto_nuevo(semilla());
  p = partida();
  marcador();
}

function marcador() {
  $('#sa-nivel').textContent = w.salto_nivel();
  $('#sa-vidas').textContent = w.salto_vidas();
}

function suceso(r) {
  if (!r) return;
  marcador();
  $('#sa-aviso').textContent =
    r === 2 ? '¡Cruzaste! Ahora van más rápido.'
    : w.salto_vidas() ? '¡Miau! Te han pillado.'
    : `Fin de la partida: llegaste al nivel ${w.salto_nivel()}.`;
}

function mover(dx, dy) {
  if (!w.salto_vidas() || !p.puede()) return;
  p.pagar();
  suceso(w.salto_mover(dx, dy));
}

function dibujar() {
  for (let f = 0; f < FILAS; f++) {
    const n = w.salto_coches(f);
    ctx.fillStyle = n ? '#555' : '#a9cdb3';
    ctx.fillRect(0, f * C, COLS * C, C);
    if (n) {
      ctx.fillStyle = '#777';
      for (let x = 10; x < COLS * C; x += C) ctx.fillRect(x, f * C + C - 2, 30, 2);
    }
    for (let k = 0; k < n; k++) {
      const x = w.salto_coche(f, k) * C, largo = w.salto_largo(f) * C;
      ctx.fillStyle = `hsl(${f * 47} 70% 60%)`;
      ctx.beginPath();
      ctx.roundRect(x + 2, f * C + 10, largo - 4, C - 20, 10);
      ctx.fill();
      ctx.fillStyle = '#def';
      ctx.fillRect(x + largo * 0.3, f * C + 16, largo * 0.4, C - 32);
    }
  }
  const x = w.salto_x() * C, y = w.salto_y() * C;
  ctx.drawImage(gato, x + 6, y + 6, C - 12, C - 12);
  ctx.fillStyle = '#ffd54a';
  for (const ojo of [21, 39]) {
    ctx.beginPath();
    ctx.arc(x + ojo, y + 30, 4, 0, 7);
    ctx.fill();
  }
}

function cuadro(t) {
  if (!$('#salto').hidden) {
    suceso(w.salto_tick(Math.min(t - antes, 100))); // al volver a la pestaña no hay un salto de golpe
    dibujar();
  }
  antes = t;
  requestAnimationFrame(cuadro);
}

for (const b of document.querySelectorAll('[data-mover]')) b.onclick = () => mover(...b.dataset.mover.split(',').map(Number));
$('#sa-nueva').onclick = () => { nueva(); p.puede(); };
const FLECHAS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
addEventListener('keydown', (e) => {
  if ($('#salto').hidden || !FLECHAS[e.key]) return;
  e.preventDefault(); // que no se mueva la página
  mover(...FLECHAS[e.key]);
});
nueva();
requestAnimationFrame(cuadro);
