// Votantes de mentira: node awards/robos.mjs CODIGO 20 [segundos] [empate]
import { createRequire } from 'module'; const mqtt = createRequire(import.meta.url)('../../.tmpv/node_modules/mqtt');
import { ELENCO } from '../js/elenco.js'; import { MEMBROS, CONVIDADOS } from './js/premio.js';
const [, , sala, n = 20, seg = 600, modo] = process.argv, base = 'showdomidao26/v1/AW-' + sala + '/', id = () => Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
const SRV = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt']; let votos = 0;
for (let k = 0; k < +n; k++) {
  const pid = 'votante' + String(k).padStart(4, '0'), av = k < 24 ? MEMBROS[k] : CONVIDADOS[k % 6], nome = 'Convidado ' + k, vistos = new Set(); let S, eu, feito = -1;
  const c = mqtt.connect(SRV[k % 2], { clientId: 'robo_' + id() }), env = o => c.publish(base + 'p/' + pid, JSON.stringify({ ...o, mid: id() }));
  c.on('connect', () => c.subscribe([base + 's', base + 'eu/' + pid], () => env({ k: 'entrar', nome, av })));
  c.on('message', (t, b) => {
    const m = JSON.parse(b); if (vistos.has(m.mid)) return; vistos.add(m.mid); if (t.endsWith('/s')) S = m; else eu = m;
    if (S?.fase === 'votacao' && S.ind && eu && feito !== S.serie) { feito = S.serie; const s = S.serie, pode = S.ind.filter(x => x !== av); let em = modo === 'empate' ? pode[k % 2] : pode[Math.floor(Math.random() ** 3 * pode.length)]; setTimeout(() => { env({ k: 'voto', em, serie: s }); votos++; }, 1500 + Math.random() * 7000); }
  });
  setInterval(() => env(eu && !eu.sumiu ? { k: 'oi', v: eu.v || 0 } : { k: 'entrar', nome, av }), 4000);
}
setTimeout(() => { console.log('votos', votos); process.exit(); }, seg * 1000);
