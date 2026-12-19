// Conversa entre telão e celulares. Usa dois servidores públicos gratuitos ao mesmo tempo:
// se um cair, o outro continua e ninguém percebe.
/* global mqtt */
const SERVIDORES = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const RAIZ = 'showdomidao26/v1/';
export const apelidoCurto = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
export const novoId = () => [...crypto.getRandomValues(new Uint8Array(9))].map(b => b.toString(36).padStart(2, '0')).join('');

export class Rede {
  // assinar: lista de caminhos dentro da sala; receber(caminho, objeto); conectou()
  constructor(sala, assinar, receber, conectou = () => {}) {
    this.base = RAIZ + sala + '/';
    this.vistos = new Set();
    this.cli = SERVIDORES.map(u => {
      const c = mqtt.connect(u, { clientId: 'midao_' + novoId(), clean: true, keepalive: 20, reconnectPeriod: 1500, connectTimeout: 8000, queueQoSZero: false });
      c.on('connect', () => c.subscribe(assinar.map(a => this.base + a), { qos: 0 }, () => conectou()));
      c.on('error', () => {});
      c.on('message', (t, b) => {
        let o; try { o = JSON.parse(new TextDecoder().decode(b)); } catch { return; }
        if (!o || typeof o !== 'object' || !o.mid || this.vistos.has(o.mid)) return;
        this.vistos.add(o.mid);
        if (this.vistos.size > 4000) this.vistos = new Set([...this.vistos].slice(-1500));
        receber(t.slice(this.base.length), o);
      });
      return c;
    });
  }
  get online() { return this.cli.filter(c => c.connected).length; }
  enviar(caminho, o) { const m = JSON.stringify({ ...o, mid: novoId() }); for (const c of this.cli) if (c.connected) c.publish(this.base + caminho, m, { qos: 0 }); }
  acordar() { for (const c of this.cli) if (!c.connected) try { c.reconnect(); } catch { /* já está tentando */ } }
  fechar() { for (const c of this.cli) c.end(true); }
}
