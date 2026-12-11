// 上上籤 命理選號計算核心（與桌面版相同）
// =====================================================================
//  基礎資料
// =====================================================================
const GAN = '甲乙丙丁戊己庚辛壬癸';
const ZHI = '子丑寅卯辰巳午未申酉戌亥';
const SHENGXIAO = '鼠牛虎兔龍蛇馬羊猴雞狗豬';
const WX = ['木', '火', '土', '金', '水'];
const ZHI_WX = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
const ganWx = s => Math.floor(s / 2);
const mod = (a, n) => ((a % n) + n) % n;
const pad = n => String(n).padStart(2, '0');
// 號碼尾數五行（河圖）：1、6 水；2、7 火；3、8 木；4、9 金；5、0 土
const DIGIT_WX = { 0: 2, 1: 4, 2: 1, 3: 0, 4: 3, 5: 2, 6: 4, 7: 1, 8: 0, 9: 3 };
const numWx = n => DIGIT_WX[n % 10];

const HOURS = ['子(23-01)', '丑(01-03)', '寅(03-05)', '卯(05-07)', '辰(07-09)', '巳(09-11)',
               '午(11-13)', '未(13-15)', '申(15-17)', '酉(17-19)', '戌(19-21)', '亥(21-23)'];

const GAMES = {
  power: { name: '威力彩', max: 38, pick: 6, second: 8 },
  lotto: { name: '大樂透', max: 49, pick: 6 },
  d539:  { name: '今彩539', max: 39, pick: 5 },
};

// =====================================================================
//  農曆（1900–2049）
//  每年一個值：bit0-3 閏月月份；bit4-15 一到十二月大小月；bit16 閏月是否為大月
// =====================================================================
const LUNAR_INFO = [
  0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2,
  0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,
  0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,
  0x06566,0x0d4a0,0x0ea50,0x16a95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950,
  0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,
  0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x14573,0x052b0,0x0a9a8,0x0e950,0x06aa0,
  0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0,
  0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b6a0,0x195a6,
  0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570,
  0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x05ac0,0x0ab60,0x096d5,0x092e0,
  0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5,
  0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930,
  0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530,
  0x05aa0,0x076a3,0x096d0,0x04afb,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45,
  0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0,
];
const LUNAR_BASE = Date.UTC(1900, 0, 31);   // 農曆 1900 年正月初一
const DAY = 864e5;
const leapMonth = y => LUNAR_INFO[y - 1900] & 0xf;
const leapDays = y => leapMonth(y) ? ((LUNAR_INFO[y - 1900] & 0x10000) ? 30 : 29) : 0;
const monthDays = (y, m) => (LUNAR_INFO[y - 1900] & (0x10000 >> m)) ? 30 : 29;
function lunarYearDays(y) {
  let s = 348;
  for (let i = 0x8000; i > 0x8; i >>= 1) if (LUNAR_INFO[y - 1900] & i) s++;
  return s + leapDays(y);
}

function solarToLunar(y, m, d) {
  let off = Math.round((Date.UTC(y, m - 1, d) - LUNAR_BASE) / DAY), ly = 1900;
  while (ly < 2050 && off >= lunarYearDays(ly)) { off -= lunarYearDays(ly); ly++; }
  const lp = leapMonth(ly);
  let lm = 1, isLeap = false;
  for (;;) {
    const md = isLeap ? leapDays(ly) : monthDays(ly, lm);
    if (off < md) break;
    off -= md;
    if (lp === lm && !isLeap) isLeap = true; else { isLeap = false; lm++; }
  }
  return { y: ly, m: lm, d: off + 1, isLeap };
}

function lunarToSolar(y, m, d, isLeap) {
  let off = 0;
  for (let i = 1900; i < y; i++) off += lunarYearDays(i);
  const lp = leapMonth(y);
  for (let i = 1; i < m; i++) { off += monthDays(y, i); if (lp === i) off += leapDays(y); }
  if (isLeap) off += monthDays(y, m);
  off += d - 1;
  const dt = new Date(LUNAR_BASE + off * DAY);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
}

