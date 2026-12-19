// Categorias e falas do Midas Awards.
// ATENÇÃO: cada categoria tem dois áudios (cat<n> e abre<n>) pela posição na lista. Mudou a lista? Apague esses áudios e gere de novo.
// t: título; p: pergunta no celular; fala: anúncio; so: limita os indicados
export const CATEGORIAS = [
  { t: 'Melhor Música Midal', p: 'De quem é a melhor música?', fala: 'Melhor Música Midal! Vota em quem fez a trilha sonora do ano.' },
  { t: 'Melhor Meme', p: 'Quem rendeu o melhor meme?', fala: 'Melhor Meme! Quem foi que mais fez a gente rir, querendo ou não?' },
  { t: 'Membro Revelação 2026', p: 'Quem foi a revelação do ano?', fala: 'Membro Revelação de dois mil e vinte e seis! Quem surpreendeu todo mundo?' },
  { t: 'Melhor Baiano', p: 'Duelo! Só um leva.', fala: 'Melhor Baiano! Aqui é duelo: Demerson contra Rosinha. Só um leva!', so: ['demerson', 'rosinha'] },
  { t: 'Melhor Ban', p: 'Quem protagonizou o melhor ban?', fala: 'Melhor Ban! Aquele que entrou pra história. E saiu do grupo.' },
  { t: 'Melhor Casa Midal', p: 'De quem é a melhor casa?', fala: 'Melhor Casa Midal! Onde é que a cambada gosta de fazer bagunça?' },
  { t: 'Melhor Porrada Midal', p: 'Quem protagonizou a melhor porrada?', fala: 'Melhor Porrada Midal! Doeu nele, mas foi bonito de ver.' },
  { t: 'Melhor Apelido', p: 'Quem tem o melhor apelido?', fala: 'Melhor Apelido! Aquele que pegou e nunca mais largou.' },
  { t: 'Membro Mais Magro', p: 'Quem some quando vira de lado?', fala: 'Membro Mais Magro! Se virar de lado, some.' },
  { t: 'Vacilo do Ano', p: 'Quem deu o maior vacilo?', fala: 'Vacilo do Ano! Essa categoria tá disputada pra caralho.' },
  { t: 'Melhor Membro Midal 2026', p: 'O maior prêmio da noite!', fala: 'Chegou a hora. O maior prêmio da noite. Melhor Membro Midal de dois mil e vinte e seis! Pensa bem nesse voto.', final: 1 },
];
const ARTIGO = { 'Membro Revelação 2026': 'Membro Revelação', 'Melhor Membro Midal 2026': 'Melhor Membro Midal de dois mil e vinte e seis' };

