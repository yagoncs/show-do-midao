// Telão do Midas Awards: comanda a premiação. Os celulares só mandam votos.
import { Premio, MEMBROS, TEMPO, TEMPO_DESEMPATE } from './premio.js';
import { CATEGORIAS, VOZ, VOTANDO } from './falas.js';
import { Rede } from '../../js/rede.js';
import { apresentador, palco, img, moeda, trofeu, envelope, ELENCO } from '../../js/arte.js';
import * as som from '../../js/som.js';
import qrcode from '../../js/qrcode.js';

const $ = id => document.getElementById(id);
const el = (t, c, txt, ...f) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; e.append(...f); return e; };
const foto = (av, triste) => { const i = el('img'); i.src = img(av, triste); i.alt = ''; return i; };
const mostra = (id, v) => $(id).classList.toggle('esc', !v);
const sorteia = a => a[Math.floor(Math.random() * a.length)];
const TROFEU = trofeu().toDataURL(), ENV = [envelope(0).toDataURL(), envelope(1).toDataURL()];
const nomes = m => m.map(x => ELENCO[x].nome).join(' e ');

// ---------- estado (sobrevive se a página recarregar)
const CHAVE = 'midas-awards';
let salvo = null; try { salvo = JSON.parse(localStorage.getItem(CHAVE)); } catch { /* começa do zero */ }
const recente = salvo && Date.now() - salvo.quando < 6 * 3600e3;
const P = new Premio(recente ? salvo.premio : {});
const sala = recente ? salvo.sala : Array.from({ length: 4 }, () => sorteia('ABCDEFGHJKLMNPRSTUVXZ')).join('');
let fim = 0, inicio = 0, pausado = false, restoPausa = 0, aberto = false, encurtou = false;
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ quando: Date.now(), sala, premio: P })); } catch { /* sem espaço */ } };

// ---------- rede
const rede = new Rede('AW-' + sala, ['p/+'], (cam, m) => chegou(cam.slice(2), m), () => { publicar(); for (const p in P.gente) mandarEu(p); });
const versoes = {};
function estado() {
  const v = P.fase === 'vencedor' ? P.vencedores[P.n] : null;
  return {
    t: Date.now(), fase: P.fase, serie: P.serie, n: P.n, rodada: P.rodada, ind: P.fase === 'votacao' ? P.indicados : null, resta: pausado ? restoPausa : Math.max(0, fim - Date.now()), pausado,
    total: P.lista().length, ocup: P.lista().filter(g => g.membro && Date.now() - g.visto < 20000).map(g => g.av), venc: v && v.m, ult: P.ultima(), todos: P.fase === 'fim' ? P.vencedores.map(x => x?.m || []) : null,
  };
}
let agendado;
function publicar(ja) { if (ja) { clearTimeout(agendado); agendado = null; rede.enviar('s', estado()); } else agendado ??= setTimeout(() => { agendado = null; rede.enviar('s', estado()); }, 150); }
function mandarEu(pid, nova = true) {
  const g = P.gente[pid]; if (!g) return; if (nova || !versoes[pid]) versoes[pid] = Math.max(Date.now(), (versoes[pid] || 0) + 1);
  rede.enviar('eu/' + pid, { v: versoes[pid], nome: g.nome, av: g.av, membro: g.membro, voto: P.votos[pid] || null, serie: P.serie });
}
function chegou(pid, m) {
  if (!/^[a-z0-9]{8,24}$/.test(pid)) return;
  if (m.k === 'entrar') {
    const novo = !P.gente[pid], antes = Object.keys(P.gente), r = P.entrar(pid, m.nome, m.av);
    if (r === 'ocupado') return rede.enviar('eu/' + pid, { v: Date.now(), sumiu: 1, ocupado: m.av }); if (r !== 'ok') return;
    for (const p of antes) if (!P.gente[p]) rede.enviar('eu/' + p, { v: Date.now() + 1, sumiu: 1 });
    mandarEu(pid); publicar(); guardar(); desenharGente(); if (novo && som.ligado()) som.fx.entra(); return;
  }
  const g = P.gente[pid]; if (!g) return rede.enviar('eu/' + pid, { v: Date.now(), sumiu: 1 });
  g.visto = Date.now();
  if (m.k === 'oi') { if (m.v !== versoes[pid]) mandarEu(pid, false); if (m.novo) publicar(); return; }
  if (m.k === 'voto') {
    const ok = P.fase === 'votacao' && !pausado && m.serie === P.serie && Date.now() < fim + 1200 && P.votar(pid, m.em);
    mandarEu(pid, ok); if (ok) { som.fx.resposta(); desenharGente(); placarVotos(); guardar(); }
  }
}

