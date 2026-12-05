(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   *  基础数据
   * ------------------------------------------------------------------ */

  var GAN_WX = { 甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土', 己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水' };
  var ZHI_WX = { 子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火', 午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水' };

  var WX_ORDER = ['木', '火', '土', '金', '水'];
  var WX_COLOR = { 木: '#2f7d4f', 火: '#b83a24', 土: '#96682c', 金: '#7d828c', 水: '#2b5a8e' };

  var SHENG_ME = { 木: '水', 火: '木', 土: '火', 金: '土', 水: '金' }; // 生我
  var KE_ME    = { 木: '金', 火: '水', 土: '木', 金: '火', 水: '土' }; // 克我
  var I_SHENG   = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' }; // 我生
  var I_KE      = { 木: '土', 火: '金', 土: '水', 金: '木', 水: '火' }; // 我克

  var GAN_TEXT = {
    甲: '参天之木。正直上进、有担当，做事讲原则，喜欢当出头的那个人；缺点是偏固执，不太肯转弯。',
    乙: '藤萝之木。柔韧灵活、善于借力，人缘通常不错；缺点是容易依赖环境，心里戏多、想得细。',
    丙: '太阳之火。热情外放、光明磊落，行动力强、藏不住事；缺点是性子急，比较在意面子。',
    丁: '灯烛之火。细腻温暖、洞察力强，外静内热、专注度高；缺点是敏感多疑，心事记很久。',
    戊: '城墙之土。厚重稳健、守信讲原则，能扛事、包容力强；缺点是节奏偏慢，认准的事九头牛拉不回。',
    己: '田园之土。温和务实、善于协调，心思细密、能屈能伸；缺点是想得多、容易内耗，界线感偏弱。',
    庚: '刀剑之金。果断刚毅、讲义气，执行力强、说干就干；缺点是锋芒外露，容易在人际上起硬碰硬。',
    辛: '珠玉之金。精致敏锐、重体面与品味，审美在线、标准高；缺点是挑剔，容易钻牛角尖。',
    壬: '江河之水。胸怀开阔、聪明变通，视野大、社交面广；缺点是心思容易飘，定下来需要点外力。',
    癸: '雨露之水。柔和细腻、直觉准，善于体察人心、适应力强；缺点是情绪内敛，容易自己消化压力。'
  };

  var WX_TEXT = {
    木: '主仁，关乎成长、学习与规划',
    火: '主礼，关乎热情、表达与行动',
    土: '主信，关乎稳定、承载与信誉',
    金: '主义，关乎决断、规则与执行',
    水: '主智，关乎流动、智慧与应变'
  };

  var SHISHEN_TIP = {
    比劫: '人际与合作往来增多，机会常从同辈圈子里来，注意分清合作与竞争。',
    印:   '利于学习、进修与获得支持，适合沉下心积累资质和作品。',
    食伤: '表达与创造力活跃，适合输出、尝试新方向，注意话别说太满。',
    财:   '务实事务与财务往来变多，机会偏实际，宜稳扎稳打。',
    官杀: '责任与压力上升，规矩和边界要守好，注意作息与身体信号。'
  };

  /* ------------------------------------------------------------------ *
   *  工具函数
   * ------------------------------------------------------------------ */

  function $(sel, root) { return (root || document).querySelector(sel); }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function relationOf(dayWx, wx) {
    if (wx === dayWx) return '比劫';
    if (wx === SHENG_ME[dayWx]) return '印';
    if (wx === KE_ME[dayWx]) return '官杀';
    if (wx === I_SHENG[dayWx]) return '食伤';
    if (wx === I_KE[dayWx]) return '财';
    return '—';
  }

  function ganzhiOf(ec) {
    return [ec.getYear(), ec.getMonth(), ec.getDay(), ec.getTime()];
  }

  /* ------------------------------------------------------------------ *
   *  五行统计与旺衰（简明规则，仅供娱乐参考）
   * ------------------------------------------------------------------ */

  function countWuXing(ec) {
    var chars = [ec.getYearGan(), ec.getYearZhi(), ec.getMonthGan(), ec.getMonthZhi(),
                 ec.getDayGan(), ec.getDayZhi(), ec.getTimeGan(), ec.getTimeZhi()];
    var count = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
    chars.forEach(function (c) { count[GAN_WX[c] || ZHI_WX[c]]++; });
    return count;
  }

  function evaluateStrength(ec) {
    var dayGan = ec.getDayGan();
    var dayWx = GAN_WX[dayGan];
    var weights = [1, 1, 2, 1]; // 年 月 日 时（月令加权）
    var pillars = [
      [ec.getYearGan(), ec.getYearZhi()],
      [ec.getMonthGan(), ec.getMonthZhi()],
      [ec.getDayGan(), ec.getDayZhi()],
      [ec.getTimeGan(), ec.getTimeZhi()]
    ];

    var score = 0;
    pillars.forEach(function (p, i) {
      var w = weights[i];
      p.forEach(function (c, j) {
        if (i === 2 && j === 0) return; // 跳过日主本身
        var wx = j === 0 ? GAN_WX[c] : ZHI_WX[c];
        var rel = relationOf(dayWx, wx);
        score += (rel === '比劫' || rel === '印') ? w : -w;
      });
    });

    var label, short;
    if (score >= 2.5) { label = '偏强'; short = '身强'; }
    else if (score <= -2.5) { label = '偏弱'; short = '身弱'; }
    else { label = '中和'; short = '中和'; }

    var xiyong;
    if (short === '身强') xiyong = [I_SHENG[dayWx], I_KE[dayWx]];
    else if (short === '身弱') xiyong = [SHENG_ME[dayWx], dayWx];
    else xiyong = [I_SHENG[dayWx], I_KE[dayWx]];

    return { score: score, label: label, short: short, dayWx: dayWx, xiyong: xiyong };
  }

  /* ------------------------------------------------------------------ *
   *  渲染
   * ------------------------------------------------------------------ */

  function pillarHtml(label, gan, zhi, shiShenGan, hideGanList, shiShenZhi, naYin, diShi, xunKong, isDay) {
    var hideLines = hideGanList.map(function (g, i) {
      return '<span class="hide-line"><span style="color:' + WX_COLOR[GAN_WX[g]] + '">' + g + '</span><em>' + esc(shiShenZhi[i]) + '</em></span>';
    }).join('');

    return '' +
      '<div class="pillar' + (isDay ? ' is-day' : '') + '">' +
        '<div class="pillar-label">' + label + '</div>' +
        '<div class="pillar-shen">' + esc(shiShenGan) + '</div>' +
        '<div class="pillar-gan" style="color:' + WX_COLOR[GAN_WX[gan]] + '">' + gan + '</div>' +
        '<div class="pillar-zhi" style="color:' + WX_COLOR[ZHI_WX[zhi]] + '">' + zhi + '</div>' +
        '<div class="hide-block">' + hideLines + '</div>' +
        '<div class="pillar-foot">' +
          '<span>' + esc(naYin) + '</span>' +
          '<span>' + esc(diShi) + '</span>' +
          '<span>空亡 ' + esc(xunKong) + '</span>' +
        '</div>' +
      '</div>';
  }

  function render(payload) {
    var ec = payload.ec, solar = payload.solar, lunar = payload.lunar, yun = payload.yun;
    var gender = payload.gender;
    var dayGan = ec.getDayGan();
    var dayWx = GAN_WX[dayGan];
    var count = countWuXing(ec);
    var strength = evaluateStrength(ec);

    /* ---- 基本信息 ---- */
    var overview =
      '<section class="card">' +
        '<div class="overview-top">' +
          '<span class="tag">' + (gender === 'male' ? '乾造 · 男' : '坤造 · 女') + '</span>' +
          '<span class="tag plain">生肖 · ' + lunar.getYearShengXiaoByLiChun() + '</span>' +
          '<span class="tag plain">' + solar.getXingZuo() + '座</span>' +
          '<span class="tag plain">日主 ' + dayGan + ' · ' + dayWx + '</span>' +
        '</div>' +
        '<dl class="meta-grid">' +
          meta('公历', solar.toYmd() + ' ' + pad(solar.getHour()) + ':' + pad(solar.getMinute())) +
          meta('农历', lunar.toString()) +
          meta('四柱', ganzhiOf(ec).join(' ')) +
          meta('胎元 / 命宫 / 身宫', ec.getTaiYuan() + ' / ' + ec.getMingGong() + ' / ' + ec.getShenGong()) +
        '</dl>' +
      '</section>';

    /* ---- 四柱 ---- */
    var pillars =
      '<section class="card">' +
        '<h2>四柱排盘</h2>' +
        '<div class="pillars">' +
          pillarHtml('年柱', ec.getYearGan(), ec.getYearZhi(), ec.getYearShiShenGan(), ec.getYearHideGan(), ec.getYearShiShenZhi(), ec.getYearNaYin(), ec.getYearDiShi(), ec.getYearXunKong(), false) +
          pillarHtml('月柱', ec.getMonthGan(), ec.getMonthZhi(), ec.getMonthShiShenGan(), ec.getMonthHideGan(), ec.getMonthShiShenZhi(), ec.getMonthNaYin(), ec.getMonthDiShi(), ec.getMonthXunKong(), false) +
          pillarHtml('日柱', ec.getDayGan(), ec.getDayZhi(), '日主', ec.getDayHideGan(), ec.getDayShiShenZhi(), ec.getDayNaYin(), ec.getDayDiShi(), ec.getDayXunKong(), true) +
          pillarHtml('时柱', ec.getTimeGan(), ec.getTimeZhi(), ec.getTimeShiShenGan(), ec.getTimeHideGan(), ec.getTimeShiShenZhi(), ec.getTimeNaYin(), ec.getTimeDiShi(), ec.getTimeXunKong(), false) +
        '</div>' +
      '</section>';

    /* ---- 五行 ---- */
    var max = Math.max.apply(null, WX_ORDER.map(function (w) { return count[w]; })) || 1;
    var bars = WX_ORDER.map(function (w) {
      var n = count[w];
      return '<div class="wx-row">' +
        '<span class="wx-name" style="color:' + WX_COLOR[w] + '">' + w + '</span>' +
        '<span class="wx-bar"><i style="width:' + (n / max * 100) + '%;background:' + WX_COLOR[w] + '"></i></span>' +
        '<span class="wx-count">' + n + '</span>' +
      '</div>';
    }).join('');

    var missing = WX_ORDER.filter(function (w) { return count[w] === 0; });
    var strongest = WX_ORDER.slice().sort(function (a, b) { return count[b] - count[a]; })[0];

    var wxCard =
      '<section class="card">' +
        '<h2>五行分布 <span class="muted">（未计藏干）</span></h2>' +
        bars +
        '<div class="wx-summary">' +
          (missing.length
            ? '命局不见 <span class="hl">' + missing.join('、') + '</span>。'
            : '五行俱全。') +
          ' 其中 <b>' + strongest + '</b> 气最旺（' + count[strongest] + '）；' +
          '日主 <b>' + dayGan + '</b>（' + dayWx + '）' + WX_TEXT[dayWx] + '，整体偏 <span class="hl">' + strength.label + '</span>；' +
          '喜用神参考取 <span class="hl">' + strength.xiyong.join('、') + '</span>。' +
        '</div>' +
      '</section>';

    /* ---- 大运 ---- */
    var nowYear = new Date().getFullYear();
    var daYunList = yun.getDaYun().filter(function (d) { return d.getGanZhi(); });
    var currentDy = null;

    var dyHtml = daYunList.map(function (d) {
      var isCur = nowYear >= d.getStartYear() && nowYear <= d.getEndYear();
      if (isCur) currentDy = d;
      return '<div class="dayun-item' + (isCur ? ' is-current' : '') + '">' +
        '<div class="dayun-gz">' + d.getGanZhi() + '</div>' +
        '<div class="dayun-age">' + d.getStartAge() + '–' + d.getEndAge() + '岁</div>' +
        '<div class="dayun-year">' + d.getStartYear() + '–' + d.getEndYear() + '</div>' +
      '</div>';
    }).join('');

    var nowLunar = Lunar.fromDate(new Date());
    var lnGZ = nowLunar.getYearInGanZhiExact();
    var lnShiShen = LunarUtil.SHI_SHEN[dayGan + lnGZ.charAt(0)] || '';

    var dyCard =
      '<section class="card">' +
        '<h2>大运</h2>' +
        '<p class="dayun-note">起运：出生后 ' + yun.getStartYear() + ' 年 ' + yun.getStartMonth() + ' 个月 ' + yun.getStartDay() + ' 天，约 ' + yun.getStartSolar().toYmd() + ' 交运 · 年龄按虚岁</p>' +
        '<div class="dayun-strip">' + dyHtml + '</div>' +
        '<div class="liunian">当前 ' + nowYear + ' 年 · 流年 <b>' + lnGZ + '</b> · 十神 <b>' + lnShiShen + '</b>' +
          (currentDy ? '，正行 <b>' + currentDy.getGanZhi() + '</b> 大运（' + currentDy.getStartYear() + '–' + currentDy.getEndYear() + '）' : '') +
        '</div>' +
      '</section>';

    /* ---- 简批 ---- */
    var missingText = missing.length ? '命局不见' + missing.join('、') + '，相关面向（' + missing.map(function (w) { return WX_TEXT[w].split('，')[0]; }).join('、') + '）需要后天有意识地补。' : '五行俱全，结构相对完整。';

    var comment =
      '<section class="card comment">' +
        '<h2>简批 <span class="muted">· 规则生成</span></h2>' +
        '<p><b>日主 ' + dayGan + '（' + dayWx + '）</b>：' + GAN_TEXT[dayGan] + '</p>' +
        '<p><b>五行格局</b>：' + WX_ORDER.map(function (w) { return w + count[w]; }).join('，') + '。' + missingText +
          '最旺的是' + strongest + '，' + WX_TEXT[strongest] + '，这一块的能量用得对是长处，用过头就是惯性。</p>' +
        '<p><b>日主强弱</b>：综合月令与全局生克，日主' + strength.label + '，喜用参考取 <b>' + strength.xiyong.join('、') + '</b>。' +
          (strength.short === '身强'
            ? '身强者宜泄宜克，把力气用在做事和输出上，比闷着更顺。'
            : strength.short === '身弱'
              ? '身弱者宜扶宜助，多借环境、贵人和团队的力，别硬扛。'
              : '中和之局，行运影响相对温和，顺势而为即可。') + '</p>' +
        (currentDy
          ? '<p><b>当下运势</b>：' + currentDy.getStartYear() + '–' + currentDy.getEndYear() + ' 年行 <b>' + currentDy.getGanZhi() + '</b> 大运；' +
            nowYear + ' 流年 <b>' + lnGZ + '</b>，流年十神为 <b>' + lnShiShen + '</b>——' + (SHISHEN_TIP[lnShiShen] || '宜观察，不宜冒进。') + '</p>'
          : '') +
        '<p class="fine">以上内容由传统命理规则自动生成，仅供娱乐与文化参考，不构成任何医疗、法律、投资或人生建议。命由己造，事在人为。</p>' +
      '</section>';

    return overview + pillars + wxCard + dyCard + comment;
  }

  function meta(k, v) {
    return '<div class="meta-item"><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>';
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ------------------------------------------------------------------ *
   *  表单与排盘
   * ------------------------------------------------------------------ */

  var form = $('#bazi-form');
  var solarField = $('#solar-date-field');
  var lunarField = $('#lunar-date-field');
  var dateInput = $('#birth-date');
  var lunarYear = $('#lunar-year');
  var lunarMonth = $('#lunar-month');
  var lunarDay = $('#lunar-day');
  var timeInput = $('#birth-time');
  var sectSelect = $('#sect');
  var leapField = $('#leap-field');
  var leapInput = $('#leap');
  var resultEl = $('#result');
  var errorEl = $('#error');

  var CN_MONTH = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
  var CN_DIGIT = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

  function cnDay(n) {
    if (n <= 10) return '初' + CN_DIGIT[n];
    if (n < 20) return '十' + CN_DIGIT[n - 10];
    if (n === 20) return '二十';
    if (n < 30) return '廿' + CN_DIGIT[n - 20];
    return '三十';
  }

  CN_MONTH.forEach(function (name, i) {
    var opt = document.createElement('option');
    opt.value = i + 1;
    opt.textContent = name;
    lunarMonth.appendChild(opt);
  });

  for (var dd = 1; dd <= 30; dd++) {
    var optD = document.createElement('option');
    optD.value = dd;
    optD.textContent = cnDay(dd);
    lunarDay.appendChild(optD);
  }

  function selected(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : null;
  }

  function applyCalendar(value) {
    var isLunar = value === 'lunar';
    solarField.hidden = isLunar;
    lunarField.hidden = !isLunar;
    leapField.hidden = !isLunar;
    if (!isLunar) leapInput.checked = false;
  }

  form.addEventListener('change', function (e) {
    if (e.target.name === 'calendar') applyCalendar(e.target.value);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorEl.hidden = true;

    var calendar = selected('calendar');
    var gender = selected('gender') || 'male';
    var sect = +sectSelect.value || 2;
    var tm = /^(\d{2}):(\d{2})$/.exec(timeInput.value || '');
    var h = tm ? +tm[1] : 12;
    var mi = tm ? +tm[2] : 0;
    var solar;

    if (calendar === 'lunar') {
      var ly = parseInt(lunarYear.value, 10);
      var lm = parseInt(lunarMonth.value, 10);
      var ld = parseInt(lunarDay.value, 10);

      if (!(ly >= 1900 && ly <= 2100)) return fail('农历年份需在 1900–2100 之间。');
      if (!lm || !ld) return fail('请完整选择农历月、日。');

      var signed = leapInput.checked ? -lm : lm;
      var label = '农历 ' + ly + ' 年' + (leapInput.checked ? '闰' : '') + CN_MONTH[lm - 1] + cnDay(ld);

      try {
        solar = Lunar.fromYmdHms(ly, signed, ld, h, mi, 0).getSolar();
      } catch (err) {
        return fail(label + ' 不存在：' + err.message + '。');
      }

      var back = solar.getLunar();
      if (back.getMonth() !== signed || back.getDay() !== ld) {
        return fail(label + ' 不存在，或该年没有这个闰月，请检查。');
      }
    } else {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateInput.value || '');
      if (!m) return fail('请先选择出生日期。');

      var sy = +m[1], smo = +m[2], sd = +m[3];
      if (sy < 1900 || sy > 2100) return fail('年份需在 1900–2100 之间。');
      solar = Solar.fromYmdHms(sy, smo, sd, h, mi, 0);
    }

    var lunar = solar.getLunar();
    var ec = lunar.getEightChar();
    ec.setSect(sect);

    var yun = ec.getYun(gender === 'male' ? 1 : 0, sect);

    resultEl.innerHTML = render({ ec: ec, solar: solar, lunar: lunar, yun: yun, gender: gender });
    resultEl.hidden = false;
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  function fail(msg) {
    errorEl.textContent = msg;
    errorEl.hidden = false;
    resultEl.hidden = true;
  }

  /* 默认填一个示例日期，方便首次打开就能试 */
  dateInput.value = '1990-05-15';
  lunarYear.value = 1990;
  lunarMonth.value = 4;
  lunarDay.value = 21;
})();
