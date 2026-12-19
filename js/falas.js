// VOZ: falas narradas pelo Curralo (viram áudio em audio/<chave><n>.mp3)
export const VOZ = {
 lobby:[
  'Aponta a câmera do celular pro código na tela e entra no jogo. É de graça. Infelizmente. Eu queria pagar.',
  'Tá entrando gente! Bora, cambada, pega o celular!',
  'Quem não entrar agora vai direto pra plateia, hein!'],
 intro:[
  'Boa noite, rapaziada! Tá começando o Show do Midão! Valendo um milhão de Aurílios!',
  'Eu sou o Curralo, a voz do Show do Midão. E antes que perguntem: o prêmio é por minha conta!',
  'Tá no ar o Show do Midão! O único programa em que o careca paga tudo!'],
 regras:['Funciona assim: acertou, sobe. Parou, leva o que tem. Errou, leva só a metade. E na pergunta do milhão, errou, perde tudo!'],
 tempo:['Olha o tempo, cambada!','Corre que tá acabando!','Dez segundos! Responde, porra!'],
 // nos 10 segundos finais, em sequência, cada vez mais impaciente
 posso:['Posso perguntar?','E aí? Posso perguntar?','Posso perguntar?! Posso perguntar?!','Posso perguntar, porra?!'],
 revela:['E a resposta certa é...','Vamos ver quem estudou...','Segura o coração...'],
 todos:['Todo mundo acertou! Que orgulho dessa cambada!','Ninguém errou! Ah, assim vai sair caro. Que delícia!','Acertou geral! Pode deixar que eu pago!'],
 nenhum:['Ninguém acertou! Puta que pariu, gente!','Todo mundo errou! Nem o Joel parcelando salva!','Que vergonha. Essa eu nem pago.'],
 misto:['Teve gente que acertou, e teve gente que vai pra plateia!','Quem errou, relaxa. A cerveja eu pago.','Caiu gente! Não chora, é só um cisco.','Uns sobem, outros viram plateia. É a vida.','O Xororó falou! Ele falou que você ia errar!'],
 proxima:['Próxima pergunta!','Bora pra próxima!','Vamos subir esse prêmio!'],
 milhao:['Chegou a hora. A pergunta do milhão. Quem errar agora perde tudo. Tudo!'],
 ganhou:['Um milhão de Aurílios! Temos um milionário! Caralho, que delícia de gastar!','É do Midas! Ganhou o milhão! Pode mandar a conta pra mim!'],
 fim:['Acabou! Vamos ver quem ficou bem na fita!','Fim de jogo! Olha o ranking aí!'],
 acabou:['Não sobrou ninguém no jogo! A plateia tá lotada!'],
 pausa:['Pausa pra cerveja! Essa eu pago.'],
};
export const PREMIOS=[1000,2000,3000,4000,5000,10000,20000,30000,40000,50000,100000,200000,300000,400000,500000,1000000];
const EXT=['mil','dois mil','três mil','quatro mil','cinco mil','dez mil','vinte mil','trinta mil','quarenta mil','cinquenta mil','cem mil','duzentos mil','trezentos mil','quatrocentos mil','quinhentos mil','um milhão de'];
VOZ.valendo=EXT.map(x=>`Valendo ${x} Aurílios!`);
// SILVIO: balões de texto
export const SILVIO={
 lobby:['Ma oeee! Vem pra cá, vem pra cá!','Quem quer Aurílio?! Pega o celular e entra!','É do grupo ou é penetra? Pode vir também!','Olha ali, chegou mais um! Aplausos, auditório!'],
 intro:['Ma oeee! Está no ar o Show do Midão! É com você, Curralo!','Boa noite, auditório! Hoje alguém sai daqui milionário! Em Aurílios, hein!'],
 regras:['Quem errou vira plateia, mas continua respondendo: vale o troféu de Melhor da Plateia!'],
 pergunta:['Posso perguntar? Olha lá, hein!','Essa é facinha... para quem sabe!','Pensa bem! Está certo disso?','Vai responder, vai parar ou vai pedir ajuda?','Ai, ai, ai! Essa até eu fiquei na dúvida!','Olha o celular, minha gente! Não vale perguntar para a inteligência artificial!'],
 tempo:['Olha o relógio! Ai, ai, ai, ui, ui!','Ma vai deixar o tempo acabar?!'],
 revela:['Será que está certo? Seráááá?','Auditório, silêncio, por favor...'],
 todos:['Ma oeee! Certa resposta para todo mundo!','Estão muito espertinhos! Vou dificultar!'],
 nenhum:['Ma como é que pode?! Ninguém?!','Que pena! Que pena! Vocês estudaram onde?'],
 misto:['Certa resposta! Para alguns, né... hi hi!','Quem errou, um aplauso! Vai lá para a plateia!','Você que errou: volta para a escola! Hi hi hi!'],
 milhao:['É a pergunta do MILHÃO! Ninguém respira!'],
 ganhou:['MILIONÁRIO! Ma oeee! Quem quer Aurílio?!'],
 fim:['Palmas para eles! Semana que vem tem mais... ou daqui a dois minutos!'],
 acabou:['Acabaram os candidatos! Sobrou só plateia!'],
 pausa:['Não sai daí! Voltamos já, já!'],
};
// Universitários: [personagem, chance de acertar geral, chance Midas, frases com {r}]
export const UNIS=[
 ['yago',.8,.95,['Como médico e narrador dessa história: {r}.']],
 ['curralo',.7,.95,['É {r}. Se errar, eu pago!','Vai de {r}. Deixa que essa é por minha conta.']],
 ['xororo',.7,.9,['{r}. Depois não diz que eu não falei!']],
 ['aquiles',.7,.8,['Fiz a planilha: {r}.']],
 ['aurelio',.5,.8,['Ó, {r}. Mas isso é outra história...']],
 ['demerson',.55,.8,['{r}. Saiu para entrega!']],
 ['nerfinho',.75,.8,['Automatizei a resposta: {r}.']],
 ['guizao',.55,.85,['{r}, com a camisa 10!']],
 ['boneca',.5,.8,['{r}. É rock, bebê!']],
 ['cinza',.5,.85,['{r}. Já vendi essa resposta duas vezes.']],
 ['apyr',.6,.85,['Segundo a análise de vendas de vários produtos: {r}.']],
 ['chitao',.65,.85,['As pesquisas apontam {r}, com margem de erro.']],
 ['johnny',.65,.85,['Impulsiona {r} que converte.']],
 ['buzz',.65,.8,['{r}. Se não for, desliga e liga de novo.']],
 ['nenio',.5,.8,['{r}. Chego em cinco minutos!']],
 ['frodo',.6,.85,['{r}. E meu nome é LUCCA!']],
 ['natan',.5,.8,['{r}. Tô na porta, pode descer.']],
 ['pedroga',.55,.85,['Tirei do nariz... digo, da cabeça: {r}.']],
 ['pichas',.65,.8,['Está na planta: {r}. Pode concretar.']],
 ['rato',.4,.85,['Fala logo que tenho hunt: {r}!']],
 ['rocha',.5,.8,['{r}. Essa serve no pé!']],
 ['sequela',.55,.9,['Vou ler em voz alta: {r}, porra!']],
 ['rosinha',.55,.8,['Oxe, é {r}, véi.']],
 ['joel',.45,.85,['{r}. Confia, tô bem na fita.','{r}, em 24 vezes sem juros.']],
];
