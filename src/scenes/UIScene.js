import Phaser from 'phaser';
import { W, H, FONT, PORTRAITS, NAMES } from '../core/constants.js';
import { State } from '../core/state.js';
import { SFX } from '../core/audio.js';

export class UIScene extends Phaser.Scene {
  constructor() { super('UI'); }

  create() {
    // ---- HUD DE COMBATE (canto superior esquerdo) ----
    this.hud = this.add.container(28, 24).setDepth(50);

    // Moldura gótica da vida e mana
    const frame = this.add.graphics();
    frame.fillStyle(0x09060d, 0.85);
    frame.fillRect(0, 0, 310, 68);
    frame.lineStyle(2, 0x6b4e38, 1);
    frame.strokeRect(0, 0, 310, 68);
    frame.lineStyle(1, 0xd6b26e, 0.5);
    frame.strokeRect(3, 3, 304, 62);

    this.hpBg = this.add.rectangle(16, 20, 278, 16, 0x220a10).setOrigin(0, 0.5);
    this.hpBar = this.add.rectangle(16, 20, 278, 16, 0xc4202f).setOrigin(0, 0.5);
    this.hpTxt = this.add.text(294, 20, '100/100', {
      fontFamily: FONT.head, fontSize: '12px', color: '#f2e6d0', stroke: '#000', strokeThickness: 3,
    }).setOrigin(1, 0.5);

    this.mpBg = this.add.rectangle(16, 44, 210, 12, 0x0d1528).setOrigin(0, 0.5);
    this.mpBar = this.add.rectangle(16, 44, 210, 12, 0x4f8cff).setOrigin(0, 0.5);
    this.sealTxt = this.add.text(236, 44, '[Q] SELO', {
      fontFamily: FONT.head, fontSize: '12px', color: '#ff5a66',
    }).setOrigin(0, 0.5);

    this.hud.add([frame, this.hpBg, this.hpBar, this.hpTxt, this.mpBg, this.mpBar, this.sealTxt]);

    // ---- OBJETIVO (canto superior direito) ----
    this.objTxt = this.add.text(W - 28, 28, '', {
      fontFamily: FONT.head, fontSize: '15px', color: '#d6b26e',
      stroke: '#09060d', strokeThickness: 4, align: 'right',
    }).setOrigin(1, 0).setDepth(50);

    // ---- BANNER DE ÁREA ----
    this.banner = this.add.container(W / 2, 130).setDepth(60).setAlpha(0);
    const bLine1 = this.add.rectangle(0, -24, 460, 2, 0xb8222f);
    const bLine2 = this.add.rectangle(0, 24, 340, 1, 0xd6b26e);
    this.bannerTxt = this.add.text(0, 0, '', {
      fontFamily: FONT.title, fontSize: '28px', color: '#e8dcc0',
      stroke: '#09060d', strokeThickness: 6,
    }).setOrigin(0.5);
    this.banner.add([bLine1, bLine2, this.bannerTxt]);

    // ---- BARRA DE CHEFE ----
    this.bossBox = this.add.container(W / 2, H - 56).setDepth(55).setVisible(false);
    const bossBg = this.add.rectangle(0, 0, 620, 18, 0x120810, 0.92).setStrokeStyle(2, 0xd6b26e);
    this.bossBar = this.add.rectangle(-306, 0, 612, 12, 0xc8242e).setOrigin(0, 0.5);
    this.bossName = this.add.text(0, -22, '', {
      fontFamily: FONT.head, fontSize: '18px', color: '#e8dcc0',
      stroke: '#09060d', strokeThickness: 5, letterSpacing: 3,
    }).setOrigin(0.5);
    this.bossBox.add([bossBg, this.bossBar, this.bossName]);

    // ---- PROMPT DE INTERAÇÃO ----
    this.interactBox = this.add.container(W / 2, H - 118).setDepth(52).setVisible(false);
    this.interactBg = this.add.rectangle(0, 0, 320, 36, 0x0b0710, 0.86).setStrokeStyle(1, 0xd6b26e);
    this.interactTxt = this.add.text(0, 0, '', {
      fontFamily: FONT.head, fontSize: '15px', color: '#f2e6d0',
    }).setOrigin(0.5);
    this.interactBox.add([this.interactBg, this.interactTxt]);

    // ---- CAIXA DE DIÁLOGO (estilo Castlevania com retrato) ----
    this.dlgBox = this.add.container(0, 0).setDepth(120).setVisible(false);
    const dlgPanel = this.add.rectangle(W / 2, H - 108, W - 120, 160, 0x0a0610, 0.94).setStrokeStyle(2, 0xb8222f);
    const portFrame = this.add.rectangle(152, H - 116, 152, 152, 0x160c1a).setStrokeStyle(2, 0xd6b26e);
    this.dlgPortrait = this.add.image(152, H - 116, PORTRAITS.PROTAGONISTA).setDisplaySize(144, 144);
    this.dlgName = this.add.text(248, H - 172, '', {
      fontFamily: FONT.head, fontSize: '20px', color: '#d6b26e',
    });
    this.dlgText = this.add.text(248, H - 138, '', {
      fontFamily: FONT.body, fontSize: '23px', color: '#f0e6d2',
      wordWrap: { width: W - 340 }, lineSpacing: 5,
    });
    this.dlgHint = this.add.text(W - 84, H - 44, '[E / Espaço / Clique]', {
      fontFamily: FONT.head, fontSize: '13px', color: '#b8222f',
    }).setOrigin(1, 0.5);
    this.dlgBox.add([dlgPanel, portFrame, this.dlgPortrait, this.dlgName, this.dlgText, this.dlgHint]);

    // ---- FLASH DE DANO ----
    this.damageOverlay = this.add.rectangle(W / 2, H / 2, W, H, 0xb81020, 0).setDepth(90);

    // ---- MENU DE PAUSA ----
    this.pauseBox = this.add.container(W / 2, H / 2).setDepth(200).setVisible(false);
    const pDim = this.add.rectangle(0, 0, W, H, 0x050307, 0.78).setInteractive();
    const pPanel = this.add.rectangle(0, 0, 440, 280, 0x120b18, 0.96).setStrokeStyle(2, 0xb8222f);
    const pTitle = this.add.text(0, -96, 'PAUSADO', { fontFamily: FONT.title, fontSize: '32px', color: '#e8dcc0' }).setOrigin(0.5);
    const pResume = this.add.text(0, -18, 'CONTINUAR', { fontFamily: FONT.head, fontSize: '22px', color: '#ffffff' })
      .setOrigin(0.5).setInteractive({ useHandCursor: true });
    const pHub = this.add.text(0, 34, 'VOLTAR AO HALL', { fontFamily: FONT.head, fontSize: '20px', color: '#d6b26e' })
      .setOrigin(0.5).setInteractive({ useHandCursor: true });
    const pMenu = this.add.text(0, 84, 'MENU PRINCIPAL', { fontFamily: FONT.head, fontSize: '20px', color: '#b8a898' })
      .setOrigin(0.5).setInteractive({ useHandCursor: true });

    pResume.on('pointerdown', () => this.togglePause());
    pHub.on('pointerdown', () => {
      this.togglePause(false);
      State.heal();
      this.scene.get('Level')?.scene.restart({ level: 'hall' });
    });
    pMenu.on('pointerdown', () => {
      this.togglePause(false);
      this.scene.stop('Level');
      this.scene.stop('UI');
      this.scene.start('Title');
    });
    this.pauseBox.add([pDim, pPanel, pTitle, pResume, pHub, pMenu]);

    // Estado de diálogo
    this.dlgActive = false;
    this.dlgLines = [];
    this.dlgIdx = 0;
    this.dlgTyping = false;
    this.dlgCb = null;

    // Input para avançar diálogo
    this.input.on('pointerdown', () => { if (this.dlgActive) this.advanceDialogue(); });
    this.input.keyboard.on('keydown-E', () => { if (this.dlgActive) this.advanceDialogue(); });
    this.input.keyboard.on('keydown-SPACE', () => { if (this.dlgActive) this.advanceDialogue(); });
    this.input.keyboard.on('keydown-ENTER', () => { if (this.dlgActive) this.advanceDialogue(); });
    this.input.keyboard.on('keydown-ESC', () => { if (!this.dlgActive) this.togglePause(); });
  }

