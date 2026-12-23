// Tres Bigotes: unir tres fichas en línea.
import { $, w, partida, semilla } from './comun.js';

const DIBUJO = ['🐱', '🐟', '🧶', '🐭', '🥛'];
const LADO = w.lado();
let elegida = null;
let p;

const tablero = $('#tablero');
for (let i = 0; i < LADO * LADO; i++) {
  const b = document.createElement('button');
  b.onclick = () => tocar(i);
  tablero.append(b);
}

function pintar() {
  tablero.querySelectorAll('button').forEach((b, i) => {
    b.textContent = DIBUJO[w.ficha(i)];
    b.setAttribute('aria-label', `Fila ${Math.floor(i / LADO) + 1}, columna ${i % LADO + 1}`);
    b.setAttribute('aria-pressed', i === elegida);
  });
  $('#puntos').textContent = w.puntos();
  $('#quedan').textContent = w.quedan();
  const fin = w.quedan() === 0;
  $('#fin').hidden = !fin;
  if (fin) {
    let record = w.puntos();
    try { localStorage.record = record = Math.max(record, +localStorage.record || 0); } catch {} // almacenamiento bloqueado: sin récord
    $('#fin p').textContent = `¡Fin! ${w.puntos()} puntos (récord: ${record}).`;
  }
}

function tocar(i) {
  if (!p.puede()) return;
  if (elegida === null) elegida = i;
  else if (elegida === i) elegida = null;
  else {
    const ok = w.intercambiar(elegida, i);
    if (ok) p.pagar();
    elegida = ok ? null : i; // si no vale, la nueva ficha queda elegida
  }
  pintar();
}

function nueva() {
  w.iniciar(semilla());
  elegida = null;
  p = partida();
  pintar();
}
$('#nueva').onclick = () => {
  nueva();
  p.puede();
};
nueva();
