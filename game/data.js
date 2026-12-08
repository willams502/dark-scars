// ============================================================================
// DARK SCARS — Dados de Narrativa, Retratos SVG, Bênçãos e Upgrades
// ============================================================================

const PORTRAITS = {
  avo: `
    <svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="gAvo" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#4d2614"/><stop offset="100%" stop-color="#120a07"/>
        </radialGradient>
      </defs>
      <rect width="200" height="240" fill="url(#gAvo)"/>
      <circle cx="100" cy="95" r="46" fill="#d4a686"/>
      <path d="M52 90 Q100 35 148 90 Q145 50 100 45 Q55 50 52 90Z" fill="#d8d4cf"/>
      <path d="M62 118 Q100 175 138 118 Q125 148 100 152 Q75 148 62 118Z" fill="#e2ded9"/>
      <circle cx="84" cy="94" r="4" fill="#2b1b12"/>
      <circle cx="116" cy="94" r="4" fill="#2b1b12"/>
      <path d="M90 116 Q100 123 112 115" stroke="#5e3a28" stroke-width="3" fill="none"/>
      <path d="M35 240 Q45 165 100 162 Q155 165 165 240Z" fill="#3a231c"/>
      <rect x="64" y="184" width="72" height="44" rx="4" fill="#5e3422" stroke="#d6b26e" stroke-width="2"/>
      <line x1="100" y1="184" x2="100" y2="228" stroke="#d6b26e" stroke-width="2"/>
    </svg>`,

  neto: `
    <svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="240" fill="#1e130d"/>
      <circle cx="100" cy="108" r="40" fill="#e0b596"/>
      <path d="M58 102 Q72 56 100 60 Q130 56 142 102 Q125 78 100 80 Q75 78 58 102Z" fill="#3b261b"/>
      <circle cx="86" cy="108" r="5" fill="#1c120d"/>
      <circle cx="114" cy="108" r="5" fill="#1c120d"/>
      <circle cx="88" cy="106" r="1.8" fill="#fff"/>
      <circle cx="116" cy="106" r="1.8" fill="#fff"/>
      <path d="M92 126 Q100 132 108 126" stroke="#704431" stroke-width="2.5" fill="none"/>
      <path d="M48 240 Q58 168 100 166 Q142 168 152 240Z" fill="#4f3b2e"/>
    </svg>`,

  protagonista: `
    <svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="gProt" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#292438"/><stop offset="100%" stop-color="#0d0b14"/>
        </radialGradient>
      </defs>
      <rect width="200" height="240" fill="url(#gProt)"/>
      <path d="M35 240 Q48 160 100 156 Q152 160 165 240Z" fill="#2c2938" stroke="#6d647a" stroke-width="2"/>
      <circle cx="100" cy="100" r="42" fill="#d9ad8b"/>
      <path d="M56 96 Q68 48 104 52 Q138 50 144 96 Q128 74 100 78 Q72 74 56 96Z" fill="#2b1e1a"/>
      <circle cx="85" cy="100" r="4.5" fill="#1a1412"/>
      <circle cx="115" cy="100" r="4.5" fill="#1a1412"/>
      <path d="M77 90 L93 93 M123 90 L107 93" stroke="#2b1e1a" stroke-width="3"/>
      <path d="M90 121 Q100 125 110 121" stroke="#6b4130" stroke-width="2.5" fill="none"/>
    </svg>`,

  zaliel: `
    <svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="gZal" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#4a0f1c"/><stop offset="100%" stop-color="#0c070c"/>
        </radialGradient>
      </defs>
      <rect width="200" height="240" fill="url(#gZal)"/>
      <!-- Chifre esquerdo preto com ponta vermelha -->
      <path d="M68 68 Q45 35 55 12 Q65 28 78 58Z" fill="#141217"/>
      <path d="M55 12 Q52 24 60 32 Q64 23 55 12Z" fill="#e6293c"/>
      <path d="M30 240 Q46 158 100 154 Q154 158 170 240Z" fill="#1c1521" stroke="#a61c2e" stroke-width="2"/>
      <!-- Pele cinzenta -->
      <circle cx="100" cy="102" r="43" fill="#9ea3ad"/>
      <!-- Cabelos vermelhos cortados na altura dos olhos -->
      <path d="M54 98 Q62 42 100 44 Q138 42 146 98 L134 94 L124 84 L110 96 L96 84 L82 96 L68 86Z" fill="#b81d2c"/>
      <!-- Olhos negros com brilho lunar -->
      <ellipse cx="84" cy="104" rx="7" ry="4.5" fill="#07060a"/>
      <ellipse cx="116" cy="104" rx="7" ry="4.5" fill="#07060a"/>
      <circle cx="85" cy="103" r="1.6" fill="#d9e6ff"/>
      <circle cx="117" cy="103" r="1.6" fill="#d9e6ff"/>
      <path d="M88 124 L112 122" stroke="#454952" stroke-width="2.5"/>
    </svg>`,

  maya_branca: `
    <svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="240" fill="#121420"/>
      <!-- Cabelos longos brancos -->
      <path d="M40 240 L48 75 Q100 32 152 75 L160 240Z" fill="#e8eef7"/>
      <!-- Orelhas pontudas -->
      <polygon points="55,88 32,72 58,104" fill="#d4dbe6"/>
      <polygon points="145,88 168,72 142,104" fill="#d4dbe6"/>
      <circle cx="100" cy="104" r="40" fill="#c9c0bc"/>
      <path d="M58 96 Q100 50 142 96 Q120 75 100 84 Q80 75 58 96Z" fill="#f5f8fc"/>
      <circle cx="85" cy="106" r="4.5" fill="#63b3ff"/>
      <circle cx="115" cy="106" r="4.5" fill="#63b3ff"/>
      <!-- Quimono preto surrado -->
      <path d="M45 240 L68 154 L100 182 L132 154 L155 240Z" fill="#15141a"/>
      <!-- Faíscas brancas -->
      <path d="M26 52 L38 40 L34 55 L46 46" stroke="#ffffff" stroke-width="2" fill="none"/>
      <path d="M164 46 L176 34 L172 49 L184 40" stroke="#ffffff" stroke-width="2" fill="none"/>
    </svg>`,

  maya: `
    <svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="gMaya" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#2b1e36"/><stop offset="100%" stop-color="#0b0910"/>
        </radialGradient>
      </defs>
      <rect width="200" height="240" fill="url(#gMaya)"/>
      <!-- Cabelo negro com pontas vermelhas -->
      <path d="M44 225 L52 78 Q100 36 148 78 L156 225Z" fill="#17141c"/>
      <path d="M44 225 L54 180 L72 225Z M156 225 L146 180 L128 225Z" fill="#b81d2c"/>
      <circle cx="100" cy="102" r="40" fill="#a87654"/>
      <path d="M58 94 Q100 46 142 94 Q118 70 100 82 Q82 70 58 94Z" fill="#17141c"/>
      <circle cx="85" cy="103" r="4.5" fill="#3d2214"/>
      <circle cx="115" cy="103" r="4.5" fill="#3d2214"/>
      <path d="M89 122 Q100 127 111 121" stroke="#593524" stroke-width="2.5" fill="none"/>
      <path d="M44 240 L68 154 L100 182 L132 154 L156 240Z" fill="#1a1821" stroke="#4a4459" stroke-width="1.5"/>
    </svg>`,

  bibliotecaria: `
    <svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="gLib" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#192447"/><stop offset="100%" stop-color="#080a14"/>
        </radialGradient>
      </defs>
      <rect width="200" height="240" fill="url(#gLib)"/>
      <!-- Coque branco + ossos de corvo -->
      <circle cx="100" cy="44" r="22" fill="#f0f2f7"/>
      <line x1="66" y1="36" x2="134" y2="52" stroke="#e6dcc8" stroke-width="4" stroke-linecap="round"/>
      <!-- Orelhas de elfa negra -->
      <polygon points="58,98 28,88 60,112" fill="#2c2833"/>
      <polygon points="142,98 172,88 140,112" fill="#2c2833"/>
      <!-- Manto azul-escuro com broches dourados -->
      <path d="M34 240 Q48 156 100 152 Q152 156 166 240Z" fill="#14224a" stroke="#d6b26e" stroke-width="2"/>
      <circle cx="76" cy="176" r="5" fill="#d6b26e"/>
      <circle cx="124" cy="176" r="5" fill="#d6b26e"/>
      <!-- Pele ônix -->
      <circle cx="100" cy="102" r="41" fill="#2c2833"/>
      <path d="M58 92 Q100 46 142 92 Q122 72 100 72 Q78 72 58 92Z" fill="#f0f2f7"/>
      <!-- Olhos rubi + óculos ovais dourados -->
      <circle cx="84" cy="103" r="4.5" fill="#e6223c"/>
      <circle cx="116" cy="103" r="4.5" fill="#e6223c"/>
      <ellipse cx="84" cy="103" rx="12" ry="8" fill="none" stroke="#d6b26e" stroke-width="2"/>
      <ellipse cx="116" cy="103" rx="12" ry="8" fill="none" stroke="#d6b26e" stroke-width="2"/>
      <line x1="96" y1="103" x2="104" y2="103" stroke="#d6b26e" stroke-width="2"/>
      <path d="M91 124 L109 124" stroke="#5a5266" stroke-width="2"/>
    </svg>`,

  hank: `
    <svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="gHank" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#4d2510"/><stop offset="100%" stop-color="#120906"/>
        </radialGradient>
      </defs>
      <rect width="200" height="240" fill="url(#gHank)"/>
      <path d="M24 240 Q38 150 100 146 Q162 150 176 240Z" fill="#464b57" stroke="#f08a24" stroke-width="2.5"/>
      <circle cx="100" cy="96" r="44" fill="#c98e6b"/>
      <!-- Barba espessa trançada com anéis de ferro -->
      <path d="M56 108 Q64 185 100 192 Q136 185 144 108 Q122 128 100 126 Q78 128 56 108Z" fill="#6e361c"/>
      <rect x="74" y="152" width="12" height="7" rx="2" fill="#a8b0bd"/>
      <rect x="114" y="152" width="12" height="7" rx="2" fill="#a8b0bd"/>
      <circle cx="84" cy="94" r="4.5" fill="#1f120b"/>
      <circle cx="116" cy="94" r="4.5" fill="#1f120b"/>
      <path d="M72 82 L94 88 M128 82 L106 88" stroke="#4d2412" stroke-width="4"/>
    </svg>`
};

