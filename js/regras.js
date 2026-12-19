// Regras do jogo, sem nada de tela: dá para testar sozinho.
import { PERGUNTAS } from './perguntas.js';
import { PREMIOS, UNIS } from './falas.js';
import { ELENCO } from './elenco.js';
import { apelidoCurto } from './rede.js';

export const TEMPO = 25000, TETO = 50000;
export const sorteia = v => v[Math.floor(Math.random() * v.length)];
export const embaralha = v => { v = [...v]; for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; };
export const nivelDo = d => d < 5 ? 1 : d < 10 ? 2 : d < 15 ? 3 : 4;
export const seParar = d => d ? PREMIOS[d - 1] : 0;
export const seErrar = d => d === 15 ? 0 : seParar(d) / 2;
export const dinheiro = n => Math.round(n).toLocaleString('pt-BR');

export class Jogo {
  constructor(salvo) { Object.assign(this, { jog: {}, usadas: [], ranking: {}, fase: 'lobby', degrau: 0, serie: 0, partida: 0, q: null }, salvo || {}); }
  lista() { return Object.entries(this.jog).map(([pid, j]) => ({ pid, ...j })); }
  vivos() { return this.lista().filter(j => j.st === 'vivo'); }

  entrar(pid, nome, av) {
    nome = String(nome || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14) || 'Sem nome';
    if (!ELENCO[av]) av = 'penetra';
    const j = this.jog[pid];
    if (j) { j.nome = nome; j.av = av; if (this.ranking[pid]) Object.assign(this.ranking[pid], { nome, av }); return j; }
    if (Object.keys(this.jog).length >= 60) return null;
    return this.jog[pid] = { pub: apelidoCurto(pid), nome, av, visto: Date.now(), ...this.zero(this.fase === 'lobby' || this.fase === 'fim' ? 'espera' : 'plateia') };
  }
  zero(st) { return { st, saldo: 0, resp: null, alt: null, dica: null, aj: { cartas: 1, placas: 1, uni: 1, pulo: 3 }, plat: 0, tempo: 0, res: null, caiu: 0, viuAlt: [] }; }

  comecar() {
    this.partida++; this.degrau = -1; this.daVez = []; for (const j of Object.values(this.jog)) Object.assign(j, this.zero('vivo'));
    // 6 a 7 perguntas do Midas por partida (40%), espalhadas
    const meio = embaralha([...Array(7).fill(true), ...Array(9).fill(false)]); this.midas = meio;
  }
  tirar(nivel, midas, fora = []) {
    const livres = f => PERGUNTAS.filter(p => p.n === nivel && f(p) && !fora.includes(p.id));
    let c = livres(p => p.m === midas && !this.usadas.includes(p.id));
    if (!c.length) c = livres(p => !this.usadas.includes(p.id));
    if (!c.length) { this.usadas = this.usadas.filter(i => PERGUNTAS[i].n !== nivel || this.daVez.includes(i)); c = livres(p => !this.daVez.includes(p.id)); }
    const p = sorteia(c); return { id: p.id, ord: embaralha([0, 1, 2, 3]) };
  }
  proxima() {
    this.degrau++; this.serie++; this.q = this.tirar(nivelDo(this.degrau), this.midas[this.degrau]); this.usadas.push(this.q.id); this.daVez.push(this.q.id);
    for (const j of Object.values(this.jog)) Object.assign(j, { resp: null, alt: null, dica: null, res: null });
  }
  texto(q) { const p = PERGUNTAS[q.id]; return { q: p.q, a: q.ord.map(i => p.a[i]), m: p.m }; }
  certa(q) { return q.ord.indexOf(0); }

