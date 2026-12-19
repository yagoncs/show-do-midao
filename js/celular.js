// Celular: o controle de cada jogador.
import { Rede, novoId } from './rede.js';
import { seParar, seErrar, dinheiro } from './regras.js';
import { PREMIOS } from './falas.js';
import { ELENCO, img } from './arte.js';

const $ = id => document.getElementById(id);
const el = (t, c, txt, ...f) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; e.append(...f); return e; };
const bt = (c, txt, fn, ...f) => { const b = el('button', c, txt, ...f); b.type = 'button'; b.onclick = fn; return b; };
const foto = (av, tr) => { const i = el('img'); i.src = img(av, tr); i.alt = ''; return i; };
const logo = () => { const l = el('h1', 'logo', null, el('small', '', 'SHOW DO')); l.append('MIDÃO'); return l; };
const ler = (k, p) => { try { return localStorage.getItem(k) ?? p; } catch { return p; } }, gravar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* modo privado */ } };

const url = new URLSearchParams(location.search);
// ?j=2 permite testar vários jogadores no mesmo aparelho
const suf = url.get('j') ? '-' + url.get('j') : '';
const pid = ler('midao-id' + suf) || novoId(); gravar('midao-id' + suf, pid);
let sala = (url.get('s') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4), rede, S = null, eu = null, fimLocal = 0, ultimoSinal = 0;
let nome = ler('midao-nome' + suf, ''), av = ler('midao-av' + suf, ''), editando = false, querEntrar = false, marcada = null, enviada = null, tela = '';

function conectar() {
  rede = new Rede(sala, ['s', 'eu/' + pid], (cam, m) => {
    if (cam === 's') { if (S && m.t < S.t) return; const mudou = !S || S.serie !== m.serie || S.fase !== m.fase; S = m; ultimoSinal = performance.now(); fimLocal = ultimoSinal + m.resta; if (mudou) { if (m.fase !== 'pergunta') { marcada = null; fecharConfirma(); } if (m.fase === 'valendo') enviada = null; } desenhar(); }
    else {
      if (m.sumiu) { const era = !!eu; eu = null; if (era || querEntrar) { querEntrar = false; desenhar(); } return; }
      if (eu && m.v < eu.v) return; const resAntes = eu?.res; eu = m; querEntrar = false; if (m.resp || m.serie !== enviada?.serie) enviada = null;
      if (m.res && m.res !== resAntes) navigator.vibrate?.(m.res === 'certo' || m.res === 'pcerto' ? [60, 50, 120] : 350); desenhar();
    }
  }, () => { if (querEntrar) mandarEntrar(); else rede?.enviar('p/' + pid, { k: 'oi', v: eu?.v || 0, novo: 1 }); });
}
const mandar = o => rede.enviar('p/' + pid, { ...o, serie: S?.serie });
const mandarEntrar = () => rede.enviar('p/' + pid, { k: 'entrar', nome, av });
setInterval(() => {
  if (!rede) return;
  if (querEntrar) mandarEntrar(); else if (enviada) mandar(enviada); else mandar({ k: 'oi', v: eu?.v || 0, novo: !S });
}, 2500);

// ---------- ações
function responder(i) { enviada = { k: 'resp', i, serie: S.serie }; marcada = null; fecharConfirma(); mandar(enviada); navigator.vibrate?.(30); desenhar(); }
function parar() { enviada = { k: 'parar', serie: S.serie }; marcada = null; fecharConfirma(); mandar(enviada); desenhar(); }
let pedindo = 0;
function ajuda(tipo) { if (performance.now() - pedindo < 1200) return; pedindo = performance.now(); fecharConfirma(); marcada = null; mandar({ k: 'ajuda', tipo }); }
function confirma(t, p, sim, fn) { $('confirma').replaceChildren(el('div', 'cx', null, el('h2', '', t), el('p', '', p), bt('bt', sim, fn), bt('bt sec', 'Pensar melhor', () => { marcada = null; fecharConfirma(); desenhar(); }))); $('confirma').classList.remove('esc'); }
function fecharConfirma() { $('confirma').classList.add('esc'); }

