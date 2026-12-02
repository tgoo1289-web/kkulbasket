/* 크로노 슬러그 — boss.js : 중간보스 채굴 워커 · 최종보스 아이리스-01
 * 공통 규칙: 전조(붉은 표시 + 경고음 0.8~1.0초) → 발동 → 짧은 딜타임
 */
window.CS = window.CS || {};

CS.Boss = class Boss extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, kind, arena) {
    const B = CS.BAL.BOSS[kind];
    super(scene, x, y, B.key);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.kind = kind;
    this.def = B;
    this.scene = scene;
    this.arena = arena;
    this.setScale(B.scale);
    this.setDepth(28);
    this.maxHp = B.hp;
    this.hp = B.hp;
    this.dead = false;
    this.shielded = false;
    this.state = 'intro';
    this.stT = 1.1;
    this.t = 0;
    this.face = -1;
    this.nextAtk = 'drill';
    this.hitOffsetY = 20;
    this.g = scene.add.graphics().setDepth(45);

    if (kind === 'walker') {
      this.body.setSize(B.w / B.scale, B.h / B.scale);
      this.body.setOffset((460 - B.w / B.scale) / 2, 442 - B.h / B.scale);
      this.body.setMass(400);
      this.setCollideWorldBounds(false);
    } else {
      this.body.setAllowGravity(false);
      this.body.setSize(B.w / B.scale, B.h / B.scale);
      this.body.setOffset((460 - B.w / B.scale) / 2, 319 - B.h / B.scale);
      this.body.setImmovable(true);
      this.baseY = y;
    }
  }

  update(dt, player) {
    if (this.dead) return;
    this.t += dt;
    this.stT -= dt;
    this.g.clear();
    const p = player;
    if (this._lastState !== this.state) {
      const tr = (this.scene.__bt = this.scene.__bt || []);
      if (tr.length < 200) tr.push(this.state + '@' + Math.round(this.x));
      this._lastState = this.state;
    }
    if (this.kind === 'walker') this.updateWalker(dt, p);
    else this.updateIris(dt, p);
    this.updateMinions(dt, p);
  }

  /* ---------------- 중간보스: 중장갑 채굴 워커 ---------------- */
  updateWalker(dt, p) {
    const px = p.x;
    this.face = px < this.x ? -1 : 1;
    this.setFlipX(this.face < 0);
    const ax0 = this.arena.x0 + 140, ax1 = this.arena.x1 - 140;

    switch (this.state) {
      case 'intro': {
        this.setVelocityX(0);
        if (this.stT <= 0) { this.state = 'idle'; this.stT = 0.9; }
        break;
      }
      case 'idle': {
        this.setVelocityX(Math.abs(px - this.x) > 240 ? this.face * 60 : 0);
        if (this.stT <= 0) {
          if (this.nextAtk === 'drill') {
            this.state = 'tele_drill'; this.stT = 0.85;
            CS.Sfx.charge();
            this.drillDir = this.face;
            this.drillDrawn = false;
          } else {
            this.state = 'tele_debris'; this.stT = 0.8;
            CS.Sfx.warn();
            this.markers = [];
            for (let i = 0; i < 3; i++) {
              const tx = Phaser.Math.Clamp(px + (i - 1) * 130 + (Math.random() - 0.5) * 40, ax0 - 60, ax1 + 60);
              this.markers.push(tx);
            }
          }
        }
        break;
      }
      case 'tele_drill': {
        this.setVelocityX(0);
        // 붉은 화살표 전조
        const dir = this.face;
        const y = CS.BAL.GROUND - 26;
        const fromX = this.x + dir * 140;
        const toX = dir > 0 ? this.arena.x1 : this.arena.x0;
        const a = 0.35 + 0.45 * Math.abs(Math.sin(this.t * 12));
        this.g.fillStyle(0xff3344, a);
        this.g.fillRect(Math.min(fromX, toX), y - 5, Math.abs(toX - fromX), 10);
        this.g.fillTriangle(toX, y - 26, toX, y + 26, toX + dir * 46, y);
        if (this.stT <= 0) { this.state = 'charge'; this.stT = 1.7; this.setVelocityX(dir * 860); }
        break;
      }
      case 'charge': {
        this.scene.cameras.main.shake(60, 0.003);
        if (this.x <= ax0 || this.x >= ax1 || this.stT <= 0) {
          this.setVelocityX(0);
          this.state = 'recover'; this.stT = 1.0;
          this.setTint(0x8fb8ff);
          this.scene.time.delayedCall(700, () => { if (this.active) this.clearTint(); });
          CS.Fx.explode(this.scene, this.x, CS.BAL.GROUND - 20, 50, 0xaaccff);
        }
        break;
      }
      case 'tele_debris': {
        this.setVelocityX(0);
        this.setTint(0xffc14d);
        this.markers.forEach((mx) => {
          const rr = 46 + Math.sin(this.t * 10) * 6;
          this.g.lineStyle(3, 0xff4455, 0.85);
          this.g.strokeEllipse(mx, CS.BAL.GROUND, rr * 2, rr * 0.7);
          this.g.fillStyle(0xff4455, 0.18);
          this.g.fillEllipse(mx, CS.BAL.GROUND, rr * 2, rr * 0.7);
        });
        if (this.stT <= 0) {
          this.clearTint();
          this.state = 'debris'; this.stT = 1.2;
          this.markers.forEach((mx, i) => {
            this.scene.time.delayedCall(i * 180, () => {
              if (!this.scene || this.dead) return;
              this.throwRock(this.x + this.face * 70, this.y - 90, mx);
            });
          });
        }
        break;
      }
      case 'debris': {
        this.setVelocityX(0);
        if (this.stT <= 0) {
          this.state = 'recover'; this.stT = 0.9;
          this.setTint(0x8fb8ff);
          this.scene.time.delayedCall(600, () => { if (this.active) this.clearTint(); });
          this.nextAtk = 'drill';
        }
        break;
      }
      case 'recover': {
        this.setVelocityX(0);
        if (this.stT <= 0) {
          this.clearTint();
          this.state = 'idle'; this.stT = 0.8;
          this.nextAtk = this.nextAtk === 'drill' ? 'debris' : 'drill';
        }
        break;
      }
    }
    // 아레나 밖으로 나가지 않게 (돌진이 끝나지 않는 경우 방지)
    if (this.x < ax0 - 70) { this.x = ax0 - 70; this.setVelocityX(0); }
    if (this.x > ax1 + 70) { this.x = ax1 + 70; this.setVelocityX(0); }

    // 돌진 중 접촉 피해
    if (this.state === 'charge' && Math.abs(p.x - this.x) < 150 && p.y > this.y - 160) {
      p.hurt(1, this.x);
    }
  }

  throwRock(sx, sy, tx) {
    const rock = this.scene.add.image(sx, sy, 'dot').setTint(0xb06a34).setScale(2.6).setDepth(40);
    this.scene.tweens.addCounter({
      from: 0, to: 1, duration: 880, ease: 'Linear',
      onUpdate: (tw) => {
        const t = tw.getValue();
        rock.x = Phaser.Math.Linear(sx, tx, t);
        rock.y = Phaser.Math.Linear(sy, CS.BAL.GROUND, t) - Math.sin(Math.PI * t) * 190;
        rock.rotation += 0.15;
      },
      onComplete: () => {
        rock.destroy();
        CS.Fx.explode(this.scene, tx, CS.BAL.GROUND - 12, 46, 0xffa04d);
        CS.Sfx.explode();
        const p = this.scene.player;
        if (!p.dead && Math.abs(p.x - tx) < 90 && p.body.bottom > CS.BAL.GROUND - 70) p.hurt(1, tx);
      }
    });
  }

  /* ---------------- 최종보스: 아이리스-01 ---------------- */
  updateIris(dt, p) {
    const ax0 = this.arena.x0 + 220, ax1 = this.arena.x1 - 220;
    this.face = p.x < this.x ? -1 : 1;
    this.setFlipX(this.face < 0);

    if (this.state !== 'phase' && this.state !== 'intro') {
      const drift = Math.sin(this.t * 0.7) * 70;
      this.x = Phaser.Math.Linear(this.x, Phaser.Math.Clamp((ax0 + ax1) / 2 + drift, ax0, ax1), 0.02);
      this.y = Phaser.Math.Linear(this.y, (this.baseY || 320) + Math.sin(this.t * 1.4) * 18, 0.06);
    }

    switch (this.state) {
      case 'intro': {
        if (this.stT <= 0) { this.state = 'idle'; this.stT = 1.0; }
        break;
      }
      case 'idle': {
        if (this.stT <= 0) {
          if (this.hp <= this.maxHp * 0.5 && !this.phase2) {
            this.phase2 = true;
            this.state = 'phase'; this.stT = 2.4;
            this.shielded = true;
            CS.Sfx.warn();
            this.scene.cameras.main.shake(300, 0.006);
            this.scene.hud.banner('아이리스-01 // 방어막 전개', '#ff8ab0', 1600);
            this.scene.time.delayedCall(700, () => { if (!this.dead) this.summonKamikaze(4); });
          } else if (this.nextAtk === 'laser') {
            this.state = 'tele_laser'; this.stT = 0.9; CS.Sfx.charge();
          } else {
            this.state = 'tele_fan'; this.stT = 0.7; CS.Sfx.warn();
          }
        }
        break;
      }
      case 'tele_laser': {
        const y = CS.BAL.GROUND - 6;
        const a = 0.3 + 0.55 * Math.abs(Math.sin(this.t * 14));
        this.g.fillStyle(0xff2244, a * 0.35);
        this.g.fillRect(this.arena.x0, y - 16, this.arena.x1 - this.arena.x0, 32);
        this.g.lineStyle(2, 0xff5566, 0.95);
        this.g.lineBetween(this.arena.x0, y, this.arena.x1, y);
        // 렌즈 충전
        this.setTint(0xff8899);
        if (this.stT <= 0) {
          this.clearTint();
          this.state = 'laser'; this.stT = 0.75;
          CS.Sfx.laser();
          this.laserRect = this.scene.add.rectangle(
            (this.arena.x0 + this.arena.x1) / 2, CS.BAL.GROUND - 16,
            this.arena.x1 - this.arena.x0, 34, 0xff3355, 0.85).setDepth(44);
          this.scene.cameras.main.shake(400, 0.005);
        }
        break;
      }
      case 'laser': {
        if (this.laserRect) {
          this.laserRect.alpha = 0.65 + Math.sin(this.t * 30) * 0.2;
          if (!p.dead && p.body.bottom > CS.BAL.GROUND - 42) p.hurt(1, this.x);
        }
        if (this.stT <= 0) {
          if (this.laserRect) { this.laserRect.destroy(); this.laserRect = null; }
          this.state = 'recover'; this.stT = 0.8;
          this.nextAtk = 'fan';
        }
        break;
      }
      case 'tele_fan': {
        this.setTint(0xffb0d0);
        const r = 26 + Math.sin(this.t * 16) * 6;
        this.g.lineStyle(3, 0xff88bb, 0.9);
        this.g.strokeCircle(this.x - 118, this.y + 40, r);
        this.g.strokeCircle(this.x + 118, this.y + 40, r);
        if (this.stT <= 0) {
          this.clearTint();
          this.state = 'fan'; this.stT = 0.9;
          this.fireFan();
          this.scene.time.delayedCall(380, () => { if (!this.dead) this.fireFan(); });
        }
        break;
      }
      case 'fan': {
        if (this.stT <= 0) { this.state = 'recover'; this.stT = 0.8; this.nextAtk = 'laser'; }
        break;
      }
      case 'phase': {
        const targetY = 210;
        this.y = Phaser.Math.Linear(this.y, targetY, 0.06);
        this.x = Phaser.Math.Linear(this.x, (this.scene.cameras.main.scrollX) + 640, 0.06);
        this.g.lineStyle(3, 0x66e0ff, 0.75);
        this.g.strokeCircle(this.x, this.y, 165 + Math.sin(this.t * 8) * 8);
        if (this.stT <= 0) {
          this.shielded = false;
          this.state = 'recover'; this.stT = 1.0;
          this.baseY = 320;
          this.nextAtk = 'laser';
        }
        break;
      }
      case 'recover': {
        if (this.stT <= 0) { this.state = 'idle'; this.stT = 0.9; }
        break;
      }
    }
  }

  fireFan() {
    const p = this.scene.player;
    const pods = [-118, 118];
    pods.forEach((ox) => {
      const sx = this.x + ox, sy = this.y + 46;
      const base = Phaser.Math.Angle.Between(sx, sy, p.x, p.y);
      for (let i = -1; i <= 1; i++) {
        this.scene.spawnEnemyBullet(sx, sy, base + i * 0.30, 300, 'epbullet');
      }
      CS.Sfx.tone(520, 0.12, 'sawtooth', 0.06, 260);
    });
  }

  summonKamikaze(n) {
    for (let i = 0; i < n; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side < 0 ? this.arena.x0 + 40 : this.arena.x1 - 40;
      const y = 200 + Math.random() * 120;
      const m = this.scene.physics.add.image(x, y, 'enemy_scandrone').setScale(0.28).setDepth(27).setTint(0xff7aa8);
      m.body.setAllowGravity(false);
      m.body.setCircle(60, 20, 40);
      m.hp = 26;
      m.isMinion = true;
      this.scene.minions.add(m);
      CS.Fx.ring(this.scene, x, y, 60, 0xff88bb, 400);
    }
    this.scene.hud.banner('자폭 드론 4기 전개 — BOMB!', '#ff8ab0', 1800);
  }

  updateMinions(dt, p) {
    const list = this.scene.minions.getChildren();
    list.forEach((m) => {
      if (!m.active) return;
      const a = Phaser.Math.Angle.Between(m.x, m.y, p.x, p.y - 20);
      const sp = 250;
      m.setVelocity(Math.cos(a) * sp, Math.sin(a) * sp);
      m.rotation = a;
      if (Phaser.Math.Distance.Between(m.x, m.y, p.x, p.y) < 42) {
        CS.Fx.explode(this.scene, m.x, m.y, 34, 0xff6688);
        CS.Sfx.explode();
        if (!p.dead) p.hurt(1, m.x);
        m.destroy();
      }
    });
  }

  hit(dmg, opts) {
    if (this.dead) return false;
    if (this.shielded) {
      CS.Fx.spark(this.scene, opts.hx, opts.hy, 0x66e0ff);
      CS.Sfx.ping();
      return false;
    }
    this.hp -= dmg;
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(45, () => { if (this.active && !this.shielded) this.clearTint(); });
    if (Math.random() < 0.35) CS.Fx.spark(this.scene, opts.hx, opts.hy, 0xfff0a0);
    if (this.hp <= 0) { this.die(); return true; }
    return false;
  }

  die() {
    if (this.dead) return;
    this.dead = true;
    this.hp = 0;
    if (this.laserRect) { this.laserRect.destroy(); this.laserRect = null; }
    this.g.destroy();
    this.setVelocity(0, 0);
    this.scene.cameras.main.shake(600, 0.014);
    for (let i = 0; i < 8; i++) {
      this.scene.time.delayedCall(i * 160, () => {
        if (!this.scene) return;
        CS.Fx.explode(this.scene, this.x + (Math.random() - 0.5) * 220,
          this.y + (Math.random() - 0.5) * 180, 70, i % 2 ? 0xffb347 : 0x66e0ff);
        CS.Sfx.explode();
      });
    }
    this.scene.time.delayedCall(1200, () => {
      if (!this.active) return;
      CS.Fx.flashWhite(this.scene, 320);
      this.scene.onBossDefeated(this);
      this.destroy();
    });
  }
};