// ---------- falas e balão
let alvoBalao = '', letras = 0, desde = 0, falandoAte = 0, ultimaFala = '';
function balao(t) { alvoBalao = t; letras = 0; desde = performance.now(); $('balao').style.fontSize = t.length > 80 ? '1.3em' : ''; }
setInterval(() => { if (letras >= alvoBalao.length) return; letras = Math.min(alvoBalao.length, Math.ceil((performance.now() - desde) / 26)); $('balao').textContent = alvoBalao.slice(0, letras); falandoAte = performance.now() + 250; }, 50);
function curralo(grupo, i, aoFim) {
  const l = VOZ[grupo]; let n = i ?? Math.floor(Math.random() * l.length); if (i == null && l.length > 1 && grupo + n === ultimaFala) n = (n + 1) % l.length; ultimaFala = grupo + n;
  balao(l[n]); return som.falar(grupo + n, aoFim);
}

// ---------- fases
function irPara(fase, ms) { P.fase = fase; inicio = Date.now(); fim = ms === Infinity ? 0 : inicio + ms; encurtou = false; telas(); publicar(true); guardar(); }
// segura a fase até a fala acabar
async function esperarFala(p, folga = 500) { const s = inicio, d = await p; if (d && s === inicio) fim = Math.max(fim, Date.now() + d * 1000 + folga); }
const ESPERA = ['lobby', 'vencedor', 'nada', 'fim']; // fases que só andam com clique
function irLobby() { som.cancelarFala(); som.tocar('gala'); irPara('lobby', Infinity); balao(VOZ.lobby[0]); }
function comecar() {
  if (!P.lista().length) { balao('Cadê os convidados, porra? Entra alguém aí!'); return; }
  som.tocar('gala'); som.fx.aplauso(); cartela('MIDAS AWARDS', 'A noite mais elegante do grupo'); irPara('intro', 5000); esperarFala(curralo('intro'));
}
function regras() { cartela('COMO FUNCIONA', 'Voto secreto no celular. Não vale votar em si mesmo. O vencedor sai na hora!'); irPara('regras', 6000); esperarFala(curralo('regras')); }
const cartela = (t, s, sel) => { $('ctit').textContent = t; $('csub').textContent = s; $('csel').textContent = sel || ''; $('ctit').style.fontSize = t.length > 16 ? '3.9em' : ''; };
function categoria() {
  P.proxima(); for (const p in P.gente) mandarEu(p); for (const k of ['abre' + P.n, 'cat' + P.n]) som.carregar(k);
  som.tocar(P.cat.final ? 'milhao' : 'gala'); som.fx.valendo(); cartela(P.cat.t, P.cat.p, P.cat.final ? 'O grande prêmio da noite' : `CATEGORIA ${P.n + 1} DE ${CATEGORIAS.length}`); irPara('categoria', 4000); esperarFala(curralo('cat', P.n));
}
let segAntes, avisou;
function votacao() { segAntes = 99; avisou = false; som.fx.pergunta(); som.tocar(P.cat.final ? 'milhao' : 'tensao'); irPara('votacao', P.rodada ? TEMPO_DESEMPATE : P.cat.final ? TEMPO + 10000 : TEMPO); balao(sorteia(VOTANDO)); for (const m of P.indicados) { som.carregar(m + '_0'); if (P.jaGanhou(m)) som.carregar(m + '_1'); } }
function encerrar() {
  const r = P.apurar(); som.cancelarFala(); $('eimg').src = ENV[0]; $('envelope').classList.remove('abriu');
  if (r === 'nada') { som.tocar('gala'); som.fx.errado(); cartela('Ninguém votou!', 'Bora votar de novo?'); irPara('nada', Infinity); curralo('nada'); return; }
  if (r === 'empate') { som.fx.errado(); cartela('EMPATOU!', nomes(P.empatados.slice(0, 4)) + (P.empatados.length > 4 ? ` e mais ${P.empatados.length - 4}` : ''), 'DESEMPATE: VOTE DE NOVO'); irPara('empate', 4000); esperarFala(curralo('empate')); return; }
  som.tocar(null); irPara('fecha', 2500); esperarFala(curralo('fecha'), 300);
}
// "E o Midas de ... vai para..." + rufar de tambores
function suspense() { irPara('suspense', 4000); esperarFala(curralo('abre', P.n, () => { if (P.fase === 'suspense' && !pausado) som.fx.tambor(); }), P.cat.final ? 4200 : 2700); }
function vencedor(denovo) {
  const v = P.vencedores[P.n]; irPara('vencedor', Infinity); desenharVencedor(v); som.tocar('vitoria'); som.fx.certo(); setTimeout(som.fx.aplauso, 400); chuva(P.cat.final ? 120 : 60);
  if (denovo) return balao('E o prêmio foi para ' + nomes(v.m) + '!');
  const eu = inicio, aqui = () => P.fase === 'vencedor' && inicio === eu; const discurso = () => setTimeout(() => aqui() && curralo('aplauso'), 900);
  setTimeout(() => { if (!aqui()) return; v.m.length > 1 ? curralo('dividido', null, discurso) : curralo(v.m[0] + '_', P.jaGanhou(v.m[0]) ? 1 : 0, discurso); }, 550);
}
function final() { som.tocar('vitoria'); som.fx.aplauso(); irPara('fim', Infinity); desenharFinal(); chuva(90); curralo('fim'); }
function avancar() {
  switch (P.fase) {
    case 'lobby': return comecar();
    case 'intro': return regras();
    case 'regras': return categoria();
    case 'categoria': return votacao();
    case 'votacao': return encerrar();
    case 'nada': return refazer();
    case 'empate': P.abrir(P.empatados, 1); for (const p in P.gente) mandarEu(p); return votacao();
    case 'fecha': return suspense();
    case 'suspense': return vencedor();
    case 'vencedor': som.cancelarFala(); return P.ultima() ? final() : categoria();
  }
}
function refazer() { som.cancelarFala(); P.vencedores.length = Math.min(P.vencedores.length, P.n); P.n--; categoria(); }

