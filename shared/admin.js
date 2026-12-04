/* 行政後台端 */
(function () {
  var E = KC.esc, cfg = KC.cfg, S, tab = "hub", H = {}, app = document.getElementById("app"), sel = null;
  function $(i) { return document.getElementById(i); }
  function badge(t, c) { return '<span class="b ' + c + '">' + t + "</span>"; }
  function teamName(id) { var t = KC.team(id); return t ? E(t.name) : '<span class="mut">未編組</span>'; }
  function sync() { S = KC.reload(); S.scores = S.scores || []; }

  var TABS = [["home", "總覽"], ["roster", "學員名單"], ["signup", "報名管理"], ["teams", cfg.unit + "管理"], ["leave", "請假審核"]]
    .concat(cfg.score ? [["score", "加扣分與成績"]] : []).concat(KC.id === "g10" ? [] : [["notice", "公告"]]).concat([["sys", "系統設定"]]);   /* G10：公告改在首頁「訊息公告」發布 */

  var G10 = KC.id === "g10", tlS = "", tlQ = "", ATTN = G10 ? "行前訓練管理" : "活動點名";
  function pendingLeaves() { return S.leaves.filter(function (l) { return l.status === "pending" && (!G10 || l.img); }); }

  var V = {};
  V.home = function () {
    var signed = KC.signed().length, teamed = KC.signed().filter(function (s) { return s.team; }).length;
    return '<div class="grid">' +
      [["名單人數", S.students.length], ["已報名", signed], ["已編組", teamed], ["點名場次", S.sessions.length], [(function () { var np = G10 ? S.leaves.filter(function (l) { return l.status === "pending" && !l.img; }).length : 0; return "待審請假" + (np ? "（其中待上傳紙本 " + np + "）" : ""); })(), S.leaves.filter(function (l) { return l.status === "pending"; }).length]]
        .map(function (x) { return '<div class="stat"><b>' + x[1] + "</b><span>" + x[0] + "</span></div>"; }).join("") + "</div>" +
      '<div class="card" style="margin-top:12px"><h3>建議流程</h3><p class="mut">① 於「學員名單」匯入學生 → ② 「報名管理」開放報名 → ③ 「' + cfg.unit +
      '管理」自動編組 → ④ 「系統設定」→「' + ATTN + '」建立場次，教師端即可點名 → ⑤ 學生於學生端提出請假，由「請假審核」處理。</p></div>';
  };
  V.roster = function () {
    var rows = S.students.map(function (s) {
      return "<tr><td>" + E(s.cls) + "</td><td>" + E(s.id) + "</td><td>" + E(s.name) + "</td><td>" + teamName(s.team) + "</td><td>" + (KC.roleLabel(s) ? badge(KC.roleLabel(s), "ok") : "") + "</td><td>" + (s.signup ? badge("已報名", "ok") : badge("未報名", "gr")) +
        '</td><td><button class="sm dng" data-do="delStu" data-id="' + E(s.id) + '">刪除</button></td></tr>';
    }).join("");
    return '<div class="card"><h3>批次匯入</h3><p class="mut">每行一位，格式：班級,學號,姓名（可直接從 Excel 複製貼上，欄位以逗號或 Tab 分隔）。學號重複者會更新。</p>' +
      '<textarea id="imp" placeholder="701,70101,王小明&#10;701,70102,李小華"></textarea><div class="row"><button class="pri" data-do="imp">匯入</button>' +
      '<button class="sec" data-do="expRoster">匯出名單 CSV</button></div></div>' +
      '<div class="card"><h3>名單（' + S.students.length + '）</h3><div class="scroll"><table><tr><th>班級</th><th>學號</th><th>姓名</th><th>' + cfg.unit + '</th><th>幹部</th><th>報名</th><th></th></tr>' +
      (rows || '<tr><td colspan="7" class="mut">尚無名單</td></tr>') + "</table></div></div>";
  };
  V.signup = function () {
    var st = S.settings, fields = cfg.fields;
    var rows = KC.signed().map(function (s) {
      return "<tr><td>" + E(s.cls) + "</td><td>" + E(s.name) + "</td>" + fields.map(function (f) { return "<td>" + E((s.signup.data || {})[f[0]] || "") + "</td>"; }).join("") +
        '<td><button class="sm dng" data-do="unsign" data-id="' + E(s.id) + '">取消</button></td></tr>';
    }).join("");
    return '<div class="card"><h3>報名設定</h3><div class="row"><label style="margin:0"><input type="checkbox" id="op"' + (st.open ? " checked" : "") + "> 開放報名</label></div>" +
      '<div class="row"><label style="margin:0">截止日期 <input type="date" id="dl" value="' + E(st.deadline) + '"></label>' +
      '<label style="margin:0">名額上限（0＝不限） <input type="number" id="qt" min="0" value="' + (st.quota || 0) + '" style="width:90px"></label></div>' +
      '<button class="pri" data-do="saveSet">儲存</button></div>' +
      '<div class="card"><h3>已報名（' + KC.signed().length + "）</h3>" + '<div class="row"><button class="sec" data-do="expSignup">匯出報名 CSV</button></div>' +
      '<div class="scroll"><table><tr><th>班級</th><th>姓名</th>' + fields.map(function (f) { return "<th>" + E(f[1]) + "</th>"; }).join("") + "<th></th></tr>" +
      (rows || '<tr><td colspan="9" class="mut">尚無報名</td></tr>') + "</table></div></div>";
  };
  V.teams = function () {
    var names = cfg.teamNames;
    var opts = function (cur) { return '<option value="">未編組</option>' + S.teams.map(function (t) { return '<option value="' + t.id + '"' + (t.id === cur ? " selected" : "") + ">" + E(t.name) + "</option>"; }).join(""); };
    var rows = KC.signed().map(function (s) {
      var rk = KC.roleKey(s);
      return "<tr><td>" + E(s.cls) + "</td><td>" + E(s.name) + '</td><td><select data-do="setTeam" data-id="' + E(s.id) + '">' + opts(s.team) + "</select></td><td>" +
        (s.team ? '<select data-do="setRole" data-id="' + E(s.id) + '"><option value="">（無幹部職務）</option>' + KC.ROLES.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === rk ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select>" : "") + "</td></tr>";
    }).join("");
    var sum = S.teams.map(function (t) {
      var n = KC.signed().filter(function (s) { return s.team === t.id; }).length, rm = KC.roleMap(t);
      return "<tr><td>" + E(t.name) + "</td><td>" + n + "</td><td>" + KC.ROLES.map(function (x) { var p = KC.student(rm[x[0]]); return x[1] + "：" + (p ? E(p.name) : '<span class="mut">未設</span>'); }).join("　") + "</td></tr>";
    }).join("");
    return '<div class="card"><h3>自動編組</h3><p class="mut">將已報名學生依班級穿插平均分入各' + cfg.unit + "，會覆蓋目前編組。</p>" +
      (names ? '<p class="mut">本活動固定為：' + names.join("、") + "</p>" : '<div class="row"><label style="margin:0">' + cfg.unit + '數 <input type="number" id="tn" min="1" value="' + Math.max(1, Math.ceil(KC.signed().length / 8)) + '" style="width:90px"></label></div>') +
      '<div class="row"><button class="pri" data-do="auto">自動編組</button><button class="sec" data-do="expTeams">匯出編組 CSV</button></div></div>' +
      '<div class="card"><h3>' + cfg.unit + "一覽</h3><table><tr><th>名稱</th><th>人數</th><th>幹部</th></tr>" + (sum || '<tr><td colspan="3" class="mut">尚未編組</td></tr>') + "</table></div>" +
      '<div class="card"><h3>手動調整</h3><div class="scroll"><table><tr><th>班級</th><th>姓名</th><th>' + cfg.unit + "</th><th>幹部職務</th></tr>" + (rows || '<tr><td colspan="4" class="mut">尚無已報名學生</td></tr>') + "</table></div></div>";
  };
  function tlPanel() {
    var x = tlS && S.sessions.filter(function (y) { return y.id === tlS; })[0]; if (!x) return "";
    var m = S.att["tl:" + tlS] || {}, ids = Object.keys(m);
    var cur = ids.map(function (id) { var s = KC.student(id) || { name: id, cls: "" }; return "<tr><td>" + E(s.cls) + " " + E(s.name) + "</td><td>" + E(KC.team(s.team) ? KC.team(s.team).name : "") + "</td><td>" + E(m[id].note || "") + '</td><td><button class="sm dng" data-do="tlDel" data-id="' + E(id) + '">取消</button></td></tr>'; }).join("");
    var q = tlQ.toLowerCase(), res = q ? KC.signed().filter(function (s) { return (s.name + s.cls + s.id).toLowerCase().indexOf(q) >= 0 && !m[s.id]; }).slice(0, 30) : [];
    return '<div class="card"><h3>臨時請假設定：' + E(x.date) + " " + E(x.title) + '</h3><p class="mut" style="margin:0">設定後，學生端與教師端名單會同步顯示「請假」；教師若另行點名，以教師點名為準。</p>' +
      '<div class="row"><input id="tl_q" placeholder="輸入姓名／班級／學號搜尋" value="' + E(tlQ) + '"><button class="pri" data-do="tlQ">搜尋</button></div>' +
      (q ? '<div class="scroll"><table>' + (res.map(function (s) { return "<tr><td>" + E(s.cls) + " " + E(s.name) + "</td><td>" + E(KC.team(s.team) ? KC.team(s.team).name : "") + '</td><td><button class="sm pri" data-do="tlSet" data-id="' + E(s.id) + '">設為請假</button></td></tr>'; }).join("") || '<tr><td class="mut">找不到符合的學生</td></tr>') + "</table></div>" : "") +
      "<h4>本場次臨時請假（" + ids.length + '）</h4><div class="scroll"><table><tr><th>學生</th><th>小隊</th><th>原因</th><th></th></tr>' + (cur || '<tr><td colspan="4" class="mut">尚無</td></tr>') + "</table></div></div>";
  }
  var editS = "";
  V.att = function () {
    var list = S.sessions.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).map(function (x) {
      var st = KC.signed(), cnt = { 出席: 0, 遲到: 0, 請假: 0, 缺席: 0, "": 0 };
      st.forEach(function (s) { cnt[KC.statusFor(x, s)]++; });
      if (editS === x.id) return '<tr><td><input type="date" id="es_d" value="' + E(x.date) + '"></td><td><input id="es_t" value="' + E(x.title) + '" style="min-width:120px"></td><td class="mut">編輯中</td><td><button class="sm pri" data-do="svSess" data-id="' + x.id + '">儲存</button> <button class="sm sec" data-do="edSess" data-id="">取消</button></td></tr>';
      return "<tr><td>" + E(x.date) + "</td><td>" + E(x.title) + "</td><td>" + cnt["出席"] + "／" + cnt["遲到"] + "／" + cnt["請假"] + "／" + cnt["缺席"] + "／" + cnt[""] +
        '</td><td><button class="sm pri" data-do="edSess" data-id="' + x.id + '">編輯</button> <button class="sm sec" data-do="expAtt" data-id="' + x.id + '">匯出</button> <button class="sm sec" data-do="tlOpen" data-id="' + x.id + '">臨時請假</button> <button class="sm sec" data-do="clrSess" data-id="' + x.id + '">清空點名</button> <button class="sm dng" data-do="delSess" data-id="' + x.id + '">刪除</button></td></tr>';
    }).join("");
    var pre = cfg.sessions.map(function (t) { return '<button class="sm sec" data-do="preset" data-t="' + E(t) + '">' + E(t) + "</button>"; }).join(" ");
    return '<div class="card"><h3>場次（出席／遲到／請假／缺席／未點）</h3><div class="scroll"><table><tr><th>日期</th><th>場次</th><th>統計</th><th></th></tr>' + (list || '<tr><td colspan="4" class="mut">尚無場次</td></tr>') + "</table></div>" +
      '<p class="mut">點名由教師端進行；已核准的請假與臨時請假會自動帶入「請假」。</p></div>' +
      '<details class="card subfold"><summary><b>＋ 建立' + (G10 ? "行前訓練" : "點名") + '場次</b> <span class="mut">（點此展開）</span></summary><div class="row"><input id="st" placeholder="場次名稱"><input type="date" id="sd" value="' + KC.today() + '"><button class="pri" data-do="addSess">建立</button></div>' +
      '<div class="row"><span class="mut">常用：</span>' + pre + "</div></details>" + tlPanel();
  };
  V.leave = function () {
    var row = function (l, act) {
      var s = KC.student(l.sid) || { name: l.sid, cls: "" };
      var c = l.status === "approved" ? badge("已核准", "ok") : l.status === "rejected" ? badge("已退回", "no") : badge("待審", "wn");
      if (G10 && l.status === "pending" && !l.img) c = badge("待學生上傳申請單", "no");
      var im = G10 && l.img ? '<button class="sm sec" data-do="lvView" data-id="' + l.id + '">看申請單</button> ' : "";
      return "<tr><td>" + E(s.cls) + " " + E(s.name) + "</td><td>" + E(l.date) + "</td><td>" + E(l.type) + "</td><td>" + E(l.reason) + (l.note ? '<div class="mut">退回：' + E(l.note) + "</div>" : "") + "</td><td>" + c + "</td><td>" + im +
        (act && (!G10 || l.img) ? '<button class="sm pri" data-do="lv" data-id="' + l.id + '" data-v="approved">核准</button> <button class="sm dng" data-do="lv" data-id="' + l.id + '" data-v="rejected">退回</button>' : "") + "</td></tr>";
    };
    var p = pendingLeaves(), all = S.leaves.slice().reverse(), np = G10 ? S.leaves.filter(function (l) { return l.status === "pending" && !l.img; }).length : 0;
    return (G10 ? '<div class="card"><p class="mut" style="margin:0">流程：學生線上申請 → 到活動組領紙本 → 家長導師簽名 → 學生上傳申請單影像 → <b>行政端核准才算請假完成</b>（該次點名自動轉為「請假」）。目前尚未上傳申請單：<b>' + np + "</b> 件。</p></div>" : "") + '<div class="card"><h3>待審請假（' + p.length + ")</h3><div class=\"scroll\"><table><tr><th>學生</th><th>日期</th><th>類別</th><th>原因</th><th>狀態</th><th></th></tr>" +
      (p.map(function (l) { return row(l, true); }).join("") || '<tr><td colspan="6" class="mut">沒有待審項目</td></tr>') + "</table></div></div>" +
      '<div class="card"><h3>全部紀錄</h3><div class="row"><button class="sec" data-do="expLeave">匯出請假 CSV</button></div><div class="scroll"><table><tr><th>學生</th><th>日期</th><th>類別</th><th>原因</th><th>狀態</th><th></th></tr>' +
      (all.map(function (l) { return row(l, false); }).join("") || '<tr><td colspan="6" class="mut">尚無紀錄</td></tr>') + "</table></div></div>";
  };
  function teamScore(tid) { return S.scores.filter(function (x) { return x.team === tid; }).reduce(function (a, x) { return a + x.pts; }, 0); }
  V.score = function () {
    var board = S.teams.map(function (t) { return { t: t, p: teamScore(t.id) }; }).sort(function (a, b) { return b.p - a.p; });
    var topt = S.teams.map(function (t) { return '<option value="' + t.id + '">' + E(t.name) + "</option>"; }).join("");
    var hist = S.scores.slice().reverse().map(function (x) {
      var t = KC.team(x.team);
      return "<tr><td>" + E(x.at) + "</td><td>" + (t ? E(t.name) : "") + "</td><td>" + E(x.reason) + "</td><td><b style=\"color:var(--" + (x.pts >= 0 ? "ok" : "no") + ')">' + (x.pts > 0 ? "+" : "") + x.pts +
        '</b></td><td><button class="sm dng" data-do="delScore" data-id="' + x.id + '">刪除</button></td></tr>';
    }).join("");
    return '<div class="card"><h3>' + cfg.unit + '成績榜</h3><table><tr><th>名次</th><th>' + cfg.unit + "</th><th>總分</th></tr>" +
      (board.map(function (b, i) { return "<tr><td>" + (i + 1) + "</td><td>" + E(b.t.name) + "</td><td><b>" + b.p + "</b></td></tr>"; }).join("") || '<tr><td colspan="3" class="mut">尚未編組</td></tr>') + "</table>" +
      '<div class="row"><button class="sec" data-do="expScore">匯出成績 CSV</button></div></div>' +
      '<div class="card"><h3>登記加扣分</h3><div class="row"><select id="sc_t">' + topt + '</select><input type="number" id="sc_p" placeholder="分數（扣分輸入負數）" style="width:170px"><input id="sc_r" placeholder="事由" style="flex:1;min-width:140px"><button class="pri" data-do="addScore">登記</button></div>' +
      '<div class="row"><span class="mut">快捷：</span>' + [["良好合作", 5], ["主動協助", 5], ["違反秩序", -5], ["遲到集合", -3]].map(function (q) { return '<button class="sm sec" data-do="quick" data-r="' + q[0] + '" data-p="' + q[1] + '">' + q[0] + " " + (q[1] > 0 ? "+" : "") + q[1] + "</button>"; }).join(" ") + "</div></div>" +
      '<div class="card"><h3>紀錄</h3><div class="scroll"><table><tr><th>時間</th><th>' + cfg.unit + "</th><th>事由</th><th>分數</th><th></th></tr>" + (hist || '<tr><td colspan="5" class="mut">尚無紀錄</td></tr>') + "</table></div></div>";
  };
  V.notice = function () {
    return '<div class="card"><h3>發布公告</h3><textarea id="nt" placeholder="公告內容（學生端與教師端都會看到）"></textarea><div class="row"><button class="pri" data-do="addNote">發布</button></div></div>' +
      '<div class="card"><h3>公告紀錄</h3>' + (S.notices.slice().reverse().map(function (n) {
        return '<div class="nt"><div class="mut">' + E(n.at) + ' <button class="sm dng" data-do="delNote" data-id="' + n.id + '">刪除</button></div>' + E(n.text) + "</div>";
      }).join("") || '<p class="mut">尚無公告</p>') + "</div>";
  };
  V.sys = function () {
    var pwc = '<div><p class="mut">學生、教師的預設密碼為' + (G10 ? "小隊代碼去掉橫線（例如 1001-1 → 10011、10A-1 → 10A1）" : "「班級＋小隊編號」（例如 1003 班第 3 小隊 → 100303）") + '。忘記密碼者可在此重設回預設。</p><div class="row"><select id="rps"><option value="">選擇學生</option>' + KC.S.students.map(function (s) { return '<option value="' + E(s.id) + '">' + E(s.cls) + " " + E(s.name) + "</option>"; }).join("") + '</select><button class="sec" data-do="pwRs">重設學生</button></div><div class="row"><select id="rpc"><option value="">班級</option>' + Object.keys(KC.S.students.reduce(function (m, s) { m[s.cls] = 1; return m; }, {})).sort().map(function (c) { return "<option>" + E(c) + "</option>"; }).join("") + '</select><select id="rpt"><option value="">小隊</option>' + KC.S.teams.map(function (t) { return '<option value="' + E(t.id) + '">' + E(t.name) + "</option>"; }).join("") + '</select><button class="sec" data-do="pwRt">重設教師</button></div></div>';
    var sec = function (id, icon, title, sum, body, cls) { var op = sysOpen[id]; return '<details class="sysSec' + (cls ? " " + cls : "") + '" data-sec="' + id + '"' + (op ? " open" : "") + '><summary><span class="ic">' + icon + '</span><span class="tt"><b>' + title + '</b><small>' + sum + '</small></span></summary><div class="sysBody">' + body + "</div></details>"; };
    if (editS || tlS) sysOpen.att = true;
    var ss = S.sessions.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }), td = KC.today(), nx = ss.filter(function (x) { return x.date >= td; })[0];
    var RP = rpList(), dOn = KC.cloud && KC.cloud.driveOn && KC.cloud.driveOn();
    var out = '<div class="card sysTop"><div class="row" style="justify-content:space-between;align-items:center"><div><h3 style="margin:0">⚙️ 系統設定</h3><span class="mut">點各項標題展開／收合</span></div><div class="row"><button class="sm sec" data-do="sysAll" data-v="1">全部展開</button><button class="sm sec" data-do="sysAll" data-v="0">全部收合</button></div></div></div>';
    if (KC.id !== "g9") out += sec("att", G10 ? "🚴" : "📋", ATTN, ss.length + " 個場次" + (nx ? "　下一次：" + E(nx.title) + " " + E(nx.date) : ""), V.att());
    if (V.crewSys) out += sec("crew", "👥", "小隊師生名單管理", V.crewSum ? V.crewSum() : "", V.crewSys());
    out += sec("rp", "🕘", "系統備份還原點", dOn ? RP.length + " / " + RPMAX + " 筆" + (RP[0] ? "　最新：" + E(RP[0].at) : "　尚未建立") : "⚠️ 需先啟用雲端硬碟", rpCard());
    out += sec("pw", "🔑", "重設密碼", "學生／教師忘記密碼時重設回預設", pwc);
    out += sec("bk", "💾", "備份檔下載與還原（JSON）", "下載整份資料檔，或用檔案還原", '<p class="mut">換裝置或清除瀏覽資料前可先下載備份檔。建議平常使用上方「系統備份還原點」。</p><div class="row"><button class="sec" data-do="bak">下載備份（JSON）</button><input type="file" id="rf" accept=".json"><button class="sec" data-do="rst">還原</button></div>' +
      (KC.mode === "cloud" && KC.localData() ? '<hr><h4>匯入單機資料</h4><p class="mut">這個瀏覽器裡有先前以單機模式輸入的資料，可以上傳到雲端（會覆蓋雲端目前資料）。</p><div class="row"><button class="sec" data-do="up">上傳到雲端</button></div>' : ""));
    out += sec("wipe", "⚠️", "危險操作", "清空所有資料", '<p class="mut">清空所有資料（名單、報名、編組、點名、請假、公告）。建議先建立還原點。</p><div class="row"><input id="cf" placeholder="輸入 RESET 以確認"><button class="dng" data-do="wipe">清空</button></div>', "danger");
    return out;
  };

  KC.bdgRole = "admin";
  function render() { sync(); app.innerHTML = KC.head("行政後台") + '<div class="wrap">' + KC.tabs(TABS, tab) + V[tab]() + "</div>"; if (window.KCQ) KCQ.post(app); if (window.KCH) KCH.post(app); }
  function done() { KC.save(); render(); }
  function csvRows(s) { return [s.cls, s.id, s.name]; }

  H.tab = function (d) { tab = d.t; render(); };
  H.logout = function () { KC.logout("admin"); };
  H.pwRs = function () { var v = document.getElementById("rps").value; if (!v) return alert("請選擇學生"); KC.pwSet(KC.pwKey("student", v), null).then(function () { alert("已重設為預設密碼"); }); };
  H.pwRt = function () { var c = document.getElementById("rpc").value, t = document.getElementById("rpt").value; if (!t || (!c && KC.id !== "g10")) return alert("請選擇" + (KC.id === "g10" ? "" : "班級與") + "小隊"); KC.pwSet(KC.pwKey("teacher", KC.id === "g10" ? t.replace("t", "") : c + "|" + t), null).then(function () { alert("已重設為預設密碼"); }); };
  H.imp = function () {
    var n = 0;
    $("imp").value.split(/\r?\n/).forEach(function (ln) {
      var p = ln.split(/[,\t，]/).map(function (x) { return x.trim(); });
      if (p.length < 3 || !p[1]) return;
      var ex = KC.student(p[1]) || S.students.filter(function (x) { return /^T\d\d-/.test(x.id) && x.name === p[2] && x.cls === p[0]; })[0];
      if (ex && ex.id !== p[1]) { var old = ex.id; ex.id = p[1]; Object.keys(S.att).forEach(function (k) { if (S.att[k][old]) { S.att[k][p[1]] = S.att[k][old]; delete S.att[k][old]; } }); S.leaves.forEach(function (l) { if (l.sid === old) l.sid = p[1]; }); }
      if (ex) { ex.cls = p[0]; ex.name = p[2]; } else S.students.push({ id: p[1], cls: p[0], name: p[2], signup: null, team: "" });
      n++;
    });
    done(); alert("已處理 " + n + " 筆");
  };
  H.delStu = function (d) { if (confirm("刪除此學生？其報名、點名紀錄會一併失效")) { S.students = S.students.filter(function (s) { return s.id !== d.id; }); done(); } };
  H.expRoster = function () { KC.csv("名單", [["班級", "學號", "姓名", cfg.unit, "幹部職務"]].concat(S.students.map(function (s) { var t = KC.team(s.team); return csvRows(s).concat([t ? t.name : "", KC.roleLabel(s)]); }))); };
  H.saveSet = function () { S.settings.open = $("op").checked; S.settings.deadline = $("dl").value; S.settings.quota = +$("qt").value || 0; done(); };
  H.unsign = function (d) { var s = KC.student(d.id); KC.setRole(s.id, ""); s.signup = null; s.team = ""; done(); };
  H.expSignup = function () {
    KC.csv("報名", [["班級", "學號", "姓名"].concat(cfg.fields.map(function (f) { return f[1]; }))].concat(KC.signed().map(function (s) { return csvRows(s).concat(cfg.fields.map(function (f) { return (s.signup.data || {})[f[0]] || ""; })); })));
  };
  H.auto = function () {
    var st = KC.signed();
    if (!st.length) return alert("尚無已報名學生");
    if (S.teams.length && !confirm("將覆蓋目前編組，確定？")) return;
    var names = cfg.teamNames, n = names ? names.length : Math.max(1, +$("tn").value || 1);
    S.teams = []; for (var i = 0; i < n; i++) S.teams.push({ id: "t" + (i + 1), name: names ? names[i] : "第" + (i + 1) + cfg.unit, leader: "" });
    st.sort(function (a, b) { return a.cls < b.cls ? -1 : a.cls > b.cls ? 1 : 0; });
    st.forEach(function (s, i) { s.team = S.teams[i % n].id; });
    S.teams.forEach(function (t) { var f = st.filter(function (s) { return s.team === t.id; })[0]; t.leader = f ? f.id : ""; t.roles = f ? { leader: f.id } : {}; });
    done();
  };
  H.setTeam = function (d, el) {
    var s = KC.student(d.id); KC.setRole(s.id, ""); s.team = el.value;
    done();
  };
  H.setRole = function (d, el) {
    var s = KC.student(d.id), t = KC.team(s.team), cur = el.value, rm = KC.roleMap(t), old = cur && KC.student(rm[cur]);
    if (old && old.id !== s.id && !confirm(old.name + " 目前是" + KC.roleLabel(old) + "，要改由 " + s.name + " 擔任嗎？")) return render();
    KC.setRole(s.id, cur); done();
  };
  H.expTeams = function () { KC.csv("編組", [["班級", "學號", "姓名", cfg.unit, "幹部職務"]].concat(KC.signed().map(function (s) { var t = KC.team(s.team); return [s.cls, s.id, s.name, t ? t.name : "", KC.roleLabel(s)]; }))); };
  H.preset = function (d) { $("st").value = d.t; };
  H.addSess = function () {
    var t = $("st").value.trim(), dt = $("sd").value;
    if (!t || !dt) return alert("請輸入場次名稱與日期");
    S.sessions.push({ id: KC.uid(), title: t, date: dt }); done();
  };
  H.edSess = function (d) { editS = d.id; render(); };
  H.svSess = function (d) {
    var x = S.sessions.filter(function (y) { return y.id === d.id; })[0], t = $("es_t").value.trim(), dt = $("es_d").value; if (!x) return;
    if (!t || !dt) return alert("場次名稱與日期不可空白");
    x.title = t; x.date = dt; editS = ""; done(); alert("已儲存，教師端與學生端會同步更新");
  };
  H.clrSess = function (d) { if (confirm("清空此場次所有學生的點名紀錄？（場次本身保留，已核准請假仍會自動帶入）")) { delete S.att[d.id]; done(); } };
  H.delSess = function (d) { if (confirm("刪除此場次與其點名紀錄？")) { S.sessions = S.sessions.filter(function (x) { return x.id !== d.id; }); delete S.att[d.id]; done(); } };
  H.expAtt = function (d) {
    var x = S.sessions.filter(function (y) { return y.id === d.id; })[0];
    KC.csv("點名_" + x.title + "_" + x.date, [["班級", "學號", "姓名", cfg.unit, "狀態"]].concat(KC.signed().map(function (s) { var t = KC.team(s.team); return [s.cls, s.id, s.name, t ? t.name : "", KC.statusFor(x, s) || "未點名"]; })));
  };
  H.lv = function (d) {
    var l = S.leaves.filter(function (x) { return x.id === d.id; })[0]; if (!l) return;
    if (G10 && d.v === "approved" && !l.img) return alert("學生尚未上傳紙本申請單，無法核准");
    if (G10 && d.v === "rejected") { var n = prompt("退回原因（選填，學生會看到）", ""); if (n === null) return; l.note = n; }
    l.status = d.v; done();
  };
  H.lvView = function (d) { var l = S.leaves.filter(function (x) { return x.id === d.id; })[0]; if (l && l.img && window.KCD) KCD.showPhoto(l.img.pid, l.img.thumb); };
  H.tlOpen = function (d) { tlS = tlS === d.id ? "" : d.id; tlQ = ""; render(); };
  H.tlQ = function () { var e = document.getElementById("tl_q"); tlQ = e ? e.value.trim() : ""; render(); };
  H.tlSet = function (d) {
    var m = S.att["tl:" + tlS] = S.att["tl:" + tlS] || {}, n = prompt("臨時請假原因（選填）", ""); if (n === null) return;
    m[d.id] = { note: n, at: new Date().toLocaleString("zh-TW", { hour12: false }) }; done();
  };
  H.tlDel = function (d) { var m = S.att["tl:" + tlS]; if (m) { delete m[d.id]; if (!Object.keys(m).length) delete S.att["tl:" + tlS]; } done(); };
  H.expLeave = function () { KC.csv("請假", [["班級", "姓名", "日期", "類別", "原因", "狀態"]].concat(S.leaves.map(function (l) { var s = KC.student(l.sid) || {}; return [s.cls, s.name, l.date, l.type, l.reason, l.status]; }))); };
  H.addScore = function () {
    var p = +$("sc_p").value, r = $("sc_r").value.trim();
    if (!$("sc_t").value || !p || !r) return alert("請選擇" + cfg.unit + "並填寫分數與事由");
    S.scores.push({ id: KC.uid(), team: $("sc_t").value, pts: p, reason: r, at: new Date().toLocaleString("zh-TW", { hour12: false }) }); done();
  };
  H.quick = function (d) { $("sc_r").value = d.r; $("sc_p").value = d.p; };
  H.delScore = function (d) { S.scores = S.scores.filter(function (x) { return x.id !== d.id; }); done(); };
  H.expScore = function () { KC.csv("成績", [[cfg.unit, "事由", "分數", "時間"]].concat(S.scores.map(function (x) { var t = KC.team(x.team); return [t ? t.name : "", x.reason, x.pts, x.at]; }))); };
  H.addNote = function () { var t = $("nt").value.trim(); if (!t) return; S.notices.push({ id: KC.uid(), text: t, at: new Date().toLocaleString("zh-TW", { hour12: false }) }); done(); };
  H.delNote = function (d) { S.notices = S.notices.filter(function (n) { return n.id !== d.id; }); done(); };
  H.pins = function () { if (!$("pa").value || !$("pt").value) return alert("通行碼不可為空"); S.settings.adminPin = $("pa").value; S.settings.teacherPin = $("pt").value; done(); alert("已儲存"); };
  /* ---------- 系統還原點：最多保留 10 筆（存在雲端硬碟），每筆可一鍵還原 ---------- */
  var RPMAX = 10, rpBusy = "", sysOpen = {};
  document.addEventListener("toggle", function (e) { var d = e.target; if (d && d.classList && d.classList.contains("sysSec")) sysOpen[d.getAttribute("data-sec")] = d.open; }, true);
  (function () { var st = document.createElement("style"); st.textContent = "details.sysSec{background:var(--card,#fff);border:1px solid var(--line,#e3e6dc);border-radius:14px;margin:0 0 10px;box-shadow:0 1px 3px rgba(0,0,0,.04)}details.sysSec>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:12px;padding:14px 16px}details.sysSec>summary::-webkit-details-marker{display:none}details.sysSec>summary::after{content:'▸';margin-left:auto;font-size:18px;color:var(--ac);transition:transform .15s}details.sysSec[open]>summary::after{transform:rotate(90deg)}details.sysSec[open]>summary{border-bottom:1px solid var(--line,#e3e6dc)}details.sysSec .ic{font-size:22px;width:30px;text-align:center}details.sysSec .tt{display:flex;flex-direction:column}details.sysSec .tt small{color:var(--mut,#777);font-size:12.5px;margin-top:2px}details.sysSec .sysBody{padding:12px 14px}details.sysSec .sysBody .card{box-shadow:none;border:1px solid var(--line,#e3e6dc)}details.sysSec.danger>summary b{color:#b3261e}details.subfold>summary{cursor:pointer}"; document.head.appendChild(st); })();
  H.sysAll = function (d) { ["att", "crew", "rp", "pw", "bk", "wipe"].forEach(function (k) { sysOpen[k] = d.v === "1"; }); [].forEach.call(document.querySelectorAll("details.sysSec"), function (x) { x.open = d.v === "1"; }); };
  function rpList() { return ((S.settings || {}).restorePts || []).slice(); }
  function rpCard() {
    var L = rpList(), ok = KC.cloud && KC.cloud.rpPut && KC.cloud.driveOn && KC.cloud.driveOn();
    var kb = function (n) { return n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; };
    var rows = L.map(function (r, i) {
      return "<tr><td>" + (i + 1) + "</td><td>" + E(r.at) + "</td><td>" + E(r.label || "") + '</td><td class="mut">' + E(r.stat || "") + '</td><td class="mut">' + kb(r.size || 0) + '</td><td style="white-space:nowrap"><button class="sm pri" data-do="rpGo" data-id="' + E(r.id) + '"' + (rpBusy ? " disabled" : "") + '>↩️ 一鍵還原</button> <button class="sm dng" data-do="rpDel" data-id="' + E(r.id) + '"' + (rpBusy ? " disabled" : "") + ">刪除</button></td></tr>";
    }).join("");
    return '<div><p class="mut" style="margin:0">把目前整個系統的資料（名單、編組、點名、請假、檢核、成績、訊息、設定…）存成一個還原點，保留最近 ' + RPMAX + ' 筆，超過時自動刪除最舊的一筆。按「一鍵還原」會把系統恢復成該次的紀錄；還原前系統會先自動再存一筆「還原前自動備份」，還原錯了可以再還原回來。<br>照片、影片等上傳檔案不會被刪除或改動。還原點檔案存在您的 Google 雲端硬碟「菁英活動系統備份 / ' + E(KC.driveTop ? KC.driveTop() : KC.id) + ' / ' + E((KC.driveTop ? KC.driveTop() : KC.id).replace(/環臺$|教育旅行$/, "")) + '系統還原點」資料夾。</p>' +
      (ok ? '<div class="row" style="margin-top:8px"><input id="rp_l" placeholder="備註（選填，例如：編組完成、第3次訓練後）" style="flex:1;min-width:200px"><button class="pri" data-do="rpNew"' + (rpBusy ? " disabled" : "") + '>＋ 建立還原點</button></div>' : '<p style="color:var(--no);margin:8px 0 0">⚠️ 需要先到「☁️ 雲端備份」啟用「上傳檔案改存 Google 雲端硬碟」，才能建立還原點。</p>') +
      (rpBusy ? '<p style="margin:6px 0 0"><b>⏳ ' + E(rpBusy) + "，請稍候，不要關閉頁面…</b></p>" : "") +
      '<div class="scroll" style="margin-top:8px"><table><tr><th>#</th><th>建立時間</th><th>備註</th><th>內容</th><th>大小</th><th></th></tr>' + (rows || '<tr><td colspan="6" class="mut">尚無還原點</td></tr>') + "</table></div></div>";
  }
  function rpStat(o) { var n = function (a) { return (a || []).length; }; return "學生 " + n(o.students) + "、" + cfg.unit + " " + n(o.teams) + "、場次 " + n(o.sessions) + "、請假 " + n(o.leaves); }
  function rpMake(label) {
    sync(); var json = JSON.stringify(S), at = new Date().toLocaleString("zh-TW", { hour12: false }), name = "系統還原點 " + at.replace(/[\/:]/g, "-");
    return KC.cloud.rpPut(json, name).then(function (r) {
      sync(); var L = rpList(); L.unshift({ id: r.id, at: at, label: label || "", size: r.size, stat: rpStat(S) });
      var drop = L.slice(RPMAX); S.settings.restorePts = L.slice(0, RPMAX); done();
      drop.forEach(function (x) { KC.cloud.driveDel(x.id); });
    });
  }
  function rpRun(msg, p) { rpBusy = msg; render(); return p().then(function (v) { rpBusy = ""; render(); return v; }, function (e) { rpBusy = ""; render(); alert("失敗：" + (e && e.message || e)); throw e; }); }
  H.rpNew = function () { var l = ($("rp_l") || {}).value || ""; rpRun("正在建立還原點", function () { return rpMake(l.trim()); }).then(function () { alert("✅ 還原點已建立"); }, function () {}); };
  H.rpDel = function (d) {
    var r = rpList().filter(function (x) { return x.id === d.id; })[0]; if (!r || !confirm("刪除 " + r.at + " 的還原點？\n（檔案會移到雲端硬碟垃圾桶，30 天內可救回）")) return;
    S.settings.restorePts = rpList().filter(function (x) { return x.id !== d.id; }); done(); KC.cloud.driveDel(d.id);
  };
  H.rpGo = function (d) {
    var r = rpList().filter(function (x) { return x.id === d.id; })[0]; if (!r) return;
    if (!confirm("確定要把整個系統恢復成「" + r.at + (r.label ? "（" + r.label + "）" : "") + "」的紀錄嗎？\n\n・這個時間點之後新增或修改的資料（點名、請假、檢核、訊息…）都會回到當時的狀態。\n・還原前會先自動存一筆「還原前自動備份」，需要時可以再還原回來。\n・所有老師、學生的畫面會同步變更。")) return;
    rpRun("正在還原", function () {
      return KC.cloud.rpGet(r.id).then(function (txt) {
        var o = JSON.parse(txt); if (!o || !o.students || !o.settings) throw new Error("還原點內容不完整");
        return rpMake("還原前自動備份（還原到 " + r.at + " 之前）").then(function () {
          sync(); var cur = S.settings || {};
          o.settings = Object.assign({}, o.settings, { drive: cur.drive, restorePts: cur.restorePts, tabOrder: cur.tabOrder });
          KC.S = o; done();
        });
      });
    }).then(function () { alert("✅ 已恢復成 " + r.at + " 的紀錄"); }, function () {});
  };
  H.bak = function () {
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" }));
    a.download = KC.id + "_backup_" + KC.today() + ".json"; a.click();
  };
  H.rst = function () {
    var f = $("rf").files[0]; if (!f) return alert("請先選擇備份檔");
    var r = new FileReader();
    r.onload = function () { try { var o = JSON.parse(r.result); if (!o.students || !o.settings) throw 0; if (!confirm("將覆蓋目前所有資料，確定？\n（雲端硬碟設定與還原點清單會保留）")) return; sync(); KC.S = keepSys(o); done(); } catch (e) { alert("備份檔格式不正確"); } };
    r.readAsText(f);
  };
  H.up = function () { var o = KC.localData(); if (!o || !confirm("將以此瀏覽器的單機資料覆蓋雲端，確定？")) return; KC.S = o; done(); alert("已上傳"); };
  function keepSys(o) { var cur = S.settings || {}; o.settings = Object.assign({}, o.settings, { drive: cur.drive, restorePts: cur.restorePts, tabOrder: cur.tabOrder }); return o; }
  H.wipe = function () {
    if ($("cf").value !== "RESET") return alert("請輸入 RESET");
    var on = KC.cloud && KC.cloud.rpPut && KC.cloud.driveOn && KC.cloud.driveOn();
    if (!confirm("確定要清空所有資料嗎？\n\n" + (on ? "・清空前會先自動建立一筆「清空前自動備份」還原點，需要時可以一鍵還原回來。\n・雲端硬碟設定、還原點清單會保留。" : "⚠️ 目前沒有啟用 Google 雲端硬碟，清空前無法自動建立還原點，清空後無法用一鍵還原救回。"))) return;
    var go = function () { sync(); KC.reset(keepSys({ settings: {} }).settings); render(); alert("✅ 已清空"); };
    if (!on) return go();
    rpRun("正在建立清空前自動備份", function () { return rpMake("清空前自動備份"); }).then(go, function () { alert("自動備份沒有成功，所以沒有清空資料。"); });
  };

  if (window.KCH) KCH.mount("admin", { TABS: TABS, V: V, H: H, render: render, done: done, sync: sync, me: function () { return null; } });
  if (window.KCPBL) KCPBL.mount("admin", { TABS: TABS, V: V, H: H, render: render, done: done, sync: sync, me: function () { return null; } });
  if (window.KCP) KCP.mount("admin", { TABS: TABS, V: V, H: H, render: render, done: done, sync: sync, me: function () { return null; } });
  if (window.KCM) KCM.mount("admin", { TABS: TABS, V: V, H: H, render: render, done: done, sync: sync, me: function () { return null; } });
  if (window.KCW) KCW.mount("admin", { TABS: TABS, V: V, H: H, render: render, done: done, sync: sync, me: function () { return null; } });
  if (window.KCG) KCG.mount("admin", { TABS: TABS, V: V, H: H, render: render, done: done, sync: sync, me: function () { return null; } });
  if (window.KCD) KCD.mount("admin", { TABS: TABS, V: V, H: H, render: render, done: done, sync: sync, me: function () { return null; } });
  if (window.KCDB && KCDB.enabled) KCDB.mount("admin", { TABS: TABS, V: V, H: H, render: render, done: done, sync: sync, me: function () { return null; } });
  if (window.KCB) KCB.mount("admin", { TABS: TABS, V: V, H: H, render: render, done: done, sync: sync, me: function () { return null; } });
  if (window.KCQ) KCQ.mount("admin", { TABS: TABS, V: V, H: H, render: render, done: done, sync: sync, me: function () { return null; } });
  if (window.KCG9) KCG9.mount("admin", { TABS: TABS, V: V, H: H, render: render, done: done, sync: sync, me: function () { return null; } });
  if (window.KCAO) KCAO.mount("admin", { TABS: TABS, V: V, H: H, render: render, done: done, sync: sync, me: function () { return null; } });
  if (window.KCTRIP && KCTRIP.enabled) KCTRIP.mount("admin", { TABS: TABS, V: V, H: H, render: render, done: done, sync: sync, me: function () { return null; } });
  /* 併入系統設定的頁面（例：G10 小隊師生名單）：從上方分頁移除，改在系統設定顯示 */
  if (V.crewSys) for (var q = TABS.length - 1; q >= 0; q--) if (TABS[q][0] === "crew") TABS.splice(q, 1);
  document.addEventListener("click", function (e) { var t = e.target.closest("[data-do]"); if (t && t.tagName !== "SELECT" && H[t.dataset.do]) { if (t.tagName === "A") e.preventDefault(); if (t.dataset.do !== "tab") sync(); H[t.dataset.do](t.dataset, t, e); } });
  document.addEventListener("change", function (e) { var t = e.target; if (t.tagName === "SELECT" && t.dataset.do && H[t.dataset.do]) { if (t.tagName === "A") e.preventDefault(); sync(); H[t.dataset.do](t.dataset, t, e); } });

  KC.auth("admin", "行政後台登入", function () { KC.rerender = render; render(); });
})();
