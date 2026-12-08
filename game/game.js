// ============================================================================
// DARK SCARS — Motor Principal (Hades II-style Action Roguelike)
// ============================================================================

(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // UI Refs
  const titleScreen = document.getElementById('title-screen');
  const hud = document.getElementById('hud');
  const areaBanner = document.getElementById('area-banner');
  const areaBannerTitle = document.getElementById('area-banner-title');
  const areaBannerSub = document.getElementById('area-banner-sub');
  const hpFill = document.getElementById('hp-fill');
  const hpText = document.getElementById('hp-text');
  const manaFill = document.getElementById('mana-fill');
  const manaText = document.getElementById('mana-text');
  const inkCountEl = document.getElementById('ink-count');
  const runCountEl = document.getElementById('run-count');
  const roomIndicator = document.getElementById('room-indicator');
  const boonsBar = document.getElementById('boons-bar');
  const bossHud = document.getElementById('boss-hud');
  const bossNameEl = document.getElementById('boss-name');
  const bossFill = document.getElementById('boss-fill');
  const cdShieldEl = document.getElementById('cd-shield');
  const cdDashEl = document.getElementById('cd-dash');
  const cdSealEl = document.getElementById('cd-seal');
  const barkBox = document.getElementById('bark-box');
  const barkSpeaker = document.getElementById('bark-speaker');
  const barkText = document.getElementById('bark-text');
  const interactPrompt = document.getElementById('interact-prompt');
  const interactText = document.getElementById('interact-text');

  const dialogueOverlay = document.getElementById('dialogue-overlay');
  const dialogueSceneBg = document.getElementById('dialogue-scene-bg');
  const dialoguePortrait = document.getElementById('dialogue-portrait');
  const dialogueName = document.getElementById('dialogue-name');
  const dialogueMood = document.getElementById('dialogue-mood');
  const dialogueText = document.getElementById('dialogue-text');
  const btnSkipScene = document.getElementById('btn-skip-scene');

  const boonModal = document.getElementById('boon-modal');
  const boonSourceSub = document.getElementById('boon-source-sub');
  const boonSourceTitle = document.getElementById('boon-source-title');
  const boonQuote = document.getElementById('boon-quote');
  const boonCardsEl = document.getElementById('boon-cards');

  const upgradeModal = document.getElementById('upgrade-modal');
  const upgradeInkText = document.getElementById('upgrade-ink-text');
  const upgradeListEl = document.getElementById('upgrade-list');

  const victoryModal = document.getElementById('victory-modal');
  const victoryStats = document.getElementById('victory-stats');

  // Arena virtual (coordenadas do mundo)
  const ARENA = { w: 1120, h: 700, pad: 70 };

  // Estado persistente entre runs
  const meta = {
    ink: 0,
    runs: 1,
    deaths: 0,
    victories: 0,
    talkedLib: false,
    upgrades: { hp: 0, dmg: 0, seal: 0, speed: 0 }
  };

  // Estado da partida
  const state = {
    mode: 'title', // title | dialogue | hub | combat | boon | upgrade | victory
    roomIndex: 0,  // 0 = Hub, 1..4 = Corredor do Meio, 5 = Boss Hank
    totalRooms: 5,
    roomCleared: false,
    boonSpawned: false,
    boonCollected: false,
    boonSourceKey: 'zaliel',
    shake: 0,
    hitstop: 0,
    time: 0,
    barkTimer: 0,
    killsThisRun: 0,
    dialogueQueue: [],
    dialogueIndex: 0,
    dialogueCallback: null,
    canSkipDialogue: false
  };

  // Jogador
  let player = createPlayer();
  let enemies = [];
  let projectiles = [];
  let seals = [];
  let hazards = [];
  let slashes = [];
  let particles = [];
  let floatingTexts = [];
  let pillars = [];

  // Input
  const keys = {};
  const mouse = { x: 0, y: 0, worldX: ARENA.w / 2, worldY: ARENA.h / 2 };
  const camera = { x: ARENA.w / 2, y: ARENA.h / 2 };

  // NPCs do Hub
  const HUB_NPCS = [
    { id: 'bibliotecaria', name: 'Bibliotecária (Bancada)', x: ARENA.w / 2, y: 215, color: '#4f7cff', r: 22 },
    { id: 'zaliel', name: 'Zaliel', x: ARENA.w - 230, y: 360, color: '#d92638', r: 22 },
    { id: 'maya', name: 'Maya', x: 230, y: 360, color: '#d8e9ff', r: 22 }
  ];

  const HUB_DOOR = { x: ARENA.w / 2, y: 92, r: 54, label: 'Entrar no Corredor do Meio' };
  const NEXT_DOOR = { x: ARENA.w / 2, y: 88, r: 50, label: 'Avançar para a Próxima Câmara' };
  const BOON_ORB = { x: ARENA.w / 2, y: ARENA.h / 2, r: 28 };

  function createPlayer() {
    const baseHp = 100 + meta.upgrades.hp * 20;
    return {
      x: ARENA.w / 2,
      y: ARENA.h - 140,
      r: 18,
      angle: -Math.PI / 2,
      hp: baseHp,
      maxHp: baseHp,
      mana: 100,
      maxMana: 100,
      manaRegen: 14,
      speed: 265 * (1 + meta.upgrades.speed * 0.1),
      dmgMult: 1 + meta.upgrades.dmg * 0.15,
      shieldDmgMult: 1 + meta.upgrades.dmg * 0.15,
      sealDmgMult: 1 + meta.upgrades.seal * 0.2,
      sealRadiusMult: 1,
      sealCdMult: 1,
      dashCooldownMult: 1,
      attackSpeedMult: 1,
      critChance: 0.1,
      bleed: false,
      sparkDash: false,
      inkShield: false,
      inkExplode: false,
      inkBonus: 0,
      healOnKill: 0,
      sealHeal: 0,
      boons: [],

      // Cooldowns & timers
      attackCd: 0,
      comboStep: 0,
      comboTimer: 0,
      shieldCd: 0,
      shieldActive: 0,
      dashCd: 0,
      dashTime: 0,
      dashVx: 0,
      dashVy: 0,
      sealCd: 0,
      invuln: 0
    };
  }

  // ===== REDIMENSIONAMENTO =====
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // ===== UTILIDADES =====
  function dist(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  }
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function showBanner(title, sub) {
    areaBannerTitle.textContent = title;
    areaBannerSub.textContent = sub;
    areaBanner.classList.remove('hidden');
    areaBanner.style.animation = 'none';
    void areaBanner.offsetWidth;
    areaBanner.style.animation = '';
    setTimeout(() => areaBanner.classList.add('hidden'), 3200);
  }

  function showBark(speaker, text, duration = 3.2) {
    barkSpeaker.textContent = speaker + ':';
    barkText.textContent = text;
    barkBox.classList.remove('hidden');
    state.barkTimer = duration;
  }

  function addParticles(x, y, color, count = 10, speed = 130, life = 0.45, size = 4) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (0.3 + Math.random() * 0.8) * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        color,
        life,
        maxLife: life,
        size: size * (0.6 + Math.random() * 0.7)
      });
    }
  }

  function addFloatingText(x, y, text, color = '#fff', size = 16) {
    floatingTexts.push({ x, y, text, color, size, life: 0.75, maxLife: 0.75 });
  }

  // ===== DIÁLOGOS =====
  function startDialogue(lines, onFinish, canSkip = false) {
    state.mode = 'dialogue';
    state.dialogueQueue = lines;
    state.dialogueIndex = 0;
    state.dialogueCallback = onFinish;
    state.canSkipDialogue = canSkip;
    btnSkipScene.classList.toggle('hidden', !canSkip);
    dialogueOverlay.classList.remove('hidden');
    renderDialogueLine();
  }

  function renderDialogueLine() {
    const line = state.dialogueQueue[state.dialogueIndex];
    if (!line) {
      finishDialogue();
      return;
    }
    dialogueName.textContent = line.speaker;
    dialogueMood.textContent = line.mood || '';
    dialogueText.textContent = line.text;
    dialoguePortrait.innerHTML = PORTRAITS[line.portrait] || PORTRAITS.protagonista;
    if (line.bg) {
      dialogueSceneBg.style.background = line.bg;
    } else if (state.roomIndex === 0) {
      dialogueSceneBg.style.background = 'rgba(8, 7, 14, 0.35)';
    } else {
      dialogueSceneBg.style.background = 'rgba(8, 7, 14, 0.25)';
    }
    SFX.ui();
  }

  function advanceDialogue() {
    if (state.mode !== 'dialogue') return;
    state.dialogueIndex++;
    if (state.dialogueIndex >= state.dialogueQueue.length) {
      finishDialogue();
    } else {
      renderDialogueLine();
    }
  }

  function finishDialogue() {
    dialogueOverlay.classList.add('hidden');
    dialogueSceneBg.style.background = 'transparent';
    const cb = state.dialogueCallback;
    state.dialogueCallback = null;
    if (cb) cb();
  }

  dialogueOverlay.addEventListener('click', (e) => {
    if (e.target === btnSkipScene) return;
    advanceDialogue();
  });
  btnSkipScene.addEventListener('click', (e) => {
    e.stopPropagation();
    finishDialogue();
  });

  // ===== TRANSIÇÕES DE CENA / SALA =====
  function enterHub(showDeathReaction = false) {
    state.mode = 'hub';
    state.roomIndex = 0;
    state.roomCleared = true;
    enemies = [];
    projectiles = [];
    seals = [];
    hazards = [];
    slashes = [];
    pillars = [];
    player = createPlayer();
    player.x = ARENA.w / 2;
    player.y = ARENA.h - 150;

    titleScreen.classList.add('hidden');
    victoryModal.classList.add('hidden');
    bossHud.classList.add('hidden');
    hud.classList.remove('hidden');
    roomIndicator.textContent = 'HALL DA BIBLIOTECA';
    updateBoonsBar();
    showBanner('A BIBLIOTECA SEM FIM', 'SALÃO PRINCIPAL — HUB');

    if (showDeathReaction) {
      const idx = (meta.deaths - 1) % DEATH_DIALOGUES.length;
      startDialogue(DEATH_DIALOGUES[idx], () => { state.mode = 'hub'; });
    }
  }

  function startRun() {
    state.killsThisRun = 0;
    enterCombatRoom(1);
    showBark('Protagonista', '“Que tipo de coisas encontraremos dentro dessa biblioteca?”', 3.8);
  }

  function enterCombatRoom(roomNum) {
    state.mode = 'combat';
    state.roomIndex = roomNum;
    state.roomCleared = false;
    state.boonSpawned = false;
    state.boonCollected = false;
    enemies = [];
    projectiles = [];
    seals = [];
    hazards = [];
    slashes = [];

    player.x = ARENA.w / 2;
    player.y = ARENA.h - 110;
    player.invuln = 0.6;

    // Pilares decorativos / cobertura
    pillars = [
      { x: 260, y: 240, r: 28 },
      { x: ARENA.w - 260, y: 240, r: 28 },
      { x: 260, y: ARENA.h - 220, r: 28 },
      { x: ARENA.w - 260, y: ARENA.h - 220, r: 28 }
    ];

    if (roomNum < 5) {
      bossHud.classList.add('hidden');
      roomIndicator.textContent = `CORREDOR DO MEIO — CÂMARA ${roomNum}/${state.totalRooms}`;
      spawnRoomEnemies(roomNum);
      if (roomNum === 3) {
        showBanner('MINI-BOSS', 'O GUARDIÃO DO ÍNDICE');
        showBark('Protagonista', '“Uma estante ambulante?! A elfa disse guardiões de tinta, não isso!”', 3.5);
      } else if (roomNum === 4) {
        showBark('Protagonista', '“Marcas de machado nas estantes… Hank está logo à frente!”', 3.5);
      }
    } else {
      // CÂMARA 5: BOSS FIGHT CONTRA HANK
      roomIndicator.textContent = 'CÂMARA DOS ARQUIVOS SELADOS';
      spawnHankBoss();
      showBanner('CÂMARA DOS ARQUIVOS SELADOS', 'HANK — O FORJADOR ENCURRALADO');
      startDialogue(HANK_INTRO_DIALOGUE, () => {
        state.mode = 'combat';
        bossHud.classList.remove('hidden');
        bossNameEl.textContent = 'HANK — O FORJADOR ENCURRALADO';
      });
    }
  }

  // ===== SPAWN DE INIMIGOS =====
  function makeEnemy(type, x, y) {
    if (type === 'ink') {
      return { type, name: 'Mancha de Tinta', x, y, r: 16, hp: 46, maxHp: 46, speed: 125, dmg: 10, color: '#2b4480', cd: 0.9, state: 'chase', bleed: 0, slow: 0, inkReward: 4 };
    }
    if (type === 'tome') {
      return { type, name: 'Tomo Sentinela', x, y, r: 19, hp: 58, maxHp: 58, speed: 75, dmg: 12, color: '#7b4bb3', cd: 1.4, state: 'range', bleed: 0, slow: 0, inkReward: 6 };
    }
    if (type === 'scribe') {
      return { type, name: 'Escriba Oco', x, y, r: 20, hp: 82, maxHp: 82, speed: 105, dmg: 15, color: '#b58d52', cd: 1.2, state: 'lunge', windup: 0, vx: 0, vy: 0, bleed: 0, slow: 0, inkReward: 7 };
    }
    if (type === 'golem') {
      return { type, name: 'Guardião do Índice', x, y, r: 34, hp: 290, maxHp: 290, speed: 82, dmg: 20, color: '#8f6b47', cd: 1.6, state: 'boss', isMiniBoss: true, bleed: 0, slow: 0, inkReward: 20 };
    }
    return null;
  }

  function spawnRoomEnemies(roomNum) {
    const spots = [
      [300, 180], [ARENA.w - 300, 180], [560, 160],
      [200, 340], [ARENA.w - 200, 340], [420, 260], [700, 260]
    ];
    const layout = {
      1: ['ink', 'ink', 'ink', 'tome', 'tome'],
      2: ['ink', 'ink', 'tome', 'tome', 'scribe', 'scribe'],
      3: ['golem', 'tome', 'tome'],
      4: ['ink', 'ink', 'tome', 'tome', 'scribe', 'scribe', 'scribe']
    }[roomNum] || ['ink', 'tome'];

    layout.forEach((t, i) => {
      const [sx, sy] = spots[i % spots.length];
      enemies.push(makeEnemy(t, sx + (Math.random() * 40 - 20), sy + (Math.random() * 40 - 20)));
    });
  }

  function spawnHankBoss() {
    enemies.push({
      type: 'hank',
      name: 'Hank',
      x: ARENA.w / 2,
      y: 230,
      r: 32,
      hp: 580,
      maxHp: 580,
      speed: 118,
      dmg: 22,
      color: '#f08a24',
      cd: 1.3,
      phase: 1,
      action: 'chase',
      actionTimer: 0,
      vx: 0,
      vy: 0,
      bleed: 0,
      slow: 0,
      isBoss: true,
      inkReward: 40
    });
  }

  // ===== BÊNÇÃOS & UPGRADES =====
  function openBoonModal(sourceKey) {
    state.mode = 'boon';
    const src = BOON_SOURCES[sourceKey] || BOON_SOURCES.zaliel;
    boonSourceSub.textContent = src.sub;
    boonSourceTitle.textContent = src.name;
    boonSourceTitle.style.color = src.color;
    boonQuote.textContent = src.quote;
    boonCardsEl.innerHTML = '';

    src.boons.forEach((b) => {
      const card = document.createElement('div');
      card.className = 'boon-card';
      card.style.borderColor = src.color + '88';
      card.innerHTML = `
        <span class="boon-card-tag" style="color:${src.color}">${b.tag}</span>
        <h3>${b.name}</h3>
        <p>${b.desc}</p>
        <div class="boon-stat">${b.stat}</div>
      `;
      card.addEventListener('click', () => {
        b.apply(player);
        player.boons.push({ name: b.name, color: src.color });
        state.boonCollected = true;
        boonModal.classList.add('hidden');
        state.mode = 'combat';
        SFX.boon();
        updateBoonsBar();
        addParticles(player.x, player.y, src.color, 22, 170, 0.6, 5);
        showBark('Sistema', `Bênção adquirida: ${b.name}! Siga para o portal ao norte.`, 3);
      });
      boonCardsEl.appendChild(card);
    });

    boonModal.classList.remove('hidden');
  }

  function updateBoonsBar() {
    boonsBar.innerHTML = '';
    player.boons.forEach((b) => {
      const el = document.createElement('span');
      el.className = 'boon-badge';
      el.style.borderColor = b.color;
      el.textContent = b.name;
      boonsBar.appendChild(el);
    });
  }

  function openUpgradeModal() {
    state.mode = 'upgrade';
    renderUpgrades();
    upgradeModal.classList.remove('hidden');
  }

  function renderUpgrades() {
    upgradeInkText.textContent = meta.ink;
    upgradeListEl.innerHTML = '';
    HUB_UPGRADES.forEach((u) => {
      const lvl = meta.upgrades[u.id];
      const cost = u.baseCost * (lvl + 1);
      const maxed = lvl >= u.maxLvl;
      const row = document.createElement('div');
      row.className = 'upgrade-item';
      row.innerHTML = `
        <div class="upgrade-info">
          <h4>${u.name} <span style="color:#d6b26e;font-size:12px;">(Nv. ${lvl}/${u.maxLvl})</span></h4>
          <p>${u.desc}</p>
        </div>
        <button class="btn-buy" ${maxed || meta.ink < cost ? 'disabled' : ''}>
          ${maxed ? 'MÁXIMO' : `${cost} Tinta`}
        </button>
      `;
      const btn = row.querySelector('button');
      btn.addEventListener('click', () => {
        if (meta.ink >= cost && !maxed) {
          meta.ink -= cost;
          meta.upgrades[u.id]++;
          SFX.boon();
          // Atualiza stats no hub imediatamente
          const prevHpRatio = player.hp / player.maxHp;
          player = createPlayer();
          player.x = ARENA.w / 2;
          player.y = 285;
          player.hp = Math.round(player.maxHp * prevHpRatio);
          renderUpgrades();
        }
      });
      upgradeListEl.appendChild(row);
    });
  }

  document.getElementById('btn-close-upgrades').addEventListener('click', () => {
    upgradeModal.classList.add('hidden');
    state.mode = 'hub';
  });

  // ===== AÇÕES DE COMBATE =====
  function doSwordAttack() {
    if (player.attackCd > 0) return;
    player.comboStep = (player.comboStep % 3) + 1;
    player.comboTimer = 0.65;
    player.attackCd = (player.comboStep === 3 ? 0.34 : 0.22) * player.attackSpeedMult;

    const aim = Math.atan2(mouse.worldY - player.y, mouse.worldX - player.x);
    player.angle = aim;
    const range = player.comboStep === 3 ? 98 : 80;
    const arc = player.comboStep === 3 ? 1.55 : 1.25;
    const baseDmg = (player.comboStep === 3 ? 28 : 19) * player.dmgMult;

    slashes.push({
      x: player.x,
      y: player.y,
      angle: aim,
      radius: range,
      arc,
      life: 0.14,
      maxLife: 0.14,
      color: player.bleed ? '#ff4757' : '#e8eef7'
    });

    // Pequeno passo para frente
    player.x += Math.cos(aim) * 10;
    player.y += Math.sin(aim) * 10;
    SFX.sword();

    let hitAny = false;
    enemies.forEach((e) => {
      const d = dist(player.x, player.y, e.x, e.y);
      if (d <= range + e.r) {
        const aToE = Math.atan2(e.y - player.y, e.x - player.x);
        let diff = aToE - aim;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) <= arc * 0.65) {
          hitEnemy(e, baseDmg, Math.cos(aim) * 140, Math.sin(aim) * 140, player.bleed);
          hitAny = true;
        }
      }
    });
    if (hitAny) {
      state.shake = Math.max(state.shake, 4);
      state.hitstop = 0.025;
    }
  }

  function doShieldBash() {
    if (player.shieldCd > 0) return;
    player.shieldCd = 1.1;
    player.shieldActive = 0.4;
    const aim = Math.atan2(mouse.worldY - player.y, mouse.worldX - player.x);
    player.angle = aim;
    SFX.shield();

    slashes.push({
      x: player.x,
      y: player.y,
      angle: aim,
      radius: 86,
      arc: 1.9,
      life: 0.22,
      maxLife: 0.22,
      color: player.inkShield ? '#5f87ff' : '#d6b26e'
    });

    // Destrói projéteis próximos
    let blocked = 0;
    projectiles = projectiles.filter((p) => {
      if (dist(player.x, player.y, p.x, p.y) < 105) {
        addParticles(p.x, p.y, '#d6b26e', 6, 90, 0.3, 3);
        blocked++;
        return false;
      }
      return true;
    });
    if (blocked > 0) addFloatingText(player.x, player.y - 30, 'BLOQUEADO!', '#d6b26e', 14);

    // Empurra inimigos
    const dmg = 18 * player.shieldDmgMult;
    enemies.forEach((e) => {
      const d = dist(player.x, player.y, e.x, e.y);
      if (d <= 95 + e.r) {
        const a = Math.atan2(e.y - player.y, e.x - player.x);
        hitEnemy(e, dmg, Math.cos(a) * 290, Math.sin(a) * 290, false);
        if (player.inkShield) e.slow = 3.0;
      }
    });
  }

  function doDash() {
    if (player.dashCd > 0 || player.dashTime > 0) return;
    let dx = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
    let dy = (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) - (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0);
    if (dx === 0 && dy === 0) {
      dx = Math.cos(player.angle);
      dy = Math.sin(player.angle);
    } else {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }
    player.dashVx = dx * 720;
    player.dashVy = dy * 720;
    player.dashTime = 0.16;
    player.invuln = Math.max(player.invuln, 0.24);
    player.dashCd = 0.72 * player.dashCooldownMult;
    SFX.dash();
    addParticles(player.x, player.y, player.sparkDash ? '#dff3ff' : '#a8a2b8', 10, 120, 0.3, 4);

    if (player.sparkDash) {
      enemies.forEach((e) => {
        if (dist(player.x, player.y, e.x, e.y) < 120) {
          hitEnemy(e, 24, 0, 0, false);
          addParticles(e.x, e.y, '#ffffff', 8, 160, 0.35, 3);
        }
      });
    }
  }

  function doBloodSeal() {
    if (player.sealCd > 0 || player.mana < 30) return;
    player.mana -= 30;
    player.sealCd = 3.6 * player.sealCdMult;
    const d = Math.min(220, dist(player.x, player.y, mouse.worldX, mouse.worldY));
    const a = Math.atan2(mouse.worldY - player.y, mouse.worldX - player.x);
    const tx = clamp(player.x + Math.cos(a) * d, ARENA.pad + 40, ARENA.w - ARENA.pad - 40);
    const ty = clamp(player.y + Math.sin(a) * d, ARENA.pad + 40, ARENA.h - ARENA.pad - 40);

    seals.push({
      x: tx,
      y: ty,
      r: 86 * player.sealRadiusMult,
      timer: 1.1,
      maxTimer: 1.1,
      dmg: 54 * player.sealDmgMult
    });
    SFX.sealCast();
    addParticles(tx, ty, '#e63946', 14, 90, 0.5, 4);
  }

  function hitEnemy(e, rawDmg, kx, ky, applyBleed) {
    const isCrit = Math.random() < player.critChance;
    const dmg = Math.round(rawDmg * (isCrit ? 2 : 1));
    e.hp -= dmg;
    if (!e.isBoss) {
      e.x += kx * 0.08;
      e.y += ky * 0.08;
    }
    if (applyBleed) e.bleed = 3.0;
    if (isCrit) {
      SFX.crit();
      addFloatingText(e.x, e.y - e.r - 6, `${dmg}!`, '#ffd166', 20);
      addParticles(e.x, e.y, '#ffd166', 10, 160, 0.35, 4);
    } else {
      SFX.hit();
      addFloatingText(e.x, e.y - e.r - 4, `${dmg}`, '#fff', 15);
      addParticles(e.x, e.y, '#d92638', 6, 110, 0.3, 3);
    }
  }

  function damagePlayer(amount) {
    if (player.invuln > 0 || state.mode !== 'combat') return;
    if (player.shieldActive > 0) {
      amount = Math.round(amount * 0.25);
      addFloatingText(player.x, player.y - 28, 'ESCUDO!', '#d6b26e', 14);
    }
    player.hp -= amount;
    player.invuln = 0.65;
    state.shake = Math.max(state.shake, 9);
    SFX.hurt();
    addFloatingText(player.x, player.y - 24, `-${amount}`, '#ff4d5a', 17);
    addParticles(player.x, player.y, '#e63946', 12, 140, 0.4, 4);

    if (player.hp <= 0) {
      player.hp = 1;
      meta.deaths++;
      meta.runs++;
      SFX.sealBoom();
      addParticles(player.x, player.y, '#ff2a3c', 36, 260, 0.8, 6);
      enterHub(true);
    }
  }

  // ===== INTERAÇÃO [E] =====
  function getNearestInteractable() {
    if (state.mode === 'hub') {
      if (dist(player.x, player.y, HUB_DOOR.x, HUB_DOOR.y) < HUB_DOOR.r + 36) {
        return { type: 'start_run', label: HUB_DOOR.label };
      }
      for (const npc of HUB_NPCS) {
        if (dist(player.x, player.y, npc.x, npc.y) < 72) {
          const lbl = npc.id === 'bibliotecaria' && meta.talkedLib
            ? 'Abrir Bancada dos Tomos (Upgrades)'
            : `Falar com ${npc.name}`;
          return { type: 'npc', npc, label: lbl };
        }
      }
    } else if (state.mode === 'combat' && state.roomCleared) {
      if (state.boonSpawned && !state.boonCollected && dist(player.x, player.y, BOON_ORB.x, BOON_ORB.y) < 68) {
        return { type: 'boon', label: 'Receber Bênção Arcana' };
      }
      if (state.boonCollected && dist(player.x, player.y, NEXT_DOOR.x, NEXT_DOOR.y) < 78) {
        return { type: 'next_room', label: state.roomIndex === 4 ? 'Entrar na Câmara dos Arquivos Selados (BOSS)' : NEXT_DOOR.label };
      }
    }
    return null;
  }

  function handleInteract() {
    const target = getNearestInteractable();
    if (!target) return;
    if (target.type === 'start_run') {
      startRun();
    } else if (target.type === 'npc') {
      if (target.npc.id === 'bibliotecaria') {
        if (!meta.talkedLib) {
          meta.talkedLib = true;
          startDialogue(HUB_DIALOGUES.bibliotecaria, () => openUpgradeModal());
        } else {
          openUpgradeModal();
        }
      } else {
        startDialogue(HUB_DIALOGUES[target.npc.id], () => { state.mode = 'hub'; });
      }
    } else if (target.type === 'boon') {
      openBoonModal(state.boonSourceKey);
    } else if (target.type === 'next_room') {
      enterCombatRoom(state.roomIndex + 1);
    }
  }

  // ===== UPDATE PRINCIPAL =====
  function update(dt) {
    state.time += dt;
    if (state.barkTimer > 0) {
      state.barkTimer -= dt;
      if (state.barkTimer <= 0) barkBox.classList.add('hidden');
    }
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 28);

    if (state.mode !== 'hub' && state.mode !== 'combat') return;

    if (state.hitstop > 0) {
      state.hitstop -= dt;
      return;
    }

    // Cooldowns do jogador
    player.attackCd = Math.max(0, player.attackCd - dt);
    player.comboTimer = Math.max(0, player.comboTimer - dt);
    if (player.comboTimer <= 0) player.comboStep = 0;
    player.shieldCd = Math.max(0, player.shieldCd - dt);
    player.shieldActive = Math.max(0, player.shieldActive - dt);
    player.dashCd = Math.max(0, player.dashCd - dt);
    player.sealCd = Math.max(0, player.sealCd - dt);
    player.invuln = Math.max(0, player.invuln - dt);
    player.mana = Math.min(player.maxMana, player.mana + player.manaRegen * dt);

    // Movimento do jogador
    if (player.dashTime > 0) {
      player.dashTime -= dt;
      player.x += player.dashVx * dt;
      player.y += player.dashVy * dt;
    } else {
      let mx = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
      let my = (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) - (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0);
      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        player.x += (mx / len) * player.speed * dt;
        player.y += (my / len) * player.speed * dt;
        player.angle = Math.atan2(my, mx);
      }
    }

    // Limites da arena & pilares
    player.x = clamp(player.x, ARENA.pad + player.r, ARENA.w - ARENA.pad - player.r);
    player.y = clamp(player.y, ARENA.pad + player.r, ARENA.h - ARENA.pad - player.r);
    for (const p of pillars) {
      const d = dist(player.x, player.y, p.x, p.y);
      if (d < player.r + p.r && d > 0) {
        const push = player.r + p.r - d;
        player.x += ((player.x - p.x) / d) * push;
        player.y += ((player.y - p.y) / d) * push;
      }
    }

    // Câmera suave
    camera.x += (player.x - camera.x) * Math.min(1, dt * 8);
    camera.y += (player.y - camera.y) * Math.min(1, dt * 8);
    mouse.worldX = mouse.x - canvas.width / 2 + camera.x;
    mouse.worldY = mouse.y - canvas.height / 2 + camera.y;

    // Atualiza Selos de Sangue
    for (let i = seals.length - 1; i >= 0; i--) {
      const s = seals[i];
      s.timer -= dt;
      // Prende/desacelera inimigos dentro do selo
      enemies.forEach((e) => {
        if (dist(s.x, s.y, e.x, e.y) <= s.r + e.r) {
          e.slow = Math.max(e.slow, 0.35);
        }
      });
      if (s.timer <= 0) {
        SFX.sealBoom();
        state.shake = Math.max(state.shake, 10);
        addParticles(s.x, s.y, '#ff2a3c', 28, 220, 0.55, 5);
        let healed = false;
        enemies.forEach((e) => {
          if (dist(s.x, s.y, e.x, e.y) <= s.r + e.r) {
            hitEnemy(e, s.dmg, 0, 0, player.bleed);
            if (player.sealHeal > 0 && !healed) {
              player.hp = Math.min(player.maxHp, player.hp + player.sealHeal);
              healed = true;
            }
          }
        });
        seals.splice(i, 1);
      }
    }

    // Atualiza Perigos do Boss (Fissuras / Fagulhas)
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      h.timer -= dt;
      if (h.timer <= 0) {
        SFX.bossSlam();
        state.shake = Math.max(state.shake, 7);
        addParticles(h.x, h.y, '#ff9824', 18, 170, 0.45, 5);
        if (dist(player.x, player.y, h.x, h.y) <= h.r + player.r) {
          damagePlayer(h.dmg);
        }
        hazards.splice(i, 1);
      }
    }

    // Atualiza Inimigos
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.bleed > 0) {
        e.bleed -= dt;
        e.hp -= 12 * dt;
      }
      if (e.slow > 0) e.slow -= dt;
      const spd = e.speed * (e.slow > 0 ? 0.45 : 1);
      const dToP = dist(e.x, e.y, player.x, player.y);
      const aToP = Math.atan2(player.y - e.y, player.x - e.x);

      if (e.type === 'ink') {
        e.x += Math.cos(aToP) * spd * dt;
        e.y += Math.sin(aToP) * spd * dt;
      } else if (e.type === 'tome') {
        if (dToP > 240) {
          e.x += Math.cos(aToP) * spd * dt;
          e.y += Math.sin(aToP) * spd * dt;
        } else if (dToP < 150) {
          e.x -= Math.cos(aToP) * spd * dt;
          e.y -= Math.sin(aToP) * spd * dt;
        }
        e.cd -= dt;
        if (e.cd <= 0) {
          e.cd = 1.9;
          projectiles.push({ x: e.x, y: e.y, vx: Math.cos(aToP) * 260, vy: Math.sin(aToP) * 260, r: 7, dmg: e.dmg, color: '#b47aff', life: 3 });
        }
      } else if (e.type === 'scribe') {
        if (e.windup > 0) {
          e.windup -= dt;
          if (e.windup <= 0) {
            e.vx = Math.cos(aToP) * 420;
            e.vy = Math.sin(aToP) * 420;
            e.cd = 0.35;
          }
        } else if (e.cd > 0 && (e.vx !== 0 || e.vy !== 0)) {
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          e.cd -= dt;
          if (e.cd <= 0) { e.vx = 0; e.vy = 0; e.cd = 1.5; }
        } else {
          e.x += Math.cos(aToP) * spd * dt;
          e.y += Math.sin(aToP) * spd * dt;
          e.cd -= dt;
          if (e.cd <= 0 && dToP < 260) e.windup = 0.45;
        }
      } else if (e.type === 'golem') {
        e.x += Math.cos(aToP) * spd * dt;
        e.y += Math.sin(aToP) * spd * dt;
        e.cd -= dt;
        if (e.cd <= 0) {
          e.cd = 2.1;
          for (let k = 0; k < 8; k++) {
            const ang = (Math.PI * 2 / 8) * k + state.time;
            projectiles.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 220, vy: Math.sin(ang) * 220, r: 8, dmg: 14, color: '#d6b26e', life: 3 });
          }
        }
      } else if (e.type === 'hank') {
        updateHankAI(e, dt, dToP, aToP, spd);
      }

      e.x = clamp(e.x, ARENA.pad + e.r, ARENA.w - ARENA.pad - e.r);
      e.y = clamp(e.y, ARENA.pad + e.r, ARENA.h - ARENA.pad - e.r);

      if (dToP < e.r + player.r) {
        damagePlayer(e.dmg);
      }

      // Morte do inimigo
      if (e.hp <= 0) {
        const inkGain = Math.round(e.inkReward * (1 + player.inkBonus));
        meta.ink += inkGain;
        state.killsThisRun++;
        addParticles(e.x, e.y, e.color, 18, 160, 0.5, 5);
        addFloatingText(e.x, e.y - 16, `+${inkGain} Tinta`, '#6c8cff', 13);

        if (player.healOnKill > 0) {
          player.hp = Math.min(player.maxHp, player.hp + player.healOnKill);
        }
        if (player.inkExplode) {
          addParticles(e.x, e.y, '#4f7cff', 20, 200, 0.45, 5);
          enemies.forEach((other) => {
            if (other !== e && dist(e.x, e.y, other.x, other.y) < 120) {
              other.hp -= 28;
            }
          });
        }

        const wasHank = e.type === 'hank';
        enemies.splice(i, 1);
        if (wasHank) {
          onHankDefeated();
          return;
        }
      }
    }

    // Atualiza projéteis
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (dist(p.x, p.y, player.x, player.y) < p.r + player.r) {
        damagePlayer(p.dmg);
        projectiles.splice(i, 1);
        continue;
      }
      if (p.life <= 0 || p.x < ARENA.pad || p.x > ARENA.w - ARENA.pad || p.y < ARENA.pad || p.y > ARENA.h - ARENA.pad) {
        projectiles.splice(i, 1);
      }
    }

    // Verifica sala limpa
    if (state.mode === 'combat' && !state.roomCleared && enemies.length === 0 && state.roomIndex < 5) {
      state.roomCleared = true;
      state.boonSpawned = true;
      const keysSrc = ['zaliel', 'maya', 'bibliotecaria'];
      state.boonSourceKey = keysSrc[(state.roomIndex - 1) % keysSrc.length];
      SFX.boon();
      addParticles(BOON_ORB.x, BOON_ORB.y, '#d6b26e', 24, 150, 0.7, 5);
      showBark('Sistema', 'Câmara limpa! Aproxime-se do Orbe no centro e pressione [E] para receber uma Bênção.', 4);
    }

    // Atualiza efeitos visuais
    slashes = slashes.filter((s) => { s.life -= dt; return s.life > 0; });
    particles = particles.filter((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      return p.life > 0;
    });
    floatingTexts = floatingTexts.filter((f) => {
      f.y -= 36 * dt;
      f.life -= dt;
      return f.life > 0;
    });

    updateHUD();
  }

  function updateHankAI(hank, dt, dToP, aToP, spd) {
    // Transição de Fase 2
    if (hank.phase === 1 && hank.hp <= hank.maxHp * 0.5) {
      hank.phase = 2;
      state.shake = 14;
      SFX.bossSlam();
      showBark('Hank', '“Você sangra de verdade! Então mostra se aguenta o calor da forja!”', 3.5);
      addParticles(hank.x, hank.y, '#ff8c1a', 35, 240, 0.7, 6);
    }

    bossFill.style.width = Math.max(0, (hank.hp / hank.maxHp) * 100) + '%';

    if (hank.action === 'spin') {
      hank.actionTimer -= dt;
      hank.x += Math.cos(aToP) * (spd * 1.95) * dt;
      hank.y += Math.sin(aToP) * (spd * 1.95) * dt;
      if (Math.random() < 0.4) addParticles(hank.x, hank.y, '#ff9d2e', 2, 100, 0.25, 4);
      if (hank.actionTimer <= 0) {
        hank.action = 'chase';
        hank.cd = hank.phase === 2 ? 1.1 : 1.5;
      }
      return;
    }

    hank.x += Math.cos(aToP) * spd * dt;
    hank.y += Math.sin(aToP) * spd * dt;
    hank.cd -= dt;

    if (hank.cd <= 0) {
      const roll = Math.random();
      if (roll < 0.45) {
        // Golpe Sísmico (linha de explosões — tripla na Fase 2)
        const spreads = hank.phase === 2 ? [-0.35, 0, 0.35] : [0];
        spreads.forEach((off) => {
          for (let step = 1; step <= 4; step++) {
            const hx = clamp(hank.x + Math.cos(aToP + off) * (step * 78), ARENA.pad + 30, ARENA.w - ARENA.pad - 30);
            const hy = clamp(hank.y + Math.sin(aToP + off) * (step * 78), ARENA.pad + 30, ARENA.h - ARENA.pad - 30);
            hazards.push({ x: hx, y: hy, r: 44, dmg: 20, timer: 0.55 + step * 0.14, maxTimer: 0.55 + step * 0.14 });
          }
        });
        hank.cd = hank.phase === 2 ? 1.8 : 2.3;
      } else if (roll < 0.78) {
        // Giro de Ferro
        hank.action = 'spin';
        hank.actionTimer = 1.15;
        SFX.bossSlam();
      } else {
        // Chuva de Fagulhas
        const count = hank.phase === 2 ? 6 : 3;
        for (let k = 0; k < count; k++) {
          const hx = k === 0 ? player.x : ARENA.pad + 60 + Math.random() * (ARENA.w - ARENA.pad * 2 - 120);
          const hy = k === 0 ? player.y : ARENA.pad + 60 + Math.random() * (ARENA.h - ARENA.pad * 2 - 120);
          hazards.push({ x: hx, y: hy, r: 52, dmg: 22, timer: 0.95, maxTimer: 0.95 });
        }
        hank.cd = hank.phase === 2 ? 1.6 : 2.1;
      }
    }
  }

  function onHankDefeated() {
    bossHud.classList.add('hidden');
    meta.victories++;
    meta.ink += 50;
    SFX.boon();
    startDialogue(HANK_VICTORY_DIALOGUE, () => {
      state.mode = 'victory';
      victoryStats.innerHTML = `
        <span>Run #${meta.runs}</span>
        <span>•</span>
        <span>Inimigos derrotados: ${state.killsThisRun}</span>
        <span>•</span>
        <span>Pó de Tinta total: ${meta.ink}</span>
      `;
      victoryModal.classList.remove('hidden');
    });
  }

  function updateHUD() {
    hpFill.style.width = clamp((player.hp / player.maxHp) * 100, 0, 100) + '%';
    hpText.textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;
    manaFill.style.width = clamp((player.mana / player.maxMana) * 100, 0, 100) + '%';
    manaText.textContent = `${Math.floor(player.mana)} / ${player.maxMana}`;
    inkCountEl.textContent = meta.ink;
    runCountEl.textContent = meta.runs;

    cdShieldEl.style.height = clamp((player.shieldCd / 1.1) * 100, 0, 100) + '%';
    cdDashEl.style.height = clamp((player.dashCd / (0.72 * player.dashCooldownMult)) * 100, 0, 100) + '%';
    cdSealEl.style.height = clamp((player.sealCd / (3.6 * player.sealCdMult)) * 100, 0, 100) + '%';

    const inter = getNearestInteractable();
    if (inter) {
      interactText.textContent = inter.label;
      interactPrompt.classList.remove('hidden');
    } else {
      interactPrompt.classList.add('hidden');
    }
  }

  // ===== RENDERIZAÇÃO PIXEL ART =====
  function getHdSprite(key) {
    const img = PIXEL_SPRITES.png && PIXEL_SPRITES.png[key];
    return (img && img.complete && img.naturalWidth > 0) ? img : null;
  }

  function drawPixelSprite(img, x, y, flipX = false, scale = 1, bob = 0, tilt = 0) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y + bob));
    if (tilt) ctx.rotate(tilt);
    if (flipX) ctx.scale(-1, 1);
    const w = Math.round((img.naturalWidth || img.width) * scale);
    const h = Math.round((img.naturalHeight || img.height) * scale);
    ctx.drawImage(img, Math.round(-w / 2), Math.round(-h / 2), w, h);
    ctx.restore();
  }

  function drawCandelabra(x, y) {
    // Base pixel art do candelabro + chama tremulante
    ctx.fillStyle = '#8c703e';
    ctx.fillRect(x - 4, y - 6, 8, 14);
    ctx.fillRect(x - 10, y - 10, 20, 4);
    ctx.fillStyle = '#e8dfc5';
    ctx.fillRect(x - 9, y - 16, 4, 6);
    ctx.fillRect(x - 2, y - 18, 4, 8);
    ctx.fillRect(x + 5, y - 16, 4, 6);
    const flick = Math.sin(state.time * 14 + x) > 0 ? 1 : 0;
    ctx.fillStyle = '#ff9d2e';
    ctx.fillRect(x - 9, y - 20 - flick, 4, 4);
    ctx.fillRect(x - 2, y - 23 + flick, 4, 5);
    ctx.fillRect(x + 5, y - 20 - flick, 4, 4);
    ctx.fillStyle = 'rgba(255, 168, 60, 0.14)';
    ctx.beginPath();
    ctx.arc(x, y - 14, 34 + flick * 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function render() {
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#09080d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    const sx = Math.round((Math.random() - 0.5) * state.shake);
    const sy = Math.round((Math.random() - 0.5) * state.shake);
    ctx.translate(Math.round(canvas.width / 2 - camera.x + sx), Math.round(canvas.height / 2 - camera.y + sy));

    // Piso de pedra em tiles pixel art
    const floorTile = state.roomIndex === 0
      ? PIXEL_SPRITES.floorHub
      : (state.roomIndex === 5 ? PIXEL_SPRITES.floorBoss : PIXEL_SPRITES.floorCombat);

    for (let x = ARENA.pad; x < ARENA.w - ARENA.pad; x += 64) {
      for (let y = ARENA.pad; y < ARENA.h - ARENA.pad; y += 64) {
        const w = Math.min(64, ARENA.w - ARENA.pad - x);
        const h = Math.min(64, ARENA.h - ARENA.pad - y);
        ctx.drawImage(floorTile, 0, 0, w, h, x, y, w, h);
      }
    }

    // Estantes de livros pixel art ao longo da parede superior
    for (let x = ARENA.pad; x < ARENA.w - ARENA.pad - 32; x += 64) {
      if (Math.abs(x + 32 - ARENA.w / 2) < 80) continue; // espaço para o portal
      ctx.drawImage(PIXEL_SPRITES.bookshelf, x, ARENA.pad - 18);
    }

    // Moldura de pedra escura da sala
    ctx.strokeStyle = '#3a2d45';
    ctx.lineWidth = 12;
    ctx.strokeRect(ARENA.pad, ARENA.pad, ARENA.w - ARENA.pad * 2, ARENA.h - ARENA.pad * 2);
    ctx.strokeStyle = '#8c703e';
    ctx.lineWidth = 2;
    ctx.strokeRect(ARENA.pad + 6, ARENA.pad + 6, ARENA.w - ARENA.pad * 2 - 12, ARENA.h - ARENA.pad * 2 - 12);

    // Tapete central ornamentado
    ctx.fillStyle = state.roomIndex === 5 ? 'rgba(180, 60, 20, 0.22)' : 'rgba(160, 24, 42, 0.22)';
    ctx.fillRect(ARENA.w / 2 - 64, ARENA.pad + 10, 128, ARENA.h - ARENA.pad * 2 - 20);
    ctx.strokeStyle = 'rgba(214, 178, 110, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(ARENA.w / 2 - 58, ARENA.pad + 16, 116, ARENA.h - ARENA.pad * 2 - 32);

    // Candelabros pixel art nos cantos
    drawCandelabra(ARENA.pad + 44, ARENA.pad + 48);
    drawCandelabra(ARENA.w - ARENA.pad - 44, ARENA.pad + 48);
    drawCandelabra(ARENA.pad + 44, ARENA.h - ARENA.pad - 36);
    drawCandelabra(ARENA.w - ARENA.pad - 44, ARENA.h - ARENA.pad - 36);

    // Elementos específicos do Hub
    if (state.roomIndex === 0) {
      // Portão do Corredor do Meio
      drawDoor(HUB_DOOR.x, HUB_DOOR.y, '#d92638', 'CORREDOR DO MEIO');

      // NPCs em Pixel Art
      HUB_NPCS.forEach((npc) => {
        // Sombra no chão
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath();
        ctx.ellipse(npc.x, npc.y + 26, 18, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        const hd = getHdSprite(npc.id);
        const spr = hd || PIXEL_SPRITES[npc.id];
        const bob = Math.sin(state.time * 3 + npc.x) * 1.8;
        if (spr) drawPixelSprite(spr, npc.x, npc.y - (hd ? 12 : 0), false, hd ? 0.92 : 1.05, bob);

        ctx.fillStyle = '#f2ece4';
        ctx.font = 'bold 12px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText(npc.name, npc.x, npc.y - (hd ? 56 : 34));
      });

      // Bancada de pedra negra da Bibliotecária (na frente dela)
      ctx.fillStyle = '#0e0c14';
      ctx.strokeStyle = '#d6b26e';
      ctx.lineWidth = 2;
      ctx.fillRect(ARENA.w / 2 - 86, 238, 172, 28);
      ctx.strokeRect(ARENA.w / 2 - 86, 238, 172, 28);
      // Papéis & pena em pixel art na bancada
      ctx.fillStyle = '#e8dfc5';
      ctx.fillRect(ARENA.w / 2 - 60, 244, 18, 14);
      ctx.fillRect(ARENA.w / 2 + 34, 246, 22, 12);
      ctx.fillStyle = '#8c1d2e';
      ctx.fillRect(ARENA.w / 2 - 14, 243, 28, 16);
    } else {
      // Pilares pixel art
      pillars.forEach((p) => {
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(p.x - 26, p.y + 10, 52, 18);
        ctx.fillStyle = '#2a2438';
        ctx.fillRect(p.x - 24, p.y - 26, 48, 48);
        ctx.fillStyle = '#3f3652';
        ctx.fillRect(p.x - 28, p.y - 30, 56, 12);
        ctx.strokeStyle = '#8c703e';
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x - 24, p.y - 26, 48, 48);
      });

      // Orbe de Bênção
      if (state.boonSpawned && !state.boonCollected) {
        const pulse = 1 + Math.sin(state.time * 5) * 0.12;
        const col = BOON_SOURCES[state.boonSourceKey].color;
        ctx.beginPath();
        ctx.arc(BOON_ORB.x, BOON_ORB.y, BOON_ORB.r * pulse, 0, Math.PI * 2);
        ctx.fillStyle = col + '44';
        ctx.fill();
        ctx.fillStyle = col;
        ctx.fillRect(BOON_ORB.x - 10, BOON_ORB.y - 10, 20, 20);
        ctx.fillStyle = '#fff';
        ctx.fillRect(BOON_ORB.x - 4, BOON_ORB.y - 4, 8, 8);
        ctx.font = 'bold 12px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText('BÊNÇÃO [E]', BOON_ORB.x, BOON_ORB.y - 34);
      }

      // Portal para a próxima sala
      if (state.roomCleared && state.boonCollected && state.roomIndex < 5) {
        drawDoor(NEXT_DOOR.x, NEXT_DOOR.y, state.roomIndex === 4 ? '#f08a24' : '#4f7cff',
          state.roomIndex === 4 ? 'ARQUIVOS SELADOS (HANK)' : 'PRÓXIMA CÂMARA');
      }
    }

    // Selos de Sangue ativos no chão
    seals.forEach((s) => {
      const prog = 1 - s.timer / s.maxTimer;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.beginPath();
      ctx.arc(0, 0, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(217, 38, 56, ${0.15 + prog * 0.25})`;
      ctx.fill();
      ctx.strokeStyle = '#ff3b4d';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.rotate(state.time * 3);
      ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        const a = (Math.PI * 2 / 3) * k;
        const px = Math.cos(a) * s.r * 0.72;
        const py = Math.sin(a) * s.r * 0.72;
        k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    });

    // Perigos telegrafados (Hank)
    hazards.forEach((h) => {
      const prog = 1 - h.timer / h.maxTimer;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240, 138, 36, ${0.14 + prog * 0.35})`;
      ctx.fill();
      ctx.strokeStyle = '#ffae42';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r * prog, 0, Math.PI * 2);
      ctx.strokeStyle = '#fff0c2';
      ctx.stroke();
    });

    // Inimigos em Pixel Art
    const animFrame = Math.floor(state.time * 6) % 2;
    enemies.forEach((e) => {
      ctx.save();
      // Sombra
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + e.r * 0.75, e.r * 0.85, e.r * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();

      // Aura de status (sangramento / lentidão / fase 2 Hank)
      if (e.bleed > 0 || e.slow > 0 || (e.type === 'hank' && e.phase === 2)) {
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r + 6, 0, Math.PI * 2);
        ctx.strokeStyle = e.bleed > 0 ? '#ff3b4d' : (e.slow > 0 ? '#6c8cff' : '#ff9626');
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      const flip = player.x < e.x;
      if (e.type === 'ink') {
        drawPixelSprite(PIXEL_SPRITES.ink[animFrame], e.x, e.y, flip, 1);
      } else if (e.type === 'tome') {
        drawPixelSprite(PIXEL_SPRITES.tome[animFrame], e.x, e.y, flip, 1, Math.sin(state.time * 5 + e.x) * 4);
      } else if (e.type === 'scribe') {
        drawPixelSprite(PIXEL_SPRITES.scribe, e.x, e.y, flip, 1.15);
      } else if (e.type === 'golem') {
        const hdGolem = getHdSprite('golem');
        const gBob = Math.sin(state.time * 4 + e.x) * 2.5;
        drawPixelSprite(hdGolem || PIXEL_SPRITES.golem, e.x, e.y - (hdGolem ? 10 : 0), flip, hdGolem ? 0.95 : 1.15, gBob);
      } else if (e.type === 'hank') {
        const hdHank = getHdSprite('hank');
        const hSpr = hdHank || PIXEL_SPRITES.hank[animFrame];
        const hBob = Math.abs(Math.sin(state.time * 7)) * -4;
        ctx.save();
        ctx.translate(Math.round(e.x), Math.round(e.y - (hdHank ? 14 : 0) + hBob));
        if (e.action === 'spin') ctx.rotate(state.time * 16);
        if (flip && e.action !== 'spin') ctx.scale(-1, 1);
        const hw = Math.round((hSpr.naturalWidth || hSpr.width) * (hdHank ? 0.95 : 1));
        const hh = Math.round((hSpr.naturalHeight || hSpr.height) * (hdHank ? 0.95 : 1));
        ctx.drawImage(hSpr, Math.round(-hw / 2), Math.round(-hh / 2), hw, hh);
        ctx.restore();
      }

      // Barra de vida sobre inimigos comuns / mini-boss
      if (!e.isBoss) {
        const bw = e.r * 2.2;
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillRect(e.x - bw / 2, e.y - e.r - 16, bw, 5);
        ctx.fillStyle = '#e63946';
        ctx.fillRect(e.x - bw / 2, e.y - e.r - 16, bw * clamp(e.hp / e.maxHp, 0, 1), 5);
      }
      ctx.restore();
    });

    // Projéteis pixelados
    projectiles.forEach((p) => {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - p.r), Math.round(p.y - p.r), p.r * 2, p.r * 2);
      ctx.fillStyle = '#fff';
      ctx.fillRect(Math.round(p.x - p.r / 2), Math.round(p.y - p.r / 2), p.r, p.r);
    });

    // Jogador em Pixel Art
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 24, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (player.invuln > 0 && Math.floor(state.time * 20) % 2 === 0) ctx.globalAlpha = 0.55;
    const isMoving = keys['KeyW'] || keys['KeyA'] || keys['KeyS'] || keys['KeyD'] ||
      keys['ArrowUp'] || keys['ArrowDown'] || keys['ArrowLeft'] || keys['ArrowRight'];
    const pFrame = isMoving ? animFrame : 0;
    const pFlip = Math.cos(player.angle) < 0;
    const hdPlayer = getHdSprite('player');
    const pBob = isMoving ? Math.abs(Math.sin(state.time * 14)) * -5 : Math.sin(state.time * 3) * 1.2;
    const pTilt = isMoving ? Math.sin(state.time * 14) * 0.08 : 0;
    drawPixelSprite(hdPlayer || PIXEL_SPRITES.player[pFrame], player.x, player.y - (hdPlayer ? 12 : 0), pFlip, hdPlayer ? 0.92 : 1.05, pBob, pTilt);

    if (player.shieldActive > 0) {
      ctx.beginPath();
      ctx.arc(player.x, player.y, 28, player.angle - 1.1, player.angle + 1.1);
      ctx.strokeStyle = player.inkShield ? '#5f87ff' : '#ffd166';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.restore();

    // Cortes da Espada / Onda do Escudo
    slashes.forEach((s) => {
      const alpha = s.life / s.maxLife;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, s.radius, s.angle - s.arc / 2, s.angle + s.arc / 2);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.globalAlpha = alpha * 0.35;
      ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, s.radius, s.angle - s.arc / 2, s.angle + s.arc / 2);
      ctx.stroke();
      ctx.restore();
    });

    // Partículas quadradas (Pixel Art)
    particles.forEach((p) => {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      const sz = Math.max(2, Math.round(p.size * 1.4));
      ctx.fillRect(Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), sz, sz);
    });
    ctx.globalAlpha = 1;

    // Textos flutuantes
    floatingTexts.forEach((f) => {
      ctx.globalAlpha = clamp(f.life / f.maxLife, 0, 1);
      ctx.font = `bold ${f.size}px Segoe UI`;
      ctx.textAlign = 'center';
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    });
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  function drawDoor(x, y, color, label) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 36, 0, Math.PI * 2);
    ctx.fillStyle = color + '33';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px Segoe UI';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 54);
    ctx.restore();
  }

  // ===== EVENTOS DE INPUT =====
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (state.mode === 'dialogue') {
      if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        advanceDialogue();
      }
      return;
    }
    if (state.mode === 'hub' || state.mode === 'combat') {
      if (e.code === 'Space' || e.code === 'ShiftLeft') {
        e.preventDefault();
        doDash();
      } else if (e.code === 'KeyQ') {
        doBloodSeal();
      } else if (e.code === 'KeyJ') {
        doSwordAttack();
      } else if (e.code === 'KeyK') {
        doShieldBash();
      } else if (e.code === 'KeyE') {
        handleInteract();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  canvas.addEventListener('mousedown', (e) => {
    if (state.mode !== 'hub' && state.mode !== 'combat') return;
    if (e.button === 0) doSwordAttack();
    if (e.button === 2) doShieldBash();
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Botões da Tela de Título e Vitória
  document.getElementById('btn-start-story').addEventListener('click', () => {
    titleScreen.classList.add('hidden');
    startDialogue(PROLOGUE_DIALOGUE, () => enterHub(false), true);
  });

  document.getElementById('btn-start-hub').addEventListener('click', () => {
    enterHub(false);
  });

  document.getElementById('btn-continue-hub').addEventListener('click', () => {
    meta.runs++;
    enterHub(false);
  });

  // ===== GAME LOOP =====
  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