// relógio da cerimônia
setInterval(() => {
  mostra('rede', aberto && !rede.online); if (!aberto || pausado || ESPERA.includes(P.fase)) return;
  const agora = Date.now(), resta = fim - agora;
  if (P.fase === 'votacao') {
    const s = Math.max(0, Math.ceil(resta / 1000)); if (s !== segAntes) { segAntes = s; $('tempo').textContent = s; $('tempo').classList.toggle('fim', s <= 10); if (s <= 10 && s > 0 && !encurtou) s <= 5 ? som.fx.tiqueForte() : som.fx.tique(); }
    if (!avisou && !encurtou && resta < 10300) { avisou = true; curralo('tempo', P.rodada ? 1 : null); }
    const ativos = P.lista().filter(g => agora - g.visto < 12000);
    if (!encurtou && ativos.length && agora - inicio > 4000 && ativos.every(g => P.votos[g.pid])) { encurtou = true; fim = Math.min(fim, agora + 900); publicar(true); }
    if (resta < -700) avancar(); // folga para votos que ainda estão viajando
  } else {
    if (P.fase === 'suspense' && resta < 900 && agora - inicio > 2500 && !$('envelope').classList.contains('abriu')) { $('envelope').classList.add('abriu'); $('eimg').src = ENV[1]; som.fx.moeda(); } // abre o envelope
    if (resta <= 0) avancar();
  }
}, 100);
setInterval(() => publicar(true), 4000);
function pausar(v) {
  if (v === pausado || ESPERA.includes(P.fase)) return; pausado = v; mostra('pausa', v);
  if (v) { restoPausa = Math.max(1500, fim - Date.now()); som.pausarTudo(true); } else { inicio += Date.now() + restoPausa - fim; fim = Date.now() + restoPausa; som.pausarTudo(false); } publicar(true); guardar();
}

