# Dramatis Arton

Fichas de criaturas e NPCs de **Tormenta20** para o [Foundry VTT](https://foundryvtt.com/) v13, no [sistema Tormenta20](https://gitlab.com/vizael/Tormenta20/).

Projeto pessoal e sem fins lucrativos, em repositório privado. Continua o [Bestiário de Arton](https://github.com/mobguilherme/Bestiario-de-Arton) 0.8.6, de mob_Guilherme e equipe (veja [CREDITOS.md](CREDITOS.md)). Não tem afiliação com a [Jambô Editora](https://jamboeditora.com.br/) nem com a equipe do sistema; para usar o conteúdo é preciso ter os livros.

## Compêndios

| Compêndio | Pack | Tipo | Documentos |
|---|---|---|---|
| Bestiário de Arton | `bestiario-de-arton` | Fichas | 442 |
| Ameaças (Livro Básico) | `ameacas-livro-basico` | Fichas | 83 |
| Habilidades do Bestiário | `habilidades-do-bestiario` | Itens | 83 |

As criaturas do livro *Bestiário de Arton* ainda não estão aqui.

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