  update() {
    const showHud = State.data.hasWeapon;
    this.hud.setVisible(showHud);
    if (showHud) {
      const hpRatio = Phaser.Math.Clamp(State.data.hp / State.data.maxHp, 0, 1);
      const mpRatio = Phaser.Math.Clamp(State.data.mana / State.data.maxMana, 0, 1);
      this.hpBar.width = 278 * hpRatio;
      this.mpBar.width = 210 * mpRatio;
      this.hpTxt.setText(`${Math.ceil(State.data.hp)}/${State.data.maxHp}`);
      this.sealTxt.setColor(State.data.mana >= 25 ? '#ff5a66' : '#6a4a50');
    }
  }

  setObjective(text) {
    this.objTxt.setText(text ? `✦ ${text}` : '');
  }

  showBanner(title) {
    this.bannerTxt.setText(title);
    this.tweens.killTweensOf(this.banner);
    this.banner.setAlpha(0);
    this.tweens.add({
      targets: this.banner, alpha: 1, duration: 500, hold: 2200, yoyo: true, ease: 'Sine.inOut',
    });
  }

  setBoss(boss) {
    if (!boss || boss.dead) { this.bossBox.setVisible(false); return; }
    this.bossBox.setVisible(true);
    this.bossName.setText(boss.bossName || 'CHEFE');
    const ratio = Phaser.Math.Clamp(boss.hp / boss.maxHp, 0, 1);
    this.bossBar.width = 612 * ratio;
  }

