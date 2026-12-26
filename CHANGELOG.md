# Histórico de mudanças

Da versão mais nova para a mais antiga.

## 1.5.0

- Um compêndio por livro, no lugar de um só com quase tudo: `Livro Básico` (83), `Ameaças de Arton` (414), `Bestiário de Arton` (181), `Deuses de Arton` (74), `Guia de NPCs` (93), `Aventuras e Campanhas` (512), `Dragão Brasil` (253) e `Regra antiga (Dragão Brasil e Blog)` (120). Dentro de cada um, as pastas seguem o livro: grupo, capítulo, tipo, ND, aventura ou edição.
- No T20 Toolkit, o filtro de fonte dos Encontros passa a separar os livros, porque usa o nome do compêndio.
- 20 fichas repetidas saíram: 19 criaturas do Livro Básico que estavam nos dois compêndios (Ogro, Serpe, Mantícora, Golem de Ferro e outras) e uma das duas Jhumariel. Ficou a versão do compêndio Livro Básico. Total: 1.730 fichas.
- As fichas mantêm o id. Links antigos para as 422 fichas da 1.0.0 que mudaram de compêndio, e para as 20 cópias, são redirecionados por `scripts/enderecos-antigos.mjs`.
- CD corrigida pelo Livro Básico: Cultista de Sszzaas e Finntroll Feitor (26), Sacerdote de Aharadak (30), Hobgoblin Mago de Batalha (22) e Arauto de Thwor (18).
- `tools/fichas/destino.mjs` decide o compêndio e a pasta de uma ficha nova. `npm run check` também acusa ficha em dois compêndios e link antigo sem destino.

## 1.4.0

