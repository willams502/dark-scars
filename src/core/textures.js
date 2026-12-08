// Geração procedural de texturas no estilo gótico (cenários, efeitos, inimigos)
import { W, H, TILE } from './constants.js';
import { generatePlayerSpritesheet } from './playerSprites.js';

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  const c = tex.getContext();
  draw(c, w, h);
  tex.refresh();
  return tex;
}

function gothicArch(c, x, y, w, h) {
  // arco ogival (ponta)
  c.beginPath();
  c.moveTo(x, y + h);
  c.lineTo(x, y + w * 0.6);
  c.quadraticCurveTo(x, y, x + w / 2, y - w * 0.15);
  c.quadraticCurveTo(x + w, y, x + w, y + w * 0.6);
  c.lineTo(x + w, y + h);
  c.closePath();
}

export function generateTextures(scene) {
  // ---------- EFEITOS ----------
  canvas(scene, 'glow', 256, 256, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.45)');
    g.addColorStop(0.6, 'rgba(255,255,255,0.1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  canvas(scene, 'dot', 16, 16, (c) => {
    const g = c.createRadialGradient(8, 8, 0, 8, 8, 8);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 16, 16);
  });
  canvas(scene, 'spark', 24, 4, (c) => {
    const g = c.createLinearGradient(0, 0, 24, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)');
    c.fillStyle = g; c.fillRect(0, 0, 24, 4);
  });
  canvas(scene, 'pixel', 4, 4, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 4, 4); });
  canvas(scene, 'page', 14, 18, (c) => {
    c.fillStyle = '#d9cba6'; c.fillRect(0, 0, 14, 18);
    c.fillStyle = 'rgba(40,20,20,0.6)';
    for (let i = 3; i < 16; i += 3) c.fillRect(2, i, 10, 1);
  });

  // golpe de espada (meia-lua)
  canvas(scene, 'slash', 180, 140, (c, w, h) => {
    c.translate(30, h / 2);
    for (let i = 0; i < 14; i++) {
      const t = i / 14;
      c.beginPath();
      c.ellipse(0, 0, 130 - t * 30, 62 - t * 12, 0, -Math.PI / 2.1, Math.PI / 2.1);
      c.strokeStyle = `rgba(255,${200 - t * 160},${200 - t * 170},${0.08 + (1 - t) * 0.12})`;
      c.lineWidth = 14 - t * 8;
      c.stroke();
    }
    c.beginPath();
    c.ellipse(0, 0, 128, 60, 0, -Math.PI / 2.2, Math.PI / 2.2);
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 3; c.stroke();
  });

  // anel de choque
  canvas(scene, 'ring', 128, 128, (c) => {
    c.beginPath(); c.arc(64, 64, 58, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 6; c.stroke();
  });

  // círculo arcano de sangue (visto de lado, achatado)
  canvas(scene, 'circle_arcane', 320, 96, (c, w, h) => {
    c.translate(w / 2, h / 2); c.scale(1, 0.3);
    c.strokeStyle = 'rgba(255,60,70,1)'; c.shadowColor = '#ff2030'; c.shadowBlur = 12;
    c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 150, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 118, 0, Math.PI * 2); c.stroke();
    c.beginPath();
    for (let i = 0; i <= 5; i++) {
      const a = (i * 2 * Math.PI * 2) / 5 - Math.PI / 2;
      const x = Math.cos(a) * 118, y = Math.sin(a) * 118;
      i === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.stroke();
    c.font = 'bold 22px serif'; c.fillStyle = 'rgba(255,90,90,1)';
    const runes = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈ';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      c.save(); c.translate(Math.cos(a) * 134, Math.sin(a) * 134); c.rotate(a + Math.PI / 2);
      c.fillText(runes[i], -7, 8); c.restore();
    }
  });

  // portal (oval vertical)
  canvas(scene, 'portal', 160, 260, (c, w, h) => {
    for (let i = 12; i >= 0; i--) {
      const t = i / 12;
      c.beginPath(); c.ellipse(w / 2, h / 2, 30 + t * 48, 70 + t * 58, 0, 0, Math.PI * 2);
      c.fillStyle = `rgba(${200 + t * 55},${30 + (1 - t) * 200},${50 + (1 - t) * 190},${0.12 + (1 - t) * 0.08})`;
      c.fill();
    }
    c.beginPath(); c.ellipse(w / 2, h / 2, 26, 66, 0, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,240,240,0.9)'; c.fill();
  });

  // vinheta
  canvas(scene, 'vignette', W, H, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.72);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.85)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });

  // ---------- PROJÉTEIS / PICKUPS ----------
  canvas(scene, 'rune', 28, 28, (c) => {
    c.shadowColor = '#7fb0ff'; c.shadowBlur = 10;
    c.strokeStyle = '#cfe0ff'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(14, 3); c.lineTo(24, 14); c.lineTo(14, 25); c.lineTo(4, 14); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(14, 8); c.lineTo(14, 20); c.moveTo(9, 13); c.lineTo(19, 13); c.stroke();
  });
  canvas(scene, 'bloodorb', 36, 36, (c) => {
    const g = c.createRadialGradient(18, 18, 2, 18, 18, 18);
    g.addColorStop(0, '#fff0f0'); g.addColorStop(0.3, '#ff3346'); g.addColorStop(0.7, 'rgba(140,0,20,0.8)'); g.addColorStop(1, 'rgba(80,0,10,0)');
    c.fillStyle = g; c.fillRect(0, 0, 36, 36);
  });
  canvas(scene, 'heart', 24, 22, (c) => {
    c.fillStyle = '#d0202f'; c.shadowColor = '#ff3346'; c.shadowBlur = 6;
    c.beginPath(); c.moveTo(12, 20);
    c.bezierCurveTo(-4, 9, 4, -2, 12, 6); c.bezierCurveTo(20, -2, 28, 9, 12, 20); c.fill();
  });
  canvas(scene, 'manashard', 18, 26, (c) => {
    c.fillStyle = '#6aa2ff'; c.shadowColor = '#9cc4ff'; c.shadowBlur = 8;
    c.beginPath(); c.moveTo(9, 1); c.lineTo(17, 13); c.lineTo(9, 25); c.lineTo(1, 13); c.closePath(); c.fill();
  });
  canvas(scene, 'firewave', 48, 90, (c, w, h) => {
    const g = c.createLinearGradient(0, h, 0, 0);
    g.addColorStop(0, 'rgba(255,240,180,1)'); g.addColorStop(0.35, 'rgba(255,140,40,0.9)'); g.addColorStop(1, 'rgba(160,20,0,0)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(0, h); c.quadraticCurveTo(10, h * 0.4, w / 2, 0); c.quadraticCurveTo(w - 10, h * 0.4, w, h); c.fill();
  });
  canvas(scene, 'warn_circle', 120, 40, (c, w, h) => {
    c.beginPath(); c.ellipse(w / 2, h / 2, w / 2 - 3, h / 2 - 3, 0, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,90,20,0.25)'; c.fill();
    c.strokeStyle = 'rgba(255,170,60,0.9)'; c.lineWidth = 3; c.stroke();
  });

  // ---------- INIMIGOS ----------
  // Mancha de Tinta
  canvas(scene, 'ink', 72, 52, (c, w, h) => {
    const r = rng(7);
    c.fillStyle = '#07050b';
    c.beginPath(); c.moveTo(4, h);
    for (let i = 0; i <= 10; i++) {
      const x = 4 + (i / 10) * (w - 8);
      const y = h - 12 - Math.sin((i / 10) * Math.PI) * 34 - r() * 6;
      c.lineTo(x, y);
    }
    c.lineTo(w - 4, h); c.closePath(); c.fill();
    for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(8 + r() * (w - 16), h - 3, 4 + r() * 4, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = 'rgba(120,60,160,0.5)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#ff2a3a'; c.shadowColor = '#ff2a3a'; c.shadowBlur = 8;
    c.beginPath(); c.ellipse(26, 24, 5, 3, -0.3, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(44, 24, 5, 3, 0.3, 0, Math.PI * 2); c.fill();
  });

  // Tomo Sentinela
  canvas(scene, 'tome', 70, 56, (c, w, h) => {
    c.fillStyle = '#2a1018'; c.fillRect(6, 8, 58, 42);
    c.fillStyle = '#4a1a24'; c.fillRect(8, 10, 54, 38);
    c.fillStyle = '#e4d4b0'; c.fillRect(10, 46, 50, 4);
    c.strokeStyle = '#a8894a'; c.lineWidth = 3; c.strokeRect(12, 14, 46, 30);
    c.fillStyle = '#6b6f78'; c.fillRect(2, 22, 10, 14); c.fillRect(58, 22, 10, 14);
    c.fillStyle = '#9cc4ff'; c.shadowColor = '#9cc4ff'; c.shadowBlur = 12;
    c.beginPath(); c.arc(35, 29, 7, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#0a0a20'; c.shadowBlur = 0; c.beginPath(); c.ellipse(35, 29, 2, 6, 0, 0, Math.PI * 2); c.fill();
  });

  // Escriba Oco (armadura de bronze com pena-lança)
  canvas(scene, 'scribe', 90, 110, (c) => {
    c.fillStyle = '#3b2a17';
    c.fillRect(30, 70, 10, 38); c.fillRect(46, 70, 10, 38);
    const g = c.createLinearGradient(20, 0, 70, 0);
    g.addColorStop(0, '#5a3d1c'); g.addColorStop(0.5, '#b8873e'); g.addColorStop(1, '#4a3216');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(24, 34); c.lineTo(64, 34); c.lineTo(60, 76); c.lineTo(28, 76); c.closePath(); c.fill();
    c.beginPath(); c.arc(44, 22, 14, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#120c08'; c.fillRect(36, 18, 16, 5);
    c.fillStyle = '#ffb347'; c.shadowColor = '#ffb347'; c.shadowBlur = 8; c.fillRect(39, 19, 4, 3); c.fillRect(46, 19, 4, 3);
    c.shadowBlur = 0;
    c.fillStyle = '#8a6a3a'; c.fillRect(18, 36, 8, 26); c.fillRect(62, 36, 8, 26);
    // pena-lança
    c.strokeStyle = '#2b1c10'; c.lineWidth = 4; c.beginPath(); c.moveTo(60, 56); c.lineTo(90, 40); c.stroke();
    c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(70, 50); c.quadraticCurveTo(84, 30, 90, 38); c.quadraticCurveTo(84, 46, 70, 50); c.fill();
  });

  // ---------- CENÁRIO ----------
  makeTilesets(scene);
  makeProps(scene);
  makeBackgrounds(scene);
  generatePlayerSpritesheet(scene);
}

function makeTilesets(scene) {
  const themes = {
    library: { top: '#4a3f52', fill: '#231c2a', alt: '#2a2232', mortar: '#140f18', plat: '#4b2e1c', moss: null },
    cell: { top: '#3c3a3a', fill: '#1d1b1d', alt: '#242224', mortar: '#0e0d0e', plat: '#3a2a1e', moss: '#2f3a2a' },
    clearing: { top: '#2c2a1e', fill: '#1a1612', alt: '#201b16', mortar: '#0f0c0a', plat: '#3d2b1d', moss: '#4a4a26' },
    arena: { top: '#514656', fill: '#271f2c', alt: '#2e2534', mortar: '#150f19', plat: '#4b2e1c', moss: null },
  };
  for (const [name, p] of Object.entries(themes)) {
    canvas(scene, 'tiles_' + name, TILE * 4, TILE, (c) => {
      const r = rng(name.length * 31);
      const T = TILE;
      // 0: topo
      // 1: preenchimento
      // 2: preenchimento alternativo
      for (let f = 0; f < 3; f++) {
        const ox = f * T;
        c.fillStyle = f === 2 ? p.alt : p.fill; c.fillRect(ox, 0, T, T);
        // blocos de pedra
        c.fillStyle = p.mortar;
        c.fillRect(ox, T / 2 - 1, T, 2);
        c.fillRect(ox + (f === 1 ? T / 2 : 6), 0, 2, T / 2);
        c.fillRect(ox + (f === 1 ? 10 : T / 2 + 6), T / 2, 2, T / 2);
        for (let i = 0; i < 18; i++) {
          c.fillStyle = `rgba(255,255,255,${r() * 0.05})`;
          c.fillRect(ox + r() * T, r() * T, 2 + r() * 3, 1 + r() * 2);
        }
        if (f === 0) {
          c.fillStyle = p.top; c.fillRect(ox, 0, T, 7);
          c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(ox, 0, T, 2);
          if (p.moss) {
            c.fillStyle = p.moss;
            for (let i = 0; i < 8; i++) c.fillRect(ox + r() * T, 0, 3 + r() * 4, 3 + r() * 6);
          }
        }
      }
      // 3: plataforma de madeira / estante
      const ox = 3 * T;
      c.fillStyle = p.plat; c.fillRect(ox, 0, T, 12);
      c.fillStyle = 'rgba(255,220,160,0.18)'; c.fillRect(ox, 0, T, 2);
      c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(ox, 10, T, 2); c.fillRect(ox + T - 2, 0, 2, 12);
      c.fillStyle = '#7a6a4a'; c.fillRect(ox + 4, 4, 3, 3); c.fillRect(ox + T - 9, 4, 3, 3);
    });
  }
}

function makeProps(scene) {
  // estante gigante de livros
  canvas(scene, 'bookshelf', 200, 360, (c, w, h) => {
    const r = rng(42);
    c.fillStyle = '#1d110c'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2e1a10'; c.fillRect(6, 0, w - 12, h);
    const shelves = 6, sh = h / shelves;
    for (let s = 0; s < shelves; s++) {
      let x = 12;
      while (x < w - 16) {
        const bw = 7 + r() * 10, bh = sh * (0.55 + r() * 0.35);
        const hue = [['#4a1520'], ['#1f2a4a'], ['#2f3a1e'], ['#4a3a1a'], ['#2a1a3a'], ['#3a2a20']][Math.floor(r() * 6)][0];
        c.fillStyle = hue; c.fillRect(x, s * sh + sh - 8 - bh, bw, bh);
        c.fillStyle = 'rgba(214,178,110,0.35)'; c.fillRect(x + 1, s * sh + sh - 8 - bh + 6, bw - 2, 2);
        if (r() < 0.1) { x += bw + 6; continue; }
        x += bw + 1;
      }
      c.fillStyle = '#3e2414'; c.fillRect(0, s * sh + sh - 8, w, 8);
      c.fillStyle = 'rgba(255,200,140,0.12)'; c.fillRect(0, s * sh + sh - 8, w, 2);
    }
    c.fillStyle = '#140b08'; c.fillRect(0, 0, 8, h); c.fillRect(w - 8, 0, 8, h);
  });

  // pilar gótico
  canvas(scene, 'pillar', 70, 480, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#120e16'); g.addColorStop(0.45, '#3d3444'); g.addColorStop(1, '#0e0a12');
    c.fillStyle = g; c.fillRect(8, 0, w - 16, h);
    c.fillStyle = 'rgba(0,0,0,0.35)';
    for (let i = 16; i < w - 16; i += 10) c.fillRect(i, 0, 2, h);
    c.fillStyle = '#2a2230'; c.fillRect(0, h - 30, w, 30); c.fillRect(0, 0, w, 24);
    c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(0, h - 30, w, 3); c.fillRect(0, 21, w, 3);
  });

  // vitral gótico
  canvas(scene, 'window', 140, 300, (c, w, h) => {
    gothicArch(c, 10, 40, w - 20, h - 50);
    c.fillStyle = '#0b0710'; c.fill();
    c.save(); c.clip();
    const cols = ['#5a0f1a', '#1a2a5a', '#6a4a10', '#2a0f3a', '#8a1a20'];
    const r = rng(9);
    for (let y = 30; y < h; y += 22) for (let x = 10; x < w; x += 20) {
      c.fillStyle = cols[Math.floor(r() * cols.length)]; c.globalAlpha = 0.55 + r() * 0.4;
      c.fillRect(x + 1, y + 1, 18, 20);
    }
    c.globalAlpha = 1;
    c.strokeStyle = '#0b0710'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(w / 2, 20); c.lineTo(w / 2, h); c.moveTo(10, 160); c.lineTo(w - 10, 160); c.stroke();
    c.beginPath(); c.arc(w / 2, 100, 26, 0, Math.PI * 2); c.stroke();
    c.restore();
    gothicArch(c, 10, 40, w - 20, h - 50);
    c.strokeStyle = '#2a2230'; c.lineWidth = 8; c.stroke();
  });

  // candelabro
  canvas(scene, 'candelabra', 60, 120, (c) => {
    c.fillStyle = '#5a4a2a';
    c.fillRect(28, 30, 4, 80); c.fillRect(18, 108, 24, 6);
    c.fillRect(8, 40, 44, 4); c.fillRect(8, 26, 4, 16); c.fillRect(48, 26, 4, 16);
    c.fillStyle = '#e8dcc0'; c.fillRect(7, 14, 6, 14); c.fillRect(27, 8, 6, 22); c.fillRect(47, 14, 6, 14);
    c.fillStyle = '#ffcf70'; c.shadowColor = '#ffb040'; c.shadowBlur = 10;
    for (const [x, y] of [[10, 8], [30, 2], [50, 8]]) { c.beginPath(); c.ellipse(x, y + 2, 3, 6, 0, 0, Math.PI * 2); c.fill(); }
  });

  // tocha de parede
  canvas(scene, 'torch', 30, 70, (c) => {
    c.fillStyle = '#3a2a1a'; c.fillRect(12, 26, 6, 40);
    c.fillStyle = '#5a5050'; c.fillRect(6, 22, 18, 8);
    c.fillStyle = '#ff9a3a'; c.shadowColor = '#ff7a1a'; c.shadowBlur = 14;
    c.beginPath(); c.moveTo(15, 0); c.quadraticCurveTo(26, 14, 15, 24); c.quadraticCurveTo(4, 14, 15, 0); c.fill();
    c.fillStyle = '#fff0b0'; c.beginPath(); c.ellipse(15, 16, 4, 6, 0, 0, Math.PI * 2); c.fill();
  });

  // porta gótica
  canvas(scene, 'door', 140, 220, (c, w, h) => {
    gothicArch(c, 0, 40, w, h - 40);
    c.fillStyle = '#1a1018'; c.fill();
    gothicArch(c, 12, 52, w - 24, h - 52);
    c.fillStyle = '#04020a'; c.fill();
    gothicArch(c, 0, 40, w, h - 40);
    c.strokeStyle = '#4a3c50'; c.lineWidth = 6; c.stroke();
    c.strokeStyle = '#6a5a70'; c.lineWidth = 2; c.stroke();
  });
  canvas(scene, 'door_iron', 140, 220, (c, w, h) => {
    gothicArch(c, 0, 40, w, h - 40);
    c.fillStyle = '#2a2428'; c.fill(); c.save(); c.clip();
    c.fillStyle = '#3d3438';
    for (let x = 6; x < w; x += 22) c.fillRect(x, 0, 16, h);
    c.fillStyle = '#151012'; c.fillRect(0, 90, w, 10); c.fillRect(0, 170, w, 10);
    c.fillStyle = '#8a7a6a'; for (let x = 12; x < w; x += 22) { c.fillRect(x, 92, 4, 4); c.fillRect(x, 172, 4, 4); }
    c.restore();
    gothicArch(c, 0, 40, w, h - 40); c.strokeStyle = '#151012'; c.lineWidth = 8; c.stroke();
  });

  // correntes penduradas
  canvas(scene, 'chain', 16, 200, (c, w, h) => {
    c.strokeStyle = '#5b5550'; c.lineWidth = 3;
    for (let y = 0; y < h; y += 14) {
      c.beginPath(); c.ellipse(8, y + 7, y % 28 ? 2 : 5, 7, 0, 0, Math.PI * 2); c.stroke();
    }
  });

  // árvore morta
  canvas(scene, 'deadtree', 260, 380, (c, w, h) => {
    const r = rng(77);
    c.strokeStyle = '#08060a'; c.lineCap = 'round';
    function branch(x, y, len, ang, wdt, depth) {
      if (depth <= 0 || wdt < 1) return;
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      c.lineWidth = wdt; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
      const n = 2 + Math.floor(r() * 2);
      for (let i = 0; i < n; i++) branch(x2, y2, len * (0.6 + r() * 0.2), ang + (r() - 0.5) * 1.3, wdt * 0.62, depth - 1);
    }
    branch(w / 2, h, 120, -Math.PI / 2, 22, 7);
  });

  // mesa da bibliotecária
  canvas(scene, 'desk', 260, 110, (c, w, h) => {
    c.fillStyle = '#0d0a10'; c.fillRect(10, 20, w - 20, h - 20);
    c.fillStyle = '#1e1824'; c.fillRect(0, 10, w, 18);
    c.fillStyle = 'rgba(214,178,110,0.25)'; c.fillRect(0, 10, w, 2);
    c.strokeStyle = '#3a2a4a'; c.lineWidth = 2;
    for (let x = 30; x < w - 30; x += 50) { c.beginPath(); c.moveTo(x, 34); c.lineTo(x + 20, h - 10); c.stroke(); }
    c.fillStyle = '#4a1520'; c.fillRect(30, 0, 40, 12); c.fillStyle = '#1f2a4a'; c.fillRect(74, 2, 30, 10);
    c.fillStyle = '#d9cba6'; c.fillRect(150, 4, 50, 7);
    c.fillStyle = '#e8dcc0'; c.fillRect(214, -0, 4, 10);
  });

  // bigorna quebrada
  canvas(scene, 'anvil', 130, 70, (c) => {
    c.fillStyle = '#25212a';
    c.beginPath(); c.moveTo(0, 10); c.lineTo(100, 10); c.lineTo(128, 0); c.lineTo(110, 26); c.lineTo(80, 30);
    c.lineTo(90, 70); c.lineTo(30, 70); c.lineTo(40, 30); c.lineTo(10, 26); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(0, 10, 100, 3);
    c.strokeStyle = '#ff8a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(60, 12); c.lineTo(54, 36); c.lineTo(62, 54); c.stroke();
  });

  // pilha de livros queimando (chama arcana azul)
  canvas(scene, 'bookpile', 120, 60, (c) => {
    const r = rng(5);
    for (let i = 0; i < 9; i++) {
      c.fillStyle = ['#3a1018', '#1a2040', '#3a2a10'][i % 3];
      c.save(); c.translate(10 + r() * 90, 40 + r() * 14); c.rotate((r() - 0.5) * 0.6); c.fillRect(-18, -6, 36, 12); c.restore();
    }
  });

  // cratera / terra rachada
  canvas(scene, 'crater', 220, 40, (c, w, h) => {
    c.fillStyle = '#050305';
    c.beginPath(); c.ellipse(w / 2, 6, w / 2 - 4, 18, 0, 0, Math.PI); c.fill();
    c.strokeStyle = '#ff5a2a'; c.globalAlpha = 0.6; c.lineWidth = 2;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(w / 2, 4); c.lineTo(20 + i * 36, 4 + Math.random() * 20); c.stroke(); }
  });

  // grilhões na parede da cela
  canvas(scene, 'shackles', 220, 200, (c) => {
    c.strokeStyle = '#4b4540'; c.lineWidth = 4;
    for (const [x1, x2] of [[0, 60], [220, 160]]) {
      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        const x = x1 + (x2 - x1) * t, y = 30 + Math.sin(t * Math.PI) * 30;
        c.beginPath(); c.ellipse(x, y, 6, 4, 0, 0, Math.PI * 2); c.stroke();
      }
    }
    c.fillStyle = '#3a3430'; c.fillRect(0, 20, 10, 20); c.fillRect(210, 20, 10, 20);
  });
}

function makeBackgrounds(scene) {
  // ----- CÉU -----
  canvas(scene, 'sky_blood', W, H, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#07040a'); g.addColorStop(0.55, '#2a0a14'); g.addColorStop(1, '#4a1a12');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(255,220,220,${r() * 0.5})`; c.fillRect(r() * w, r() * h * 0.6, 1.5, 1.5); }
    // lua de sangue
    const mx = w * 0.72, my = h * 0.28;
    const mg = c.createRadialGradient(mx, my, 40, mx, my, 260);
    mg.addColorStop(0, 'rgba(200,40,40,0.55)'); mg.addColorStop(1, 'rgba(120,0,0,0)');
    c.fillStyle = mg; c.fillRect(0, 0, w, h);
    c.fillStyle = '#b8323a'; c.beginPath(); c.arc(mx, my, 92, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(90,10,20,0.35)';
    for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(mx - 60 + r() * 120, my - 60 + r() * 120, 8 + r() * 18, 0, Math.PI * 2); c.fill(); }
    // nuvens
    for (let i = 0; i < 40; i++) {
      c.fillStyle = `rgba(20,8,14,${0.4 + r() * 0.4})`;
      c.beginPath(); c.ellipse(r() * w, h * 0.15 + r() * h * 0.45, 80 + r() * 160, 14 + r() * 26, 0, 0, Math.PI * 2); c.fill();
    }
  });

  // ----- CASTELO / MONTANHAS AO LONGE (repetível) -----
  canvas(scene, 'far_castle', W, H, (c, w, h) => {
    const r = rng(11);
    c.fillStyle = '#12070d';
    c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= w; x += 40) c.lineTo(x, h * 0.62 + Math.sin(x * 0.01) * 30 + r() * 20);
    c.lineTo(w, h); c.fill();
    // castelo gótico
    const cx = w * 0.3;
    c.fillStyle = '#0c050a';
    const towers = [[-180, 160, 26], [-120, 230, 34], [-60, 300, 40], [0, 360, 48], [60, 280, 38], [120, 210, 30], [180, 150, 24]];
    for (const [dx, th, tw] of towers) {
      const x = cx + dx, y = h * 0.62 - th;
      c.fillRect(x - tw / 2, y, tw, th + 40);
      c.beginPath(); c.moveTo(x - tw / 2 - 4, y); c.lineTo(x, y - tw * 1.6); c.lineTo(x + tw / 2 + 4, y); c.fill();
      c.fillStyle = 'rgba(255,140,60,0.7)';
      for (let k = 0; k < 3; k++) if (r() < 0.6) c.fillRect(x - 2, y + 20 + k * 40, 4, 8);
      c.fillStyle = '#0c050a';
    }
    c.fillRect(cx - 200, h * 0.62 - 60, 400, 100);
  });

  canvas(scene, 'mid_trees', W, H, (c, w, h) => {
    const r = rng(21);
    c.fillStyle = '#0a0508';
    c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= w; x += 20) c.lineTo(x, h * 0.78 + Math.sin(x * 0.02) * 10 + r() * 8);
    c.lineTo(w, h); c.fill();
    c.strokeStyle = '#0a0508'; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const x = r() * w, base = h * 0.8;
      c.lineWidth = 6 + r() * 6; c.beginPath(); c.moveTo(x, base); c.lineTo(x + (r() - 0.5) * 20, base - 160 - r() * 120); c.stroke();
      for (let b = 0; b < 4; b++) {
        const by = base - 60 - r() * 160;
        c.lineWidth = 2 + r() * 2; c.beginPath(); c.moveTo(x, by); c.lineTo(x + (r() - 0.5) * 140, by - 30 - r() * 60); c.stroke();
      }
    }
  });

  // ----- MASMORRA -----
  canvas(scene, 'bg_cell', W, H, (c, w, h) => {
    c.fillStyle = '#0c0a0d'; c.fillRect(0, 0, w, h);
    const r = rng(13);
    for (let y = 0; y < h; y += 34) {
      const off = (y / 34) % 2 ? 0 : 40;
      for (let x = -40; x < w; x += 80) {
        const v = 16 + Math.floor(r() * 10);
        c.fillStyle = `rgb(${v},${v - 2},${v + 2})`;
        c.fillRect(x + off + 2, y + 2, 76, 30);
      }
    }
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(0,0,0,0.7)'); g.addColorStop(0.5, 'rgba(0,0,0,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0.75)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    // goteiras / musgo
    c.fillStyle = 'rgba(60,80,50,0.25)';
    for (let i = 0; i < 30; i++) c.fillRect(r() * w, r() * h * 0.4, 2, 20 + r() * 80);
  });

  // ----- BIBLIOTECA: fundo distante (arcos e estantes infinitas) -----
  canvas(scene, 'bg_library_far', W, H, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#05040a'); g.addColorStop(0.6, '#140c1c'); g.addColorStop(1, '#1c0e16');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const r = rng(17);
    for (let i = 0; i < 5; i++) {
      const x = i * (w / 5) + 20, aw = w / 5 - 40;
      gothicArch(c, x, h * 0.18, aw, h);
      c.fillStyle = '#0d0912'; c.fill();
      c.save(); gothicArch(c, x + 10, h * 0.22, aw - 20, h); c.clip();
      for (let y = h * 0.2; y < h; y += 26) {
        for (let bx = x; bx < x + aw; bx += 5) {
          c.fillStyle = `rgba(${60 + r() * 60},${20 + r() * 30},${40 + r() * 50},0.35)`;
          c.fillRect(bx, y, 4, 20 - r() * 6);
        }
        c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(x, y + 20, aw, 6);
      }
      c.restore();
    }
    const fog = c.createLinearGradient(0, h * 0.5, 0, h);
    fog.addColorStop(0, 'rgba(40,20,50,0)'); fog.addColorStop(1, 'rgba(60,30,60,0.45)');
    c.fillStyle = fog; c.fillRect(0, 0, w, h);
  });

  canvas(scene, 'bg_library_mid', W, H, (c, w, h) => {
    // colunata com arcos em silhueta
    c.fillStyle = '#08060c';
    const step = 320;
    for (let x = 0; x <= w; x += step) {
      c.fillRect(x - 26, 0, 52, h);
      c.beginPath(); c.moveTo(x + 26, h * 0.32);
      c.quadraticCurveTo(x + step / 2, h * 0.02, x + step - 26, h * 0.32);
      c.lineTo(x + step - 26, 0); c.lineTo(x + 26, 0); c.fill();
    }
    c.fillRect(0, 0, w, 30);
    // lustres pendurados
    c.strokeStyle = '#08060c'; c.lineWidth = 2;
    for (let x = step / 2; x < w; x += step) {
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h * 0.2); c.stroke();
      c.fillStyle = '#08060c'; c.fillRect(x - 40, h * 0.2, 80, 6);
      c.fillStyle = 'rgba(255,190,90,0.85)';
      for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(x + k * 18, h * 0.2 - 6, 3, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#08060c';
    }
  });
}
