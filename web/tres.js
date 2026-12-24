// Tres Bigotes: unir tres fichas en línea.
import { $, w, partida, semilla } from './comun.js';

const DIBUJO = ['🐱', '🐟', '🧶', '🐭', '🥛'];
const LADO = w.lado();
const CALMA = matchMedia('(prefers-reduced-motion: reduce)').matches; // sin movimientos si el móvil lo pide
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let elegida = null, ocupado = false;
let p;

const tablero = $('#tablero');
for (let i = 0; i < LADO * LADO; i++) {
  const b = document.createElement('button');
  b.onclick = () => tocar(i);
  b.append(document.createElement('span'));
  tablero.append(b);
}
const fichas = [...tablero.children];

function pintar() {
  fichas.forEach((b, i) => {
    b.firstChild.textContent = DIBUJO[w.ficha(i)];
    b.setAttribute('aria-label', `Fila ${Math.floor(i / LADO) + 1}, columna ${i % LADO + 1}`);
    b.setAttribute('aria-pressed', i === elegida);
  });
  $('#puntos').textContent = w.puntos();
  $('#quedan').textContent = w.quedan();
  const fin = !ocupado && w.quedan() === 0;
  $('#fin').hidden = !fin;
  if (fin) {
    let record = w.puntos();
    try { localStorage.record = record = Math.max(record, +localStorage.record || 0); } catch {} // almacenamiento bloqueado: sin récord
    $('#fin p').textContent = `¡Fin! ${w.puntos()} puntos (récord: ${record}).`;
  }
}

/** La ficha `i` llega a su sitio desde la casilla (fila, columna), que puede estar por encima del tablero. */
function llegar(i, fila, columna, ms) {
  if (CALMA) return;
  const casilla = fichas[1].offsetLeft - fichas[0].offsetLeft;
  const x = (columna - i % LADO) * casilla, y = (fila - Math.floor(i / LADO)) * casilla;
  fichas[i].firstChild.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: ms, easing: 'ease-in' });
}

/** Explota las líneas y deja caer las de arriba, tantas veces como haga falta. */
async function resolver(a, b) {
  ocupado = true;
  pintar();
  llegar(a, Math.floor(b / LADO), b % LADO, 200);
  llegar(b, Math.floor(a / LADO), a % LADO, 200);
  await espera(250);
  for (;;) {
    const fuera = fichas.map((_, i) => w.marcada(i));
    if (!fuera.includes(1)) break;
    fichas.forEach((f, i) => f.classList.toggle('explota', !!fuera[i]));
    await espera(450);
    for (const f of fichas) f.classList.remove('explota');
    w.paso();
    pintar();
    tablero.classList.add('cae');
    for (let c = 0; c < LADO; c++) {
      // de abajo arriba: cada casilla recibe la siguiente ficha que no ha explotado; las nuevas vienen de encima
      let origen = LADO - 1;
      for (let fila = LADO - 1; fila >= 0; fila--, origen--) {
        while (origen >= 0 && fuera[origen * LADO + c]) origen--;
        if (origen !== fila) llegar(fila * LADO + c, origen, c, 350);
      }
    }
    await espera(400);
    tablero.classList.remove('cae');
  }
  ocupado = false;
  pintar();
}

function tocar(i) {
  if (ocupado || !p.puede()) return;
  if (elegida === null) elegida = i;
  else if (elegida === i) elegida = null;
  else {
    const otra = elegida, ok = w.intercambiar(otra, i);
    elegida = ok ? null : i; // si no vale, la nueva ficha queda elegida
    if (ok) {
      p.pagar();
      return resolver(otra, i);
    }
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
  if (ocupado) return;
  nueva();
  p.puede();
};
nueva();