// ===== CENA DO PRÓLOGO (Adaptada do texto do usuário) =====
const PROLOGUE_DIALOGUE = [
  { speaker: 'NARRADOR', portrait: 'avo', mood: 'A LAREIRA', bg: 'radial-gradient(circle at 50% 60%, #4d2210, #0c0705)', text: 'A lareira crepitava baixinho enquanto o velho segurava o livro em mãos, os olhos perdidos entre as páginas gastas.' },
  { speaker: 'NETO', portrait: 'neto', mood: 'CURIOSO', text: '“Vovô… é verdade que você conheceu um demônio?”' },
  { speaker: 'AVÔ', portrait: 'avo', mood: 'SORRINDO', text: '“Demônio não… Zaliel era mais do que isso. Quer ouvir essa história mais uma vez? Tudo começou numa manhã em que o céu estava escuro como breu…”' },
  { speaker: 'PROTAGONISTA', portrait: 'protagonista', mood: 'ANO 975', bg: 'radial-gradient(circle at 50% 40%, #2d1b24, #08070b)', text: 'Uma ventania forte cortou meu rosto, trazendo um cheiro sutil de enxofre. O solo vibrou, se rompeu… e antes que eu pudesse respirar, algo me agarrou.' },
  { speaker: 'ZALIEL', portrait: 'zaliel', mood: 'HOSTIL', text: '“Quando… nós estamos, mortal? Em que época estamos?”' },
  { speaker: 'PROTAGONISTA', portrait: 'protagonista', mood: 'ASSUSTADO', text: '“Acho que… 975? Espera… quem é você? Quem está procurando?”' },
  { speaker: 'ZALIEL', portrait: 'zaliel', mood: 'SÉRIO', text: '“Hm? Eu sou Zaliel. Sou um híbrido — nascido da união entre uma humana e um demônio. Mas prefiro ser chamado de arcanista, não de aberração.”' },
  { speaker: 'ZALIEL', portrait: 'zaliel', mood: 'CONJURANDO', text: '“Vem, jovem. Não temos tempo a perder. Sangina Mearma, Ascendarum Cavea! Espero que ainda esteja vivo, companheiro… estou indo lhe buscar.”' },
  { speaker: 'PROTAGONISTA', portrait: 'protagonista', mood: 'CELA DAS CORRENTES', bg: 'radial-gradient(circle at 50% 45%, #1d1f30, #07070c)', text: 'O brilho sumiu. À nossa frente, uma lobisomem de cabelos brancos como a neve estava acorrentada com uma coleira de ferro cravada de espinhos.' },
  { speaker: 'ZALIEL', portrait: 'zaliel', mood: 'DECEPCIONADO', text: '“Ela não deveria estar aqui. Estou procurando um companheiro de guerra. Solte-a. Precisamos seguir.”' },
  { speaker: 'MAYA', portrait: 'maya_branca', mood: 'FERAL', text: 'Faíscas brancas congelaram no ar quando removi a coleira. Ela me lançou contra a parede e falou baixo: “Não adianta querer correr… se você não sabe onde quer chegar.”' },
  { speaker: 'ZALIEL', portrait: 'zaliel', mood: 'SÉRIO', text: '“Você me convenceu. Agora vem com a gente. Temos que encontrar o Hank. Provavelmente ele sabe onde o prenderam.”' },
  { speaker: 'BIBLIOTECÁRIA', portrait: 'bibliotecaria', mood: 'NEUTRA', bg: 'radial-gradient(circle at 50% 40%, #162040, #070810)', text: '“Ele não me deu permissão para dizer em qual seção está… e também não me ordenou impedi-los de procurá-lo. Honestamente, não me importo nem um pouco com isso.”' },
  { speaker: 'ZALIEL', portrait: 'zaliel', mood: 'SÉRIO', text: '“Certo, Maya — agora que recuperou sua forma humana, tome essas adagas. E você, garoto: pegue este escudo, esta espada leve e estes selos de invocação.”' },
  { speaker: 'ZALIEL', portrait: 'zaliel', mood: 'AVISO', text: '“Quando encontrar o Hank, coloque o selo no chão e pingue sangue sobre ele. E se cair lá dentro, o selo vai puxar você de volta para cá. Espero que não morra.”' },
  { speaker: 'MAYA', portrait: 'maya', mood: 'CURIOSA', text: '“Depois… eu explico essa transformação. Boa sorte no corredor do meio, garoto.”' }
];

