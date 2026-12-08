# DARK SCARS — Roteiro de Jogo (Prólogo & Ato I)
**Referência de Estrutura:** *Hades II* (Action Roguelike Isométrico com Narrativa Reativa)
**Perspectiva:** Câmera isométrica + retratos ilustrados (busts) com troca de expressões durante os diálogos.

---

## 1. Adaptação da História para Sistemas de Gameplay (Estilo *Hades II*)

| Elemento da História | Função no Jogo |
| :--- | :--- |
| **O Avô e o Neto (Lareira)** | **Moldura Narrativa (Introdução e Transições).** O avô narra a abertura e pode comentar momentos-chave ou vitórias de ato. |
| **Hall da Biblioteca Colossal** | **Hub Central (equivalente à Encruzilhada de *Hades II*).** Ponto seguro entre *runs*, onde ficam a Bibliotecária, Zaliel e Maya. |
| **Elfa Negra (Bibliotecária)** | **NPC Fixa do Hub.** Responsável pelo Arquivo/Códice, upgrades permanentes (como o Altar das Arcanas) e lore da Biblioteca. |
| **Selos de Invocação (Sangue)** | **Mecânica de Retorno + Magia (*Cast / Hex*).** Permite invocar poder arcano em combate e justifica o *loop* roguelike: se o jogador sofrer dano fatal, o selo o puxa de volta ao Hall antes da morte. |
| **Espada Leve & Escudo** | **Kit Inicial de Combate.** Espada = Ataque rápido; Escudo = Especial / Bloqueio; Selo = Magia de Sangue (com versão carregada/Ômega). |
| **Os Três Corredores** | **Estrutura de Rotas / Biomas.** Na primeira *run*, o protagonista entra no Corredor do Meio; futuramente, os corredores da Esquerda (Maya) e Direita (Zaliel) podem desbloquear novas rotas ou eventos de encontro. |
| **Hank (O Anão)** | **Boss da Primeira Área.** Alvo da busca no Ato I; corrompido ou encurralado nas profundezas da Biblioteca. |

---

## 2. Elenco & Direção de Retratos (Prólogo)

- **PROTAGONISTA (Jovem / Narrador):** Humano comum em 975, inicialmente assustado, mas adaptável. *(Expressões: Neutro, Assustado, Determinado, Confuso).*
- **ZALIEL:** Híbrido arcanista (cabelos vermelhos na altura dos olhos, pele cinzenta, olhos negros, um chifre preto de ponta vermelha, cauda). Direto, impaciente, carrega culpa oculta. *(Expressões: Hostil, Sério, Decepcionado, Pensativo).*
- **MAYA:** Lobisomem. Forma presa/parcial (cabelos longos brancos, orelhas pontudas, quimono preto surrado); forma humana (cabelos negros com pontas vermelhas, pele parda, olhos castanhos). Letal, desconfiada, pragmática. *(Expressões: Feral, Exausta, Sério, Curiosa).*
- **A BIBLIOTECÁRIA (Elfa Negra):** Pele ônix, olhos rubi sob óculos ovais dourados, coque branco com ossos de corvo, manto azul-escuro arcano. Fria, burocrática e apática. *(Expressões: Neutra, Entediada, Desdenhosa).*

---

## 3. Roteiro Jogável — Prólogo

### CENA 00: A LAREIRA (Cutscene Ilustrada — 2D com paralaxe)
*[TELA ESCURA. Som suave de lenha crepitando. Surge uma ilustração quente: um velho segura um livro gasto diante da lareira; um garoto o observa com os olhos brilhando.]*

**NETO (V.O.):**
> "Vovô… é verdade que você conheceu um demônio?"

*[O velho sorri de canto, passando o polegar pela capa desgastada do livro.]*

**AVÔ (V.O.):**
> "Demônio não… Zaliel era mais do que isso. Quer ouvir essa história mais uma vez?"

*[O neto assente com entusiasmo. A câmera aproxima-se das chamas da lareira — as faíscas sobem e se transformam em cinzas sob um céu negro.]*

**AVÔ (V.O.):**
> "Tudo começou numa manhã em que o céu estava escuro como breu…"

---

### CENA 01: A MANHÃ DE ENXOFRE (Exploração Linear — Tutorial de Movimento)
* **Cenário:** Clareira rural em 975. Vento forte balança as árvores, névoa amarelada de enxofre rasteja pelo chão. O controle é entregue ao jogador (sem HUD de combate ainda).
* **Objetivo em Tela:** *Investigue o tremor à frente.*

**PROTAGONISTA (Monólogo / Bark de Exploração):**
> "Parece uma tempestade… mas esse cheiro de enxofre não é natural."

*[O controle vibra ritmicamente conforme o jogador se aproxima de uma elevação rachada no solo. Ao chegar perto, dispara a cena in-engine.]*

*[A terra se rompe com um estalo seco. Uma mão pálida e cinzenta agarra a borda da cratera. ZALIEL ergue-se da terra. Num borrão de velocidade, ele avança e levanta o protagonista pelo colarinho.]*

