/* 크로노 슬러그 — enemies.js : CH.1 잡몹 4종 */
window.CS = window.CS || {};

CS.Enemy = class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, type, hpMul) {
    const m = CS.BAL.MOBS[type];
    const key = type === 'drone' ? 'enemy_scandrone' : 'enemy_' + type;
    super(scene, x, y, key);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.type = type;
    this.def = m;
    this.scene = scene;
    this.setScale(m.scale);
    this.setDepth(25);
    this.hp = Math.round(m.hp * (hpMul || 1));
    this.maxHp = this.hp;
    this.dead = false;
    this.aiT = 0.6 + Math.random() * 0.6;
    this.shootT = 1.0 + Math.random() * 0.8;
    this.face = -1;
    this.hitOffsetY = 0;

    const S = m.scale;
    let bw, bh, ox, oy;
    if (type === 'slime')   { bw = 52; bh = 40; }
    if (type === 'trooper') { bw = 34; bh = 62; }
    if (type === 'drone')   { bw = 48; bh = 36; }
    if (type === 'shield')  { bw = 56; bh = 58; }
    this.body.setSize(bw / S, bh / S);
    ox = (this.width - bw / S) / 2;
    oy = this.height - bh / S;
    this.body.setOffset(ox, oy);

    if (type === 'drone') {
      this.body.setAllowGravity(false);
      this.baseFlyY = y;
      this.bob = Math.random() * Math.PI * 2;
      this.hitOffsetY = 10;
    } else {
      this.setCollideWorldBounds(false);
    }
    this.setFlipX(false);
  }

  update(dt, player) {
    if (this.dead || !this.active) return;
    const p = player;
    this.aiT -= dt;
    this.shootT -= dt;
    const dx = p.x - this.x;
    this.face = dx < 0 ? -1 : 1;
    this.setFlipX(this.face < 0);

    switch (this.type) {
      case 'slime': {
        if (this.body.blocked.down) {
          if (this.aiT <= 0) {
            this.aiT = 0.9 + Math.random() * 0.5;
            const s = this.face * (110 + Math.random() * 90);
            this.setVelocity(s, -420);
            this.scene.tweens.add({ targets: this, scaleY: this.def.scale * 1.12, duration: 90, yoyo: true });
          }
          if (Math.abs(this.body.velocity.x) < 10) this.setVelocityX(0);
        }
        break;
      }
      case 'trooper': {
        const ad = Math.abs(dx);
        if (this.aiT <= 0) {
          if (ad > 380) this.setVelocityX(this.face * 52);
          else if (ad < 240) this.setVelocityX(-this.face * 46);
          else this.setVelocityX(0);
          this.aiT = 0.35;
        }
        if (this.shootT <= 0 && Math.abs(dx) < 760 && this.body.blocked.down) {
          this.shootT = 1.9 + Math.random() * 0.5;
          this.telegraphFire = 0.42;
        }
        if (this.telegraphFire > 0) {
          this.telegraphFire -= dt;
          this.setTint(0xff9a3c);
          if (this.telegraphFire <= 0) {
            this.clearTint();
            const a = Phaser.Math.Angle.Between(this.x + this.face * 18, this.y - 8, p.x, p.y - 18);
            this.scene.spawnEnemyBullet(this.x + this.face * 20, this.y - 8, a, 340, 'ebullet');
            CS.Sfx.tone(300, 0.08, 'square', 0.05, 180);
          }
        }
        break;
      }
      case 'drone': {
        this.bob += dt * 2.2;
        this.setVelocityY(Math.sin(this.bob) * 26);
        if (Math.abs(dx) > 320) this.setVelocityX(this.face * 62);
        else this.setVelocityX(Math.sin(this.bob * 0.6) * 34);
        if (this.shootT <= 0) {
          this.shootT = 1.5 + Math.random() * 0.6;
          this.telegraphFire = 0.36;
        }
        if (this.telegraphFire > 0) {
          this.telegraphFire -= dt;
          this.setTint(0xff8ac0);
          if (this.telegraphFire <= 0) {
            this.clearTint();
            const a = Phaser.Math.Angle.Between(this.x, this.y + 18, p.x, p.y);
            this.scene.spawnEnemyBullet(this.x, this.y + 20, Math.PI / 2 + Phaser.Math.Clamp(a - Math.PI / 2, -0.4, 0.4), 330, 'ebullet');
            CS.Sfx.tone(380, 0.07, 'triangle', 0.04, 240);
          }
        }
        break;
      }
      case 'shield': {
        if (this.aiT <= 0) {
          this.aiT = 0.4;
          const ad = Math.abs(dx);
          this.setVelocityX(ad > 56 ? this.face * 44 : 0);
        }
        break;
      }
    }
  }

  /* 방패 봇: 정면 + 몸통 높이 탄은 완전 방어. 점프 사격(머리 위)은 통함 */
  blocks(bullet) {
    if (this.type !== 'shield') return false;
    const fromFront = (bullet.x - this.x) * this.face > 0;
    // 방패 상단(몸통 위쪽 28%)보다 위로 들어오는 탄은 막지 못한다 → 점프 사격
    const headTop = this.body.top + this.body.height * 0.28;
    // 위에서 내려오는 탄(점프 사격)은 정면 방어를 통과한다
    const vx = bullet.body ? Math.abs(bullet.body.velocity.x) : 1;
    const vy = bullet.body ? Math.abs(bullet.body.velocity.y) : 0;
    const flat = vy < vx * 0.75;
    return fromFront && bullet.y > headTop && flat;
  }

  hit(dmg, opts) {
    if (this.dead) return false;
    opts = opts || {};
    this.hp -= dmg;
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(55, () => { if (this.active) this.clearTint(); });
    CS.Fx.spark(this.scene, opts.hx || this.x, opts.hy || this.y - 10, opts.crit ? 0xffe066 : 0xffffff);
    if (this.hp <= 0) { this.die(); return true; }
    return false;
  }

  die() {
    if (this.dead) return;
    this.dead = true;
    const s = this.displayHeight;
    CS.Fx.explode(this.scene, this.x, this.y - 8, s * 0.7, this.type === 'shield' ? 0x9ee7ff : 0xffc06a);
    CS.Sfx.explode();
    this.scene.onEnemyKilled(this);
    this.destroy();
  }
};
