import Phaser from 'phaser';
import { SFX } from '../core/audio.js';

// ---------------------------------------------------------------- BASE
export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, tex, opts = {}) {
    super(scene, x, y, tex);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1);
    this.setScale(opts.scale || 1);
    this.baseScale = opts.scale || 1;
    this.maxHp = this.hp = opts.hp || 20;
    this.contactDamage = opts.damage ?? 10;
    this.facing = -1;
    this.flash = 0;
    this.stun = 0;
    this.t = Math.random() * 10;
    this.dead = false;
    this.isBoss = false;
    this.knockResist = opts.knockResist || 0;
    this.setDepth(40);
  }

  hurt(dmg, fromX, knock = 1) {
    if (this.dead || this.invulnerable) return false;
    this.hp -= dmg * (this.damageMul || 1);
    this.flash = 90;
    this.setTintFill(0xffffff);
    const dir = this.x >= fromX ? 1 : -1;
    if (this.body && this.knockResist < 1) {
      const k = (1 - this.knockResist) * knock;
      this.body.setVelocityX(dir * 260 * k);
      if (this.body.allowGravity) this.body.setVelocityY(-140 * k);
      this.stun = Math.max(this.stun, 180 * k);
    }
    this.scene.burst(this.x, this.y - this.displayHeight / 2, 0xff3346, 8);
    SFX.hit();
    if (this.hp <= 0) this.die();
    return true;
  }

  die() {
    this.dead = true;
    SFX.enemyDie();
    this.scene.burst(this.x, this.y - this.displayHeight / 2, 0x20102a, 22, 1.4);
    this.scene.burst(this.x, this.y - this.displayHeight / 2, 0xff3346, 10);
    this.scene.dropLoot(this.x, this.y - 20, this.lootChance ?? 0.35);
    this.scene.tweens.add({
      targets: this, alpha: 0, scaleY: this.scaleY * 0.2, duration: 260,
      onComplete: () => this.destroy(),
    });
    if (this.body) this.body.enable = false;
    this.onDeath?.();
  }

  tickCommon(dt) {
    const ms = dt * 1000;
    this.t += dt;
    if (this.flash > 0) { this.flash -= ms; if (this.flash <= 0) this.clearTint(); }
    if (this.stun > 0) this.stun -= ms;
  }

  aheadSolid(dir) {
    const fx = this.x + dir * (this.body.width / 2 + 6);
    const wall = this.scene.isSolidAt(fx, this.y - 20);
    const floor = this.scene.isSolidAt(fx, this.y + 8);
    return { wall, floor };
  }
}

// ---------------------------------------------------------------- MANCHA DE TINTA
export class InkBlob extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'ink', { hp: 20, damage: 10, scale: 1 });
    this.body.setSize(58, 36).setOffset(7, 16);
    this.lunge = 0;
    this.cd = 800 + Math.random() * 800;
    this.speed = 70;
  }
  update(dt, player) {
    if (this.dead) return;
    this.tickCommon(dt);
    const ms = dt * 1000;
    this.cd -= ms;
    const ground = this.body.blocked.down;
    const dx = player.x - this.x, dy = player.y - this.y;
    if (this.stun > 0) return;
    if (ground) {
      if (Math.abs(dx) < 280 && Math.abs(dy) < 90 && this.cd <= 0 && !player.dead) {
        this.facing = Math.sign(dx) || 1;
        this.body.setVelocity(this.facing * 360, -280);
        this.cd = 1600;
      } else {
        const a = this.aheadSolid(this.facing);
        if (a.wall || !a.floor) this.facing *= -1;
        this.body.setVelocityX(this.facing * this.speed);
      }
    }
    const s = Math.sin(this.t * 8) * 0.08;
    this.setScale(this.baseScale * (1 + s), this.baseScale * (1 - s));
    this.setFlipX(this.facing > 0);
  }
}