// =====================================================================
//  節氣（只需十二「節」，用來定年柱、月柱；誤差約 ±1 天）
// =====================================================================
const JIE_C20 = [6.11, 4.6295, 6.3826, 5.59, 6.318, 6.5, 7.928, 8.35, 8.44, 9.098, 8.218, 7.9];
const JIE_C21 = [5.4055, 3.87, 5.63, 4.81, 5.52, 5.678, 7.108, 7.5, 7.646, 8.318, 7.438, 7.18];
const JIE_NAME = ['小寒', '立春', '驚蟄', '清明', '立夏', '芒種', '小暑', '立秋', '白露', '寒露', '立冬', '大雪'];
function jieDay(year, month) {               // 該國曆月份「節」的日期
  const Y = year % 100, C = (year >= 2001 || year === 2000 ? JIE_C21 : JIE_C20)[month - 1];
  const L = month <= 2 ? Math.floor((Y - 1) / 4) : Math.floor(Y / 4);
  return Math.floor(Y * 0.2422 + C) - L;
}

// =====================================================================
//  八字
// =====================================================================
const GZ_REF = Date.UTC(1949, 9, 1);         // 1949-10-01 為甲子日
function baZi(y, m, d, hourB) {
  const beforeLichun = m < 2 || (m === 2 && d < jieDay(y, 2));
  const yy = beforeLichun ? y - 1 : y;
  const year = { s: mod(yy - 4, 10), b: mod(yy - 4, 12) };

  const monthB = d >= jieDay(y, m) ? m % 12 : (m - 1) % 12;
  const month = { b: monthB, s: mod((year.s % 5) * 2 + 2 + mod(monthB - 2, 12), 10) };

  const gzDay = mod(Math.round((Date.UTC(y, m - 1, d) - GZ_REF) / DAY), 60);
  const day = { s: gzDay % 10, b: gzDay % 12 };

  const hour = hourB >= 0 ? { b: hourB, s: mod((day.s % 5) * 2 + hourB, 10) } : null;
  const nearJie = Math.abs(d - jieDay(y, m)) <= 1;

  // 五行統計
  const counts = [0, 0, 0, 0, 0];
  [year, month, day, hour].filter(Boolean).forEach(p => { counts[ganWx(p.s)]++; counts[ZHI_WX[p.b]]++; });
  const me = ganWx(day.s);
  const total = counts.reduce((a, b) => a + b, 0);
  const support = counts[me] + counts[mod(me - 1, 5)];       // 比劫 + 印
  const strong = support * 2 >= total;
  // 簡化取用：身強取財為用、食傷為喜；身弱取印為用、比劫為喜
  const yong = strong ? mod(me + 2, 5) : mod(me - 1, 5);
  const xi = strong ? mod(me + 1, 5) : me;
  return { year, month, day, hour, counts, me, strong, yong, xi, nearJie };
}
const gzText = p => p ? GAN[p.s] + ZHI[p.b] : '—';

// =====================================================================
//  紫微斗數（命宮、五行局、十四主星）
// =====================================================================
const NAYIN = '金火木土金火水土金木水土火木水金火木土金火水土金木水土火木水';
const JU = { 4: ['水二局', 2], 0: ['木三局', 3], 3: ['金四局', 4], 2: ['土五局', 5], 1: ['火六局', 6] };
const STAR_WX = { 紫微: 2, 天機: 0, 太陽: 1, 武曲: 3, 天同: 4, 廉貞: 1, 天府: 2, 太陰: 4, 貪狼: 0, 巨門: 4, 天相: 4, 天梁: 2, 七殺: 3, 破軍: 4 };
const PALACES = ['命宮', '兄弟', '夫妻', '子女', '財帛', '疾厄', '遷移', '交友', '官祿', '田宅', '福德', '父母'];

