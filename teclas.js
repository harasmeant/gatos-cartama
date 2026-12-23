// Teclas Gatunas: dibujo, sonido y controles; el avance y los fallos van en Rust.
import { $, w, partida, semilla } from './comun.js';
import { CANCIONES, leer } from './canciones.js';

const lienzo = $('#te-lienzo'), ctx = lienzo.getContext('2d');
const ANCHO = lienzo.width / 4, ALTO = lienzo.height / 4; // 4 columnas y 4 filas a la vista
let cancion = null, notas = [], jugando = false, antes = 0, audio, p;

// Las largas se ocultan hasta que se puedan comprar; para enseñarlas con su candado, quitar el filtro.
for (const c of CANCIONES.filter((c) => !c.larga)) {
  const b = Object.assign(document.createElement('button'), { textContent: (c.larga ? '🔒 ' : '♪ ') + c.titulo });
  b.onclick = () => elegir(c);
  const li = document.createElement('li');
  li.append(b);
  $('#te-canciones').append(li);
}

function elegir(c) {
  $('#te-compra').hidden = !c.larga;
  if (c.larga) {
    $('#te-titulo').textContent = c.titulo;
    $('#te-compra').scrollIntoView({ block: 'nearest' });
    return;
  }
  cancion = c;
  notas = leer(c.notas);
  w.teclas_nuevo(semilla(), notas.length, c.velocidad);
  p = partida();
  jugando = p.puede();
  if (!jugando) return;
  $('#te-aviso').textContent = `${c.titulo}: toca la primera tecla para empezar.`;
  lienzo.scrollIntoView({ block: 'center' });
}

function sonar({ hz, tiempos }) {
  audio ??= new AudioContext();
  const t = audio.currentTime, dura = tiempos * cancion.tiempo + 0.3;
  const o = new OscillatorNode(audio, { type: 'triangle', frequency: hz });
  const g = new GainNode(audio, { gain: 0.4 });
  g.gain.exponentialRampToValueAtTime(0.001, t + dura);
  o.connect(g).connect(audio.destination);
  o.start(t);
  o.stop(t + dura);
}

function fin(texto) {
  jugando = false;
  $('#te-aviso').textContent = texto;
}

function tocar(columna) {
  if (!jugando) return;
  p.pagar();
  const i = w.teclas_hechas();
  const r = w.teclas_tocar(columna);
  if (w.teclas_hechas() > i) sonar(notas[i]);
  if (r === 0) fin(`¡Uy, esa no era! ${i} de ${notas.length} notas.`);
  if (r === 2) fin('¡Canción completa! 🎉');
}

function dibujar() {
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  const pos = w.teclas_pos(), hechas = w.teclas_hechas();
  for (let i = Math.floor(pos); i < Math.min(notas.length, pos + 4); i++) {
    const x = w.teclas_columna(i) * ANCHO, y = lienzo.height - (i + 1 - pos) * ALTO;
    ctx.fillStyle = i < hechas ? '#d6e6db' : i === hechas ? '#5f9c74' : '#1f2a24';
    ctx.beginPath(); // tecla con orejas de gato
    ctx.moveTo(x + 4, y + 8);
    ctx.lineTo(x + 34, y + 30);
    ctx.lineTo(x + ANCHO - 34, y + 30);
    ctx.lineTo(x + ANCHO - 4, y + 8);
    ctx.lineTo(x + ANCHO - 4, y + ALTO - 2);
    ctx.lineTo(x + 4, y + ALTO - 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ddd';
  for (let c = 1; c < 4; c++) ctx.fillRect(c * ANCHO - 1, 0, 2, lienzo.height);
}

function cuadro(t) {
  if (!$('#teclas').hidden) {
    const i = w.teclas_hechas();
    if (jugando && !w.teclas_tick(Math.min(t - antes, 100))) fin(`¡Se escapó una tecla! ${i} de ${notas.length} notas.`);
    dibujar();
  }
  antes = t;
  requestAnimationFrame(cuadro);
}

lienzo.onpointerdown = (e) => tocar(Math.min(3, Math.floor(e.offsetX / lienzo.clientWidth * 4)));
addEventListener('keydown', (e) => {
  const c = 'dfjk'.indexOf(e.key.toLowerCase());
  if (!$('#teclas').hidden && !e.repeat && c >= 0) tocar(c);
});
requestAnimationFrame(cuadro);