*[Abre-se a caixa de diálogo com retratos.]*

**ZALIEL `[HOSTIL]`:**
> "Quando… nós estamos, mortal?"

**PROTAGONISTA `[ASSUSTADO]`:**
> "N-não entendi, senhor…"

**ZALIEL `[HOSTIL]`:**
> "Em que época estamos?"

**PROTAGONISTA `[ASSUSTADO]`:**
> "Acho que… 975?"

*[Zaliel olha para o horizonte ao sul, solta o protagonista no chão e puxa um grimório antigo de sob o manto.]*

**ZALIEL `[PENSATIVO]`:**
> "Então… ainda não é tarde demais."

**PROTAGONISTA `[CONFUSO]`:**
> "Espera… vamos? Quem é você? Quem está procurando?"

*[Zaliel abre o livro. A ponta de sua cauda desliza pela areia, traçando um círculo arcano complexo que brilha fracamente.]*

**ZALIEL `[SÉRIO]`:**
> "Hm? Eu sou Zaliel. Um híbrido — nascido da união entre uma humana e um demônio. Mas prefiro ser chamado de arcanista, não de aberração… como você provavelmente pensou."

*[O símbolo se completa. Zaliel faz um corte limpo no dedo indicador esquerdo com a própria unha. Gotas de sangue caem na areia e o desenho ganha vida em vermelho vivo.]*

**ZALIEL `[SÉRIO]`:**
> "Vem, jovem. Não temos tempo a perder."

* **Interação do Jogador:** Prompt `[E / A] Segurar a mão de Zaliel`.
*[Ao confirmar, ambos entram no círculo.]*

**ZALIEL `[CONJURANDO]`:**
> *"Sangina Mearma, Ascendarum Cavea!"*

*[Um pilar de luz ofuscante engole a tela. Enquanto o som grave da magia aumenta:]*

**ZALIEL `[MELANCÓLICO]`:**
> "Espero que ainda esteja vivo, companheiro… estou indo lhe buscar."

*[CLARÃO BRANCO. Corte seco para o silêncio.]*

---

### CENA 02: A CELA DAS CORRENTES (Interação Ambiental + Tensão)
* **Cenário:** Câmara subterrânea escura e úmida. Ao fundo, um portal instável aguarda. No centro, uma figura acorrentada: braços estendidos por correntes enferrujadas, coleira de ferro com espinhos virados para dentro, quimono preto coberto de teias, longos cabelos brancos e orelhas pontudas.
* **Controle:** Livre na sala pequena.

**PROTAGONISTA `[CONFUSO]`:**
> "Estava procurando… ela?"

**ZALIEL `[SÉRIO]`:**
> "Ela? O que está dizendo? Estou procurando um companheiro de guerra."

*[Zaliel dá dois passos à frente, percebe quem está ali e sua expressão cai — não raiva, mas decepção seca.]*

**ZALIEL `[DECEPCIONADO]`:**
> "Ela não deveria estar aqui. Solte-a. Precisamos seguir — encontrá-lo."

* **Objetivo em Tela:** *Solte a prisioneira.*
* **Interação 1:** `[E / A] Soltar correntes dos braços` — Os braços caem inertes.
* **Interação 2:** `[E / A] Remover a coleira de ferro` —

*[A mulher inspira fundo como quem segura o fôlego há séculos. Em um piscar de olhos, ela SOME. Faíscas brancas — como relâmpagos congelados no tempo — ficam suspensas no ar.]*

*[SOM DE IMPACTO. Ela reaparece atrás do protagonista e o arremessa contra a parede de pedra. A tela treme. O protagonista cai ofegante.]*

*[Zaliel, já diante do portal, estanca ao ouvir a voz dela.]*

**MULHER (MAYA) `[EXAUSTA / FERAL]`:**
> "Não adianta querer correr… se você não sabe onde quer chegar."

*[Zaliel vira-se devagar, analisando-a por um segundo.]*

**ZALIEL `[SÉRIO]`:**
> "Você me convenceu. Agora, vem com a gente."

*[Zaliel caminha até ela, ergue-a sobre os ombros sem esforço aparente e atravessa o portal. O protagonista se levanta e o segue.]*

**ZALIEL (V.O., atravessando o portal):**
> "Temos que encontrar o Hank. Provavelmente ele sabe onde o prenderam."

---

### CENA 03: O HALL DA BIBLIOTECA (Desbloqueio do Hub Central)
* **Cenário:** Um salão colossal e silencioso. Estantes que sobem até o teto abobadado. Três corredores gigantescos se abrem à frente (Esquerda, Meio e Direita). Diante deles, uma bancada de pedra negra coberta de pergaminhos, penas e livros.
* **Banner de Área na Tela:** `A BIBLIOTECA SEM FIM — SALÃO PRINCIPAL`

*[Atrás da bancada está a ELFA NEGRA. Ela apenas ergue os olhos rubi por cima dos óculos dourados.]*

