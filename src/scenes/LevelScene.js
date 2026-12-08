import Phaser from 'phaser';
import { W, H, TILE, FONT } from '../core/constants.js';
import { Controls } from '../core/input.js';
import { SFX, playMusic } from '../core/audio.js';
import { State } from '../core/state.js';
import { LEVELS } from '../data/levels.js';
import { DIALOGUES } from '../data/dialogues.js';
import { Player } from '../entities/Player.js';
import { InkBlob, SentinelTome, HollowScribe, IndexGuardian, Hank } from '../entities/enemies.js';

export class LevelScene extends Phaser.Scene {
  constructor() { super('Level'); }

  init(data) {
    this.levelName = data?.level || 'clearing';
    this.fromDeath = !!data?.fromDeath;
    this.spawnOverride = data?.spawn || null;
  }

  create() {
    if (!this.scene.isActive('UI')) this.scene.launch('UI');
    this.ui = this.scene.get('UI');

    this.def = LEVELS[this.levelName]();
    this.grid = this.def.grid;
    this.worldW = this.grid.w * TILE;
    this.worldH = this.grid.h * TILE;

    this.physics.world.setBounds(0, 0, this.worldW, this.worldH + 200);
    this.cameras.main.setBounds(0, 0, this.worldW, this.worldH);
    this.cameras.main.fadeIn(500, 5, 3, 7);

    playMusic(this.def.music);
    this.controls = new Controls(this);

    // Grupos físicos
    this.solids = this.physics.add.staticGroup();
    this.platforms = this.physics.add.staticGroup();
    this.enemies = [];
    this.enemyProjectiles = [];
    this.playerProjectiles = [];
    this.pickups = [];
    this.interactables = [];
    this.activeBoss = null;
    this.checkpoint = null;

    this.buildBackground();
    this.buildTiles();
    this.buildDecor();
    this.buildAmbient();

    // Jogador
    const [px, py] = this.spawnOverride || this.def.player;
    this.player = new Player(this, px * TILE + TILE / 2, py * TILE);
    this.checkpoint = { x: this.player.x, y: this.player.y };

    this.physics.add.collider(this.player, this.solids);
    this.physics.add.collider(this.player, this.platforms, null, (pl, plat) => {
      if (pl.dropThrough > 0) return false;
      return pl.body.velocity.y >= 0 && pl.body.bottom <= plat.body.top + 14;
    });

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12, 0, 40);

    // Vinheta fixa na câmera
    this.add.image(W / 2, H / 2, 'vignette').setScrollFactor(0).setDepth(95).setAlpha(0.65);

