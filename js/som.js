// Música e efeitos 16-bit tocados na hora (composições originais) + narração do Curralo em mp3.
let ac, mestre, musica, efeitos, voz, ruido;
export const ligado = () => !!ac;
export function ligar() {
  if (ac) { ac.resume(); return; }
  ac = new (window.AudioContext || window.webkitAudioContext)();
  mestre = ac.createDynamicsCompressor(); mestre.connect(ac.destination);
  const canal = v => { const g = ac.createGain(); g.gain.value = v; g.connect(mestre); return g; };
  musica = canal(.32); efeitos = canal(.5); voz = canal(1.5);
  ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  ac.resume();
}
let volMus = .32;
export function volumeMusica(v) { volMus = v; if (ac) musica.gain.setTargetAtTime(v, ac.currentTime, .05); }

const SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const hz = n => { const m = /^([A-G]#?)(\d)$/.exec(n); return 440 * 2 ** ((SEMI[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };
function nota(f, t, d, tipo, v, dest, desliza) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (desliza) o.frequency.exponentialRampToValueAtTime(desliza, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.setTargetAtTime(v * .6, t + .02, .05); g.gain.setTargetAtTime(0, t + d * .85, .03);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + .2);
}
function chiado(t, d, v, corte, dest, tipo = 'highpass') {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; f.type = tipo; f.frequency.value = corte;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * .5, d + .02);
}
// ---------- músicas: um caractere de tempo = semicolcheia; "." sustenta/pausa
const S = t => t.trim().split(/\s+/);
const MUS = {
  lobby: { bpm: 126,
    mel: S('G4 . E4 G4 . C5 . . B4 . G4 . E4 . . .  A4 . F4 A4 . D5 . . C5 . A4 . F4 . . .  B4 . G4 B4 . D5 . F5 E5 . D5 . B4 . G4 .  C5 . E5 . G5 . E5 . C5 . . . G4 . A4 B4'),
    bai: S('C2 . . C2 . . G2 . C2 . . C2 . . G2 .  F2 . . F2 . . C3 . F2 . . F2 . . C3 .  G2 . . G2 . . D3 . G2 . . G2 . . D3 .  C2 . . C2 . . G2 . C2 . G2 . A2 . B2 .'),
    aco: [['C4', 'E4', 'G4'], ['F4', 'A4', 'C5'], ['G4', 'B4', 'D5'], ['C4', 'E4', 'G4']], bat: 'K.hSK.hhK.hSK.hh'.replace(/K/g, 'k').replace(/S/g, 's') },
  tensao: { bpm: 108,
    mel: S('. . . . . . . . . . . . E4 . D#4 .  . . . . . . . . . . . . F4 . E4 .  . . . . . . . . . . . . G4 . F#4 .  . . . . . . . . B4 . A#4 . A4 . G#4 .'),
    bai: S('A1 . A1 . A1 . A1 . A1 . A1 . A1 . A1 .  F1 . F1 . F1 . F1 . F1 . F1 . F1 . F1 .  D2 . D2 . D2 . D2 . D2 . D2 . D2 . D2 .  E1 . E1 . E1 . E1 . E1 . E1 . G1 . G#1 .'),
    aco: [['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['D3', 'F3', 'A3'], ['E3', 'G#3', 'B3']], bat: 'k...h...k...h.h.' },
  milhao: { bpm: 84,
    mel: S('A4 . . . . . . . G#4 . . . . . . .  A4 . . . B4 . . . C5 . . . . . . .  B4 . . . . . . . A#4 . . . . . . .  A4 . . . G#4 . . . E4 . . . . . . .'),
    bai: S('A1 . . A1 . . . . A1 . . A1 . . . .  F1 . . F1 . . . . F1 . . F1 . . . .  D#2 . . D#2 . . . . D#2 . . D#2 . . . .  E1 . . E1 . . . . E1 . E1 . E1 . E1 .'),
    aco: [['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['D#3', 'G3', 'A#3'], ['E3', 'G#3', 'D4']], bat: 'k..k............' },
  // tapete vermelho do Midas Awards
  gala: { bpm: 100,
    mel: S('E5 . . D5 . . C5 . G4 . . . C5 . D5 .  E5 . . F5 . . E5 . D5 . . . . . . .  F5 . . E5 . . D5 . A4 . . . D5 . E5 .  D5 . . C5 . . B4 . C5 . . . G4 . . .'),
    bai: S('C2 . . . G2 . . . C3 . . . G2 . . .  A1 . . . E2 . . . A2 . . . E2 . . .  D2 . . . A2 . . . F2 . . . A2 . . .  G1 . . . D2 . . . G2 . . . B2 . . .'),
    aco: [['C4', 'E4', 'G4'], ['C4', 'E4', 'A4'], ['D4', 'F4', 'A4'], ['D4', 'F4', 'B4']], bat: 'k...h...s...h.h.' },
  vitoria: { bpm: 144,
    mel: S('C5 . C5 C5 E5 . G5 . E5 . G5 . C6 . . .  A5 . A5 G5 F5 . A5 . G5 . E5 . C5 . . .  D5 . D5 D5 F5 . A5 . G5 . F5 . D5 . . .  E5 . G5 . B5 . D6 . C6 . . . G5 . . .'),
    bai: S('C2 . C3 . C2 . C3 . C2 . C3 . C2 . C3 .  F2 . F3 . F2 . F3 . C2 . C3 . C2 . C3 .  D2 . D3 . D2 . D3 . G2 . G3 . G2 . G3 .  G2 . G3 . G2 . G3 . C2 . C3 . G2 . B2 .'),
    aco: [['C4', 'E4', 'G4'], ['F4', 'A4', 'C5'], ['D4', 'F4', 'A4'], ['E4', 'G4', 'C5']], bat: 'k.hhs.hhk.k.s.hs' },
};
let tocando = null, passo = 0, prox = 0, timer;
export function tocar(nome) {
  if (!ac || tocando === nome) return; tocando = nome; passo = 0; prox = ac.currentTime + .08; clearInterval(timer);
  if (!nome) return; const m = MUS[nome];
  timer = setInterval(() => {
    if (prox < ac.currentTime - .5) prox = ac.currentTime + .05;
    while (prox < ac.currentTime + .25) {
      const d = 60 / m.bpm / 4, i = passo % m.mel.length, t = prox;
      let dur = 1; while (dur < 6 && m.mel[(i + dur) % m.mel.length] === '.') dur++;
      if (m.mel[i] !== '.') { const f = hz(m.mel[i]); nota(f, t, d * dur * .9, 'square', .13, musica); nota(f * 1.005, t + d * 1.5, d * dur * .7, 'square', .04, musica); }
      if (m.bai[i] !== '.') nota(hz(m.bai[i]), t, d * 1.8, 'triangle', .42, musica);
      const ac3 = m.aco[Math.floor(i / 16)]; if (i % 2 === 0 || nome === 'vitoria') nota(hz(ac3[(i >> (nome === 'tensao' ? 1 : 0)) % 3]), t, d * .8, 'sawtooth', .045, musica);
      const b = m.bat[i % 16]; if (b === 'k') nota(130, t, .12, 'sine', .6, musica, 42); if (b === 's') { chiado(t, .13, .28, 1400, musica); nota(200, t, .07, 'triangle', .2, musica, 110); } if (b === 'h') chiado(t, .035, .12, 7000, musica);
      prox += d; passo++;
    }
  }, 60);
}
// ---------- efeitos
const seq = (ns, d, tipo = 'square', v = .25) => ns.forEach((n, i) => nota(hz(n), ac.currentTime + i * d, d * 1.3, tipo, v, efeitos));
export const fx = {
  entra() { seq(['E5', 'G5', 'C6'], .06); }, tique() { nota(1100, ac.currentTime, .04, 'square', .18, efeitos); }, tiqueForte() { nota(1500, ac.currentTime, .06, 'square', .28, efeitos); nota(750, ac.currentTime, .06, 'square', .2, efeitos); },
  resposta() { seq(['C5', 'G5'], .05, 'triangle', .35); }, ajuda() { seq(['G4', 'B4', 'D5', 'G5'], .05, 'sawtooth', .16); }, pergunta() { seq(['C4', 'E4', 'G4', 'C5', 'E5', 'G5'], .045); },
  valendo() { seq(['G4', 'G4', 'G4', 'C5', 'E5', 'G5', 'C6'], .09, 'square', .28); chiado(ac.currentTime + .54, .6, .25, 5000, efeitos); },
  certo() { seq(['C5', 'E5', 'G5', 'C6', 'G5', 'C6', 'E6'], .08, 'square', .28); chiado(ac.currentTime + .4, .9, .25, 4000, efeitos); },
  errado() { const t = ac.currentTime; nota(220, t, .35, 'sawtooth', .35, efeitos, 150); nota(155, t + .33, .8, 'sawtooth', .38, efeitos, 70); },
  tambor() { for (let i = 0; i < 46; i++) chiado(ac.currentTime + i * .055, .07, .06 + i * .006, 900, efeitos, 'bandpass'); },
  aplauso() { for (let i = 0; i < 110; i++) chiado(ac.currentTime + Math.random() * 2.6, .04, .09 + Math.random() * .1, 1200 + Math.random() * 1500, efeitos, 'bandpass'); },
  moeda() { seq(['B5', 'E6'], .07, 'square', .2); },
  clique() { if (ac) nota(660, ac.currentTime, .05, 'square', .2, efeitos); },
};
// ---------- narração
const buf = {}; let atual;
export async function carregar(k) {
  if (!ac) return null;
  return buf[k] ??= fetch(`audio/${k}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(k))).then(b => ac.decodeAudioData(b)).catch(() => { delete buf[k]; return null; });
}
export function calar() { if (atual) { try { atual.onended = null; atual.stop(); } catch { /* já parou */ } atual = null; abaixar(false); } }
const abaixar = s => ac && musica.gain.setTargetAtTime(s ? volMus * .32 : volMus, ac.currentTime, .08);
let pedido = 0;
// toca e devolve a duração em segundos (0 se não houver áudio)
export async function falar(k, aoFim = () => {}) {
  const meu = ++pedido; calar(); const b = await carregar(k); if (!b || meu !== pedido) { aoFim(); return 0; }
  const s = ac.createBufferSource(); s.buffer = b; s.connect(voz); abaixar(true); s.start(); atual = s;
  s.onended = () => { if (atual === s) { atual = null; abaixar(false); } aoFim(); }; return b.duration;
}
export const falando = () => !!atual;
export const cancelarFala = () => { pedido++; calar(); };
export const pausarTudo = p => ac && (p ? ac.suspend() : ac.resume());
