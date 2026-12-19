// node awards/teste.mjs
import assert from 'assert'; import { Premio, MEMBROS } from './js/premio.js'; import { CATEGORIAS, GANHOU, VOZ } from './js/falas.js';
assert.equal(MEMBROS.length, 24); for (const m of MEMBROS) assert.equal(GANHOU[m]?.length, 2, m); assert.equal(CATEGORIAS.length, 11);
const P = new Premio(); assert.equal(P.entrar('a', 'x', 'rato', 0), 'ok'); assert.equal(P.entrar('b', 'x', 'rato', 1000), 'ocupado'); assert.equal(P.entrar('b', 'x', 'rato', 99999), 'ok'); assert(!P.gente.a);
assert.equal(P.entrar('c', '', 'dj'), ''); assert.equal(P.entrar('c', 'Zé', 'dj'), 'ok'); P.entrar('d', '', 'joel'); P.entrar('e', '', 'yago');
P.proxima(); assert(!P.votar('b', 'rato')); assert(P.votar('b', 'joel')); assert(!P.votar('b', 'yago')); assert(!P.votar('c', 'dj')); assert(P.votar('c', 'joel')); assert(P.votar('d', 'rato'));
assert.equal(P.apurar(), 'ok'); assert.deepEqual(P.vencedores[0].m, ['joel']); assert.equal(P.vencedores[0].top[0].pc, 67);
P.proxima(); assert.equal(P.apurar(), 'nada'); P.votar('b', 'joel'); P.votar('c', 'rato'); assert.equal(P.apurar(), 'empate'); P.abrir(P.empatados, 1); assert(!P.votar('c', 'yago')); assert(P.votar('c', 'rato')); P.votar('b', 'joel'); assert.equal(P.apurar(), 'dividido'); assert.equal(P.vencedores[1].m.length, 2); assert(P.jaGanhou('joel')); assert(!P.jaGanhou('rato'));
P.proxima(); P.proxima(); assert.deepEqual(P.indicados, ['demerson', 'rosinha']); while (!P.ultima()) P.proxima(); assert.equal(P.cat.t, 'Melhor Membro Midal 2026');
console.log('OK', Object.values(VOZ).flat().length, 'falas');