    // Conteúdo específico de cada nível
    this.setupLevelScript();
  }

  // ========================================================================= FUNDO & TILES
  buildBackground() {
    this.parallax = [];
    const bg = this.def.bg;
    if (bg === 'outdoor') {
      this.add.image(W / 2, H / 2, 'sky_blood').setScrollFactor(0).setDepth(-30);
      this.parallax.push({ img: this.add.tileSprite(0, 0, W, H, 'far_castle').setOrigin(0).setScrollFactor(0).setDepth(-20), f: 0.15 });
      this.parallax.push({ img: this.add.tileSprite(0, 0, W, H, 'mid_trees').setOrigin(0).setScrollFactor(0).setDepth(-10), f: 0.35 });
    } else if (bg === 'cell') {
      this.parallax.push({ img: this.add.tileSprite(0, 0, W, H, 'bg_cell').setOrigin(0).setScrollFactor(0).setDepth(-20), f: 0.25 });
    } else {
      this.parallax.push({ img: this.add.tileSprite(0, 0, W, H, 'bg_library_far').setOrigin(0).setScrollFactor(0).setDepth(-25), f: 0.18 });
      this.parallax.push({ img: this.add.tileSprite(0, 0, W, H, 'bg_library_mid').setOrigin(0).setScrollFactor(0).setDepth(-15), f: 0.42 });
    }
  }

  buildTiles() {
    const tex = 'tiles_' + this.def.theme;
    // Fatiar a textura em 4 quadros (0=topo, 1=fill, 2=alt, 3=plat)
    const t = this.textures.get(tex);
    if (!t.has('0')) {
      for (let i = 0; i < 4; i++) t.add(String(i), 0, i * TILE, 0, TILE, TILE);
    }
    const g = this.grid.cells;
    for (let y = 0; y < this.grid.h; y++) {
      for (let x = 0; x < this.grid.w; x++) {
        const ch = g[y][x];
        if (ch === '#') {
          const above = y > 0 ? g[y - 1][x] : '#';
          const frame = above !== '#' ? '0' : ((x + y) % 3 === 0 ? '2' : '1');
          const tile = this.solids.create(x * TILE + TILE / 2, y * TILE + TILE / 2, tex, frame);
          tile.setDepth(20);
        } else if (ch === '=') {
          const plat = this.platforms.create(x * TILE + TILE / 2, y * TILE + 6, tex, '3');
          plat.setDepth(20);
          plat.body.setSize(TILE, 12).setOffset(0, 0);
        }
      }
    }
  }

  buildDecor() {
    for (const d of this.def.decor || []) {
      const x = d.x * TILE + TILE / 2;
      const y = d.y * TILE;
      const originY = (d.type === 'chain' || d.type === 'window' || d.type === 'torch') ? 0 : 1;
      const img = this.add.image(x, y, d.type).setOrigin(0.5, originY).setDepth(d.back ? 8 : 14);
      if (d.scale) img.setScale(d.scale);
      if (d.flip) img.setFlipX(true);

      if (d.type === 'candelabra' || d.type === 'torch') {
        const ly = d.type === 'candelabra' ? y - 105 : y + 12;
        const glow = this.add.image(x, ly, 'glow').setTint(0xffaa44).setBlendMode('ADD').setScale(1.3).setAlpha(0.28).setDepth(16);
        this.tweens.add({ targets: glow, alpha: 0.42, scale: 1.45, duration: 700 + Math.random() * 500, yoyo: true, repeat: -1 });
      }
      if (d.fire) {
        this.add.image(x, y - 34, 'glow').setTint(0x4f8cff).setBlendMode('ADD').setScale(1.1).setAlpha(0.35).setDepth(16);
        this.add.particles(0, 0, 'dot', {
          x: { min: x - 34, max: x + 34 }, y: y - 18,
          speedY: { min: -70, max: -25 }, lifespan: { min: 700, max: 1300 },
          scale: { start: 0.55, end: 0 }, tint: [0x6aa2ff, 0xaad4ff], blendMode: 'ADD', frequency: 90,
        }).setDepth(17);
      }
    }
  }

  buildAmbient() {
    const amb = this.def.ambient;
    if (amb === 'sulfur') {
      this.add.particles(0, 0, 'glow', {
        x: { min: 0, max: this.worldW }, y: { min: 480, max: 620 },
        speedX: { min: -40, max: -15 }, lifespan: 5000,
        scale: { start: 1.6, end: 2.2 }, alpha: { start: 0, end: 0.14 },
        tint: 0xc9b458, frequency: 240,
      }).setDepth(65);
    } else if (amb === 'embers') {
      this.add.particles(0, 0, 'dot', {
        x: { min: 0, max: this.worldW }, y: this.worldH - 40,
        speedY: { min: -90, max: -30 }, speedX: { min: -25, max: 25 },
        lifespan: 3200, scale: { start: 0.45, end: 0 }, tint: [0xff8a2a, 0xff3346],
        blendMode: 'ADD', frequency: 90,
      }).setDepth(65);
    } else if (amb === 'dust') {
      this.add.particles(0, 0, 'dot', {
        x: { min: 0, max: this.worldW }, y: { min: 100, max: 580 },
        speedY: { min: -12, max: 12 }, speedX: { min: -10, max: 10 },
        lifespan: 4500, scale: { start: 0.25, end: 0 }, alpha: { start: 0.35, end: 0 },
        tint: 0xd6b26e, blendMode: 'ADD', frequency: 140,
      }).setDepth(65);
    }
  }

  // ========================================================================= ROTEIRO DE CADA FASE
  setupLevelScript() {
    if (this.levelName === 'clearing') this.setupClearing();
    else if (this.levelName === 'cell') this.setupCell();
    else if (this.levelName === 'hall') this.setupHall();
    else if (this.levelName === 'corridor') this.setupCorridor();
    else if (this.levelName === 'arena') this.setupArena();
  }

  // ---------- CENA 01: CLAREIRA (975)
  setupClearing() {
    this.time.delayedCall(200, () => {
      this.ui.showBanner('PRÓLOGO — A MANHÃ DE ENXOFRE (975)');
      this.ui.setObjective('Investigue o tremor à frente (→)');
    });
    const [cx, cy] = this.def.marks.crater;
    this.craterX = cx * TILE;
    this.craterY = cy * TILE;
    this.add.image(this.craterX, this.craterY, 'crater').setOrigin(0.5, 0.3).setDepth(22);

    this.time.delayedCall(1200, () => {
      this.bark('Parece uma tempestade… mas esse cheiro de enxofre não é natural.', this.player.x, this.player.y - 110);
    });

    this.clearingStage = 0; // 0=explorando, 1=zaliel surgiu, 2=círculo ativo
  }

  triggerClearingZaliel() {
    this.clearingStage = 1;
    this.player.locked = true;
    this.cameras.main.shake(450, 0.015);
    SFX.slam();
    this.burst(this.craterX, this.craterY - 10, 0xc9b458, 26, 1.3);

    this.zalielNpc = this.add.sprite(this.craterX, this.craterY + 60, 'zaliel_sheet', 0)
      .setOrigin(0.5, 0.98).setScale(1.28).setFlipX(true).setDepth(45).play('z_idle');
    this.tweens.add({
      targets: this.zalielNpc, y: this.craterY, duration: 700, ease: 'Back.out',
      onComplete: () => {
        this.runDialogue(DIALOGUES.clearing_zaliel, () => {
          this.clearingStage = 2;
          SFX.magic();
          this.circleFx = this.add.image(this.craterX - 80, this.craterY - 4, 'circle_arcane')
            .setDepth(25).setAlpha(0).setBlendMode('ADD');
          this.tweens.add({ targets: this.circleFx, alpha: 0.95, duration: 600 });
          this.ui.setObjective('Segure a mão de Zaliel no círculo [E]');
          this.addInteractable(this.craterX - 80, this.craterY - 40, 120, '[E] Segurar a mão de Zaliel', () => {
            this.clearInteractables();
            this.player.locked = true;
            this.runDialogue(DIALOGUES.clearing_cast, () => {
              SFX.portal();
              const pillar = this.add.rectangle(this.craterX - 40, this.craterY, 240, H * 2, 0xffd0d4, 0.9)
                .setOrigin(0.5, 1).setBlendMode('ADD').setDepth(80);
              this.tweens.add({ targets: pillar, scaleX: 2.2, duration: 900 });
              State.setFlag('clearing_done');
              this.cameras.main.fadeOut(900, 255, 245, 245);
              this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart({ level: 'cell' }));
            });
          });
        });
      },
    });
  }

  // ---------- CENA 02: CELA DAS CORRENTES
  setupCell() {
    this.time.delayedCall(200, () => {
      this.ui.showBanner('A CELA DAS CORRENTES');
      this.ui.setObjective('Solte a prisioneira');
    });

    const [zx, zy] = this.def.marks.zaliel;
    const [mx, my] = this.def.marks.maya;
    const [px, py] = this.def.marks.portal;

    this.zalielNpc = this.add.sprite(zx * TILE, zy * TILE, 'zaliel_sheet', 0).setOrigin(0.5, 0.98).setScale(1.28).setDepth(45).play('z_idle');
    this.mayaNpc = this.add.sprite(mx * TILE, my * TILE, 'maya_sheet', 0).setOrigin(0.5, 0.98).setScale(1.25).setTint(0xd8e0ff).setDepth(45).play('m_idle');
    this.portalFx = this.add.image(px * TILE, py * TILE - 110, 'portal').setBlendMode('ADD').setScale(0.9).setDepth(30);
    this.tweens.add({ targets: this.portalFx, scaleX: 1.05, scaleY: 0.95, duration: 900, yoyo: true, repeat: -1 });

    this.player.locked = true;
    this.time.delayedCall(600, () => {
      this.runDialogue(DIALOGUES.cell_enter, () => {
        // Zaliel caminha até o portal
        this.tweens.add({ targets: this.zalielNpc, x: (px - 3) * TILE, duration: 1400, ease: 'Sine.inOut' });
        this.addInteractable(mx * TILE, my * TILE - 50, 110, '[E] Soltar correntes e coleira de ferro', () => {
          this.clearInteractables();
          this.player.locked = true;
          SFX.block();
          // Relâmpagos brancos e impacto de Maya!
          this.burst(mx * TILE, my * TILE - 60, 0xffffff, 28, 1.3);
          this.mayaNpc.setAlpha(0);
          this.time.delayedCall(260, () => {
            this.mayaNpc.setPosition(this.player.x - 50, my * TILE).setAlpha(1).setFlipX(false);
            SFX.slam();
            this.cameras.main.shake(300, 0.018);
            this.player.body.setVelocity(420, -280);
            this.time.delayedCall(650, () => {
              this.runDialogue(DIALOGUES.cell_maya_free, () => {
                State.setFlag('cell_done');
                SFX.portal();
                this.cameras.main.fadeOut(700, 5, 3, 7);
                this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart({ level: 'hall' }));
              });
            });
          });
        });
      });
    });
  }

  // ---------- CENA 03: HALL DA BIBLIOTECA (HUB)
  setupHall() {
    State.heal();
    const { doorLeft, doorMid, doorRight, desk, librarian, anvil } = this.def.marks;

    // Três corredores
    this.add.image(doorLeft[0] * TILE, doorLeft[1] * TILE, 'door').setOrigin(0.5, 1).setDepth(15).setTint(0x70607a);
    this.add.image(doorMid[0] * TILE, doorMid[1] * TILE, 'door').setOrigin(0.5, 1).setDepth(15);
    this.add.image(doorRight[0] * TILE, doorRight[1] * TILE, 'door').setOrigin(0.5, 1).setDepth(15).setTint(0x70607a);

    // Brilho carmesim no Corredor do Meio
    const midGlow = this.add.image(doorMid[0] * TILE, doorMid[1] * TILE - 100, 'glow')
      .setTint(0xb8222f).setBlendMode('ADD').setScale(1.4).setAlpha(0.35).setDepth(16);
    this.tweens.add({ targets: midGlow, alpha: 0.55, duration: 1000, yoyo: true, repeat: -1 });

    this.add.text(doorMid[0] * TILE, doorMid[1] * TILE - 235, 'CORREDOR DO MEIO', {
      fontFamily: FONT.head, fontSize: '14px', color: '#d6b26e', stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(25);

    // Bibliotecária atrás da bancada
    this.librarianNpc = this.add.sprite(librarian[0] * TILE, librarian[1] * TILE - 24, 'elfa_sheet', 0)
      .setOrigin(0.5, 0.98).setScale(1.28).setDepth(22).play('e_idle');
    this.add.image(desk[0] * TILE, desk[1] * TILE, 'desk').setOrigin(0.5, 1).setDepth(25);

    this.time.delayedCall(200, () => {
      this.ui.showBanner('A BIBLIOTECA SEM FIM — SALÃO PRINCIPAL');
    });

    if (!State.flag('hall_intro_done')) {
      this.zalielNpc = this.add.sprite(11 * TILE, 15 * TILE, 'zaliel_sheet', 0).setOrigin(0.5, 0.98).setScale(1.28).setDepth(44).play('z_idle');
      this.mayaNpc = this.add.sprite(13 * TILE, 15 * TILE, 'maya_sheet', 0).setOrigin(0.5, 0.98).setScale(1.25).setTint(0xd8e0ff).setDepth(44).play('m_idle');
      this.player.locked = true;
      this.time.delayedCall(700, () => {
        this.runDialogue(DIALOGUES.hall_intro, () => {
          // Onda carmesim da transformação de Maya
          SFX.magic();
          this.burst(this.mayaNpc.x, this.mayaNpc.y - 60, 0xb8222f, 30, 1.3);
          this.mayaNpc.clearTint();
          this.time.delayedCall(500, () => {
            this.runDialogue(DIALOGUES.hall_gear, () => {
              State.data.hasWeapon = true;
              State.setFlag('hall_intro_done');
              SFX.pickup();
              this.bark('Espada Leve, Escudo e Selo de Sangue adquiridos!', this.player.x, this.player.y - 120, '#d6b26e');
              // Zaliel vai para direita, Maya para esquerda
              this.tweens.add({ targets: this.zalielNpc, x: doorRight[0] * TILE, alpha: 0, duration: 1400 });
              this.tweens.add({ targets: this.mayaNpc, x: doorLeft[0] * TILE, alpha: 0, duration: 1400 });
              this.registerHallInteractables();
            });
          });
        });
      });
    } else {
      if (State.flag('hank_defeated')) {
        this.add.image(anvil[0] * TILE, anvil[1] * TILE, 'anvil').setOrigin(0.5, 1).setDepth(24);
        this.hankNpc = this.add.image((anvil[0] + 1.5) * TILE, anvil[1] * TILE, 'hank')
          .setOrigin(0.5, 1).setScale(0.52).setFlipX(true).setDepth(25);
        this.addInteractable(anvil[0] * TILE, anvil[1] * TILE - 40, 120, '[E] Conversar com Hank', () => {
          this.runDialogue(DIALOGUES.hall_post_hank);
        });
      }
      if (this.fromDeath) {
        this.zalielNpc = this.add.sprite(31 * TILE, 15 * TILE, 'zaliel_sheet', 0).setOrigin(0.5, 0.98).setScale(1.28).setFlipX(true).setDepth(30).play('z_idle');
        this.burst(this.player.x, this.player.y - 40, 0xff3346, 26, 1.2);
        this.runDialogue(DIALOGUES.hall_return_death);
      }
      this.registerHallInteractables();
    }
  }

  registerHallInteractables() {
    const { doorMid, librarian } = this.def.marks;
    this.ui.setObjective(State.flag('hank_defeated')
      ? 'Ato I concluído — converse no Hall ou revisite o Corredor do Meio'
      : 'Entre no Corredor do Meio para encontrar Hank');

    this.addInteractable(librarian[0] * TILE, librarian[1] * TILE - 40, 110, '[E] Falar com a Bibliotecária', () => {
      this.runDialogue(DIALOGUES.hall_librarian_tip);
    });
    this.addInteractable(doorMid[0] * TILE, doorMid[1] * TILE - 60, 100, '[E] Entrar no Corredor do Meio (Ato I)', () => {
      State.data.runs++;
      State.save();
      this.cameras.main.fadeOut(500, 5, 3, 7);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart({ level: 'corridor' }));
    });
  }

  // ---------- ATO I: CORREDOR DO MEIO
  setupCorridor() {
    this.time.delayedCall(200, () => {
      this.ui.showBanner('ATO I — CORREDOR DO MEIO (ALA DOS TOMOS VIVOS)');
      this.ui.setObjective('Atravesse o Corredor do Meio e localize Hank');
    });

    // Inimigos
    for (const [kind, tx, ty] of this.def.enemies) {
      const x = tx * TILE + TILE / 2, y = ty * TILE;
      if (kind === 'ink') this.addEnemy(new InkBlob(this, x, y));
      else if (kind === 'tome') this.addEnemy(new SentinelTome(this, x, y));
      else if (kind === 'scribe') this.addEnemy(new HollowScribe(this, x, y));
    }

    // Pickups fixos
    for (const [kind, tx, ty] of this.def.pickups) {
      this.spawnPickup(tx * TILE + TILE / 2, ty * TILE - 18, kind);
    }

    // Evento Maya (sala de descanso)
    const [mx, my] = this.def.marks.mayaEvent;
    this.mayaEventNpc = this.add.sprite(mx * TILE, my * TILE, 'maya_sheet', 0).setOrigin(0.5, 0.98).setScale(1.25).setFlipX(true).setDepth(35).play('m_idle');
    this.addInteractable(mx * TILE, my * TILE - 50, 100, '[E] Falar com Maya (Bênção / Cura)', () => {
      if (this.mayaHealed) return;
      this.mayaHealed = true;
      this.runDialogue(DIALOGUES.corridor_maya, () => {
        State.data.hp = Math.min(State.data.maxHp, State.data.hp + 45);
        State.data.mana = State.data.maxMana;
        SFX.pickup();
        this.bark('+45 Vida & Mana Restaurada!', this.player.x, this.player.y - 110, '#7fe090');
      });
    });

    // Evento Projeção de Zaliel
    const [zx, zy] = this.def.marks.zalielEvent;
    this.add.image(zx * TILE, zy * TILE - 4, 'circle_arcane').setScale(0.6).setAlpha(0.7).setBlendMode('ADD').setDepth(22);
    this.zalielProj = this.add.sprite(zx * TILE, zy * TILE, 'zaliel_sheet', 0).setOrigin(0.5, 0.98).setScale(1.28).setFlipX(true)
      .setTint(0xff5a66).setAlpha(0.62).setDepth(35).play('z_idle');
    this.addInteractable(zx * TILE, zy * TILE - 50, 100, '[E] Tocar o Selo Ressonante de Zaliel', () => {
      if (this.zalielBlessed) return;
      this.zalielBlessed = true;
      this.runDialogue(DIALOGUES.corridor_zaliel, () => {
        State.data.maxHp = Math.max(State.data.maxHp, 120);
        State.data.hp = State.data.maxHp;
        State.data.mana = State.data.maxMana;
        SFX.magic();
        this.bark('Bênção de Sangue: +20 Vida Máxima!', this.player.x, this.player.y - 110, '#ff5a66');
      });
    });

    // Porta dupla de ferro para o Boss Hank
    const [dx, dy] = this.def.marks.door;
    this.add.image(dx * TILE, dy * TILE, 'door_iron').setOrigin(0.5, 1).setDepth(18);
    this.add.text(dx * TILE, dy * TILE - 236, 'CÂMARA DOS ARQUIVOS SELADOS', {
      fontFamily: FONT.head, fontSize: '14px', color: '#ff8a2a', stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(25);
    this.addInteractable(dx * TILE, dy * TILE - 60, 110, '[E] Abrir a Porta de Ferro (BOSS)', () => {
      this.cameras.main.fadeOut(500, 5, 3, 7);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart({ level: 'arena' }));
    });

    this.golemTriggered = false;
    this.golemGates = [];
  }

  triggerGolemArena() {
    this.golemTriggered = true;
    const { enter, exit, top } = this.def.gates;
    // Fecha portões arcanos
    for (const gx of [enter, exit]) {
      const gate = this.solids.create(gx * TILE + TILE / 2, (top + 5.5) * TILE, 'pixel');
      gate.setDisplaySize(24, 11 * TILE).setTint(0xb8222f).setAlpha(0.65).setDepth(32);
      gate.refreshBody();
      this.golemGates.push(gate);
    }
    const [gx, gy] = this.def.golem;
    const golem = this.addEnemy(new IndexGuardian(this, gx * TILE, gy * TILE));
    this.activeBoss = golem;
    SFX.bossRoar();
    this.cameras.main.shake(300, 0.012);
    this.bark('Uma estante ambulante?! A elfa disse guardiões de tinta, não isso!', this.player.x, this.player.y - 110);

    golem.onDeath = () => {
      this.activeBoss = null;
      this.ui.setBoss(null);
      for (const g of this.golemGates) g.destroy();
      this.golemGates = [];
      SFX.pickup();
      this.bark('Caminho liberado!', this.player.x, this.player.y - 110, '#d6b26e');
    };
  }

  // ---------- ATO I: BOSS FIGHT — HANK
  setupArena() {
    const { hank, anvil, sealedDoor } = this.def.marks;
    this.add.image(sealedDoor[0] * TILE, sealedDoor[1] * TILE, 'door_iron').setOrigin(0.5, 1).setScale(1.3).setDepth(12);
    this.add.image(anvil[0] * TILE, anvil[1] * TILE, 'anvil').setOrigin(0.5, 1).setDepth(22);

    this.hank = this.addEnemy(new Hank(this, hank[0] * TILE, hank[1] * TILE, { left: 2 * TILE, right: 32 * TILE }));
    this.arenaStarted = false;

    this.time.delayedCall(200, () => {
      this.ui.showBanner('CÂMARA DOS ARQUIVOS SELADOS');
      this.ui.setObjective('Aproxime-se de Hank');
    });
  }

  triggerHankFight() {
    this.arenaStarted = true;
    this.player.locked = true;
    const lines = State.flag('hank_met') ? DIALOGUES.hank_intro_repeat : DIALOGUES.hank_intro;
    State.setFlag('hank_met');
    this.runDialogue(lines, () => {
      this.activeBoss = this.hank;
      this.hank.start();
      SFX.bossRoar();
      this.ui.setObjective('Sobreviva à fúria de Hank para ativar o Selo');
    });
  }

  onHankPhase2(hank) {
    this.runDialogue(DIALOGUES.hank_phase2);
    this.bark('FORNALHA RÚNICA!', hank.x, hank.y - 190, '#ff8a2a');
  }

  hankSparkRain(hank, player) {
    const targets = [player.x, player.x - 180, player.x + 180, (this.hank.bounds.left + this.hank.bounds.right) / 2];
    targets.forEach((tx, idx) => {
      const cx = Phaser.Math.Clamp(tx, this.hank.bounds.left + 80, this.hank.bounds.right - 80);
      const cy = 15 * TILE;
      this.time.delayedCall(idx * 240, () => {
        if (hank.mode === 'defeated') return;
        const warn = this.add.image(cx, cy - 6, 'warn_circle').setDepth(28);
        this.tweens.add({
          targets: warn, scaleX: 1.2, alpha: 0.9, duration: 600,
          onComplete: () => {
            warn.destroy();
            SFX.slam();
            const pillar = this.add.image(cx, cy, 'firewave').setOrigin(0.5, 1).setScale(1.8, 2.2).setBlendMode('ADD').setDepth(45);
            this.tweens.add({ targets: pillar, alpha: 0, scaleY: 0.4, duration: 350, onComplete: () => pillar.destroy() });
            if (Math.abs(this.player.x - cx) < 62 && Math.abs(this.player.y - cy) < 150) {
              this.player.takeDamage(16, cx);
            }
          },
        });
      });
    });
  }

  fireFissure(startX, y, dir, dmg, delay = 0) {
    for (let i = 0; i < 6; i++) {
      this.time.delayedCall(delay + i * 90, () => {
        const x = startX + dir * (i * 85);
        if (x < 2 * TILE || x > 32 * TILE) return;
        const f = this.add.image(x, y, 'firewave').setOrigin(0.5, 1).setScale(1.1, 1.3).setBlendMode('ADD').setDepth(44);
        this.tweens.add({ targets: f, alpha: 0, scaleY: 0.2, duration: 280, onComplete: () => f.destroy() });
        if (Math.abs(this.player.x - x) < 42 && Math.abs(this.player.y - y) < 88) {
          this.player.takeDamage(dmg, x);
        }
      });
    }
  }

  onBossDefeated(hank) {
    this.activeBoss = null;
    this.ui.setBoss(null);
    this.ui.setObjective('Ative o Selo de Invocação perto de Hank [E]');
    this.runDialogue(DIALOGUES.hank_defeated_prompt, () => {
      this.addInteractable(hank.x, hank.y - 40, 150, '[E] Colocar Selo de Invocação e pingar sangue', () => {
        this.clearInteractables();
        this.player.locked = true;
        SFX.magic();
        const cx = (this.player.x + hank.x) / 2;
        const circle = this.add.image(cx, hank.y - 4, 'circle_arcane').setBlendMode('ADD').setDepth(26);
        this.burst(cx, hank.y - 20, 0xff3346, 36, 1.4);

        this.time.delayedCall(600, () => {
          SFX.portal();
          this.add.sprite(cx - 80, hank.y, 'zaliel_sheet', 0).setOrigin(0.5, 0.98).setScale(1.28).setDepth(45).play('z_idle');
          this.add.sprite(cx - 140, hank.y, 'maya_sheet', 0).setOrigin(0.5, 0.98).setScale(1.25).setDepth(45).play('m_idle');
          this.runDialogue(DIALOGUES.hank_victory, () => {
            State.setFlag('hank_defeated');
            circle.destroy();
            this.cameras.main.fadeOut(900, 5, 3, 7);
            this.cameras.main.once('camerafadeoutcomplete', () => {
              this.scene.stop('UI');
              this.scene.start('Story', { mode: 'outro' });
            });
          });
        });
      });
    });
  }

  // ========================================================================= COMBATE & EFEITOS
  addEnemy(enemy) {
    this.enemies.push(enemy);
    if (enemy.body.allowGravity) {
      this.physics.add.collider(enemy, this.solids);
    }
    return enemy;
  }

  spawnSlash(player, step) {
    const slash = this.add.image(player.x + player.facing * 44, player.y - 52, 'slash')
      .setFlipX(player.facing < 0)
      .setScale(step === 3 ? 1.1 : 0.85)
      .setTint(step === 3 ? 0xff4455 : 0xf4d8d8)
      .setBlendMode('ADD').setDepth(55);
    this.tweens.add({
      targets: slash, alpha: 0, scaleX: slash.scaleX * 1.15, duration: 190,
      onComplete: () => slash.destroy(),
    });
  }

  playerAttackHit(player) {
    const reach = player.attackStep === 3 ? 128 : 104;
    const dmg = player.attackStep === 3 ? 22 : 13;
    const hx = player.x + player.facing * (reach * 0.52);
    const hy = player.y - 50;

    for (const e of this.enemies) {
      if (e.dead || player.hitThisSwing.has(e)) continue;
      if (Math.abs(e.x - hx) < reach * 0.58 + e.body.width * 0.45 && Math.abs((e.y - e.displayHeight * 0.5) - hy) < 76) {
        player.hitThisSwing.add(e);
        if (e.hurt(dmg, player.x, player.attackStep === 3 ? 1.5 : 1)) {
          this.cameras.main.shake(70, 0.004);
          State.data.mana = Math.min(State.data.maxMana, State.data.mana + 4);
        }
      }
    }
  }

  castBloodSeal(player) {
    const orb = this.physics.add.image(player.x + player.facing * 36, player.y - 52, 'bloodorb')
      .setScale(1.15).setBlendMode('ADD').setDepth(56);
    orb.body.setAllowGravity(false);
    orb.body.setVelocity(player.facing * 560, 0);
    orb.life = 1100;
    orb.dmg = 30;
    this.playerProjectiles.push(orb);
    this.bark('Sangina Mearma!', player.x, player.y - 110, '#ff5a66');
  }

  spawnEnemyProjectile(x, y, vx, vy, tex, opts = {}) {
    const p = this.physics.add.image(x, y, tex).setDepth(52);
    p.body.setAllowGravity(false);
    p.body.setVelocity(vx, vy);
    if (opts.tint) p.setTint(opts.tint);
    if (opts.scale) p.setScale(opts.scale);
    if (opts.rotation) p.setRotation(opts.rotation);
    p.damage = opts.damage || 10;
    p.life = opts.life || 2400;
    p.spin = !!opts.spin;
    p.onHitPlayer = opts.onHitPlayer;
    this.enemyProjectiles.push(p);
    return p;
  }

  spawnPickup(x, y, kind) {
    const tex = kind === 'heart' ? 'heart' : 'manashard';
    const p = this.add.image(x, y, tex).setDepth(42);
    p.kind = kind;
    p.baseY = y;
    p.t = Math.random() * 6;
    this.pickups.push(p);
  }

  dropLoot(x, y, chance) {
    if (Math.random() > chance) return;
    this.spawnPickup(x, y, Math.random() < 0.65 ? 'heart' : 'mana');
  }

  isSolidAt(x, y) {
    const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
    if (ty < 0 || ty >= this.grid.h || tx < 0 || tx >= this.grid.w) return true;
    return this.grid.cells[ty][tx] === '#';
  }

  afterImage(sprite, tint = 0xb8222f) {
    const g = this.add.image(sprite.x, sprite.y, sprite.texture.key, sprite.frame?.name)
      .setOrigin(sprite.originX, sprite.originY)
      .setScale(sprite.scaleX, sprite.scaleY)
      .setFlipX(sprite.flipX)
      .setTint(tint).setAlpha(0.45).setDepth(sprite.depth - 1);
    this.tweens.add({ targets: g, alpha: 0, duration: 220, onComplete: () => g.destroy() });
  }

  dust(x, y, count = 6) { this.burst(x, y - 4, 0x8a7a6a, count, 0.7); }

  sparks(x, y, tint, count = 4) { this.burst(x, y, tint, count, 0.8); }

  burst(x, y, tint, count = 10, scale = 1) {
    const em = this.add.particles(x, y, 'dot', {
      speed: { min: 40, max: 220 * scale }, angle: { min: 0, max: 360 },
      lifespan: { min: 220, max: 480 }, scale: { start: 0.45 * scale, end: 0 },
      tint, blendMode: 'ADD', emitting: false,
    }).setDepth(70);
    em.explode(count);
    this.time.delayedCall(600, () => em.destroy());
  }

  blockFx(x, y) {
    const ring = this.add.image(x, y, 'ring').setTint(0x9cc4ff).setScale(0.25).setBlendMode('ADD').setDepth(60);
    this.tweens.add({ targets: ring, scale: 1.1, alpha: 0, duration: 240, onComplete: () => ring.destroy() });
    this.burst(x, y, 0x9cc4ff, 12);
  }

  hurtFlash() { this.ui?.hurtFlash(); }

  bark(text, x, y, color = '#e8dcc0') {
    const t = this.add.text(x, y, text, {
      fontFamily: FONT.body, fontSize: '18px', color, stroke: '#09060d', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(85);
    this.tweens.add({ targets: t, y: y - 34, alpha: 0, duration: 2200, ease: 'Quad.out', onComplete: () => t.destroy() });
  }

  onPlayerDeath() {
    this.player.dead = true;
    State.data.deaths++;
    State.save();
    SFX.portal();
    this.burst(this.player.x, this.player.y - 40, 0xff3346, 32, 1.4);

    if (this.levelName === 'arena' && this.hank) {
      this.hank.mode = 'dormant';
      this.runDialogue(DIALOGUES.hank_player_defeated, () => this.returnToHall());
    } else {
      this.bark('O Selo de Sangue puxa você de volta ao Hall…', this.player.x, this.player.y - 100, '#ff5a66');
      this.time.delayedCall(1200, () => this.returnToHall());
    }
  }

  returnToHall() {
    State.heal();
    this.cameras.main.fadeOut(700, 140, 15, 25);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart({ level: 'hall', fromDeath: true }));
  }

  // ========================================================================= INTERAÇÕES & DIÁLOGO
  addInteractable(x, y, radius, label, fn) {
    this.interactables.push({ x, y, radius, label, fn });
  }
  clearInteractables() {
    this.interactables = [];
    this.ui?.setPrompt(null);
  }

  runDialogue(lines, onDone) {
    this.player.locked = true;
    this.ui.startDialogue(lines, () => {
      this.player.locked = false;
      onDone?.();
    });
  }

  // ========================================================================= UPDATE LOOP
  update(time, delta) {
    const dt = Math.min(delta / 1000, 0.05);
    const c = this.controls.update();

    // Parallax
    const camX = this.cameras.main.scrollX;
    for (const p of this.parallax) p.img.tilePositionX = camX * p.f;

    this.player.update(dt, this.ui?.dlgActive ? null : c);

    // Queda em fosso
    if (this.player.y > this.worldH + 80 && !this.player.dead) {
      this.player.takeDamage(18, this.player.x, { unblockable: true });
      if (!this.player.dead) {
        this.player.setPosition(this.checkpoint.x, this.checkpoint.y - 10);
        this.player.body.setVelocity(0, 0);
      }
    }

    // Gatilhos por posição
    if (this.levelName === 'clearing' && this.clearingStage === 0 && this.player.x > this.craterX - 240) {
      this.triggerClearingZaliel();
    }
    if (this.levelName === 'corridor') {
      if (!this.golemTriggered && this.player.x > this.def.marks.golemTrigger * TILE) {
        this.triggerGolemArena();
      }
      for (const [cx, cy] of this.def.marks.checkpoints) {
        if (Math.abs(this.player.x - cx * TILE) < 80) this.checkpoint = { x: cx * TILE, y: (cy - 1) * TILE };
      }
    }
    if (this.levelName === 'arena' && !this.arenaStarted && this.player.x > this.def.marks.trigger * TILE) {
      this.triggerHankFight();
    }

    // Inimigos
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (!e.scene) { this.enemies.splice(i, 1); continue; }
      e.update(dt, this.player);
      if (!e.dead && e.contactDamage > 0 && !this.player.dead && this.physics.overlap(this.player, e)) {
        this.player.takeDamage(e.contactDamage, e.x);
      }
    }

    // Projéteis do jogador (Selo de Sangue)
    for (let i = this.playerProjectiles.length - 1; i >= 0; i--) {
      const p = this.playerProjectiles[i];
      p.life -= delta;
      let hit = false;
      for (const e of this.enemies) {
        if (!e.dead && this.physics.overlap(p, e)) {
          e.hurt(p.dmg, p.x, 1.4);
          this.burst(p.x, p.y, 0xff3346, 18, 1.1);
          hit = true; break;
        }
      }
      if (hit || p.life <= 0 || this.isSolidAt(p.x, p.y)) {
        p.destroy(); this.playerProjectiles.splice(i, 1);
      }
    }

    // Projéteis inimigos
    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const p = this.enemyProjectiles[i];
      p.life -= delta;
      if (p.spin) p.rotation += dt * 10;
      let hit = false;
      if (!this.player.dead && this.physics.overlap(p, this.player)) {
        const blocked = this.player.takeDamage(p.damage, p.x);
        if (!blocked) p.onHitPlayer?.(this.player);
        hit = true;
      }
      if (hit || p.life <= 0 || this.isSolidAt(p.x, p.y)) {
        p.destroy(); this.enemyProjectiles.splice(i, 1);
      }
    }

    // Pickups
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.t += dt;
      p.y = p.baseY + Math.sin(p.t * 4) * 6;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y - 40, p.x, p.y) < 52) {
        if (p.kind === 'heart') {
          State.data.hp = Math.min(State.data.maxHp, State.data.hp + 25);
          this.bark('+25 Vida', p.x, p.y - 20, '#ff6670');
        } else {
          State.data.mana = Math.min(State.data.maxMana, State.data.mana + 35);
          this.bark('+35 Mana', p.x, p.y - 20, '#7fb0ff');
        }
        SFX.pickup();
        p.destroy();
        this.pickups.splice(i, 1);
      }
    }

    // Barra de chefe
    if (this.activeBoss) this.ui?.setBoss(this.activeBoss);

    // Interações próximas
    if (!this.ui?.dlgActive && !this.player.locked) {
      let nearest = null, best = Infinity;
      for (const it of this.interactables) {
        const d = Phaser.Math.Distance.Between(this.player.x, this.player.y - 40, it.x, it.y);
        if (d < it.radius && d < best) { best = d; nearest = it; }
      }
      this.ui?.setPrompt(nearest ? nearest.label : null);
      if (nearest && c.interact) nearest.fn();
    }
  }
}
