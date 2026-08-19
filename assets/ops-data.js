/* AUTO-GENERATED — 心碎咖啡因 运营中枢数据层 (Phase 2) */
/* localStorage CRUD + sample seed data */

var OPS = (function () {
  "use strict";

  var KEY = "xincoffee_ops_v1";

  // ---------- 种子数据 ----------
  var SEED = {
    pipeline: [
      { id: "pl01", title: "公路咖啡豆开箱", series: "严肃宅家中", stage: "已发", deadline: "2026-08-17", platform: "小红书", scriptId: "s14", notes: "已发布，数据待统计" },
      { id: "pl02", title: "天生一对！桌搭美学杯垫", series: "严肃宅家中", stage: "已发", deadline: "2026-08-14", platform: "小红书", scriptId: "s15", notes: "已发布" },
      { id: "pl03", title: "橙色灯毁了我的全黑家", series: "严肃宅家中", stage: "已发", deadline: "2026-08-10", platform: "小红书", scriptId: "s13", notes: "短篇已发" },
      { id: "pl04", title: "赛级牛马咖啡角", series: "严肃宅家中", stage: "剪辑", deadline: "2026-08-24", platform: "小红书", scriptId: "s11", notes: "素材已拍完，剪辑中" },
      { id: "pl05", title: "30岁不再心动", series: "严肃宅家中", stage: "脚本", deadline: "2026-08-28", platform: "小红书", scriptId: "s12", notes: "脚本待优化，计划周末拍摄" },
      { id: "pl06", title: "可我自律就是为了不自律", series: "严肃宅家中", stage: "拍摄", deadline: "2026-09-01", platform: "小红书+抖音", scriptId: "s10", notes: "本周拍摄" },
      { id: "pl07", title: "生于千禧死于2077", series: "杰克逊为何这样", stage: "选题", deadline: "2026-09-08", platform: "小红书", scriptId: "s09", notes: "新选题，待写脚本" },
      { id: "pl08", title: "没有好事就活到好事发生", series: "杰克逊为何这样", stage: "剪辑", deadline: "2026-08-22", platform: "B站+小红书", scriptId: "s08", notes: "B站首发+小红书同步" }
    ],

    deals: [
      { id: "d01", brand: "格米莱", product: "CRM3028 咖啡机", fee: 3000, stage: "已发", deadline: "2026-08-10", scriptStatus: "已交付", platform: "小红书", scriptId: "s11", notes: "赛级牛马视频植入，自然种草" },
      { id: "d02", brand: "某杯垫品牌", product: "工业风杯垫", fee: 1500, stage: "已发", deadline: "2026-08-14", scriptStatus: "已交付", platform: "小红书", scriptId: "s15", notes: "桌搭美学视频植入" },
      { id: "d03", brand: "某咖啡豆品牌", product: "精品咖啡豆", fee: 2000, stage: "洽谈", deadline: "2026-09-05", scriptStatus: "待确认", platform: "小红书", scriptId: "", notes: "品牌方主动联系，确认报价中" },
      { id: "d04", brand: "某收纳品牌", product: "桌面收纳系列", fee: 2500, stage: "脚本", deadline: "2026-09-12", scriptStatus: "撰写中", platform: "小红书+抖音", scriptId: "", notes: "需结合EDC/桌搭主题，脚本初稿下周交" },
      { id: "d05", brand: "某灯具品牌", product: "氛围灯", fee: 1800, stage: "确认", deadline: "2026-09-20", scriptStatus: "待启动", platform: "小红书", scriptId: "", notes: "已确认合作，等产品寄送" }
    ],

    metrics: {
      platforms: [
        { name: "小红书", followers: 0, prevFollowers: 0, likes: 0, collects: 0, lastUpdate: "" },
        { name: "抖音", followers: 0, prevFollowers: 0, likes: 0, lastUpdate: "" },
        { name: "B站", followers: 0, prevFollowers: 0, likes: 0, lastUpdate: "" }
      ],
      monthly: [
        { month: "2026-06", sponsorship: 0, teaching: 4000, virtual: 0, deals: 0 },
        { month: "2026-07", sponsorship: 1500, teaching: 4000, virtual: 0, deals: 1 },
        { month: "2026-08", sponsorship: 4500, teaching: 4000, virtual: 0, deals: 2 }
      ],
      contentCount: { published: 3, inProgress: 5, planned: 1 }
    }
  };

  // ---------- localStorage ----------
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    var seed = JSON.parse(JSON.stringify(SEED));
    save(seed);
    return seed;
  }

  function save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      console.warn("localStorage save failed", e);
    }
  }

  function reset() {
    localStorage.removeItem(KEY);
    return load();
  }

  // ---------- Pipeline CRUD ----------
  function addPipeline(item) {
    var d = load();
    item.id = "pl" + String(Date.now()).slice(-6);
    d.pipeline.push(item);
    save(d);
    return item;
  }

  function updatePipeline(id, patch) {
    var d = load();
    var item = d.pipeline.find(function (p) { return p.id === id; });
    if (item) { Object.assign(item, patch); save(d); }
    return item;
  }

  function removePipeline(id) {
    var d = load();
    d.pipeline = d.pipeline.filter(function (p) { return p.id !== id; });
    save(d);
  }

  // ---------- Deal CRUD ----------
  function addDeal(deal) {
    var d = load();
    deal.id = "d" + String(Date.now()).slice(-6);
    d.deals.push(deal);
    save(d);
    return deal;
  }

  function updateDeal(id, patch) {
    var d = load();
    var deal = d.deals.find(function (x) { return x.id === id; });
    if (deal) { Object.assign(deal, patch); save(d); }
    return deal;
  }

  function removeDeal(id) {
    var d = load();
    d.deals = d.deals.filter(function (x) { return x.id !== id; });
    save(d);
  }

  // ---------- Metrics ----------
  function updateMetrics(patch) {
    var d = load();
    Object.assign(d.metrics, patch);
    save(d);
    return d.metrics;
  }

  function updatePlatform(idx, patch) {
    var d = load();
    if (d.metrics.platforms[idx]) {
      Object.assign(d.metrics.platforms[idx], patch);
      save(d);
    }
    return d.metrics.platforms[idx];
  }

  function addMonthly(entry) {
    var d = load();
    d.metrics.monthly.push(entry);
    save(d);
  }

  return {
    load: load,
    save: save,
    reset: reset,
    addPipeline: addPipeline,
    updatePipeline: updatePipeline,
    removePipeline: removePipeline,
    addDeal: addDeal,
    updateDeal: updateDeal,
    removeDeal: removeDeal,
    updateMetrics: updateMetrics,
    updatePlatform: updatePlatform,
    addMonthly: addMonthly,
    SEED: SEED
  };
})();
