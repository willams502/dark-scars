import Phaser from 'phaser';
import { W, H, FONT } from '../core/constants.js';
import { State } from '../core/state.js';
import { SFX, playMusic } from '../core/audio.js';

export class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    this.cameras.main.fadeIn(800, 5, 3, 7);

    // Fundo gótico com lua de sangue + key art do castelo
    this.add.image(W / 2, H / 2, 'sky_blood').setDisplaySize(W, H);
    const castle = this.add.image(W * 0.56, H * 0.52, 'keyart_castle');
    const sc = Math.max(W / castle.width, H / castle.height) * 1.02;
    castle.setScale(sc).setAlpha(0.86);

    // Degradê escuro à esquerda para leitura limpa do menu
    const grad = this.add.graphics();
    grad.fillGradientStyle(0x050307, 0x050307, 0x050307, 0x050307, 0.96, 0.25, 0.96, 0.2);
    grad.fillRect(0, 0, W * 0.65, H);
    this.add.image(W / 2, H / 2, 'vignette').setAlpha(0.85);

    // Brasas subindo
    this.add.particles(0, 0, 'dot', {
      x: { min: 0, max: W }, y: H + 10,
      lifespan: { min: 3500, max: 6500 },
      speedY: { min: -70, max: -25 }, speedX: { min: -18, max: 18 },
      scale: { start: 0.45, end: 0 }, alpha: { start: 0.8, end: 0 },
      tint: [0xff3346, 0xff8a2a, 0xd6b26e], blendMode: 'ADD', frequency: 120,
    });

    // Título estilo Castlevania
    const tx = 110;
    this.add.text(tx, 130, 'DARK SCARS', {
      fontFamily: FONT.title, fontSize: '74px', color: '#e8dcc0',
      stroke: '#24060a', strokeThickness: 10,
      shadow: { offsetX: 0, offsetY: 6, color: '#9c1420', blur: 18, fill: true },
    });
    this.add.rectangle(tx, 224, 420, 2, 0xb8222f).setOrigin(0, 0.5);
    this.add.text(tx, 240, 'PRÓLOGO & ATO I — A BIBLIOTECA SEM FIM', {
      fontFamily: FONT.head, fontSize: '17px', color: '#d6b26e', letterSpacing: 4,
    });

    // Opções do menu
    const hasSave = State.hasSave();
    const items = [];
    if (hasSave) items.push({ label: 'CONTINUAR JORNADA', action: () => this.continueGame() });
    items.push({ label: 'NOVO JOGO (PRÓLOGO)', action: () => this.newGame() });
    items.push({ label: 'IR DIRETO AO ATO I (CORREDOR)', action: () => this.skipToAct1() });
    items.push({ label: 'CONTROLES', action: () => this.toggleControls() });

    this.idx = 0;
    this.buttons = items.map((it, i) => {
      const y = 340 + i * 58;
      const arrow = this.add.text(tx - 26, y, '✦', {
        fontFamily: FONT.head, fontSize: '20px', color: '#ff3346',
      }).setOrigin(0, 0.5).setVisible(i === 0);
      const label = this.add.text(tx, y, it.label, {
        fontFamily: FONT.head, fontSize: '24px', color: i === 0 ? '#ffffff' : '#b8a898',
        stroke: '#09060c', strokeThickness: 4,
      }).setOrigin(0, 0.5).setInteractive({ useHandCursor: true });

      label.on('pointerover', () => this.select(i));
      label.on('pointerdown', () => { SFX.unlock(); SFX.select(); it.action(); });
      return { arrow, label, action: it.action };
    });

    this.add.text(tx, H - 54, 'WASD / Setas: Mover · Espaço: Pular · J / Clique: Espada · K / Botão Dir.: Escudo · Shift: Dash · Q: Selo · E: Interagir', {
      fontFamily: FONT.body, fontSize: '15px', color: '#8f8278',
    });

    // Modal de controles
    this.controlsBox = this.makeControlsModal();

    // Teclado
    const kb = this.input.keyboard;
    kb.on('keydown-UP', () => this.select((this.idx - 1 + this.buttons.length) % this.buttons.length));
    kb.on('keydown-W', () => this.select((this.idx - 1 + this.buttons.length) % this.buttons.length));
    kb.on('keydown-DOWN', () => this.select((this.idx + 1) % this.buttons.length));
    kb.on('keydown-S', () => this.select((this.idx + 1) % this.buttons.length));
    kb.on('keydown-ENTER', () => this.activate());
    kb.on('keydown-SPACE', () => this.activate());
    kb.on('keydown-E', () => this.activate());
    kb.on('keydown-ESC', () => this.controlsBox.setVisible(false));

    this.input.once('pointerdown', () => { SFX.unlock(); playMusic('title'); });
    kb.once('keydown', () => { SFX.unlock(); playMusic('title'); });
  }

  select(i) {
    if (this.controlsBox.visible) return;
    if (this.idx !== i) SFX.select();
    this.idx = i;
    this.buttons.forEach((b, k) => {
      b.arrow.setVisible(k === i);
      b.label.setColor(k === i ? '#ffffff' : '#b8a898');
      b.label.setScale(k === i ? 1.04 : 1);
    });
  }

  activate() {
    SFX.unlock();
    if (this.controlsBox.visible) { this.controlsBox.setVisible(false); return; }
    SFX.select();
    this.buttons[this.idx].action();
  }

  newGame() {
    State.reset();
    this.cameras.main.fadeOut(500, 5, 3, 7);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Story', { mode: 'intro' });
    });
  }

  continueGame() {
    State.load();
    State.heal();
    const target = State.flag('hall_intro_done') ? 'hall' : State.flag('cell_done') ? 'hall' : State.flag('clearing_done') ? 'cell' : 'clearing';
    this.cameras.main.fadeOut(500, 5, 3, 7);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Level', { level: target });
    });
  }

  skipToAct1() {
    State.reset();
    State.data.hasWeapon = true;
    State.setFlag('clearing_done');
    State.setFlag('cell_done');
    State.setFlag('hall_intro_done');
    this.cameras.main.fadeOut(500, 5, 3, 7);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Level', { level: 'corridor' });
    });
  }

  toggleControls() {
    this.controlsBox.setVisible(!this.controlsBox.visible);
  }

  makeControlsModal() {
    const c = this.add.container(W / 2, H / 2).setDepth(200).setVisible(false);
    const bg = this.add.rectangle(0, 0, W, H, 0x050307, 0.82).setInteractive();
    const panel = this.add.rectangle(0, 0, 640, 420, 0x120b18, 0.96).setStrokeStyle(2, 0xb8222f);
    const title = this.add.text(0, -168, 'CONTROLES (TECLADO / GAMEPAD)', {
      fontFamily: FONT.head, fontSize: '22px', color: '#d6b26e',
    }).setOrigin(0.5);
    const lines = [
      'A / D ou Setas  —  Mover',
      'Espaço / W / Seta Cima  —  Pular (S + Espaço desce plataforma)',
      'J ou Clique Esquerdo  —  Espada Leve (combo de 3 golpes)',
      'K ou Clique Direito  —  Escudo (bloqueia ataques frontais)',
      'Shift ou L  —  Dash com invulnerabilidade',
      'Q  —  Selo de Sangue (Sangina Mearma — 25 Mana)',
      'E  —  Interagir / Avançar diálogo',
      'ESC  —  Pausar',
    ].join('\n');
    const body = this.add.text(0, 0, lines, {
      fontFamily: FONT.body, fontSize: '20px', color: '#e8dcc0', lineSpacing: 12, align: 'center',
    }).setOrigin(0.5);
    const hint = this.add.text(0, 170, '[Clique ou pressione ESC para fechar]', {
      fontFamily: FONT.head, fontSize: '14px', color: '#b8222f',
    }).setOrigin(0.5);
    bg.on('pointerdown', () => c.setVisible(false));
    c.add([bg, panel, title, body, hint]);
    return c;
  }
}
