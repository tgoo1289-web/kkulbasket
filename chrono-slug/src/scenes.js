/* 크로노 슬러그 — scenes.js : Boot · Title · Select · Stage · Result */
window.CS = window.CS || {};

const BAL = () => CS.BAL;

/* ================= Boot ================= */
CS.BootScene = class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }

  preload() {
    const W = 1280, H = 720;
    const barBg = this.add.rectangle(W / 2, H / 2 + 60, 520, 14, 0x14202e).setStrokeStyle(2, 0x2b4a63);
    const bar = this.add.rectangle(W / 2 - 258, H / 2 + 60, 1, 10, 0x66d9ff).setOrigin(0, 0.5);
    this.add.text(W / 2, H / 2 - 30, '크로노 슬러그', {
      fontFamily: '"Pretendard","Apple SD Gothic Neo",system-ui,sans-serif',
      fontSize: '44px', color: '#eaf7ff', fontStyle: 'bold'
    }).setOrigin(0.5);
    this.add.text(W / 2, H / 2 + 24, 'CH.1 · 서울 — 로딩 중', {
      fontFamily: '"Pretendard","Apple SD Gothic Neo",system-ui,sans-serif',
      fontSize: '18px', color: '#7fd8ff'
    }).setOrigin(0.5);

    this.load.on('progress', (v) => { bar.width = 516 * v; });

    const A = 'assets/img/'; const V = '?v=' + (window.CS_VER || '1');
    this.load.image('bg_seoul', A + 'bg_seoul_wide.webp' + V);
    this.load.image('bg_single', A + 'bg_seoul.webp' + V);
    this.load.image('fg_seoul', A + 'fg_seoul.webp' + V);
    this.load.image('hero_male', A + 'hero_male.webp' + V);
    this.load.image('hero_female', A + 'hero_female.webp' + V);
    this.load.image('hero_bichon', A + 'hero_bichon.webp' + V);
    this.load.image('hero_male_walk1', A + 'hero_male_walk1.webp' + V);
    this.load.image('hero_male_walk2', A + 'hero_male_walk2.webp' + V);
    this.load.image('hero_female_walk1', A + 'hero_female_walk1.webp' + V);
    this.load.image('hero_female_walk2', A + 'hero_female_walk2.webp' + V);
    this.load.image('hero_bichon_walk1', A + 'hero_bichon_walk1.webp' + V);
    this.load.image('hero_bichon_walk2', A + 'hero_bichon_walk2.webp' + V);
    this.load.image('portrait_male', A + 'portrait_male.webp' + V);
    this.load.image('portrait_female', A + 'portrait_female.webp' + V);
    this.load.image('portrait_bichon', A + 'portrait_bichon.webp' + V);
    this.load.image('portrait_jian', A + 'portrait_jian.webp' + V);
    this.load.image('portrait_doctor', A + 'portrait_doctor.webp' + V);
    this.load.image('enemy_slime', A + 'enemy_slime.webp' + V);
    this.load.image('enemy_trooper', A + 'enemy_trooper.webp' + V);
    this.load.image('enemy_scandrone', A + 'enemy_scandrone.webp' + V);
    this.load.image('enemy_shield', A + 'enemy_shield.webp' + V);
    this.load.image('boss_walker', A + 'boss_walker.webp' + V);
    this.load.image('boss_iris', A + 'boss_iris.webp' + V);
    this.load.image('icon_credit', A + 'icon_credit.webp' + V);
    this.load.image('icon_shard', A + 'icon_shard.webp' + V);
    this.load.image('npc_doctor', A + 'npc_doctor.webp' + V);
    this.load.image('plane_player', A + 'plane_player.webp' + V);
  }

  create() {
    makeTextures(this);
    this.scene.start('title');
  }
};

function makeTextures(scene) {
  // 흰 점 (파티클·이펙트)
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  g.fillStyle(0xffffff, 1);
  g.fillCircle(8, 8, 8);
  g.generateTexture('dot', 16, 16);
  g.clear();

  // 플레이어 탄 — 가로 캡슐
  g.fillStyle(0x8fe9ff, 0.35); g.fillRoundedRect(0, 0, 26, 12, 6);
  g.fillStyle(0xffffff, 1); g.fillRoundedRect(4, 3, 18, 6, 3);
  g.generateTexture('pbullet', 26, 12);
  g.clear();

  // 적 탄 — 둥근 구체
  g.fillStyle(0xff7a55, 0.28); g.fillCircle(11, 11, 11);
  g.fillStyle(0xffb066, 1); g.fillCircle(11, 11, 6);
  g.fillStyle(0xfff2d0, 1); g.fillCircle(9, 9, 3);
  g.generateTexture('ebullet', 22, 22);
  g.clear();

  // 보스 탄 — 보랏빛 큰 구체
  g.fillStyle(0xff66cc, 0.25); g.fillCircle(15, 15, 15);
  g.fillStyle(0xff8ad8, 1); g.fillCircle(15, 15, 8);
  g.fillStyle(0xffe6fb, 1); g.fillCircle(13, 13, 4);
  g.generateTexture('epbullet', 30, 30);
  g.clear();

  // 흰 1x1
  g.fillStyle(0xffffff, 1); g.fillRect(0, 0, 2, 2);
  g.generateTexture('px', 2, 2);
  g.destroy();
}

