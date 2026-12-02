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
      arcade: { gravity: { y: 2000 }, debug: false }
    },
    input: { activePointers: 4 },
    render: { antialias: true, pixelArt: false, roundPixels: false },
    scene: [CS.BootScene, CS.TitleScene, CS.SelectScene, CS.StageScene, CS.ResultScene]
  };

  CS.game = new Phaser.Game(cfg);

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
