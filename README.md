# IdleLife

App de celular (HTML puro, sem instalação) que soma pontos com as atividades do dia.

- `index.html`: dados, pontos e as telas de atividades, histórico e ajustes. A lista de atividades e pontos está em `BASE`.
- `city.js`: desenho do herói e da cidade. Cada edifício e suas atividades estão em `PLACES`.
- `quest.js`: a vida do herói e as folhas da tela principal. A simulação fica em `tick()` e a ligação com a rotina em `dayStats()` e `condition()`.
- `icons.js`: ícones Lucide (ISC). `manrope.woff2`: fonte Manrope (OFL).
- `sw.js` e `manifest.webmanifest`: permitem instalar na tela inicial e usar sem internet.

Os dados ficam só no aparelho (`localStorage`). Use **Ajustes > Baixar backup** para guardar uma cópia.