  setPrompt(text) {
    if (!text || this.dlgActive) { this.interactBox.setVisible(false); return; }
    this.interactBox.setVisible(true);
    this.interactTxt.setText(text);
    this.interactBg.width = Math.max(260, this.interactTxt.width + 44);
  }

  hurtFlash() {
    this.damageOverlay.setAlpha(0.38);
    this.tweens.add({ targets: this.damageOverlay, alpha: 0, duration: 280 });
  }

  togglePause(force) {
    const next = force !== undefined ? force : !this.pauseBox.visible;
    this.pauseBox.setVisible(next);
    const lvl = this.scene.get('Level');
    if (lvl) {
      if (next) lvl.scene.pause(); else lvl.scene.resume();
    }
  }

  startDialogue(lines, onDone) {
    if (!lines || !lines.length) { onDone?.(); return; }
    this.dlgActive = true;
    this.dlgLines = lines;
    this.dlgIdx = 0;
    this.dlgCb = onDone;
    this.interactBox.setVisible(false);
    this.dlgBox.setVisible(true);
    this.showDlgLine();
  }

  showDlgLine() {
    const line = this.dlgLines[this.dlgIdx];
    const pKey = PORTRAITS[line.who] || PORTRAITS.PROTAGONISTA;
    this.dlgPortrait.setTexture(pKey).setDisplaySize(144, 144);
    this.dlgName.setText(NAMES[line.who] || line.who);
    this.fullDlgText = line.text;
    this.charIdx = 0;
    this.dlgText.setText('');
    this.dlgTyping = true;
    if (this.typeEv) this.typeEv.remove();
    this.typeEv = this.time.addEvent({
      delay: 18, loop: true,
      callback: () => {
        this.charIdx++;
        this.dlgText.setText(this.fullDlgText.slice(0, this.charIdx));
        if (this.charIdx % 3 === 0) SFX.text();
        if (this.charIdx >= this.fullDlgText.length) this.finishDlgType();
      },
    });
  }

  finishDlgType() {
    if (this.typeEv) this.typeEv.remove();
    this.dlgText.setText(this.fullDlgText);
    this.dlgTyping = false;
  }

  advanceDialogue() {
    if (this.dlgTyping) { this.finishDlgType(); return; }
    this.dlgIdx++;
    if (this.dlgIdx < this.dlgLines.length) {
      this.showDlgLine();
    } else {
      this.dlgActive = false;
      this.dlgBox.setVisible(false);
      const cb = this.dlgCb; this.dlgCb = null;
      cb?.();
    }
  }
}
