// Capa web: navegación, dibujo del tablero (la lógica está en Rust → tres_bigotes.wasm),
// catálogo de adopción y donaciones.
const DIBUJO = ['🐱', '🐟', '🧶', '🐭', '🥛'];
const $ = (s) => document.querySelector(s);

// --- Navegación por pestañas ---
function mostrar() {
  const id = location.hash.slice(1) || 'jugar';
  for (const s of document.querySelectorAll('main section')) s.hidden = s.id !== id;
  for (const a of document.querySelectorAll('nav a')) a.toggleAttribute('aria-current', a.hash === '#' + id);
}
addEventListener('hashchange', mostrar);
mostrar();

// --- Juego ---
const { instance } = await WebAssembly.instantiateStreaming(fetch('tres_bigotes.wasm'));
const w = instance.exports;
const LADO = w.lado();
let elegida = null;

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
    const record = Math.max(w.puntos(), +localStorage.record || 0);
    localStorage.record = record;
    $('#fin').textContent = `¡Fin! ${w.puntos()} puntos (récord: ${record}).`;
  }
}

function tocar(i) {
  if (elegida === null) elegida = i;
  else if (elegida === i) elegida = null;
  else {
    const ok = w.intercambiar(elegida, i);
    elegida = ok ? null : i; // si no vale, la nueva ficha queda elegida
  }
  pintar();
}

function nueva() {
  w.iniciar((Math.random() * 2 ** 32) >>> 0);
  elegida = null;
  pintar();
}
$('#nueva').onclick = nueva;
nueva();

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
$('#copiar').onclick = () => navigator.clipboard.writeText('12125').then(() => ($('#copiar').textContent = 'Copiado'));

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
