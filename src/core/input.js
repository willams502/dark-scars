// Controles unificados: teclado + mouse + gamepad
import Phaser from 'phaser';

const K = Phaser.Input.Keyboard.KeyCodes;

export class Controls {
  constructor(scene) {
    this.scene = scene;
    const kb = scene.input.keyboard;
    this.keys = kb.addKeys({
      left: K.A, right: K.D, up: K.W, down: K.S,
      left2: K.LEFT, right2: K.RIGHT, up2: K.UP, down2: K.DOWN,
      jump: K.SPACE, attack: K.J, shield: K.K, dash: K.SHIFT, dash2: K.L,
      seal: K.Q, interact: K.E, enter: K.ENTER, pause: K.ESC,
    });
    kb.addCapture([K.SPACE, K.UP, K.DOWN, K.LEFT, K.RIGHT]);
    this.mouseAttack = false;
    this.mouseShield = false;
    scene.input.mouse?.disableContextMenu();
    scene.input.on('pointerdown', (p) => {
      if (p.rightButtonDown()) this.mouseShield = true; else this._mouseAttackQueued = true;
    });
    scene.input.on('pointerup', (p) => { if (!p.rightButtonDown()) this.mouseShield = false; });
    this.prevPad = {};
  }

  pad() {
    const gp = this.scene.input.gamepad;
    return gp && gp.total ? gp.getPad(0) : null;
  }

  _padState() {
    const p = this.pad();
    if (!p) return {};
    const ax = p.leftStick ? p.leftStick.x : 0;
    const ay = p.leftStick ? p.leftStick.y : 0;
    const b = (i) => !!(p.buttons[i] && p.buttons[i].pressed);
    return {
      left: ax < -0.35 || b(14), right: ax > 0.35 || b(15), up: ay < -0.5 || b(12), down: ay > 0.5 || b(13),
      jump: b(0), attack: b(2), shield: b(4) || b(6), dash: b(5) || b(7) || b(1), seal: b(3),
      interact: b(3) || b(0), pause: b(9),
    };
  }

  // chamado uma vez por frame pela cena
  update() {
    const k = this.keys;
    const pad = this._padState();
    const D = Phaser.Input.Keyboard.JustDown;
    const now = {
      left: k.left.isDown || k.left2.isDown || pad.left,
      right: k.right.isDown || k.right2.isDown || pad.right,
      up: k.up.isDown || k.up2.isDown || pad.up,
      down: k.down.isDown || k.down2.isDown || pad.down,
      jumpHeld: k.jump.isDown || pad.jump,
      shield: k.shield.isDown || this.mouseShield || pad.shield,
    };
    const edge = (name, val) => { const was = this.prevPad[name]; this.prevPad[name] = val; return val && !was; };
    now.jump = D(k.jump) || D(k.up) || D(k.up2) || edge('jump', pad.jump);
    now.jumpHeld = now.jumpHeld || k.up.isDown || k.up2.isDown;
    now.attack = D(k.attack) || this._mouseAttackQueued || edge('attack', pad.attack);
    now.dash = D(k.dash) || D(k.dash2) || edge('dash', pad.dash);
    now.seal = D(k.seal) || edge('seal', pad.seal);
    now.interact = D(k.interact) || edge('interact', pad.interact);
    now.confirm = now.interact || D(k.enter) || now.jump || now.attack;
    now.pause = D(k.pause) || edge('pause', pad.pause);
    this._mouseAttackQueued = false;
    this.state = now;
    return now;
  }
}