// ---------------------------------------------------------------- TOMO SENTINELA
export class SentinelTome extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'tome', { hp: 20, damage: 8, scale: 0.9 });
    this.setOrigin(0.5, 0.5);
    this.body.setAllowGravity(false);
    this.body.setSize(56, 40).setOffset(7, 8);
    this.home = new Phaser.Math.Vector2(x, y);
    this.cd = 1500 + Math.random() * 1200;
    this.charging = 0;
    this.glow = scene.add.image(x, y, 'glow').setTint(0x7fb0ff).setBlendMode('ADD').setScale(0.4).setAlpha(0.5).setDepth(39);
  }
  update(dt, player) {
    if (this.dead) { this.glow?.destroy(); this.glow = null; return; }
    this.tickCommon(dt);
    const ms = dt * 1000;
    const dx = player.x - this.x, dy = (player.y - 60) - this.y;
    const dist = Math.hypot(dx, dy);
    let tx = this.home.x, ty = this.home.y + Math.sin(this.t * 2) * 20;
    if (dist < 620) {
      tx = player.x - Math.sign(dx || 1) * 240;
      ty = Math.min(player.y - 170, this.home.y + 60) + Math.sin(this.t * 2.4) * 18;
    }
    if (this.stun <= 0) {
      this.body.setVelocity((tx - this.x) * 1.4, (ty - this.y) * 1.4);
    } else {
      this.body.velocity.scale(0.9);
    }
    this.facing = Math.sign(dx) || 1;
    this.cd -= ms;
    if (dist < 620 && this.cd <= 0 && !player.dead) {
      this.charging = 450; this.cd = 2400 + Math.random() * 800;
    }
    if (this.charging > 0) {
      this.charging -= ms;
      this.glow.setScale(0.4 + (1 - this.charging / 450) * 0.6).setAlpha(0.9);
      if (this.charging <= 0) {
        const a = Math.atan2((player.y - 50) - this.y, player.x - this.x);
        this.scene.spawnEnemyProjectile(this.x, this.y, Math.cos(a) * 330, Math.sin(a) * 330, 'rune', { damage: 10, tint: 0xcfe0ff });
        SFX.enemyShot();
      }
    } else {
      this.glow.setScale(0.4).setAlpha(0.45);
    }
    this.glow.setPosition(this.x, this.y);
    this.setRotation(Math.sin(this.t * 3) * 0.12);
    this.setFlipX(this.facing < 0);
  }
  destroy(s) { this.glow?.destroy(); super.destroy(s); }
}

// ---------------------------------------------------------------- ESCRIBA OCO
export class HollowScribe extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'scribe', { hp: 45, damage: 12, scale: 1, knockResist: 0.5 });
    this.body.setSize(44, 92).setOffset(22, 16);
    this.mode = 'walk';
    this.timer = 0;
    this.cd = 600;
    this.lootChance = 0.6;
  }
  update(dt, player) {
    if (this.dead) { this.line?.destroy(); return; }
    this.tickCommon(dt);
    const ms = dt * 1000;
    const dx = player.x - this.x;
    this.cd -= ms;
    if (this.stun > 0 && this.mode !== 'thrust') { this.line?.setVisible(false); this.mode = 'walk'; return; }
    if (this.mode === 'walk') {
      if (Math.abs(dx) < 520 && Math.abs(player.y - this.y) < 140) {
        this.facing = Math.sign(dx) || 1;
        const a = this.aheadSolid(this.facing);
        this.body.setVelocityX(a.floor && !a.wall ? this.facing * 90 : 0);
        if (Math.abs(dx) < 240 && this.cd <= 0) {
          this.mode = 'tele'; this.timer = 600; this.body.setVelocityX(0);
          if (!this.line) this.line = this.scene.add.rectangle(0, 0, 230, 4, 0xff3346).setOrigin(0, 0.5).setDepth(39).setBlendMode('ADD');
          this.line.setVisible(true);
        }
      } else {
        this.body.setVelocityX(0);
      }
    } else if (this.mode === 'tele') {
      this.timer -= ms;
      this.line.setPosition(this.x, this.y - 4).setScale(this.facing, 1).setAlpha(0.4 + Math.sin(this.t * 40) * 0.4);
      this.setX(this.x + Math.sin(this.t * 60) * 0.8);
      if (this.timer <= 0) { this.mode = 'thrust'; this.timer = 280; this.line.setVisible(false); this.contactDamage = 18; SFX.dash(); }
    } else if (this.mode === 'thrust') {
      this.timer -= ms;
      const a = this.aheadSolid(this.facing);
      this.body.setVelocityX(a.floor && !a.wall ? this.facing * 620 : 0);
      if (Math.random() < 0.5) this.scene.afterImage(this, 0xb8873e);
      if (this.timer <= 0) { this.mode = 'walk'; this.cd = 1300; this.contactDamage = 12; this.body.setVelocityX(0); }
    }
    this.setFlipX(this.facing < 0);
    const b = Math.sin(this.t * 10) * (Math.abs(this.body.velocity.x) > 10 ? 0.03 : 0.005);
    this.setScale(this.baseScale, this.baseScale * (1 + b));
  }
  destroy(s) { this.line?.destroy(); super.destroy(s); }
}

