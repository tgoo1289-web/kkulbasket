/* 크로노 슬러그 — balance.js
 * 기획서 v2 7장 수치표를 한 곳에 모은 파일.
 * 적 HP = D0(10) × 목표 타수. 조정은 여기 한 칸씩 10~20% 단위로만.
 */
window.CS = window.CS || {};

CS.BAL = {
  VIEW_W: 1280,
  VIEW_H: 720,
  WORLD_W: 6400,
  GROUND: 636,          // 발이 닿는 지면 y

  D0: 10,               // 기본 탄 1발 데미지
  INVULN: 1.35,         // 피격 무적(초)
  CARD_INVULN: 1.2,     // 카드 창 닫힌 뒤 무적
  MAX_FIELD: 7,

  HEROES: {
    minho: {
      id: 'minho', name: '강민호', role: '올라운더 · 폭탄',
      sprite: 'hero_male', walk: ['hero_male_walk1', 'hero_male_walk2'], portrait: 'portrait_male',
      hp: 5, speed: 180, fire: 0.155, dmg: 10, jumps: 1, jumpV: 700,
      scale: 0.26, hitW: 24, hitH: 46,
      bombR: 168, bombCD: 3.0, bombDmg: 70, bombs: 3,
      flavor: '연사 SMG · 폭탄 범위가 넓고 쿨이 짧다',
      quote: '"야근보다 이게 낫나...?"'
    },
    seoa: {
      id: 'seoa', name: '윤서아', role: '스피드 · 극딜',
      sprite: 'hero_female', walk: ['hero_female_walk1', 'hero_female_walk2'], portrait: 'portrait_female',
      hp: 3, speed: 224, fire: 0.097, dmg: 10, jumps: 2, jumpV: 690,
      scale: 0.26, hitW: 22, hitH: 46,
      crit: 0.26, critMul: 2.2,
      bombR: 156, bombCD: 3.0, bombDmg: 60, bombs: 3,
      flavor: '듀얼 피스톨 · 2단 점프 · 치명타',
      quote: '"피하면 그만이지!"'
    },
    mungchi: {
      id: 'mungchi', name: '뭉치', role: '생존 · 지원',
      sprite: 'hero_bichon', walk: ['hero_bichon_walk1', 'hero_bichon_walk2'], portrait: 'portrait_bichon',
      hp: 4, speed: 193, fire: 0.1755, dmg: 10, jumps: 1, jumpV: 700,
      scale: 0.28, hitW: 40, hitH: 34,
      homing: true, homingTurn: 1.9, homingRange: 460, bulletSpeed: 780,
      turret: true, turretCD: 0.55, turretDmg: 5, turretRange: 520,
      bombR: 156, bombCD: 3.0, bombDmg: 60, bombs: 3,
      flavor: '약한 유도탄 + 백팩 터렛 · 피격 판정 최소',
      quote: '"멍! (번역: 내가 앞에 있을게.)"'
    }
  },

  MOBS: {
    slime:   { hp: 20, score: 90,  credit: [8, 14],  shard: 0,    speed: 92,  w: 48, h: 44, scale: 0.44, contact: 1 },
    trooper: { hp: 40, score: 140, credit: [12, 20], shard: 0,    speed: 46,  w: 34, h: 62, scale: 0.40, contact: 1 },
    drone:   { hp: 30, score: 130, credit: [10, 18], shard: 0,    speed: 0,   w: 44, h: 40, scale: 0.40, contact: 1 },
    shield:  { hp: 80, score: 200, credit: [18, 30], shard: 0.15, speed: 40,  w: 54, h: 56, scale: 0.45, contact: 1 }
  },

  BOSS: {
    walker: { key: 'boss_walker', name: '중장갑 채굴 워커', hp: 1200, score: 2500, scale: 0.56, w: 220, h: 230 },
    iris:   { key: 'boss_iris',   name: '아이리스-01',      hp: 2200, score: 4000, scale: 0.72, w: 300, h: 210 }
  },

  /* 구간별 성장 배율 — 플레이어(카드)와 적 HP를 같은 폭으로 올려 '몇 발 컷' 유지 */
  SEG: [
    { atk: 1.00, hp: 1.00 },  // 웨이브 1
    { atk: 1.15, hp: 1.15 },  // 웨이브 2
    { atk: 1.32, hp: 1.30 },  // 중간보스
    { atk: 1.52, hp: 1.50 }   // 최종보스
  ]
};

/* 증강 카드 — 상한 캡 포함 */
CS.CARDS = [
  { id: 'atk',    icon: '⚡', name: '공격력 +18%', desc: '모든 탄의 피해가 늘어난다 (최대 ×3.0)',
    avail: p => p.atkMul < 2.99, apply: p => { p.atkMul = Math.min(3.0, p.atkMul * 1.18); } },
  { id: 'rate',   icon: '🔥', name: '연사 +12%', desc: '발사 간격이 짧아진다',
    avail: p => p.fireMul > 0.46, apply: p => { p.fireMul = Math.max(0.45, p.fireMul * 0.88); } },
  { id: 'pierce', icon: '🎯', name: '관통 +1', desc: '탄이 적을 1체 더 뚫고 지나간다 (최대 3)',
    avail: p => p.pierce < 3, apply: p => { p.pierce = Math.min(3, p.pierce + 1); } },
  { id: 'spread', icon: '🌟', name: '3방향 산탄', desc: '탄이 3갈래로 퍼져 나간다',
    avail: p => p.spread < 2, apply: p => { p.spread = Math.min(2, p.spread + 1); } },
  { id: 'bomb',   icon: '💣', name: '폭탄 +1', desc: 'BOMB 충전이 1개 늘어난다 (최대 5)',
    avail: p => p.bombs < 5, apply: p => { p.bombs = Math.min(5, p.bombs + 1); } },
  { id: 'maxhp',  icon: '❤️', name: '최대 체력 +1', desc: '최대 체력 1 증가 + 1 회복 (최대 9)',
    avail: p => p.maxHp < 9, apply: p => { p.maxHp = Math.min(9, p.maxHp + 1); p.hp = Math.min(p.maxHp, p.hp + 1); } },
  { id: 'heal',   icon: '🧰', name: '응급 키트', desc: '체력을 2 회복한다',
    avail: p => p.hp < p.maxHp, apply: p => { p.hp = Math.min(p.maxHp, p.hp + 2); } },
  { id: 'speed',  icon: '👟', name: '이동속도 +10%', desc: '더 빠르게 뛴다 (최대 +40%)',
    avail: p => p.speedMul < 1.39, apply: p => { p.speedMul = Math.min(1.4, p.speedMul * 1.10); } },
  { id: 'crit',   icon: '💥', name: '치명타 +10%', desc: '치명타 확률이 오른다 (피해 ×2.2)',
    avail: p => p.crit < 0.6, apply: p => { p.crit = Math.min(0.6, p.crit + 0.10); } },
  { id: 'turret', icon: '🐾', name: '지원 사격 강화', desc: '백팩 터렛 공격력 +60% (뭉치 전용)',
    avail: p => p.def.turret && p.turretMul < 3, apply: p => { p.turretMul = Math.min(3, p.turretMul * 1.6); } },
  { id: 'credit', icon: '🪙', name: '크레딧 +250', desc: '즉시 크레딧을 받는다',
    apply: p => { p.scene.addCredit(250, p.x, p.y - 90); } },
  { id: 'shard',  icon: '💠', name: '차원 조각 +1', desc: '빛나는 차원 조각을 1개 받는다',
    apply: p => { p.scene.addShard(1, p.x, p.y - 90); } }
];