- Compêndio Bestiário de Arton: 373 atores novos, as fichas da *Dragão Brasil* e do Blog Jambô que não repetem as dos livros. Pastas novas: `Dragão Brasil` (253, edições #184 a #233, regra do Jogo do Ano), `Dragão Brasil (regra antiga)` (116, edições #157 a #183) e `Blog Jambô` (4).
- Fichas da regra antiga (até a #183 e as do blog): os atributos impressos como valor (18) viram modificador (4), que é o que o sistema usa. Defesa, PV, testes e danos continuam os da revista, feitos para a regra da época. G.L.E.C.O. (#184) também tinha valores no lugar dos modificadores.
- Magias citadas só pelo nome viram itens com os números básicos do sistema e um link para o texto no compêndio Magias. Explosão Flamejante, da regra antiga, aponta para Explosão de Chamas.
- O que a revista não imprimiu: Hit e Brys (#206) não têm PV e ficaram com 1, para preencher na mesa; Mestre da Caça Haggar (#183) não tem atributos; Esfera Alquímica (#185) e Escamas Vivas Inexperiente (#212) não têm Iniciativa nem Percepção; Greng (#190) tem Reflexos "+X"; Ellyn (#198), Sandro Galtran e as centopeias (#160, #162) não têm ND. Lester (#190) e Lobo Solitário (#205) não têm deslocamento e usam 9m e 15m.
- Acertos sobre a revista: Centopeia-zumbi tem 169 PV, como diz o texto da matéria (a ficha traz 16); Zumbi Infinito usa os 15 PV mínimos da habilidade que o cria; Lua de Sangue, de Shirosaki Ichiro, usa o mesmo +27 das garras, porque o bônus não foi impresso; Olho de Sszzaas, de Niele, usa o maior dos dois bônus ("+3 ou +7").
- Dragão de Gorad (#166) foi lido só do texto extraído, porque o PDF dessa edição não estava na pasta.
- `tools/fichas`: leitor próprio para a *Dragão Brasil* (`dragao-fontes.py`). As 369 fichas da revista foram revisadas edição por edição.

## 1.3.0

- Compêndio Bestiário de Arton: 440 atores novos, as fichas dos livros oficiais que ainda faltavam. Pastas novas: `Guia de NPCs` (93), `Fim dos Tempos` (79, arcos 1 e 2), `Só Aventuras` (73), `A Libertação de Valkaria` (66), `Deuses de Arton` (62), `Coração de Rubi` (51), `Uma Visita a Vectora` (6), `Encartes` (4) e `Torre dos Pesadelos` (2). As 4 de Ameaças de Arton foram para as pastas que já existiam: Dragão Bicéfalo, Bispo do Forte Sagrado, Dejeto Vivo e Cardume de Aquin'ne.
- Uma ficha que já estava no compêndio não foi repetida, mesmo que venha de um desses livros.
- Magias que o livro cita só pelo nome (*Coração de Rubi*) viram itens com o custo, o alcance e a rolagem básicos do sistema, e um link para o texto no compêndio Magias.
- Gigante Máximo tem os 1.000 PV da cabeça, porque a queda dela derruba o gigante. Os PV das outras partes estão na habilidade Grande Demais.
- Erros de impressão dos livros ficaram como estão: Percepção +63 (Inigo), Iniciativa +53 (Soldado de Ahlen), Fortitude +206 (Pirohidra) e o dano da espada do Capitão da Guarda de Malpetrim.
- Cavaleiro do Leopardo Sargento agora se chama Cavaleiro do Leopardo Sangrento, como no livro.
- Magias que estavam só no texto de "Magia" viraram itens próprios em 5 fichas de Duelo de Dragões (Dragão Venerável da Ruína, Mzzileyn, Thalassa, Ullgrivizztan e Zadbblein). Soco de Arsenal e as magias com asterisco no livro também são itens de magia agora.
- 4 itens das fichas novas têm como origem o item igual da Biblioteca de Arton. São 94 ao todo.
- `dados/fichas`: todos os livros oficiais do Jogo do Ano foram relidos direto do PDF.

## 1.2.0

- 90 itens de 80 fichas que são iguais aos da Biblioteca de Arton (Éter Elemental, Natureza Vegetal, Manto Pesado, Arpão e outros) agora têm como origem o item de lá. Antes, quase todos apontavam para compêndios que não existem mais. Só a origem mudou: CD, dano, custo e texto de cada criatura são os mesmos.
- A Biblioteca de Arton é opcional. Sem ela as fichas funcionam igual, e só a origem desses itens não abre.

## 1.1.0

- Compêndio Bestiário de Arton: 231 atores novos das campanhas, em três pastas novas: `Duelo de Dragões` (113, das Revistas Tormenta20 #01 a #20), `Fulgor dos Deuses` (39, das #21 a #29) e `Guerra Artoniana` (79). A Companhia Blindada de Elite, também de Guerra Artoniana, já estava no compêndio, na pasta Puristas.
- Personagens que voltam mais fortes em outra aventura têm uma ficha por versão, com o ND no nome (Lady Alyssa, Sargento-Mor Ivan Zogarov). Dame Lia, que tem o mesmo ND nas duas, leva o número da revista.
- Criaturas do Fulgor têm a Teofagia e as imunidades do quadro "Habilidades Fullgori". Puristas têm o texto de Ódio Puro, que o livro só cita pela página.
- `dados/fichas`: Duelo de Dragões, Fulgor dos Deuses e Guerra Artoniana relidos direto do PDF. Em 47 fichas a lista de habilidades mudou, porque a primeira leitura tinha perdido habilidades e magias ou misturado texto da página.
- `dados/fichas`: nomes de criaturas com as maiúsculas no padrão dos livros.
- `tools/fichas`: `npm run atores` aceita o nome da campanha e não repete ficha que já está no compêndio.
- Publicação: publicar pelo site disparava duas gerações ao mesmo tempo, e uma falhava. Agora uma espera a outra.

## 1.0.0

- Id próprio: `dramatis-arton` (era `bestiario-de-arton`, o mesmo do módulo original). Fichas já postas num mundo continuam nele; os links para o compêndio antigo não passam para o novo.
- Publicação automática: a tag `vX.Y.Z` gera a Release com `module.json` e `module.zip`.
- Projeto iniciado a partir do Bestiário de Arton 0.8.6. Agora há um JSON por documento em `src/packs`.
- `module.json`: título, descrição e links próprios, para o Foundry não trocar esta versão pela do módulo original ao atualizar.
- `dados/fichas`: fichas extraídas dos PDFs de Tormenta20 (2.204 lidas, 1.761 depois de resolver as repetidas pela ordem de prioridade), com catálogo.
- `tools/fichas`: ferramentas que leem os livros e geram esses dados (`npm run fichas`).
- Compêndio Bestiário de Arton: 181 atores novos, todas as fichas do livro *Bestiário de Arton*, na pasta `Bestiário de Arton`. Ataques, habilidades e magias são itens com rolagem, custo em PM e CD. As imagens são ícones provisórios do sistema e do Foundry.
- 247 fichas que já estavam no módulo corrigidas pelos livros (PV, ND, Defesa, resistências, perícias, atributos, ataques, tamanho, tipo e deslocamento). Lista em `dados/fichas/CORRECOES-DO-MODULO.md`. Exemplos: Avatar de Valkaria tinha 3 PV e tem 3.800; Avatar de Thwor tinha 1 PV e tem 1.100.
- Cultista de Sszzaas estava solto, apontando para uma pasta que não existia, e foi para a pasta Sszzaazitas.
- Kobold-Mãe: o efeito Queridinho da Mamãe vem desligado, porque somava +5 em todas as perícias o tempo todo.
- `dados/fichas`: 41 fichas com aviso resolvidas; as do *Bestiário de Arton* foram relidas direto do PDF, porque cerca de 35 tinham perdido ou misturado habilidades.
- `tools/fichas`: gerador de atores (`npm run atores`).
