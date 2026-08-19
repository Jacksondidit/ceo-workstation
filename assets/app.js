/* Jackson·CEO 工作台 — 应用逻辑 v2.0 */
(function () {
  "use strict";

  function $(s, p) { return (p || document).querySelector(s); }
  function $all(s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  var NAV_TITLES = {
    home: "首页", ceo: "CEO 办公室 · 今日要事", exercise: "CEO 办公室 · 每日运动",
    gantt: "增长部 · 日程甘特图", library: "增长部 · 资产库", fingerprint: "增长部 · 风格指纹",
    workshop: "增长部 · 脚本工坊", schedule: "增长部 · 排期看板",
    product: "产品部 · 产品研发", finance: "商务部 · 公司账目", deals: "商务部 · 商单台账",
    metrics: "数据部 · 数据看板"
  };

  function initNav() {
    var btns = $all("nav button[data-nav]");
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var key = b.dataset.nav;
        btns.forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
        $all(".panel").forEach(function (p) { p.classList.remove("show"); });
        var panel = $("#panel-" + key);
        if (panel) panel.classList.add("show");
        $("#page-title").textContent = NAV_TITLES[key] || key;
      });
    });
  }

  // ============================================================
  // 首页
  // ============================================================
  function getWeekNumber(d) {
    var date = new Date(d.getTime());
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + 3 - (date.getDay() + 6) % 7);
    var week1 = new Date(date.getFullYear(), 0, 4);
    return 1 + Math.round(((date - week1) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
  }

  function startClock() {
    function tick() {
      var now = new Date();
      var clk = $("#wc-time");
      if (clk) clk.textContent = String(now.getHours()).padStart(2,"0") + ":" + String(now.getMinutes()).padStart(2,"0") + ":" + String(now.getSeconds()).padStart(2,"0");
      var d = $("#wc-date");
      if (d) d.textContent = now.getFullYear() + "年" + (now.getMonth()+1) + "月" + now.getDate() + "日";
      var dow = $("#wc-dow");
      if (dow) { var names = ["日","一","二","三","四","五","六"]; dow.textContent = "星期" + names[now.getDay()]; }
      var wk = $("#wc-week");
      if (wk) wk.textContent = "第 " + getWeekNumber(now) + " 周";
    }
    tick();
    setInterval(tick, 1000);
  }

  function renderMonthCalendar() {
    var now = new Date();
    var year = now.getFullYear(), month = now.getMonth();
    var title = $("#wc-cal-title");
    if (title) title.textContent = year + "年" + (month+1) + "月";
    var grid = $("#wc-cal-grid");
    if (!grid) return;
    var firstDay = new Date(year, month, 1).getDay();
    var daysInMonth = new Date(year, month+1, 0).getDate();
    var daysPrevMonth = new Date(year, month, 0).getDate();
    var dowNames = ["日","一","二","三","四","五","六"];
    var html = "";
    dowNames.forEach(function(n) { html += '<div class="wc-cal-dow">'+n+'</div>'; });
    for (var i = 0; i < firstDay; i++) {
      var day = daysPrevMonth - firstDay + 1 + i;
      html += '<div class="wc-cal-day other">'+day+'</div>';
    }
    for (var d = 1; d <= daysInMonth; d++) {
      var isToday = d === now.getDate();
      html += '<div class="wc-cal-day'+(isToday?" today":"")+'">'+d+'</div>';
    }
    var totalCells = firstDay + daysInMonth;
    var remaining = (7 - (totalCells % 7)) % 7;
    for (var j = 1; j <= remaining; j++) { html += '<div class="wc-cal-day other">'+j+'</div>'; }
    grid.innerHTML = html;
  }

  function renderDaysRemaining() {
    var now = new Date();
    var year = now.getFullYear();
    var endOfYear = new Date(year, 11, 31);
    var startOfYear = new Date(year, 0, 1);
    var daysPassed = Math.floor((now - startOfYear) / 86400000) + 1;
    var totalDays = (endOfYear - startOfYear) / 86400000 + 1;
    var daysRemaining = Math.ceil((endOfYear - now) / 86400000);
    var pct = Math.round(daysPassed / totalDays * 100);
    var num = $("#wc-rem-num");
    if (num) num.textContent = daysRemaining;
    var label = $("#wc-rem-label");
    if (label) label.textContent = year + "年剩余天数";
    var fill = $("#wc-rem-fill");
    if (fill) fill.style.width = pct + "%";
    var pctEl = $("#wc-rem-pct");
    if (pctEl) pctEl.textContent = "已过 " + daysPassed + " 天 · " + pct + "%";
  }

  var weatherCache = null;
  function renderWeather() {
    var card = $("#widget-weather");
    if (!card) return;
    if (weatherCache && Date.now() - weatherCache.ts < 600000) {
      drawWeather(weatherCache.data);
      return;
    }
    var lat = 23.13, lon = 113.26;
    var url = "https://api.open-meteo.com/v1/forecast?latitude="+lat+"&longitude="+lon+"&current=temperature_2m,weather_code,apparent_temperature&daily=sunrise,sunset&timezone=Asia/Shanghai&forecast_days=1";
    fetch(url).then(function(r) { return r.json(); }).then(function(data) {
      weatherCache = { ts: Date.now(), data: data };
      drawWeather(data);
    }).catch(function() {
      card.innerHTML = '<div class="wc-weather-desc">天气加载失败<br>稍后自动重试</div>';
    });
  }
  function drawWeather(data) {
    var card = $("#widget-weather");
    if (!card || !data || !data.current) return;
    var wmoMap = {
      0:["☀️","晴"], 1:["🌤️","晴间多云"], 2:["⛅","多云"], 3:["☁️","阴"],
      45:["🌫️","雾"], 48:["🌫️","雾凇"],
      51:["🌦️","毛毛雨"],53:["🌦️","毛毛雨"],55:["🌦️","毛毛雨"],
      61:["🌧️","小雨"],63:["🌧️","中雨"],65:["🌧️","大雨"],
      71:["🌨️","小雪"],73:["🌨️","中雪"],75:["🌨️","大雪"],77:["🌨️","冰粒"],
      80:["🌦️","阵雨"],81:["🌧️","中阵雨"],82:["🌧️","大阵雨"],
      85:["🌨️","阵雪"],86:["🌨️","阵雪"],
      95:["⛈️","雷暴"],96:["⛈️","雷暴"],99:["⛈️","雷暴"]
    };
    var code = data.current.weather_code;
    var info = wmoMap[code] || ["🌡️","未知"];
    var temp = Math.round(data.current.temperature_2m);
    var sunrise = data.daily && data.daily.sunrise ? data.daily.sunrise[0].slice(11,16) : "--:--";
    var sunset = data.daily && data.daily.sunset ? data.daily.sunset[0].slice(11,16) : "--:--";
    card.innerHTML =
      '<div class="wc-weather-icon">'+info[0]+'</div>' +
      '<div class="wc-weather-temp">'+temp+'°C</div>' +
      '<div class="wc-weather-desc">'+info[1]+'</div>' +
      '<div class="wc-weather-sun">' +
        '<span>🌅 '+sunrise+'</span>' +
        '<span>🌇 '+sunset+'</span>' +
      '</div>';
  }

  function renderDailyQuote() {
    var now = new Date();
    var dayIdx = Math.floor(now.getTime() / 86400000) % QUOTES.length;
    var q = QUOTES[dayIdx];
    $("#hero-quote").textContent = "「" + q.text + "」";
    $("#hero-quote-src").textContent = "— " + q.source;
  }

  function renderPins() {
    var pins = LIFE.getPins();
    var box = $("#home-pins");
    if (!box) return;
    box.innerHTML = "";
    if (!pins.length) { box.appendChild(el("div", "empty", "点击任意模块中的 ☆ 星标，将重要事项置顶到这里。")); return; }
    pins.forEach(function (p) {
      var item = el("div", "pin-item",
        '<div class="pin-text">' + esc(p.text) + '</div>' +
        '<div class="pin-src">' + esc(p.source || "") + '</div>' +
        '<button class="pin-remove" data-id="' + esc(p.id) + '">×</button>');
      box.appendChild(item);
    });
    $all(".pin-remove", box).forEach(function (b) {
      b.addEventListener("click", function () { LIFE.removePin(b.dataset.id); renderPins(); });
    });
  }

  function renderHomeOverview() {
    var ops = OPS.load();
    var life = LIFE.load();
    var today = new Date();
    var dow = today.getDay();
    var todayStr = today.toISOString().slice(0, 10);

    var blocks = life.blocks.filter(function (b) { return b.days.indexOf(dow) >= 0; });
    var modules = {};
    blocks.forEach(function (b) { modules[b.module] = (modules[b.module] || 0) + 1; });

    var dealDeadlines = ops.deals.filter(function (d) { return d.stage !== "结款" && d.deadline >= todayStr; });
    var pipelineDeadlines = ops.pipeline.filter(function (p) { return p.stage !== "已发" && p.deadline >= todayStr; });
    var teachingTasks = life.tasks.filter(function (t) { return t.category === "英语教学" && t.startDate <= todayStr && t.endDate >= todayStr; });
    var contentTasks = life.tasks.filter(function (t) { return t.category === "自媒体" && t.startDate <= todayStr && t.endDate >= todayStr; });

    var box = $("#home-overview");
    if (!box) return;
    box.innerHTML = "";

    var sections = [
      { title: "英语教学安排", items: teachingTasks.map(function (t) { return { text: t.title + " (" + t.progress + "%)", meta: t.startDate + "~" + t.endDate }; }) },
      { title: "自媒体更新安排", items: contentTasks.map(function (t) { return { text: t.title + " (" + t.progress + "%)", meta: t.startDate + "~" + t.endDate }; }) },
      { title: "商单 Deadline", items: dealDeadlines.map(function (d) { return { text: d.brand + " ¥" + d.fee.toLocaleString() + " (" + d.stage + ")", meta: d.deadline }; }) },
      { title: "内容排期 Deadline", items: pipelineDeadlines.map(function (p) { return { text: p.title + " (" + p.stage + ")", meta: p.deadline }; }) }
    ];

    sections.forEach(function (s) {
      var sec = el("div", "todo-section");
      sec.innerHTML = '<h3>' + esc(s.title) + ' (' + s.items.length + ')</h3>';
      if (!s.items.length) sec.appendChild(el("div", "empty", "今天无安排"));
      s.items.forEach(function (it) {
        sec.appendChild(el("div", "todo-item",
          '<div class="todo-dot" style="background:var(--accent)"></div>' +
          '<div class="todo-text">' + esc(it.text) + '</div>' +
          '<div class="todo-meta">' + esc(it.meta) + '</div>' +
          '<button class="todo-star" data-text="' + esc(it.text) + '" data-src="' + esc(s.title) + '">☆</button>'));
      });
      box.appendChild(sec);
    });

    $all(".todo-star", box).forEach(function (b) {
      b.addEventListener("click", function () {
        LIFE.addPin({ text: b.dataset.text, source: b.dataset.src });
        b.textContent = "★"; b.classList.add("pinned");
        renderPins();
      });
    });
  }

  function renderCompanyOverview() {
    var ops = OPS.load();
    var m = ops.metrics;
    var f = FINANCE;
    var box = $("#home-biz");
    if (!box) return;
    box.innerHTML = "";

    var lastFin = f.monthly[f.monthly.length - 1];
    var yearIncome = f.monthly.reduce(function(a,x){return a+x.income;},0);

    var cards = [
      { name: "自媒体业务", dot: "#FF7A1A", rows: [
        { label: "小红书粉丝", val: (m.platforms[0].followers || 0).toLocaleString() },
        { label: "抖音粉丝", val: (m.platforms[1].followers || 0).toLocaleString() },
        { label: "B站粉丝", val: (m.platforms[2].followers || 0).toLocaleString() },
        { label: "本月商单收入", val: "¥0", cls: "accent" },
        { label: "年度总收入", val: "¥" + yearIncome.toLocaleString(), cls: "accent" }
      ], status: "进行中商单 " + ops.deals.filter(function(d){return d.stage!=="结款";}).length + " 个" },
      { name: "英语教学", dot: "#4FE0B0", rows: [
        { label: "本月收入", val: "¥9,100", cls: "green" },
        { label: "年度累计", val: "¥" + yearIncome.toLocaleString(), cls: "green" }
      ], status: "青藤/Jasmin/派特森/唐老师" },
      { name: "虚拟资料", dot: "#5B6CFF", rows: [
        { label: "状态", val: "待开发" },
        { label: "预计上线", val: "2026 Q4" }
      ], status: "产品部规划中" }
    ];

    cards.forEach(function (c) {
      var card = el("div", "biz-card");
      var html = '<div class="biz-name"><span class="biz-dot" style="background:' + c.dot + '"></span>' + esc(c.name) + '</div>';
      c.rows.forEach(function (r) { html += '<div class="biz-row"><span class="biz-label">' + esc(r.label) + '</span><span class="biz-val ' + (r.cls||"") + '">' + r.val + '</span></div>'; });
      html += '<div class="biz-status">' + esc(c.status) + '</div>';
      card.innerHTML = html;
      box.appendChild(card);
    });
  }

  function renderHome() {
    renderDailyQuote();
    renderMonthCalendar();
    renderDaysRemaining();
    renderWeather();
    renderPins();
    renderHomeOverview();
    renderCompanyOverview();
  }

  // ============================================================
  // CEO 办公室
  // ============================================================
  function renderCEO() {
    var ops = OPS.load();
    var life = LIFE.load();
    var today = new Date();
    var todayStr = today.toISOString().slice(0, 10);
    var box = $("#ceo-todos");
    if (!box) return;
    box.innerHTML = "";

    var sections = [
      { title: "自媒体", dot: "#FF7A1A", items: [] },
      { title: "英语教学", dot: "#4FE0B0", items: [] },
      { title: "商单", dot: "#C79A4A", items: [] }
    ];

    life.tasks.forEach(function (t) {
      if (t.startDate <= todayStr && t.endDate >= todayStr) {
        var sec = sections.find(function (s) { return s.title === t.category; });
        if (sec) sec.items.push({ text: t.title + " (" + t.progress + "%)", meta: t.startDate + "~" + t.endDate, src: t.category });
      }
    });

    ops.deals.forEach(function (d) {
      if (d.stage !== "结款" && d.deadline >= todayStr) {
        sections[2].items.push({ text: d.brand + " ¥" + d.fee.toLocaleString() + " (" + d.stage + ")", meta: "deadline " + d.deadline, src: "商单" });
      }
    });

    ops.pipeline.forEach(function (p) {
      if (p.stage !== "已发" && p.deadline >= todayStr && p.deadline <= todayStr) {
        sections[0].items.push({ text: p.title + " (" + p.stage + ")", meta: "deadline " + p.deadline, src: "内容排期" });
      }
    });

    var todayBlocks = life.blocks.filter(function (b) { return b.days.indexOf(today.getDay()) >= 0; });
    if (todayBlocks.length) {
      sections.unshift({ title: "今日时间线", dot: "#5B6CFF", items: todayBlocks.map(function (b) { return { text: b.time + " " + b.task, meta: b.module, src: "排程" }; }) });
    }

    sections.forEach(function (s) {
      var sec = el("div", "todo-section");
      sec.innerHTML = '<h3>' + esc(s.title) + ' (' + s.items.length + ')</h3>';
      if (!s.items.length) sec.appendChild(el("div", "empty", "今天无安排"));
      s.items.forEach(function (it) {
        sec.appendChild(el("div", "todo-item",
          '<div class="todo-dot" style="background:' + s.dot + '"></div>' +
          '<div class="todo-text">' + esc(it.text) + '</div>' +
          '<div class="todo-meta">' + esc(it.meta) + '</div>' +
          '<button class="todo-star" data-text="' + esc(it.text) + '" data-src="' + esc(it.src) + '">☆</button>'));
      });
      box.appendChild(sec);
    });

    $all(".todo-star", box).forEach(function (b) {
      b.addEventListener("click", function () {
        LIFE.addPin({ text: b.dataset.text, source: b.dataset.src });
        b.textContent = "★"; b.classList.add("pinned");
        renderPins();
      });
    });

    renderRemindersOnCEO();
  }

  function renderRemindersOnCEO() {
    var data = LIFE.load();
    var ops = OPS.load();
    var manual = data.reminders.filter(function (r) { return !r.dismissed; });
    var auto = [];
    ops.deals.forEach(function (d) {
      if (d.stage === "结款" || !d.deadline) return;
      var days = Math.ceil((new Date(d.deadline) - new Date()) / 86400000);
      auto.push({ id: "auto_d_"+d.id, title: "商单：" + d.brand + " " + d.product, date: d.deadline, priority: days<=7?"high":days<=14?"medium":"low", type: "deadline", auto: true, daysLeft: days });
    });
    ops.pipeline.forEach(function (p) {
      if (p.stage === "已发" || !p.deadline) return;
      var days = Math.ceil((new Date(p.deadline) - new Date()) / 86400000);
      auto.push({ id: "auto_p_"+p.id, title: "排期：" + p.title + " (" + p.stage + ")", date: p.deadline, priority: days<=3?"high":days<=7?"medium":"low", type: "schedule", auto: true, daysLeft: days });
    });
    manual.forEach(function (r) {
      var days = Math.ceil((new Date(r.date) - new Date()) / 86400000);
      r.daysLeft = days;
    });

    var all = manual.concat(auto);
    all.sort(function (a, b) {
      var order = { high:0, medium:1, low:2 };
      if (order[a.priority] !== order[b.priority]) return order[a.priority] - order[b.priority];
      return new Date(a.date) - new Date(b.date);
    });

    var box = $("#ceo-reminders");
    if (!box) return;
    box.innerHTML = "";
    if (!all.length) { box.appendChild(el("div", "empty", "暂无提醒")); return; }
    all.forEach(function (r) {
      var days = r.daysLeft;
      var dayStr = days < 0 ? "逾期 " + (-days) + " 天" : days === 0 ? "今天" : "剩 " + days + " 天";
      var pillCls = days <= 3 ? "urgent" : "soon";
      var icon = r.type === "deadline" ? "⏰" : r.type === "milestone" ? "🎯" : "📋";
      box.appendChild(el("div", "remind-card priority-" + r.priority,
        '<div class="remind-icon">' + icon + '</div>' +
        '<div class="remind-body"><div class="remind-title">' + esc(r.title) + '</div>' +
        '<div class="remind-meta"><span class="pill ' + pillCls + '">' + dayStr + '</span>' +
        '<span class="pill">' + esc(r.date) + '</span>' +
        (r.auto ? '<span class="pill">自动</span>' : '<span class="pill">手动</span>') + '</div></div>' +
        '<div class="remind-actions">' + (r.auto ? '' : '<button class="remind-btn dismiss" data-id="' + esc(r.id) + '">忽略</button>') + '</div>'));
    });
    $all(".remind-btn.dismiss", box).forEach(function (b) {
      b.addEventListener("click", function () { LIFE.dismissReminder(b.dataset.id); renderRemindersOnCEO(); });
    });
  }

  // ============================================================
  // 每日运动
  // ============================================================
  function renderExercise() {
    var data = LIFE.load();
    var todayStr = new Date().toISOString().slice(0, 10);
    var todayLog = data.exerciseLog.find(function (e) { return e.date === todayStr; });

    var optsBox = $("#ex-options");
    if (optsBox) {
      optsBox.innerHTML = "";
      data.exercises.forEach(function (ex) {
        var btn = el("div", "ex-btn" + (todayLog && todayLog.exerciseId === ex.id ? " selected" : ""));
        btn.innerHTML = '<div class="ex-icon">' + ex.icon + '</div><div class="ex-name">' + esc(ex.name) + '</div>';
        btn.addEventListener("click", function () {
          LIFE.logExercise(todayStr, ex.id);
          renderExercise();
        });
        optsBox.appendChild(btn);
      });
    }

    var statsBox = $("#ex-stats");
    if (statsBox) {
      var week = LIFE.getExerciseStats("week");
      var month = LIFE.getExerciseStats("month");
      var year = LIFE.getExerciseStats("year");
      statsBox.innerHTML = "";
      var stats = [
        { label: "本周", num: week.total, detail: formatExBreakdown(week.breakdown, data.exercises) },
        { label: "本月", num: month.total, detail: formatExBreakdown(month.breakdown, data.exercises) },
        { label: "本年", num: year.total, detail: formatExBreakdown(year.breakdown, data.exercises) }
      ];
      stats.forEach(function (s) {
        statsBox.appendChild(el("div", "ex-stat",
          '<div class="es-label">' + esc(s.label) + '</div>' +
          '<div class="es-num">' + s.num + '</div>' +
          '<div class="es-detail">' + esc(s.detail) + '</div>'));
      });
    }

    var logBox = $("#ex-log");
    if (logBox) {
      var log = data.exerciseLog.slice().reverse();
      logBox.innerHTML = "";
      if (!log.length) { logBox.appendChild(el("div", "empty", "暂无训练记录")); return; }
      log.forEach(function (e) {
        var ex = data.exercises.find(function (x) { return x.id === e.exerciseId; });
        logBox.appendChild(el("div", "todo-item",
          '<div class="todo-dot" style="background:' + (ex ? "#4FE0B0" : "#888") + '"></div>' +
          '<div class="todo-text">' + (ex ? ex.icon + " " + ex.name : "未知") + '</div>' +
          '<div class="todo-meta">' + esc(e.date) + '</div>'));
      });
    }
  }

  function formatExBreakdown(breakdown, exercises) {
    var parts = [];
    Object.keys(breakdown).forEach(function (id) {
      var ex = exercises.find(function (e) { return e.id === id; });
      if (ex) parts.push(ex.name + " " + breakdown[id]);
    });
    return parts.join("，") || "无";
  }

  // ============================================================
  // 产品部
  // ============================================================
  function renderProduct() {
    var stages = [
      { title: "💡 选题调研", items: [
        { title: "高频口语手册", desc: "整理教学中高频出现的口语表达" },
        { title: "语法速查卡", desc: "常见语法点可视化" }
      ]},
      { title: "📝 内容制作", items: [
        { title: "口语手册 v1 初稿", desc: "目标9月完成" }
      ]},
      { title: "🎨 设计排版", items: [] },
      { title: "📦 上架售卖", items: [] },
      { title: "📈 迭代优化", items: [] }
    ];
    var box = $("#prod-roadmap");
    if (!box) return;
    box.innerHTML = "";
    stages.forEach(function (s) {
      var col = el("div", "prod-col");
      var html = '<div class="prod-col-head">' + esc(s.title) + '</div><div class="prod-col-body">';
      s.items.forEach(function (it) {
        html += '<div class="prod-card"><div class="pc-title">' + esc(it.title) + '</div><div class="pc-desc">' + esc(it.desc) + '</div></div>';
      });
      if (!s.items.length) html += '<div class="empty" style="padding:12px">待启动</div>';
      html += '</div>';
      col.innerHTML = html;
      box.appendChild(col);
    });
  }

  // ============================================================
  // 商务部：公司账目
  // ============================================================

  function renderFinance() {
    var f = FINANCE;
    var lastM = f.monthly[f.monthly.length - 1];

    // 概览统计卡片
    var sumBox = $("#fin-summary");
    if (sumBox) {
      sumBox.innerHTML = "";
      var yearIncome = f.monthly.reduce(function(a,m){return a+m.income;},0);
      var yearExpense = f.monthly.reduce(function(a,m){return a+m.expense;},0);
      var cards = [
        { num: "¥"+lastM.income.toLocaleString(), label: "本月收入", sub: "年度累计 ¥"+yearIncome.toLocaleString(), color: "var(--accent)", type: "income" },
        { num: "¥"+lastM.expense.toLocaleString(), label: "本月支出", sub: "年度累计 ¥"+yearExpense.toLocaleString(), color: "#FF6E6E", type: "expense" },
        { num: "¥"+lastM.balance.toLocaleString(), label: "本月结余", sub: lastM.balance<0?"入不敷出":"盈余", color: lastM.balance<0?"#FF6E6E":"#4FE0B0", type: null },
        { num: "¥"+f.totalDebt.toLocaleString(), label: "信用卡总欠款", sub: f.creditCards.length+"张卡", color: "#FF6E6E", type: "debt" }
      ];
      cards.forEach(function(c) {
        var card = el("div","stat-card stat-clickable");
        card.style.cursor = c.type ? "pointer" : "default";
        if (!c.type) card.classList.remove("stat-clickable");
        card.innerHTML = '<div class="stat-num" style="color:'+c.color+'">'+c.num+'</div><div class="stat-label">'+esc(c.label)+'</div><div class="stat-sub">'+esc(c.sub)+'</div>';
        if (c.type) {
          card.addEventListener("click", function() { showFinanceDetail(c.type); });
        }
        sumBox.appendChild(card);
      });
    }

    // 收入来源 — 当月情况
    var revBox = $("#fin-revenue");
    if (revBox) {
      revBox.innerHTML = "";
      var txs = f.transactions["2026-08"] || [];
      var sourceMap = {};
      txs.forEach(function(t) { if (t.income > 0) { sourceMap[t.category] = (sourceMap[t.category] || 0) + t.income; } });
      f.secondHand.forEach(function(s) { if (!s.status || s.status === "✅") { sourceMap["二手转卖"] = (sourceMap["二手转卖"] || 0) + s.amount; } });
      f.incomeSources.forEach(function(s) {
        var key = s.name === "课时费" ? "课时费" : s.name === "小红书商单" ? "小红书" : "二手转卖";
        var amt = sourceMap[key] || 0;
        var card = el("div","biz-card");
        card.innerHTML = '<div class="biz-name"><span class="biz-dot" style="background:'+s.color+'"></span>'+s.icon+' '+esc(s.name)+'</div>' +
          '<div class="biz-row"><span class="biz-label">本月收入</span><span class="biz-val accent">¥'+amt.toLocaleString()+'</span></div>' +
          '<div class="biz-status">'+esc(s.desc)+'</div>';
        revBox.appendChild(card);
      });
    }

    // 月度收支趋势 — 线状图
    var chartTitle = $("#fin-chart-title");
    if (chartTitle && f.monthly.length) {
      var yr = f.monthly[f.monthly.length - 1].month.slice(0, 4);
      chartTitle.textContent = "月度收支趋势（" + yr + "）";
    }
    var chartBox = $("#fin-chart");
    if (chartBox) { renderLineChart(chartBox, f.monthly); }

    // 本月明细
    var txBox = $("#fin-transactions");
    if (txBox) {
      txBox.innerHTML = "";
      var allTxs = f.transactions["2026-08"] || [];
      allTxs.forEach(function(t) {
        var isIncome = t.income > 0;
        var valStr = isIncome ? '<span style="color:#4FE0B0">+¥'+t.income.toLocaleString()+'</span>' : t.expense>0 ? '<span style="color:#FF6E6E">-¥'+t.expense.toLocaleString()+'</span>' : '<span style="color:var(--muted2)">¥0</span>';
        txBox.appendChild(el("div","todo-item",
          '<div class="todo-dot" style="background:'+(isIncome?"#4FE0B0":"#FF6E6E")+'"></div>' +
          '<div class="todo-text">'+esc(t.category)+' · '+esc(t.detail)+(t.note?' <span style="color:var(--muted2);font-size:12px">'+esc(t.note)+'</span>':'')+'</div>' +
          '<div class="todo-meta">'+valStr+' '+esc(t.status)+'</div>'));
      });
    }

    // 二手物品
    var shBox = $("#fin-secondhand");
    if (shBox) {
      shBox.innerHTML = "";
      var total = 0;
      f.secondHand.forEach(function(s) {
        total += s.amount;
        shBox.appendChild(el("div","todo-item",
          '<div class="todo-dot" style="background:#5B6CFF"></div>' +
          '<div class="todo-text">'+esc(s.item)+'</div>' +
          '<div class="todo-meta">'+esc(s.platform)+' ¥'+s.amount.toLocaleString()+' '+esc(s.status)+'</div>'));
      });
      shBox.appendChild(el("div","note-ok","二手售卖合计：¥"+total.toLocaleString()));
    }

    // 返回按钮
    var backBtn = $("#fin-back-btn");
    if (backBtn) backBtn.addEventListener("click", hideFinanceDetail);
  }

  function showFinanceDetail(type) {
    var main = $("#fin-main");
    var detail = $("#fin-detail");
    var content = $("#fin-detail-content");
    if (!main || !detail || !content) return;
    main.style.display = "none";
    detail.style.display = "block";
    var f = FINANCE;
    var txs = f.transactions["2026-08"] || [];
    var html = "";

    if (type === "income" || type === "expense") {
      var isIncome = type === "income";
      var filtered = txs.filter(function(t) { return isIncome ? t.income > 0 : t.expense > 0; });
      var total = filtered.reduce(function(a, t) { return a + (isIncome ? t.income : t.expense); }, 0);
      var label = isIncome ? "本月收入明细" : "本月支出明细";
      var color = isIncome ? "#4FE0B0" : "#FF6E6E";
      html += '<div class="fin-detail-header"><h2>'+label+'（2026年8月）</h2><span class="fin-detail-total" style="color:'+color+'">¥'+total.toLocaleString()+'</span><span style="color:var(--muted);font-size:13px">'+filtered.length+' 笔</span></div>';
      html += '<div class="fin-detail-grid">';
      filtered.forEach(function(t) {
        var amt = isIncome ? t.income : t.expense;
        var pct = total > 0 ? Math.round(amt / total * 100) : 0;
        html += '<div class="fin-detail-card">'+
          '<div class="fdc-name">'+esc(t.category)+' · '+esc(t.detail)+'</div>'+
          '<div class="fdc-amount" style="color:'+color+'">'+(isIncome?'+':'-')+'¥'+amt.toLocaleString()+'</div>'+
          '<div style="font-size:12px;color:var(--muted)">'+esc(t.date.slice(8))+'日 · '+pct+'% · '+esc(t.status||'')+'</div>'+
          '<div class="fdc-bar"><div class="fdc-bar-fill" style="width:'+pct+'%;background:'+color+'"></div></div>'+
        '</div>';
      });
      html += '</div>';
    } else if (type === "debt") {
      var totalDebt = f.totalDebt;
      html += '<div class="fin-detail-header"><h2>信用卡欠款明细（截至2026年8月）</h2><span class="fin-detail-total" style="color:#FF6E6E">¥'+totalDebt.toLocaleString()+'</span><span style="color:var(--muted);font-size:13px">'+f.creditCards.length+' 张卡</span></div>';
      html += '<div class="fin-detail-grid">';
      f.creditCards.forEach(function(cc) {
        var pct = totalDebt > 0 ? Math.round(cc.amount / totalDebt * 100) : 0;
        html += '<div class="fin-detail-card">'+
          '<div class="fdc-name">'+cc.icon+' '+esc(cc.name)+'</div>'+
          '<div class="fdc-amount" style="color:#FF6E6E">¥'+cc.amount.toLocaleString()+'</div>'+
          '<div style="font-size:12px;color:var(--muted)">占比 '+pct+'%</div>'+
          '<div class="fdc-bar"><div class="fdc-bar-fill" style="width:'+pct+'%;background:#FF6E6E"></div></div>'+
        '</div>';
      });
      html += '</div>';
    }
    content.innerHTML = html;
  }

  function hideFinanceDetail() {
    var main = $("#fin-main");
    var detail = $("#fin-detail");
    if (main) main.style.display = "block";
    if (detail) detail.style.display = "none";
  }

  function renderLineChart(box, monthly) {
    var W = 560, H = 200, PL = 50, PR = 20, PT = 20, PB = 30;
    var chartW = W - PL - PR, chartH = H - PT - PB;
    var maxVal = 1;
    monthly.forEach(function(m) { if (m.income > maxVal) maxVal = m.income; if (m.expense > maxVal) maxVal = m.expense; });
    maxVal = Math.ceil(maxVal / 5000) * 5000;
    var n = monthly.length;
    var stepX = chartW / Math.max(1, n - 1);

    function pt(i, val) {
      var x = PL + i * stepX;
      var y = PT + chartH - (val / maxVal * chartH);
      return x + "," + y;
    }

    var incomePts = monthly.map(function(m, i) { return pt(i, m.income); }).join(" ");
    var expensePts = monthly.map(function(m, i) { return pt(i, m.expense); }).join(" ");

    var gridLines = "";
    for (var g = 0; g <= 4; g++) {
      var gy = PT + chartH * g / 4;
      var gv = Math.round(maxVal * (1 - g / 4));
      gridLines += '<line x1="'+PL+'" y1="'+gy+'" x2="'+(W-PR)+'" y2="'+gy+'" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>';
      gridLines += '<text x="'+(PL-8)+'" y="'+(gy+4)+'" text-anchor="end" fill="var(--muted2)" font-size="10" font-family="var(--mono)">'+gv+'</text>';
    }

    var xLabels = monthly.map(function(m, i) {
      var x = PL + i * stepX;
      return '<text x="'+x+'" y="'+(H-8)+'" text-anchor="middle" fill="var(--muted)" font-size="10">'+m.month.slice(5)+'</text>';
    }).join("");

    var incomeDots = monthly.map(function(m, i) {
      var p = pt(i, m.income).split(",");
      return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="#4FE0B0" class="chart-dot"><title>'+m.month+' 收入: ¥'+m.income.toLocaleString()+'</title></circle>';
    }).join("");

    var expenseDots = monthly.map(function(m, i) {
      var p = pt(i, m.expense).split(",");
      return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="#FF6E6E" class="chart-dot"><title>'+m.month+' 支出: ¥'+m.expense.toLocaleString()+'</title></circle>';
    }).join("");

    box.innerHTML = '<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:240px;display:block">'+
      gridLines + xLabels +
      '<polyline points="'+incomePts+'" fill="none" stroke="#4FE0B0" stroke-width="2"/>' +
      '<polyline points="'+expensePts+'" fill="none" stroke="#FF6E6E" stroke-width="2"/>' +
      incomeDots + expenseDots +
      '</svg>';
  }

  // ============================================================
  // 风格指纹
  // ============================================================
  var STYLE_FP = [
    { key:"persona", icon:"①", title:"人设与语调",
      summary:"低能量 i 人 / 赛级牛马 / 暗黑系咖啡控，丧中带暖",
      points: [
        { k:"自称", v:"Jackson · 杰克逊 · 主包 · 老杰克逊" },
        { k:"核心 slogan", v:"还能活" },
        { k:"人设关键词", v:"丧 / 摆烂 / 自嘲 / i人 / 赛级牛马" },
        { k:"情绪基调", v:"丧中带暖，承认痛苦但选择继续" }
      ],
      quote:"30 岁，我并没有爱上这个世界，但我爱我的家 —— 那这份爱告诉我什么呢？就是「还能活」" },
    { key:"lang", icon:"②", title:"语言特征",
      summary:"口语化 + 中英夹杂 + 抽象比喻 + 金句密度高",
      points: [
        { k:"句式", v:"短句为主，口语化，偶尔长句抒情" },
        { k:"中英夹杂", v:"i人 / EDC / rat race / vibe" },
        { k:"梗图字幕", v:"「我很好❌ 我很惨❌ 我还在✅」" },
        { k:"金句", v:"整体摆烂局部自律 / 小确定对抗大焦虑" }
      ],
      quote:"在自我接纳和自我厌恶中，选择了接纳自我厌恶" },
    { key:"structure", icon:"③", title:"结构范式",
      summary:"钩子开场 → 反转叙事 → 金句收尾 + 弹幕互动设计",
      points: [
        { k:"开场钩子", v:"前5秒抛出冲突/痛点/反常识" },
        { k:"叙事结构", v:"问题→原因→反转→和解→金句" },
        { k:"章节标记", v:"用表情或短句分隔段落" },
        { k:"片尾", v:"固定 slogan「还能活」+ 互动引导" }
      ],
      quote:"我们无法改变每一次跌倒，但我们可以决定怎样讲述那次跌倒" },
    { key:"visual", icon:"④", title:"视觉风格",
      summary:"全黑家居 / 暗色调 / 咖啡角 / 桌面美学",
      points: [
        { k:"色调", v:"暗黑系，黑/灰/木色为主" },
        { k:"场景", v:"全黑家居 / 咖啡角 / 桌面 setup" },
        { k:"字幕", v:"大字报风格 / 梗图式 / 表情符号" },
        { k:"剪辑", v:"快节奏切换 + 抽象画面插入" }
      ],
      quote:"即使内心兵荒马乱，你的生活也可以拥有酷酷的模样" },
    { key:"commerce", icon:"⑤", title:"商业范式",
      summary:"自然种草 / 场景植入 / 不硬广 / 产品清单附尾",
      points: [
        { k:"植入方式", v:"产品融入场景，不打断叙事" },
        { k:"种草逻辑", v:"先展示生活方式→产品自然出现" },
        { k:"产品清单", v:"片尾附好物清单+购买引导" },
        { k:"合作品类", v:"咖啡/收纳/桌面/灯具/EDC" }
      ],
      quote:"工作是为了活着，爱好是为了想要继续活着" },
    { key:"interact", icon:"⑥", title:"互动设计",
      summary:"弹幕互动 + 评论区话题 + 抽象提问引发共鸣",
      points: [
        { k:"弹幕互动", v:"预设弹幕触发点，引导共鸣" },
        { k:"评论话题", v:"结尾抛出开放性问题" },
        { k:"系列标签", v:"#杰克逊为何这样 / #严肃宅家中" },
        { k:"情绪共鸣", v:"丧→共情→暖→还活着的弧线" }
      ],
      quote:"老己知道你苦，但是老己陪你活" }
  ];

  function renderFingerprint() {
    var grid = $("#fp-grid");
    if (!grid) return;
    grid.innerHTML = "";
    STYLE_FP.forEach(function (fp) {
      var card = el("div", "fp-card");
      var pointsHtml = fp.points.map(function (p) {
        return '<li><span class="fp-k">' + esc(p.k) + '：</span><span class="fp-v">' + esc(p.v) + '</span></li>';
      }).join("");
      card.innerHTML =
        '<div class="fc-head"><span class="fc-icon">' + fp.icon + '</span><span class="fc-title">' + esc(fp.title) + '</span></div>' +
        '<div class="fc-summary">' + esc(fp.summary) + '</div>' +
        '<ul class="fc-points">' + pointsHtml + '</ul>' +
        '<div class="fc-quote">「' + esc(fp.quote) + '」</div>';
      grid.appendChild(card);
    });
  }

  // ============================================================
  // 脚本工坊
  // ============================================================
  var TEMPLATE = [
    { num:"01", name:"标题", hint:"5-15字，含冲突或反常识" },
    { num:"02", name:"封面", hint:"暗色调，大字报式标题" },
    { num:"03", name:"系列", hint:"杰克逊为何这样 / 严肃宅家中" },
    { num:"04", name:"发布时间", hint:"小红书晚8-10点 / B站周末" },
    { num:"05", name:"BGM", hint:"丧系/暗黑系/lo-fi" },
    { num:"06", name:"开场钩子", hint:"前5秒抛出冲突/痛点（⭐最重要）" },
    { num:"07", name:"口播正文", hint:"短句+中英夹杂+金句密度" },
    { num:"08", name:"章节", hint:"表情/短句分隔段落" },
    { num:"09", name:"弹幕互动", hint:"预设弹幕触发点" },
    { num:"10", name:"标志片尾", hint:"「还能活」+ 互动引导" },
    { num:"11", name:"产品清单", hint:"如有种草，片尾附好物清单" },
    { num:"12", name:"标签", hint:"#杰克逊为何这样 #严肃宅家中 #相关" }
  ];
  var CHECKLIST = [
    "开场前5秒有钩子",
    "有「还能活」或片尾固定slogan",
    "口播有中英夹杂",
    "有梗图式字幕/表情",
    "有金句或章节标记",
    "剪辑有抽象画面插入",
    "有弹幕互动设计",
    "有种草包装（如有商单）",
    "片尾有产品清单和标签"
  ];

  function renderWorkshop() {
    var sk = $("#ws-skeleton");
    if (sk) {
      sk.innerHTML = "";
      TEMPLATE.forEach(function (s) {
        sk.appendChild(el("div", "ws-section-row",
          '<div class="ws-num">' + s.num + '</div>' +
          '<div class="ws-name">' + esc(s.name) + '</div>' +
          '<div class="ws-hint">' + esc(s.hint) + '</div>'));
      });
    }
    var cl = $("#ws-checklist");
    if (cl) {
      cl.innerHTML = "";
      CHECKLIST.forEach(function (item) {
        var c = el("div", "ws-check-item");
        c.innerHTML = '<div class="ws-box"></div><span class="ws-label">' + esc(item) + '</span>';
        c.addEventListener("click", function () { c.classList.toggle("checked"); updateProgress(); });
        cl.appendChild(c);
      });
    }
    updateProgress();
  }
  function updateProgress() {
    var total = CHECKLIST.length;
    var checked = $all("#ws-checklist .ws-check-item.checked").length;
    var pct = Math.round(checked / total * 100);
    var fill = $("#ws-fill"); var text = $("#ws-text");
    if (fill) fill.style.width = pct + "%";
    if (text) text.textContent = "完成度 " + pct + "% " + checked + " / " + total;
  }

  // ============================================================
  // 资产库
  // ============================================================
  var libState = { q: "", series: "all", tag: "all" };
  function initLibraryFilters() {
    var allTags = {};
    SCRIPTS.forEach(function (s) { s.tags.forEach(function (t) { allTags[t] = 1; }); });
    var sel = $("#lib-tag");
    if (sel) Object.keys(allTags).sort().forEach(function (t) {
      var o = document.createElement("option"); o.value = t; o.textContent = t; sel.appendChild(o);
    });
    var search = $("#lib-search");
    if (search) search.addEventListener("input", function () { libState.q = this.value; renderLibrary(); });
    if (sel) sel.addEventListener("change", function () { libState.tag = this.value; renderLibrary(); });
    var ser = $("#lib-series");
    if (ser) ser.addEventListener("change", function () { libState.series = this.value; renderLibrary(); });
  }
  function renderLibrary() {
    var grid = $("#lib-grid"); if (!grid) return;
    var list = SCRIPTS.filter(function (s) {
      var okQ = !libState.q || (s.title + s.theme + s.tags.join(" ") + s.products.join(" ") + s.content).toLowerCase().indexOf(libState.q.toLowerCase()) >= 0;
      var okS = libState.series === "all" || s.series === libState.series;
      var okT = libState.tag === "all" || s.tags.indexOf(libState.tag) >= 0;
      return okQ && okS && okT;
    });
    grid.innerHTML = "";
    if (!list.length) { grid.appendChild(el("div", "empty", "没有匹配的脚本")); return; }
    list.forEach(function (s) {
      var card = el("div", "script-card");
      var tags = s.tags.map(function (t) { return '<span class="sc-tag">' + esc(t) + '</span>'; }).join("");
      card.innerHTML =
        '<div class="sc-head"><div class="sc-title">' + esc(s.title) + '</div>' +
        '<span class="sc-tag" style="background:' + (s.series === "杰克逊为何这样" ? "var(--ser-j)" : "var(--ser-y)") + ';color:#fff">' + esc(s.series) + '</span></div>' +
        '<div class="sc-meta">' + esc(s.id) + ' · ' + (s.chars/1000).toFixed(1) + 'k字 · ' + esc(s.platform) + ' · ' + esc(s.status) + '</div>' +
        '<div class="sc-tags">' + tags + '</div>' +
        (s.hook ? '<div class="sc-hook">「' + esc(s.hook) + '」</div>' : '') +
        '<div class="sc-actions"><button class="sc-btn" data-id="' + s.id + '">展开正文</button></div>';
      grid.appendChild(card);
    });
    $all(".sc-btn", grid).forEach(function (b) {
      b.addEventListener("click", function () {
        var s = SCRIPTS.find(function (x) { return x.id === b.dataset.id; });
        if (!s) return;
        var card = b.closest(".script-card");
        var existing = $(".sc-content", card);
        if (existing) { existing.remove(); b.textContent = "展开正文"; return; }
        var pre = el("pre", "sc-content"); pre.textContent = s.content;
        card.appendChild(pre);
        b.textContent = "收起正文";
      });
    });
  }

  // ============================================================
  // 排期看板
  // ============================================================
  var PIPE_STAGES = ["选题","脚本","拍摄","剪辑","待发","已发"];
  function renderSchedule() {
    var data = OPS.load();
    var board = $("#kanban-board"); if (!board) return;
    board.innerHTML = "";
    PIPE_STAGES.forEach(function (stage) {
      var items = data.pipeline.filter(function (p) { return p.stage === stage; });
      var col = el("div", "kb-col");
      col.innerHTML = '<div class="kb-head"><span class="kb-title">' + stage + '</span><span class="kb-count">' + items.length + '</span></div><div class="kb-body"></div>';
      var body = $(".kb-body", col);
      items.forEach(function (item) { body.appendChild(makePipelineCard(item)); });
      var addBtn = el("button", "kb-add", "+ 添加");
      addBtn.addEventListener("click", function () { openPipelineModal(null, stage); });
      body.appendChild(addBtn);
      board.appendChild(col);
    });
  }
  function makePipelineCard(item) {
    var card = el("div", "kb-card");
    var dl = item.deadline ? '<span class="pill dl">⏰ ' + item.deadline + '</span>' : "";
    var plat = item.platform ? '<span class="pill">' + esc(item.platform) + '</span>' : "";
    card.innerHTML = '<div class="kb-card-title">' + esc(item.title) + '</div><div class="kb-card-meta">' + dl + plat + '<span class="pill">' + esc(item.series) + '</span></div>';
    card.addEventListener("click", function () { openPipelineModal(item, null); });
    return card;
  }
  function openPipelineModal(item, defaultStage) {
    var isEdit = !!item;
    item = item || { title:"", series:"严肃宅家中", stage:defaultStage||"选题", deadline:"", platform:"小红书", scriptId:"", notes:"" };
    var scriptOpts = '<option value="">无关联脚本</option>' + SCRIPTS.map(function (s) { return '<option value="'+s.id+'"'+(item.scriptId===s.id?" selected":"")+'>'+s.id+" · "+esc(s.title.split("（")[0])+'</option>'; }).join("");
    showModal(isEdit?"编辑排期":"新增排期",
      '<div class="field"><label>标题</label><input id="m-title" value="'+esc(item.title)+'" placeholder="视频标题"></div>' +
      '<div class="field"><label>系列</label><select id="m-series">'+["严肃宅家中","杰克逊为何这样"].map(function(s){return '<option'+(item.series===s?" selected":"")+'>'+s+'</option>';}).join("")+'</select></div>' +
      '<div class="field"><label>阶段</label><select id="m-stage">'+PIPE_STAGES.map(function(s){return '<option'+(item.stage===s?" selected":"")+'>'+s+'</option>';}).join("")+'</select></div>' +
      '<div class="field"><label>截止日期</label><input id="m-deadline" type="date" value="'+esc(item.deadline)+'"></div>' +
      '<div class="field"><label>平台</label><input id="m-platform" value="'+esc(item.platform)+'"></div>' +
      '<div class="field"><label>关联脚本</label><select id="m-script">'+scriptOpts+'</select></div>' +
      '<div class="field"><label>备注</label><textarea id="m-notes">'+esc(item.notes)+'</textarea></div>' +
      '<div class="modal-actions">'+(isEdit?'<button class="btn btn-danger" id="m-del">删除</button>':'')+'<button class="btn btn-ghost" id="m-cancel">取消</button><button class="btn btn-primary" id="m-save">保存</button></div>');
    $("#m-cancel").addEventListener("click", closeModal);
    $("#m-save").addEventListener("click", function () {
      var patch = { title:$("#m-title").value||"未命名", series:$("#m-series").value, stage:$("#m-stage").value, deadline:$("#m-deadline").value, platform:$("#m-platform").value, scriptId:$("#m-script").value, notes:$("#m-notes").value };
      if (isEdit) OPS.updatePipeline(item.id, patch); else OPS.addPipeline(patch);
      closeModal(); renderSchedule(); renderHome(); renderCEO();
    });
    if (isEdit) $("#m-del").addEventListener("click", function () { OPS.removePipeline(item.id); closeModal(); renderSchedule(); renderHome(); renderCEO(); });
  }

  // ============================================================
  // 商单台账
  // ============================================================
  var DEAL_STAGES = ["洽谈","确认","脚本","拍摄","已发","结款"];
  function renderDeals() {
    var data = OPS.load();
    var board = $("#deal-board"); if (!board) return;
    board.innerHTML = "";
    DEAL_STAGES.forEach(function (stage) {
      var items = data.deals.filter(function (d) { return d.stage === stage; });
      var col = el("div", "deal-col");
      col.innerHTML = '<div class="deal-col-head"><span>'+stage+'</span><span class="count">'+items.length+'</span></div><div class="deal-col-body"></div>';
      var body = $(".deal-col-body", col);
      items.forEach(function (deal) { body.appendChild(makeDealCard(deal)); });
      var addBtn = el("button", "kb-add", "+ 添加");
      addBtn.addEventListener("click", function () { openDealModal(null, stage); });
      body.appendChild(addBtn);
      board.appendChild(col);
    });
  }
  function makeDealCard(deal) {
    var card = el("div", "deal-card");
    var dl = deal.deadline ? new Date(deal.deadline) : null;
    var urgent = dl && dl < new Date() ? " urgent" : "";
    var dlStr = deal.deadline ? '<span class="pill'+urgent+'">⏰ '+deal.deadline+'</span>' : "";
    var sc = deal.scriptStatus ? '<div class="sc-status">脚本：'+esc(deal.scriptStatus)+'</div>' : "";
    card.innerHTML = '<div class="brand">'+esc(deal.brand)+'</div><div class="product">'+esc(deal.product)+'</div><div class="fee">¥'+(deal.fee||0).toLocaleString()+'</div><div class="meta">'+dlStr+'<span class="pill">'+esc(deal.platform)+'</span></div>'+sc;
    card.addEventListener("click", function () { openDealModal(deal, null); });
    return card;
  }
  function openDealModal(deal, defaultStage) {
    var isEdit = !!deal;
    deal = deal || { brand:"", product:"", fee:0, stage:defaultStage||"洽谈", deadline:"", scriptStatus:"待确认", platform:"小红书", notes:"" };
    showModal(isEdit?"编辑商单":"新增商单",
      '<div class="field"><label>品牌</label><input id="d-brand" value="'+esc(deal.brand)+'" placeholder="品牌名称"></div>' +
      '<div class="field"><label>产品</label><input id="d-product" value="'+esc(deal.product)+'" placeholder="推广产品"></div>' +
      '<div class="field"><label>报价（元）</label><input id="d-fee" type="number" value="'+deal.fee+'"></div>' +
      '<div class="field"><label>阶段</label><select id="d-stage">'+DEAL_STAGES.map(function(s){return '<option'+(deal.stage===s?" selected":"")+'>'+s+'</option>';}).join("")+'</select></div>' +
      '<div class="field"><label>截止日期</label><input id="d-deadline" type="date" value="'+esc(deal.deadline)+'"></div>' +
      '<div class="field"><label>脚本状态</label><select id="d-scstatus">'+["待确认","待启动","撰写中","已交付","无需脚本"].map(function(s){return '<option'+(deal.scriptStatus===s?" selected":"")+'>'+s+'</option>';}).join("")+'</select></div>' +
      '<div class="field"><label>平台</label><input id="d-platform" value="'+esc(deal.platform)+'"></div>' +
      '<div class="field"><label>备注</label><textarea id="d-notes">'+esc(deal.notes)+'</textarea></div>' +
      '<div class="modal-actions">'+(isEdit?'<button class="btn btn-danger" id="d-del">删除</button>':'')+'<button class="btn btn-ghost" id="d-cancel">取消</button><button class="btn btn-primary" id="d-save">保存</button></div>');
    $("#d-cancel").addEventListener("click", closeModal);
    $("#d-save").addEventListener("click", function () {
      var patch = { brand:$("#d-brand").value||"未填写", product:$("#d-product").value||"", fee:parseInt($("#d-fee").value,10)||0, stage:$("#d-stage").value, deadline:$("#d-deadline").value, scriptStatus:$("#d-scstatus").value, platform:$("#d-platform").value, notes:$("#d-notes").value };
      if (isEdit) OPS.updateDeal(deal.id, patch); else OPS.addDeal(patch);
      closeModal(); renderDeals(); renderHome(); renderCEO(); renderFinance(); renderMetrics();
    });
    if (isEdit) $("#d-del").addEventListener("click", function () { OPS.removeDeal(deal.id); closeModal(); renderDeals(); renderHome(); renderCEO(); renderFinance(); renderMetrics(); });
  }

  // ============================================================
  // 数据看板
  // ============================================================
  function renderMetrics() {
    var data = OPS.load();
    var m = data.metrics;
    var grid = $("#metric-cards"); if (!grid) return;
    grid.innerHTML = "";
    m.platforms.forEach(function (p, i) {
      var delta = p.followers - p.prevFollowers;
      var deltaStr = delta > 0 ? '<span class="up">↑ +'+delta+'</span>' : delta < 0 ? '<span class="down">↓ '+delta+'</span>' : '—';
      var card = el("div", "metric-card");
      card.innerHTML = '<div class="mc-label">'+esc(p.name)+' 粉丝数</div><div class="mc-num">'+(p.followers||0).toLocaleString()+'</div><div class="mc-delta">较上次 '+deltaStr+(p.lastUpdate?' · '+p.lastUpdate:'')+'</div><input class="mc-input" type="number" placeholder="更新粉丝数" data-idx="'+i+'"'+(p.followers?' value="'+p.followers+'"':"")+'">';
      var input = $(".mc-input", card);
      input.addEventListener("change", function () {
        var idx = parseInt(this.dataset.idx, 10);
        var val = parseInt(this.value, 10) || 0;
        var cur = OPS.load().metrics.platforms[idx];
        OPS.updatePlatform(idx, { prevFollowers: cur.followers, followers: val, lastUpdate: new Date().toISOString().slice(0,10) });
        renderMetrics(); renderHome();
      });
      grid.appendChild(card);
    });
    var totalRev = m.monthly.reduce(function (a, x) { return a + x.sponsorship + x.teaching + x.virtual; }, 0);
    var totalDeals = data.deals.length;
    var activeDeals = data.deals.filter(function (d) { return d.stage !== "结款"; }).length;
    grid.appendChild(el("div", "metric-card", '<div class="mc-label">本月总收入</div><div class="mc-num">¥'+(m.monthly[m.monthly.length-1]?(m.monthly[m.monthly.length-1].sponsorship+m.monthly[m.monthly.length-1].teaching+m.monthly[m.monthly.length-1].virtual).toLocaleString():0)+'</div><div class="mc-delta">累计 ¥'+totalRev.toLocaleString()+' · 商单 '+totalDeals+' 个（进行中 '+activeDeals+'）</div>'));
    grid.appendChild(el("div", "metric-card", '<div class="mc-label">内容产出</div><div class="mc-num">'+(m.contentCount.published+m.contentCount.inProgress+m.contentCount.planned)+'</div><div class="mc-delta">已发 '+m.contentCount.published+' · 制作中 '+m.contentCount.inProgress+' · 待启动 '+m.contentCount.planned+'</div>'));
    renderRevenueChart(m.monthly);
    renderContentStats(data);
  }
  function renderRevenueChart(monthly) {
    var box = $("#revenue-chart"); if (!box) return;
    box.innerHTML = "";
    var max = 1;
    monthly.forEach(function (m) { var t = m.sponsorship + m.teaching + m.virtual; if (t > max) max = t; });
    monthly.forEach(function (m) {
      var total = m.sponsorship + m.teaching + m.virtual;
      var item = el("div", "bar-item");
      var sH = Math.round(m.sponsorship / max * 180);
      var tH = Math.round(m.teaching / max * 180);
      var vH = Math.round(m.virtual / max * 180);
      item.innerHTML = '<div class="bar" style="height:'+(sH+tH+vH)+'px;width:40px;display:flex;flex-direction:column;justify-content:flex-end;"><div style="height:'+vH+'px;background:#5B6CFF;border-radius:0"></div><div style="height:'+tH+'px;background:#4FE0B0"></div><div style="height:'+sH+'px;background:#FF7A1A;border-radius:6px 6px 0 0"></div><span class="val">¥'+total.toLocaleString()+'</span></div><div class="bar-label">'+esc(m.month)+'</div>';
      box.appendChild(item);
    });
  }
  function renderContentStats(data) {
    var box = $("#content-stats"); if (!box) return;
    var html = '<div style="display:flex;gap:12px;flex-wrap:wrap">';
    PIPE_STAGES.forEach(function (st) {
      var n = data.pipeline.filter(function (p) { return p.stage === st; }).length;
      html += '<div style="flex:1;min-width:120px;text-align:center;padding:14px;background:var(--bg3);border:1px solid var(--rule);border-radius:10px"><div style="font:700 22px var(--mono);color:var(--accent)">'+n+'</div><div style="font-size:12px;color:var(--muted);margin-top:4px">'+st+'</div></div>';
    });
    html += '</div>';
    var pendingDeals = data.deals.filter(function (d) { return d.stage !== "结款" && d.deadline; });
    if (pendingDeals.length) {
      html += '<div style="margin-top:16px;font-size:13px;color:var(--muted)">商单待办：';
      pendingDeals.forEach(function (d) { html += '<span style="margin-right:12px">'+esc(d.brand)+' (¥'+d.fee.toLocaleString()+', '+d.deadline+')</span>'; });
      html += '</div>';
    }
    box.innerHTML = html;
  }

  // ============================================================
  // 日程甘特图
  // ============================================================
  var CAT_COLORS = { "自媒体":"#FF7A1A", "英语教学":"#4FE0B0", "商单":"#C79A4A", "日常":"#5B6CFF" };
  var ganttOffset = 0;
  var DAY_W = 44;
  function renderGantt() {
    var data = LIFE.load();
    var wrap = $("#gantt-wrap"); if (!wrap) return;
    var today = new Date();
    var todayStr = today.toISOString().slice(0, 10);
    var start = new Date(today);
    start.setDate(start.getDate() - 3 + ganttOffset * 7);
    var totalDays = 14;
    var dates = [];
    for (var i = 0; i < totalDays; i++) { var d = new Date(start); d.setDate(d.getDate() + i); dates.push(d); }
    var end = dates[dates.length - 1];
    $("#gantt-range").textContent = dates[0].toISOString().slice(0, 10) + " ~ " + end.toISOString().slice(0, 10);
    var dowNames = ["日","一","二","三","四","五","六"];
    var html = '<div class="gantt-header"><div class="gantt-task-col">任务</div><div class="gantt-date-row">';
    dates.forEach(function (d) {
      var ds = d.toISOString().slice(0, 10);
      html += '<div class="gantt-date'+(ds===todayStr?" today":"")+'">'+(d.getMonth()+1)+"/"+d.getDate()+'<div class="dow">周'+dowNames[d.getDay()]+'</div></div>';
    });
    html += '</div></div>';
    data.tasks.forEach(function (task) {
      var tStart = new Date(task.startDate);
      var tEnd = new Date(task.endDate); tEnd.setDate(tEnd.getDate() + 1);
      var offset = Math.round((tStart - start) / 86400000);
      var duration = Math.max(1, Math.round((tEnd - tStart) / 86400000));
      html += '<div class="gantt-row"><div class="gantt-task-label"><span class="cat-dot" style="background:'+(CAT_COLORS[task.category]||"#888")+'"></span>'+esc(task.title)+'</div><div class="gantt-track">';
      for (var i = 0; i < totalDays; i++) html += '<div class="gantt-cell"></div>';
      if (offset + duration > 0 && offset < totalDays) {
        var clipStart = Math.max(0, offset);
        var clipEnd = Math.min(totalDays, offset + duration);
        var barLeft = clipStart * DAY_W;
        var barWidth = (clipEnd - clipStart) * DAY_W;
        var catColor = CAT_COLORS[task.category] || "#888";
        var progWidth = task.progress > 0 ? (task.progress / 100 * (barWidth - 2)) : 0;
        html += '<div class="gantt-bar" data-id="'+task.id+'" style="left:'+(barLeft+1)+'px;width:'+(barWidth-2)+'px;background:'+catColor+'"><div class="bar-handle bar-handle-l"></div><div class="bar-progress" style="width:'+progWidth+'px"></div><span class="bar-text">'+esc(task.title.slice(0,10))+(task.title.length>10?"…":"")+'</span><span class="bar-pct">'+task.progress+'%</span><div class="bar-handle bar-handle-r"></div></div>';
      }
      html += '</div></div>';
    });
    wrap.innerHTML = html;
    wrap.dataset.start = start.toISOString().slice(0, 10);
    initGanttDrag(wrap);
    var prev = $("#gantt-prev"); if (prev) prev.onclick = function () { ganttOffset--; renderGantt(); };
    var next = $("#gantt-next"); if (next) next.onclick = function () { ganttOffset++; renderGantt(); };
    var addBtn = $("#gantt-add"); if (addBtn) addBtn.onclick = function () { openTaskModal(null); };
  }

  var ganttDrag = null, ganttReorder = null;
  function initGanttDrag(wrap) {
    wrap.addEventListener("mousedown", function(e) {
      if (e.button !== 0) return;
      var label = e.target.closest(".gantt-task-label");
      if (label) {
        var row = label.closest(".gantt-row");
        if (!row) return;
        var bar = row.querySelector(".gantt-bar");
        var taskId = bar ? bar.dataset.id : null;
        if (!taskId) return;
        var rows = Array.prototype.slice.call(wrap.querySelectorAll(".gantt-row"));
        var rowIndex = rows.indexOf(row);
        var rowCenters = rows.map(function(r) {
          var rect = r.getBoundingClientRect();
          return rect.top + rect.height / 2;
        });
        ganttReorder = {
          row: row, rows: rows, rowIndex: rowIndex,
          taskId: taskId,
          startY: e.clientY,
          rowH: row.offsetHeight,
          rowCenters: rowCenters,
          targetIdx: rowIndex,
          moved: false
        };
        row.classList.add("dragging-row");
        e.preventDefault();
        return;
      }
      var bar = e.target.closest(".gantt-bar");
      if (!bar) return;
      var handleEl = e.target.closest(".bar-handle");
      var id = bar.dataset.id;
      var data = LIFE.load();
      var task = data.tasks.find(function(t) { return t.id === id; });
      if (!task) return;
      var tlStart = new Date(wrap.dataset.start);
      var tStart = new Date(task.startDate);
      var tEnd = new Date(task.endDate); tEnd.setDate(tEnd.getDate() + 1);
      var offset = Math.round((tStart - tlStart) / 86400000);
      var duration = Math.max(1, Math.round((tEnd - tStart) / 86400000));
      ganttDrag = {
        bar: bar, id: id,
        startX: e.clientX,
        barLeft: parseInt(bar.style.left) || 0,
        barWidth: parseInt(bar.style.width) || 0,
        mode: handleEl ? (handleEl.classList.contains("bar-handle-l") ? "l" : "r") : "move",
        moved: false
      };
      bar.classList.add("dragging");
      e.preventDefault();
    });
    wrap.addEventListener("contextmenu", function(e) {
      var bar = e.target.closest(".gantt-bar");
      if (!bar) return;
      e.preventDefault();
      var id = bar.dataset.id;
      var data = LIFE.load();
      var task = data.tasks.find(function(t) { return t.id === id; });
      if (!task) return;
      var menu = $("#ctx-menu");
      var opts = "";
      for (var p = 0; p <= 100; p += 10) {
        opts += '<div class="ctx-opt'+(task.progress===p?" active":"")+'" data-p="'+p+'">'+p+'%</div>';
      }
      menu.innerHTML = '<div class="ctx-title">'+esc(task.title)+'</div><div class="ctx-label">进度</div><div class="ctx-grid">'+opts+'</div>';
      menu.style.display = "block";
      menu.style.left = Math.min(e.clientX, window.innerWidth - 240) + "px";
      menu.style.top = Math.min(e.clientY, window.innerHeight - 200) + "px";
      $all(".ctx-opt", menu).forEach(function(opt) {
        opt.addEventListener("click", function() {
          var newProg = parseInt(opt.dataset.p, 10);
          LIFE.updateTask(id, { progress: newProg });
          if (newProg === 100) LIFE.updateTask(id, { status: "已完成" });
          else if (newProg > 0 && task.status === "待开始") LIFE.updateTask(id, { status: "进行中" });
          menu.style.display = "none";
          renderGantt(); renderHome(); renderCEO();
        });
      });
    });
  }
  document.addEventListener("click", function(e) {
    var menu = $("#ctx-menu");
    if (menu && menu.style.display !== "none" && !e.target.closest("#ctx-menu")) {
      menu.style.display = "none";
    }
  });
  document.addEventListener("contextmenu", function(e) {
    if (!e.target.closest(".gantt-bar")) {
      var menu = $("#ctx-menu");
      if (menu) menu.style.display = "none";
    }
  });
  document.addEventListener("mousemove", function(e) {
    if (ganttReorder) {
      var dy = e.clientY - ganttReorder.startY;
      if (Math.abs(dy) > 5) ganttReorder.moved = true;
      ganttReorder.row.style.transform = "translateY(" + dy + "px)";
      var targetIdx = ganttReorder.rowIndex;
      var bestDist = Infinity;
      for (var i = 0; i < ganttReorder.rows.length; i++) {
        if (i === ganttReorder.rowIndex) continue;
        var mid = ganttReorder.rowCenters[i];
        var dist = Math.abs(e.clientY - mid);
        if (dist < bestDist) { bestDist = dist; targetIdx = i; }
      }
      ganttReorder.targetIdx = targetIdx;
      var rowH = ganttReorder.rowH;
      var ri = ganttReorder.rowIndex;
      ganttReorder.rows.forEach(function(r, i) {
        if (i === ri) return;
        if (targetIdx === ri) {
          r.style.transform = "";
        } else if (targetIdx > ri && i > ri && i <= targetIdx) {
          r.style.transform = "translateY(" + (-rowH) + "px)";
        } else if (targetIdx < ri && i >= targetIdx && i < ri) {
          r.style.transform = "translateY(" + rowH + "px)";
        } else {
          r.style.transform = "";
        }
      });
      e.preventDefault();
      return;
    }
    if (!ganttDrag) return;
    var dx = e.clientX - ganttDrag.startX;
    if (Math.abs(dx) > 3) ganttDrag.moved = true;
    var deltaDays = Math.round(dx / DAY_W);
    if (ganttDrag.mode === "move") {
      ganttDrag.bar.style.left = (ganttDrag.barLeft + deltaDays * DAY_W) + "px";
    } else if (ganttDrag.mode === "l") {
      var nl = ganttDrag.barLeft + deltaDays * DAY_W;
      var nw = ganttDrag.barWidth - deltaDays * DAY_W;
      if (nw >= DAY_W) { ganttDrag.bar.style.left = nl + "px"; ganttDrag.bar.style.width = nw + "px"; }
    } else if (ganttDrag.mode === "r") {
      var nw2 = ganttDrag.barWidth + deltaDays * DAY_W;
      if (nw2 >= DAY_W) ganttDrag.bar.style.width = nw2 + "px";
    }
  });
  document.addEventListener("mouseup", function(e) {
    if (ganttReorder) {
      ganttReorder.rows.forEach(function(r) { r.style.transform = ""; });
      ganttReorder.row.classList.remove("dragging-row");
      if (ganttReorder.moved) {
        var targetIdx = ganttReorder.targetIdx;
        if (targetIdx != null && targetIdx !== ganttReorder.rowIndex) {
          var data = LIFE.load();
          var tasks = data.tasks;
          var ti = tasks.findIndex(function(t) { return t.id === ganttReorder.taskId; });
          if (ti >= 0) {
            var moved = tasks.splice(ti, 1)[0];
            if (targetIdx > ti) targetIdx--;
            tasks.splice(targetIdx, 0, moved);
            LIFE.save(data);
            renderGantt(); renderHome(); renderCEO();
          }
        }
      }
      ganttReorder = null;
      return;
    }
    if (!ganttDrag) return;
    ganttDrag.bar.classList.remove("dragging");
    var d = ganttDrag; ganttDrag = null;
    if (!d.moved) { openTaskModal(d.id); return; }
    var data = LIFE.load();
    var task = data.tasks.find(function(t) { return t.id === d.id; });
    if (!task) { renderGantt(); return; }
    var dx = e.clientX - d.startX;
    var deltaDays = Math.round(dx / DAY_W);
    var tlStart = new Date($("#gantt-wrap").dataset.start);
    if (d.mode === "move") {
      var ns = new Date(task.startDate); ns.setDate(ns.getDate() + deltaDays);
      var ne = new Date(task.endDate); ne.setDate(ne.getDate() + deltaDays);
      LIFE.updateTask(task.id, { startDate: ns.toISOString().slice(0,10), endDate: ne.toISOString().slice(0,10) });
    } else if (d.mode === "l") {
      var ns2 = new Date(task.startDate); ns2.setDate(ns2.getDate() + deltaDays);
      if (ns2 <= new Date(task.endDate)) LIFE.updateTask(task.id, { startDate: ns2.toISOString().slice(0,10) });
    } else if (d.mode === "r") {
      var ne2 = new Date(task.endDate); ne2.setDate(ne2.getDate() + deltaDays);
      if (ne2 >= new Date(task.startDate)) LIFE.updateTask(task.id, { endDate: ne2.toISOString().slice(0,10) });
    }
    renderGantt(); renderHome(); renderCEO();
  });
  function openTaskModal(id) {
    var data = LIFE.load();
    var task = id ? data.tasks.find(function (t) { return t.id === id; }) : null;
    var isEdit = !!task;
    task = task || { title:"", category:"自媒体", startDate:new Date().toISOString().slice(0,10), endDate:new Date().toISOString().slice(0,10), status:"待开始", progress:0, notes:"" };
    var cats = Object.keys(CAT_COLORS);
    showModal(isEdit?"编辑任务":"新增任务",
      '<div class="field"><label>标题</label><input id="t-title" value="'+esc(task.title)+'"></div>' +
      '<div class="field"><label>分类</label><select id="t-cat">'+cats.map(function(c){return '<option'+(task.category===c?" selected":"")+'>'+c+'</option>';}).join("")+'</select></div>' +
      '<div class="field"><label>开始日期</label><input id="t-start" type="date" value="'+task.startDate+'"></div>' +
      '<div class="field"><label>结束日期</label><input id="t-end" type="date" value="'+task.endDate+'"></div>' +
      '<div class="field"><label>进度 (%)</label><select id="t-prog">'+(function(){var o="";for(var p=0;p<=100;p+=10){o+='<option value="'+p+'"'+(task.progress===p?" selected":"")+'>'+p+'%</option>';}return o;})()+'</select></div>' +
      '<div class="field"><label>状态</label><select id="t-status">'+["待开始","进行中","已完成"].map(function(s){return '<option'+(task.status===s?" selected":"")+'>'+s+'</option>';}).join("")+'</select></div>' +
      '<div class="field"><label>备注</label><textarea id="t-notes">'+esc(task.notes)+'</textarea></div>' +
      '<div class="modal-actions">'+(isEdit?'<button class="btn btn-danger" id="t-del">删除</button>':'')+'<button class="btn btn-ghost" id="t-cancel">取消</button><button class="btn btn-primary" id="t-save">保存</button></div>');
    $("#t-cancel").addEventListener("click", closeModal);
    $("#t-save").addEventListener("click", function () {
      var patch = { title:$("#t-title").value||"未命名", category:$("#t-cat").value, startDate:$("#t-start").value, endDate:$("#t-end").value, progress:parseInt($("#t-prog").value,10)||0, status:$("#t-status").value, notes:$("#t-notes").value };
      if (isEdit) LIFE.updateTask(id, patch); else LIFE.addTask(patch);
      closeModal(); renderGantt(); renderHome(); renderCEO();
    });
    if (isEdit) $("#t-del").addEventListener("click", function () { LIFE.removeTask(id); closeModal(); renderGantt(); renderHome(); renderCEO(); });
  }

  // ============================================================
  // 模态弹窗
  // ============================================================
  function showModal(title, body) {
    var ov = $("#modal-overlay"); var box = $("#modal-box");
    box.innerHTML = '<h3>'+esc(title)+'</h3>'+body;
    ov.classList.add("show");
    ov.addEventListener("click", function close(e) { if (e.target === ov) { closeModal(); ov.removeEventListener("click", close); } });
  }
  function closeModal() { $("#modal-overlay").classList.remove("show"); }

  // ============================================================
  // 启动
  // ============================================================
  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    startClock();
    renderHome();
    renderCEO();
    renderExercise();
    initLibraryFilters();
    renderLibrary();
    renderFingerprint();
    renderWorkshop();
    renderSchedule();
    renderGantt();
    renderProduct();
    renderFinance();
    renderDeals();
    renderMetrics();
  });
})();