function ziWei(lMonth, lDay, isLeap, hourB, yearStem) {
  let month = lMonth;
  if (isLeap && lDay > 15) month = lMonth % 12 + 1;          // 閏月後半月算下個月
  const ming = mod(2 + month - 1 - hourB, 12);
  const yinStem = mod((yearStem % 5) * 2 + 2, 10);
  const mingStem = mod(yinStem + mod(ming - 2, 12), 10);
  const gz = mod(6 * mingStem - 5 * ming, 60);
  const [juName, ju] = JU[WX.indexOf(NAYIN[Math.floor(gz / 2)])];

  let x = 0;
  while ((lDay + x) % ju) x++;
  const q = (lDay + x) / ju;
  const z = mod(2 + q - 1 + (x % 2 ? -x : x), 12);
  const f = mod(4 - z, 12);
  const pos = {
    紫微: z, 天機: z - 1, 太陽: z - 3, 武曲: z - 4, 天同: z - 5, 廉貞: z - 8,
    天府: f, 太陰: f + 1, 貪狼: f + 2, 巨門: f + 3, 天相: f + 4, 天梁: f + 5, 七殺: f + 6, 破軍: f + 10,
  };
  const starsAt = b => Object.keys(pos).filter(s => mod(pos[s], 12) === b);
  const palace = i => {
    const b = mod(ming - i, 12);
    let stars = starsAt(b), borrowed = false;
    if (!stars.length) { stars = starsAt(mod(b + 6, 12)); borrowed = true; }   // 空宮借對宮
    return { name: PALACES[i], b, stem: mod(yinStem + mod(b - 2, 12), 10), stars, borrowed };
  };
  return { juName, ming: palace(0), cai: palace(4), guan: palace(8) };
}

// =====================================================================
//  星座與星盤（太陽、月亮位置；簡化天文公式，誤差 < 1°）
// =====================================================================
const SIGNS = ['牡羊', '金牛', '雙子', '巨蟹', '獅子', '處女', '天秤', '天蠍', '射手', '摩羯', '水瓶', '雙魚'];
const SIGN_ELEM = ['火', '土', '風', '水'];
const RULERS = ['火星', '金星', '水星', '月亮', '太陽', '水星', '金星', '冥王星', '木星', '土星', '天王星', '海王星'];
const PLANET_NUM = { 太陽: 1, 月亮: 2, 木星: 3, 天王星: 4, 水星: 5, 金星: 6, 海王星: 7, 土星: 8, 火星: 9, 冥王星: 9 };

function astro(y, m, d, hourLocal) {
  const n = Date.UTC(y, m - 1, d) / DAY + 2440587.5 + (hourLocal - 8) / 24 - 2451545;
  const r = Math.PI / 180;
  const g = (357.529 + 0.98560028 * n) * r;
  const sun = mod(280.459 + 0.98564736 * n + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g), 360);
  const M = (134.963 + 13.064993 * n) * r, D = (297.850 + 12.190749 * n) * r, F = (93.272 + 13.229350 * n) * r;
  const moon = mod(218.316 + 13.176396 * n + 6.289 * Math.sin(M) - 1.274 * Math.sin(2 * D - M)
    + 0.658 * Math.sin(2 * D) + 0.214 * Math.sin(2 * M) - 0.186 * Math.sin(g) - 0.114 * Math.sin(2 * F), 360);
  const info = lon => { const i = Math.floor(lon / 30); return { i, name: SIGNS[i] + '座', elem: SIGN_ELEM[i % 4], ruler: RULERS[i], deg: lon % 30 }; };
  return { sun: info(sun), moon: info(moon), cusp: Math.min(sun % 30, 30 - sun % 30) < 1 };
}