// ===== DIÁLOGOS DO HUB =====
const HUB_DIALOGUES = {
  bibliotecaria: [
    { speaker: 'BIBLIOTECÁRIA', portrait: 'bibliotecaria', mood: 'ENTEDIADA', text: '“Se fizer barulho demais no Corredor do Meio, os guardiões de tinta vão cuidar disso. Tente não sujar os tomos raros com sangue.”' },
    { speaker: 'BIBLIOTECÁRIA', portrait: 'bibliotecaria', mood: 'NEUTRA', text: '“Traga-me Pó de Tinta das alas e eu abrirei páginas do meu arquivo para fortalecer você.”' }
  ],
  zaliel: [
    { speaker: 'ZALIEL', portrait: 'zaliel', mood: 'SÉRIO', text: '“O corredor da direita está selado por magia antiga, mas o rastro do Hank leva direto para o Corredor do Meio. Use o Selo de Sangue [Q] quando os inimigos te cercarem.”' }
  ],
  maya: [
    { speaker: 'MAYA', portrait: 'maya', mood: 'CURIOSA', text: '“Quer saber da transformação? A coleira travava meu sangue no meio do caminho — nem humana, nem fera. Sem sangue fresco eu não conseguia voltar. Agora me mostra do que você é capaz lá dentro.”' }
  ]
};

