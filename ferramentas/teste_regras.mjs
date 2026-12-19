// Simula milhares de partidas e confere os prêmios.
import { Jogo, seErrar, seParar } from '../js/regras.js';
import { PREMIOS } from '../js/falas.js';
const ok=(c,m)=>{if(!c){console.error('FALHOU',m);process.exit(1)}};
ok(seErrar(15)===0&&seParar(15)===500000&&seErrar(5)===2500&&seErrar(0)===0,'tabela');
let mil=0,rodadas=0,midas=0,j=new Jogo();
for(let i=0;i<30;i++)j.entrar('p'+i,'Jogador '+i,i%2?'joel':'xx');
for(let k=0;k<2000;k++){j.comecar();j.fase='x';const vistas=new Set();
 do{j.proxima();ok(!vistas.has(j.q.id),'repetiu na partida');vistas.add(j.q.id);rodadas++;midas+=j.texto(j.q).m;
  for(const p of j.lista()){if(j.degrau<15&&Math.random()<.15){const t=['cartas','placas','uni','pulo'][Math.random()*4|0];const antes=p.aj[t];const r=j.ajudar(p.pid,t);ok(!r||antes>0,'ajuda');const d=j.jog[p.pid].dica;if(d?.fora)ok(!d.fora.includes(j.certa(j.jog[p.pid].alt||j.q)),'carta tirou a certa');if(d?.placas)ok(Math.abs(d.placas.reduce((a,b)=>a+b)-100)<4,'placas');if(d?.uni)ok(d.uni.length===3&&!d.uni.some(u=>u.f.includes('undefined')),'uni')}
   const pj=j.jog[p.pid];const x=Math.random();if(x<.9)j.responder(p.pid,j.certa(pj.alt||j.q));else if(x<.93)j.parar(p.pid);else if(x<.98)j.responder(p.pid,(j.certa(pj.alt||j.q)+1)%4)}
  if(j.degrau===15){ok(!j.ajudar('p0','cartas'),'ajuda no milhão')}
  const r=j.fechar(Date.now());mil+=r.milhao.length}while(!j.acabou());
 j.encerrar();ok(j.placar().length===30,'placar');ok(j.lista().every(p=>p.saldo===0||PREMIOS.includes(p.saldo)||PREMIOS.includes(p.saldo*2)),'saldo')}
console.log('OK',{rodadas,mil,pctMidas:(midas/rodadas).toFixed(2)});