// ---------- desenho das telas
function telas() {
  const f = P.fase; mostra('lobby', f === 'lobby'); mostra('cartela', ['intro', 'regras', 'categoria', 'empate', 'nada'].includes(f)); mostra('cbt', f === 'nada'); mostra('votacao', f === 'votacao'); mostra('envelope', ['fecha', 'suspense'].includes(f)); mostra('vencedor', f === 'vencedor'); mostra('final', f === 'fim'); mostra('auditorio', !['lobby', 'fim'].includes(f)); mostra('bRefaz', f === 'vencedor');
  $('ctit').style.animation = 'none'; void $('ctit').offsetWidth; $('ctit').style.animation = '';
  if (f === 'votacao') desenharVotacao(); if (f === 'fecha' || f === 'suspense') $('etit').textContent = P.cat.t; desenharGente();
}
function desenharVotacao() {
  $('vcat').textContent = (P.rodada ? 'Desempate: ' : '') + P.cat.t; $('vcat').style.fontSize = $('vcat').textContent.length > 26 ? '.8em' : ''; const i = P.indicados;
  $('indicados').className = i.length <= 2 ? 'duelo' : i.length <= 8 ? 'poucos' : '';
  $('indicados').replaceChildren(...i.flatMap((m, k) => [...(i.length === 2 && k ? [el('b', 'vs', 'X')] : []), el('div', 'ind', null, foto(m), el('span', '', ELENCO[m].nome))])); placarVotos();
}
function placarVotos() { const v = Object.keys(P.votos).length, t = Math.max(v, P.lista().filter(g => P.votos[g.pid] || Date.now() - g.visto < 15000).length); $('vtxt').textContent = `${v} de ${t} ${t === 1 ? 'votou' : 'votaram'}`; $('vbar').style.width = (t ? v / t * 100 : 0) + '%'; }
function desenharVencedor(v) {
  $('wcat').textContent = P.cat.t; $('wcat').style.fontSize = P.cat.t.length > 20 ? '1.9em' : '';
  const t = () => { const i = el('img', 'tr'); i.src = TROFEU; i.alt = ''; return i; }, fs = v.m.slice(0, 4).map(m => { const d = el('div', 'quadro', null, foto(m)); return d; });
  $('wfoto').replaceChildren(t(), ...fs, t()); $('wfoto').classList.toggle('varios', v.m.length > 1); const n = nomes(v.m); $('wnome').textContent = n; $('wnome').style.fontSize = n.length > 24 ? '2em' : n.length > 11 ? '3em' : '';
  $('wdes').textContent = v.m.length > 1 ? 'Prêmio dividido!' : v.des ? 'Venceu no desempate!' : '';
  $('wtop').replaceChildren(...v.top.map((x, i) => { const b = el('i'); b.style.width = x.pc + '%'; return el('div', 'barra' + (v.m.includes(x.m) ? ' ok' : ''), null, foto(x.m), el('div', '', null, el('span', '', ELENCO[x.m].nome), el('u', '', null, b)), el('b', '', x.pc + '%')); }));
  $('bProx').textContent = P.ultima() ? 'Ver os vencedores' : 'Próxima categoria';
}
function desenharFinal() {
  $('galeria').replaceChildren(...CATEGORIAS.map((c, i) => { const v = P.vencedores[i]; return el('div', 'gan' + (c.final ? ' top' : ''), null, el('div', 'fs', null, ...(v?.m || []).slice(0, 2).map(m => foto(m))), el('div', 'tx', null, el('small', '', c.t), el('b', '', v ? nomes(v.m) : 'Sem vencedor'))); }));
}
function desenharGente() {
  const l = P.lista(), tirar = g => { if (confirm(`Tirar ${g.nome} da premiação?`)) { P.sair(g.pid); rede.enviar('eu/' + g.pid, { v: Date.now() + 1, sumiu: 1 }); guardar(); desenharGente(); publicar(); } };
  if (P.fase === 'lobby') {
    $('chama').textContent = l.length ? `${l.length} ${l.length === 1 ? 'pessoa' : 'pessoas'} no tapete vermelho` : 'Aponte a câmera do celular para o código'; $('quem').classList.toggle('mt', l.length > 18);
    $('quem').replaceChildren(...l.slice(0, 44).map(g => { const b = el('button', 'j', null, foto(g.av), el('span', '', g.nome)); b.title = 'Clique para remover'; b.onclick = () => tirar(g); return b; })); return;
  }
  const n = l.length; $('auditorio').replaceChildren(...l.slice(0, 34).map(g => { const ok = P.fase === 'votacao' && P.votos[g.pid], d = el('div', 'j' + (ok ? ' resp' : ''), null, foto(g.av), el('span', '', n > 20 ? g.nome.slice(0, 6) : g.nome)); if (ok) d.append(el('em', '', 'OK')); return d; }));
}