// ---------- telas
function desenhar() {
  const jogando = S && eu && eu.st !== 'espera' && S.fase === 'pergunta' && eu.serie === S.serie;
  const t = !sala ? 'sala' : !eu || editando ? 'entrar' : !S ? 'espera' : jogando ? 'pergunta' : S.fase;
  if (t === 'entrar' && tela === 'entrar') return atualizarEntrar();
  // só redesenha se algo mudou de verdade (senão um toque no botão poderia se perder)
  const ch = JSON.stringify([t, eu && { ...eu, v: 0, mid: 0 }, S && { ...S, t: 0, resta: 0, mid: 0, vivos: 0, total: t === 'lobby' ? S.total : 0 }, marcada, enviada, querEntrar]);
  if (ch === desenhar.ch) return relogio(); desenhar.ch = ch;
  const rola = tela === t ? document.body.scrollTop : 0; tela = t;
  $('app').replaceChildren(...({ sala: telaSala, entrar: telaEntrar, pergunta: telaPergunta, revela: telaRevela, fim: telaFim, lobby: telaLobby }[t] || telaOlha)());
  document.body.scrollTop = rola; relogio();
}
function telaSala() {
  const i = el('input'); i.maxLength = 4; i.autocapitalize = 'characters'; i.autocomplete = 'off'; i.placeholder = 'ABCD'; i.id = 'cod'; const l = el('label', '', 'Código que está no telão', i);
  const ir = () => { const c = i.value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length === 4) { sala = c; history.replaceState(null, '', '?s=' + c); conectar(); desenhar(); } else i.focus(); };
  i.onkeydown = e => e.key === 'Enter' && ir(); const a = el('a', 'aviso', 'Vou abrir na TV: quero ser o telão'); a.href = 'telao.html'; a.style.color = 'var(--ouro)';
  return [logo(), el('div', 'meio', null, l, bt('bt', 'Entrar', ir), a)];
}
let botaoEntrar;
function telaEntrar() {
  const i = el('input'); i.maxLength = 14; i.value = nome; i.placeholder = 'Seu apelido'; i.autocomplete = 'off'; i.oninput = () => { nome = i.value; atualizarEntrar(); };
  const gr = el('div', 'elenco'); for (const k in ELENCO) { const b = bt('', null, () => { av = k; if (!nome.trim()) { nome = i.value = ELENCO[k].nome.slice(0, 14); } gr.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); atualizarEntrar(); }, foto(k), el('span', '', ELENCO[k].nome)); b.setAttribute('aria-pressed', k === av); gr.append(b); }
  botaoEntrar = bt('bt', '', () => { gravar('midao-nome' + suf, nome.trim()); gravar('midao-av' + suf, av); editando = false; querEntrar = true; mandarEntrar(); atualizarEntrar(); });
  const r = [logo(), el('label', '', 'Como te chamam?', i), el('p', 'aviso', 'Quem vai te representar?'), gr, el('div', 'fixo', null, botaoEntrar)]; setTimeout(atualizarEntrar); return r;
}
function atualizarEntrar() { if (!botaoEntrar) return; const ok = nome.trim() && av; botaoEntrar.disabled = !ok || querEntrar; botaoEntrar.textContent = querEntrar ? 'Entrando...' : !av ? 'Escolha um personagem' : !nome.trim() ? 'Escreva seu apelido' : 'Entrar no jogo'; }
const cab = (sub, t) => { const c = el('div', 'cab', null, foto(eu.av), el('div', 'n', eu.nome, el('small', '', sub))); if (t) { const r = el('div', 't', ''); r.id = 'rel'; c.append(r); } return c; };
function telaLobby() { return [cab('Você está dentro!'), el('div', 'meio', null, foto(eu.av), el('p', 'grande', 'Olha o telão!'), el('p', 'aviso', `${S.total} ${S.total === 1 ? 'candidato' : 'candidatos'}. Já já começa.`), ranking(), bt('bt sec', 'Trocar nome ou personagem', () => { editando = true; desenhar(); }))]; }
function ranking() {
  if (!S.rank?.length) return ''; const c = el('div', 'cx rk', null, el('p', 'titulo', 'Ranking da festa')); c.firstChild.style.cssText = 'font-size:13px;color:var(--ouro);margin-bottom:8px';
  S.rank.forEach((r, i) => { const l = el('div', 'linha', null, el('b', '', i + 1), foto(r.a), el('span', 'n', r.n), el('b', '', dinheiro(r.v))); if (r.p === eu.pub) l.style.color = 'var(--ouro)'; c.append(l); }); return c;
}
function telaOlha() {
  if (!S) return [cab('Conectando...'), el('div', 'meio', null, el('p', 'grande', 'Só um instante'))];
  if (S.fase === 'valendo') return [cab(situacao()), el('div', 'meio', null, el('p', 'aviso', S.degrau === 15 ? 'A pergunta do milhão!' : 'Valendo'), el('p', 'grande', dinheiro(PREMIOS[S.degrau])), el('p', 'aviso', 'Aurílios'))];
  if (S.fase === 'suspense') { const r = eu.resp; return [cab(situacao()), el('div', 'meio', null, foto(eu.av), el('p', 'grande', r?.parou ? 'Você parou' : r ? 'Será?' : 'Tempo esgotado'), el('p', 'aviso', 'Olha o telão!'))]; }
  return [cab(situacao()), el('div', 'meio', null, foto(eu.av), el('p', 'grande', 'Olha o telão!'), el('p', 'aviso', eu.st === 'espera' ? 'Você entra na próxima partida.' : 'O programa vai começar.'))];
}
const situacao = () => eu.st === 'vivo' ? `${dinheiro(seParar(S.degrau))} Aurílios` : eu.st === 'plateia' ? `Plateia: ${eu.plat} ${eu.plat === 1 ? 'acerto' : 'acertos'}` : 'Na espera';