// =====================================================================
//  梅花易數（以今日時間起卦，加入客人生日數）
// =====================================================================
const TRIGRAMS = ['乾', '兌', '離', '震', '巽', '坎', '艮', '坤'];      // 先天數 1~8
const TRIGRAM_WX = [3, 3, 1, 0, 0, 4, 2, 2];
function hexName(u, l) {
  const NAMES = [
    ['乾為天','天澤履','天火同人','天雷无妄','天風姤','天水訟','天山遯','天地否'],
    ['澤天夬','兌為澤','澤火革','澤雷隨','澤風大過','澤水困','澤山咸','澤地萃'],
    ['火天大有','火澤睽','離為火','火雷噬嗑','火風鼎','火水未濟','火山旅','火地晉'],
    ['雷天大壯','雷澤歸妹','雷火豐','震為雷','雷風恆','雷水解','雷山小過','雷地豫'],
    ['風天小畜','風澤中孚','風火家人','風雷益','巽為風','風水渙','風山漸','風地觀'],
    ['水天需','水澤節','水火既濟','水雷屯','水風井','坎為水','水山蹇','水地比'],
    ['山天大畜','山澤損','山火賁','山雷頤','山風蠱','山水蒙','艮為山','山地剝'],
    ['地天泰','地澤臨','地火明夷','地雷復','地風升','地水師','地山謙','坤為地'],
  ];
  return NAMES[u][l];
}
function meiHua(birth, now) {
  const nl = solarToLunar(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const yb = mod(nl.y - 4, 12) + 1;                          // 年支數：子 1 … 亥 12
  const hb = Math.floor(((now.getHours() + 1) % 24) / 2) + 1;
  const base = yb + nl.m + nl.d + birth.ld;
  const u = mod(base - 1, 8), l = mod(base + hb + birth.lm - 1, 8);
  const yao = mod(base + hb + birth.lm - 1, 6) + 1;
  return { u, l, yao, name: hexName(u, l), lunarToday: nl };
}

// =====================================================================
//  選號
// =====================================================================
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) {                         // mulberry32
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function lifeNumber(y, m, d) {
  let s = String(y) + pad(m) + pad(d);
  while (s.length > 1) s = String([...s].reduce((a, c) => a + +c, 0));
  return +s;
}

// 依命盤為每個號碼打分數，並記錄理由
function scoreNumbers(max, P) {
  const list = [];
  for (let n = 1; n <= max; n++) {
    let score = 0;
    const why = [];
    const add = (pts, text) => { score += pts; why.push([pts, text]); };
    const w = numWx(n);

    if (w === P.bz.yong) add(3, `八字用神「${WX[w]}」`);
    else if (w === P.bz.xi) add(2, `八字喜神「${WX[w]}」`);
    if (n === P.bz.day.s + 1) add(1,`日主${GAN[P.bz.day.s]}`);

    if (P.zw) {
      const mb = P.zw.ming.b + 1, cb = P.zw.cai.b + 1;
      if (mod(n, 12) === mod(mb, 12)) add(2, `紫微命宮在${ZHI[P.zw.ming.b]}`);
      if (mod(n, 12) === mod(cb, 12)) add(2.5, `紫微財帛宮在${ZHI[P.zw.cai.b]}`);
      P.zw.cai.stars.forEach(s => { if (STAR_WX[s] === w) add(1.5, `財帛宮${s}屬${WX[w]}`); });
      P.zw.ming.stars.forEach(s => { if (STAR_WX[s] === w) add(1, `命宮${s}屬${WX[w]}`); });
    }

    const sunP = PLANET_NUM[P.astro.sun.ruler], moonP = PLANET_NUM[P.astro.moon.ruler];
    if (mod(n, 12) === mod(P.astro.sun.i + 1, 12)) add(1.5, `太陽${P.astro.sun.name}`);
    if (mod(n, 9) === mod(sunP, 9)) add(1.5, `守護星${P.astro.sun.ruler}數 ${sunP}`);
    if (mod(n, 9) === mod(moonP, 9)) add(1, `月亮${P.astro.moon.name}・${P.astro.moon.ruler}`);

    if (mod(n, 8) === mod(P.mh.u + 1, 8)) add(1.5, `今日上卦${TRIGRAMS[P.mh.u]}`);
    if (mod(n, 8) === mod(P.mh.l + 1, 8)) add(1.5, `今日下卦${TRIGRAMS[P.mh.l]}`);
    if (TRIGRAM_WX[P.mh.u] === w && TRIGRAM_WX[P.mh.u] === P.bz.yong) add(1, '卦氣合用神');
    if (n % 6 === P.mh.yao % 6) add(0.5, `動爻第${P.mh.yao}爻`);

    const b = P.birth;
    if (n === b.sd) add(2, '國曆生日');
    if (n === b.ld) add(2, '農曆生日');
    if (n === b.sm || n === b.lm) add(1, '出生月份');
    if (n === b.life || n === b.life * 11 || n === b.life + 9 * 2) add(1.5, `生命靈數 ${b.life}`);
    if (n === b.y % 100) add(1, '出生年尾數');

    list.push({ n, score, why: why.sort((a, c) => c[0] - a[0]).map(x => x[1]) });
  }
  return list;
}

function pickWeighted(items, k, rand) {
  const pool = items.slice(), out = [];
  while (out.length < k && pool.length) {
    const total = pool.reduce((s, it) => s + it.w, 0);
    let r = rand() * total, i = 0;
    for (; i < pool.length - 1; i++) { r -= pool[i].w; if (r <= 0) break; }
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}

// pickOverride：自訂每組號碼數（例如今彩539 的 6～10 連碰）
function suggest(gameKey, P, groups, seedBase, pickOverride) {
  const g = GAMES[gameKey];
  const scored = scoreNumbers(g.max, P).map(x => ({ ...x, w: 1 + Math.pow(x.score, 1.4) }));
  const res = [];
  const used = new Set();
  for (let i = 0; i < groups; i++) {
    const rand = rng(hashStr(seedBase + '|' + gameKey + (pickOverride ? '|碰' + pickOverride : '') + '|' + i));
    let picks;
    for (let tries = 0; tries < 20; tries++) {               // 避免同一批出現完全相同的組合
      picks = pickWeighted(scored, pickOverride || g.pick, rand).sort((a, b) => a.n - b.n);
      if (!used.has(picks.map(p => p.n).join(','))) break;
    }
    used.add(picks.map(p => p.n).join(','));
    let second = null;
    if (g.second) {
      const cands = [];
      for (let n = 1; n <= g.second; n++) {
        let s = 0, why = [];
        if (n === P.mh.u + 1) { s += 3; why.push(`上卦${TRIGRAMS[P.mh.u]}先天數`); }
        if (n === P.mh.l + 1) { s += 2; why.push(`下卦${TRIGRAMS[P.mh.l]}先天數`); }
        if (numWx(n) === P.bz.yong) { s += 1.5; why.push(`八字用神「${WX[P.bz.yong]}」`); }
        cands.push({ n, w: 1 + s * 1.5, why });
      }
      second = pickWeighted(cands, 1, rand)[0];
    }
    res.push({ picks, second });
  }
  return res;
}

// ---------- 連碰 ----------
// 各彩券可選的連碰數；full = 該彩券一注要幾個號碼（用來算全包注數）
const LIANPENG = {
  d539:  { options: [6, 7, 8, 9, 10] },
  lotto: { options: [7, 8, 9, 10, 11], full: 6 },
};
function nCr(n, k) {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = r * (n - k + i) / i;
  return Math.round(r);
}
function pairsOf(nums) {                     // 二星全部組合
  const out = [];
  for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) out.push([nums[i], nums[j]]);
  return out;
}
// 回傳「二星 15 組・三星 20 組・四星 15 組」這類說明；大樂透另加全包注數
function lianpengSummary(n, gameKey) {
  const parts = [2, 3, 4].map(k => `${["", "", "二", "三", "四"][k]}星 ${nCr(n, k)} 組`);
  const full = (LIANPENG[gameKey] || {}).full;
  if (full) parts.push(`全包 ${nCr(n, full)} 注`);
  return parts.join("・");
}

// ---------- 金額 ----------
const DEFAULT_UNIT_PRICE = { power: 100, lotto: 50, d539: 50 };   // 官方每注售價
const STAR_NAME = { 2: '二星', 3: '三星', 4: '四星', full: '全包' };
function starOptions(key) { return [2, 3, 4].concat((LIANPENG[key] || {}).full ? ['full'] : []); }
// lp：連碰數（0 = 一般玩法）；star：2/3/4/'full'
function costLine(key, groups, lp, star, unit) {
  const name = GAMES[key].name;
  if (!lp) return { label: name, detail: `${groups} 組 × ${unit} 元`, total: groups * unit };
  const per = star === 'full' ? nCr(lp, LIANPENG[key].full) : nCr(lp, star);
  return {
    label: `${name} ${lp}連碰（${STAR_NAME[star]}）`,
    detail: `${groups} 組 × ${per} ${star === 'full' ? '注' : '組'} × ${unit} 元`,
    total: groups * per * unit,
  };
}
const money = n => n.toLocaleString('zh-TW') + ' 元';