// ---------------------------------------------------------------- GUARDIÃO DO ÍNDICE (mini-boss)
export class IndexGuardian extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'golem', { hp: 260, damage: 14, scale: 0.85, knockResist: 1 });
    this.body.setSize(130, 170).setOffset(41, 22);
    this.isBoss = true;
    this.bossName = 'O GUARDIÃO DO ÍNDICE';
    this.mode = 'idle';
    this.timer = 1200;
    this.summoned = false;
    this.lootChance = 1;
  }
  update(dt, player) {
    if (this.dead) { this.ring?.destroy(); return; }
    this.tickCommon(dt);
    const ms = dt * 1000;
    const dx = player.x - this.x;
    this.timer -= ms;
    if (!this.summoned && this.hp < this.maxHp * 0.5) {
      this.summoned = true;
      this.scene.bark('Páginas, ao meu chamado!', this.x, this.y - 190, '#9cc4ff');
      for (const off of [-220, 220]) {
        const t = this.scene.addEnemy(new SentinelTome(this.scene, this.x + off, this.y - 260));
        this.scene.burst(t.x, t.y, 0x7fb0ff, 14);
      }
    }
    switch (this.mode) {
      case 'idle':
        this.body.setVelocityX(0);
        if (this.timer <= 0) this.pick(dx);
        break;
      case 'walk':
        this.facing = Math.sign(dx) || 1;
        this.body.setVelocityX(this.facing * 80);
        if (Math.abs(dx) < 170 || this.timer <= 0) this.pick(dx);
        break;
      case 'swingTele':
        this.body.setVelocityX(0);
        this.setRotation(Math.sin(this.t * 30) * 0.03);
        if (this.timer <= 0) {
          this.mode = 'swing'; this.timer = 420; SFX.slam();
          this.ring = this.scene.add.image(this.x, this.y - 70, 'ring').setTint(0xc0b090).setDepth(45).setScale(0.6);
          this.scene.tweens.add({ targets: this.ring, scale: 3, alpha: 0, duration: 420, onComplete: () => { this.ring?.destroy(); this.ring = null; } });
          this.scene.cameras.main.shake(200, 0.01);
        }
        break;
      case 'swing':
        this.setRotation(Math.sin(this.t * 25) * 0.08);
        if (Math.abs(dx) < 200 && Math.abs(player.y - this.y) < 170) player.takeDamage(20, this.x, { unblockable: true });
        if (this.timer <= 0) { this.mode = 'idle'; this.timer = 900; this.setRotation(0); }
        break;
      case 'pages':
        this.body.setVelocityX(0);
        if (this.timer <= 0) {
          this.facing = Math.sign(dx) || 1;
          for (let i = 0; i < 3; i++) {
            const a = -0.25 + i * 0.25;
            this.scene.spawnEnemyProjectile(this.x + this.facing * 60, this.y - 80, this.facing * Math.cos(a) * 340, Math.sin(a) * 340, 'page', { damage: 10, scale: 1.6, spin: true });
          }
          SFX.enemyShot();
          this.mode = 'idle'; this.timer = 1100;
        }
        break;
    }
    this.setFlipX(this.facing > 0);
  }
  pick(dx) {
    const close = Math.abs(dx) < 220;
    const r = Math.random();
    if (close && r < 0.65) { this.mode = 'swingTele'; this.timer = 650; this.scene.bark('!', this.x, this.y - 180, '#ff3346'); }
    else if (!close && r < 0.5) { this.mode = 'pages'; this.timer = 450; }
    else { this.mode = 'walk'; this.timer = 1600; }
  }
  destroy(s) { this.ring?.destroy(); super.destroy(s); }
}

// ---------------------------------------------------------------- HANK (boss)
export class Hank extends Enemy {
  constructor(scene, x, y, bounds) {
    super(scene, x, y, 'hank', { hp: 380, damage: 12, scale: 0.62, knockResist: 1 });
    this.body.setSize(150, 190).setOffset(52, 20);
    this.isBoss = true;
    this.bossName = 'HANK — O FORJADOR ENCURRALADO';
    this.bounds = bounds; // {left, right}
    this.mode = 'dormant';
    this.timer = 0;
    this.phase = 1;
    this.lootChance = 0;
    this.axeGlow = scene.add.image(x, y, 'glow').setTint(0xff8a2a).setBlendMode('ADD').setScale(1.2).setAlpha(0.35).setDepth(39);
  }

  start() { this.mode = 'idle'; this.timer = 900; }

