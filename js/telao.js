// Telão: comanda a partida inteira. Os celulares só mandam respostas.
import { Jogo, TEMPO, TETO, dinheiro, sorteia } from './regras.js';
import { PREMIOS, SILVIO, VOZ } from './falas.js';
import { Rede } from './rede.js';
import { silvio, palco, img, moeda, ELENCO } from './arte.js';
import * as som from './som.js';
import qrcode from './qrcode.js';

const $ = id => document.getElementById(id);
const el = (t, c, txt, ...f) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; e.append(...f); return e; };
const foto = (av, triste) => { const i = el('img'); i.src = img(av, triste); i.alt = ''; return i; };
const mostra = (id, v) => $(id).classList.toggle('esc', !v);

// ---------- estado (sobrevive se a página recarregar)
const CHAVE = 'midao-telao';
let salvo = null; try { salvo = JSON.parse(localStorage.getItem(CHAVE)); } catch { /* começa do zero */ }
const recente = salvo && Date.now() - salvo.quando < 6 * 3600e3;
const J = new Jogo(recente ? salvo.jogo : { ranking: salvo?.jogo?.ranking || {}, usadas: salvo?.jogo?.usadas || [] });
const sala = recente ? salvo.sala : Array.from({ length: 4 }, () => sorteia('ABCDEFGHJKLMNPRSTUVXZ')).join('');
let fim = 0, inicio = 0, pausado = false, restoPausa = 0, parcial = null, aberto = false, encurtou = false;
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ quando: Date.now(), sala, jogo: J })); } catch { /* sem espaço */ } };

// ---------- rede
const rede = new Rede(sala, ['p/+'], (cam, m) => chegou(cam.slice(2), m), () => { publicar(); for (const p in J.jog) mandarEu(p); });
const versoes = {};
function estado() {
  const q = J.q && ['pergunta', 'suspense', 'revela'].includes(J.fase) ? J.texto(J.q) : null;
  return {
    t: Date.now(), fase: J.fase, serie: J.serie, degrau: J.degrau, q: q && { q: q.q, a: q.a }, certa: J.fase === 'revela' ? J.certa(J.q) : -1,
    resta: pausado ? restoPausa : Math.max(0, fim - Date.now()), pausado, vivos: J.vivos().length, total: Object.keys(J.jog).length,
    rank: ['lobby', 'fim'].includes(J.fase) ? J.geral(15).map(r => ({ n: r.nome, a: r.av, v: r.total, p: r.pub })) : null,
    podio: J.fase === 'fim' ? J.placar().slice(0, 3).map(r => ({ n: r.nome, a: r.av, v: r.saldo })) : null,
  };
}
let agendado;
function publicar(ja) { if (ja) { clearTimeout(agendado); agendado = null; rede.enviar('s', estado()); } else agendado ??= setTimeout(() => { agendado = null; rede.enviar('s', estado()); }, 150); }
function mandarEu(pid, nova = true) {
  const j = J.jog[pid]; if (!j) return; if (nova || !versoes[pid]) versoes[pid] = Math.max(Date.now(), (versoes[pid] || 0) + 1);
  rede.enviar('eu/' + pid, { v: versoes[pid], pub: j.pub, nome: j.nome, av: j.av, st: j.st, saldo: j.saldo, resp: j.resp && { i: j.resp.i, parou: j.resp.parou }, serie: J.serie, dica: j.dica, aj: j.aj, res: j.res, plat: j.plat, alt: j.alt && { ...J.texto(j.alt), certa: J.fase === 'revela' ? J.certa(j.alt) : -1 } });
}
function chegou(pid, m) {
  if (!/^[a-z0-9]{8,24}$/.test(pid)) return;
  if (m.k === 'entrar') {
    const novo = !J.jog[pid]; const j = J.entrar(pid, m.nome, m.av); if (!j) return;
    j.visto = Date.now(); mandarEu(pid); publicar(); guardar(); desenharGente();
    if (novo) { som.ligado() && som.fx.entra(); if (J.fase === 'lobby' && Math.random() < .5) balao(sorteia(SILVIO.lobby)); }
    return;
  }
  const j = J.jog[pid];
  if (!j) { rede.enviar('eu/' + pid, { v: Date.now(), sumiu: 1 }); return; }
  j.visto = Date.now();
  if (m.k === 'oi') { if (m.v !== versoes[pid]) mandarEu(pid, false); if (m.novo) publicar(); return; }
  const vale = J.fase === 'pergunta' && !pausado && m.serie === J.serie && Date.now() < fim + 1200;
  let mudou = false;
  if (vale && m.k === 'resp') { mudou = J.responder(pid, m.i); if (mudou) som.fx.resposta(); }
  if (vale && m.k === 'parar') { mudou = J.parar(pid); if (mudou) som.fx.resposta(); }
  if (vale && m.k === 'ajuda' && ['cartas', 'placas', 'uni', 'pulo'].includes(m.tipo)) {
    mudou = J.ajudar(pid, m.tipo);
    if (mudou) { som.fx.ajuda(); fim = Math.min(inicio + TETO, Math.max(fim, Date.now() + (m.tipo === 'pulo' ? 18000 : 13000))); publicar(true); }
  }
  mandarEu(pid, mudou); if (mudou) { desenharGente(); guardar(); }
}