/* ================= Title ================= */
CS.TitleScene = class TitleScene extends Phaser.Scene {
  constructor() { super('title'); }

  create() {
    const W = BAL().VIEW_W, H = BAL().VIEW_H;
    const bg = this.add.image(0, 0, 'bg_single').setOrigin(0).setDisplaySize(W, H * 1.06);
    this.tweens.add({ targets: bg, y: -20, duration: 9000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const dim = this.add.graphics();
    dim.fillStyle(0x03060e, 0.55); dim.fillRect(0, 0, W, H);
    dim.fillStyle(0x03060e, 0.65); dim.fillRect(0, 300, W, 420);

    // 타이틀
    this.add.text(W / 2, 180, '크로노 슬러그', {
      fontFamily: CS.FONT, fontSize: '92px', color: '#f2fbff', fontStyle: 'bold',
      stroke: '#0a3350', strokeThickness: 12
    }).setOrigin(0.5);
    this.add.text(W / 2, 258, 'CHRONO SLUG  ·  CH.1 서울', {
      fontFamily: CS.FONT, fontSize: '24px', color: '#7fd8ff',
      letterSpacing: 4
    }).setOrigin(0.5);
    this.add.text(W / 2, 306, '멀티버스 아케이드 런앤건 — 세로 슬라이스 프로토타입', {
      fontFamily: CS.FONT, fontSize: '18px', color: '#b9d6e8'
    }).setOrigin(0.5);

    // 캐릭터 3인방 실루엣
    ['hero_male', 'hero_female', 'hero_bichon'].forEach((k, i) => {
      const s = this.add.image(W / 2 - 230 + i * 230, 470, k).setScale(0.62).setAlpha(0.95);
      this.tweens.add({ targets: s, y: 462, duration: 1400 + i * 220, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });

    const prompt = this.add.text(W / 2, 620, 'TAP TO START', {
      fontFamily: CS.FONT, fontSize: '30px', color: '#8dffc4', fontStyle: 'bold'
    }).setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });

    let best = 0;
    try { best = +(localStorage.getItem('chrono-slug-best') || 0); } catch (e) {}
    if (best > 0) {
      this.add.text(W / 2, 668, '최고 기록 ' + best.toLocaleString(), {
        fontFamily: CS.FONT, fontSize: '16px', color: '#ffd97a'
      }).setOrigin(0.5);
    }
    this.add.text(W - 18, H - 22, 'v0.1 · Phaser 3', {
      fontFamily: CS.FONT, fontSize: '13px', color: '#5c7f96'
    }).setOrigin(1, 1);

    this.input.once('pointerdown', () => { CS.Sfx.init(); CS.Sfx.select(); this.scene.start('select'); });
    if (this.input.keyboard) this.input.keyboard.once('keydown-SPACE', () => this.scene.start('select'));
  }
};

/* ================= 캐릭터 선택 ================= */
CS.SelectScene = class SelectScene extends Phaser.Scene {
  constructor() { super('select'); }

  create() {
    const W = BAL().VIEW_W, H = BAL().VIEW_H;
    this.add.image(0, 0, 'bg_single').setOrigin(0).setDisplaySize(W, H * 1.06).setTint(0x8fa8c8);
    const dim = this.add.graphics();
    dim.fillStyle(0x040811, 0.82); dim.fillRect(0, 0, W, H);

    this.add.text(W / 2, 56, '요원을 선택하세요', {
      fontFamily: CS.FONT, fontSize: '38px', color: '#eaf7ff', fontStyle: 'bold'
    }).setOrigin(0.5);
    this.add.text(W / 2, 100, '셋 다 손맛이 다릅니다 — 마음에 드는 요원으로', {
      fontFamily: CS.FONT, fontSize: '17px', color: '#8fc6e8'
    }).setOrigin(0.5);

    const ids = ['minho', 'seoa', 'mungchi'];
    ids.forEach((id, i) => {
      const d = BAL().HEROES[id];
      const x = 230 + i * 410, y = 400;
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(0x0b1622, 0.95); g.fillRoundedRect(-186, -230, 372, 470, 20);
      g.lineStyle(3, i === 0 ? 0x66d9ff : i === 1 ? 0xff9ad5 : 0xffd166, 0.55);
      g.strokeRoundedRect(-186, -230, 372, 470, 20);
      c.add(g);

      const sprite = this.add.image(0, -88, d.sprite).setScale(0.52);
      c.add(sprite);
      this.tweens.add({ targets: sprite, y: -96, duration: 1300 + i * 180, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

      c.add(this.add.text(0, 34, d.name, {
        fontFamily: CS.FONT, fontSize: '30px', color: '#ffffff', fontStyle: 'bold'
      }).setOrigin(0.5));
      c.add(this.add.text(0, 68, d.role, {
        fontFamily: CS.FONT, fontSize: '16px', color: '#7fd8ff'
      }).setOrigin(0.5));

      // HP 하트
      let hearts = '';
      for (let h = 0; h < d.hp; h++) hearts += '♥ ';
      c.add(this.add.text(0, 100, hearts, { fontSize: '18px', color: '#ff6b81' }).setOrigin(0.5));

      c.add(this.add.text(0, 142, d.flavor, {
        fontFamily: CS.FONT, fontSize: '15px', color: '#a8c6d8',
        wordWrap: { width: 320 }, align: 'center', lineSpacing: 4
      }).setOrigin(0.5));
      c.add(this.add.text(0, 196, d.quote, {
        fontFamily: CS.FONT, fontSize: '15px', color: '#ffe066', fontStyle: 'italic'
      }).setOrigin(0.5));

      c.setSize(372, 470);
      c.setInteractive(new Phaser.Geom.Rectangle(0, 0, 372, 470), Phaser.Geom.Rectangle.Contains);
      c.on('pointerover', () => this.tweens.add({ targets: c, scale: 1.03, duration: 120 }));
      c.on('pointerout', () => this.tweens.add({ targets: c, scale: 1, duration: 120 }));
      c.on('pointerdown', () => this.choose(id, c));
    });

    this.add.text(W / 2, 664, '발사 버튼 없음 — 자동 사격 · 자동 조준 / 왼쪽 스틱 + JUMP · BOMB', {
      fontFamily: CS.FONT, fontSize: '16px', color: '#6f93a8'
    }).setOrigin(0.5);

    this.input.keyboard && this.input.keyboard.on('keydown-ONE', () => this.choose('minho'));
    this.input.keyboard && this.input.keyboard.on('keydown-TWO', () => this.choose('seoa'));
    this.input.keyboard && this.input.keyboard.on('keydown-THREE', () => this.choose('mungchi'));
  }

  choose(id, container) {
    if (this._chosen) return;
    this._chosen = true;
    CS.Sfx.select();
    if (container) this.tweens.add({ targets: container, scale: 1.08, duration: 140, yoyo: true });
    this.cameras.main.flash(200, 120, 220, 255);
    this.time.delayedCall(220, () => this.scene.start('stage', { hero: id }));
  }
};

/* ================= 스테이지 (CH.1 세로 슬라이스) ================= */
CS.StageScene = class StageScene extends Phaser.Scene {
  constructor() { super('stage'); }

  init(data) {
    this.heroId = (data && data.hero) || 'minho';
    this.credits = 0; this.shards = 0; this.score = 0; this.kills = 0;
    this.phase = 'intro';
    this.camLock = false;
    this.playerClamp = null;
    this.segIndex = 0;
    this.startedAt = 0;
    this.pendingSpawns = 0;
    this.spawnQueue = null;
    this.waveHpMul = 1;
    this.boss = null;
    this.lockAt = [];
  }

  create() {
    const B = BAL();
    this.startedAt = this.time.now;
    this.ctl = { x: 0, y: 0, jumpQueued: false, bombQueued: false };

    // 배경 (패럴랙스)
    this.bg = this.add.tileSprite(0, 0, 1280, 720, 'bg_seoul').setOrigin(0).setScrollFactor(0).setDepth(-20);
    this.bg.tileScaleX = 720 / 663; this.bg.tileScaleY = 720 / 663;
    this.bgFar = this.add.rectangle(0, 0, 1280, 720, 0x0a0520, 0.22).setOrigin(0).setScrollFactor(0).setDepth(-19);

    // 지면
    const gg = this.add.graphics().setDepth(-10);
    gg.fillStyle(0x14171f, 1); gg.fillRect(0, B.GROUND, B.WORLD_W, 720 - B.GROUND);
    gg.fillStyle(0x232a36, 1); gg.fillRect(0, B.GROUND, B.WORLD_W, 10);
    gg.fillStyle(0x3a4657, 1); gg.fillRect(0, B.GROUND, B.WORLD_W, 3);
    for (let x = 0; x < B.WORLD_W; x += 96) {
      gg.fillStyle(0x1b2029, 1); gg.fillRect(x + 20, B.GROUND + 26, 56, 3);
    }

    // 지면 물리
    this.ground = this.physics.add.staticImage(B.WORLD_W / 2, B.GROUND + 60, 'px');
    this.ground.setDisplaySize(B.WORLD_W, 120).refreshBody();
    this.ground.setVisible(false);

    // 카메라
    const cam = this.cameras.main;
    cam.setBounds(0, 0, B.WORLD_W, 720);
    cam.setBackgroundColor('#05070d');
    cam.scrollX = 0;

    // 플레이어
    this.player = new CS.Player(this, 420, CS.Player.feetY(B.HEROES[this.heroId] || B.HEROES.minho), this.heroId);
    this.physics.add.collider(this.player, this.ground);

    // 그룹
    this.pBullets = this.physics.add.group({ defaultKey: 'pbullet', maxSize: 220 });
    this.eBullets = this.physics.add.group({ defaultKey: 'ebullet', maxSize: 160 });
    this.enemies = this.physics.add.group();
    this.minions = this.physics.add.group();
    this.platforms = this.physics.add.staticGroup();

    this.physics.add.collider(this.enemies, this.ground);
    this.physics.add.overlap(this.pBullets, this.enemies, this.onBulletHitEnemy, null, this);
    this.physics.add.overlap(this.eBullets, this.player, this.onEnemyBulletHitPlayer, null, this);
    this.physics.add.overlap(this.player, this.enemies, this.onPlayerTouchEnemy, null, this);
    this.physics.add.overlap(this.pBullets, this.minions, this.onBulletHitMinion, null, this);
    this.physics.add.overlap(this.player, this.minions, this.onPlayerTouchMinion, null, this);

    // 월드 경계
    this.physics.world.setBounds(0, 0, B.WORLD_W, 720);

    // HUD · 조작은 별도 UI 씬(카메라 고정)에 — 스크롤 카메라에서도 터치가 정확히 먹는다
    this.scene.stop('ui');
    this.scene.launch('ui', { stage: this });
    this.events.once('shutdown', () => { try { this.scene.stop('ui'); } catch (e) {} });

    // 웨이브 정의
    this.segments = [
      { type: 'wave', at: 900, seg: 0, name: 'WAVE 1',
        spawn: [{ t: 'slime', n: 6 }, { t: 'trooper', n: 4 }] },
      { type: 'wave', at: 2500, seg: 1, name: 'WAVE 2',
        spawn: [{ t: 'drone', n: 4 }, { t: 'shield', n: 3 }, { t: 'trooper', n: 3 }] },
      { type: 'boss', at: 3560, kind: 'walker', seg: 2 },
      { type: 'boss', at: 5120, kind: 'iris', seg: 3 }
    ];

    this.phase = 'run';
    this.player.inv = 1.2;
  }

  /* ---------- 프레임 ---------- */
  update(time, delta) {
    const dt = Math.min(delta, 48) / 1000;
    const B = BAL();

    if (this.phase === 'run' || this.phase === 'wave' || this.phase === 'boss') {
      if (this.ctl.bombQueued) { this.ctl.bombQueued = false; this.player.bomb(); }
      this.player.update(dt, this.ctl);
    } else {
      this.ctl.jumpQueued = false; this.ctl.bombQueued = false;
    }

    // 카메라 (수동 스크롤)
    const cam = this.cameras.main;
    if (!this.camLock) {
      const target = Phaser.Math.Clamp(this.player.x - 560, 0, B.WORLD_W - 1280);
      cam.scrollX = Phaser.Math.Linear(cam.scrollX, target, 0.12);
    }
    cam.scrollY = 0;
    this.bg.tilePositionX = cam.scrollX * 0.32;
    this.bg.tilePositionY = 0;

    // 플레이어 아레나 제한
    if (this.playerClamp) {
      if (this.player.x < this.playerClamp.x0) { this.player.x = this.playerClamp.x0; this.player.setVelocityX(Math.max(0, this.player.body.velocity.x)); }
      if (this.player.x > this.playerClamp.x1) { this.player.x = this.playerClamp.x1; this.player.setVelocityX(Math.min(0, this.player.body.velocity.x)); }
    }

    // 적
    this.enemies.getChildren().forEach((e) => { if (e.active && !e.dead) e.update(dt, this.player); });

    // 보스
    if (this.boss && this.boss.active && !this.boss.dead) {
      this.boss.update(dt, this.player);
      this.hud.drawBossBar(this.boss.hp, this.boss.maxHp);
    }

    // 탄 종류별 갱신
    this.updateBullets(dt);

    // 웨이브 스폰 큐 (동시 필드 6체 이하 유지)
    if (this.phase === 'wave' && this.spawnQueue && this.spawnQueue.length > 0 &&
        this.time.now >= this.nextSpawnAt && this.enemies.countActive(true) < 6) {
      const t = this.spawnQueue.shift();
      this.pendingSpawns = this.spawnQueue.length;
      this.spawnMob(t, this.waveHpMul);
      this.nextSpawnAt = this.time.now + 300;
    }

    // 웨이브 클리어 판정 (모두 스폰·처치 완료)
    if (this.phase === 'wave' && this.spawnQueue && this.spawnQueue.length === 0 &&
        this.enemies.countActive(true) === 0) {
      this.onWaveCleared();
    }

    // 구간 트리거
    if (this.phase === 'run') this.checkTriggers();

    // 보스 바 동기화
    if (this.boss && this.boss.active) this.hud.drawBossBar(this.boss.hp, this.boss.maxHp);
  }

  checkTriggers() {
    const seg = this.segments[this.segIndex];
    if (!seg) return;
    if (this.player.x >= seg.at) {
      if (seg.type === 'wave') this.startWave(seg);
      else this.startBoss(seg);
    }
  }

  updateBullets(dt) {
    const cam = this.cameras.main;
    const lo = cam.scrollX - 160, hi = cam.scrollX + 1440;
    const kill = (b) => { if (b.active) b.disableBody(true, true); };

    this.pBullets.getChildren().forEach((b) => {
      if (!b.active) return;
      if (b.x < lo || b.x > hi || b.y < -120 || b.y > CS.BAL.GROUND + 6) { kill(b); return; }
      if (b.homing && b.turn) {
        const t = this.nearestTarget(b.x, b.y, 520);
        if (t) {
          const cur = Math.atan2(b.body.velocity.y, b.body.velocity.x);
          const want = Phaser.Math.Angle.Between(b.x, b.y, t.x, t.y - (t.hitOffsetY || 0));
          const na = Phaser.Math.Angle.RotateTo(cur, want, b.turn * dt);
          const sp = b.body.velocity.length();
          b.setVelocity(Math.cos(na) * sp, Math.sin(na) * sp);
          b.setRotation(na);
        }
      }
    });
    this.eBullets.getChildren().forEach((b) => {
      if (!b.active) return;
      if (b.x < lo - 200 || b.x > hi + 200 || b.y < -160 || b.y > 820) kill(b);
    });
  }

  /* ---------- 탄 ---------- */
  spawnPlayerBullet(x, y, ang, speed, dmg, opts) {
    opts = opts || {};
    const b = this.pBullets.get(x, y);
    if (!b) return null;
    b.enableBody(true, x, y, true, true);
    b.body.setAllowGravity(false);
    b.body.setCircle(5, 8, 1);
    b.setDepth(35);
    b.setAlpha(1);
    b.setScale(opts.small ? 0.72 : 1);
    b.setRotation(ang);
    b.setVelocity(Math.cos(ang) * speed, Math.sin(ang) * speed);
    b.dmg = dmg;
    b.pierce = opts.pierce || 0;
    b.crit = !!opts.crit;
    b.homing = !!opts.homing;
    b.turn = opts.turn || 0;
    b.fromAbove = !!opts.fromAbove;
    b.hitSet = [];
    b.setTint(opts.tint || 0xffffff);
    return b;
  }

  spawnEnemyBullet(x, y, ang, speed, key) {
    const b = this.eBullets.get(x, y, key || 'ebullet');
    if (!b) return null;
    b.enableBody(true, x, y, true, true);
    b.body.setAllowGravity(false);
    b.body.setCircle(key === 'epbullet' ? 9 : 6, key === 'epbullet' ? 6 : 5, key === 'epbullet' ? 6 : 5);
    b.setDepth(34);
    b.setScale(1);
    b.setTint(0xffffff);
    b.setRotation(0);
    b.setVelocity(Math.cos(ang) * speed, Math.sin(ang) * speed);
    return b;
  }

  killBullet(b) { if (b && b.active) b.disableBody(true, true); }

  /* ---------- 충돌 ---------- */
  onBulletHitEnemy(bullet, enemy) {
    if (!bullet.active || !enemy.active || enemy.dead) return;
    if (bullet.hitSet && bullet.hitSet.indexOf(enemy) >= 0) return;
    if (enemy.blocks && enemy.blocks(bullet)) {
      CS.Fx.spark(this, bullet.x, bullet.y, 0xaee8ff);
      CS.Sfx.ping();
      this.killBullet(bullet);
      return;
    }
    bullet.hitSet.push(enemy);
    const mul = bullet.crit ? 2.2 : 1;
    const dead = enemy.hit(bullet.dmg * mul, { hx: bullet.x, hy: bullet.y, crit: bullet.crit });
    CS.Sfx.hit();
    if (bullet.pierce > 0 && !dead) { bullet.pierce--; }
    else { this.killBullet(bullet); }
  }

  onBulletHitMinion(bullet, m) {
    if (!bullet.active || !m.active) return;
    m.hp -= bullet.dmg * (bullet.crit ? 2.2 : 1);
    CS.Fx.spark(this, bullet.x, bullet.y, 0xffb0d0);
    this.killBullet(bullet);
    if (m.hp <= 0) {
      CS.Fx.explode(this, m.x, m.y, 34, 0xff88bb);
      CS.Sfx.explode();
      m.destroy();
    }
  }

  onEnemyBulletHitPlayer(player, b) {
    if (!b.active || player.dead) return;
    this.killBullet(b);
    player.hurt(1, b.x);
  }

  onPlayerTouchEnemy(player, e) {
    if (player.dead || e.dead) return;
    player.hurt(1, e.x);
  }

  onPlayerTouchMinion(player, m) {
    if (player.dead || !m.active) return;
    player.hurt(1, m.x);
    CS.Fx.explode(this, m.x, m.y, 30, 0xff88bb);
    m.destroy();
  }

  /* ---------- 보스 ---------- */
  startBoss(seg) {
    const B = BAL();
    this.phase = 'boss';
    const cam = this.cameras.main;
    cam.scrollX = Phaser.Math.Clamp(this.player.x - 640, 0, B.WORLD_W - 1280);
    this.camLock = true;
    this.arena = { x0: cam.scrollX, x1: cam.scrollX + 1280 };
    this.playerClamp = { x0: cam.scrollX + 60, x1: cam.scrollX + 1220 };
    this.hud.setWave(seg.kind === 'walker' ? 'MID BOSS' : 'FINAL BOSS');

    const spawn = () => {
      const def = B.BOSS[seg.kind];
      const x = this.arena.x1 - 330;
      const y = seg.kind === 'walker'
        ? B.GROUND - (442 * def.scale) / 2
        : 320;
      this.boss = new CS.Boss(this, x, y, seg.kind, this.arena);
      this.physics.add.collider(this.boss, this.ground);
      this.hud.setBoss(def.name, this.boss.hp, this.boss.maxHp);
      this.bossOverlap = this.physics.add.overlap(this.pBullets, this.boss, this.onBulletHitBoss, null, this);
      if (seg.kind === 'walker') this.bossCollide = this.physics.add.collider(this.player, this.boss);
      this.bossTouch = this.physics.add.overlap(this.player, this.boss, (p) => { if (!p.dead) p.hurt(1, this.boss.x); }, null, this);
      CS.Sfx.warn();
      this.hud.banner('⚠ ' + def.name, '#ff8ab0', 2200);
      if (seg.kind === 'iris') this.addIrisPlatforms();
    };

    if (seg.kind === 'iris') {
      this.phase = 'dialogue';
      this.player.setVelocity(0, 0);
      this.hud.showDialogue([
        { name: '크로노 코퍼레이션', portrait: 'portrait_doctor', color: '#ff8ab0',
          text: '[경고] 서울 구역 에너지 채굴 방해 감지. 무허가 시민을 정리합니다.' },
        { name: '강민호', portrait: 'portrait_male', color: '#7fd8ff',
          text: '"무허가 시민이 어딨어! 여기 내 월세방 있는 동네라고!"' },
        { name: '윤서아', portrait: 'portrait_female', color: '#ff9ad5',
          text: '"저거 드론 대장인가 본데? 부수면 좌표 나올 듯!"' },
        { name: '뭉치', portrait: 'portrait_bichon', color: '#ffd166',
          text: '"멍! (번역: 다리 밑에 구멍 있어. 쏘기 전에 점프 준비해.)"' }
      ], () => {
        this.phase = 'boss';
        spawn();
      });
    } else {
      this.hud.banner('⚠ 경고 — 무허가 채굴 장비 접근', '#ff8ab0', 1800);
      spawn();
    }
  }

  addIrisPlatforms() {
    const B = BAL();
    [this.arena.x0 + 310, this.arena.x1 - 310].forEach((x) => {
      const y = B.GROUND - 104;
      const p = this.platforms.create(x, y, 'px');
      p.setDisplaySize(230, 20).refreshBody();
      p.setVisible(false);
      p.body.checkCollision.down = false;
      p.body.checkCollision.left = false;
      p.body.checkCollision.right = false;
      const g = this.add.graphics().setDepth(22);
      g.fillStyle(0x121c29, 0.96); g.fillRoundedRect(x - 115, y - 10, 230, 20, 7);
      g.fillStyle(0x66e0ff, 0.7); g.fillRoundedRect(x - 113, y - 9, 226, 4, 2);
      g.lineStyle(2, 0x3f7fa8, 0.85); g.strokeRoundedRect(x - 115, y - 10, 230, 20, 7);
      g.fillStyle(0x66e0ff, 0.1); g.fillRect(x - 100, y + 10, 200, 26);
    });
    this.physics.add.collider(this.player, this.platforms);
  }

  onBulletHitBoss(a, b) {
    // Phaser 는 (그룹, 단일 스프라이트) 순서를 뒤집어 콜백한다 → 인자 순서 보정
    let bullet = a, boss = b;
    if (!a.hitSet) { bullet = b; boss = a; }
    if (!bullet || !bullet.hitSet || !bullet.active || !boss || boss.dead) return;
    if (bullet.hitSet.indexOf(boss) >= 0) return;
    bullet.hitSet.push(boss);
    boss.hit(bullet.dmg * (bullet.crit ? 2.2 : 1), { hx: bullet.x, hy: bullet.y });
    CS.Sfx.hit();
    this.killBullet(bullet);
  }

  onBossDefeated(boss) {
    const kind = boss.kind;
    this.hud.hideBoss();
    this.score += BAL().BOSS[kind].score;
    this.addCredit(kind === 'iris' ? 900 : 500, this.player.x, this.player.y - 80);
    this.addShard(kind === 'iris' ? 3 : 1, this.player.x + 30, this.player.y - 90);
    CS.Fx.flashWhite(this, 400);
    const safeDestroy = (c) => { try { if (c && c.world) c.destroy(); } catch (e) {} };
    safeDestroy(this.bossTouch); safeDestroy(this.bossOverlap); safeDestroy(this.bossCollide);
    this.bossTouch = this.bossOverlap = this.bossCollide = null;
    this.boss = null;
    this.clearEnemyBullets();

    if (kind === 'walker') {
      this.phase = 'card';
      this.camLock = true;
      this.hud.setWave('');
      this.hud.banner('중간보스 격파!', '#8dffc4', 1800);
      this.time.delayedCall(900, () => this.showCardAndGo());
    } else {
      this.phase = 'clear';
      this.hud.setWave('STAGE CLEAR');
      CS.Sfx.clear();
      this.time.delayedCall(700, () => {
        this.hud.showDialogue([
          { name: '지안', portrait: 'portrait_jian', color: '#8dffc4',
            text: '"드론 잔해 해킹 끝! 이제 아지트의 눈과 귀는 제가 맡을게요. 오퍼레이터 지안, 합류합니다!"' },
          { name: '강민호', portrait: 'portrait_male', color: '#7fd8ff',
            text: '"야근보다 이게 낫나...? 아니, 이건 좀 재밌는데? 남산타워가 이렇게 반가울 일인가."' }
        ], () => this.finishStage());
      });
    }
  }

  /* ---------- 웨이브 ---------- */
  startWave(seg) {
    this.phase = 'wave';
    const cam = this.cameras.main;
    cam.scrollX = Phaser.Math.Clamp(this.player.x - 640, 0, CS.BAL.WORLD_W - 1280);
    this.camLock = true;
    this.arena = { x0: cam.scrollX, x1: cam.scrollX + 1280 };
    this.playerClamp = { x0: cam.scrollX + 50, x1: cam.scrollX + 1230 };
    this.hud.setWave(seg.name + ' · 잠금');
    this.hud.banner('웨이브 잠금 — 전멸시켜라!', '#ffd166', 1700);
    CS.Sfx.warn();

    const B = BAL();
    const hpMul = B.SEG[seg.seg].hp;
    const queue = [];
    seg.spawn.forEach((s) => { for (let i = 0; i < s.n; i++) queue.push(s.t); });
    // 셔플
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }
    this.spawnQueue = queue;
    this.waveHpMul = hpMul;
    this.pendingSpawns = queue.length;
    this.nextSpawnAt = this.time.now + 250;
  }

  spawnMob(type, hpMul) {
    const B = BAL();
    const a = this.arena || { x0: this.cameras.main.scrollX, x1: this.cameras.main.scrollX + 1280 };
    const m = B.MOBS[type];
    let x, y;
    const px = this.player.x;
    const dir = Math.random() < 0.5 ? -1 : 1;
    if (type === 'drone') {
      x = Phaser.Math.Clamp(px + (Math.random() - 0.5) * 760, a.x0 + 150, a.x1 - 150);
      y = Phaser.Math.Between(150, 250);
    } else {
      const dist = type === 'shield' ? 470 : 360;
      x = Phaser.Math.Clamp(px + dir * (dist + Math.random() * 170), a.x0 + 80, a.x1 - 80);
      const texKey = 'enemy_' + type;
      const texH = this.textures.get(texKey).getSourceImage().height;
      y = B.GROUND - (texH * m.scale) / 2;
    }
    // 워프 인 연출
    CS.Fx.ring(this, x, y, 70, 0xb07cff, 380);
    CS.Fx.burst(this, x, y, 0xb07cff, 8, 200, 8);
    const e = new CS.Enemy(this, x, y, type, hpMul);
    if (type === 'drone') e.setPosition(x, y);
    this.enemies.add(e);
    CS.Sfx.tone(200, 0.12, 'sine', 0.04, 420);
  }

  onWaveCleared() {
    if (this.phase !== 'wave') return;
    this.phase = 'card';
    this.pendingSpawns = 0;
    this.spawnQueue = [];
    this.hud.setWave('');
    this.hud.banner('WAVE CLEAR', '#8dffc4', 1200);
    this.clearEnemyBullets();
    this.time.delayedCall(600, () => this.showCardAndGo());
  }

  clearEnemyBullets() {
    this.eBullets.getChildren().forEach((b) => { if (b.active) b.disableBody(true, true); });
  }

  pickCards(n) {
    const p = this.player;
    const pool = CS.CARDS.filter((c) => !c.avail || c.avail(p));
    const out = [];
    while (out.length < n && pool.length > 0) {
      const i = Math.floor(Math.random() * pool.length);
      out.push(pool.splice(i, 1)[0]);
    }
    return out;
  }

  showCardAndGo() {
    if (this.phase !== 'card') return;
    this.physics.pause();
    this.player.setVelocity(0, 0);
    const pool = this.pickCards(3);
    this.hud.showCards(pool, () => {
      this.physics.resume();
      this.player.inv = CS.BAL.CARD_INVULN;
      this.hud.banner('카드 적용 — 잠깐 무적', '#8dffc4', 1000);
      this.time.delayedCall(420, () => {
        this.hud.goBanner();
        this.phase = 'run';
        this.camLock = false;
        this.playerClamp = null;
        this.segIndex++;
      });
    });
  }

  /* ---------- 보상 ---------- */
  addCredit(n, x, y) {
    this.credits += n;
    this.score += n;
    this.hud.setCredit(this.credits);
    if (x !== undefined) CS.Fx.pickup(this, x, y !== undefined ? y : 560, 'icon_credit', n);
    CS.Sfx.coin();
  }

  addShard(n, x, y) {
    this.shards += n;
    this.score += n * 100;
    this.hud.setShard(this.shards);
    if (x !== undefined) CS.Fx.pickup(this, x, y !== undefined ? y : 540, 'icon_shard', n, '#a8e6ff');
    CS.Sfx.tone(1560, 0.14, 'triangle', 0.08, 2100);
  }

  onEnemyKilled(e) {
    this.kills++;
    this.score += e.def.score;
    const cr = Phaser.Math.Between(e.def.credit[0], e.def.credit[1]);
    this.addCredit(cr, e.x, e.y - 20);
    if (e.def.shard && Math.random() < e.def.shard) this.addShard(1, e.x + 24, e.y - 40);
    // 아주 가끔 조각
    else if (Math.random() < 0.05) this.addShard(1, e.x + 24, e.y - 40);
  }

  doBomb(x, y, r, dmg) {
    CS.Sfx.bomb();
    CS.Fx.flashWhite(this, 160);
    this.cameras.main.shake(320, 0.014);
    CS.Fx.ring(this, x, y, r, 0xffd166, 420);
    CS.Fx.ring(this, x, y, r * 0.7, 0xffffff, 300);
    CS.Fx.burst(this, x, y, 0xffd166, 16, 520, 12);

    this.eBullets.getChildren().forEach((b) => {
      if (b.active && Phaser.Math.Distance.Between(x, y, b.x, b.y) < r * 1.5) this.killBullet(b);
    });
    this.enemies.getChildren().forEach((e) => {
      if (e.active && !e.dead && Phaser.Math.Distance.Between(x, y, e.x, e.y) < r) {
        CS.Fx.explode(this, e.x, e.y, 40, 0xffd166);
        e.hit(dmg, { hx: e.x, hy: e.y });
      }
    });
    this.minions.getChildren().forEach((m) => {
      if (m.active && Phaser.Math.Distance.Between(x, y, m.x, m.y) < r * 1.4) {
        CS.Fx.explode(this, m.x, m.y, 30, 0xffd166);
        m.destroy();
      }
    });
    if (this.boss && this.boss.active && !this.boss.dead &&
      Phaser.Math.Distance.Between(x, y, this.boss.x, this.boss.y) < r * 1.5) {
      this.boss.hit(dmg, { hx: this.boss.x, hy: this.boss.y });
    }
  }

  nearestTarget(x, y, maxD) {
    let best = null, bd = maxD * maxD;
    const consider = (o) => {
      if (!o || !o.active || o.dead) return;
      const dx = o.x - x, dy = (o.y - (o.hitOffsetY || 0)) - y;
      const d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = o; }
    };
    this.enemies.getChildren().forEach(consider);
    if (this.boss) consider(this.boss);
    this.minions.getChildren().forEach(consider);
    return best;
  }

  onPlayerDead() {
    if (this.phase === 'dead') return;
    this.phase = 'dead';
    CS.Sfx.dead();
    this.cameras.main.shake(400, 0.016);
    this.time.delayedCall(700, () => {
      this.hud.showGameOver(
        { credits: this.credits, shards: this.shards, kills: this.kills },
        () => this.scene.restart({ hero: this.heroId }),
        () => this.scene.start('select')
      );
    });
  }

  finishStage() {
    const secs = Math.round((this.time.now - this.startedAt) / 1000);
    let best = 0;
    try {
      best = +(localStorage.getItem('chrono-slug-best') || 0);
      if (this.score > best) localStorage.setItem('chrono-slug-best', String(this.score));
    } catch (e) {}
    this.scene.start('result', {
      hero: this.heroId, score: this.score, credits: this.credits,
      shards: this.shards, kills: this.kills, time: secs,
      best: Math.max(best, this.score)
    });
  }

  makeBtn(parent, x, y, label, color, cb) {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(color, 0.18); g.fillRoundedRect(-150, -38, 300, 76, 16);
    g.lineStyle(3, color, 0.9); g.strokeRoundedRect(-150, -38, 300, 76, 16);
    c.add(g);
    c.add(this.add.text(0, 0, label, {
      fontFamily: CS.FONT, fontSize: '26px', color: '#f2fbff', fontStyle: 'bold'
    }).setOrigin(0.5));
    c.setSize(300, 76);
    c.setInteractive(new Phaser.Geom.Rectangle(0, 0, 300, 76), Phaser.Geom.Rectangle.Contains);
    c.on('pointerdown', () => { CS.Sfx.select(); cb(); });
    parent.add(c);
    return c;
  }
};

/* ================= 결과 ================= */
CS.ResultScene = class ResultScene extends Phaser.Scene {
  constructor() { super('result'); }

  init(data) { this.data_ = data || {}; }

  create() {
    const d = this.data_;
    const B = BAL();
    const W = B.VIEW_W, H = B.VIEW_H;
    this.add.image(0, 0, 'bg_single').setOrigin(0).setDisplaySize(W, H).setTint(0x9fb8d0);
    const dim = this.add.graphics();
    dim.fillStyle(0x04070f, 0.86); dim.fillRect(0, 0, W, H);

    this.add.text(W / 2, 92, 'STAGE CLEAR', {
      fontFamily: CS.FONT, fontSize: '64px', color: '#8dffc4', fontStyle: 'bold',
      stroke: '#04120a', strokeThickness: 10
    }).setOrigin(0.5);
    this.add.text(W / 2, 150, 'CH.1 서울 — 아이리스-01 격파', {
      fontFamily: CS.FONT, fontSize: '22px', color: '#bfe6ff'
    }).setOrigin(0.5);

    const rows = [
      ['사용 요원', B.HEROES[d.hero].name],
      ['점수', (d.score || 0).toLocaleString()],
      ['획득 크레딧', String(d.credits || 0)],
      ['빛나는 차원 조각', String(d.shards || 0)],
      ['처치', String(d.kills || 0)],
      ['클리어 시간', Math.floor((d.time || 0) / 60) + '분 ' + ((d.time || 0) % 60) + '초'],
      ['최고 기록', (d.best || 0).toLocaleString()]
    ];
    const g = this.add.graphics();
    g.fillStyle(0x0b1622, 0.92); g.fillRoundedRect(360, 196, 560, 330, 18);
    g.lineStyle(2, 0x66d9ff, 0.45); g.strokeRoundedRect(360, 196, 560, 330, 18);
    rows.forEach((r, i) => {
      const y = 240 + i * 40;
      this.add.text(400, y, r[0], { fontFamily: CS.FONT, fontSize: '19px', color: '#8fc6e8' }).setOrigin(0, 0.5);
      this.add.text(880, y, r[1], { fontFamily: CS.FONT, fontSize: '22px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(1, 0.5);
    });

    this.add.text(W / 2, 556, '다음 업데이트: ✈️ CH.1-B 비행기 특별전 · 아지트', {
      fontFamily: CS.FONT, fontSize: '16px', color: '#6f93a8'
    }).setOrigin(0.5);

    this.makeBtn(490, 630, '다시 도전', 0x2fd6a0, () => this.scene.start('stage', { hero: d.hero }));
    this.makeBtn(790, 630, '캐릭터 변경', 0x66d9ff, () => this.scene.start('select'));
  }

  makeBtn(x, y, label, color, cb) {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(color, 0.18); g.fillRoundedRect(-150, -38, 300, 76, 16);
    g.lineStyle(3, color, 0.9); g.strokeRoundedRect(-150, -38, 300, 76, 16);
    c.add(g);
    c.add(this.add.text(0, 0, label, {
      fontFamily: CS.FONT, fontSize: '26px', color: '#f2fbff', fontStyle: 'bold'
    }).setOrigin(0.5));
    c.setSize(300, 76);
    c.setInteractive(new Phaser.Geom.Rectangle(0, 0, 300, 76), Phaser.Geom.Rectangle.Contains);
    c.on('pointerdown', () => { CS.Sfx.select(); cb(); });
    return c;
  }
};
