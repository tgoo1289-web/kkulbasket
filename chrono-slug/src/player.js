/* 크로노 슬러그 — player.js : 3인방 조작·자동조준·자동사격
 * 캐릭터 스프라이트는 340×300 (아트 중심 x=170, 발끝 y=300) 공통 캔버스를 쓴다.
 * 이동 중에는 기본 이미지 ↔ 걷기 프레임을 번갈아 재생하는 도트 걷기 애니메이션.
 */
window.CS = window.CS || {};

const HERO_TEX_W = 340, HERO_TEX_H = 300;

CS.Player = class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, heroId) {
    const def = CS.BAL.HEROES[heroId] || CS.BAL.HEROES.minho;
    super(scene, x, y, def.sprite);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.def = def;
    this.scene = scene;
    this.baseScale = def.scale || 0.26;
    this.setScale(this.baseScale);
    this.setDepth(30);

    this.face = 1;
    this.onGround = false;
    this.jumpsLeft = def.jumps;
    this.crouch = false;
    this.inv = 0;
    this.fireT = 0;
    this.bombCool = 0;
    this.turretT = 0;
    this.dustT = 0;
    this.walkT = 0;
    this.walkIndex = -1;
    this.moving = false;
    this.dead = false;

    this.applyBody();
    this.body.setMaxVelocity(900, 1900);
    this.setCollideWorldBounds(true);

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

  /* 시각 크기(스케일)에 맞춘 히트박스 — 발끝은 항상 지면(텍스처 하단)에 붙는다 */
  applyBody() {
    const SC = this.baseScale;
    const hitH = (this.crouch ? this.def.hitH * 0.62 : this.def.hitH);
    const bw = this.def.hitW / SC, bh = hitH / SC;
    this.body.setSize(bw, bh);
    this.body.setOffset((HERO_TEX_W - bw) / 2, HERO_TEX_H - bh);
  }

  /* 발끝이 지면에 닿는 y — 스폰·리셋에서 사용 */
  static feetY(def) { return CS.BAL.GROUND - (HERO_TEX_H / 2) * (def.scale || 0.26); }

  resetTo(x, y) {
    this.setPosition(x, y);
    this.body.reset(x, y);
    this.setActive(true).setVisible(true).setAlpha(1);
    this.dead = false;
    this.hp = this.maxHp;
    this.inv = 0.8;
  }

  setWalkFrame(i) {
    if (i === this.walkIndex) return;
    this.walkIndex = i;
    this.setTexture(i < 0 || !this.def.walk ? this.def.sprite : this.def.walk[i % this.def.walk.length]);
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
      this.applyBody();
    }

    // 좌우 이동 — 살짝만 기울여도 즉시 반응 (데드존 0.06)
    const spd = def.speed * this.speedMul * (this.crouch ? 0.42 : 1);
    const DEADZONE = 0.06;
    const dir = Math.abs(ctl.x) > DEADZONE ? Math.sign(ctl.x) : 0;
    if (dir !== 0) {
      this.setVelocityX(spd * dir);
      this.moving = true;
      this.face = dir;          // 조이스틱 방향으로 즉각 flipX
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
        CS.Fx.burst(this.scene, this.x, this.y + 20, 0xdfefff, 6, 120, 7);
        if (second) CS.Fx.ring(this.scene, this.x, this.y + 10, 40, 0x9fe9ff, 260);
      }
    }

    // 자동 조준 — 이동 중엔 조이스틱 방향을 보고, 서 있을 때만 적 쪽으로 몸을 돌린다
    const target = this.scene.nearestTarget(this.x, this.y - 10, 1150);
    if (target && !this.moving && this.onGround) {
      const dx = target.x - this.x;
      if (Math.sign(dx) !== this.face && Math.abs(dx) > 30) this.face = Math.sign(dx);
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

    // 걷기 모션 — 기본 ↔ 걷기 프레임 교차 재생 (스쿼시/스트레치 없음) + 발밑 먼지
    if (this.onGround && this.moving) {
      this.walkT += dt;
      this.setWalkFrame(Math.floor(this.walkT * 9));
      this.setAngle(0);
      this.dustT -= dt;
      if (this.dustT <= 0) {
        this.dustT = 0.1;
        const d = this.scene.add.image(this.x - this.face * 14, CS.BAL.GROUND - 4, 'dot')
          .setTint(0x9aa4b8).setAlpha(0.5).setScale(0.7).setDepth(20);
        this.scene.tweens.add({
          targets: d, x: d.x - this.face * 20, y: d.y - 8, alpha: 0, scale: 1.3,
          duration: 320, onComplete: () => d.destroy()
        });
      }
    } else {
      this.walkT = 0;
      this.setWalkFrame(-1);
      const vy = this.body.velocity.y;
      this.setAngle(this.onGround ? 0 : Phaser.Math.Clamp(vy * 0.008, -6, 6));
    }
  }

  computeAim(target, ctl) {
    const fwd = this.face > 0 ? 0 : Math.PI;
    if (ctl.y < -0.55) return -Math.PI / 2;  // 수동 위쪽 사격
    if (!target) return fwd;
    let ty = target.y - (target.hitOffsetY || 0);
    // 방패 봇: 위에서 쏠 때는 머리(방패 위)를 노린다
    if (target.type === 'shield' && target.body && this.body.bottom < CS.BAL.GROUND - 40) {
      ty = target.body.top + 8;
    }
    // 이동 중 몸은 조이스틱 쪽을 보되 탄은 타겟으로 — 뒤쪽 적도 그대로 맞힌다
    return Phaser.Math.Angle.Between(this.x, this.y - 6, target.x, ty);
  }

  fire() {
    const def = this.def;
    const ang = this.aim;
    const mx = this.x + Math.cos(ang) * 16;
    const my = this.y - 6 + Math.sin(ang) * 12;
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
        fromAbove: this.body.bottom < CS.BAL.GROUND - 40,
        tint: def.id === 'minho' ? 0x9ff3ff : def.id === 'seoa' ? 0xffd0f0 : 0xfff0a0
      });
      if (!b) break;
    }
    const flash = this.scene.add.image(mx + Math.cos(ang) * 8, my + Math.sin(ang) * 8, 'dot')
      .setTint(0xffffff).setBlendMode(Phaser.BlendModes.ADD).setScale(0.8).setAlpha(0.9).setDepth(40);
    this.scene.tweens.add({ targets: flash, alpha: 0, scale: 0.25, duration: 80, onComplete: () => flash.destroy() });
    CS.Sfx.shoot();
  }

  fireTurret() {
    const t = this.scene.nearestTarget(this.x, this.y - 20, this.def.turretRange);
    if (!t) return;
    const a = Phaser.Math.Angle.Between(this.x - this.face * 14, this.y - 22, t.x, t.y - (t.hitOffsetY || 0));
    this.scene.spawnPlayerBullet(this.x - this.face * 14, this.y - 22, a, 980,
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
    CS.Fx.burst(this.scene, this.x, this.y - 6, 0xff5566, 8, 220, 8);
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
