/* 크로노 슬러그 — audio.js
 * Web Audio API 로 만드는 효과음 (외부 사운드 파일 없음).
 * iOS 웹뷰 제약 때문에 첫 터치 이후에 AudioContext 를 만든다.
 */
window.CS = window.CS || {};

CS.Sfx = {
  ctx: null,
  master: null,
  muted: false,
  _lastShoot: 0,

  init() {
    if (this.ctx) { this.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.42;
      this.master.connect(this.ctx.destination);
      // 화이트노이즈 버퍼 (폭발·피격용)
      const len = this.ctx.sampleRate * 0.6;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    } catch (e) { this.ctx = null; }
  },

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.42;
  },

  tone(freq, dur, type, vol, slideTo, delay) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + (delay || 0);
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(this.master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  },

  noise(dur, vol, freq, delay) {
    if (!this.ctx || this.muted || !this.noiseBuf) return;
    const t0 = this.ctx.currentTime + (delay || 0);
    const s = this.ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(freq || 1200, t0);
    f.frequency.exponentialRampToValueAtTime(120, t0 + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t0); s.stop(t0 + dur);
  },

  shoot() {
    const now = performance.now();
    if (now - this._lastShoot < 45) return;
    this._lastShoot = now;
    this.tone(880, 0.06, 'square', 0.045, 420);
  },
  hit()      { this.noise(0.05, 0.08, 3000); },
  ping()     { this.tone(1500, 0.06, 'triangle', 0.06, 2400); },   // 방패 막힘
  jump()     { this.tone(320, 0.12, 'sine', 0.10, 620); },
  land()     { this.noise(0.05, 0.05, 700); },
  hurt()     { this.tone(180, 0.22, 'sawtooth', 0.16, 60); this.noise(0.15, 0.12, 900); },
  explode()  { this.noise(0.38, 0.28, 1400); this.tone(90, 0.32, 'triangle', 0.14, 40); },
  bomb()     { this.noise(0.7, 0.34, 2200); this.tone(140, 0.6, 'sawtooth', 0.18, 32); },
  card()     { this.tone(660, 0.10, 'triangle', 0.12); this.tone(990, 0.14, 'triangle', 0.12, null, 0.09); },
  select()   { this.tone(520, 0.07, 'square', 0.10, 780); },
  warn()     { this.tone(220, 0.18, 'square', 0.12); this.tone(220, 0.18, 'square', 0.12, null, 0.24); },
  charge()   { this.tone(140, 1.2, 'sawtooth', 0.07, 520); },
  laser()    { this.noise(0.6, 0.18, 5000); this.tone(1200, 0.5, 'sawtooth', 0.07, 300); },
  coin()     { this.tone(1180, 0.06, 'square', 0.05, 1600); },
  clear()    { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.12, null, i * 0.12)); },
  dead()     { [440, 350, 260, 160].forEach((f, i) => this.tone(f, 0.3, 'sawtooth', 0.14, null, i * 0.16)); }
};

/* 첫 터치에 오디오 잠금 해제 */
(function () {
  const unlock = () => { CS.Sfx.init(); CS.Sfx.resume(); };
  window.addEventListener('pointerdown', unlock, { once: true });
  window.addEventListener('touchstart', unlock, { once: true });
  window.addEventListener('keydown', unlock, { once: true });
})();
