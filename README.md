# DARK SCARS

Action platformer gótico em **Phaser 3 + Vite**, inspirado em *Castlevania: Belmont's Curse*, com narrativa ilustrada, exploração de plataformas, combate em tempo real e batalha contra chefe. Preparado para rodar na web (**GitHub Pages**) e empacotamento desktop futuro (**Electron + Steamworks**).

## Jogar Online
**[Jogue agora no GitHub Pages](https://willams502.github.io/dark-scars/)**

## Controles (Teclado, Mouse e Gamepad)
- **A / D ou Setas**: Mover
- **Espaço / W / Seta Cima**: Pular (`S + Espaço` desce plataformas)
- **J ou Clique Esquerdo**: Espada Leve (combo de 3 golpes)
- **K ou Clique Direito**: Escudo (bloqueia ataques frontais e projéteis)
- **Shift ou L**: Dash com invulnerabilidade
- **Q**: Selo de Sangue (*Sangina Mearma* — 25 Mana)
- **E**: Interagir com NPCs, portais e avançar diálogos
- **ESC**: Pausar

## Conteúdo do Protótipo
- **Prólogo**: A Lareira (Avô & Neto), A Manhã de Enxofre (975 — encontro com Zaliel), A Cela das Correntes (libertação de Maya) e O Hall da Biblioteca (Bibliotecária & equipamento).
- **Ato I — Corredor do Meio (Ala dos Tomos Vivos)**: Plataformas, Manchas de Tinta, Tomos Sentinelas, Escribas Ocos, mini-boss **O Guardião do Índice**, eventos de Maya e Zaliel.
- **Boss Fight — Hank, o Forjador Encurralado**: Luta em 2 fases (*Fúria da Bigorna* e *Fornalha Rúnica*), invocação final e Interlúdio da Lareira.

## Desenvolvimento Local
```bash
npm install
npm run dev
```

Para gerar a build de produção (`dist/`):
```bash
npm run build
```

## Documentação & Roteiro
- [roteiro_prologo.md](roteiro_prologo.md) — Prólogo jogável e diálogos reativos
- [ato1_biblioteca_e_hank.md](ato1_biblioteca_e_hank.md) — Estrutura do Ato I, bestiário e Boss Fight contra Hank
- [sistemas_combate_e_bencaos.md](sistemas_combate_e_bencaos.md) — Combate, Bênçãos e Progressão
- [biblia_personagens_e_hub.md](biblia_personagens_e_hub.md) — Bíblia de personagens, lore e roadmap dos Atos I a IV