// ---------- animação do palco
const g = $('palco').getContext('2d'), moedas = [0, 1, 2, 3].map(moeda), CORES = ['#f8c830', '#fff0a0', '#d83040', '#f8f4ff', '#c08010']; let cai = [];
function chuva(n) { for (let i = 0; i < n; i++) cai.push({ x: Math.random() * 480, y: -20 - Math.random() * 300, v: 45 + Math.random() * 60, f: Math.random() * 4, c: sorteia(CORES), m: Math.random() < .15 }); }
function holofote(x0, x1, w, a) { g.fillStyle = `rgba(255,236,160,${a})`; g.beginPath(); g.moveTo(x0 - 3, 0); g.lineTo(x0 + 3, 0); g.lineTo(x1 + w, 250); g.lineTo(x1 - w, 250); g.fill(); }
let antes = 0, tl = 0;
function quadro(ms) {
  requestAnimationFrame(quadro); if (ms - antes < 48) return; const dt = Math.min(.1, (ms - antes) / 1000); antes = ms; const t = ms / 1000, f = P.fase;
  palco(g, 480, 270, t, P.n >= 0 && P.cat?.final && f !== 'lobby' ? 3 : 2);
  const tenso = f === 'fecha' || f === 'suspense';
  if (tenso) { g.fillStyle = 'rgba(8,4,16,.62)'; g.fillRect(0, 0, 480, 270); for (const [x, k] of [[120, 1.7], [240, 1.2], [380, 1.45]]) holofote(x, 300 + Math.sin(t * k + x) * 130, 34, .13); }
  else for (const [x, k] of [[90, .5], [390, .4]]) holofote(x, 240 + Math.sin(t * k + x) * 170, 40, .07);
  const fala = som.falando() || ms < falandoAte, boca = fala ? [1, 0, 2, 1][Math.floor(ms / 110) % 4] : 0, festa = ['vencedor', 'fim', 'intro'].includes(f);
  g.drawImage(apresentador({ gala: 1, boca, olho: t % 3.7 < .14 ? 1 : 0, braco: festa ? 1 : f === 'lobby' && Math.floor(t / 4) % 3 === 0 ? 1 : 0 }), 8, 62 + (fala || festa ? Math.floor(t * 5) % 2 : 0));
  if ((f === 'fim' || f === 'vencedor') && t - tl > 1.2) { tl = t; chuva(6); }
  cai = cai.filter(c => c.y < 290); for (const c of cai) { c.y += c.v * dt; c.f += dt * 8; const x = Math.round(c.x + Math.sin(c.f * .6) * 10), y = Math.round(c.y); if (c.m) g.drawImage(moedas[Math.floor(c.f) % 4], x, y, 14, 14); else { g.fillStyle = c.c; const w = Math.floor(c.f) % 2 ? 5 : 2; g.fillRect(x, y, w, 7 - w); } }
}
requestAnimationFrame(quadro);

