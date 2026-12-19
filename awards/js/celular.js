// Celular do Midas Awards: entrar e votar.
import { Rede, novoId } from '../../js/rede.js';
import { ELENCO, img, trofeu } from '../../js/arte.js';
import { MEMBROS, CONVIDADOS } from './premio.js';
import { CATEGORIAS } from './falas.js';

const $ = id => document.getElementById(id);
const el = (t, c, txt, ...f) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; e.append(...f); return e; };
const bt = (c, txt, fn, ...f) => { const b = el('button', c, txt, ...f); b.type = 'button'; b.onclick = fn; return b; };
const foto = av => { const i = el('img'); i.src = img(av); i.alt = ''; return i; };
const TROFEU = trofeu().toDataURL(), taca = () => { const i = el('img', 'taca'); i.src = TROFEU; i.alt = ''; return i; };
const logo = () => { const l = el('h1', 'logo', null, el('small', '', 'MIDAS')); l.append('AWARDS'); return l; };
const ler = (k, p) => { try { return localStorage.getItem(k) ?? p; } catch { return p; } }, gravar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* modo privado */ } };
const nomes = m => m.map(x => ELENCO[x].nome).join(' e ');

const url = new URLSearchParams(location.search), suf = url.get('j') ? '-' + url.get('j') : ''; // ?j=2 simula outra pessoa no mesmo aparelho
const pid = ler('midao-id' + suf) || novoId(); gravar('midao-id' + suf, pid);
let sala = (url.get('s') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4), rede, S = null, eu = null, fimLocal = 0, ultimoSinal = 0;
let tipo = ler('aw-tipo' + suf, ''), nome = ler('aw-nome' + suf, ''), av = ler('aw-av' + suf, ''), editando = false, querEntrar = false, recusado = '', marcado = null, enviado = null, tela = '';

function conectar() {
  rede = new Rede('AW-' + sala, ['s', 'eu/' + pid], (cam, m) => {
    if (cam === 's') {
      if (S && m.t < S.t) return; const mudou = !S || S.serie !== m.serie || S.fase !== m.fase; S = m; ultimoSinal = performance.now(); fimLocal = ultimoSinal + m.resta;
      if (mudou) { if (m.fase !== 'votacao') marcado = enviado = null; if (m.fase === 'votacao') navigator.vibrate?.(60); if (m.venc?.includes(eu?.av)) navigator.vibrate?.([80, 60, 80, 60, 300]); } desenhar();
    } else {
      if (m.sumiu) { const era = !!eu; eu = null; if (m.ocupado) { querEntrar = false; recusado = m.ocupado; } else if (era) querEntrar = false; desenhar(); return; }
      if (eu && m.v < eu.v) return; eu = m; querEntrar = false; recusado = ''; if (m.voto || m.serie !== enviado?.serie) enviado = null; desenhar();
    }
  }, () => { if (querEntrar) mandarEntrar(); else rede?.enviar('p/' + pid, { k: 'oi', v: eu?.v || 0, novo: 1 }); });
}
const mandar = o => rede.enviar('p/' + pid, o), mandarEntrar = () => mandar({ k: 'entrar', nome, av });
setInterval(() => { if (!rede) return; if (querEntrar) mandarEntrar(); else if (enviado) mandar(enviado); else mandar({ k: 'oi', v: eu?.v || 0, novo: !S }); }, 2500);
function votar() { if (!marcado || enviado || eu.voto) return; enviado = { k: 'voto', em: marcado, serie: S.serie }; mandar(enviado); navigator.vibrate?.(30); desenhar(); }