// [primeira vez que ganha, quando ganha de novo]
export const GANHOU = {
  yago: ['Yago! O narrador virou o personagem principal!', 'Yago, de novo! Assim ele vai narrar a própria vitória!'],
  curralo: ['Curralo! Opa, sou eu! Que votação honesta, adorei!', 'Curralo, de novo! Juro que não comprei voto. Mas eu pagaria!'],
  xororo: ['Xororó! E ele vai dizer: eu falei!', 'Xororó, de novo! Ele falou que ia ganhar outro!'],
  aquiles: ['Aquiles! Já botou o troféu na planilha!', 'Aquiles, de novo! A planilha não mente!'],
  aurelio: ['Aurílio! Amarra o troféu na moto que cabe!', 'Aurílio, de novo! Vai precisar de um baú maior!'],
  demerson: ['Demerson! O prêmio saiu para entrega!', 'Demerson, de novo! Mais um pacote entregue!'],
  nerfinho: ['Nerfinho! Aposto que ele automatizou os votos!', 'Nerfinho, de novo! Alguém confere esse robô aí!'],
  guizao: ['Guizão! Camisa dez e troféu na mão!', 'Guizão, de novo! Vai pedir música!'],
  boneca: ['Gustavo Boneca! Isso é rock, bebê!', 'Gustavo Boneca, de novo! Aumenta esse som!'],
  cinza: ['É o Gustavo Cinza! Do feno para o estrelato!', 'Gustavo Cinza, de novo! O cavalo Trovão tá orgulhoso!'],
  apyr: ['É o Apyr! Ninguém sabe o que ele faz, mas ele ganhou!', 'É o Apyr, de novo! Será que o trabalho dele é ganhar prêmio?'],
  chitao: ['Chitão! Campanha bem feita dá nisso!', 'É o Chitão, de novo! Reeleito no primeiro turno!'],
  johnny: ['Johnny! Abre o vidro e pega o troféu!', 'Johnny, de novo! Esse aí decolou!'],
  buzz: ['É o Buzz! Se o troféu travar, desliga e liga de novo!', 'Buzz, de novo! Reiniciou e ganhou outra vez!'],
  nenio: ['Nênio! Ele chega em cinco minutos pra buscar!', 'Nênio, de novo! Agora é entrega dupla!'],
  frodo: ['Frodo! Ah, desculpa. É Lucca. Parabéns, Frodo!', 'Frodo, de novo! E no troféu vai escrito Frodo mesmo!'],
  natan: ['Natan! Pode subir, que ele já tá na porta!', 'Natan, de novo! Esse não sai da porta!'],
  pedroga: ['É o Pedroga! Só não encosta o dedo no troféu, por favor!', 'Pedroga, de novo! E não é massa corrida, é ouro!'],
  pichas: ['É o Pichas! Esse prêmio pode concretar!', 'É o Pichas, de novo! Já dá pra levantar uma parede de troféu!'],
  rato: ['É o Rato! Sai do computador e vem buscar!', 'Rato, de novo! Subiu mais um level!'],
  rocha: ['Rocha! Esse prêmio serviu certinho no pé!', 'Rocha, de novo! Agora fechou o par!'],
  sequela: ['Sequela! Vem cá e lê o troféu em voz alta!', 'Sequela, de novo! Que tumulto!'],
  rosinha: ['Rosinha! Oxe, que orgulho!', 'Rosinha, de novo! Oxe, deixa um pouco pros outros!'],
  joel: ['Joel! Tá bem na fita, e sem parcelar!', 'Joel, de novo! Esse aí parcelou o sucesso!'],
};

export const VOZ = {
  lobby: ['Aponta a câmera do celular pro código na tela e entra na premiação!',
    'Tá chegando gente chique no tapete vermelho! Bora, cambada!',
    'Quem é do Midas escolhe o próprio boneco. Quem não é, entra de convidado.',
    'Já vai preparando o discurso. E o choro!'],
  intro: ['Boa noite, senhoras e senhores! Boa noite, cambada! Tá começando o Midas Awards! Hoje é traje de gala, e a conta é minha!'],
  regras: ['Funciona assim: cada um vota no celular, em segredo. Votar em si mesmo não pode. E o vencedor sai na hora!'],
  proxima: ['Vamos pra próxima categoria!', 'Próximo prêmio da noite!', 'Bora, que a noite é longa!'],
  tempo: ['Faltam dez segundos! Corre pra votar, cambada!', 'Tá acabando! Vota, porra!'],
  fecha: ['Votação encerrada! Me dá esse envelope aqui.', 'Acabou o tempo! Ninguém vota mais. Cadê o envelope?', 'Fechou a urna! Agora é comigo.'],
  empate: ['Empatou! Puta que pariu! Vai ter desempate, vota de novo!', 'Deu empate! Desempate rápido, quinze segundos!'],
  dividido: ['Empatou de novo! Então divide o troféu e não briga!'],
  nada: ['Ninguém votou! Vocês tão bêbados? Bora votar de novo.'],
  aplauso: ['Sobe aqui e faz o discurso!', 'Palmas, cambada! Discurso! Discurso!', 'Vem pegar o seu Midas!'],
  fim: ['E esses foram os vencedores do Midas Awards! Todo mundo aqui na frente pra foto! E a saideira, deixa que eu pago!'],
  cat: CATEGORIAS.map(c => c.fala),
  abre: CATEGORIAS.map(c => c.final ? 'Atenção. Silêncio. O Midas de ' + ARTIGO[c.t] + ' vai para...' : `E o Midas de ${ARTIGO[c.t] || c.t} vai para...`),
};
for (const k in GANHOU) VOZ[k + '_'] = GANHOU[k];
// como se escreve x como se fala
export const falado = t => t.replaceAll('Apyr', 'Apir');
export const VOTANDO = ['Voto secreto! Pode votar sem dó.', 'Vota com o coração. Ou com a raiva.', 'Não adianta olhar o celular do lado!', 'Já sabe em quem vai votar?', 'Comprar voto é feio. Mas eu pago!'];
