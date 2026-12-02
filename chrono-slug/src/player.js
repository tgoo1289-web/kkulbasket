/* 크로노 슬러그 — player.js : 3인방 조작·자동조준·자동사격 */
window.CS = window.CS || {};

CS.Player = class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, heroId) {
    const def = CS.BAL.HEROES[heroId] || CS.BAL.HEROES.minho;
    super(scene, x, y, def.sprite);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.def = def;
    this.scene = scene;
    this.setScale(0.5);
    this.setDepth(30);

    const SC = 0.5;
    const texW = def.hitW / SC, texH = def.hitH / SC;
    this.body.setSize(texW, texH);
    this.body.setOffset((300 - texW) / 2, 300 - texH);
    this.body.setMaxVelocity(900, 1900);
    this.setCollideWorldBounds(true);

    this.face = 1;
    this.onGround = false;
    this.jumpsLeft = def.jumps;
    this.crouch = false;
    this.inv = 0;
    this.fireT = 0;
    this.bombCool = 0;
    this.turretT = 0;
    this.runT = 0;
    this.dustT = 0;
    this.dead = false;

    // 성장 스탯
    this.maxHp = def.hp;
    this.hp = def.hp;
    this.atkMul = 1;
    this.fireMul = 1;
    this.speedMul = 1;
    this.pierce = 0;
    this.spread = 0;
    this.crit = def.crit || 0;
    this.turretMul = 1;
    this.bombs = def.bombs;
    this.hits = 0;
  }

  resetTo(x, y) {
    this.setPosition(x, y);
    this.body.reset(x, y);
    this.setActive(true).setVisible(true).setAlpha(1);
    this.dead = false;
    this.hp = this.maxHp;
    this.inv = 0.8;
  }

  update(dt, ctl) {
    if (this.dead) return;
    const def = this.def;
    const now = this.scene.time.now;

    this.inv = Math.max(0, this.inv - dt);
    this.bombCool = Math.max(0, this.bombCool - dt);
    this.fireT -= dt;
    this.turretT -= dt;

    // 피격 무적 깜빡임
    this.setAlpha(this.inv > 0 ? (Math.floor(now / 70) % 2 ? 0.35 : 1) : 1);

    // 숙이기
    const wantCrouch = ctl.y > 0.55 && this.body.blocked.down;
    if (wantCrouch !== this.crouch) {
      this.crouch = wantCrouch;
      const texH = (this.crouch ? def.hitH * 0.62 : def.hitH) / 0.5;
      this.body.setSize(def.hitW / 0.5, texH);
      this.body.setOffset((300 - def.hitW / 0.5) / 2, 300 - texH);
    }

    // 좌우 이동
    const spd = def.speed * this.speedMul * (this.crouch ? 0.42 : 1);
    if (Math.abs(ctl.x) > 0.12) {
      this.setVelocityX(spd * Math.sign(ctl.x));
      this.moving = true;
    } else {
      this.setVelocityX(0);
      this.moving = false;
    }

    // 점프 (서아 2단)
    this.onGround = this.body.blocked.down;
    if (this.onGround) this.jumpsLeft = def.jumps;
    if (ctl.jumpQueued) {
      ctl.jumpQueued = false;
      if (this.jumpsLeft > 0) {
        const second = this.jumpsLeft < def.jumps;
        this.setVelocityY(-def.jumpV * (second ? 0.92 : 1));
        this.jumpsLeft--;
        CS.Sfx.jump();
        CS.Fx.burst(this.scene, this.x, this.y + 60, 0xdfefff, 6, 120, 7);
        if (second) CS.Fx.ring(this.scene, this.x, this.y + 40, 46, 0x9fe9ff, 260);
        this.scene.tweens.add({ targets: this, scaleY: 0.56, duration: 90, yoyo: true });
      }
    }

    // 자동 조준 + 자동 사격
    const target = this.scene.nearestTarget(this.x, this.y - 10, 1150);
    if (target) {
      const dx = target.x - this.x;
      if (this.onGround && Math.abs(ctl.x) < 0.12 && Math.sign(dx) !== this.face && Math.abs(dx) > 30) {
        this.face = Math.sign(dx);
      }
    }
    this.setFlipX(this.face < 0);
    this.aim = this.computeAim(target, ctl);

    if (this.fireT <= 0 && (target || ctl.y < -0.55)) {
      this.fire();
      this.fireT = def.fire * this.fireMul;
    }

    if (def.turret && this.turretT <= 0) {
      this.fireTurret();
      this.turretT = def.turretCD;
    }

    // 달리기 연출 — 통통 튀는 스쿼시 + 전진 기울기 + 발밑 먼지
    const vy = this.body.velocity.y;
    if (this.onGround && this.moving) {
      this.runT += dt * 13;
      this.setScale(0.5 * (1 + Math.sin(this.runT) * 0.045), 0.5 * (1 - Math.sin(this.runT) * 0.035));
      this.setAngle(this.face * (5 + Math.sin(this.runT * 2) * 1.5));
      this.dustT -= dt;
      if (this.dustT <= 0) {
        this.dustT = 0.085;
        const d = this.scene.add.image(this.x - this.face * 16, CS.BAL.GROUND - 4, 'dot')
          .setTint(0x9aa4b8).setAlpha(0.55).setScale(0.9).setDepth(20);
        this.scene.tweens.add({
          targets: d, x: d.x - this.face * 22, y: d.y - 10, alpha: 0, scale: 1.6,
          duration: 320, onComplete: () => d.destroy()
        });
      }
    } else {
      this.setScale(0.5, 0.5);
      this.setAngle(this.onGround ? 0 : Phaser.Math.Clamp(vy * 0.012, -10, 10) * this.face);
    }
  }

  computeAim(target, ctl) {
    const fwd = this.face > 0 ? 0 : Math.PI;
    if (ctl.y < -0.55) return -Math.PI / 2;  // 수동 위쪽 사격
    if (!target) return fwd;
    let ty = target.y - (target.hitOffsetY || 0);
    // 방패 봇: 위에서 쏠 때는 머리(방패 위)를 노린다
    if (target.type === 'shield' && target.body && this.body.bottom < CS.BAL.GROUND - 60) {
      ty = target.body.top + 8;
    }
    let a = Phaser.Math.Angle.Between(this.x, this.y - 16, target.x, ty);
    let rel = Phaser.Math.Angle.Wrap(a - fwd);
    rel = Phaser.Math.Clamp(rel, -Math.PI * 0.55, Math.PI * 0.55);
    return fwd + rel;
  }

  fire() {
    const def = this.def;
    const ang = this.aim;
    const mx = this.x + this.face * 30;
    const my = this.y - 12;
    const spd = def.bulletSpeed || 1250;
    const angles = this.spread > 0 ? [ang - 0.15, ang, ang + 0.15] : [ang];
    for (const a of angles) {
      const b = this.scene.spawnPlayerBullet(mx, my, a, spd, def.dmg * this.atkMul, {
        pierce: this.pierce,
        crit: Math.random() < this.crit,
        critMul: def.critMul || 2.2,
        homing: !!def.homing,
        turn: def.homingTurn || 0,
        range: def.homingRange || 0,
        fromAbove: this.body.bottom < CS.BAL.GROUND - 60,
        tint: def.id === 'minho' ? 0x9ff3ff : def.id === 'seoa' ? 0xffd0f0 : 0xfff0a0
      });
      if (!b) break;
    }
    const flash = this.scene.add.image(mx + this.face * 8, my, 'dot')
      .setTint(0xffffff).setBlendMode(Phaser.BlendModes.ADD).setScale(1.0).setAlpha(0.9).setDepth(40);
    this.scene.tweens.add({ targets: flash, alpha: 0, scale: 0.3, duration: 80, onComplete: () => flash.destroy() });
    CS.Sfx.shoot();
  }

  fireTurret() {
    const t = this.scene.nearestTarget(this.x, this.y - 20, this.def.turretRange);
    if (!t) return;
    const a = Phaser.Math.Angle.Between(this.x - this.face * 18, this.y - 36, t.x, t.y - (t.hitOffsetY || 0));
    this.scene.spawnPlayerBullet(this.x - this.face * 18, this.y - 36, a, 980,
      this.def.turretDmg * this.turretMul, { tint: 0xffe066, small: true });
    CS.Sfx.tone(1320, 0.04, 'square', 0.03, 900);
  }

  bomb() {
    if (this.dead || this.bombCool > 0 || this.bombs <= 0) return false;
    this.bombs--;
    this.bombCool = this.def.bombCD;
    this.scene.doBomb(this.x, this.y, this.def.bombR, this.def.bombDmg);
    return true;
  }

  hurt(n, fromX) {
    if (this.dead || this.inv > 0) return;
    this.hp = Math.max(0, this.hp - n);
    this.inv = CS.BAL.INVULN;
    CS.Sfx.hurt();
    CS.Fx.burst(this.scene, this.x, this.y - 10, 0xff5566, 8, 220, 8);
    this.scene.cameras.main.shake(180, 0.01);
    this.scene.hud.refreshHp();
    if (this.hp <= 0) {
      this.dead = true;
      this.setVelocity(0, -260);
      this.scene.onPlayerDead();
    } else {
      const kb = fromX && fromX < this.x ? 120 : -120;
      this.setVelocityX(kb);
      this.setVelocityY(-200);
    }
  }
};
