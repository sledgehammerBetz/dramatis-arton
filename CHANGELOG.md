# Histórico de mudanças

Da versão mais nova para a mais antiga.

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