function telaPergunta() {
  const vivo = eu.st === 'vivo', q = eu.alt || S.q, resp = eu.resp || enviada, dica = eu.dica || {}, d = S.degrau, v = [cab(situacao(), 1)];
  if (eu.alt) v.push(el('p', 'aviso', 'Você pulou! Esta pergunta é só sua:'));
  v.push(el('div', 'cx pq', q.q));
  if (dica.uni) v.push(el('div', 'unis', null, ...dica.uni.map(u => el('div', '', null, foto(u.av), el('span', '', u.f)))));
  if (dica.carta != null) v.push(el('p', 'aviso', dica.carta ? `A carta tirou ${dica.carta} ${dica.carta === 1 ? 'errada' : 'erradas'}!` : 'Carta do azar: não tirou nenhuma!'));
  const ops = el('div', 'ops');
  q.a.forEach((a, i) => {
    const fora = dica.fora?.includes(i), b = bt('alt' + (fora ? ' fora' : '') + (resp?.i === i || marcada === i ? ' foi' : ''), null, () => { marcada = i; desenhar(); confirma('Está certo disso?', `${'ABCD'[i]}: ${a}`, 'Sim, é essa!', () => responder(i)); }, el('i', '', 'ABCD'[i]), el('span', '', a));
    if (dica.placas) b.append(el('em', '', dica.placas[i] + '%')); b.disabled = !!resp || fora; ops.append(b);
  });
  v.push(ops);
  if (resp) v.push(el('p', 'aviso', resp.parou || resp.k === 'parar' ? 'Você parou. Agora é da plateia!' : enviada ? 'Enviando...' : 'Resposta travada. Olha o telão!'));
  else if (vivo) {
    if (d < 15) v.push(el('div', 'ajudas', null, ...[['cartas', 'Cartas', 'Tira de 0 a 3 alternativas erradas'], ['placas', 'Placas', 'A galera mostra o que acha'], ['uni', 'Midas', 'Três do Midas dão palpite (por sua conta e risco)'], ['pulo', 'Pular', 'Troca esta pergunta por outra']].map(([k, n, x]) => { const b = bt('bt sec', null, () => confirma(n, x, 'Usar', () => ajuda(k)), el('b', '', eu.aj[k] + 'x'), n); b.disabled = !eu.aj[k]; return b; })));
    v.push(bt('bt', `Parar com ${dinheiro(seParar(d))}`, () => confirma('Vai parar?', `Você leva ${dinheiro(seParar(d))} Aurílios e vira plateia.`, 'Sim, quero parar', parar)));
    v.push(el('p', 'aviso', `Acertar: ${dinheiro(PREMIOS[d])}. Errar: ${dinheiro(seErrar(d))}.`));
  } else v.push(el('p', 'aviso', 'Você é da plateia: cada acerto conta para o troféu.'));
  return v;
}
function telaRevela() {
  const q = eu.alt || S.q, c = eu.alt ? eu.alt.certa : S.certa, R = { certo: ['Certa resposta!', `Você tem ${dinheiro(eu.saldo)} Aurílios`], errou: ['Errou!', `Você leva ${dinheiro(eu.saldo)} Aurílios e vira plateia`], parou: ['Parou!', `Você garantiu ${dinheiro(eu.saldo)} Aurílios`], tempo: ['Acabou o tempo!', `Você leva ${dinheiro(eu.saldo)} Aurílios e vira plateia`], pcerto: ['Acertou!', `Plateia: ${eu.plat} ${eu.plat === 1 ? 'acerto' : 'acertos'}`], perrado: ['Errou!', 'Ainda bem que era da plateia'], pnada: ['Dormiu?', 'A plateia também joga!'] }[eu.res] || ['Olha o telão!', ''];
  if (eu.res === 'certo' && S.degrau === 15) R[0] = 'MILIONÁRIO!';
  return [cab(situacao()), el('div', 'meio', null, foto(eu.av, ['errou', 'perrado', 'tempo'].includes(eu.res)), el('p', 'grande', R[0]), el('p', 'aviso', R[1]), el('div', 'cx rk', null, el('p', 'aviso', q?.q || ''), el('p', 'aviso', 'Resposta: ' + (c >= 0 ? q.a[c] : '...'))))];
}
function telaFim() {
  const c = S.podio?.[0]; return [cab(`${dinheiro(eu.saldo)} Aurílios nesta partida`), el('div', 'meio', null, foto(c?.a || eu.av), el('p', 'grande', 'Fim de jogo'), el('p', 'aviso', c ? `Campeão da rodada: ${c.n}, com ${dinheiro(c.v)} Aurílios` : ''), ranking())];
}

