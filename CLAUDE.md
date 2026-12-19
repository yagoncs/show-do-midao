# Show do Midão
Jogo-paródia do Show do Milhão, em pixel art, para festas. Site estático (sem servidor próprio).

- `telao.html` + `js/telao.js`: tela da TV, comanda a partida. `index.html` + `js/celular.js`: controle no celular.
- `js/perguntas.js`: perguntas. **Só acrescente no fim da lista**: a posição define o arquivo de áudio (`audio/q0.mp3`...).
- `js/falas.js`: falas do Curralo, que é o apresentador (VOZ, viram áudio), balões de texto e palpites. `js/elenco.js`: personagens.
- `js/regras.js`: regras e prêmios. Testar com `node ferramentas/teste_regras.mjs`.
- Narração nova: abrir o VoiceStudio e rodar `python ferramentas/gerar_voz.py` (gera só o que falta; `conferir` transcreve e compara; `refazer SEED chave` regrava).
- `js/rede.js`: celulares e telão conversam por dois servidores MQTT públicos. Não mandar dado sensível por ali.
- Teste com robôs: `node ferramentas/robos.mjs CODIGO 28 .95`.
- Publicado pelo GitHub Pages: `git push` na `main` atualiza o site.

## Midas Awards (`awards/`)
Premiação estilo Oscar por votação, usando a mesma base (`js/rede.js`, `js/som.js`, `js/arte.js`, `js/elenco.js` são compartilhados: mexeu neles, teste os dois jogos).
- `awards/js/falas.js`: categorias e falas. O áudio segue a posição (`cat<n>`, `abre<n>`): mudou a ordem, regrave. Voz: `cd awards && python ../ferramentas/gerar_voz.py`.
- `awards/js/premio.js`: regras de voto e empate (`node awards/teste.mjs`). Robôs: `node awards/robos.mjs CODIGO 20`.
- Voto secreto: nunca mandar para os celulares quem votou em quem.