const DEATH_DIALOGUES = [
  [
    { speaker: 'BIBLIOTECÁRIA', portrait: 'bibliotecaria', mood: 'DESDENHOSA', text: '“Ah. Voltou inteiro… quase. Zaliel realmente fez um bom trabalho nesses selos. Só evite sangrar no tapete.”' },
    { speaker: 'ZALIEL', portrait: 'zaliel', mood: 'SÉRIO', text: '“Vivo. Ótimo. Use o Pó de Tinta na bancada da elfa e tente de novo — Hank não vai se encontrar sozinho.”' }
  ],
  [
    { speaker: 'MAYA', portrait: 'maya', mood: 'CURIOSA', text: '“Sobreviveu a mais uma volta? Nada mal para um mortal com um escudo maior que a própria coragem.”' }
  ],
  [
    { speaker: 'BIBLIOTECÁRIA', portrait: 'bibliotecaria', mood: 'ENTEDIADA', text: '“O Arquivista-Mor aprecia persistência. Eu, pessoalmente, só aprecio silêncio.”' }
  ]
];

const HANK_INTRO_DIALOGUE = [
  { speaker: 'HANK', portrait: 'hank', mood: 'FURIOSO', text: '“MAIS UM DOS CÃES DA BIBLIOTECA?! Já falei praquela elfa maldita que eu não vou devolver a chave!”' },
  { speaker: 'PROTAGONISTA', portrait: 'protagonista', mood: 'ASSUSTADO', text: '“Espera! Eu não trabalho pra ela! O Zaliel me mandou te procurar!”' },
  { speaker: 'HANK', portrait: 'hank', mood: 'DESCONFIADO', text: '“Zaliel?! Aquele desgraçado sumiu há séculos! Você cheira a magia de sangue dele… truque barato! Mostra se esse escudinho aguenta o calor da forja!”' }
];