  hurt(dmg, fromX, knock) {
    if (this.mode === 'dormant' || this.mode === 'transition' || this.mode === 'defeated') return false;
    const hit = super.hurt(dmg, fromX, knock);
    if (this.hp <= 0) return hit;
    if (this.phase === 1 && this.hp <= this.maxHp * 0.5) this.beginTransition();
    return hit;
  }

  die() {
    // Hank não morre: ajoelha-se
    this.hp = 1;
    this.mode = 'defeated';
    this.invulnerable = true;
    this.body.setVelocity(0, 0);
    this.clearTint();
    this.contactDamage = 0;
    this.setRotation(0);
    this.scene.tweens.add({ targets: this, scaleY: this.baseScale * 0.82, duration: 500, ease: 'Quad.out' });
    this.scene.onBossDefeated?.(this);
  }

  beginTransition() {
    this.phase = 2;
    this.mode = 'transition';
    this.invulnerable = true;
    this.contactDamage = 0;
    this.body.setVelocity(0, 0);
    const cx = (this.bounds.left + this.bounds.right) / 2;
    this.scene.tweens.add({
      targets: this, x: cx, duration: 700, ease: 'Quad.inOut',
      onComplete: () => {
        SFX.slam(); SFX.bossRoar();
        this.scene.cameras.main.shake(500, 0.02);
        this.scene.cameras.main.flash(300, 255, 120, 40);
        this.scene.onHankPhase2?.(this);
        this.scene.time.delayedCall(2400, () => {
          this.invulnerable = false; this.contactDamage = 14;
          this.mode = 'idle'; this.timer = 600;
        });
      },
    });
  }

  update(dt, player) {
    this.axeGlow.setPosition(this.x + this.facing * 40, this.y - 70);
    this.axeGlow.setAlpha(this.phase === 2 ? 0.55 + Math.sin(this.t * 8) * 0.15 : 0.3);
    if (this.dead) return;
    this.tickCommon(dt);
    const ms = dt * 1000;
    const dx = player.x - this.x;
    if (this.mode === 'dormant' || this.mode === 'transition' || this.mode === 'defeated') {
      const b = Math.sin(this.t * 2) * 0.01;
      if (this.mode !== 'defeated') this.setScale(this.baseScale, this.baseScale * (1 + b));
      return;
    }
    this.timer -= ms;
    const p2 = this.phase === 2;
    switch (this.mode) {
      case 'idle':
        this.facing = Math.sign(dx) || 1;
        this.body.setVelocityX(0);
        if (this.timer <= 0) this.pick(player);
        break;
      case 'walk':
        this.facing = Math.sign(dx) || 1;
        this.body.setVelocityX(this.facing * (p2 ? 150 : 110));
        if (Math.abs(dx) < 150 || this.timer <= 0) this.pick(player);
        break;
      case 'slamTele':
        this.body.setVelocityX(0);
        this.setRotation(-this.facing * 0.15 * Math.min(1, (700 - this.timer) / 400));
        if (this.timer <= 0) this.doSlam();
        break;
      case 'spinTele':
        this.body.setVelocityX(0);
        this.setX(this.x + Math.sin(this.t * 70) * 1.2);
        if (this.timer <= 0) { this.mode = 'spin'; this.timer = p2 ? 1200 : 950; this.contactDamage = 16; SFX.dash(); }
        break;
      case 'spin': {
        this.setRotation(this.rotation + dt * 18 * this.facing);
        const atWall = (this.facing < 0 && this.x < this.bounds.left + 90) || (this.facing > 0 && this.x > this.bounds.right - 90);
        if (atWall) this.facing *= -1;
        this.body.setVelocityX(this.facing * (p2 ? 500 : 430));
        if (Math.random() < 0.6) this.scene.sparks(this.x, this.y - 10, 0xffa040, 2);
        if (this.timer <= 0) { this.mode = 'idle'; this.timer = 700; this.setRotation(0); this.contactDamage = p2 ? 14 : 12; this.body.setVelocityX(0); }
        break;
      }
      case 'chainTele':
        this.body.setVelocityX(0);
        if (this.timer <= 0) {
          this.facing = Math.sign(dx) || 1;
          const proj = this.scene.spawnEnemyProjectile(this.x + this.facing * 60, this.y - 90, this.facing * 720, 0, 'chain', {
            damage: 6, life: 900, rotation: Math.PI / 2, tint: 0xb0a8a0,
            onHitPlayer: (pl) => { pl.body.setVelocity(-this.facing * 640, -260); },
          });
          proj?.setScale(1, 0.5);
          SFX.enemyShot();
          this.mode = 'idle'; this.timer = 800;
        }
        break;
      case 'rain':
        this.body.setVelocityX(0);
        if (this.timer <= 0) { this.mode = 'idle'; this.timer = 600; }
        break;
      case 'chargeTele':
        this.body.setVelocityX(0);
        this.setTint(0xff9a50);
        if (this.timer <= 0) { this.mode = 'charge'; this.timer = 2200; this.damageMul = 0.25; this.contactDamage = 22; SFX.bossRoar(); }
        break;
      case 'charge': {
        this.body.setVelocityX(this.facing * 640);
        if (Math.random() < 0.7) this.scene.afterImage(this, 0xff8a2a);
        const hitWall = (this.facing < 0 && this.x < this.bounds.left + 80) || (this.facing > 0 && this.x > this.bounds.right - 80) || this.body.blocked.left || this.body.blocked.right;
        if (hitWall) {
          SFX.slam(); this.scene.cameras.main.shake(400, 0.02);
          this.scene.burst(this.x + this.facing * 70, this.y - 90, 0xd0c0a0, 30, 1.3);
          this.scene.bark('ARGH! Minha cabeça…', this.x, this.y - 170, '#ffb070');
          this.mode = 'stunned'; this.timer = 2200; this.damageMul = 1.5; this.contactDamage = 0;
          this.body.setVelocityX(-this.facing * 200); this.clearTint();
        } else if (this.timer <= 0) {
          this.mode = 'idle'; this.timer = 600; this.damageMul = 1; this.contactDamage = 14; this.clearTint();
        }
        break;
      }
      case 'stunned':
        this.body.setVelocityX(this.body.velocity.x * 0.9);
        this.setRotation(Math.sin(this.t * 6) * 0.08);
        if (Math.random() < 0.1) this.scene.sparks(this.x, this.y - 200, 0xffe070, 1);
        if (this.timer <= 0) { this.mode = 'idle'; this.timer = 400; this.damageMul = 1; this.contactDamage = 14; this.setRotation(0); }
        break;
    }
    if (this.mode !== 'spin' && this.mode !== 'stunned' && this.mode !== 'slamTele') this.setRotation(0);
    this.setFlipX(this.facing < 0);
  }

