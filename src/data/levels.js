// Definição das fases (grade de tiles construída por código)
// Legenda: '#' pedra sólida | '=' plataforma atravessável
// Entidades/objetos são listados à parte com coordenadas em tiles.

const ROWS = 18;

function grid(w) {
  const g = [];
  for (let y = 0; y < ROWS; y++) g.push(new Array(w).fill(' '));
  const api = {
    w, h: ROWS, cells: g,
    rect(x1, y1, x2, y2, ch = '#') {
      for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) if (g[y] && x >= 0 && x < w) g[y][x] = ch;
      return api;
    },
    clear(x1, y1, x2, y2) { return api.rect(x1, y1, x2, y2, ' '); },
    floor(row = 15) { return api.rect(0, row, w - 1, ROWS - 1); },
    walls() { api.rect(0, 0, 0, ROWS - 1); api.rect(w - 1, 0, w - 1, ROWS - 1); return api; },
  };
  return api;
}

// ------------------------------------------------------------------ PRÓLOGO: CLAREIRA (975)
function clearing() {
  const g = grid(74).floor(15).walls();
  g.rect(16, 14, 25, 14).rect(18, 13, 22, 13);
  g.rect(30, 13, 36, 14).rect(31, 12, 35, 12);
  g.rect(26, 10, 28, 10, '=');
  g.rect(43, 14, 45, 14);
  return {
    grid: g,
    theme: 'clearing',
    bg: 'outdoor',
    music: 'clearing',
    ambient: 'sulfur',
    player: [4, 14],
    decor: [
      { type: 'deadtree', x: 9, y: 15, scale: 1.1 },
      { type: 'deadtree', x: 27, y: 15, scale: 0.8, flip: true },
      { type: 'deadtree', x: 49, y: 15, scale: 1.2 },
      { type: 'deadtree', x: 67, y: 15, scale: 0.9, flip: true },
    ],
    marks: { crater: [60, 15] },
  };
}

// ------------------------------------------------------------------ PRÓLOGO: CELA DAS CORRENTES
function cell() {
  const g = grid(36).floor(15).walls();
  g.rect(0, 0, 35, 1).rect(1, 0, 1, 17).rect(34, 0, 34, 17);
  g.rect(12, 11, 14, 11, '=').rect(22, 11, 24, 11, '=');
  return {
    grid: g,
    theme: 'cell',
    bg: 'cell',
    music: 'clearing',
    ambient: 'drip',
    player: [5, 14],
    decor: [
      { type: 'torch', x: 8, y: 9 }, { type: 'torch', x: 28, y: 9 },
      { type: 'chain', x: 6, y: 2 }, { type: 'chain', x: 11, y: 2 }, { type: 'chain', x: 26, y: 2 }, { type: 'chain', x: 30, y: 2 },
      { type: 'shackles', x: 18, y: 9 },
    ],
    marks: { zaliel: [7, 15], maya: [18, 15], portal: [31, 15] },
  };
}

// ------------------------------------------------------------------ HUB: HALL DA BIBLIOTECA
function hall() {
  const g = grid(46).floor(15).walls();
  g.rect(3, 11, 6, 11, '=').rect(39, 11, 42, 11, '=');
  return {
    grid: g,
    theme: 'library',
    bg: 'library',
    music: 'hall',
    ambient: 'dust',
    player: [6, 14],
    decor: [
      { type: 'window', x: 5, y: 3 }, { type: 'window', x: 40, y: 3 },
      { type: 'pillar', x: 2, y: 15 }, { type: 'pillar', x: 16, y: 15 }, { type: 'pillar', x: 29, y: 15 }, { type: 'pillar', x: 43, y: 15 },
      { type: 'bookshelf', x: 4, y: 15 }, { type: 'bookshelf', x: 41, y: 15 },
      { type: 'candelabra', x: 15, y: 15 }, { type: 'candelabra', x: 30, y: 15 },
    ],
    marks: {
      doorLeft: [10, 15], doorMid: [23, 15], doorRight: [36, 15],
      desk: [17, 15], librarian: [17, 15], anvil: [33, 15],
    },
  };
}