// ---------- botões
const endereco = new URL('./', location.href).href; $('codigo').textContent = sala; $('url').textContent = endereco.replace(/^https?:\/\//, '').replace(/\/$/, '');
{ const q = qrcode(0, 'M'); q.addData(endereco + '?s=' + sala); q.make(); $('qrimg').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
document.querySelectorAll('img.tro').forEach(i => { i.src = TROFEU; });
let mus = 1;
$('bAbrir').onclick = () => {
  som.ligar(); aberto = true; mostra('abrir', false); document.documentElement.requestFullscreen?.().catch(() => {}); acordado();
  let k = 0; for (const gr of ['lobby', 'intro', 'regras', 'tempo', 'fecha', 'empate', 'dividido', 'nada', 'aplauso', 'cat', 'abre', 'fim']) VOZ[gr].forEach((_, i) => setTimeout(() => som.carregar(gr + i), 200 + k++ * 250));
  // voltou de uma página recarregada: retoma da categoria em andamento
  if (P.fase === 'fim') { final(); } else if (P.fase === 'vencedor') vencedor(true); else if (P.fase !== 'lobby' && P.n >= 0) refazer(); else { irLobby(); setTimeout(() => P.fase === 'lobby' && curralo('lobby', 0), 900); }
};
const acordado = () => navigator.wakeLock?.request('screen').catch(() => {}); document.addEventListener('visibilitychange', () => { if (!document.hidden && aberto) { acordado(); rede.acordar(); } });
$('bComecar').onclick = comecar; $('bProx').onclick = avancar; $('cbt').onclick = avancar;
$('bPausa').onclick = () => pausar(!pausado); $('bVolta').onclick = () => pausar(false);
$('bPula').onclick = () => { if (!pausado && !['lobby', 'fim'].includes(P.fase)) avancar(); };
$('bRefaz').onclick = () => { if (confirm('Apagar este resultado e votar de novo nesta categoria?')) refazer(); };
$('bMus').onclick = () => { mus = (mus + 1) % 3; som.volumeMusica([0, .32, .16][mus]); $('bMus').textContent = ['Música: não', 'Música: alta', 'Música: baixa'][mus]; };
$('bTela').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
$('bZera').onclick = () => { if (confirm('Apagar todos os vencedores e começar a premiação do zero?')) { pausar(false); P.recomecar(); for (const p in P.gente) mandarEu(p); irLobby(); } };
addEventListener('keydown', e => {
  if (!aberto || e.repeat || e.target.tagName === 'BUTTON' && e.code !== 'ArrowRight') return;
  if (e.code === 'Space') { e.preventDefault(); if (P.fase === 'fim') return; ESPERA.includes(P.fase) ? avancar() : pausar(!pausado); }
  if (e.code === 'ArrowRight') $('bPula').click();
});
document.addEventListener('click', e => e.target.closest?.('button')?.blur()); // para a barra de espaço não repetir o último botão
setInterval(() => { if (aberto && P.fase === 'lobby') curralo('lobby'); }, 16000);
setInterval(() => { if (P.fase === 'votacao') placarVotos(); }, 2000);
telas(); balao(VOZ.lobby[0]);
window.__aw = { P, rede, sala, get fim() { return fim; }, MEMBROS };