// ---------- falas e balões
let alvoBalao = '', letras = 0, desde = 0, falandoAte = 0, ultimaFala = '';
function balao(t) { alvoBalao = t; letras = 0; desde = performance.now(); }
// as letras vão aparecendo
setInterval(() => { if (letras >= alvoBalao.length) return; letras = Math.min(alvoBalao.length, Math.ceil((performance.now() - desde) / 26)); $('balao').textContent = alvoBalao.slice(0, letras); falandoAte = performance.now() + 250; }, 50);
function curralo(grupo, i) {
  const l = VOZ[grupo]; let n = i ?? Math.floor(Math.random() * l.length); if (i == null && l.length > 1 && grupo + n === ultimaFala) n = (n + 1) % l.length; ultimaFala = grupo + n;
  return narrar(grupo + n, l[n]);
}
function narrar(chave, texto, grito) {
  $('legtxt').textContent = texto; mostra('legenda', J.fase !== 'lobby'); $('legenda').classList.toggle('grito', !!grito);
  const este = narrar.n = (narrar.n || 0) + 1;
  return som.falar(chave, () => setTimeout(() => { if (narrar.n === este) { mostra('legenda', false); $('legenda').classList.remove('grito'); } }, 500));
}

// ---------- fases
function irPara(fase, ms) { J.fase = fase; inicio = Date.now(); fim = inicio + ms; encurtou = false; telas(); publicar(true); guardar(); }
async function esperarFala(p, folga = 500) { const f = J.fase, s = inicio, d = await p; if (d && J.fase === f && s === inicio) { fim = Math.max(fim, s + d * 1000 + folga); } }
function irLobby() { som.cancelarFala(); mostra('legenda', false); som.tocar('lobby'); for (const j of Object.values(J.jog)) j.st = 'espera'; irPara('lobby', 0); balao(sorteia(SILVIO.lobby)); for (const p in J.jog) mandarEu(p); }
function comecar() {
  if (!Object.keys(J.jog).length) { balao('Ma cadê os candidatos?! Entra alguém aí!'); return; }
  J.comecar(); som.tocar('lobby'); som.fx.aplauso(); $('ctit').textContent = 'VAI COMEÇAR!'; $('csub').textContent = `${Object.keys(J.jog).length} no jogo. Prêmio máximo: 1 milhão de Aurílios`;
  irPara('intro', 4500); for (const p in J.jog) mandarEu(p); balao(sorteia(SILVIO.intro)); esperarFala(curralo('intro'));
}
function regras() { $('ctit').textContent = 'AS REGRAS'; $('csub').textContent = 'Acertou, sobe. Parou, leva tudo. Errou, leva a metade.'; irPara('regras', 6000); balao(SILVIO.regras[0]); esperarFala(curralo('regras')); }
function valendo() {
  J.proxima(); parcial = null; const d = J.degrau; som.tocar(d === 15 ? 'milhao' : 'tensao'); som.fx.valendo();
  som.carregar('q' + J.q.id); $('ctit').textContent = dinheiro(PREMIOS[d]); $('csub').textContent = d === 15 ? 'A PERGUNTA DO MILHÃO' : 'Aurílios';
  irPara('valendo', 2800); for (const p in J.jog) mandarEu(p);
  if (d === 15) { balao(SILVIO.milhao[0]); esperarFala(curralo('milhao')); } else { balao('É com você, Curralo!'); esperarFala(curralo('valendo', d), 250); }
}
let marcas;
function pergunta() {
  marcas = { posso: 0, tempo: 0, seg: 99 }; som.fx.pergunta(); irPara('pergunta', J.degrau === 15 ? 40000 : TEMPO); balao(sorteia(SILVIO.pergunta));
  narrar('q' + J.q.id, 'Está lendo a pergunta...');
}
function suspense() { som.cancelarFala(); som.fx.tambor(); irPara('suspense', 2600); balao(sorteia(SILVIO.revela)); esperarFala(curralo('revela'), 300); }
function revela() {
  parcial = J.fechar(inicioPergunta); irPara('revela', 5200); for (const p in J.jog) mandarEu(p);
  const { certos: c, erros: e, pararam: s, milhao } = parcial, g = milhao.length ? 'ganhou' : c && !e && !s ? 'todos' : !c ? 'nenhum' : 'misto';
  if (c) { som.fx.certo(); setTimeout(som.fx.aplauso, 500); } else som.fx.errado(); if (milhao.length) { som.tocar('vitoria'); chuva(80); }
  balao(sorteia(SILVIO[g])); setTimeout(() => J.fase === 'revela' && esperarFala(curralo(g), 900), 900); desenharGente();
}
function final(manual) {
  J.encerrar(); som.tocar('vitoria'); som.fx.aplauso(); const ninguem = J.degrau < 15 && !manual; irPara('fim', 0); for (const p in J.jog) mandarEu(p); desenharFinal(); chuva(40);
  balao(sorteia(ninguem ? SILVIO.acabou : SILVIO.fim)); curralo(ninguem ? 'acabou' : 'fim'); if (ninguem) setTimeout(() => J.fase === 'fim' && (balao(SILVIO.fim[0]), curralo('fim')), 5500);
}
let inicioPergunta = 0;
function avancar() {
  if (J.fase === 'intro') return J.partida === 1 ? regras() : valendo();
  if (J.fase === 'regras') return valendo();
  if (J.fase === 'valendo') { pergunta(); inicioPergunta = inicio; return; }
  if (J.fase === 'pergunta') return suspense();
  if (J.fase === 'suspense') return revela();
  if (J.fase === 'revela') return J.acabou() ? final() : valendo();
}
// relógio do programa
setInterval(() => {
  mostra('rede', aberto && !rede.online); if (!aberto || pausado || ['lobby', 'fim'].includes(J.fase)) return;
  const agora = Date.now(), resta = fim - agora;
  if (J.fase === 'pergunta') {
    const s = Math.max(0, Math.ceil(resta / 1000)); if (s !== marcas.seg) { marcas.seg = s; $('tempo').textContent = s; $('tempo').classList.toggle('fim', s <= 10); if (s <= 10 && s > 0) s <= 5 ? som.fx.tiqueForte() : som.fx.tique(); }
    if (resta > 11000) marcas.posso = 0;
    // o Curralo insistindo: "Posso perguntar?"
    const quando = [10000, 7300, 4700, 1900]; const k = marcas.posso;
    if (!encurtou && k < 4 && resta <= quando[k]) { while (marcas.posso < 4 && resta <= quando[marcas.posso]) marcas.posso++; narrar('posso' + (marcas.posso - 1), VOZ.posso[marcas.posso - 1], marcas.posso > 2); if (marcas.posso === 2) balao(sorteia(SILVIO.tempo)); }
    if (!encurtou) {
      const l = J.lista(), vivos = l.filter(j => j.st === 'vivo'), plat = l.filter(j => j.st === 'plateia' && agora - j.visto < 12000);
      if (vivos.every(j => j.resp) && (plat.every(j => j.resp) || agora - inicio > 14000)) { encurtou = true; fim = Math.min(fim, agora + 900); publicar(true); }
    }
    if (resta < -700) avancar(); // folga para respostas que ainda estão viajando
  } else if (resta <= 0) avancar();
}, 100);
setInterval(() => publicar(true), 4000);

