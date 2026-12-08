import Phaser from 'phaser';
import { W, H, FONT, PORTRAITS, NAMES } from '../core/constants.js';
import { DIALOGUES } from '../data/dialogues.js';
import { SFX, playMusic } from '../core/audio.js';
import { State } from '../core/state.js';

export class StoryScene extends Phaser.Scene {
  constructor() { super('Story'); }

  init(data) {
    this.mode = data?.mode || 'intro';
  }

  create() {
    playMusic('fireplace');
    this.cameras.main.fadeIn(900, 5, 3, 7);

    // Fundo quente de lareira gótica
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0b0508, 0x0b0508, 0x2a100c, 0x160808, 1);
    bg.fillRect(0, 0, W, H);

    // Brilho pulsante da lareira ao centro
    const fireGlow = this.add.image(W / 2, H * 0.56, 'glow')
      .setTint(0xff7a22).setBlendMode('ADD').setScale(4.2).setAlpha(0.38);
    this.tweens.add({
      targets: fireGlow, alpha: 0.52, scale: 4.6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut',
    });

    // Faíscas da lareira subindo
    this.add.particles(0, 0, 'dot', {
      x: { min: W * 0.35, max: W * 0.65 }, y: H * 0.72,
      lifespan: { min: 2200, max: 4200 },
      speedY: { min: -120, max: -40 }, speedX: { min: -30, max: 30 },
      scale: { start: 0.6, end: 0 }, alpha: { start: 0.9, end: 0 },
      tint: [0xffcc66, 0xff7722, 0xd0202f], blendMode: 'ADD', frequency: 80,
    });

    // Retratos do Avô (esquerda) e Neto (direita)
    this.leftPortrait = this.add.image(W * 0.25, H * 0.42, PORTRAITS.AVO).setDisplaySize(290, 290);
    this.rightPortrait = this.add.image(W * 0.75, H * 0.42, PORTRAITS.NETO).setDisplaySize(290, 290);
    this.leftFrame = this.add.rectangle(W * 0.25, H * 0.42, 298, 298).setStrokeStyle(3, 0xd6b26e).setFillStyle(0, 0);
    this.rightFrame = this.add.rectangle(W * 0.75, H * 0.42, 298, 298).setStrokeStyle(3, 0xd6b26e).setFillStyle(0, 0);

    // Vinheta
    this.add.image(W / 2, H / 2, 'vignette').setAlpha(0.75);

    const header = this.mode === 'intro' ? 'PRÓLOGO — A LAREIRA' : 'FIM DO ATO I — INTERLÚDIO DA LAREIRA';
    this.add.text(W / 2, 46, header, {
      fontFamily: FONT.head, fontSize: '20px', color: '#d6b26e', letterSpacing: 6,
    }).setOrigin(0.5);

    // Caixa de diálogo
    this.add.rectangle(W / 2, H - 110, W - 160, 150, 0x0b0710, 0.92).setStrokeStyle(2, 0xb8222f);
    this.nameTxt = this.add.text(110, H - 170, '', {
      fontFamily: FONT.head, fontSize: '20px', color: '#d6b26e',
    });
    this.bodyTxt = this.add.text(110, H - 134, '', {
      fontFamily: FONT.body, fontSize: '24px', color: '#f0e6d2',
      wordWrap: { width: W - 220 }, lineSpacing: 6,
    });
    this.promptTxt = this.add.text(W - 110, H - 52, '[E / Espaço / Clique]', {
      fontFamily: FONT.head, fontSize: '14px', color: '#b8222f',
    }).setOrigin(1, 0.5);

    this.lines = this.mode === 'intro' ? DIALOGUES.fireplace_intro : DIALOGUES.fireplace_outro;
    this.idx = 0;
    this.typing = false;
    this.showLine();

    const advance = () => {
      SFX.unlock();
      if (this.typing) { this.finishType(); return; }
      this.idx++;
      if (this.idx < this.lines.length) this.showLine();
      else this.finish();
    };
    this.input.on('pointerdown', advance);
    this.input.keyboard.on('keydown-E', advance);
    this.input.keyboard.on('keydown-SPACE', advance);
    this.input.keyboard.on('keydown-ENTER', advance);
  }

  showLine() {
    const line = this.lines[this.idx];
    const isAvo = line.who === 'AVO';
    this.leftPortrait.setAlpha(isAvo ? 1 : 0.42).setScale(isAvo ? this.leftPortrait.scaleX : this.leftPortrait.scaleX);
    this.rightPortrait.setAlpha(isAvo ? 0.42 : 1);
    this.leftFrame.setStrokeStyle(3, isAvo ? 0xff8a2a : 0x4a3a30);
    this.rightFrame.setStrokeStyle(3, isAvo ? 0x4a3a30 : 0xff8a2a);
    this.nameTxt.setText(NAMES[line.who] || line.who);
    this.fullText = line.text;
    this.charIdx = 0;
    this.bodyTxt.setText('');
    this.typing = true;
    if (this.typeTimer) this.typeTimer.remove();
    this.typeTimer = this.time.addEvent({
      delay: 22, loop: true,
      callback: () => {
        this.charIdx++;
        this.bodyTxt.setText(this.fullText.slice(0, this.charIdx));
        if (this.charIdx % 3 === 0) SFX.text();
        if (this.charIdx >= this.fullText.length) this.finishType();
      },
    });
  }

  finishType() {
    if (this.typeTimer) this.typeTimer.remove();
    this.bodyTxt.setText(this.fullText);
    this.typing = false;
  }

  finish() {
    if (this.done) return;
    this.done = true;
    if (this.mode === 'intro') {
      this.cameras.main.fadeOut(700, 5, 3, 7);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('Level', { level: 'clearing' });
      });
    } else {
      // Fim do Ato I — mostrar tela de conclusão com opção de voltar ao Hall (agora com Hank!) ou Menu
      this.showAct1Complete();
    }
  }

  showAct1Complete() {
    const box = this.add.container(W / 2, H / 2).setDepth(300);
    box.add(this.add.rectangle(0, 0, W, H, 0x050307, 0.88).setInteractive());
    box.add(this.add.rectangle(0, 0, 680, 340, 0x120b18, 0.98).setStrokeStyle(2, 0xd6b26e));
    box.add(this.add.text(0, -108, 'ATO I CONCLUÍDO', {
      fontFamily: FONT.title, fontSize: '40px', color: '#e8dcc0',
    }).setOrigin(0.5));
    box.add(this.add.text(0, -40, 'Hank agora está no Hall da Biblioteca.\nO Arquivo Profundo (Ato II) aguarda nas próximas atualizações.', {
      fontFamily: FONT.body, fontSize: '21px', color: '#c8bca6', align: 'center', lineSpacing: 8,
    }).setOrigin(0.5));

    const btnHub = this.add.text(-135, 86, '[ VOLTAR AO HALL ]', {
      fontFamily: FONT.head, fontSize: '20px', color: '#ff3346',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    const btnTitle = this.add.text(145, 86, '[ MENU PRINCIPAL ]', {
      fontFamily: FONT.head, fontSize: '20px', color: '#d6b26e',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    btnHub.on('pointerdown', () => {
      SFX.select(); State.heal();
      this.scene.start('Level', { level: 'hall' });
    });
    btnTitle.on('pointerdown', () => {
      SFX.select();
      this.scene.start('Title');
    });
    box.add([btnHub, btnTitle]);
  }
}