  pick(player) {
    const dx = player.x - this.x;
    const dist = Math.abs(dx);
    const p2 = this.phase === 2;
    this.facing = Math.sign(dx) || 1;
    const r = Math.random();
    if (dist > 460 && r < 0.45) {
      this.mode = 'chainTele'; this.timer = 450;
      this.scene.bark(Math.random() < 0.5 ? 'Vem cá, moleque!' : 'Fica parado!', this.x, this.y - 160, '#ffb070');
      return;
    }
    if (p2 && r < 0.22) {
      this.mode = 'chargeTele'; this.timer = 700;
      this.scene.bark('INVESTIDA BLINDADA!', this.x, this.y - 160, '#ff8a2a');
      return;
    }
    if (p2 && r < 0.42) {
      this.mode = 'rain'; this.timer = 1300;
      this.scene.hankSparkRain?.(this, player);
      return;
    }
    if (r < 0.7) {
      this.mode = 'slamTele'; this.timer = 700;
      if (Math.random() < 0.3) this.scene.bark('Defende isso com esse escudinho de latão!', this.x, this.y - 160, '#ffb070');
      return;
    }
    if (r < 0.9 || dist < 300) { this.mode = 'spinTele'; this.timer = 520; return; }
    this.mode = 'walk'; this.timer = 1200;
  }

  doSlam() {
    this.setRotation(this.facing * 0.1);
    SFX.slam();
    this.scene.cameras.main.shake(250, 0.015);
    this.scene.burst(this.x + this.facing * 80, this.y - 6, 0xff8a2a, 20);
    const dirs = this.phase === 2 ? [-1, 1] : [this.facing];
    for (const d of dirs) this.scene.fireFissure(this.x + d * 70, this.y, d, this.phase === 2 ? 14 : 12);
    if (this.phase === 2) {
      // onda extra rápida à frente
      this.scene.time.delayedCall(350, () => { if (!this.dead && this.mode !== 'defeated') this.scene.fireFissure(this.x + this.facing * 70, this.y, this.facing, 16, 40); });
    }
    this.mode = 'idle'; this.timer = this.phase === 2 ? 650 : 900;
  }

  destroy(s) { this.axeGlow?.destroy(); super.destroy(s); }
}