function pausar(v) {
  if (v === pausado || ['lobby', 'fim'].includes(J.fase)) return; pausado = v; mostra('pausa', v);
  if (v) { restoPausa = Math.max(1500, fim - Date.now()); som.pausarTudo(true); } else { const d = restoPausa; inicio += Date.now() + d - fim; fim = Date.now() + d; som.pausarTudo(false); } publicar(true); guardar();
}

// ---------- desenho das telas
function telas() {
  const f = J.fase; mostra('lobby', f === 'lobby'); mostra('jogo', ['pergunta', 'suspense', 'revela'].includes(f)); mostra('cartela', ['intro', 'regras', 'valendo'].includes(f)); mostra('final', f === 'fim'); mostra('auditorio', f !== 'lobby');
  $('ctit').style.animation = 'none'; void $('ctit').offsetWidth; $('ctit').style.animation = '';
  if (['pergunta', 'suspense', 'revela'].includes(f)) desenharPergunta(); desenharGente();
}
function desenharPergunta() {
  const t = J.texto(J.q), rev = J.fase === 'revela', c = J.certa(J.q);
  $('vale').textContent = 'VALENDO ' + dinheiro(PREMIOS[J.degrau]); mostra('tempo', J.fase === 'pergunta'); $('ptxt').textContent = t.q; $('selo').textContent = t.m ? 'PERGUNTA DO MIDAS' : 'PERGUNTA ' + (J.degrau + 1);
  $('perg').style.fontSize = t.q.length > 85 ? '2.5em' : '';
  $('alts').replaceChildren(...t.a.map((a, i) => {
    const d = el('div', 'alt' + (rev ? i === c ? ' ok' : ' nao' : ''), null, el('i', '', 'ABCD'[i]), el('span', '', a));
    if (rev) { const g = el('div', 'gente'); J.lista().filter(j => !j.alt && j.resp?.i === i).forEach((j, n) => n < 4 && g.append(foto(j.av, i !== c))); const tot = J.lista().filter(j => !j.alt && j.resp?.i === i).length; if (tot > 4) g.append(el('b', '', '+' + (tot - 4))); d.append(g); } return d;
  }));
  $('escada').replaceChildren(...PREMIOS.map((p, i) => el('div', i < J.degrau ? 'ja' : i === J.degrau ? 'aqui' : '', dinheiro(p))));
}
function desenharGente() {
  const l = J.lista();
  if (J.fase === 'lobby') {
    $('chama').textContent = l.length ? `${l.length} ${l.length === 1 ? 'candidato pronto' : 'candidatos prontos'}` : 'Aponte a câmera do celular para o código';
    $('quem').classList.toggle('mt', l.length > 18);
    $('quem').replaceChildren(...l.slice(0, 44).map(j => { const b = el('button', 'j', null, foto(j.av), el('span', '', j.nome)); b.title = 'Clique para remover'; b.onclick = () => { if (confirm(`Tirar ${j.nome} do jogo?`)) { delete J.jog[j.pid]; rede.enviar('eu/' + j.pid, { v: Date.now() + 1, sumiu: 1 }); guardar(); desenharGente(); publicar(); } }; return b; }));
    const g = J.geral(5); mostra('lobbyrank', g.length); $('lobbyrank').replaceChildren(el('h3', '', 'RANKING DA FESTA'), ...g.map((r, i) => linha(r, i, r.total)));
    return;
  }
  const ordem = l.filter(j => j.st !== 'espera').sort((a, b) => (b.st === 'vivo') - (a.st === 'vivo'));
  $('auditorio').replaceChildren(...ordem.slice(0, 34).map(j => {
    const caiuAgora = J.fase === 'revela' && j.res === 'errou', d = el('div', 'j' + (j.st === 'plateia' ? ' pl' : '') + (j.resp && J.fase === 'pergunta' ? ' resp' : ''), null, foto(j.av, caiuAgora), el('span', '', ordem.length > 20 ? j.nome.slice(0, 6) : j.nome));
    const s = J.fase === 'pergunta' ? (j.resp ? 'OK' : j.dica || j.alt ? '?' : '') : ''; if (s) d.append(el('em', s === '?' ? 'aj' : '', s)); return d;
  }));
}
const linha = (r, i, v) => el('div', 'linha', null, el('b', '', i + 1), foto(r.av), el('span', 'n', r.nome), el('b', '', curto(v)));
const curto = v => v >= 1e6 ? (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' mi' : v >= 1e3 ? (v / 1e3).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : String(v);
function desenharFinal() {
  const p = J.placar(); $('podio').replaceChildren(...[1, 0, 2].filter(i => p[i]).map(i => { const c = el('p', '', curto(p[i].saldo)); c.prepend(el('b', '', i + 1 + 'º')); return el('div', 'p' + (i + 1), null, foto(p[i].av), el('div', 'n', p[i].nome), c); }));
  $('geral').replaceChildren(el('h3', '', 'RANKING DA FESTA'), ...J.geral(9).map((r, i) => linha(r, i, r.total)));
  const m = J.melhorPlateia(); mostra('trofeu', !!m); if (m) $('trofeu').replaceChildren(foto(m.av), el('span', '', `Melhor da Plateia: ${m.nome} (${m.plat} ${m.plat === 1 ? 'acerto' : 'acertos'})`));
}

// ---------- animação do palco
const g = $('palco').getContext('2d'), moedas = [0, 1, 2, 3].map(moeda); let cai = [];
function chuva(n) { for (let i = 0; i < n; i++) cai.push({ x: Math.random() * 480, y: -20 - Math.random() * 260, v: 50 + Math.random() * 70, f: Math.random() * 4, nota: Math.random() < .4 }); }
let antes = 0, tl = 0;
function quadro(ms) {
  requestAnimationFrame(quadro); if (ms - antes < 48) return; const dt = Math.min(.1, (ms - antes) / 1000); antes = ms; const t = ms / 1000;
  palco(g, 480, 270, t, J.fase !== 'lobby' && J.degrau === 15 && J.fase !== 'fim' ? 1 : 0);
  const fala = ms < falandoAte, boca = fala ? [1, 0, 2, 1][Math.floor(ms / 110) % 4] : 0, festa = ['revela', 'fim', 'intro'].includes(J.fase) && (J.fase !== 'revela' || parcial?.certos);
  const braco = festa ? (J.fase === 'fim' || parcial?.milhao?.length ? 2 : 1) : J.fase === 'lobby' && Math.floor(t / 4) % 3 === 0 ? 1 : 0;
  g.drawImage(silvio({ boca, olho: t % 3.7 < .14 ? 1 : 0, braco }), 8, 62 + (fala || festa ? Math.floor(t * 5) % 2 : 0));
  if (J.fase === 'fim' && t - tl > 1.2) { tl = t; chuva(5); }
  cai = cai.filter(c => c.y < 290); for (const c of cai) { c.y += c.v * dt; c.f += dt * 8; if (c.nota) { const x = Math.round(c.x + Math.sin(c.f) * 14), y = Math.round(c.y); g.fillStyle = '#1a1026'; g.fillRect(x - 1, y - 1, 16, 10); g.fillStyle = '#58b868'; g.fillRect(x, y, 14, 8); g.fillStyle = '#c8f0c0'; g.fillRect(x + 5, y + 2, 4, 4); } else g.drawImage(moedas[Math.floor(c.f) % 4], Math.round(c.x), Math.round(c.y), 16, 16); }
}
requestAnimationFrame(quadro);

// ---------- botões
const endereco = new URL('./', location.href).href; $('codigo').textContent = sala; $('url').textContent = endereco.replace(/^https?:\/\//, '').replace(/\/$/, '');
{ const q = qrcode(0, 'M'); q.addData(endereco + '?s=' + sala); q.make(); $('qrimg').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
$('legimg').src = img('curralo');
let mus = 1;
$('bAbrir').onclick = () => {
  som.ligar(); aberto = true; mostra('abrir', false); document.documentElement.requestFullscreen?.().catch(() => {}); acordado();
  for (const k in VOZ) if (k !== 'valendo') VOZ[k].forEach((_, i) => setTimeout(() => som.carregar(k + i), 200 + i * 400)); VOZ.valendo.forEach((_, i) => setTimeout(() => som.carregar('valendo' + i), 3000 + i * 300));
  if (['lobby', 'fim'].includes(J.fase)) { irLobby(); setTimeout(() => J.fase === 'lobby' && som.falar('lobby0'), 900); }
  else { // voltou de uma página recarregada: refaz a pergunta em andamento
    marcas = { posso: 0, seg: 99 }; if (J.fase === 'revela' && J.acabou()) final(); else if (J.degrau < 0) valendo(); else { if (J.fase !== 'revela') { J.degrau--; } valendo(); } }
};
const acordado = () => navigator.wakeLock?.request('screen').catch(() => {}); document.addEventListener('visibilitychange', () => { if (!document.hidden && aberto) { acordado(); rede.acordar(); } });
$('bComecar').onclick = comecar; $('bDenovo').onclick = () => { irLobby(); };
$('bPausa').onclick = () => pausar(!pausado); $('bVolta').onclick = () => pausar(false);
$('bPula').onclick = () => { if (!pausado && !['lobby', 'fim'].includes(J.fase)) avancar(); };
$('bMus').onclick = () => { mus = (mus + 1) % 3; som.volumeMusica([0, .32, .16][mus]); $('bMus').textContent = ['Música: não', 'Música: alta', 'Música: baixa'][mus]; };
$('bTela').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
$('bFim').onclick = () => { if (!['lobby', 'fim'].includes(J.fase) && confirm('Encerrar a partida agora?')) { pausar(false); final(true); } };
$('bZera').onclick = () => { if (confirm('Apagar todo o ranking da festa?')) { J.ranking = {}; guardar(); desenharGente(); publicar(); } };
addEventListener('keydown', e => { if (e.target.tagName === 'BUTTON' && e.code !== 'ArrowRight') return; if (e.code === 'Space') { e.preventDefault(); if (J.fase === 'lobby' && aberto) comecar(); else pausar(!pausado); } if (e.code === 'ArrowRight') $('bPula').click(); });
setInterval(() => { if (aberto && J.fase === 'lobby') { balao(sorteia(SILVIO.lobby)); if (Math.random() < .35) som.falar('lobby' + Math.floor(Math.random() * 3)); } }, 14000);
telas(); balao(SILVIO.lobby[0]);
window.__midao = { J, rede, sala, get fim() { return fim; }, ELENCO };
