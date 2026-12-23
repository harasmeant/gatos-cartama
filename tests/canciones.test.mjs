// node tests/canciones.test.mjs
import assert from 'node:assert';
import { CANCIONES, leer } from '../web/canciones.js';

for (const c of CANCIONES) {
  const n = leer(c.notas);
  assert.ok(n.every((x) => x.hz > 100 && x.hz < 1500 && x.tiempos > 0), c.titulo);
  assert.ok(c.larga ? n.length > 80 : n.length < 70, `${c.titulo}: ${n.length} notas`);
}
assert.equal(Math.round(leer('A4')[0].hz), 440);
console.log('ok');