  responder(pid, i) { const j = this.jog[pid]; if (!j || j.resp || j.st === 'espera' || !(i >= 0 && i < 4) || j.dica?.fora?.includes(i)) return false; j.resp = { i, t: Date.now() }; return true; }
  parar(pid) { const j = this.jog[pid]; if (!j || j.resp || j.st !== 'vivo') return false; j.resp = { parou: 1, t: Date.now() }; return true; }
  ajudar(pid, tipo) {
    const j = this.jog[pid]; if (!j || j.st !== 'vivo' || j.resp || this.degrau >= 15 || !(j.aj[tipo] > 0)) return false;
    const q = j.alt || this.q, certo = this.certa(q), p = PERGUNTAS[q.id], n = p.n; j.aj[tipo]--;
    if (tipo === 'pulo') { j.viuAlt.push(q.id); j.alt = this.tirar(n, Math.random() < .4, [...j.viuAlt, this.q.id]); j.dica = null; return true; }
    j.dica ??= {}; const fora = j.dica.fora || [], valem = [0, 1, 2, 3].filter(i => !fora.includes(i));
    if (tipo === 'cartas') { const k = Math.floor(Math.random() * 4); j.dica.carta = k; j.dica.fora = embaralha([0, 1, 2, 3].filter(i => i !== certo)).slice(0, k); }
    if (tipo === 'placas') {
      const v = [0, 0, 0, 0], ch = [0, .75, .6, .47, .35][n];
      for (let i = 0; i < 20; i++) v[Math.random() < ch ? certo : sorteia(valem)]++;
      if (!j.alt) for (const o of this.lista()) if (o.pid !== pid && !o.alt && o.resp && o.resp.i >= 0 && !fora.includes(o.resp.i)) v[o.resp.i] += 2;
      const s = v.reduce((a, b) => a + b); j.dica.placas = v.map(x => Math.round(x / s * 100));
    }
    if (tipo === 'uni') {
      const letra = 'ABCD', tx = this.texto(q).a;
      j.dica.uni = embaralha(UNIS.filter(u => u[0] !== j.av)).slice(0, 3).map(([av, g, m, fr]) => {
        const ch = Math.max(.25, (p.m ? m : g) - (n - 1) * .08), i = Math.random() < ch ? certo : sorteia(valem.filter(x => x !== certo).concat(valem.length > 1 ? [] : [certo]));
        return { av, i, f: sorteia(fr).replace('{r}', `${letra[i]}, ${tx[i]}`) };
      });
    }
    return true;
  }
  // fecha a pergunta e distribui os resultados
  fechar(inicio) {
    const r = { certos: 0, erros: 0, pararam: 0, milhao: [] }, d = this.degrau;
    for (const [pid, j] of Object.entries(this.jog)) {
      if (j.st === 'espera') continue;
      const ok = j.resp?.i >= 0 && j.resp.i === this.certa(j.alt || this.q);
      if (j.st === 'plateia') { j.res = j.resp ? (ok ? 'pcerto' : 'perrado') : 'pnada'; if (ok) j.plat++; continue; }
      j.tempo += (j.resp?.t || Date.now()) - inicio;
      if (!j.resp || j.resp.parou) { j.res = j.resp ? 'parou' : 'tempo'; j.saldo = seParar(d); j.st = 'plateia'; j.caiu = d + 1; r.pararam++; }
      else if (ok) { j.res = 'certo'; j.saldo = PREMIOS[d]; r.certos++; if (d === 15) { r.milhao.push(pid); j.st = 'plateia'; j.caiu = 17; } }
      else { j.res = 'errou'; j.saldo = seErrar(d); j.st = 'plateia'; j.caiu = d + 1; r.erros++; }
    }
    return r;
  }
  acabou() { return !this.vivos().length || this.degrau >= 15; }
  placar() { return this.lista().filter(j => j.st !== 'espera' && j.caiu).sort((a, b) => b.saldo - a.saldo || b.caiu - a.caiu || a.tempo - b.tempo); }
  melhorPlateia() { const p = this.lista().filter(j => j.plat > 0).sort((a, b) => b.plat - a.plat || a.saldo - b.saldo); return p[0] || null; }
  encerrar() {
    for (const j of Object.values(this.jog)) if (j.st === 'vivo') { j.saldo = seParar(Math.max(0, this.degrau)); if (j.res === 'certo') j.saldo = PREMIOS[this.degrau]; j.st = 'plateia'; j.caiu = this.degrau + 1 || 1; }
    for (const j of this.placar()) { const r = this.ranking[j.pid] ??= { total: 0, melhor: 0, jogos: 0 }; Object.assign(r, { nome: j.nome, av: j.av }); r.total += j.saldo; r.melhor = Math.max(r.melhor, j.saldo); r.jogos++; }
  }
  geral(n = 10) { return Object.entries(this.ranking).map(([pid, r]) => ({ pub: apelidoCurto(pid), ...r })).sort((a, b) => b.total - a.total || b.melhor - a.melhor).slice(0, n); }
}
