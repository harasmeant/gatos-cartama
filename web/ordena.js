// Ordena Gatitos: juntar los gatos del mismo color en cada cesta.
import { $, w, partida, semilla } from './comun.js';

const COLORES = ['naranja', 'gris', 'negro', 'blanco', 'rosa', 'azul', 'verde', 'amarillo'];
const TONOS = ['#e88a3a', '#9a9a9a', '#444', '#fff', '#f5a3c0', '#6aa9e8', '#7cc46a', '#f2d544'];
let nivel = 1, sem, p, elegida = null, movs;
try { nivel = +localStorage.ordena || 1; } catch {} // almacenamiento bloqueado: se empieza en el 1

const cuantos = () => Math.min(2 + nivel, COLORES.length); // un color más por nivel, hasta 8

function repartir() {
  w.ordena_nuevo(sem, cuantos());
  elegida = null;
  movs = 0;
  $('#or-aviso').textContent = '';
  $('#or-siguiente').hidden = true;
  $('#or-reiniciar').hidden = false;
  pintar();
}

function nuevo() {
  sem = semilla();
  p = partida();
  repartir();
}

function pintar() {
  $('#or-nivel').textContent = nivel;
  $('#or-movs').textContent = movs;
  const foco = [...$('#or-cestas').children].indexOf(document.activeElement);
  $('#or-cestas').replaceChildren(...Array.from({ length: cuantos() + 2 }, (_, c) => {
    const b = document.createElement('button');
    const gatos = [0, 1, 2, 3].map((h) => w.ordena_gato(c, h)).filter((v) => v >= 0);
    for (const v of gatos) {
      const g = Object.assign(document.createElement('span'), { className: 'gato', textContent: '•ᴥ•' });
      g.style.setProperty('--c', TONOS[v]);
      if (v === 2) g.style.color = '#fff';
      b.append(g);
    }
    b.setAttribute('aria-label', `Cesta ${c + 1}, de abajo arriba: ${gatos.map((v) => COLORES[v]).join(', ') || 'vacía'}`);
    b.setAttribute('aria-pressed', c === elegida);
    b.onclick = () => tocar(c);
    return b;
  }));
  $('#or-cestas').children[foco]?.focus(); // al repintar no se pierde el foco del teclado
}

function tocar(c) {
  if (!$('#or-siguiente').hidden || !p.puede()) return;
  if (elegida === null) elegida = w.ordena_gato(c, 0) >= 0 ? c : null;
  else if (elegida === c) elegida = null;
  else {
    const r = w.ordena_mover(elegida, c);
    if (r) {
      p.pagar();
      movs++;
    }
    elegida = r || w.ordena_gato(c, 0) < 0 ? null : c;
    if (r === 2) {
      $('#or-aviso').textContent = `¡Todos en su cesta en ${movs} movimientos!`;
      $('#or-siguiente').hidden = false;
      $('#or-reiniciar').hidden = true;
      try { localStorage.ordena = nivel + 1; } catch {}
    }
  }
  pintar();
}

$('#or-reiniciar').onclick = repartir; // el mismo reparto, sin gastar otra energía
$('#or-siguiente').onclick = () => {
  nivel++;
  nuevo();
  p.puede();
};
nuevo();