// ------------------------------------------------------------------ ATO I: CORREDOR DO MEIO
function corridor() {
  const W = 172;
  const g = grid(W).floor(15).walls();
  // fosso 1
  g.clear(26, 15, 29, 17).rect(27, 12, 28, 12, '=');
  // seção elevada
  g.rect(34, 13, 50, 14).rect(38, 12, 46, 12);
  g.rect(52, 10, 56, 10, '=');
  // fosso 2 com plataformas
  g.clear(61, 15, 65, 17).rect(62, 12, 64, 12, '=');
  // sala do mini-boss (teto)
  g.rect(68, 0, 95, 3);
  g.rect(72, 10, 75, 10, '=').rect(87, 10, 90, 10, '=');
  // escalada
  g.rect(104, 12, 106, 12, '=');
  g.rect(108, 9, 113, 14);
  g.rect(110, 6, 111, 6, '=');
  // fosso 3
  g.clear(118, 15, 121, 17).rect(119, 11, 120, 11, '=');
  // plataformas finais
  g.rect(126, 11, 129, 11, '=').rect(140, 12, 143, 12, '=').rect(147, 13, 150, 14);
  g.rect(160, 0, 171, 3);
  return {
    grid: g,
    theme: 'library',
    bg: 'library',
    music: 'library',
    ambient: 'dust',
    player: [3, 14],
    enemies: [
      ['ink', 14, 14], ['ink', 22, 14], ['tome', 41, 8], ['ink', 47, 11], ['scribe', 58, 14],
      ['tome', 63, 8],
      ['scribe', 125, 14], ['ink', 129, 14], ['tome', 131, 7], ['tome', 115, 5],
      ['ink', 138, 14], ['ink', 142, 14], ['scribe', 152, 14], ['tome', 154, 8],
    ],
    golem: [86, 14],
    gates: { enter: 69, exit: 94, top: 4 },
    pickups: [['heart', 54, 9], ['mana', 110, 5], ['heart', 158, 14]],
    decor: [
      ...[6, 18, 32, 44, 56, 78, 100, 116, 134, 148].map((x) => ({ type: 'bookshelf', x, y: 15, back: true })),
      ...[12, 38, 66, 96, 122, 145, 163].map((x) => ({ type: 'pillar', x, y: 15 })),
      ...[9, 25, 50, 81, 103, 128, 155].map((x) => ({ type: 'candelabra', x, y: 15 })),
      { type: 'window', x: 30, y: 3 }, { type: 'window', x: 82, y: 4 }, { type: 'window', x: 136, y: 3 },
      { type: 'bookpile', x: 59, y: 15 }, { type: 'bookpile', x: 101, y: 15 },
    ],
    marks: {
      golemTrigger: 74, mayaEvent: [101, 15], zalielEvent: [136, 15], door: [166, 15],
      checkpoints: [[3, 15], [98, 15], [157, 15]],
    },
  };
}

// ------------------------------------------------------------------ ATO I: CÂMARA DOS ARQUIVOS SELADOS (BOSS)
function arena() {
  const g = grid(34).floor(15);
  g.rect(0, 0, 1, 17).rect(32, 0, 33, 17);
  return {
    grid: g,
    theme: 'arena',
    bg: 'library',
    music: 'boss',
    ambient: 'embers',
    player: [3, 14],
    decor: [
      { type: 'pillar', x: 2, y: 15, scale: 1.4 }, { type: 'pillar', x: 31, y: 15, scale: 1.4 },
      { type: 'pillar', x: 11, y: 15 }, { type: 'pillar', x: 23, y: 15 },
      { type: 'bookpile', x: 7, y: 15, fire: true }, { type: 'bookpile', x: 27, y: 15, fire: true },
      { type: 'bookpile', x: 16, y: 15, fire: true },
    ],
    marks: { hank: [21, 15], anvil: [21, 15], trigger: 8, sealedDoor: [17, 15] },
  };
}

export const LEVELS = { clearing, cell, hall, corridor, arena };
