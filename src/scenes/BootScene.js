import Phaser from 'phaser';
import { generateTextures } from '../core/textures.js';
import { W, H, FONT } from '../core/constants.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    const barBg = this.add.rectangle(W / 2, H / 2 + 24, 360, 8, 0x1a1220).setOrigin(0.5);
    const bar = this.add.rectangle(W / 2 - 180, H / 2 + 24, 0, 8, 0xb8222f).setOrigin(0, 0.5);
    const txt = this.add.text(W / 2, H / 2 - 14, 'CARREGANDO ARQUIVOS…', {
      fontFamily: FONT.head, fontSize: '18px', color: '#d6b26e', letterSpacing: 4,
    }).setOrigin(0.5);

    this.load.on('progress', (p) => { bar.width = 360 * p; });
    this.load.on('complete', () => { barBg.destroy(); bar.destroy(); txt.destroy(); });

    // Sprites de personagens
    this.load.image('player', 'assets/sprites/player.png');
    this.load.image('zaliel', 'assets/sprites/zaliel.png');
    this.load.image('maya', 'assets/sprites/maya.png');
    this.load.image('bibliotecaria', 'assets/sprites/bibliotecaria.png');
    this.load.image('golem', 'assets/sprites/golem.png');
    this.load.image('hank', 'assets/sprites/hank.png');

    // Retratos HD (recortados da ficha estilo Castlevania + retrato oficial do Hank)
    this.load.image('p_protagonista', 'assets/portraits/hd_protagonista.jpg');
    this.load.image('p_zaliel', 'assets/portraits/hd_zaliel.jpg');
    this.load.image('p_maya', 'assets/portraits/hd_maya.jpg');
    this.load.image('p_maya_branca', 'assets/portraits/hd_maya.jpg');
    this.load.image('p_bibliotecaria', 'assets/portraits/hd_bibliotecaria.jpg');
    this.load.image('p_avo', 'assets/portraits/hd_avo.jpg');
    this.load.image('p_neto', 'assets/portraits/hd_neto.jpg');
    this.load.image('p_hank', 'assets/portraits/hank.jpg');

    // Key art da tela de título
    this.load.image('keyart_castle', 'assets/portraits/keyart_castle.jpg');
  }

  create() {
    generateTextures(this);
    const el = document.getElementById('loading');
    if (el) el.remove();
    this.scene.start('Title');
  }
}
