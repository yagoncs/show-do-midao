// Regras da votação, sem tela nem rede (dá para testar com node).
import { ELENCO } from '../../js/elenco.js';
import { CATEGORIAS } from './falas.js';
const FORA = ['tia', 'dj', 'rainha', 'amiga', 'penetra', 'caramelo'];
export const MEMBROS = Object.keys(ELENCO).filter(k => !FORA.includes(k)).sort((a, b) => ELENCO[a].nome.localeCompare(ELENCO[b].nome, 'pt-BR'));
export const CONVIDADOS = FORA;
export const TEMPO = 30000, TEMPO_DESEMPATE = 15000;
const limpar = s => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14);

export class Premio {
  constructor(o = {}) { Object.assign(this, { gente: {}, fase: 'lobby', n: -1, serie: 0, rodada: 0, indicados: [], votos: {}, vencedores: [] }, o); }
  get cat() { return CATEGORIAS[this.n]; }
  lista() { return Object.values(this.gente); }
  // devolve 'ok', 'ocupado' ou '' (pedido inválido). Um membro só pode estar em um celular por vez.
  entrar(pid, nome, av, agora = Date.now()) {
    const membro = MEMBROS.includes(av); if (!membro && !CONVIDADOS.includes(av)) return '';
    nome = membro ? ELENCO[av].nome : limpar(nome); if (!nome) return '';
    if (membro) for (const g of this.lista()) if (g.av === av && g.pid !== pid) { if (agora - g.visto < 20000) return 'ocupado'; delete this.gente[g.pid]; delete this.votos[g.pid]; }
    if (!this.gente[pid] && this.lista().length >= 80) return '';
    const antes = this.gente[pid]; if (antes && antes.av !== av) delete this.votos[pid];
    this.gente[pid] = { pid, nome, av, membro, visto: agora }; return 'ok';
  }
  sair(pid) { delete this.gente[pid]; delete this.votos[pid]; }
  proxima() { this.n++; this.abrir(this.cat.so || MEMBROS, 0); }
  abrir(ind, rodada) { this.indicados = [...ind]; this.rodada = rodada; this.votos = {}; this.serie++; }
  votar(pid, em) {
    const g = this.gente[pid]; if (!g || this.votos[pid] || !this.indicados.includes(em) || (g.membro && g.av === em)) return false;
    this.votos[pid] = em; return true;
  }
  contagem() {
    const c = {}; for (const v of Object.values(this.votos)) c[v] = (c[v] || 0) + 1; const tot = Object.keys(this.votos).length;
    return Object.entries(c).map(([m, v]) => ({ m, v, pc: Math.round(v / tot * 100) })).sort((a, b) => b.v - a.v || MEMBROS.indexOf(a.m) - MEMBROS.indexOf(b.m));
  }
  // 'nada' | 'empate' | 'ok' | 'dividido'
  apurar() {
    const c = this.contagem(); if (!c.length) return 'nada'; const topo = c.filter(x => x.v === c[0].v).map(x => x.m);
    if (topo.length > 1 && this.rodada === 0) { this.empatados = topo; return 'empate'; }
    this.vencedores[this.n] = { m: topo, top: c.slice(0, 3), des: this.rodada > 0 }; return topo.length > 1 ? 'dividido' : 'ok';
  }
  jaGanhou(m) { return this.vencedores.some((v, i) => i !== this.n && v?.m.includes(m)); }
  ultima() { return this.n >= CATEGORIAS.length - 1; }
  recomecar() { Object.assign(this, { n: -1, rodada: 0, indicados: [], votos: {}, vencedores: [], fase: 'lobby' }); this.serie++; }
}
