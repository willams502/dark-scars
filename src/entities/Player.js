import Phaser from 'phaser';
import { SFX } from '../core/audio.js';
import { State } from '../core/state.js';

const SCALE = 1.25;

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player_sheet', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setScale(SCALE);
    this.setOrigin(0.5, 0.98);
    this.body.setSize(32, 76).setOffset(94, 34);
    this.body.setMaxVelocity(900, 1100);
    this.setDepth(50);
    this.play('ps_idle');

    this.facing = 1;
    this.state = 'idle';
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.dashTime = 0;
    this.dashCd = 0;
    this.invuln = 0;
    this.attackTime = 0;
    this.attackStep = 0;
    this.comboWindow = 0;
    this.hitThisSwing = new Set();
    this.shielding = false;
    this.locked = false; // cutscene
    this.wasOnGround = false;
    this.animT = 0;
    this.dead = false;
    this.manaRegen = 0;

    // brilho do escudo
    this.shieldFx = scene.add.image(x, y, 'glow').setTint(0x7fb0ff).setBlendMode('ADD')
      .setScale(0.5, 0.8).setAlpha(0).setDepth(51);
    // luz pessoal suave
    this.light = scene.add.image(x, y, 'glow').setTint(0xffb070).setBlendMode('ADD')
      .setScale(2.2).setAlpha(0.12).setDepth(5);
  }

  get onGround() { return this.body.blocked.down || this.body.touching.down; }

  update(dt, c) {
    const body = this.body;
    const ms = dt * 1000;
    this.invuln = Math.max(0, this.invuln - ms);
    this.dashCd = Math.max(0, this.dashCd - ms);
    this.comboWindow = Math.max(0, this.comboWindow - ms);
    this.animT += dt;

    // regen de mana
    this.manaRegen += dt;
    if (this.manaRegen > 0.5) { this.manaRegen = 0; State.data.mana = Math.min(State.data.maxMana, State.data.mana + 1.5); }

    if (this.dead) { body.setVelocityX(body.velocity.x * 0.9); this.syncFx(); return; }

    const ground = this.onGround;
    if (ground) this.coyote = 100; else this.coyote -= ms;
    if (ground && !this.wasOnGround && body.velocity.y >= 0) {
      this.landSquash = 1; SFX.land();
      this.scene.dust?.(this.x, this.y, 6);
    }
    this.wasOnGround = ground;

    if (this.locked || !c) {
      body.setVelocityX(ground ? body.velocity.x * 0.7 : body.velocity.x);
      this.animate(dt, ground);
      this.syncFx();
      return;
    }

    if (c.jump) this.jumpBuffer = 130; else this.jumpBuffer -= ms;

    const armed = State.data.hasWeapon;

    // ---- DASH ----
    if (this.dashTime > 0) {
      this.dashTime -= ms;
      body.setVelocity(this.facing * 760, 0);
      if (Math.random() < 0.6) this.scene.afterImage?.(this);
      if (this.dashTime <= 0) { body.setAllowGravity(true); body.setVelocityX(this.facing * 260); }
      this.animate(dt, ground); this.syncFx();
      return;
    }
    if (c.dash && this.dashCd <= 0 && this.attackTime <= 0) {
      if (c.left) this.facing = -1; if (c.right) this.facing = 1;
      this.dashTime = 190; this.dashCd = 560; this.invuln = Math.max(this.invuln, 230);
      body.setAllowGravity(false); SFX.dash();
      this.scene.dust?.(this.x, this.y, 8);
      this.shielding = false;
      this.animate(dt, ground); this.syncFx();
      return;
    }

    // ---- ESCUDO ----
    this.shielding = armed && c.shield && this.attackTime <= 0;

    // ---- ATAQUE ----
    if (armed && c.attack && this.attackTime <= 0 && !this.shielding) {
      this.attackStep = this.comboWindow > 0 ? (this.attackStep % 3) + 1 : 1;
      this.attackTime = this.attackStep === 3 ? 340 : 250;
      this.hitThisSwing.clear();
      this.scene.spawnSlash?.(this, this.attackStep);
      SFX.slash();
      if (ground) body.setVelocityX(this.facing * (this.attackStep === 3 ? 260 : 120));
    }
    if (this.attackTime > 0) {
      this.attackTime -= ms;
      const total = this.attackStep === 3 ? 340 : 250;
      const elapsed = total - this.attackTime;
      if (elapsed > 40 && elapsed < 180) this.scene.playerAttackHit?.(this);
      if (this.attackTime <= 0) this.comboWindow = 320;
    }

    // ---- SELO DE SANGUE ----
    if (armed && c.seal && State.data.mana >= 25 && this.attackTime <= 0) {
      State.data.mana -= 25;
      this.scene.castBloodSeal?.(this);
      SFX.magic();
    }

    // ---- MOVIMENTO ----
    let move = 0;
    if (c.left) move -= 1;
    if (c.right) move += 1;
    if (move !== 0 && this.attackTime <= 0) this.facing = move;
    let speed = 300;
    if (this.shielding) speed = ground ? 0 : 140;
    if (this.attackTime > 0) speed = ground ? 40 : 220;
    const target = move * speed;
    const accel = ground ? 0.35 : 0.18;
    if (this.attackTime > 0 && ground && Math.abs(body.velocity.x) > speed) {
      body.setVelocityX(body.velocity.x * 0.85);
    } else {
      body.setVelocityX(Phaser.Math.Linear(body.velocity.x, target, accel));
    }

    // ---- PULO ----
    if (this.jumpBuffer > 0 && this.coyote > 0 && !this.shielding) {
      body.setVelocityY(-690);
      this.jumpBuffer = 0; this.coyote = 0;
      this.stretch = 1; SFX.jump();
    }
    // pulo variável (dropping through one-way com baixo+pulo)
    if (!c.jumpHeld && body.velocity.y < -250) body.setVelocityY(body.velocity.y * 0.6);
    if (c.down && c.jump && ground) this.dropThrough = 220;
    if (this.dropThrough > 0) this.dropThrough -= ms;

    this.animate(dt, ground);
    this.syncFx();
  }

  animate(dt, ground) {
    const vx = this.body.velocity.x;
    const vy = this.body.velocity.y;
    let sx = SCALE, sy = SCALE;
    this.landSquash = Math.max(0, (this.landSquash || 0) - dt * 6);
    this.stretch = Math.max(0, (this.stretch || 0) - dt * 5);

    let anim = 'ps_idle';
    if (this.dashTime > 0) anim = 'ps_dash';
    else if (this.attackTime > 0) anim = `ps_attack${this.attackStep || 1}`;
    else if (this.shielding) anim = 'ps_shield';
    else if (!ground) anim = vy < 0 ? 'ps_jump' : 'ps_fall';
    else if (Math.abs(vx) > 25) anim = 'ps_run';

    if (this.anims.currentAnim?.key !== anim) this.play(anim, true);

    sy *= 1 - this.landSquash * 0.12;
    sx *= 1 + this.landSquash * 0.08;
    sy *= 1 + this.stretch * 0.08;
    sx *= 1 - this.stretch * 0.05;

    this.setScale(sx, sy);
    this.setRotation(anim === 'ps_run' ? this.facing * 0.04 : 0);
    this.setFlipX(this.facing < 0);
    this.setOrigin(0.5, 0.98);

    // piscar com invulnerabilidade
    if (this.invuln > 0 && this.dashTime <= 0) this.setAlpha(Math.floor(this.invuln / 70) % 2 ? 0.35 : 1);
    else this.setAlpha(1);
  }

  syncFx() {
    this.shieldFx.setPosition(this.x + this.facing * 26, this.y - 48);
    this.shieldFx.setAlpha(this.shielding ? 0.55 + Math.sin(this.animT * 20) * 0.1 : 0);
    this.light.setPosition(this.x, this.y - 45);
  }

  // retorna true se o golpe foi bloqueado
  takeDamage(amount, fromX, opts = {}) {
    if (this.dead || this.invuln > 0 || this.locked) return false;
    const fromFront = (fromX - this.x) * this.facing > 0;
    if (this.shielding && fromFront && !opts.unblockable) {
      SFX.block();
      this.body.setVelocityX(-this.facing * 200);
      this.scene.blockFx?.(this.x + this.facing * 30, this.y - 50);
      State.data.mana = Math.min(State.data.maxMana, State.data.mana + 4);
      return true;
    }
    State.data.hp = Math.max(0, State.data.hp - amount);
    this.invuln = 900;
    const dir = fromX < this.x ? 1 : -1;
    this.body.setVelocity(dir * 320, -320);
    this.attackTime = 0; this.dashTime = 0; this.body.setAllowGravity(true);
    SFX.hurt();
    this.scene.cameras.main.shake(160, 0.008);
    this.scene.hurtFlash?.();
    if (State.data.hp <= 0) this.scene.onPlayerDeath?.();
    return false;
  }

  destroy(fromScene) {
    this.shieldFx?.destroy(); this.light?.destroy();
    super.destroy(fromScene);
  }
}
