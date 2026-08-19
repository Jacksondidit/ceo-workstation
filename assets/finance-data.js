/* AUTO-GENERATED — Jackson 个人收支数据（来源：WPS在线表格 💰 账本）
   数据提取时间：2026-08-19
   数据源链接：https://www.kdocs.cn/l/cj1T70EAZcEa */

var FINANCE = {
  source: "WPS在线表格 · 💰 账本",
  sourceUrl: "https://www.kdocs.cn/l/cj1T70EAZcEa",
  lastUpdate: "2026-08-19",
  dataRange: "2025年7月 — 2026年8月",

  // 月度汇总
  monthly: [
    { month: "2025-12", income: 18810, expense: 14200, creditCard: 0,    living: 0,    balance: 4610,  totalDebt: -77600 },
    { month: "2026-01", income: 17055, expense: 19000, creditCard: 11300, living: 7700, balance: -1945, totalDebt: -77600 },
    { month: "2026-02", income: 7685,  expense: 19000, creditCard: 11300, living: 7700, balance: -11315,totalDebt: -83940 },
    { month: "2026-03", income: 8550,  expense: 12620, creditCard: 9520,  living: 3100, balance: 15930, totalDebt: -83940 },
    { month: "2026-04", income: 6100,  expense: 14550, creditCard: 12050, living: 2500, balance: 9550,  totalDebt: -85417 },
    { month: "2026-05", income: 7775,  expense: 16200, creditCard: 11300, living: 4900, balance: 46575, totalDebt: -112300 },
    { month: "2026-06", income: 7400,  expense: 23400, creditCard: 19000, living: 4400, balance: 31000, totalDebt: -123856 },
    { month: "2026-07", income: 7400,  expense: 23400, creditCard: 19000, living: 4400, balance: 31000, totalDebt: -123856 },
    { month: "2026-08", income: 9100,  expense: 23700, creditCard: 19500, living: 4200, balance: -14600,totalDebt: -167200 }
  ],

  // 信用卡欠款明细（截至2026年8月）
  creditCards: [
    { name: "白条",       amount: 55300, icon: "💳" },
    { name: "京东金条",    amount: 48700, icon: "🏦" },
    { name: "招商银行",    amount: 24000, icon: "🏛️" },
    { name: "花呗",       amount: 17100, icon: "🌸" },
    { name: "抖音月付",    amount: 12100, icon: "🎵" },
    { name: "中信银行",    amount: 10000, icon: "🏛️" }
  ],
  totalDebt: 167200,

  // 2026年8月明细
  transactions: {
    "2026-08": [
      { date: "2026-08-15", category: "课时费",  detail: "青藤",       income: 7900, expense: 0,    note: "7月课时",   status: "✅" },
      { date: "2026-08-15", category: "课时费",  detail: "Jasmin",    income: 1200, expense: 0,    note: "7月课时",   status: "✅" },
      { date: "2026-08-15", category: "课时费",  detail: "派特森",     income: 0,    expense: 0,    note: "7月课时",   status: "⏳" },
      { date: "2026-08-15", category: "课时费",  detail: "唐老师",     income: 0,    expense: 0,    note: "7月课时",   status: "⏳" },
      { date: "2026-08-15", category: "小红书",  detail: "小红书商单",   income: 0,    expense: 0,    note: "7月商单",   status: "⏳" },
      { date: "2026-08-15", category: "信用卡",  detail: "京东金条",    income: 0,    expense: 4800, note: "",         status: "✅" },
      { date: "2026-08-15", category: "信用卡",  detail: "白条还款",    income: 0,    expense: 5400, note: "",         status: "✅" },
      { date: "2026-08-15", category: "信用卡",  detail: "招商银行还款",  income: 0,    expense: 3800, note: "",         status: "✅" },
      { date: "2026-08-15", category: "信用卡",  detail: "花呗还款",    income: 0,    expense: 2700, note: "",         status: "✅" },
      { date: "2026-08-15", category: "信用卡",  detail: "抖音月付",    income: 0,    expense: 2400, note: "",         status: "✅" },
      { date: "2026-08-15", category: "信用卡",  detail: "中信银行还款",  income: 0,    expense: 400,  note: "",         status: "✅" },
      { date: "2026-08-15", category: "房租",   detail: "房租",       income: 0,    expense: 3000, note: "8月房租",   status: "" },
      { date: "2026-08-15", category: "吃饭",   detail: "美团月付/外卖", income: 0,    expense: 1200, note: "30*2*3",   status: "" }
    ],
    "2026-07": [
      { date: "2026-07-15", category: "课时费",  detail: "青藤",     income: 2900, expense: 0,    note: "6月课时",   status: "✅" },
      { date: "2026-07-15", category: "课时费",  detail: "Jasmin",  income: 2700, expense: 0,    note: "6月课时",   status: "✅" },
      { date: "2026-07-15", category: "课时费",  detail: "派特森",   income: 1800, expense: 0,    note: "6月课时",   status: "⏳" },
      { date: "2026-07-15", category: "课时费",  detail: "唐老师",   income: 0,    expense: 0,    note: "6月课时",   status: "⏳" },
      { date: "2026-07-15", category: "小红书",  detail: "小红书商单", income: 0,    expense: 0,    note: "",         status: "⏳" },
      { date: "2026-07-15", category: "信用卡",  detail: "京东金条",  income: 0,    expense: 3900, note: "",         status: "✅" },
      { date: "2026-07-15", category: "房租",   detail: "房租",     income: 0,    expense: 3000, note: "6月房租",   status: "✅" },
      { date: "2026-07-15", category: "吃饭",   detail: "美团月付",  income: 0,    expense: 1200, note: "30*2*30",  status: "✅" },
      { date: "2026-07-15", category: "抽烟",   detail: "抽烟",     income: 0,    expense: 0,    note: "30*30",    status: "⏳" },
      { date: "2026-07-15", category: "房租",   detail: "水电",     income: 0,    expense: 200,  note: "",         status: "⏳" },
      { date: "2026-07-15", category: "打车",   detail: "打车",     income: 0,    expense: 0,    note: "60*24",    status: "⏳" }
    ]
  },

  // 二手物品售卖
  secondHand: [
    { item: "iPhone 16 pro",      amount: 5600, platform: "转转", status: "✅" },
    { item: "iPhone 14 pro",      amount: 3000, platform: "转转", status: "✅" },
    { item: "大疆 Pocket 3",       amount: 2500, platform: "咸鱼", status: "" },
    { item: "格米莱咖啡机 3018",   amount: 1500, platform: "咸鱼", status: "" },
    { item: "格米莱磨豆机 9015a",  amount: 400,  platform: "咸鱼", status: "" },
    { item: "电动滑轨",           amount: 900,  platform: "咸鱼", status: "" }
  ],

  // 收入来源结构
  incomeSources: [
    { name: "课时费",   icon: "👨‍🏫", monthlyAvg: 5000, color: "#4FE0B0", desc: "青藤/Jasmin/派特森/唐老师" },
    { name: "小红书商单", icon: "🚀",  monthlyAvg: 0,   color: "#FF7A1A", desc: "按月波动" },
    { name: "二手转卖",  icon: "♻️",  monthlyAvg: 0,   color: "#5B6CFF", desc: "不定期" }
  ]
};