const HANK_VICTORY_DIALOGUE = [
  { speaker: 'HANK', portrait: 'hank', mood: 'EXAUSTO', text: '“Droga… tô enferrujado mesmo… vai lá, garoto. Acaba com isso.”' },
  { speaker: 'PROTAGONISTA', portrait: 'protagonista', mood: 'DETERMINADO', text: 'Ajoelhei-me, abri o pergaminho no chão e deixei meu sangue pingar sobre o desenho. “Eu disse que não sou inimigo. Sangina Mearma!”' },
  { speaker: 'ZALIEL', portrait: 'zaliel', mood: 'ALIVIADO', text: '“Você sempre foi cabeça-dura, anão. Ainda sabe forjar, ou só sabe quebrar estantes?”' },
  { speaker: 'HANK', portrait: 'hank', mood: 'SURPRESO', text: '“Zaliel… seu híbrido desgraçado. Você tá vivo mesmo! E você… Maya?! Escutem: levaram o nosso companheiro para o Arquivo Profundo, abaixo das raízes da Biblioteca.”' },
  { speaker: 'AVÔ', portrait: 'avo', mood: 'A LAREIRA', bg: 'radial-gradient(circle at 50% 60%, #4d2210, #0c0705)', text: '“Haha… e foi assim que vencemos o primeiro guardião do nosso caminho, meu neto. Mas o Arquivo Profundo guardava segredos bem piores…”' }
];

