// node tests/energia.test.mjs
import assert from 'node:assert';
import { energia, sumar } from '../web/energia.js';

const ayer = new Date(Date.now() - 864e5).toDateString();
const pon = (v) => (globalThis.localStorage = { energia: v });

pon(undefined);
assert.equal(energia(), 3, 'primer día');
sumar(-1); sumar(-1); sumar(-1);
assert.equal(energia(), 0, 'gastadas');
sumar(1);
assert.equal(energia(), 1, 'vídeo visto');
pon(JSON.stringify({ dia: ayer, n: 0 }));
assert.equal(energia(), 3, 'se rellena al día siguiente');
pon(JSON.stringify({ dia: ayer, n: 5 }));
assert.equal(energia(), 5, 'no se pierden las ganadas');
pon('roto');
assert.ok(energia() >= 0, 'dato corrupto no rompe');
console.log('ok');
