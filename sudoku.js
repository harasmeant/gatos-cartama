// Sudoku de Gatitos: cada número es un gato de un color.
import { $, w, partida, semilla, anuncioAutomatico } from './comun.js';

const FILA = 2, BLOQUE = 4, NUMERO = 8, FIN = 16; // avisos de sudoku_poner
const color = (v) => `hsl(${v * 40} 75% 72%)`;
let p, elegida = null, fallos = 0;

const casillas = Array.from({ length: 81 }, (_, i) => {
  const b = document.createElement('button');
  b.onclick = () => { elegida = i; pintar(); };
  $('#su-tablero').append(b);
  return b;
});
const numeros = Array.from({ length: 9 }, (_, k) => {
  const b = Object.assign(document.createElement('button'), { className: 'gato', textContent: k + 1 });
  b.style.setProperty('--c', color(k + 1));
  b.onclick = () => poner(k + 1);
  $('#su-numeros').append(b);
  return b;
});

function pintar() {
  const cuenta = Array(10).fill(0);
  const marcado = elegida === null ? 0 : w.sudoku_valor(elegida);
  casillas.forEach((b, i) => {
    const v = w.sudoku_valor(i);
    cuenta[v]++;
    b.textContent = v || '';
    b.className = (v ? 'gato' : '') + (v && v === marcado ? ' igual' : '');
    b.style.setProperty('--c', color(v));
    b.setAttribute('aria-label', `Fila ${Math.floor(i / 9) + 1}, columna ${i % 9 + 1}: ${v || 'vacía'}`);
    b.setAttribute('aria-pressed', i === elegida);
  });
  numeros.forEach((b, k) => (b.disabled = cuenta[k + 1] === 9));
  $('#su-fallos').textContent = fallos;
}

function poner(v) {
  if (elegida === null || w.sudoku_valor(elegida)) return void ($('#su-aviso').textContent = 'Elige antes una casilla vacía.');
  if (!p.puede()) return;
  p.pagar();
  const r = w.sudoku_poner(elegida, v);
  if (!r) fallos++;
  pintar();
  casillas[elegida].classList.toggle('mal', !r);
  $('#su-aviso').textContent =
    !r ? `Ahí no va el ${v}.`
    : r & FIN ? `¡Sudoku completo con ${fallos} fallos!`
    : r & NUMERO ? `¡Todos los ${v} colocados!`
    : r & BLOQUE ? '¡Bloque completo!'
    : r & FILA ? '¡Fila completa!' : '';
  if (r & (FILA | BLOQUE | NUMERO)) anuncioAutomatico('sudoku');
}

function nueva(boton) {
  w.sudoku_nuevo(semilla(), +boton.dataset.huecos);
  p = partida();
  elegida = null;
  fallos = 0;
  $('#su-nivel').textContent = boton.textContent;
  $('#su-aviso').textContent = '';
  pintar();
}
const niveles = document.querySelectorAll('[data-huecos]');
for (const b of niveles) b.onclick = () => { nueva(b); p.puede(); };
nueva(niveles[0]);

addEventListener('keydown', (e) => {
  if (!$('#sudoku').hidden && e.key >= '1' && e.key <= '9') poner(+e.key);
});
