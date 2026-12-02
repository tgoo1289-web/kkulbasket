/* 크로노 슬러그 — fx.js : 타격감 연출 (파티클·폭발·숫자) */
window.CS = window.CS || {};

CS.Fx = {
  _budget: 0,

  can(n) {
    return Date.now() - this._budget > 8 ? (this._budget = Date.now(), true) : true;
  },

  burst(scene, x, y, color, count, speed, size) {
    count = count || 8;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (speed || 180) * (0.35 + Math.random() * 0.8);
      const s = (size || 6) * (0.6 + Math.random() * 0.9);
      const p = scene.add.image(x, y, 'dot').setTint(color).setDepth(60);
      p.setScale(s / 6).setBlendMode(Phaser.BlendModes.ADD);
      scene.tweens.add({
        targets: p,
        x: x + Math.cos(a) * sp * 0.45,
        y: y + Math.sin(a) * sp * 0.45,
        alpha: 0,
        scale: 0.1,
        duration: 260 + Math.random() * 280,
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy()
      });
    }
  },

  spark(scene, x, y, color) {
    for (let i = 0; i < 4; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const p = scene.add.image(x, y, 'dot').setTint(color).setDepth(61).setBlendMode(Phaser.BlendModes.ADD);
      p.setScale(0.7 + Math.random());
      scene.tweens.add({
        targets: p,
        x: x + Math.cos(a) * 26,
        y: y + Math.sin(a) * 26 - 6,
        alpha: 0, duration: 180, onComplete: () => p.destroy()
      });
    }
  },

  explode(scene, x, y, size, color) {
    size = size || 40;
    const core = scene.add.image(x, y, 'dot').setTint(color || 0xffd27a)
      .setBlendMode(Phaser.BlendModes.ADD).setDepth(62).setScale(size / 30);
    scene.tweens.add({ targets: core, scale: size / 9, alpha: 0, duration: 220, onComplete: () => core.destroy() });
    this.burst(scene, x, y, color || 0xffb84d, 10, size * 5, size * 0.22);
    this.burst(scene, x, y, 0xffffff, 5, size * 3.4, size * 0.12);
    scene.cameras.main.shake(90, 0.004 + Math.min(0.006, size / 6000));
  },

  ring(scene, x, y, radius, color, dur) {
    const g = scene.add.circle(x, y, radius, color, 0).setStrokeStyle(5, color, 0.95)
      .setDepth(70).setScrollFactor(1);
    g.setScale(0.05);
    scene.tweens.add({
      targets: g, scale: 1, alpha: 0, duration: dur || 320, ease: 'Cubic.easeOut',
      onComplete: () => g.destroy()
    });
    return g;
  },

  /* 재화 즉시 습득 연출 — 아이콘 + +숫자가 위로 떠오르며 사라짐 */
  pickup(scene, x, y, iconKey, amount, color) {
    const ico = scene.add.image(x, y, iconKey).setDepth(75).setScale(0.36);
    const txt = scene.add.text(x + 18, y - 2, '+' + amount, {
      fontFamily: 'system-ui, sans-serif', fontSize: '22px',
      color: color || '#ffe066', fontStyle: 'bold'
    }).setDepth(76).setShadow(0, 2, '#000', 3);
    scene.tweens.add({
      targets: [ico, txt], y: y - 58, alpha: 0, duration: 720, ease: 'Cubic.easeOut',
      onComplete: () => { ico.destroy(); txt.destroy(); }
    });
    scene.tweens.add({ targets: ico, scale: 0.5, duration: 120, yoyo: true });
  },

  hitText(scene, x, y, text, color) {
    const t = scene.add.text(x, y, text, {
      fontFamily: 'system-ui, sans-serif', fontSize: '20px', color: color || '#fff',
      fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(77).setShadow(0, 2, '#000', 3);
    scene.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 620, onComplete: () => t.destroy() });
  },

  flashWhite(scene, duration) {
    const r = scene.add.rectangle(640, 360, 1280, 720, 0xffffff, 0.75).setDepth(900).setScrollFactor(0);
    scene.tweens.add({ targets: r, alpha: 0, duration: duration || 220, onComplete: () => r.destroy() });
  }
};