function relogio() {
  const s = Math.max(0, Math.ceil((S?.pausado ? S.resta : fimLocal - performance.now()) / 1000)), r = $('rel'); if (r) { r.textContent = s; r.classList.toggle('fim', s <= 10); }
}
setInterval(() => {
  relogio();
  // marcou mas esqueceu de confirmar: vale a marcada
  if (tela === 'pergunta' && marcada != null && !enviada && !eu.resp && !S.pausado && fimLocal - performance.now() < 700) responder(marcada);
  const semNet = rede && !rede.online, semTelao = rede && S && performance.now() - ultimoSinal > 14000, m = semNet ? 'Conectando...' : semTelao ? 'Esperando o telão...' : S?.pausado ? 'Jogo pausado' : sala && rede && !S && performance.now() > 9000 ? 'Não achei o telão com o código ' + sala : '';
  $('sinal').textContent = m; $('sinal').classList.toggle('esc', !m);
}, 200);
const acordado = () => navigator.wakeLock?.request('screen').catch(() => {});
document.addEventListener('visibilitychange', () => { if (!document.hidden) { rede?.acordar(); acordado(); rede?.enviar('p/' + pid, { k: 'oi', v: 0, novo: 1 }); } });
document.addEventListener('click', acordado, { once: true });
if (sala) conectar();
desenhar();
