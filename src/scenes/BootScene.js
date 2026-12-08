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

    // Spritesheets oficiais de gameplay extraídas das suas fichas
    this.load.spritesheet('player_sheet', 'assets/sprites/player_sheet.png', { frameWidth: 220, frameHeight: 112 });
    this.load.spritesheet('zaliel_sheet', 'assets/sprites/zaliel_sheet.png', { frameWidth: 112, frameHeight: 112 });
    this.load.spritesheet('maya_sheet', 'assets/sprites/maya_sheet.png', { frameWidth: 148, frameHeight: 112 });
    this.load.spritesheet('elfa_sheet', 'assets/sprites/elfa_sheet.png', { frameWidth: 168, frameHeight: 112 });

    // Sprites de chefes e fallback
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
    // Filtro pixel-art nítido nas sheets oficiais
    for (const k of ['player_sheet', 'zaliel_sheet', 'maya_sheet', 'elfa_sheet']) {
      this.textures.get(k)?.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    const mk = (key, sheet, frames, frameRate, repeat = -1) => {
      if (this.anims.exists(key)) return;
      this.anims.create({
        key,
        frames: frames.map((frame) => ({ key: sheet, frame })),
        frameRate,
        repeat,
      });
    };
    // Animações do Protagonista (da tira oficial)
    mk('ps_idle', 'player_sheet', [0, 1], 3, -1);
    mk('ps_run', 'player_sheet', [1, 2, 0, 2], 10, -1);
    mk('ps_jump', 'player_sheet', [2], 1, 0);
    mk('ps_fall', 'player_sheet', [5], 1, 0);
    mk('ps_attack1', 'player_sheet', [3], 1, 0);
    mk('ps_attack2', 'player_sheet', [4], 1, 0);
    mk('ps_attack3', 'player_sheet', [6], 1, 0);
    mk('ps_shield', 'player_sheet', [0], 1, 0);
    mk('ps_dash', 'player_sheet', [5], 1, 0);

    // Animações de NPCs (das tiras oficiais)
    mk('z_idle', 'zaliel_sheet', [0, 1, 2, 1], 4, -1);
    mk('m_idle', 'maya_sheet', [0, 1, 0, 3], 4, -1);
    mk('e_idle', 'elfa_sheet', [0, 1, 2, 1], 3, -1);

    const el = document.getElementById('loading');
    if (el) el.remove();
    this.scene.start('Title');
  }
}
