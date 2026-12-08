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

  protagonista: `<img src="assets/portraits/protagonista.jpg" alt="Protagonista" />`,
  zaliel: `<img src="assets/portraits/zaliel.jpg" alt="Zaliel" />`,
  maya_branca: `<img src="assets/portraits/maya_branca.jpg" alt="Maya (Forma Feral)" />`,
  maya: `<img src="assets/portraits/maya.jpg" alt="Maya" />`,
  bibliotecaria: `<img src="assets/portraits/bibliotecaria.jpg" alt="Bibliotecária" />`,
  hank: `<img src="assets/portraits/hank.jpg" alt="Hank" />`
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
