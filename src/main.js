import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { StoryScene } from './scenes/StoryScene.js';
import { LevelScene } from './scenes/LevelScene.js';
import { UIScene } from './scenes/UIScene.js';
import { W, H } from './core/constants.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: '#050307',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 1500 }, debug: false, tileBias: 40 },
  },
  input: { gamepad: true },
  render: { antialias: true, roundPixels: true },
  scene: [BootScene, TitleScene, StoryScene, LevelScene, UIScene],
};

window.game = new Phaser.Game(config);
