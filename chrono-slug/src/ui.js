/* 크로노 슬러그 — ui.js : HUD · 조작 · 카드 · 대화 */
window.CS = window.CS || {};

CS.FONT = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif';

/* ---------------- 조작 (조이스틱 + JUMP/BOMB) ---------------- */
CS.Controls = class Controls {
  constructor(scene, ctl, player) {
    this.scene = scene;
    this.ctl = ctl;
    this.player = player;
    this.joyId = null;
    this.base = { x: 172, y: 566, r: 84 };
    this.knobOff = { x: 0, y: 0 };

    const g = scene.add.graphics().setScrollFactor(0).setDepth(990);
    g.fillStyle(0x0b1420, 0.32);
    g.fillCircle(this.base.x, this.base.y, this.base.r);
    g.lineStyle(3, 0x74d7ff, 0.35);
    g.strokeCircle(this.base.x, this.base.y, this.base.r);
    g.lineStyle(2, 0x74d7ff, 0.18);
    g.strokeCircle(this.base.x, this.base.y, this.base.r * 0.55);
    this.ring = g;

    this.knob = scene.add.circle(this.base.x, this.base.y, 34, 0x9fe9ff, 0.42)
      .setScrollFactor(0).setDepth(991).setStrokeStyle(2, 0xd8f8ff, 0.6);

    // JUMP (가장 큰 버튼)
    this.jumpBtn = this.makeButton(1168, 596, 52, 0x2fd6a0, 'JUMP', 26);
    this.bombBtn = this.makeButton(1028, 630, 38, 0xff9f43, 'BOMB', 18);
    this.bombLabel = this.bombLabelRef;

    scene.input.on('pointerdown', this.onDown, this);
    scene.input.on('pointermove', this.onMove, this);
    scene.input.on('pointerup', this.onUp, this);
    scene.input.on('pointerupoutside', this.onUp, this);

    if (scene.input.keyboard) {
      scene.input.keyboard.on('keydown-SPACE', () => { this.ctl.jumpQueued = true; });
      scene.input.keyboard.on('keydown-X', () => { this.ctl.bombQueued = true; });
      scene.input.keyboard.on('keydown-SHIFT', () => { this.ctl.bombQueued = true; });
    }

    this.keys = scene.input.keyboard ? scene.input.keyboard.addKeys({
      left: 'LEFT', right: 'RIGHT', up: 'UP', down: 'DOWN',
      a: 'A', d: 'D', w: 'W', s: 'S', space: 'SPACE', x: 'X', shift: 'SHIFT'
    }) : null;
    this.prevJump = false;
    this.prevBomb = false;
  }

  makeButton(x, y, r, color, label, fs) {
    const scene = this.scene;
    const c = scene.add.container(x, y).setScrollFactor(0).setDepth(995);
    const g = scene.add.graphics();
    g.fillStyle(0x000000, 0.28); g.fillCircle(0, 6, r + 2);
    g.fillStyle(color, 0.22); g.fillCircle(0, 0, r);
    g.lineStyle(3, color, 0.85); g.strokeCircle(0, 0, r);
    g.fillStyle(color, 0.12); g.fillCircle(0, -r * 0.25, r * 0.7);
    c.add(g);
    const t = scene.add.text(0, 0, label, {
      fontFamily: CS.FONT, fontSize: fs + 'px', color: '#ecfbff', fontStyle: 'bold'
    }).setOrigin(0.5);
    c.add(t);
    c.setSize(r * 2, r * 2);
    c.setInteractive(new Phaser.Geom.Circle(r, r, r), Phaser.Geom.Circle.Contains);
    c.on('pointerdown', (p, lx, ly, ev) => {
      ev && ev.stopPropagation && ev.stopPropagation();
      scene.tweens.add({ targets: c, scale: 0.92, duration: 70, yoyo: true });
      if (label === 'JUMP') this.ctl.jumpQueued = true;
      else this.ctl.bombQueued = true;
    });
    const lbl = c.list[1];
    return c;
  }

  setVisible(v) {
    this.ring.setVisible(v);
    this.knob.setVisible(v);
    this.jumpBtn.setVisible(v);
    this.bombBtn.setVisible(v);
  }

  setBombCount(n, ready) {
    this.bombBtn.list[1].setText('BOMB');
    this.bombBtn.setAlpha(ready && n > 0 ? 1 : 0.45);
  }

  onDown(p) {
    if (p.y > 380 && p.x < 420 && this.joyId === null) {
      this.joyId = p.id;
      this.updateKnob(p.x, p.y);
    }
  }

  onMove(p) {
    if (p.id === this.joyId) this.updateKnob(p.x, p.y);
  }

  onUp(p) {
    if (p.id === this.joyId) {
      this.joyId = null;
      this.knobOff.x = 0; this.knobOff.y = 0;
      this.knob.setPosition(this.base.x, this.base.y);
      this.ctl.x = 0; this.ctl.y = 0;
    }
  }

  updateKnob(px, py) {
    let dx = px - this.base.x, dy = py - this.base.y;
    const d = Math.hypot(dx, dy);
    const max = this.base.r;
    if (d > max) { dx = dx / d * max; dy = dy / d * max; }
    this.knobOff.x = dx / max; this.knobOff.y = dy / max;
    this.knob.setPosition(this.base.x + dx, this.base.y + dy);
    this.ctl.x = Phaser.Math.Clamp(dx / max * 1.35, -1, 1);
    this.ctl.y = Phaser.Math.Clamp(dy / max * 1.35, -1, 1);
  }

  update() {
    const k = this.keys;
    if (k) {
      let x = 0, y = 0;
      if (k.left.isDown || k.a.isDown) x -= 1;
      if (k.right.isDown || k.d.isDown) x += 1;
      if (k.up.isDown || k.w.isDown) y -= 1;
      if (k.down.isDown || k.s.isDown) y += 1;
      if (this.joyId === null) { this.ctl.x = x; this.ctl.y = y; }
      // 점프·폭탄은 keydown 이벤트로 처리 (짧게 눌러도 확실히)
    }
    const p = this.player || this.scene.player;
    this.setBombCount(p ? p.bombs : 0, p ? p.bombCool <= 0 : true);
  }
};