// ===== BÊNÇÃOS (PACTO DURANTE A RUN) =====
const BOON_SOURCES = {
  zaliel: {
    name: 'ZALIEL — ARCANISMO DE SANGUE',
    sub: 'PACTO CARMESIM',
    quote: '“Use meu sangue com sabedoria, garoto.”',
    color: '#e63946',
    boons: [
      {
        id: 'zal_blade',
        name: 'Lâmina do Arcanista',
        tag: 'ATAQUE',
        desc: 'Sua Espada Leve causa +35% de dano e aplica Hemorragia Arcana (dano extra ao longo do tempo).',
        stat: '+35% Dano da Espada + Sangramento',
        apply: (p) => { p.dmgMult += 0.35; p.bleed = true; }
      },
      {
        id: 'zal_seal',
        name: 'Círculo Voraz',
        tag: 'SELO DE SANGUE',
        desc: 'Seu Selo de Sangue [Q] fica 35% maior, causa +50% de dano e cura 6 de Vida ao explodir inimigos.',
        stat: '+50% Dano no Selo + Roubo de Vida',
        apply: (p) => { p.sealDmgMult += 0.5; p.sealRadiusMult += 0.35; p.sealHeal = (p.sealHeal || 0) + 6; }
      },
      {
        id: 'zal_pact',
        name: 'Pacto de Vitalidade',
        tag: 'SOBREVIVÊNCIA',
        desc: 'Recupera 35 de Vida agora e aumenta sua Vida Máxima em +25.',
        stat: '+25 Vida Máx. & Cura Imediata',
        apply: (p) => { p.maxHp += 25; p.hp = Math.min(p.maxHp, p.hp + 35); }
      }
    ]
  },
  maya: {
    name: 'MAYA — INSTINTO DA LUA BRANCA',
    sub: 'PACTO FERAL',
    quote: '“Velocidade mantém você vivo. Não hesite.”',
    color: '#9ad0ff',
    boons: [
      {
        id: 'maya_dash',
        name: 'Relâmpago Congelado',
        tag: 'DASH',
        desc: 'Seu Dash deixa faíscas brancas elétricas que causam 24 de dano a inimigos próximos.',
        stat: 'Dash Elétrico (24 Dano em Área)',
        apply: (p) => { p.sparkDash = true; p.dashCooldownMult *= 0.82; }
      },
      {
        id: 'maya_crit',
        name: 'Garras da Presa',
        tag: 'CRÍTICO',
        desc: 'Seus golpes ganham +25% de chance de Crítico (dobro de dano) e +15% de velocidade de movimento.',
        stat: '+25% Chance de Crítico & +15% Velocidade',
        apply: (p) => { p.critChance += 0.25; p.speed *= 1.15; }
      },
      {
        id: 'maya_frenzy',
        name: 'Fome Ancestral',
        tag: 'CADÊNCIA',
        desc: 'Ataques da Espada Leve ficam 25% mais rápidos e cada abate recupera 4 de Vida.',
        stat: '+25% Vel. Ataque & +4 Vida/Abate',
        apply: (p) => { p.attackSpeedMult *= 0.75; p.healOnKill += 4; }
      }
    ]
  },
  bibliotecaria: {
    name: 'BIBLIOTECÁRIA — TINTA & SILÊNCIO',
    sub: 'TOMO PROIBIDO',
    quote: '“Conhecimento pesa. Deixe que esmague seus inimigos.”',
    color: '#5f87ff',
    boons: [
      {
        id: 'lib_shield',
        name: 'Borrão de Ônix',
        tag: 'ESCUDO',
        desc: 'O golpe de Escudo [RMB] libera uma onda de tinta que desacelera inimigos e causa +40% de dano.',
        stat: 'Escudo +40% Dano & Lentidão',
        apply: (p) => { p.shieldDmgMult += 0.4; p.inkShield = true; }
      },
      {
        id: 'lib_mana',
        name: 'Margem Perfeita',
        tag: 'VIGOR ARCANO',
        desc: 'Regeneração de Vigor Arcano dobrada e o Selo de Sangue [Q] recarrega 35% mais rápido.',
        stat: '2x Regen Mana & -35% Recarga do Selo',
        apply: (p) => { p.manaRegen *= 2; p.sealCdMult *= 0.65; }
      },
      {
        id: 'lib_ink',
        name: 'Índice Proibido',
        tag: 'ARCANO',
        desc: 'Inimigos derrotados explodem em tinta causando 28 de dano em área e rendem +50% Pó de Tinta.',
        stat: 'Explosão de Tinta & +50% Pó de Tinta',
        apply: (p) => { p.inkExplode = true; p.inkBonus += 0.5; }
      }
    ]
  }
};

// ===== UPGRADES PERMANENTES (BANCADA DA BIBLIOTECÁRIA) =====
const HUB_UPGRADES = [
  { id: 'hp', name: 'Encadernação de Sangue', desc: '+20 de Vida Máxima permanente em todas as runs.', baseCost: 15, maxLvl: 4 },
  { id: 'dmg', name: 'Lâmina Afiada', desc: '+15% de Dano base na Espada e Escudo.', baseCost: 20, maxLvl: 4 },
  { id: 'seal', name: 'Tinta Carmesim', desc: '+20% de Dano no Selo de Sangue [Q].', baseCost: 20, maxLvl: 3 },
  { id: 'speed', name: 'Passos Silenciosos', desc: '+10% de Velocidade de Movimento permanente.', baseCost: 15, maxLvl: 3 }
];
