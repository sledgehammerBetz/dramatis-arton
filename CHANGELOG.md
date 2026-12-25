# Histórico de mudanças

Da versão mais nova para a mais antiga.

## Não lançado

- Projeto iniciado a partir do Bestiário de Arton 0.8.6. As fichas e habilidades são as mesmas, agora com um JSON por documento em `src/packs`.
- `module.json`: título e descrição novos. Saíram os links de manifesto e download do módulo original, para o Foundry não trocar esta versão pela dele ao atualizar.
- `dados/fichas`: fichas extraídas dos PDFs de Tormenta20 (2.204 lidas, 1.761 depois de resolver as repetidas pela ordem de prioridade), com catálogo.
- `tools/fichas`: ferramentas que leem os livros e geram esses dados (`npm run fichas`).
- Compêndio Bestiário de Arton: 181 atores novos, todas as fichas do livro *Bestiário de Arton*, na pasta `Bestiário de Arton`. Ataques, habilidades e magias são itens com rolagem, custo em PM e CD. As imagens são ícones provisórios do sistema e do Foundry.
- 247 fichas que já estavam no módulo corrigidas pelos livros (PV, ND, Defesa, resistências, perícias, atributos, ataques, tamanho, tipo e deslocamento). Lista em `dados/fichas/CORRECOES-DO-MODULO.md`. Exemplos: Avatar de Valkaria tinha 3 PV e tem 3.800; Avatar de Thwor tinha 1 PV e tem 1.100.
- Kobold-Mãe: o efeito Queridinho da Mamãe vem desligado, porque somava +5 em todas as perícias o tempo todo.
- `dados/fichas`: 41 fichas com aviso resolvidas; as do *Bestiário de Arton* foram relidas direto do PDF, porque cerca de 35 tinham perdido ou misturado habilidades.
- `tools/fichas`: gerador de atores (`npm run atores`).
