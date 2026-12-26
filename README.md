# Dramatis Arton

Fichas de criaturas e NPCs de **Tormenta20** para o [Foundry VTT](https://foundryvtt.com/) v13, no [sistema Tormenta20](https://gitlab.com/vizael/Tormenta20/).

Projeto pessoal e sem fins lucrativos. Continua o [Bestiário de Arton](https://github.com/mobguilherme/Bestiario-de-Arton) 0.8.6, de mob_Guilherme e equipe (veja [CREDITOS.md](CREDITOS.md)). Não tem afiliação com a [Jambô Editora](https://jamboeditora.com.br/) nem com a equipe do sistema; para usar o conteúdo é preciso ter os livros.

## Compêndios

| Compêndio | Pack | Tipo | Documentos |
|---|---|---|---|
| Livro Básico | `ameacas-livro-basico` | Fichas | 83 |
| Ameaças de Arton | `ameacas-de-arton` | Fichas | 414 |
| Bestiário de Arton | `bestiario-de-arton` | Fichas | 181 |
| Deuses de Arton | `deuses-de-arton` | Fichas | 74 |
| Guia de NPCs | `guia-de-npcs` | Fichas | 93 |
| Aventuras e Campanhas | `aventuras-e-campanhas` | Fichas | 512 |
| Dragão Brasil (#184 a #233) | `dragao-brasil` | Fichas | 253 |
| Regra antiga (Dragão Brasil #157 a #183 e Blog Jambô) | `regra-antiga` | Fichas | 120 |
| Habilidades do Bestiário | `habilidades-do-bestiario` | Itens | 83 |

Cada livro tem as pastas dele: grupos no Livro Básico e no *Ameaças de Arton*, tipos de criatura no *Bestiário de Arton*, capítulos no *Deuses de Arton*, faixas de ND no *Guia de NPCs* e edições na *Dragão Brasil*. Em Aventuras e Campanhas:

| Pasta | Fichas |
|---|---|
| Duelo de Dragões (uma pasta por revista) | 113 |
| Guerra Artoniana | 79 |
| Fim dos Tempos (uma pasta por arco) | 79 |
| Só Aventuras | 73 |
| A Libertação de Valkaria | 66 |
| Coração de Rubi | 51 |
| Fulgor dos Deuses (uma pasta por revista) | 39 |
| Uma Visita a Vectora | 6 |
| Encartes | 4 |
| Torre dos Pesadelos | 2 |

As fichas da *Dragão Brasil* até a #183 e do Blog Jambô usam a regra anterior ao Jogo do Ano. Nelas o valor do atributo (18) foi convertido para o modificador que o sistema usa (4); Defesa, PV, testes e danos são os impressos.

Uma criatura que sai em mais de um livro fica só no de maior prioridade. As fichas de *Ameaças de Arton*, do Livro Básico e algumas de *Deuses de Arton* vieram do módulo original; 247 foram [corrigidas pelos livros](dados/fichas/CORRECOES-DO-MODULO.md).

Até a 1.4.0 quase todas as fichas ficavam no compêndio `bestiario-de-arton`. Os links antigos para as fichas da 1.0.0 são redirecionados por `scripts/enderecos-antigos.mjs`.

## Instalação

**Pelo link de manifesto:** no Foundry, em **Módulos › Instalar Módulo**, cole em **URL do Manifesto** `https://github.com/sledgehammerBetz/dramatis-arton/releases/latest/download/module.json`.

**Manual:** baixe o `module.zip` da [última versão](https://github.com/sledgehammerBetz/dramatis-arton/releases/latest) e extraia em `Data/modules/`. A pasta tem que se chamar `dramatis-arton`.

**Opcional:** com a [Biblioteca de Arton](https://github.com/sledgehammerBetz/biblioteca-de-arton) instalada, 94 itens das fichas (como Éter Elemental e Manto Pesado) têm como origem o item dela. Sem ela, as fichas funcionam igual.

O id é `dramatis-arton`. Dá para ter instalado junto o Bestiário de Arton original, mas não deixe os dois ativos: as fichas apareceriam em dobro.

O T20 Toolkit lê as fichas deste módulo normalmente. As habilidades "Bando" e "Maior que a morte" que ele aplica nos encontros ainda são buscadas no id antigo (`bestiario-de-arton.habilidades-do-bestiario`): até um ajuste no Toolkit, ele usa a versão resumida delas.

## Para quem mexe nas fontes

- `src/packs/<pack>/`: um JSON por ficha ou item. É a fonte de verdade.
- `packs/`: compêndios compilados, fora do git. Não edite pelo Foundry, porque a próxima compilação sobrescreve.

Comandos (Node 20 ou mais novo, com o Foundry fechado):

- `npm install`: uma vez.
- `npm run build`: compila todos os packs; `npm run build -- ameacas-livro-basico` compila só um.
- `npm run check`: confere ids, pastas e links das fontes.
- `npm run zip`: gera `dist/dramatis-arton-<versão>.zip`. Rode o build antes.
- `npm run compare -- <packs-A> <packs-B>`: compara duas pastas de packs, documento por documento.
- `npm run extract`: recria `src/packs` a partir de `packs`. **Apaga as fontes atuais.**

### Publicar uma versão

1. Suba a versão em `module.json` e `package.json` e escreva a entrada no `CHANGELOG.md`.
2. Crie a tag `vX.Y.Z` (igual à versão do `module.json`) e envie.
3. O GitHub Actions compila os packs, monta `module.zip` e publica a Release com `module.json` e `module.zip`.

## Fichas extraídas dos livros

`dados/fichas/` guarda as fichas lidas dos PDFs de Tormenta20, antes de virarem atores do Foundry. Não entram no zip do módulo.

- `CATALOGO.md`: lista de todas as fichas, com fonte, página, nível de prioridade e o que cada uma substitui.
- `catalogo.json`: o mesmo catálogo para programas.
- `fichas/`: a ficha completa da versão que vale, um arquivo por fonte.

Quando a mesma ficha (mesmo nome) aparece em mais de um lugar, vale a de nível mais alto:

1. Conteúdo oficial do Jogo do Ano
2. Conteúdo extra do Jogo do Ano (Dragão Brasil #184 em diante)
3. Conteúdo oficial de Tormenta20 (1ª versão)
4. Conteúdo extra de Tormenta20 (Dragão Brasil até a #183 e as Aventuras Breves do Blog Jambô, que usam a regra antiga)

No mesmo nível, a ordem é livro básico, suplementos e aventuras. Se os números forem diferentes no mesmo nível, ficam as duas.

Para refazer a extração (precisa de Python com PyMuPDF):

1. `python tools/fichas/pdf-negrito.py "<pasta dos PDFs>" "<pasta temporária>"`
2. Para os livros oficiais do Jogo do Ano e as Revistas Tormenta20, um PDF por vez: `python tools/fichas/livro-fontes.py "<PDF do livro>" "<pasta temporária>/<mesmo caminho do passo 1>.fontes.json"`. Lê a ficha pelas fontes da página, para não perder habilidades entre caixas e ilustrações.
3. Para a *Dragão Brasil*, uma edição por vez: `python tools/fichas/dragao-fontes.py "<PDF da edição>" "<pasta temporária>/<mesmo caminho do passo 1>.fontes.json"`. A revista muda de diagramação a cada seção, por isso tem um leitor próprio.
4. `npm run fichas -- "<pasta _TEXTO>" "<pasta temporária>"`

Acertos feitos à mão ficam em `tools/fichas/correcoes.json`, não nos arquivos gerados. Habilidades que o livro põe em quadros para várias criaturas ficam em `tools/fichas/quadros.json`.

### De ficha para ator

`npm run atores -- "T20 - Bestiário de Arton"` cria um ator para cada ficha do livro que ainda não tem, no compêndio e na pasta que `tools/fichas/destino.mjs` indica. Para as campanhas publicadas em várias revistas, use o nome dela: `npm run atores -- "Duelo de Dragões"`, `"Fulgor dos Deuses"` ou `"Fim dos Tempos"`. Depois disso o JSON em `src/packs` é a fonte de verdade: pode editar à vontade. Com `--refazer` o comando sobrescreve tudo e apaga essas edições.