**BIBLIOTECÁRIA `[NEUTRA]`:**
> "Ele não me deu permissão para dizer em qual seção está… e também não me ordenou impedi-los de procurá-lo. Portanto, sintam-se à vontade. Honestamente, não me importo nem um pouco com isso."

*[Zaliel franze o cenho, suspira e coloca a mulher no chão.]*

**ZALIEL `[SÉRIO]`:**
> "Nesse estado, você não é útil para nós. Tome isso e recupere sua forma anterior."

*[Zaliel tira um coelho morto de seu manto e joga aos pés dela. Animação breve: ela devora a presa ferozmente. Uma onda de energia sombria e carmesim percorre seu corpo — os fios brancos recuam para preto com pontas vermelhas, a pele ganha cor parda, os olhos tornam-se castanhos. Ela se ergue ofegante, limpando o sangue da boca.]*

**ZALIEL `[SÉRIO]`:**
> "Certo, Maya. Precisamos encontrar o Hank. Mas duvido que ele esteja sozinho nessa biblioteca. Tome essas adagas — caso algo aconteça."

*[Zaliel joga um par de adagas para Maya, que as apanha no ar. Depois, ele se vira para o protagonista.]*

**ZALIEL `[SÉRIO]`:**
> "E você, garoto. Pegue este escudo e esta espada leve. Espero que não morra."

* **[EVENTO DE SISTEMA]:** *Equipamento Adquirido: Espada Leve & Escudo de Ferro. A HUD de Vida e Mana aparece pela primeira vez.*

*[Zaliel entrega dois pergaminhos selados para Maya e dois para o protagonista.]*

**ZALIEL `[SÉRIO]`:**
> "São selos de invocação. Quando encontrarem o Hank, coloquem o sinal no chão e pingem sangue sobre ele. Apareceremos imediatamente. Mas cuidado — façam isso antes que o Hank note a presença de vocês. Não sei em que estado aquele anão está."

* **[EVENTO DE SISTEMA]:** *Selo de Invocação Desbloqueado (Botão de Magia / Retorno de Emergência).*

*[Zaliel parte em direção ao **Corredor da Direita**. Maya amarra o cabelo num rabo de cavalo improvisado, limpa o pó do quimono e olha para o protagonista antes de seguir.]*

**MAYA `[CURIOSA]`:**
> "Depois… eu explico essa transformação."

*[Maya entra no **Corredor da Esquerda**. O jogador retoma o controle no Hall. A Bibliotecária continua em sua mesa (opcional falar com ela antes de entrar).]*

> **Diálogo Opcional — Bibliotecária (antes da 1ª Run):**
> **BIBLIOTECÁRIA `[ENTEDIADA]`:** "Se fizer barulho demais nas alas, os guardiões de tinta vão cuidar disso. Tente não sujar os tomos raros com sangue."

---

### CENA 04: O CORREDOR DO MEIO (Início da 1ª Run — Tutorial de Combate)
* **Ação do Jogador:** O jogador caminha até o arco imponente do **Corredor do Meio** e pressiona `[E / A] Entrar`.
* **Transição:** A câmera desliza para dentro de uma galeria labiríntica iluminada por candelabros flutuantes. Livros pairam no ar como sentinelas.

**PROTAGONISTA (Bark de Início de Run):**
> "Que tipo de coisas encontraremos dentro dessa biblioteca?"

*[A porta atrás do jogador se fecha com um selo arcano. Sombras de tinta e estátuas de bronze despertam nas estantes. O combate começa!]*

---

## 4. Sistema de Diálogos Reativos (Padrão *Hades II*)

Para manter o ritmo de *Hades II*, a história continua evoluindo **a cada morte/retorno** ao Hall da Biblioteca.

### Quando o jogador cai na 1ª Run (Selo de Sangue ativa retorno ao Hall)
*[Clarão vermelho no meio da sala. O jogador é puxado de volta para o piso de pedra diante da bancada da Bibliotecária.]*

**BIBLIOTECÁRIA `[DESDENHOSA]`:**
> "Ah. Voltou inteiro… quase. Zaliel realmente fez um bom trabalho nesses selos. Só evite sangrar no tapete."

**ZALIEL `[SÉRIO]` (se presente no Hall):**
> "Vivo. Ótimo. Pelo menos o selo funcionou. Descanse um segundo, garoto — Hank não vai se encontrar sozinho."

**MAYA `[CURIOSA]` (se presente no Hall):**
> "Sobreviveu à primeira volta? Nada mal para um mortal com um escudo maior que a própria coragem."

### Barks de Combate (Falas curtas em tempo real)
- **Ao bloquear com o escudo:** *"Isso segurou!"* / *"Ainda bem que Zaliel me deu isso…"*
- **Vida baixa (< 25%):** *"O selo está queimando… preciso aguentar!"*
- **Ao usar o Selo de Invocação (Habilidade de Sangue):** *"Sangina Mearma!"*
- **Ao encontrar uma pista de Hank:** *"Pegadas pesadas… e marcas de machado nas estantes. Ele passou por aqui."*
