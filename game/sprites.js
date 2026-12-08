// ============================================================================
// DARK SCARS — Motor de Sprites Pixel Art (Offscreen Canvas Pixel-Perfect)
// ============================================================================

const PIXEL_SPRITES = (() => {
  const cache = {};

  function buildSprite(key, grid, palette, scale = 3) {
    if (cache[key]) return cache[key];
    const h = grid.length;
    const w = grid[0].length;
    const c = document.createElement('canvas');
    c.width = w * scale;
    c.height = h * scale;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      const row = grid[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch !== '.' && palette[ch]) {
          g.fillStyle = palette[ch];
          g.fillRect(x * scale, y * scale, scale, scale);
        }
      }
    }
    cache[key] = c;
    return c;
  }

  // ===== PROTAGONISTA (Espada Leve + Escudo) — 16x16 =====
  const PAL_PLAYER = {
    h: '#2b1e1a', // cabelo
    s: '#d9ad8b', // pele
    e: '#18131a', // olhos
    c: '#393252', // tunica
    d: '#241f36', // sombra tunica
    l: '#6e4c36', // couro
    g: '#d6b26e', // ouro escudo
    b: '#7b8799', // aço escudo
    w: '#eef4ff'  // lâmina espada
  };
  const PLAYER_F1 = [
    '.....hhhhhh.....',
    '....hhhhhhhh....',
    '....hssssssh....',
    '....hsesessh....',
    '....hssssssh....',
    '...ddccccccdd...',
    '..bbdccclccdw...',
    '..bgdccclccdw...',
    '..bgdccccccdw...',
    '..bbddddddddw...',
    '....dccccccd....',
    '....dcllllcd....',
    '....ddd..ddd....',
    '....ddd..ddd....',
    '...lll....lll...',
    '................'
  ];
  const PLAYER_F2 = [
    '................',
    '.....hhhhhh.....',
    '....hhhhhhhh....',
    '....hssssssh....',
    '....hsesessh....',
    '....hssssssh....',
    '..bbdccclccdw...',
    '..bgdccclccdw...',
    '..bgdccccccdw...',
    '..bbddddddddw...',
    '....dccccccd....',
    '....dcllllcd....',
    '...ddd....ddd...',
    '...lll....lll...',
    '................',
    '................'
  ];

  // ===== ZALIEL (Arcanista Híbrido — 1 chifre preto/vermelho, cabelo vermelho, pele cinza) =====
  const PAL_ZALIEL = {
    k: '#16141a', // chifre preto
    t: '#ff2a3c', // ponta vermelha
    r: '#b81d2c', // cabelo vermelho
    s: '#9ea3ad', // pele cinzenta
    e: '#09080c', // olhos negros
    c: '#1d1624', // manto escuro
    a: '#991b2b', // detalhe carmesim
    g: '#d6b26e'  // grimorio/ouro
  };
  const ZALIEL_F1 = [
    '...t............',
    '...kk.rrrrrr....',
    '....krrrrrrrr...',
    '....rrrrrrrrr...',
    '....rsssssssr...',
    '....rsesesssr...',
    '....rsssssssr...',
    '...aaccccccaa...',
    '..ccaccccccaac..',
    '..ccaccggccaac..',
    '..ccaccccccaac..',
    '...ccccccccccc..',
    '...cccaaaaccc...',
    '...ccc....ccc...',
    '...kk......kk...',
    '................'
  ];

  // ===== MAYA (Forma Humana — cabelo preto pontas vermelhas, quimono preto) =====
  const PAL_MAYA = {
    h: '#16131c', // cabelo preto
    r: '#c92034', // pontas vermelhas
    s: '#a87654', // pele parda
    e: '#2e180d', // olhos castanhos
    c: '#1f1c29', // quimono
    g: '#6b647a', // faixa
    w: '#dce8f5'  // adagas
  };
  const MAYA_F1 = [
    '.....hhhhhh.....',
    '....hhhhhhhh....',
    '...hhsssssshh...',
    '...hhsesesshh...',
    '...hhsssssshh...',
    '...rhccccccrh...',
    '..wrhccggccrhw..',
    '..w..cccccc..w..',
    '....cccccccc....',
    '....ccggggcc....',
    '....cccccccc....',
    '....ccc..ccc....',
    '....ccc..ccc....',
    '....hh....hh....',
    '................',
    '................'
  ];

  // ===== BIBLIOTECÁRIA (Elfa Negra — coque branco + ossos, óculos dourados, manto azul) =====
  const PAL_LIB = {
    w: '#eef2f7', // cabelo branco
    o: '#dfd3bc', // ossos corvo
    s: '#2c2833', // pele ônix
    r: '#ff2942', // olhos rubi
    g: '#d6b26e', // óculos/broches dourados
    b: '#182959', // manto azul-escuro
    d: '#0f1a3b'  // sombra manto
  };
  const LIB_F1 = [
    '....ooowwooo....',
    '.....wwwwww.....',
    '....wwwwwwww....',
    '...swssssssws...',
    '...ssgrssrgss...',
    '....ssssssss....',
    '...bbddddddbb...',
    '..bbbgddddgbbb..',
    '..bbbbddddbbbb..',
    '..bbbbggggbbbb..',
    '..bbbbbbbbbbbb..',
    '..dbbbbbbbbbbd..',
    '..dbbbbbbbbbbd..',
    '...dddddddddd...',
    '................',
    '................'
  ];

  // ===== HANK (Anão Guerreiro — Boss) — 20x20 =====
  const PAL_HANK = {
    s: '#c98e6b', // pele
    b: '#6e361c', // barba
    d: '#4a2210', // sombra barba
    i: '#9aa4b2', // ferro anéis / elmo
    a: '#4b505e', // armadura
    f: '#ff9626', // runas de forja
    e: '#1a0f0a', // olhos
    w: '#ffd166'  // brilho martelo
  };
  const HANK_F1 = [
    '......iiiiiiii......',
    '.....iaaaaaaaai.....',
    '.....issssssssi.....',
    '.....isesessssi.....',
    '....bbssssssssbb....',
    '...bbbbbbbbbbbbbb...',
    '..aabbbibbbbibbbaa..',
    '..aafbbbbbbbbbbfaa..',
    '.iiiaafbbddbbfaawww.',
    '.iiiaaaabbbbaaaaffw.',
    '.aaiaaaaaaaaaaaaffw.',
    '..aaaaafaaaafaaaaa..',
    '..aaaaaaaaaaaaaaaa..',
    '...aaaaaiiiiaaaaa...',
    '...aaaaa....aaaaa...',
    '...iiiii....iiiii...',
    '....................',
    '....................'
  ];
  const HANK_F2 = [
    '....................',
    '......iiiiiiii......',
    '.....iaaaaaaaai.....',
    '.....issssssssi.....',
    '.....isesessssi.....',
    '....bbssssssssbb....',
    '...bbbbbbbbbbbbbb...',
    '..aabbbibbbbibbbaa..',
    '..aafbbbbbbbbbbfaa..',
    '.iiiaafbbddbbfaawww.',
    '.iiiaaaabbbbaaaaffw.',
    '..aaaaafaaaafaaaaa..',
    '..aaaaaaaaaaaaaaaa..',
    '..aaaaa......aaaaa..',
    '..iiiii......iiiii..',
    '....................',
    '....................',
    '....................'
  ];

  // ===== INIMIGOS PIXEL ART =====
  // 1. Mancha de Tinta
  const PAL_INK = { d: '#101930', m: '#264078', l: '#5680e9', e: '#ff4757' };
  const INK_F1 = [
    '................',
    '.....dddddd.....',
    '....dmmmmmmmd...',
    '...dmmlmmmlmmd..',
    '...dmmeemmeemd..',
    '..ddmmmmmmmmdd..',
    '..dmmmmmmmmmmmd.',
    '.ddmmdmmmmddmmd.',
    '.dddd..dd..dddd.',
    '................'
  ];
  const INK_F2 = [
    '................',
    '................',
    '....dddddddd....',
    '...dmmmmmmmmmd..',
    '..dmmleemmeelmd.',
    '..dmmmmmmmmmmmd.',
    '.ddmmmmmmmmmmmdd',
    '.dddd..ddd..dddd',
    '................',
    '................'
  ];

  // 2. Tomo Sentinela (Livro voador)
  const PAL_TOME = { c: '#4b2a75', l: '#8e5ce6', p: '#e8dfc5', g: '#d6b26e', e: '#ff3b5c' };
  const TOME_F1 = [
    '..cccc....cccc..',
    '.clllcc..cclllc.',
    '.clppccggccppl..',
    '.clppcggegcpllc.',
    '.clppccggccpllc.',
    '..cclccccccclcc.',
    '...ccc....ccc...',
    '................'
  ];
  const TOME_F2 = [
    '................',
    '..cccc....cccc..',
    '.clllccggcclllc.',
    '.clppcggegcpllc.',
    '.clppccggccpllc.',
    '.clllcccccccllc.',
    '..ccc......ccc..',
    '................'
  ];

  // 3. Escriba Oco (Armadura de bronze com lança)
  const PAL_SCRIBE = { b: '#a88048', d: '#5e4524', e: '#6c8cff', w: '#eef4ff', k: '#1c1824' };
  const SCRIBE_F1 = [
    '.....bbbbbb.....',
    '....bddddddbb...',
    '....bdekkedbb...',
    '.....bbbbbb.....',
    '...ddbbbbbbdd..w',
    '..bbdbbbbbbdwbw.',
    '..bbdbbbbbbdww..',
    '...ddbbbbbbdd...',
    '....bddddddbb...',
    '....bbb..bbb....',
    '....ddd..ddd....',
    '................'
  ];

  // 4. Guardião do Índice (Mini-Boss Golem)
  const PAL_GOLEM = { b: '#785a3a', d: '#3d2c1c', g: '#d6b26e', r: '#ff3b4d', p: '#dcd0b4' };
  const GOLEM_F1 = [
    '....bbbbbbbb....',
    '...bddddddddb...',
    '..bddggrrggddb..',
    '..bddddddddddb..',
    '.bbppppppppppbb.',
    'bbbpgbbbbbbgpbbb',
    'bbbppppppppppbbb',
    'bbdbbbbbbbbbbdbb',
    '.bdbbbbbbbbbbdb.',
    '..bbbbggggbbbb..',
    '..bbbb....bbbb..',
    '..dddd....dddd..'
  ];

  // ===== TILE DE ESTANTE DE LIVROS PIXEL ART (64x40) =====
  function buildBookshelfTile() {
    if (cache.bookshelf) return cache.bookshelf;
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 40;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    // Madeira escura
    g.fillStyle = '#261a26';
    g.fillRect(0, 0, 64, 40);
    g.fillStyle = '#3d2a3d';
    g.fillRect(0, 0, 64, 4);
    g.fillRect(0, 18, 64, 4);
    g.fillRect(0, 36, 64, 4);
    g.fillRect(0, 0, 4, 40);
    g.fillRect(60, 0, 4, 40);

    const bookColors = ['#8c1d2e', '#2c4a8c', '#8c6d2c', '#4a2c6e', '#26634d', '#6e3226'];
    // Prateleira superior e inferior
    [5, 23].forEach((sy, rowIdx) => {
      let bx = 5;
      let idx = rowIdx * 5;
      while (bx < 56) {
        const bw = 4 + ((idx * 3) % 4);
        const bh = 10 + ((idx * 2) % 3);
        g.fillStyle = bookColors[idx % bookColors.length];
        g.fillRect(bx, sy + (12 - bh), bw, bh);
        // Detalhe dourado na lombada
        g.fillStyle = '#d6b26e';
        g.fillRect(bx, sy + (12 - bh) + 2, bw, 1);
        bx += bw + 1;
        idx++;
      }
    });
    cache.bookshelf = c;
    return c;
  }

  // ===== TILE DE PISO DE PEDRA PIXEL ART (64x64) =====
  function buildFloorTile(variant = 'hub') {
    const key = 'floor_' + variant;
    if (cache[key]) return cache[key];
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;

    g.fillStyle = variant === 'boss' ? '#1a1216' : (variant === 'hub' ? '#171422' : '#13111c');
    g.fillRect(0, 0, 64, 64);

    // Blocos de pedra 32x32 com bordas pixeladas
    g.fillStyle = variant === 'boss' ? '#24181c' : '#1e1a2b';
    g.fillRect(2, 2, 28, 28);
    g.fillRect(34, 2, 28, 28);
    g.fillRect(2, 34, 28, 28);
    g.fillRect(34, 34, 28, 28);

    // Highlight sutil no topo esquerdo de cada bloco
    g.fillStyle = 'rgba(214, 178, 110, 0.08)';
    g.fillRect(2, 2, 28, 2);
    g.fillRect(34, 34, 28, 2);
    // Rachadura / textura pixelada
    g.fillStyle = 'rgba(0, 0, 0, 0.25)';
    g.fillRect(10, 12, 4, 2);
    g.fillRect(46, 48, 6, 2);
    g.fillRect(48, 46, 2, 4);

    cache[key] = c;
    return c;
  }

  // Carrega sprites PNG 32-bit transparentes de alta definição
  function loadPng(src) {
    const img = new Image();
    img.src = src;
    return img;
  }

  // Pré-gera todos os sprites
  return {
    png: {
      player: loadPng('assets/sprites/player.png'),
      zaliel: loadPng('assets/sprites/zaliel.png'),
      maya: loadPng('assets/sprites/maya.png'),
      bibliotecaria: loadPng('assets/sprites/bibliotecaria.png'),
      hank: loadPng('assets/sprites/hank.png'),
      golem: loadPng('assets/sprites/golem.png')
    },
    player: [
      buildSprite('p1', PLAYER_F1, PAL_PLAYER, 3),
      buildSprite('p2', PLAYER_F2, PAL_PLAYER, 3)
    ],
    zaliel: buildSprite('zal', ZALIEL_F1, PAL_ZALIEL, 3),
    maya: buildSprite('maya', MAYA_F1, PAL_MAYA, 3),
    bibliotecaria: buildSprite('lib', LIB_F1, PAL_LIB, 3),
    hank: [
      buildSprite('h1', HANK_F1, PAL_HANK, 4),
      buildSprite('h2', HANK_F2, PAL_HANK, 4)
    ],
    ink: [
      buildSprite('ink1', INK_F1, PAL_INK, 3),
      buildSprite('ink2', INK_F2, PAL_INK, 3)
    ],
    tome: [
      buildSprite('tome1', TOME_F1, PAL_TOME, 3),
      buildSprite('tome2', TOME_F2, PAL_TOME, 3)
    ],
    scribe: buildSprite('scribe', SCRIBE_F1, PAL_SCRIBE, 3),
    golem: buildSprite('golem', GOLEM_F1, PAL_GOLEM, 4),
    bookshelf: buildBookshelfTile(),
    floorHub: buildFloorTile('hub'),
    floorCombat: buildFloorTile('combat'),
    floorBoss: buildFloorTile('boss')
  };
})();
