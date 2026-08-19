/* AUTO-GENERATED — 心碎咖啡因 生活管理数据层 (Phase 3) */
/* localStorage CRUD + sample seed data */

var LIFE = (function () {
  "use strict";

  var KEY = "xincoffee_life_v1";

  // ---------- 种子数据 ----------
  var SEED = {
    tasks: [
      { id: "t01", title: "赛级牛马视频剪辑", category: "自媒体", startDate: "2026-08-19", endDate: "2026-08-24", status: "进行中", progress: 40, notes: "素材已拍完" },
      { id: "t02", title: "没有好事就活到好事发生 剪辑", category: "自媒体", startDate: "2026-08-19", endDate: "2026-08-22", status: "进行中", progress: 60, notes: "B站首发" },
      { id: "t03", title: "30岁不再心动 脚本优化", category: "自媒体", startDate: "2026-08-20", endDate: "2026-08-23", status: "待开始", progress: 0, notes: "周末写" },
      { id: "t04", title: "可我自律拍摄", category: "自媒体", startDate: "2026-08-25", endDate: "2026-08-27", status: "待开始", progress: 0, notes: "本周拍摄" },
      { id: "t05", title: "英语课 - 成人英语 A班", category: "英语教学", startDate: "2026-08-19", endDate: "2026-08-19", status: "进行中", progress: 50, notes: "周二/周四 19:00-21:00" },
      { id: "t06", title: "英语课 - 成人英语 B班", category: "英语教学", startDate: "2026-08-21", endDate: "2026-08-21", status: "待开始", progress: 0, notes: "周四 19:00-21:00" },
      { id: "t07", title: "收纳品牌商单脚本初稿", category: "商单", startDate: "2026-08-23", endDate: "2026-08-28", status: "待开始", progress: 0, notes: "结合EDC/桌搭主题" },
      { id: "t08", title: "英语教学虚拟资料研发", category: "英语教学", startDate: "2026-08-20", endDate: "2026-09-10", status: "进行中", progress: 25, notes: "高频口语手册 v1" },
      { id: "t09", title: "生于千禧选题策划", category: "自媒体", startDate: "2026-08-26", endDate: "2026-08-30", status: "待开始", progress: 0, notes: "新选题" },
      { id: "t10", title: "灯具品牌产品寄送确认", category: "商单", startDate: "2026-08-22", endDate: "2026-08-25", status: "待开始", progress: 0, notes: "确认合作后催寄样" }
    ],

    blocks: [
      { id: "b01", time: "09:00-11:00", module: "英语教学", task: "备课 / 资料研发", days: [1, 2, 3, 4, 5], color: "#4FE0B0" },
      { id: "b02", time: "11:00-12:00", module: "日常", task: "回复消息 / 数据查看", days: [1, 2, 3, 4, 5], color: "#5B6CFF" },
      { id: "b03", time: "14:00-17:00", module: "自媒体", task: "拍摄 / 剪辑", days: [2, 4, 6], color: "#FF7A1A" },
      { id: "b04", time: "17:00-18:00", module: "商单", task: "商单对接 / 脚本撰写", days: [1, 3, 5], color: "#C79A4A" },
      { id: "b05", time: "19:00-21:00", module: "英语教学", task: "上课 (A班 周二/周四, B班 周五)", days: [2, 4, 5], color: "#4FE0B0" },
      { id: "b06", time: "21:00-23:00", module: "自媒体", task: "脚本创作 / 发布", days: [0, 2, 4, 6], color: "#FF7A1A" },
      { id: "b07", time: "23:00", module: "日常", task: "还能活 收尾", days: [0, 1, 2, 3, 4, 5, 6], color: "#5B6CFF" }
    ],

    reminders: [
      { id: "r01", title: "周报复盘：本周内容产出 + 商单进展", type: "milestone", date: "2026-08-24", priority: "medium", dismissed: false, source: "" },
      { id: "r02", title: "英语教学虚拟资料 v1 初稿完成", type: "milestone", date: "2026-09-10", priority: "high", dismissed: false, source: "" },
      { id: "r03", title: "月度数据复盘：粉丝/收入/商单统计", type: "milestone", date: "2026-08-31", priority: "high", dismissed: false, source: "" }
    ],

    exercises: [
      { id: "e01", name: "胸+三头", icon: "💪" },
      { id: "e02", name: "背+二头", icon: "🧗" },
      { id: "e03", name: "腿+腹肌", icon: "🦵" },
      { id: "e04", name: "肩+二头+三头", icon: "🏋️" },
      { id: "e05", name: "休息日", icon: "🛌" }
    ],

    exerciseLog: [
      { date: "2026-08-13", exerciseId: "e01" },
      { date: "2026-08-15", exerciseId: "e02" },
      { date: "2026-08-17", exerciseId: "e03" }
    ],

    pins: []
  };

  // ---------- localStorage ----------
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var d = JSON.parse(raw);
        var seed = SEED;
        if (!d.tasks) d.tasks = JSON.parse(JSON.stringify(seed.tasks));
        if (!d.blocks) d.blocks = JSON.parse(JSON.stringify(seed.blocks));
        if (!d.reminders) d.reminders = JSON.parse(JSON.stringify(seed.reminders));
        if (!d.exercises) d.exercises = JSON.parse(JSON.stringify(seed.exercises));
        if (!d.exerciseLog) d.exerciseLog = JSON.parse(JSON.stringify(seed.exerciseLog));
        if (!d.pins) d.pins = [];
        return d;
      }
    } catch (e) {}
    var seedCopy = JSON.parse(JSON.stringify(SEED));
    save(seedCopy);
    return seedCopy;
  }

  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  function reset() { localStorage.removeItem(KEY); return load(); }

  // ---------- Task CRUD ----------
  function addTask(task) {
    var d = load();
    task.id = "t" + String(Date.now()).slice(-6);
    d.tasks.push(task);
    save(d);
    return task;
  }
  function updateTask(id, patch) {
    var d = load();
    var t = d.tasks.find(function (x) { return x.id === id; });
    if (t) { Object.assign(t, patch); save(d); }
    return t;
  }
  function removeTask(id) {
    var d = load();
    d.tasks = d.tasks.filter(function (x) { return x.id !== id; });
    save(d);
  }

  // ---------- Block CRUD ----------
  function addBlock(block) {
    var d = load();
    block.id = "b" + String(Date.now()).slice(-6);
    d.blocks.push(block);
    save(d);
    return block;
  }
  function updateBlock(id, patch) {
    var d = load();
    var b = d.blocks.find(function (x) { return x.id === id; });
    if (b) { Object.assign(b, patch); save(d); }
    return b;
  }
  function removeBlock(id) {
    var d = load();
    d.blocks = d.blocks.filter(function (x) { return x.id !== id; });
    save(d);
  }

  // ---------- Reminder CRUD ----------
  function addReminder(r) {
    var d = load();
    r.id = "r" + String(Date.now()).slice(-6);
    r.dismissed = false;
    d.reminders.push(r);
    save(d);
    return r;
  }
  function updateReminder(id, patch) {
    var d = load();
    var r = d.reminders.find(function (x) { return x.id === id; });
    if (r) { Object.assign(r, patch); save(d); }
    return r;
  }
  function removeReminder(id) {
    var d = load();
    d.reminders = d.reminders.filter(function (x) { return x.id !== id; });
    save(d);
  }
  function dismissReminder(id) {
    return updateReminder(id, { dismissed: true });
  }

  // ---------- Exercise CRUD ----------
  function logExercise(date, exerciseId) {
    var d = load();
    var existing = d.exerciseLog.find(function (e) { return e.date === date; });
    if (existing) { existing.exerciseId = exerciseId; }
    else { d.exerciseLog.push({ date: date, exerciseId: exerciseId }); }
    save(d);
  }
  function getExerciseLog() { return load().exerciseLog; }
  function getExerciseStats(period) {
    var d = load();
    var log = d.exerciseLog;
    var now = new Date();
    var filtered;
    if (period === "week") {
      var weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      filtered = log.filter(function (e) { return new Date(e.date) >= weekStart; });
    } else if (period === "month") {
      filtered = log.filter(function (e) {
        var dt = new Date(e.date);
        return dt.getMonth() === now.getMonth() && dt.getFullYear() === now.getFullYear();
      });
    } else {
      filtered = log.filter(function (e) {
        return new Date(e.date).getFullYear() === now.getFullYear();
      });
    }
    var stats = {};
    filtered.forEach(function (e) { stats[e.exerciseId] = (stats[e.exerciseId] || 0) + 1; });
    return { total: filtered.length, breakdown: stats, log: filtered };
  }

  // ---------- Pin CRUD ----------
  function addPin(pin) {
    var d = load();
    pin.id = "pin_" + Date.now();
    d.pins.push(pin);
    save(d);
    return pin;
  }
  function removePin(id) {
    var d = load();
    d.pins = d.pins.filter(function (p) { return p.id !== id; });
    save(d);
  }
  function getPins() { return load().pins; }

  return {
    load: load, save: save, reset: reset,
    addTask: addTask, updateTask: updateTask, removeTask: removeTask,
    addBlock: addBlock, updateBlock: updateBlock, removeBlock: removeBlock,
    addReminder: addReminder, updateReminder: updateReminder, removeReminder: removeReminder,
    dismissReminder: dismissReminder,
    logExercise: logExercise, getExerciseLog: getExerciseLog, getExerciseStats: getExerciseStats,
    addPin: addPin, removePin: removePin, getPins: getPins,
    SEED: SEED
  };
})();