/* ---------------- HUD + 모달 ---------------- */
CS.Hud = class Hud {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;
    const S = scene.add.container(0, 0).setScrollFactor(0).setDepth(1000);
    this.root = S;

    // 초상화
    const pg = scene.add.graphics();
    pg.fillStyle(0x0a1220, 0.72);
    pg.fillRoundedRect(18, 18, 88, 88, 14);
    pg.lineStyle(3, 0x74d7ff, 0.55);
    pg.strokeRoundedRect(18, 18, 88, 88, 14);
    S.add(pg);
    const portrait = scene.add.image(62, 62, player.def.portrait).setDisplaySize(74, 74);
    S.add(portrait);

    // 이름 / 역할
    S.add(scene.add.text(116, 20, player.def.name, {
      fontFamily: CS.FONT, fontSize: '20px', color: '#eaf7ff', fontStyle: 'bold'
    }));
    S.add(scene.add.text(116, 42, 'HP', {
      fontFamily: CS.FONT, fontSize: '12px', color: '#7fd8ff'
    }));

    // HP 바
    this.hpBg = scene.add.graphics();
    S.add(this.hpBg);
    this.hpText = scene.add.text(262, 38, '', {
      fontFamily: CS.FONT, fontSize: '12px', color: '#cfe9ff'
    });
    S.add(this.hpText);
    this.refreshHp();

    // 크레딧 / 조각
    const cred = scene.add.image(122, 78, 'icon_credit').setDisplaySize(22, 22);
    S.add(cred);
    this.creditTxt = scene.add.text(138, 68, '0', {
      fontFamily: CS.FONT, fontSize: '19px', color: '#ffe066', fontStyle: 'bold'
    });
    S.add(this.creditTxt);
    const shard = scene.add.image(212, 78, 'icon_shard').setDisplaySize(22, 22);
    S.add(shard);
    this.shardTxt = scene.add.text(228, 68, '0', {
      fontFamily: CS.FONT, fontSize: '19px', color: '#a8e6ff', fontStyle: 'bold'
    });
    S.add(this.shardTxt);

    // 스테이지 태그
    this.stageTag = scene.add.text(640, 22, 'CH.1 · 서울', {
      fontFamily: CS.FONT, fontSize: '18px', color: '#bfe6ff', fontStyle: 'bold'
    }).setOrigin(0.5, 0);
    S.add(this.stageTag);
    this.waveTag = scene.add.text(640, 46, '', {
      fontFamily: CS.FONT, fontSize: '14px', color: '#7fd8ff'
    }).setOrigin(0.5, 0);
    S.add(this.waveTag);

    // 음소거
    this.muteBtn = scene.add.text(1246, 20, CS.Sfx.muted ? '🔇' : '🔊', { fontSize: '28px' })
      .setOrigin(1, 0).setInteractive({ useHandCursor: true });
    this.muteBtn.on('pointerdown', () => {
      CS.Sfx.init();
      CS.Sfx.setMuted(!CS.Sfx.muted);
      this.muteBtn.setText(CS.Sfx.muted ? '🔇' : '🔊');
    });
    S.add(this.muteBtn);

    // 보스 바
    this.bossRoot = scene.add.container(0, 0).setVisible(false);
    const bg = scene.add.graphics();
    bg.fillStyle(0x05080f, 0.72); bg.fillRoundedRect(330, 74, 620, 44, 10);
    bg.lineStyle(2, 0xff5577, 0.5); bg.strokeRoundedRect(330, 74, 620, 44, 10);
    this.bossRoot.add(bg);
    this.bossName = scene.add.text(640, 80, '', {
      fontFamily: CS.FONT, fontSize: '16px', color: '#ffd7e0', fontStyle: 'bold'
    }).setOrigin(0.5, 0);
    this.bossRoot.add(this.bossName);
    this.bossBar = scene.add.graphics();
    this.bossRoot.add(this.bossBar);
    S.add(this.bossRoot);

    this.scene.add.existing(S);
  }

  refreshHp() {
    const p = this.player;
    this.hpBg.clear();
    this.hpBg.fillStyle(0x06101c, 0.9);
    this.hpBg.fillRoundedRect(140, 40, 116, 16, 5);
    const seg = 112 / p.maxHp;
    for (let i = 0; i < p.maxHp; i++) {
      const on = i < p.hp;
      this.hpBg.fillStyle(on ? (p.hp <= 1 ? 0xff5566 : 0x4be0a0) : 0x1d2a3a, 1);
      this.hpBg.fillRoundedRect(142 + i * seg, 42, seg - 3, 12, 3);
    }
    this.hpText.setText(p.hp + '/' + p.maxHp);
  }

  setCredit(n) { this.creditTxt.setText(String(n)); }
  setShard(n) { this.shardTxt.setText(String(n)); }
  setWave(t) { this.waveTag.setText(t || ''); }

  setBoss(name, hp, maxHp) {
    this.bossRoot.setVisible(true);
    this.bossName.setText(name);
    this.drawBossBar(hp, maxHp);
  }

  drawBossBar(hp, maxHp) {
    const w = 596;
    this.bossBar.clear();
    this.bossBar.fillStyle(0x1a1020, 1);
    this.bossBar.fillRoundedRect(342, 100, w, 10, 4);
    this.bossBar.fillStyle(hp / maxHp > 0.5 ? 0xff5577 : 0xffaa33, 1);
    this.bossBar.fillRoundedRect(342, 100, Math.max(0, w * (hp / maxHp)), 10, 4);
  }

  hideBoss() { this.bossRoot.setVisible(false); }

  banner(text, color, dur) {
    const t = this.scene.add.text(640, 250, text, {
      fontFamily: CS.FONT, fontSize: '34px', color: color || '#eaf7ff', fontStyle: 'bold',
      stroke: '#04070d', strokeThickness: 6
    }).setOrigin(0.5).setScrollFactor(0).setDepth(1200).setAlpha(0);
    this.scene.tweens.add({ targets: t, alpha: 1, y: 236, duration: 220 });
    this.scene.time.delayedCall(dur || 1500, () => {
      this.scene.tweens.add({ targets: t, alpha: 0, y: 216, duration: 300, onComplete: () => t.destroy() });
    });
  }

  goBanner() {
    const t = this.scene.add.text(1264, 320, 'GO ▶', {
      fontFamily: CS.FONT, fontSize: '54px', color: '#8dffc4', fontStyle: 'bold',
      stroke: '#04120a', strokeThickness: 8
    }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(1200).setAlpha(0);
    this.scene.tweens.add({
      targets: t, alpha: 1, x: 1180, duration: 260, yoyo: true, hold: 900,
      onComplete: () => t.destroy()
    });
  }

  /* 3장 카드 선택 — 적·탄막이 0인 안전 구간에서만 호출 */
  showCards(pool, onPick) {
    const scene = this.scene;
    const ctrl = this.scene.controls;
    if (ctrl) ctrl.setVisible(false);
    const c = scene.add.container(0, 0).setScrollFactor(0).setDepth(2000);
    const dim = scene.add.rectangle(640, 360, 1280, 720, 0x03060c, 0.78);
    c.add(dim);
    c.add(scene.add.text(640, 106, '증강 카드', {
      fontFamily: CS.FONT, fontSize: '40px', color: '#eaf7ff', fontStyle: 'bold'
    }).setOrigin(0.5));
    c.add(scene.add.text(640, 156, '한 장을 골라 지금 바로 강해지세요', {
      fontFamily: CS.FONT, fontSize: '18px', color: '#8fc6e8'
    }).setOrigin(0.5));

    const picked = [];
    pool.forEach((card, i) => {
      const x = 320 + i * 320, y = 400;
      const box = scene.add.container(x, y);
      const g = scene.add.graphics();
      g.fillStyle(0x0e1b2b, 0.96); g.fillRoundedRect(-140, -150, 280, 300, 18);
      g.lineStyle(3, 0x74d7ff, 0.5); g.strokeRoundedRect(-140, -150, 280, 300, 18);
      g.fillStyle(0x74d7ff, 0.08); g.fillRoundedRect(-140, -150, 280, 96, 18);
      box.add(g);
      box.add(scene.add.text(0, -108, card.icon || '✦', { fontSize: '52px' }).setOrigin(0.5));
      box.add(scene.add.text(0, -34, card.name, {
        fontFamily: CS.FONT, fontSize: '23px', color: '#ffffff', fontStyle: 'bold',
        wordWrap: { width: 250 }, align: 'center'
      }).setOrigin(0.5));
      box.add(scene.add.text(0, 40, card.desc, {
        fontFamily: CS.FONT, fontSize: '16px', color: '#9fc3da',
        wordWrap: { width: 236 }, align: 'center', lineSpacing: 5
      }).setOrigin(0.5));
      box.add(scene.add.text(0, 122, '[' + (i + 1) + '] 선택', {
        fontFamily: CS.FONT, fontSize: '16px', color: '#7fd8ff'
      }).setOrigin(0.5));

      box.setSize(280, 300);
      box.setInteractive(new Phaser.Geom.Rectangle(0, 0, 280, 300), Phaser.Geom.Rectangle.Contains);
      box.on('pointerover', () => scene.tweens.add({ targets: box, scale: 1.04, duration: 100 }));
      box.on('pointerout', () => scene.tweens.add({ targets: box, scale: 1, duration: 100 }));
      box.on('pointerdown', () => pick(i));
      c.add(box);
      picked.push(box);
    });

    const pick = (i) => {
      if (!c.active || c.getData('done')) return;
      c.setData('done', true);
      this.pickFns = null;
      const card = pool[i];
      CS.Sfx.card();
      try { card.apply(this.player, this.player); } catch (e) { console.warn(e); }
      this.refreshHp();
      CS.Fx.flashWhite(scene, 180);
      this.scene.tweens.add({
        targets: c, alpha: 0, duration: 200,
        onComplete: () => { c.destroy(); if (ctrl) ctrl.setVisible(true); onPick && onPick(card); }
      });
    };

    this.pickFns = [() => pick(0), () => pick(1), () => pick(2)];

  }

  /* 실패 화면 — UI 씬에 그려야 HUD 위에 올라간다 */
  showGameOver(stats, onRetry, onSelect) {
    const scene = this.scene;
    this.hideBoss();
    this.setWave('');
    if (scene.controls) scene.controls.setVisible(false);
    const c = scene.add.container(0, 0).setDepth(2600);
    c.add(scene.add.rectangle(640, 360, 1280, 720, 0x05070d, 0.9));
    c.add(scene.add.text(640, 232, 'MISSION FAILED', {
      fontFamily: CS.FONT, fontSize: '62px', color: '#ff6b81', fontStyle: 'bold',
      stroke: '#2a0710', strokeThickness: 8
    }).setOrigin(0.5));
    c.add(scene.add.text(640, 300, '크레딧 ' + stats.credits + '  ·  조각 ' + stats.shards + '  ·  처치 ' + stats.kills, {
      fontFamily: CS.FONT, fontSize: '21px', color: '#b9d6e8'
    }).setOrigin(0.5));
    c.add(scene.add.text(640, 336, '강화 카드는 웨이브를 넘길 때마다 — 폭탄은 아껴서 보스전에', {
      fontFamily: CS.FONT, fontSize: '16px', color: '#6f93a8'
    }).setOrigin(0.5));
    this.panelBtn(c, 490, 470, '다시 도전', 0x2fd6a0, onRetry);
    this.panelBtn(c, 790, 470, '캐릭터 변경', 0x66d9ff, onSelect);
    return c;
  }

  panelBtn(parent, x, y, label, color, cb) {
    const scene = this.scene;
    const c = scene.add.container(x, y);
    const g = scene.add.graphics();
    g.fillStyle(color, 0.18); g.fillRoundedRect(-150, -38, 300, 76, 16);
    g.lineStyle(3, color, 0.9); g.strokeRoundedRect(-150, -38, 300, 76, 16);
    c.add(g);
    c.add(scene.add.text(0, 0, label, {
      fontFamily: CS.FONT, fontSize: '26px', color: '#f2fbff', fontStyle: 'bold'
    }).setOrigin(0.5));
    c.setSize(300, 76);
    c.setInteractive(new Phaser.Geom.Rectangle(0, 0, 300, 76), Phaser.Geom.Rectangle.Contains);
    c.on('pointerdown', () => { CS.Sfx.select(); cb(); });
    parent.add(c);
    return c;
  }

  /* 하단 초상화 대화 + SKIP */
  showDialogue(lines, onDone) {
    const scene = this.scene;
    const ctrl = this.scene.controls;
    if (ctrl) ctrl.setVisible(false);
    const c = scene.add.container(0, 0).setScrollFactor(0).setDepth(2100);
    const g = scene.add.graphics();
    g.fillStyle(0x04080f, 0.9); g.fillRoundedRect(70, 500, 1140, 190, 16);
    g.lineStyle(2, 0x74d7ff, 0.4); g.strokeRoundedRect(70, 500, 1140, 190, 16);
    c.add(g);
    const portrait = scene.add.image(160, 596, 'portrait_male').setDisplaySize(130, 130);
    c.add(portrait);
    const nameT = scene.add.text(248, 522, '', {
      fontFamily: CS.FONT, fontSize: '21px', color: '#7fd8ff', fontStyle: 'bold'
    });
    const bodyT = scene.add.text(248, 556, '', {
      fontFamily: CS.FONT, fontSize: '25px', color: '#f2f8ff',
      wordWrap: { width: 890 }, lineSpacing: 8
    });
    c.add(nameT); c.add(bodyT);
    const skip = scene.add.text(1180, 512, 'SKIP ▶', {
      fontFamily: CS.FONT, fontSize: '18px', color: '#b9d0e2'
    }).setOrigin(1, 0);
    const skipZone = scene.add.zone(1120, 528, 130, 56).setOrigin(0, 0).setInteractive({ useHandCursor: true });
    c.add(skip); c.add(skipZone);

    let idx = 0, done = false;
    const show = (i) => {
      const L = lines[i];
      nameT.setText(L.name);
      nameT.setColor(L.color || '#7fd8ff');
      bodyT.setText('');
      portrait.setTexture(L.portrait);
      // 타이핑 연출
      let n = 0;
      const full = L.text;
      scene.time.addEvent({
        delay: 18, repeat: full.length - 1,
        callback: () => { n++; bodyT.setText(full.slice(0, n)); }
      });
    };
    const next = (ptr) => {
      if (done) return;
      if (ptr && ptr.x > 1100 && ptr.y > 496 && ptr.y < 570) return;
      idx++;
      if (idx >= lines.length) finish();
      else { CS.Sfx.select(); show(idx); }
    };
    const finish = () => {
      if (done) return;
      done = true;
      scene.input.off('pointerdown', next);
      skipZone.off('pointerdown', finish);
      scene.tweens.add({ targets: c, alpha: 0, duration: 200, onComplete: () => { c.destroy(); if (ctrl) ctrl.setVisible(true); onDone && onDone(); } });
    };
    scene.input.on('pointerdown', next);
    skipZone.on('pointerdown', (p, lx, ly, ev) => { ev && ev.stopPropagation && ev.stopPropagation(); finish(); });
    show(0);
    return { finish };
  }
};


