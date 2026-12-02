/* 크로노 슬러그 — main.js */
window.addEventListener('load', function () {
  const cfg = {
    type: Phaser.AUTO,
    parent: 'game',
    width: 1280,
    height: 720,
    backgroundColor: '#05070d',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
      default: 'arcade',
      arcade: { gravity: { y: 2000 }, fixedStep: true, fps: 60, debug: false }
    },
    input: { activePointers: 4 },
    render: { antialias: true, pixelArt: false, roundPixels: false },
    scene: [CS.BootScene, CS.TitleScene, CS.SelectScene, CS.StageScene, CS.UIScene, CS.ResultScene]
  };

  CS.game = new Phaser.Game(cfg);

  // ---- 테스트용 디버그 (주소에 ?dev=1 붙일 때만) ----
  if (new URLSearchParams(location.search).has('dev')) {
    const S = () => CS.game.scene.getScene('stage');
    window.CS.dev = {
      info: () => { const s = S(); return s && s.player ? { phase: s.phase, seg: s.segIndex, x: Math.round(s.player.x), hp: s.player.hp, credits: s.credits, enemies: s.enemies.countActive(true) } : 'no stage'; },
      warp: (x) => { const s = S(); if (!s || !s.player) return 'no stage'; s.player.setPosition(x, 480); s.cameras.main.scrollX = Math.min(Math.max(0, x - 560), CS.BAL.WORLD_W - 1280); return x; },
      killAll: () => { const s = S(); s.enemies.getChildren().forEach((e) => { if (e.active) e.hit(99999, { hx: e.x, hy: e.y }); }); if (s.minions) s.minions.getChildren().forEach((m) => m.destroy()); return 'ok'; },
      clearBullets: () => { const s = S(); s.clearEnemyBullets(); return 'ok'; },
      hp: (n) => { const s = S(); s.player.hp = n; s.hud.refreshHp(); return n; },
      god: (on) => { const s = S(); if (!s._origHurt) s._origHurt = s.player.hurt.bind(s.player); s.player.hurt = on ? () => {} : s._origHurt; return !!on; },
      boss: (kind) => { const s = S(); const i = kind === 'iris' ? 3 : 2; s.segIndex = i; s.phase = 'run'; s.camLock = false; s.playerClamp = null; s.player.setPosition(s.segments[i].at + 20, 480); return i; },
      win: () => { const s = S(); if (s.boss && s.boss.active) s.boss.hit(999999, { hx: s.boss.x, hy: s.boss.y }); return 'ok'; },
      card: () => { const s = S(); s.pickCards(3).forEach((c) => console.log(c.id)); return 'ok'; }
    };
  }

  // 우클릭 메뉴·드래그 선택 방지
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---- 세로로 열렸을 때: "화면을 가로로 돌려주세요" + 자동 가로 회전 ----
  const rot = document.getElementById('rotate');
  const tryLandscape = () => {
    const el = document.documentElement;
    try {
      if (el.requestFullscreen) {
        el.requestFullscreen({ navigationUI: 'hide' }).then(() => {
          if (screen.orientation && screen.orientation.lock) {
            screen.orientation.lock('landscape').catch(() => {});
          }
        }).catch(() => {});
      }
      if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
    } catch (e) {}
    notify();
  };
  const notify = () => {
    const hint = document.getElementById('rotHint');
    if (hint) hint.textContent = '화면이 그대로면 폰을 직접 가로로 돌려주세요.';
  };
  const checkOrient = () => {
    if (!rot) return;
    const portrait = window.innerHeight > window.innerWidth * 1.02;
    rot.style.display = portrait ? 'flex' : 'none';
    if (CS.game && CS.game.scale) {
      setTimeout(() => CS.game.scale.refresh(), 60);
    }
  };
  window.addEventListener('resize', checkOrient);
  window.addEventListener('orientationchange', () => setTimeout(checkOrient, 300));
  const btn = document.getElementById('rotBtn');
  if (btn) btn.addEventListener('click', tryLandscape);
  checkOrient();
});
