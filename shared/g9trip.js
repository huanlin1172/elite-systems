/* G9 教育旅行：🗓️ 行程表（互動式）
   內容依「2027林口康橋國際學校G9 新加坡教育旅行6日行程_1202調整 SIT 參觀時間」。
   三端共用：每天的行程（上午／下午／晚上）、時間點、午餐、晚餐、班機；學生端、教師端自動標出自己班級的班機。
   行程若有調整，修改下方 DAYS 即可（不含學生個資）。 */
var KCTRIP = (function () {
  if (window.ACT !== "g9") return { enabled: false };
  var E = KC.esc;
  var TITLE = "2027 林口康橋國際學校 G9 新加坡教育旅行 6 日行程", VER = "1202 調整 SIT 參觀時間";
  /* it：k＝時段，t＝時間點，n＝名稱，s＝★含門票，key＝●重點活動，note＝備註，pass＝途經 */
  var DAYS = [
    { d: "2027-01-14", w: "四", title: "啟程・新加坡歷史文化之旅", bus: true,
      fl: { dir: "去程", from: "桃園機場", to: "新加坡樟宜機場", list: [{ no: "JX771", dep: "08:25", arr: "13:25", cls: ["901", "902", "903", "904"], label: "901–904 班" }, { no: "CI753", dep: "08:20", arr: "13:05", cls: ["9A", "9B", "9C", "9D", "9E", "9F"], label: "9A–9F 班" }] },
      it: [{ k: "上午", n: "桃園機場 ✈ 新加坡樟宜機場", ic: "✈️" },
        { k: "下午", n: "新加坡歷史文化之旅", ic: "🏛️", head: 1 },
        { k: "下午", n: "新加坡國家博物館", s: 1, ic: "🏛️" },
        { k: "下午", n: "魚尾獅公園", ic: "🦁" }, { k: "下午", n: "濱海藝術中心", ic: "🎭" },
        { k: "下午", n: "國會大廈", pass: 1, ic: "🏢" }, { k: "下午", n: "聖安德烈教堂", pass: 1, ic: "⛪" },
        { k: "下午", n: "克拉碼頭遊船", s: 1, ic: "🚤" }],
      lunch: [{ n: "機上套餐" }], snack: "亞坤", dinner: [{ n: "正宗娘惹餐" }] },
    { d: "2027-01-15", w: "五", title: "學校交流・專題講座・夜間動物園", bus: true,
      it: [{ k: "上午", n: "學校交流", key: 1, note: "6 所學校 OK，流程待確認", ic: "🤝" },
        { k: "下午", t: "13:30–15:00", n: "專題講座", key: 1, note: "講座場地：德明政府中學", ic: "🎤" },
        { k: "下午", n: "河川生態園", s: 1, ic: "🐼" },
        { k: "晚上", n: "夜間動物園", s: 1, ic: "🦉" }],
      lunch: [{ n: "學校午餐" }, { n: "或 發現金", cash: 1, nolist: 1 }], dinner: [{ n: "自助餐（夜間動物園）", note: "分 2 梯用餐" }] },
    { d: "2027-01-16", w: "六", title: "濱海堤壩・SIT 新加坡理工大學・濱海灣花園", bus: true, red: 1,
      it: [{ k: "上午", n: "濱海堤壩", note: "大合照", hl: 1, ic: "📸" },
        { k: "上午", n: "佛牙寺", ic: "🛕" },
        { k: "上午", n: "參觀 SIT 新加坡理工大學", key: 1, ic: "🎓" },
        { k: "下午", n: "海洋生態館", s: 1, ic: "🐠" },
        { k: "下午", n: "濱海灣花園（含花穹館、雲霧林館）", s: 1, note: "侏儸紀特展", ic: "🌿" },
        { k: "晚上", t: "19:45", n: "天空樹燈光秀", ic: "✨" }],
      lunch: [{ n: "韓式燒烤餐", note: "分 3–4 間" }], dinner: [{ n: "濱海灣美食中心" }, { n: "發現金 20 坡幣／人", cash: 20 }] },
    { d: "2027-01-17", w: "日", title: "全天城市探索・學生競賽", bus: false, red: 1,
      it: [{ k: "全天", n: "城市探索", s: 1, note: "★ 一日地鐵票", ic: "🚇" },
        { k: "全天", n: "學生競賽", ic: "🏆" },
        { k: "晚上", t: "20:00", n: "濱海灣金沙 夜間燈光水舞秀", ic: "⛲" }],
      warn: "今日全天不用旅遊巴士（搭地鐵）",
      lunch: [{ n: "發現金 20 坡幣／人", cash: 20 }], dinner: [{ n: "發現金 20 坡幣／人", cash: 20 }] },
    { d: "2027-01-18", w: "一", title: "環球影城・老巴剎夜市", bus: true,
      it: [{ k: "全天", n: "環球影城", s: 1, ic: "🎢" },
        { k: "晚上", n: "老巴剎夜市", ic: "🏮" }],
      lunch: [{ n: "電子餐券 20 坡幣／人", cash: 20, ticket: 1 }], dinner: [{ n: "發現金 20 坡幣／人", cash: 20 }] },
    { d: "2027-01-19", w: "二", title: "星耀樟宜・返程", bus: true,
      fl: { dir: "回程", from: "新加坡樟宜機場", to: "桃園機場", list: [{ no: "CI754", dep: "14:25", arr: "19:05", note: "166 人" }, { no: "JX771", dep: "14:45", arr: "19:25", note: "145 人" }] },
      it: [{ k: "上午", n: "星耀樟宜", ic: "💎" }, { k: "上午", n: "辦理登機手續", ic: "🧳" }, { k: "下午", n: "樟宜機場 ✈ 桃園機場", ic: "✈️" }],
      lunch: [{ n: "機上套餐" }, { n: "＋發現金 20 坡幣／人", cash: 20 }], dinner: [{ n: "回家 🏠" }] }
  ];
  var KS = ["上午", "全天", "下午", "晚上"], KIC = { 上午: "🌅", 全天: "🗓️", 下午: "☀️", 晚上: "🌙" };
  var ui = { day: -1, view: "day", open: {} }, ROLE = "", CTX = null;
  function today() { var n = new Date(); return n.getFullYear() + "-" + ("0" + (n.getMonth() + 1)).slice(-2) + "-" + ("0" + n.getDate()).slice(-2); }
  function md(d) { var p = d.split("-"); return +p[1] + "/" + +p[2]; }
  function myCls() {
    if (ROLE === "student") { var m = CTX && CTX.me && CTX.me(); return m ? m.cls || (KC.team(m.team) || {}).cls || "" : ""; }
    if (ROLE === "teacher") { try { return localStorage.getItem("kcg9cls") || ""; } catch (e) { return ""; } }
    return "";
  }
  function defDay() { var t = today(); for (var i = 0; i < DAYS.length; i++) if (DAYS[i].d === t) return i; return 0; }
  function countdown() {
    var t0 = new Date(today() + "T00:00:00"), s = new Date(DAYS[0].d + "T00:00:00"), e = new Date(DAYS[5].d + "T00:00:00"), n = Math.round((s - t0) / 864e5);
    if (n > 0) return "✈️ 距離出發還有 <b>" + n + "</b> 天";
    if (t0 <= e) return "🇸🇬 行程進行中：今天是 <b>第 " + (Math.round((t0 - s) / 864e5) + 1) + " 天</b>";
    return "🏠 行程已結束";
  }
  function flight(f, cls) {
    return '<div class="tpfl"><div class="tpflh">✈️ ' + f.dir + "班機　<small>" + E(f.from) + " → " + E(f.to) + "</small></div>" + f.list.map(function (x) {
      var mine = cls && x.cls && x.cls.indexOf(cls) >= 0;
      return '<div class="tpf' + (mine ? " mine" : "") + '"><b class="tpfno">' + x.no + '</b><span class="tpft">' + x.dep + " 起飛 → " + x.arr + " 抵達</span>" + (x.label ? '<span class="tpfc">' + x.label + "</span>" : "") + (x.note ? '<span class="tpfc">' + E(x.note) + "</span>" : "") + (mine ? '<span class="tpme">你的班機</span>' : "") + "</div>";
    }).join("") + (f.dir === "去程" ? "" : '<p class="mut" style="margin:4px 0 0;font-size:12px">回程各班搭乘的班機請依行政公告。</p>') + "</div>";
  }
  function meal(lbl, ic, arr, extra) {
    return '<div class="tpm"><div class="tpml">' + ic + " " + lbl + "</div>" + arr.map(function (x) { return '<div class="tpmi' + (x.cash ? " cash" : "") + '">' + (x.cash ? "💵 " : "") + E(x.n) + (x.note ? ' <small class="mut">（' + E(x.note) + "）</small>" : "") + "</div>"; }).join("") + (extra || "") + "</div>";
  }
  function item(x, di, i) {
    var id = di + "-" + i, op = ui.open[id];
    return '<li class="tpi' + (x.key ? " key" : "") + (x.head ? " head" : "") + '">' + (x.t ? '<span class="tptm">' + E(x.t) + "</span>" : "") + '<span class="tpic">' + (x.ic || "📍") + "</span>" +
      '<span class="tpn">' + E(x.n) + (x.s ? ' <span class="tps" title="含門票">★ 含門票</span>' : "") + (x.pass ? ' <span class="tpp">途經</span>' : "") + (x.key ? ' <span class="tpk">重點</span>' : "") +
      (x.note ? '<br><small class="' + (x.hl ? "tphl" : "mut") + '">' + E(x.note) + "</small>" : "") + "</span></li>";
  }
  function dayCard(di) {
    var D = DAYS[di], cls = myCls(), isT = D.d === today();
    var groups = KS.map(function (k) { var L = []; D.it.forEach(function (x, i) { if (x.k === k) L.push(item(x, di, i)); }); return L.length ? '<div class="tpg"><div class="tpgk">' + KIC[k] + " " + k + '</div><ul class="tpul">' + L.join("") + "</ul></div>" : ""; }).join("");
    return '<div class="card tpday"><div class="tphd"><div><div class="tpdn">第 ' + (di + 1) + " 天　" + md(D.d) + "（" + D.w + "）" + (isT ? ' <span class="tptoday">今天</span>' : "") + '</div><div class="tpdt">' + E(D.title) + "</div></div>" +
      '<div class="tpnav"><button class="sm sec" data-do="tpGo" data-i="' + (di - 1) + '"' + (di ? "" : " disabled") + '>‹ 前一天</button><button class="sm sec" data-do="tpGo" data-i="' + (di + 1) + '"' + (di < 5 ? "" : " disabled") + ">後一天 ›</button></div></div>" +
      (D.warn ? '<div class="tpwarn">⚠️ ' + E(D.warn) + "</div>" : "") + (D.fl ? flight(D.fl, cls) : "") +
      '<div class="tpbody"><div class="tptl">' + groups + '</div><div class="tpmeals">' + meal("午餐", "🍱", D.lunch, D.snack ? '<div class="tpmi"><small class="mut">點心：</small>' + E(D.snack) + "</div>" : "") + meal("晚餐", "🍽️", D.dinner) +
      '<div class="tpm"><div class="tpml">🚌 交通</div><div class="tpmi">' + (D.bus ? "旅遊巴士" : "地鐵（一日地鐵票）") + "</div></div></div></div></div>";
  }
  function overview() {
    var cls = myCls();
    return '<div class="card"><h3 style="margin-top:0">📋 6 天行程總覽</h3><p class="mut" style="margin:0 0 6px">點任一天可看詳細行程。</p><div class="scroll"><table class="gt tpov"><tr><th>日期</th><th>行程（★含門票）</th><th>午餐</th><th>晚餐</th></tr>' +
      DAYS.map(function (D, i) {
        return '<tr data-do="tpGo" data-i="' + i + '" class="' + (D.d === today() ? "tdy" : "") + '"><td><b>第 ' + (i + 1) + " 天</b><br>" + md(D.d) + "（" + D.w + "）</td><td>" +
          KS.map(function (k) { var L = D.it.filter(function (x) { return x.k === k && !x.head; }); return L.length ? "<div><small class=\"mut\">" + k + "</small> " + L.map(function (x) { return (x.t ? "<b>" + E(x.t) + "</b> " : "") + (x.s ? "★" : "") + E(x.n) + (x.pass ? "（途經）" : ""); }).join("、") + "</div>" : ""; }).join("") +
          (D.warn ? '<div style="color:var(--no)">* ' + E(D.warn) + "</div>" : "") + (D.fl ? "<div><small class=\"mut\">班機</small> " + D.fl.list.map(function (x) { return (cls && x.cls && x.cls.indexOf(cls) >= 0 ? "<b>👉 " : "") + x.no + " " + x.dep + "/" + x.arr + (x.label ? " " + x.label : "") + (x.note ? " " + E(x.note) : "") + (cls && x.cls && x.cls.indexOf(cls) >= 0 ? "</b>" : ""); }).join("；") + "</div>" : "") + "</td>" +
          "<td>" + D.lunch.map(function (x) { return E(x.n); }).join("<br>") + (D.snack ? "<br><small class=\"mut\">點心：" + E(D.snack) + "</small>" : "") + "</td><td>" + D.dinner.map(function (x) { return E(x.n) + (x.note ? "<br><small class=\"mut\">" + E(x.note) + "</small>" : ""); }).join("<br>") + "</td></tr>";
      }).join("") + "</table></div></div>";
  }
  function mealsView() {
    var cash = [];
    DAYS.forEach(function (D, i) { [["午餐", D.lunch], ["晚餐", D.dinner]].forEach(function (m) { m[1].forEach(function (x) { if (x.cash && !x.nolist) cash.push("第 " + (i + 1) + " 天（" + md(D.d) + "）" + m[0] + "：" + x.n); }); }); });
    return '<div class="card"><h3 style="margin-top:0">🍽️ 6 天餐食一覽</h3><div class="tpmg">' + DAYS.map(function (D, i) {
      return '<div class="tpmc" data-do="tpGo" data-i="' + i + '"><div class="tpdn">第 ' + (i + 1) + " 天　" + md(D.d) + "（" + D.w + "）</div>" + meal("午餐", "🍱", D.lunch, D.snack ? '<div class="tpmi"><small class="mut">點心：</small>' + E(D.snack) + "</div>" : "") + meal("晚餐", "🍽️", D.dinner) + "</div>";
    }).join("") + '</div></div><div class="card"><h3 style="margin-top:0">💵 自理餐（發現金／電子餐券）提醒</h3><p class="mut" style="margin:0 0 6px">以下餐次由學校發給現金或電子餐券，請同學自行用餐、妥善保管。</p><ul style="margin:0;padding-left:20px;line-height:1.9">' + cash.map(function (c) { return "<li>" + E(c) + "</li>"; }).join("") + "<li>第 2 天（1/15）午餐：學校午餐或發現金（依交流學校安排）</li></ul></div>";
  }
  function view() {
    if (ui.day < 0) ui.day = defDay();
    var cls = myCls(), seg = [["day", "📅 每日行程"], ["all", "📋 6 天總覽"], ["meal", "🍽️ 餐食"]];
    var h = '<div class="card tptop"><h3 style="margin:0">🗓️ ' + TITLE + '</h3><p class="mut" style="margin:2px 0 8px;font-size:12px">' + VER + "　★＝含門票　<span style=\"color:#2d5bd7\">●</span>＝重點活動" + (cls ? "　👉 已標出 " + E(cls) + " 班的班機" : "") + '</p><div class="tpcd">' + countdown() + "</div>" +
      '<div class="seg" style="margin-top:8px">' + seg.map(function (x) { return '<button class="' + (ui.view === x[0] ? "on s2" : "") + '" data-do="tpView" data-v="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>" +
      (ui.view === "day" ? '<div class="tpdays">' + DAYS.map(function (D, i) { return '<button class="tpdb' + (ui.day === i ? " on" : "") + (D.d === today() ? " tdy" : "") + '" data-do="tpGo" data-i="' + i + '"><b>第 ' + (i + 1) + " 天</b><span>" + md(D.d) + "（" + D.w + "）</span></button>"; }).join("") + "</div>" : "") + "</div>";
    return h + (ui.view === "day" ? dayCard(ui.day) : ui.view === "all" ? overview() : mealsView());
  }
  function css() {
    if (document.getElementById("tpcss")) return; var st = document.createElement("style"); st.id = "tpcss";
    st.textContent = ".tpcd{display:inline-block;background:var(--wnb);color:var(--wn);border-radius:99px;padding:4px 14px;font-size:14px}" +
      ".tpdays{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:10px}.tpdb{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:8px 4px;cursor:pointer;font:inherit;display:flex;flex-direction:column;align-items:center;gap:2px}.tpdb span{font-size:12px;color:var(--mut)}.tpdb.on{background:var(--ac);border-color:var(--ac);color:#fff}.tpdb.on span{color:#fff}.tpdb.tdy{box-shadow:0 0 0 2px #e0a800}" +
      "@media(max-width:600px){.tpdays{grid-template-columns:repeat(3,1fr)}}" +
      ".tphd{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap}.tpdn{font-weight:700;font-size:17px}.tpdt{color:var(--mut);margin-top:2px}.tpnav{display:flex;gap:6px}.tptoday{background:#e0a800;color:#fff;border-radius:99px;font-size:12px;padding:1px 8px;vertical-align:middle}" +
      ".tpwarn{margin:10px 0 0;padding:8px 12px;border-radius:10px;background:var(--nob);color:var(--no);font-weight:600}" +
      ".tpfl{margin:10px 0 0;border:1px solid var(--line);border-radius:12px;padding:8px 12px}.tpflh{font-weight:700;margin-bottom:4px}.tpflh small{font-weight:400;color:var(--mut)}.tpf{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:5px 0;border-top:1px dashed var(--line)}.tpf:first-of-type{border-top:0}.tpfno{font-size:16px;min-width:64px}.tpfc{font-size:12px;background:rgba(0,0,0,.06);border-radius:99px;padding:1px 8px}.tpf.mine{background:var(--okb);border-radius:8px;padding:5px 8px}.tpme{background:var(--ok);color:#fff;border-radius:99px;font-size:12px;padding:1px 8px}" +
      ".tpbody{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:14px;margin-top:12px}@media(max-width:700px){.tpbody{grid-template-columns:1fr}}" +
      ".tpg{margin-bottom:10px}.tpgk{font-weight:700;color:var(--ac);margin-bottom:4px}.tpul{list-style:none;margin:0;padding:0 0 0 14px;border-left:3px solid var(--line)}.tpi{position:relative;display:flex;align-items:flex-start;gap:8px;padding:6px 0 6px 6px}.tpi:before{content:'';position:absolute;left:-21px;top:13px;width:11px;height:11px;border-radius:50%;background:var(--card);border:2px solid var(--ac)}.tpi.key:before{background:#2d5bd7;border-color:#2d5bd7}.tpi.key .tpn{color:#2d5bd7;font-weight:700}.tpi.head .tpn{font-weight:700}.tpic{font-size:18px;line-height:1.3}.tpn{line-height:1.5}" +
      ".tptm{flex:0 0 auto;background:var(--ac);color:#fff;border-radius:8px;padding:1px 7px;font-size:13px;font-weight:700;margin-top:2px}.tps{font-size:11px;color:#b8860b;border:1px solid #e0c060;border-radius:99px;padding:0 6px;white-space:nowrap}.tpp{font-size:11px;color:var(--mut);border:1px solid var(--line);border-radius:99px;padding:0 6px}.tpk{font-size:11px;color:#fff;background:#2d5bd7;border-radius:99px;padding:0 6px}.tphl{color:var(--no);font-weight:700}" +
      ".tpmeals{display:flex;flex-direction:column;gap:8px}.tpm{border:1px solid var(--line);border-radius:12px;padding:8px 12px;background:rgba(0,0,0,.02)}.tpml{font-weight:700;margin-bottom:2px}.tpmi{line-height:1.7}.tpmi.cash{color:var(--wn);font-weight:600}" +
      ".tpov tr[data-do]{cursor:pointer}.tpov tr.tdy td{background:var(--wnb)}.tpov td{vertical-align:top;line-height:1.6}" +
      ".tpmg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}.tpmc{border:1px solid var(--line);border-radius:12px;padding:10px;cursor:pointer;display:flex;flex-direction:column;gap:6px}.tpmc .tpdn{font-size:15px}";
    document.head.appendChild(st);
  }
  function mount(role, ctx) {
    ROLE = role; CTX = ctx; css();
    var T = ctx.TABS, j = 1; T.forEach(function (t, x) { if (t[0] === "hub" || t[0] === "home") j = x + 1; });
    T.splice(j, 0, ["g9trip", "🗓️ 行程表"]); ctx.V.g9trip = view;
    ctx.H.tpGo = function (d) { var i = +d.i; if (i < 0 || i > 5) return; ui.day = i; ui.view = "day"; ctx.render(); window.scrollTo({ top: 0, behavior: "smooth" }); };
    ctx.H.tpView = function (d) { ui.view = d.v; ctx.render(); };
  }
  return { enabled: true, mount: mount, DAYS: DAYS, dayLabel: function (n) { var D = DAYS[n - 1]; return D ? md(D.d) + "（" + D.w + "）" : ""; } };
})();