/* ---------------- UI 씬 (카메라가 스크롤되지 않아 터치가 정확) ---------------- */
CS.UIScene = class UIScene extends Phaser.Scene {
  constructor() { super({ key: 'ui' }); }

  create(data) {
    const stage = data.stage;
    this.stageScene = stage;
    this.player = stage.player;
    this.ctl = stage.ctl;

    this.hud = new CS.Hud(this, this.player);
    this.controls = new CS.Controls(this, this.ctl, this.player);
    this.hud.setCredit(stage.credits || 0);
    this.hud.setShard(stage.shards || 0);

    stage.hud = this.hud;
    stage.controls = this.controls;

    this.hud.banner('CH.1 · 서울 — 차원 균열', '#8fe6ff', 2400);
    this.hud.setWave('출격');

    const hint = this.add.text(640, 646, '왼쪽 스틱 이동 · 오른쪽 JUMP / BOMB · 사격은 자동', {
      fontFamily: CS.FONT, fontSize: '17px', color: '#cfe9ff', backgroundColor: '#040b12cc',
      padding: { x: 12, y: 6 }
    }).setOrigin(0.5).setDepth(1001);
    this.tweens.add({ targets: hint, alpha: 0, delay: 4600, duration: 700, onComplete: () => hint.destroy() });

    if (this.input.keyboard) {
      this.input.keyboard.on('keydown-ONE', () => this.pick(0));
      this.input.keyboard.on('keydown-TWO', () => this.pick(1));
      this.input.keyboard.on('keydown-THREE', () => this.pick(2));
    }
  }

  pick(i) {
    const f = this.hud && this.hud.pickFns && this.hud.pickFns[i];
    if (f) f();
  }

  update() {
    if (this.controls) this.controls.update();
  }
};
