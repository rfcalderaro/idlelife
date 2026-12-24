# IdleLife

App de celular (HTML puro, sem instalação) que soma pontos com as atividades do dia.

- `index.html`: telas Hoje, Histórico e Ajustes. A lista de atividades e pontos está em `BASE`.
- `quest.js`: o herói. A simulação fica em `tick()` e a ligação com a rotina em `dayStats()` e `condition()`.
- `sw.js` e `manifest.webmanifest`: permitem instalar na tela inicial e usar sem internet.

Os dados ficam só no aparelho (`localStorage`). Use **Ajustes > Baixar backup** para guardar uma cópia.
