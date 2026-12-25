# Dramatis Arton

Fichas de criaturas e NPCs de **Tormenta20** para o [Foundry VTT](https://foundryvtt.com/) v13, no [sistema Tormenta20](https://gitlab.com/vizael/Tormenta20/).

Projeto pessoal e sem fins lucrativos, em repositório privado. Continua o [Bestiário de Arton](https://github.com/mobguilherme/Bestiario-de-Arton) 0.8.6, de mob_Guilherme e equipe (veja [CREDITOS.md](CREDITOS.md)). Não tem afiliação com a [Jambô Editora](https://jamboeditora.com.br/) nem com a equipe do sistema; para usar o conteúdo é preciso ter os livros.

## Compêndios

| Compêndio | Pack | Tipo | Documentos |
|---|---|---|---|
| Bestiário de Arton | `bestiario-de-arton` | Fichas | 623 |
| Ameaças (Livro Básico) | `ameacas-livro-basico` | Fichas | 83 |
| Habilidades do Bestiário | `habilidades-do-bestiario` | Itens | 83 |

As 181 criaturas do livro *Bestiário de Arton* ficam na pasta `Bestiário de Arton` do compêndio de mesmo nome. As outras fichas vieram do módulo original; 247 foram [corrigidas pelos livros](dados/fichas/CORRECOES-DO-MODULO.md).

## Id do módulo

O id continua `bestiario-de-arton`, e a pasta em `Data/modules/` precisa ter esse nome. O T20 Toolkit busca habilidades em `bestiario-de-arton.habilidades-do-bestiario`: mudar o id ou o nome desse pack exige mudar o Toolkit junto.

Com o mesmo id, este módulo ocupa o lugar do Bestiário de Arton original: os dois não podem estar instalados ao mesmo tempo.

## Para quem mexe nas fontes

- `src/packs/<pack>/`: um JSON por ficha ou item. É a fonte de verdade.
- `packs/`: compêndios compilados, fora do git. Não edite pelo Foundry, porque a próxima compilação sobrescreve.

Comandos (Node 20 ou mais novo, com o Foundry fechado):

- `npm install`: uma vez.
- `npm run build`: compila todos os packs; `npm run build -- ameacas-livro-basico` compila só um.
- `npm run zip`: gera `dist/bestiario-de-arton-<versão>.zip`. Rode o build antes.
- `npm run compare -- <packs-A> <packs-B>`: compara duas pastas de packs, documento por documento.
- `npm run extract`: recria `src/packs` a partir de `packs`. **Apaga as fontes atuais.**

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
2. Só para o *Bestiário de Arton*: `python tools/fichas/livro-fontes.py "<PDF do livro>" "<pasta temporária>/<mesmo caminho do passo 1>.fontes.json"`. Lê a ficha pelas fontes da página, para não perder habilidades entre caixas e ilustrações.
3. `npm run fichas -- "<pasta _TEXTO>" "<pasta temporária>"`

Acertos feitos à mão ficam em `tools/fichas/correcoes.json`, não nos arquivos gerados. Habilidades que o livro põe em quadros para várias criaturas ficam em `tools/fichas/quadros.json`.

### De ficha para ator

`npm run atores -- "T20 - Bestiário de Arton"` cria em `src/packs/bestiario-de-arton/Bestiário de Arton/` um ator para cada ficha do livro que ainda não tem. Depois disso o JSON em `src/packs` é a fonte de verdade: pode editar à vontade. Com `--refazer` o comando sobrescreve tudo e apaga essas edições.
