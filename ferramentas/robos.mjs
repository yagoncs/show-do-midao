// Jogadores de mentira para testar: node ferramentas/robos.mjs CODIGO 12 [chance de acertar] [segundos]
import { createRequire } from 'module'; const mqtt=createRequire(import.meta.url)('../../.tmpv/node_modules/mqtt'); // npm i mqtt
import { ELENCO } from '../js/elenco.js'; import { PERGUNTAS } from '../js/perguntas.js';
const [,,sala,n=12,ch=.85,seg=600]=process.argv, base='showdomidao26/v1/'+sala+'/';
const certa=new Map(PERGUNTAS.map(p=>[p.q,p.a[0]])), id=()=>Math.random().toString(36).slice(2,12)+Date.now().toString(36);
const SRV=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']; const av=Object.keys(ELENCO); const cont={};
for(let k=0;k<+n;k++){const pid='robo'+String(k).padStart(6,'0'),vistos=new Set();let S,eu,feito=-1;
 const c=mqtt.connect(SRV[k%2],{clientId:'robo_'+id()});const env=o=>c.publish(base+'p/'+pid,JSON.stringify({...o,mid:id()}));
 c.on('connect',()=>c.subscribe([base+'s',base+'eu/'+pid],()=>{env({k:'entrar',nome:ELENCO[av[k%30]].nome,av:av[k%30]})}));
 c.on('message',(t,b)=>{const m=JSON.parse(b);if(vistos.has(m.mid))return;vistos.add(m.mid);if(t.endsWith('/s'))S=m;else{eu=m;if(m.res)cont[m.res]=(cont[m.res]||0)+1}
  if(S?.fase==='pergunta'&&eu&&eu.serie===S.serie&&!eu.resp&&feito!==S.serie){feito=S.serie;const s=S.serie;
   if(eu.st==='vivo'&&Math.random()<.15)setTimeout(()=>env({k:'ajuda',tipo:['cartas','placas','uni','pulo'][Math.random()*4|0],serie:s}),800);
   setTimeout(()=>{const q=eu.alt||S.q;if(!q||S.serie!==s)return;let i=q.a.indexOf(certa.get(q.q));if(Math.random()>ch)i=(i+1)%4;env({k:'resp',i,serie:s})},2500+Math.random()*5000)}});
 setInterval(()=>env(eu&&!eu.sumiu?{k:'oi',v:eu.v||0}:{k:'entrar',nome:ELENCO[av[k%30]].nome,av:av[k%30]}),4000)}
setTimeout(()=>{console.log(cont);process.exit()},seg*1000);