// ---------- telas
function desenhar() {
  const t = !sala ? 'sala' : !eu || editando ? 'entrar' : !S ? 'espera' : S.fase === 'votacao' && eu.serie === S.serie ? 'votacao' : S.fase;
  const ch = JSON.stringify([t, eu && { ...eu, v: 0, mid: 0 }, S && { ...S, t: 0, resta: 0, mid: 0, total: t === 'lobby' ? S.total : 0, ocup: t === 'entrar' ? S.ocup : 0 }, t === 'entrar' ? [tipo, av, recusado] : marcado, enviado, querEntrar]);
  if (ch === desenhar.ch) return relogio(); desenhar.ch = ch;
  // não apaga o que a pessoa está digitando
  if (t === 'entrar' && tela === 'entrar' && document.activeElement?.tagName === 'INPUT') { desenhar.ch = ''; return atualizarEntrar(); }
  const rola = tela === t ? document.body.scrollTop : 0; tela = t;
  $('app').replaceChildren(...({ sala: telaSala, entrar: telaEntrar, votacao: telaVoto, vencedor: telaVencedor, fim: telaFim, lobby: telaLobby }[t] || telaOlha)()); document.body.scrollTop = rola; relogio();
}
function telaSala() {
  const i = el('input'); i.maxLength = 4; i.autocapitalize = 'characters'; i.autocomplete = 'off'; i.placeholder = 'ABCD'; const l = el('label', '', 'Código que está no telão', i);
  const ir = () => { const c = i.value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length === 4) { sala = c; history.replaceState(null, '', '?s=' + c); conectar(); desenhar(); } else i.focus(); };
  i.onkeydown = e => e.key === 'Enter' && ir(); const a = el('a', 'aviso', 'Vou abrir na TV: quero ser o telão'); a.href = 'telao.html'; a.style.color = 'var(--ouro)';
  return [logo(), el('div', 'meio', null, taca(), l, bt('bt', 'Entrar', ir), a)];
}
let botaoEntrar;
function telaEntrar() {
  if (!tipo) return [logo(), el('div', 'meio', null, taca(), el('p', 'grande', 'Quem é você?'), bt('bt', 'Sou do Midas', () => { tipo = 'm'; if (!MEMBROS.includes(av)) av = ''; desenhar(); }), bt('bt sec', 'Sou convidado', () => { tipo = 'c'; if (!CONVIDADOS.includes(av)) av = ''; desenhar(); }))];
  const membro = tipo === 'm', r = [logo()];
  if (!membro) { const i = el('input'); i.maxLength = 14; i.value = nome; i.placeholder = 'Seu nome'; i.autocomplete = 'off'; i.oninput = () => { nome = i.value; atualizarEntrar(); }; i.onblur = () => setTimeout(desenhar, 50); r.push(el('label', '', 'Como te chamam?', i)); }
  r.push(el('p', 'aviso', recusado ? `${ELENCO[recusado].nome} já entrou em outro celular. É você mesmo? Feche lá e tente de novo em 20 segundos.` : membro ? 'Toque em você:' : 'Escolha um personagem:'));
  const gr = el('div', 'elenco'); for (const k of membro ? MEMBROS : CONVIDADOS) {
    const b = bt('', null, () => { av = k; recusado = ''; gr.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); atualizarEntrar(); }, foto(k), el('span', '', ELENCO[k].nome)); b.setAttribute('aria-pressed', k === av);
    if (membro && S?.ocup?.includes(k) && k !== eu?.av) { b.classList.add('ocup'); b.lastChild.textContent = 'Já entrou'; } gr.append(b);
  }
  botaoEntrar = bt('bt', '', () => { gravar('aw-tipo' + suf, tipo); gravar('aw-nome' + suf, nome.trim()); gravar('aw-av' + suf, av); editando = false; recusado = ''; querEntrar = true; mandarEntrar(); atualizarEntrar(); });
  r.push(gr, bt('volta', membro ? 'Não sou do Midas' : 'Na verdade, sou do Midas', () => { tipo = membro ? 'c' : 'm'; av = ''; recusado = ''; desenhar(); }), el('div', 'fixo', null, botaoEntrar)); atualizarEntrar(); return r;
}
function atualizarEntrar() { if (!botaoEntrar) return; const m = tipo === 'm', ok = av && (m || nome.trim()); botaoEntrar.disabled = !ok || querEntrar; botaoEntrar.textContent = querEntrar ? 'Entrando...' : !m && !nome.trim() ? 'Escreva seu nome' : !av ? (m ? 'Toque em você' : 'Escolha um personagem') : m ? `Entrar como ${ELENCO[av].nome}` : 'Entrar na premiação'; }
const cab = (sub, t) => { const c = el('div', 'cab', null, foto(eu.av), el('div', 'n', eu.nome, el('small', '', sub))); if (t) { const r = el('div', 't', ''); r.id = 'rel'; c.append(r); } return c; };
const titulo = () => CATEGORIAS[S.n]?.t || '';
function telaLobby() { return [cab(eu.membro ? 'Indicado e votante' : 'Convidado de honra'), el('div', 'meio', null, taca(), el('p', 'grande', 'Você está no tapete vermelho!'), el('p', 'aviso', `${S.total} ${S.total === 1 ? 'pessoa' : 'pessoas'} na premiação. Já já começa.`), bt('bt sec', 'Trocar quem eu sou', () => { editando = true; tipo = ''; desenhar(); }))]; }
function telaOlha() {
  if (!S) return [cab('Conectando...'), el('div', 'meio', null, el('p', 'grande', 'Só um instante'))];
  const T = { categoria: [titulo(), 'Prepara o voto!'], empate: ['Empatou!', 'Vem aí o desempate.'], fecha: ['Votação encerrada', 'Olha o envelope no telão!'], suspense: ['E o Midas vai para...', 'Olha o telão!'], nada: ['Ninguém votou!', 'Vai ter de novo.'] }[S.fase] || ['Olha o telão!', 'A premiação vai começar.'];
  return [cab(S.n >= 0 ? titulo() : 'Midas Awards'), el('div', 'meio', null, taca(), el('p', 'grande', T[0]), el('p', 'aviso', T[1]))];
}
function telaVoto() {
  const c = CATEGORIAS[S.n], em = eu.voto || enviado?.em || marcado, foi = eu.voto || enviado, r = [cab(S.rodada ? 'Desempate!' : `Categoria ${S.n + 1} de ${CATEGORIAS.length}`, 1), el('div', 'cx pq', null, el('b', '', c.t), el('span', '', c.p))];
  if (foi) return [...r, el('div', 'meio', null, foto(em), el('p', 'grande', eu.voto ? 'Voto na urna!' : 'Enviando...'), el('p', 'aviso', `Você votou em ${ELENCO[em].nome}. Ninguém vai saber.`))];
  const gr = el('div', 'elenco' + (S.ind.length <= 4 ? ' dois' : '')); for (const k of S.ind) { const b = bt('', null, () => { marcado = k; desenhar(); }, foto(k), el('span', '', ELENCO[k].nome)); b.setAttribute('aria-pressed', k === marcado); if (eu.membro && k === eu.av) { b.disabled = true; b.lastChild.textContent = 'Você não!'; } gr.append(b); }
  const v = bt('bt', marcado ? `Votar em ${ELENCO[marcado].nome}` : 'Escolha um nome', votar); v.disabled = !marcado; return [...r, gr, el('div', 'fixo', null, v)];
}
function telaVencedor() {
  const ganhei = eu.membro && S.venc.includes(eu.av); return [cab(titulo()), el('div', 'meio', null, taca(), el('div', 'duplas', null, ...S.venc.slice(0, 3).map(foto)), el('p', 'grande', ganhei ? 'VOCÊ GANHOU!' : nomes(S.venc)), el('p', 'aviso', ganhei ? 'Sobe lá e faz o discurso!' : 'levou o Midas de ' + titulo()))];
}
function telaFim() { const meus = S.todos.filter(m => eu.membro && m.includes(eu.av)).length; return [cab(meus ? `Você levou ${meus} ${meus === 1 ? 'Midas' : 'Midas!'}` : 'Fim da premiação'), el('p', 'grande', 'Os vencedores'), el('div', 'cx rk', null, ...CATEGORIAS.map((c, i) => el('div', 'venc', null, S.todos[i]?.length ? foto(S.todos[i][0]) : '', el('div', '', null, el('small', '', c.t), el('b', '', S.todos[i]?.length ? nomes(S.todos[i]) : 'Sem vencedor')))))]; }

function relogio() { const s = Math.max(0, Math.ceil((S?.pausado ? S.resta : fimLocal - performance.now()) / 1000)), r = $('rel'); if (r) { r.textContent = s; r.classList.toggle('fim', s <= 10); } }
setInterval(() => {
  relogio(); if (tela === 'votacao' && marcado && !enviado && !eu.voto && !S.pausado && fimLocal - performance.now() < 700) votar(); // marcou mas esqueceu de confirmar
  const semNet = rede && !rede.online, semTelao = rede && S && performance.now() - ultimoSinal > 14000, m = semNet ? 'Conectando...' : semTelao ? 'Esperando o telão...' : S?.pausado ? 'Pausa' : sala && rede && !S && performance.now() > 9000 ? 'Não achei o telão com o código ' + sala : '';
  $('sinal').textContent = m; $('sinal').classList.toggle('esc', !m);
}, 200);
const acordado = () => navigator.wakeLock?.request('screen').catch(() => {});
document.addEventListener('visibilitychange', () => { if (!document.hidden) { rede?.acordar(); acordado(); rede?.enviar('p/' + pid, { k: 'oi', v: 0, novo: 1 }); } });
document.addEventListener('click', acordado, { once: true });
if (sala) conectar();
desenhar();
