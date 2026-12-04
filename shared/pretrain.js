/* 行前訓練請假及補訓申請（僅 G8 圓夢合歡、G10 單車環臺）
   資料存在 leaves 集合（kind:"pt"），已核准者仍會自動帶入點名「請假」。 */
var KCP = (function () {
  var E = KC.esc;
  var CONF = {
    g8a: {
      title: "「築夢康橋圓夢合歡群峰」山訓請假及補訓申請",
      sub: "Pre-training Leave & Make-up Application",
      noun: "山訓", n: 6,
      req: ["6K，250M", "6K，250M", "8K，250M", "8K，250M", "10K，250M", "13K，250M"],
      types: [
        ["公假", "例：因校隊訓練、代表學校參與比賽等"],
        ["傷病假（事先）", "例：因已知個人疾病或傷勢等"],
        ["事假", "例：處理其他個人事務"],
        ["活動當日臨時傷病假（事後）", "例：因身體因素當天無法出席者"]
      ],
      rules: [
        "公假、傷病假（事先）、事假皆需提早一週前至活動組完成補訓申請，並繳交相關證明。",
        "活動當日臨時傷病假請於活動後一週內完成補訓申請，並繳交診斷證明。",
        "未於期限內完成者，將酌扣小隊分數（1 分）。",
        "無法參與公辦山訓者，登山證書將不登錄該次山訓紀錄。",
        "請事假者，需另外於社團時間，進入登山社體能加強。",
        "因故（含傷病）多次未能參與行前訓練者，列入預警名單，依審議會決議參與活動資格。"
      ],
      other: "參加其他公辦山訓場次（無法出席原時段山訓者，另擇他日出席）",
      self: "自行補訓（利用假日完成，並上傳佐證資料）",
      selfHelp: "需將個人補訓心得及照片（含登山口、登頂照、當日報紙或清楚證明時間日期方法、APP 移動路徑、時間、高度變化等相關截圖之佐證資料），上傳 Google Drive「圓夢合歡群峰」的補訓資料夾內。檔名：班級-姓名-標題（請參閱登山手冊 P.12）。須符合請假當次訓練對應公里數及高程差 250M（起點到登頂點垂直落差）。",
      proofLabel: "佐證資料連結／檔名（Google Drive）",
      lateHint: "逾期：依規定酌扣小隊分數 1 分",
      signs: [["parent", "家長簽名"], ["teacher", "導師簽名"], ["lead", "帶隊老師或承辦單位簽名（公假者必填）"]],
      leadOnly: "公假", selfDays: 0
    },
    g10: {
      title: "「築夢康橋壯遊臺灣」行前訓練請假及補訓申請",
      sub: "Pre-training Leave & Make-up Application",
      noun: "行前訓練", n: 6,
      req: ["單日騎乘 70 公里", "單日騎乘 70 公里", "單日騎乘 70 公里", "單日騎乘 70 公里", "單日騎乘 70 公里", "單日騎乘 70 公里"],
      types: [
        ["公假", "例：因校隊訓練、代表學校參與比賽等"],
        ["傷病假（事先）", "例：因已知個人疾病或傷勢等"],
        ["事假", "例：處理其他個人事務、考試等"],
        ["活動當日臨時傷病假（事後）", "例：因身體因素當天無法出席者"]
      ],
      rules: [
        "公假、傷病假（事先）、事假皆需提早一週前至活動組完成申請，並檢附相關證明文件（如：醫師證明、考試證明…等）。",
        "活動當日臨時傷病假請於活動後一週內完成申請，並繳交診斷證明。",
        "補訓須於請假後一個月內，自行利用非上課日、非行前訓練之時間完成單車騎乘補訓。",
        "單日里程須達 70 公里，並以 Strava 記錄路徑，檢附路線及里程紀錄、當日出發前與完成後照片各一張（本人須入鏡、清楚辨識、無濾鏡），電子檔即可。",
        "與活動組約定補訓時間後，二週內未完成上傳者，將暫停當週社團活動；須至體育館進行飛輪訓練，並再次約定時間完成補訓。",
        "無故缺席行前訓練者，將由委員會審議是否具備參與活動資格；委員會有權基於安全與準備度，決議禁止其參與本次活動。"
      ],
      other: "參加其他公辦行前訓練場次（另擇他日出席）",
      self: "自行補訓（單日 70 公里，Strava 記錄）",
      selfHelp: "請於非上課日、非行前訓練時間騎乘，單日里程須達 70 公里；以 Strava 記錄補訓路徑，並檢附路線及里程紀錄、出發前與完成後照片各一張（本人入鏡、無濾鏡）。與活動組約定補訓時間後，二週內須完成上傳。",
      proofLabel: "Strava 活動連結／上傳說明",
      lateHint: "逾期：暫停當週社團活動，改至體育館飛輪訓練",
      signs: [["parent", "家長簽名"], ["teacher", "導師簽名"], ["lead", "帶隊老師或承辦單位簽名（公假者必填）"]],
      leadOnly: "公假", selfDays: 30
    }
  };
  var C = CONF[KC.id];
  var draft = {};

  function addDays(d, n) { if (!d || isNaN(new Date(d + "T00:00:00"))) return ""; var x = new Date(d + "T00:00:00"); x.setDate(x.getDate() + n); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); }
  function badge(t, c) { return '<span class="b ' + c + '">' + E(t) + "</span>"; }
  function isPT(l) { return l.kind === "pt"; }
  function stBadge(l) { return l.status === "approved" ? badge("已核准・請假完成", "ok") : l.status === "rejected" ? badge("已退回", "no") : isPT(l) && !l.img ? badge("待上傳簽名紙本", "no") : badge("待行政審核", "wn"); }
  function sessDate(n) {
    if (!n) return "";
    var f = function () { return KC.S.sessions.filter(function (x) { return x.id === "pt" + n || (x.title && x.title.replace(/\s/g, "").indexOf("第" + n + "次") >= 0); })[0]; }, x = f();
    if (!x && window.KCD && KCD.ensureSessions) { try { KCD.ensureSessions(); } catch (e) {} x = f(); }
    return x ? x.date : "";
  }
  /* ---------- 補請假：行前訓練被點「缺席」、且尚未有核准假單者 ---------- */
  function sessOf(n) { sessDate(n); return KC.S.sessions.filter(function (x) { return x.id === "pt" + n || (x.title && x.title.replace(/\s/g, "").indexOf("第" + n + "次") >= 0); })[0]; }
  function fixSt(l) { return !l ? ["未申請補請假", "no"] : l.status === "rejected" ? ["假單被退回，需重新申請", "no"] : !l.img ? ["已線上申請，待上傳簽名紙本", "wn"] : ["已送出，待行政審核", "wn"]; }
  function absTodo(teamId, sid) {
    var out = []; if (!C || !KC.S) return out;
    for (var n = 1; n <= C.n; n++) {
      var x = sessOf(n); if (!x) continue; var m = KC.S.att[x.id] || {};
      Object.keys(m).forEach(function (id) {
        if (m[id] !== "缺席" || (sid && id !== sid)) return; var st = KC.student(id); if (!st || (teamId && st.team !== teamId)) return;
        var L = KC.S.leaves.filter(function (l) { return isPT(l) && l.sid === id && +l.n === n; });
        if (L.some(function (l) { return l.status === "approved"; })) return;
        var l = L.filter(function (l) { return l.status !== "rejected"; }).pop() || L.pop() || null;
        out.push({ s: st, n: n, date: x.date, l: l, st: fixSt(l) });
      });
    }
    return out.sort(function (a, b) { return a.n - b.n || String(a.s.team).localeCompare(String(b.s.team)); });
  }
  function teamShort(st) { var t = KC.team(st.team); return t ? t.name : ""; }
  function fixCard(role, list) {
    if (!list.length) return "";
    if (role === "student") return '<div class="card" style="border:2px solid #d93025;background:#fff4f2"><h3 style="margin:0 0 6px;color:#b3261e">⚠️ 請完成補請假程序</h3>' + list.map(function (a) {
      return '<div class="nt">第 ' + a.n + " 次行前訓練" + (a.date ? "（" + E(a.date) + "）" : "") + "你被記為<b>缺席</b>。目前狀態：" + badge(a.st[0], a.st[1]) + ' <button class="sm pri" data-do="ptFix" data-n="' + a.n + '"' + (a.l && a.l.status !== "rejected" ? ' data-id="' + a.l.id + '"' : "") + ">" + (a.l && a.l.status !== "rejected" ? "查看我的假單" : "前往補請假") + "</button></div>";
    }).join("") + '<p class="mut" style="margin:6px 0 0">缺席會扣出席率。請依「行訓請假」頁的流程線上申請 → 家長、導師簽名 → 上傳紙本 → 行政端核准，並在期限內完成補訓。</p></div>';
    return '<div class="card" style="border:2px solid #d93025;background:#fff4f2"><h3 style="margin:0 0 6px;color:#b3261e">⚠️ 本小隊待補請假（' + list.length + "）</h3><p class=\"mut\" style=\"margin:0 0 6px\">以下隊員在行前訓練被記為缺席，尚未完成補請假程序，請提醒學生儘快辦理。</p>" +
      '<div class="scroll"><table><tr><th>隊員</th><th>缺席場次</th><th>補請假狀態</th></tr>' + list.map(function (a) { return "<tr><td>" + E(a.s.name) + "</td><td>第 " + a.n + " 次" + (a.date ? " " + E(a.date) : "") + "</td><td>" + badge(a.st[0], a.st[1]) + "</td></tr>"; }).join("") + "</table></div></div>";
  }
  /* 行政端：接到口頭通知後，直接替某隊某位學生建立請假紀錄 */
  var admNew = { open: false, team: "", sid: "", n: "", type: "", st: "approved" };
  function admNewCard() {
    if (!isG10()) return "";
    var a = admNew, teams = KC.S.teams.filter(function (t) { return /^t\d+$/.test(t.id); }), studs = a.team ? KC.S.students.filter(function (x) { return x.team === a.team; }) : [];
    var body = '<p class="mut" style="margin:6px 0">接到家長、導師或學生的口頭（電話）通知時，行政老師可直接替學生建立請假紀錄。建立後學生端「行訓請假」、小隊老師的「請假通知」都看得到；若選「已核准」，該次點名會自動帶入「請假」。</p>' +
      '<div class="row"><select data-do="admNT"><option value="">① 選擇小隊</option>' + teams.map(function (t) { return '<option value="' + t.id + '"' + (a.team === t.id ? " selected" : "") + ">" + E(t.name) + "</option>"; }).join("") + "</select>" +
      '<select id="an_s"' + (a.team ? "" : " disabled") + '><option value="">② 選擇學生</option>' + studs.map(function (x) { return '<option value="' + E(x.id) + '"' + (a.sid === x.id ? " selected" : "") + ">" + E(x.name) + "</option>"; }).join("") + "</select>" +
      '<select id="an_n"><option value="">③ 請假場次</option>' + sessOpts(a.n) + "</select></div>" +
      '<div class="row"><select id="an_t"><option value="">④ 假別</option>' + C.types.map(function (t) { return '<option' + (a.type === t[0] ? " selected" : "") + ">" + E(t[0]) + "</option>"; }).join("") + "</select>" +
      '<input id="an_r" placeholder="⑤ 事由說明（例：家長來電，發燒請病假）" style="flex:1;min-width:220px"></div>' +
      '<div class="row"><label class="mut">預計補訓日期（選填）</label><input type="date" id="an_m"></div>' +
      '<div class="row"><label><input type="radio" name="an_st" value="approved"' + (a.st === "approved" ? " checked" : "") + '> 直接核准（已確認請假）</label><label><input type="radio" name="an_st" value="pending"' + (a.st === "pending" ? " checked" : "") + "> 待審核（請學生補上傳紙本申請單與證明）</label></div>" +
      '<div class="row"><button class="pri" data-do="admNew">建立請假紀錄</button></div>';
    return '<details class="card" id="admnew"' + (a.open ? " open" : "") + ' style="border-left:4px solid #3a78c2"><summary style="cursor:pointer"><b>📞 代為建立請假（口頭通知）</b> <span class="mut">點此展開</span></summary>' + body + "</details>";
  }
  function isG10() { return KC.id === "g10"; }
  /* 行政代建的請假：學生要補件（補訓日期、簽名紙本申請單、證明文件） */
  function admTodo(team, sid) {
    return KC.S.leaves.filter(function (l) { return isPT(l) && l.byAdmin && l.status !== "rejected" && (!sid || l.sid === sid); }).map(function (l) {
      var s = KC.student(l.sid), miss = [];
      if (l.mode === "self" && !l.mdate) miss.push("補訓日期"); if (!l.img) miss.push("簽名紙本申請單"); if (!(l.docs || []).length) miss.push(/事後/.test(l.type) ? "診斷證明" : "證明文件");
      return { l: l, s: s, miss: miss };
    }).filter(function (x) { return x.s && x.miss.length && (!team || x.s.team === team); });
  }
  function admCard(role, list) {
    if (!list.length) return "";
    if (role === "student") return '<div class="card" style="border:2px solid #e0a21b;background:#fff8e6"><h3 style="margin:0 0 6px;color:#9a6a00">📎 行政已幫你登記請假，請補件</h3>' + list.map(function (x) {
      return '<div class="nt">第 ' + x.l.n + " 次" + E(C.noun) + "（" + E(x.l.date) + "）" + E(x.l.type) + "　" + stBadge(x.l) + '<br><span style="color:#b3261e">尚缺：' + x.miss.map(E).join("、") + '</span> <button class="sm pri" data-do="ptFix" data-id="' + x.l.id + '">前往補件</button></div>';
    }).join("") + '<p class="mut" style="margin:6px 0 0">行政老師已依口頭通知替你建立請假紀錄。請在「行訓請假」頁的這筆假單：填寫補訓日期、上傳家長與導師簽名後的紙本申請單、上傳證明文件。</p></div>';
    return '<div class="card" style="border:2px solid #e0a21b;background:#fff8e6"><h3 style="margin:0 0 6px;color:#9a6a00">📎 行政代建請假・學生待補件（' + list.length + "）</h3><p class=\"mut\" style=\"margin:0 0 6px\">行政老師已依口頭通知替以下隊員建立請假紀錄，請提醒學生補上資料。</p>" +
      '<div class="scroll"><table><tr><th>隊員</th><th>請假場次</th><th>假別</th><th>狀態</th><th>尚缺</th></tr>' + list.map(function (x) { return "<tr><td>" + E(x.s.name) + "</td><td>第 " + x.l.n + " 次 " + E(x.l.date) + "</td><td>" + E(x.l.type) + "</td><td>" + stBadge(x.l) + '</td><td style="color:#b3261e">' + x.miss.map(E).join("、") + "</td></tr>"; }).join("") + "</table></div></div>";
  }
  function adminLists() {
    var tf = lvF.team, A = absTodo(tf), nm = function (st) { return E(teamShort(st)) + " " + E(st.cls || "") + " <b>" + E(st.name) + "</b>"; };
    var B = KC.S.leaves.filter(function (l) { if (!isPT(l) || l.status !== "approved" || l.done) return false; var st = KC.student(l.sid); return st && (!tf || st.team === tf); })
      .sort(function (a, b) { return (a.mdate || "9") < (b.mdate || "9") ? -1 : 1; });
    var today = KC.today();
    var a = '<details class="card" open style="border-left:4px solid #d93025"><summary style="cursor:pointer"><b>📌 補請假追蹤名單（' + A.length + "）</b></summary>" +
      '<p class="mut" style="margin:6px 0">行前訓練被點名為「缺席」、尚未完成請假核准的學生。學生端與小隊老師端都會跳出提醒；假單核准後自動從名單移除，該次出缺席改顯示為「請假」。</p>' +
      (A.length ? '<div class="scroll"><table><tr><th>學生</th><th>缺席場次</th><th>補請假狀態</th><th></th></tr>' + A.map(function (x) { return "<tr><td>" + nm(x.s) + "</td><td>第 " + x.n + " 次" + (x.date ? " " + E(x.date) : "") + "</td><td>" + badge(x.st[0], x.st[1]) + "</td><td>" + (x.l ? '<button class="sm sec" data-do="lvPick" data-id="' + x.l.id + '">看假單</button>' : "") + "</td></tr>"; }).join("") + "</table></div>" : '<p class="mut">目前沒有需要補請假的學生 👍</p>') + "</details>";
    var b = '<details class="card" open style="border-left:4px solid #e0a21b"><summary style="cursor:pointer"><b>🚴 已完成請假，但未完成補訓名單（' + B.length + "）</b></summary>" +
      '<p class="mut" style="margin:6px 0">請假已核准、補訓尚未確認完成的學生。確認補訓紀錄無誤後按「確認補訓完成」。</p>' +
      (B.length ? '<div class="scroll"><table><tr><th>學生</th><th>請假場次</th><th>補訓方式／預計日期</th><th>期限</th><th>狀態</th><th></th></tr>' + B.map(function (l) {
        var st = KC.student(l.sid), dl = C.selfDays && l.mode === "self" ? addDays(l.date, C.selfDays) : "", over = dl && dl < today;
        return "<tr><td>" + nm(st) + "</td><td>第 " + l.n + " 次" + (l.date ? " " + E(l.date) : "") + "</td><td>" + E(mkText(l)) + "</td><td" + (over ? ' style="color:#b3261e;font-weight:700"' : "") + ">" + E(dl || "—") + (over ? " 已逾期" : "") + "</td><td>" + doneBadge(l) + ((l.rec || []).length ? " 📎" + l.rec.length : "") +
          '</td><td style="white-space:nowrap"><button class="sm sec" data-do="lvPick" data-id="' + l.id + '">看假單</button> <button class="sm pri" data-do="ptDone" data-id="' + l.id + '" data-v="1">確認補訓完成</button></td></tr>';
      }).join("") + "</table></div>" : '<p class="mut">目前沒有未完成補訓的學生 👍</p>') + "</details>";
    return a + b;
  }
  function reqDocs(l) {
    var post = /事後/.test(l.type), a = [
      { k: "paper", label: "簽名後的紙本請假申請單（家長、導師" + (l.type === C.leadOnly ? "、帶隊老師" : "") + "簽名）", have: !!l.img, req: true },
      { k: "docs", label: post ? "診斷證明" : "相關證明文件（醫師證明、考試證明、公假證明等）", have: (l.docs || []).length > 0, req: true }];
    if (l.mode === "self") a.push({ k: "rec", label: "補訓紀錄（Strava 路線與里程、出發前與完成後照片）", have: (l.rec || []).length > 0, req: false });
    return a;
  }
  function docState(l, d) { return l.ok && l.ok[d.k] ? badge("已核准", "ok") : d.have ? badge("已上傳，待審", "wn") : badge(d.req ? "尚未繳交" : "尚未繳交（補訓完成前）", "no"); }
  function docRows(l, admin, stu) {
    return '<div style="margin-top:6px"><b>應繳文件</b>' + reqDocs(l).map(function (d) {
      var view = d.k === "paper" ? (d.have ? '<a href="#" data-do="ptView" data-id="' + l.id + '">檢視</a>' + (l.img.by ? ' <small class="mut">（' + E(l.img.by) + "）</small>" : "") : "") : (l[d.k] || []).map(function (it, i) { return '<a href="#" data-do="ptAttView" data-id="' + l.id + '" data-k="' + d.k + '" data-i="' + i + '">📎' + E(it.name) + "</a>"; }).join(" ");
      if (stu) return '<div style="margin:6px 0;padding:6px 8px;border:1px solid var(--line);border-radius:8px">' + (d.have ? "✔ " : "✘ ") + E(d.label) + "　" + docState(l, d) + "<br>" + (d.k === "paper" ? view : attList(l, d.k, !(l.ok && l.ok[d.k]))) + "<br>" + upBtn(l, d) + "</div>";
      if (admin) view = d.k === "paper" ? view : attList(l, d.k, true);   /* 行政端可刪除、代傳 */
      return '<div style="margin:3px 0">' + (d.have ? "✔ " : "✘ ") + E(d.label) + "　" + docState(l, d) + "　" + view +
        (admin ? ' <button class="sm sec" data-do="ptAdmUp" data-id="' + l.id + '" data-k="' + d.k + '">📎 ' + (d.k === "paper" ? (d.have ? "代為重新上傳" : "代為上傳") : "代為補傳") + "</button>" : "") +
        (admin && d.have ? ' <button class="sm ' + (l.ok && l.ok[d.k] ? "sec" : "pri") + '" data-do="ptDocOk" data-id="' + l.id + '" data-k="' + d.k + '">' + (l.ok && l.ok[d.k] ? "取消核准" : "核准此文件") + "</button>" : "") + "</div>";
    }).join("") + "</div>";
  }
  function upBtn(l, d) {
    var st = 'class="sm ' + (d.have ? "sec" : "pri") + '" style="display:inline-block;cursor:pointer;padding:5px 10px;border-radius:8px;margin-top:4px"';
    if (d.k === "paper") return l.status === "approved" ? "" : "<label " + st + ">" + (d.have ? "📷 重新上傳紙本申請單" : "📷 上傳簽名後的紙本申請單") + '<input type="file" accept="image/*" data-do="ptUp" data-id="' + l.id + '" style="display:none"></label>';
    if (l.ok && l.ok[d.k]) return "";
    return "<label " + st + ">＋ 上傳" + (d.k === "rec" ? "補訓紀錄" : "證明文件") + "（圖片或 PDF，可多次補傳）" + '<input type="file" accept="image/*,application/pdf" data-do="ptAtt" data-k="' + d.k + '" data-id="' + l.id + '" style="display:none"></label>';
  }
  function teamName(t) { var x = KC.team(t); return x ? x.name : (t || ""); }
  function mkLine(l, admin) {
    if (l.mode !== "other") return "";
    var h = "<br>🏁 補訓場次：<b>" + (l.mk ? "第 " + l.mk + " 次" + (l.mdate ? "（" + E(l.mdate) + "）" : "") : "尚未選擇") + "</b>　" + (l.assign ? badge("已派發至 " + teamName(l.assign), "ok") : badge(l.status === "approved" ? "等待行政端派發小隊" : "請假核准後由行政端派發小隊", "wn"));
    if (admin && l.status === "approved" && l.mk) h += '<br><select data-do="ptAssign" data-id="' + l.id + '"><option value="">（選擇要派發的小隊）</option>' + KC.S.teams.map(function (t) { return '<option value="' + t.id + '"' + (l.assign === t.id ? " selected" : "") + ">" + E(t.name) + "</option>"; }).join("") + "</select>";
    return h;
  }
  var DOCKIND = { docs: "證明文件", rec: "補訓紀錄" };
  function attList(l, k, edit) {
    var L = l[k] || [];
    return L.map(function (it, i) { return '<span style="display:inline-block;margin:2px 8px 2px 0">📎 <a href="#" data-do="ptAttView" data-id="' + l.id + '" data-k="' + k + '" data-i="' + i + '">' + E(it.name) + "</a>" + (it.by ? ' <small class="mut">（' + E(it.by) + "）</small>" : "") + (edit ? ' <a href="#" data-do="ptAttDel" data-id="' + l.id + '" data-k="' + k + '" data-i="' + i + '" style="color:var(--no)">✕</a>' : "") + "</span>"; }).join("") || '<span class="mut">尚未上傳</span>';
  }
  function attBlock(l, k, hint) {
    return '<div style="margin-top:6px"><b>' + DOCKIND[k] + "</b>" + (hint ? '<span class="mut">（' + E(hint) + "）</span>" : "") + "<br>" + attList(l, k, true) +
      '<br><label class="sm sec" style="display:inline-block;cursor:pointer;padding:5px 10px;border-radius:8px;margin-top:4px">＋ 上傳' + DOCKIND[k] + '（圖片或 PDF，可多次補傳）<input type="file" accept="image/*,application/pdf" data-do="ptAtt" data-k="' + k + '" data-id="' + l.id + '" style="display:none"></label></div>';
  }
  function mkText(l) {
    if (l.mode === "other") return "參加其他公辦場次" + (l.mk ? "：第 " + l.mk + " 次" : "") + (l.mdate ? "（" + l.mdate + "）" : "（尚未選擇）");
    if (l.mode === "self") return "自行補訓，預計 " + (l.mdate || "（日期未填）") + " 完成";
    return "—";
  }
  function doneBadge(l) { return l.status !== "approved" ? "" : l.done ? badge("補訓完成", "ok") : l.proof ? badge("佐證已送，待確認", "wn") : badge("補訓未完成", "no"); }
  function dealine(l) { return C.selfDays && l.mode === "self" ? "（期限 " + addDays(l.date, C.selfDays) + "）" : ""; }
  function lateOf(type, tdate, today) {
    if (/事後/.test(type)) return today > addDays(tdate, 7);
    return today > addDays(tdate, -7);
  }
  function signTxt(l) {
    return C.signs.map(function (s) { return s[1].slice(0, 4) + (l.sign && l.sign[s[0]] ? "✔" : "✘"); }).join(" ");
  }

  /* ---------- 學生端 ---------- */
  function sessOpts(sel, skip) {
    var o = ""; for (var i = 1; i <= C.n; i++) { if (i === +skip) continue; var d = sessDate(i); o += '<option value="' + i + '"' + (String(sel || "") === String(i) ? " selected" : "") + ">第 " + i + " 次" + (d ? "（" + d + "）" : "") + "</option>"; } return o;
  }
  function studentView(ctx) {
    var me = ctx.me(), S = KC.S, t = KC.team(me.team);
    var mine = S.leaves.filter(function (l) { return l.sid === me.id; }).reverse();
    var d = draft, fixH = fixCard("student", absTodo("", me.id)) + admCard("student", admTodo("", me.id));
    var rowsArr = mine.map(function (l) {
      var extra = "";
      if (isPT(l) && l.status === "approved" && l.mode === "self" && !l.done) {
        extra = '<div class="row"><input id="pf_' + l.id + '" placeholder="' + E(C.proofLabel) + '" value="' + E(l.proof || "") + '" style="flex:1;min-width:180px"><button class="sm pri" data-do="ptProof" data-id="' + l.id + '">送出補訓佐證</button></div>';
      }
      return '<div class="nt"><b>' + (isPT(l) ? "第 " + l.n + " 次" + C.noun + "　" : "") + E(l.date) + "</b>　" + E(l.type) + "　" + stBadge(l) + " " + (l.late ? badge("逾期申請", "no") : "") + " " + doneBadge(l) +
        "<br>" + E(l.reason) + (isPT(l) ? '<br><span class="mut">補訓：' + E(mkText(l)) + dealine(l) + "　簽名：" + E(signTxt(l)) + "</span>" : "") +
        (l.note ? '<br><span class="mut">老師備註：' + E(l.note) + "</span>" : "") + extra +
        (isPT(l) ? docRows(l, false, true) + mkLine(l, false) +
          (l.mode === "other" ? '<div style="margin-top:6px"><b>補訓場次</b> <select data-do="ptMkSet" data-id="' + l.id + '"><option value="">請選擇</option>' + sessOpts(l.mk, l.n) + "</select></div>" : "") : "") +
        '<div class="row">' + (isPT(l) && l.byAdmin && l.mode === "self" && !l.done ? '<button class="sm ' + (l.mdate ? "sec" : "pri") + '" data-do="ptMdate" data-id="' + l.id + '">' + (l.mdate ? "修改補訓日期" : "📅 填寫補訓日期") + "</button>" : "") + (isPT(l) ? '<button class="sm sec" data-do="ptPrint" data-id="' + l.id + '">列印申請單</button>' : "") +
        (isPT(l) && l.img ? '<button class="sm sec" data-do="ptView" data-id="' + l.id + '">看已上傳的申請單</button>' : "") +

        (l.status === "pending" ? '<button class="sm dng" data-do="cancel" data-id="' + l.id + '">撤回</button>' : "") + "</div></div>";
    });
    var nopts = ""; for (var i = 1; i <= C.n; i++) nopts += '<option value="' + i + '"' + (String(d.n || "") === String(i) ? " selected" : "") + ">第 " + i + " 次（" + E(C.req[i - 1]) + "）" + (sessDate(i) ? " " + sessDate(i) : "") + "</option>";
    var tp = C.types.map(function (x) {
      return '<label class="ptr" style="display:block;margin:6px 0"><input type="radio" name="pt_type" value="' + E(x[0]) + '"' + (d.type === x[0] ? " checked" : "") + "> <b>" + E(x[0]) + '</b> <span class="mut">' + E(x[1]) + "</span></label>";
    }).join("");
    var sg = C.signs.map(function (s) { return '<label style="display:block;margin:4px 0"><input type="checkbox" name="pt_sign" value="' + s[0] + '"' + (d["s_" + s[0]] ? " checked" : "") + "> 已取得" + E(s[1]) + "（紙本）</label>"; }).join("");
    return fixH + '<div class="card"><h3>' + E(C.title) + '</h3><p class="mut">' + E(C.sub) + '</p>' +
      '<div class="row"><span>班級：<b>' + E(me.cls) + "</b></span><span>" + KC.cfg.unit + "：<b>" + (t ? E(t.name) : "—") + "</b></span><span>姓名：<b>" + E(me.name) + "</b></span><span>學號：<b>" + E(me.id) + "</b></span></div>" +
      '<div id="ptf"><div class="row"><label style="margin:0">請假場次 <select id="pt_n"><option value="">請選擇</option>' + nopts + '</select></label></div>' +
      "<label>事由（擇一）</label>" + tp +
      '<textarea id="pt_r" placeholder="請說明事由內容">' + E(d.reason || "") + "</textarea>" +
      "<label>補訓方式（擇一）</label>" +
      '<p style="margin:6px 0"><b>' + E(C.self) + "</b></p>" +
      '<div style="margin:0 0 6px 24px"><label style="margin:0">與活動組約定的補訓日期 <input type="date" id="pt_m" value="' + E(d.mdate || "") + '"></label></div>' +
      '<p class="mut" style="margin:6px 0">📎 證明文件（公假／傷病假）與自行補訓的 Strava 紀錄，<b>送出申請後</b>在下方「我的申請紀錄」中上傳，可隨時補傳、更換，不影響申請送出。</p>' +
      '<p class="mut" style="margin:6px 0">' + E(C.selfHelp) + "</p>" +
      "<label>簽名確認</label>" + sg + "</div>" +
      '<h4>請假規定說明</h4><ol class="mut" style="margin:4px 0 8px 18px;padding:0">' + C.rules.map(function (r) { return "<li>" + E(r) + "</li>"; }).join("") + "</ol>" +
      '<div class="row"><button class="pri" data-do="ptSubmit">送出申請</button></div></div>' +
      '<div class="card"><h3>我的申請紀錄</h3><p class="mut" style="margin:0 0 4px">依行前訓練場次排列，點假單可查看內容並上傳應繳文件。</p>' + lvSum(mine.filter(isPT)) + "</div>" +
      lvGrid(mine.filter(isPT), { unit: "張假單", none: "未請假", label: function (l) { return "<b>" + E(String(l.type).replace(/（.*）/, "")) + "</b><small>" + E(l.reason || "") + "</small>"; } }) +
      (function () { var i = mine.map(function (l) { return l.id; }).indexOf(lvSel); return i >= 0 ? '<div class="card" id="lvDet" style="border:2px solid ' + lvCol(mine[i]) + '"><div class="row" style="justify-content:space-between"><b>假單內容</b><button class="sm sec" data-do="lvPick" data-id="">收合</button></div>' + rowsArr[i] + "</div>" : ""; })() +
      (mine.filter(function (l) { return !isPT(l); }).length ? '<div class="card"><h3>其他請假紀錄</h3>' + mine.map(function (l, i) { return isPT(l) ? "" : rowsArr[i]; }).join("") + "</div>" : "");
  }

  function readForm() {
    var g = function (i) { var e = document.getElementById(i); return e ? e.value : ""; };
    var ty = document.querySelector("input[name=pt_type]:checked"), md = document.querySelector("input[name=pt_mode]:checked");
    var sg = {}; Array.prototype.forEach.call(document.querySelectorAll("input[name=pt_sign]"), function (c) { sg[c.value] = c.checked; });
    return { n: g("pt_n"), mk: g("pt_mk"), type: ty ? ty.value : "", reason: g("pt_r").trim(), mode: md ? md.value : "", mdate: g("pt_m"),
      s_parent: sg.parent, s_teacher: sg.teacher, s_lead: sg.lead, sign: sg };
  }

  /* ---------- 審核（教師／行政） ---------- */
  function dispatchCard(all) {
    var L = all.filter(function (l) { return isPT(l) && l.mode === "other" && l.status === "approved" && !l.assign; });
    return '<div class="card"><h3>待派發補訓名單（' + L.length + '）</h3><p class="mut" style="margin:0">請假核准且選擇「參加其他公辦場次」的學生，須由行政端手動派發到該場次的某一隊；派發後會出現在該隊教師的點名名單中。</p>' +
      (L.map(function (l) { var s = KC.student(l.sid) || { name: l.sid, cls: "" }; return '<div class="nt"><b>' + E(s.cls) + " " + E(s.name) + "</b>　原請假第 " + l.n + " 次 → 補訓 <b>第 " + (l.mk || "?") + " 次" + (l.mdate ? "（" + E(l.mdate) + "）" : "") + '</b><br><select data-do="ptAssign" data-id="' + l.id + '"><option value="">（選擇要派發的小隊）</option>' + KC.S.teams.map(function (t) { return '<option value="' + t.id + '">' + E(t.name) + "</option>"; }).join("") + "</select></div>"; }).join("") || '<p class="mut">沒有待派發項目</p>') + "</div>";
  }
  function reviewView(ctx, role) {
    var S = KC.S, all = S.leaves.slice().sort(function (a, b) { return (a.at || "") < (b.at || "") ? 1 : -1; });
    var pend = all.filter(function (l) { return l.status === "pending"; });
    var ok = all.filter(function (l) { return l.status === "approved"; });
    var rej = all.filter(function (l) { return l.status === "rejected"; });
    var card = function (l, act) {
      var s = KC.student(l.sid) || { name: l.sid, cls: "" }, t = KC.team(s.team);
      var b = '<div class="nt"><b>' + E(s.cls) + " " + E(s.name) + "</b>" + (t ? '<span class="mut">（' + E(t.name) + "）</span>" : "") + "　" +
        (isPT(l) ? "第 " + l.n + " 次" + C.noun + "　" : "") + E(l.date) + "　" + E(l.type) + "　" + stBadge(l) + " " + (l.late ? badge("逾期申請", "no") : "") + " " + doneBadge(l) +
        "<br>" + E(l.reason);
      if (isPT(l)) {
        b += '<br><span class="mut">補訓：' + E(mkText(l)) + dealine(l) + "　簽名：" + E(signTxt(l)) + "　要求：" + E(C.req[l.n - 1] || "") + "</span>";
        if (l.late) b += '<br><span style="color:var(--no)">' + E(C.lateHint) + "</span>";
        if (l.proof) b += '<br>佐證：' + (/^https?:/.test(l.proof) ? '<a href="' + E(l.proof) + '" target="_blank" rel="noopener">' + E(l.proof) + "</a>" : E(l.proof));
      }
      if (isPT(l)) b += docRows(l, role === "admin") + mkLine(l, role === "admin");
      if (l.note) b += '<br><span class="mut">備註：' + E(l.note) + "</span>";
      var bt = "";
      if (isPT(l)) bt += l.img ? '<button class="sm sec" data-do="ptView" data-id="' + l.id + '">📄 看紙本申請單</button>' : "";
      if (act && l.status === "pending" && isPT(l) && !l.img) bt += '<span class="mut">學生尚未上傳簽名紙本，暫不能核准</span>';
      else if (act && l.status === "pending") bt += '<button class="sm pri" data-do="ptReview" data-id="' + l.id + '" data-v="approved">核准</button><button class="sm dng" data-do="ptReview" data-id="' + l.id + '" data-v="rejected">退回</button>';
      if (act && isPT(l) && l.mode === "self") bt += '<button class="sm sec" data-do="ptMdate" data-id="' + l.id + '">修改補訓日期</button> ';
      if (l.status === "approved" && isPT(l) && !l.done) bt += '<button class="sm pri" data-do="ptDone" data-id="' + l.id + '" data-v="1">確認補訓完成</button>';
      if (l.status === "approved" && isPT(l) && l.done) bt += '<button class="sm sec" data-do="ptDone" data-id="' + l.id + '" data-v="0">取消完成</button>';
      bt += '<button class="sm sec" data-do="ptNote" data-id="' + l.id + '">備註</button>';
      if (isPT(l)) bt += '<button class="sm sec" data-do="ptPrint" data-id="' + l.id + '">列印</button>';
      if (role === "admin") bt += '<button class="sm dng" data-do="ptDel" data-id="' + l.id + '">刪除</button>';
      return b + '<div class="row">' + bt + "</div></div>";
    };
    var todo = ok.filter(function (l) { return isPT(l) && !l.done; });
    return '<div class="card"><h3>' + E(C.noun) + "請假及補訓申請審核</h3>" +
      '<p class="mut">待審 ' + pend.length + "　已核准 " + ok.length + "（補訓未完成 " + todo.length + "）　已退回 " + rej.length + "。核准後會自動帶入該日點名為「請假」。</p>" +
      (role === "admin" ? '<div class="row"><button class="sec" data-do="ptExport">匯出申請 CSV</button></div>' : "") + "</div>" +
      (role === "admin" && all.some(function (l) { return isPT(l) && l.mode === "other"; }) ? dispatchCard(all) : "") +
      (role === "admin" ? admNewCard() + adminLists() : "") +
      (function () {
        var P = all.filter(isPT).filter(function (l) { var st = KC.student(l.sid) || {}; if (lvF.team && st.team !== lvF.team) return false; return !lvF.st || (lvF.st === "pend" ? l.status === "pending" : lvF.st === "todo" ? l.status === "approved" && !l.done : lvF.st === "ok" ? l.status === "approved" : l.status === "rejected"); });
        var F = [["", "全部"], ["pend", "待審核（" + pend.filter(isPT).length + "）"], ["todo", "補訓未完成（" + todo.length + "）"], ["ok", "已核准"], ["rej", "已退回"]];
        var sel = all.filter(function (l) { return l.id === lvSel; })[0];
        return '<div class="card"><div class="row"><select data-do="lvTeam"><option value="">全部' + E(KC.cfg.unit || "小隊") + "</option>" + KC.S.teams.map(function (t) { return '<option value="' + t.id + '"' + (lvF.team === t.id ? " selected" : "") + ">" + E(t.name) + "</option>"; }).join("") + '</select></div><div class="seg" style="margin-top:6px;flex-wrap:wrap">' + F.map(function (f) { return '<button class="' + (lvF.st === f[0] ? "on s2" : "") + '" data-do="lvSt" data-v="' + f[0] + '">' + f[1] + "</button>"; }).join("") + "</div>" + lvSum(P) + "</div>" +
          lvGrid(P, { label: lvWho }) +
          (sel ? '<div id="lvDet"><div class="row" style="justify-content:flex-end"><button class="sm sec" data-do="lvPick" data-id="">收合</button></div>' + card(sel, true) + "</div>" : '<div class="card"><p class="mut">點上方假單可查看內容、核准或退回。</p></div>') +
          (all.filter(function (l) { return !isPT(l); }).length ? '<div class="card"><h3>其他請假</h3>' + all.filter(function (l) { return !isPT(l); }).map(function (l) { return card(l, true); }).join("") + "</div>" : "");
      })();
  }

  /* ---------- 列印申請單 ---------- */
  function printForm(l) {
    var s = KC.student(l.sid) || { name: l.sid, cls: "" }, t = KC.team(s.team);
    var box = function (on) { return on ? "☑" : "□"; };
    var types = C.types.map(function (x) { var on = l.type === x[0]; return "<p>" + box(on) + " " + E(x[0]) + "：" + (on ? "<u>" + E(l.reason) + "</u>" : "________") + ' <small>(' + E(x[1]) + ")</small></p>"; }).join("");
    var h = "<!doctype html><meta charset=utf-8><title>" + E(C.title) + '</title><style>body{font:14px/1.7 "Microsoft JhengHei",sans-serif;margin:28px;color:#000}h2{text-align:center}small{color:#555}li{margin:2px 0}.sg{display:flex;gap:24px;margin-top:30px}.sg div{flex:1;border-top:1px solid #000;padding-top:4px}</style>' +
      "<h2>" + E(C.title) + "</h2><p>班級 Class：<b>" + E(s.cls) + "</b>　<b>" + E(KC.cfg.unit) + "</b>：" + (t ? E(t.name) : "") + "　姓名 Name：<b>" + E(s.name) + "</b>　學號 ID：<b>" + E(s.id) + "</b></p>" +
      "<p>※請假日期：<b>" + E(l.date) + "</b>（第 <b>" + E(l.n) + "</b> 次" + E(C.noun) + "；要求 " + E(C.req[l.n - 1] || "") + "）</p><p>※事由：</p>" + types +
      "<p>※請假規定說明：</p><ol>" + C.rules.map(function (r) { return "<li>" + E(r) + "</li>"; }).join("") + "</ol>" +
      "<p>※補訓方式：</p>" +
      "<p>" + box(l.mode === "self") + " " + E(C.self) + (l.mode === "self" ? "　預計完成日期：<u>" + E(l.mdate) + "</u>" : "　預計完成日期：______") + "</p><p><small>" + E(C.selfHelp) + "</small></p>" +
      '<div class="sg">' + C.signs.map(function (x) { return "<div>" + E(x[1]) + "：<br><br></div>"; }).join("") + "</div>" +
      "<p><small>系統申請時間：" + E((l.at || "").replace("T", " ").slice(0, 16)) + "　狀態：" + (l.status === "approved" ? "已核准" : l.status === "rejected" ? "已退回" : "待審") + "</small></p><script>window.onload=function(){window.print()}<\/script>";
    var w = window.open("", "_blank");
    if (!w) return alert("瀏覽器擋住了新視窗，請允許彈出視窗後再試");
    w.document.write(h); w.document.close();
  }

  /* ---------- 掛載 ---------- */
  function myTeam() { return window.KCW && KCW.scopeTeam ? KCW.scopeTeam("teacher") : ""; }
  function seenKey() { return "kclvn:" + KC.id + ":" + myTeam(); }
  function sig(l) { return l.id + "|" + l.status + "|" + (l.img ? 1 : 0) + "|" + (l.docs || []).length + "|" + (l.assign || "") + "|" + (l.rec || []).length; }
  function seenMap() { try { return JSON.parse(localStorage.getItem(seenKey()) || "{}"); } catch (e) { return {}; } }
  function teamLeaves() { var t = myTeam(); return KC.S.leaves.filter(function (l) { if (!isPT(l)) return false; var s = KC.student(l.sid); return s && s.team === t; }).sort(function (a, b) { return (a.at || "") < (b.at || "") ? 1 : -1; }); }
  function unread() { var m = seenMap(); return teamLeaves().filter(function (l) { return m[l.id] !== sig(l); }).length; }
  var lvSel = "", lvF = { team: "", st: "" };
  function lvCol(l) { return l.status === "approved" ? "#2e9e5b" : l.status === "rejected" ? "#d9534f" : "#e0a21b"; }
  function lvSt(l) { return l.status === "approved" ? (l.done ? "已核准・補訓完成" : "已核准") : l.status === "rejected" ? "已退回" : !l.img ? "待上傳紙本" : "待審核"; }
  /* 依行前訓練場次分欄：L＝假單、o.label(l)＝色塊上的名字、o.isNew(l)＝是否標「新」、o.none＝沒有假單時的文字 */
  /* 依小隊順序（1001-1、1001-2…1002、10A…10E）排列，同隊再依姓名 */
  function lvOrd(a, b) { var sa = KC.student(a.sid) || {}, sb = KC.student(b.sid) || {}, ta = +String(sa.team || "t999").replace(/\D/g, "") || 999, tb = +String(sb.team || "t999").replace(/\D/g, "") || 999; return ta - tb || String(sa.name || "").localeCompare(String(sb.name || ""), "zh-Hant"); }
  function lvWho(l) { var st = KC.student(l.sid) || { name: l.sid }, t = KC.team(st.team); return '<span class="lvt">' + E(t ? t.name : "未編組") + "</span><b>" + E(st.name) + "</b><i class=\"lvbr\"></i><small title=\"" + E(l.type + (l.byAdmin ? "（行政依口頭通知代建）" : "")) + "\">" + (l.byAdmin ? "📞 " : "") + E(String(l.type).replace(/（.*）/, "").replace(/^活動當日/, "")) + "</small>"; }
  function lvGrid(L, o) {
    var h = ""; for (var n = 1; n <= C.n; n++) {
      var ls = L.filter(function (l) { return +l.n === n; }).sort(lvOrd), d = sessDate(n);
      h += '<div class="lvc"><div class="lvh"><b>第 ' + n + " 次" + E(C.noun) + "</b><small>" + E(d || "") + "</small><span>" + (ls.length ? ls.length + " " + (o.unit || "人請假") : o.none || "無人請假") + "</span></div>" +
        (ls.map(function (l) {
          return '<button class="lvp' + (lvSel === l.id ? " on" : "") + '" style="border-left-color:' + lvCol(l) + '" data-do="lvPick" data-id="' + l.id + '">' + (o.isNew && o.isNew(l) ? '<i class="lvnew">新</i>' : "") + o.label(l) + '<em style="background:' + lvCol(l) + '">' + lvSt(l) + "</em></button>";
        }).join("") || '<p class="mut" style="margin:6px 0 0;text-align:center">—</p>') + "</div>";
    }
    return '<div class="lvg">' + h + "</div>";
  }
  function lvSum(L) {
    var t = { a: 0, p: 0, r: 0 }; L.forEach(function (l) { if (l.status === "approved") t.a++; else if (l.status === "rejected") t.r++; else t.p++; });
    return '<p style="margin:0">共 <b>' + L.length + '</b> 張假單　<span style="color:#2e9e5b">● 已核准 ' + t.a + '</span>　<span style="color:#b07a00">● 待審核／待上傳 ' + t.p + '</span>　<span style="color:#d9534f">● 已退回 ' + t.r + "</span></p>";
  }
  function notifView() {
    var m = seenMap(), L = teamLeaves();
    var grid = lvGrid(L, { label: lvWho, isNew: function (l) { return m[l.id] !== sig(l); } });
    var col = lvCol;
    var sel = L.filter(function (l) { return l.id === lvSel; })[0], det = "";
    if (sel) {
      var s = KC.student(sel.sid) || { name: sel.sid, cls: "" };
      det = '<div class="card" id="lvDet" style="border:2px solid ' + col(sel) + '"><div class="row" style="justify-content:space-between"><h3 style="margin:0">' + E(s.cls) + " " + E(s.name) + "　第 " + sel.n + " 次" + E(C.noun) + (sel.date ? "（" + E(sel.date) + "）" : "") + '</h3><button class="sm sec" data-do="lvPick" data-id="">收合</button></div>' +
        "<p>" + E(sel.type) + "　" + stBadge(sel) + (sel.late ? " " + badge("逾期申請", "no") : "") + " " + doneBadge(sel) + "</p><p>事由：" + E(sel.reason) + '</p><p class="mut">補訓：' + E(mkText(sel)) + dealine(sel) + "　簽名：" + E(signTxt(sel)) + "</p>" +
        docRows(sel, NROLE === "admin") + mkLine(sel, NROLE === "admin") + (sel.note ? '<p class="mut">行政備註：' + E(sel.note) + "</p>" : "") + '<p class="mut">申請時間：' + E((sel.at || "").replace("T", " ").slice(0, 16)) + "</p></div>";
    }
    var m2 = {}; L.forEach(function (l) { m2[l.id] = sig(l); }); try { localStorage.setItem(seenKey(), JSON.stringify(m2)); } catch (e) {}
    return '<div class="card"><h3>🔔 本小隊請假總覽</h3><p class="mut" style="margin:0 0 6px">依行前訓練場次排列；點隊員名字可看假單內容與應繳文件。核准由行政端執行，核准後該次點名會自動轉為「請假」。</p>' +
      lvSum(L) + '<p class="mut" style="margin:4px 0 0"><i class="lvnew" style="position:static">新</i> ＝有新資料</p></div>' +
      grid + det;
  }
  /* ---------- 教師端（本小隊）／行政端（全部）：學生送出申請或上傳文件時跳出通知，並在「行訓請假審核」分頁顯示數字 ---------- */
  var NROLE = "";
  function scopeLv() { var t = NROLE === "teacher" ? myTeam() : ""; return KC.S.leaves.filter(function (l) { if (!isPT(l)) return false; if (!t) return true; var s = KC.student(l.sid); return s && s.team === t; }); }
  function upSig(l) { return [l.img || "", (l.docs || []).length, (l.rec || []).length, l.proof || ""].join("|"); }
  function nkey(k) { return "kclv" + k + ":" + KC.id + ":" + NROLE + ":" + (NROLE === "teacher" ? myTeam() : ""); }
  function ld(k) { try { return JSON.parse(localStorage.getItem(nkey(k)) || "null"); } catch (e) { return null; } }
  function svm(k, m) { try { localStorage.setItem(nkey(k), JSON.stringify(m)); } catch (e) {} }
  function curMap() { var m = {}; scopeLv().forEach(function (l) { m[l.id] = upSig(l); }); return m; }
  function newCount() { var v = ld("v") || {}; return scopeLv().filter(function (l) { return v[l.id] !== upSig(l); }).length; }
  function whatNew(l, old) {
    if (old == null) return l.byAdmin ? "由行政依口頭通知代為建立請假（第 " + l.n + " 次），請提醒學生補件" : "送出了新的請假申請";
    var o = old.split("|"), n = upSig(l).split("|"), a = [];
    if (n[0] && n[0] !== o[0]) a.push("簽名紙本申請單"); if (+n[1] > +o[1]) a.push("證明文件"); if (+n[2] > +o[2]) a.push("補訓紀錄"); if (n[3] && n[3] !== o[3]) a.push("補訓佐證");
    return a.length ? "上傳了" + a.join("、") : "";
  }
  function toast(html, ctx) {
    var box = document.getElementById("lvToast"); if (!box) { box = document.createElement("div"); box.id = "lvToast"; box.style.cssText = "position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:90;width:min(94vw,460px);display:flex;flex-direction:column;gap:6px"; document.body.appendChild(box); }
    var el = document.createElement("div"); el.style.cssText = "background:#1f2a37;color:#fff;border:2px solid #f2c14e;border-radius:12px;padding:10px 12px;box-shadow:0 6px 20px rgba(0,0,0,.35);font-size:15px";
    el.innerHTML = html + '<div style="margin-top:6px;text-align:right"><button class="sm pri" data-go="1">去查看</button> <button class="sm sec" data-x="1">關閉</button></div>';
    el.querySelector("[data-go]").onclick = function () { el.remove(); ctx.H.tab({ t: NROLE === "teacher" && ctx.V.lvn ? "lvn" : "leave" }); };
    el.querySelector("[data-x]").onclick = function () { el.remove(); };
    box.appendChild(el); setTimeout(function () { if (el.parentNode) el.remove(); }, 20000);
    try { if (navigator.vibrate) navigator.vibrate([150, 80, 150]); } catch (e) {}
    try { var A = new (window.AudioContext || window.webkitAudioContext)(), o = A.createOscillator(), g = A.createGain(); o.frequency.value = 880; o.connect(g); g.connect(A.destination); g.gain.value = .08; o.start(); o.stop(A.currentTime + .25); } catch (e) {}
  }
  function watch(ctx) {
    if (!KC.isReady) return; var old = ld("t"), cur = curMap();
    if (!old) { svm("t", cur); if (!ld("v")) svm("v", cur); return; }
    var msgs = []; scopeLv().forEach(function (l) { var w = whatNew(l, old[l.id]); if (w && old[l.id] !== upSig(l)) { var s = KC.student(l.sid) || { name: "學生" }, t = KC.team(s.team); msgs.push("<b>📎 " + E((t ? t.name + " " : "") + s.name) + "</b> " + E(w) + '<div style="opacity:.8;font-size:13px">第 ' + l.n + " 次" + E(C.noun || "") + "　" + E(l.type) + "</div>"); } });
    svm("t", cur); if (msgs.length === 1) toast(msgs[0], ctx); else if (msgs.length) toast("<b>🔔 有 " + msgs.length + " 筆新的請假更新</b>" + msgs.slice(0, 5).map(function (m) { return '<div style="margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,.2)">' + m + "</div>"; }).join("") + (msgs.length > 5 ? '<div style="opacity:.8">…還有 ' + (msgs.length - 5) + " 筆</div>" : ""), ctx);
    if (msgs.length) relabel();
  }
  function relabel() { try { var b = document.querySelector('nav.tabs button[data-t="leave"]'); if (b) b.textContent = tabLabel(); } catch (e) {} }
  function tabLabel() { var n = newCount(); return "行訓請假審核" + (n ? "（🔔" + n + "）" : ""); }
  function mount(role, ctx) {
    if (!C) return;
    NROLE = role;
      if (!document.getElementById("lvCss")) { var cs = document.createElement("style"); cs.id = "lvCss"; cs.textContent = ".lvg{display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:10px;margin:10px 0}.lvc{background:#fff;border:1px solid var(--line);border-radius:12px;padding:8px}.lvh{display:flex;flex-direction:column;align-items:center;border-bottom:1px solid var(--line);padding-bottom:6px;margin-bottom:6px}.lvh small{opacity:.65}.lvh span{font-size:12px;margin-top:2px}.lvp{display:flex;align-items:center;gap:6px;width:100%;text-align:left;border:1px solid var(--line);border-left:6px solid #ccc;border-radius:8px;background:#fafafa;padding:6px 8px;margin:4px 0;cursor:pointer;position:relative;font-size:14px}.lvp{flex-wrap:wrap;row-gap:3px}.lvp b{white-space:nowrap}.lvp .lvbr{flex-basis:100%;height:0}.lvp small{opacity:.75;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lvp .lvt{background:#eef2f7;color:#34506b;border-radius:6px;padding:0 6px;font-size:12px;font-weight:700;white-space:nowrap}.lvp em{font-style:normal;color:#fff;border-radius:99px;padding:1px 7px;font-size:12px;white-space:nowrap}.lvp.on{outline:2px solid var(--ac,#1b6f8c)}.lvnew{position:absolute;top:-7px;right:-4px;background:#d9534f;color:#fff;font-style:normal;font-size:11px;border-radius:99px;padding:0 6px}"; document.head.appendChild(cs); }
      ctx.H.lvPick = function (d) { lvSel = d.id || ""; ctx.render(); if (lvSel) setTimeout(function () { var e = document.getElementById("lvDet"); if (e) e.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50); };
      ctx.H.lvTeam = function (d, el) { lvF.team = el.value; ctx.render(); };
      ctx.H.lvSt = function (d) { lvF.st = d.v; ctx.render(); };

    if (role === "teacher" && KC.id === "g10") {
      var te = ["lvn", ""]; Object.defineProperty(te, 1, { get: function () { var n = unread(); return "🔔 請假通知" + (n ? "（" + n + "）" : ""); } });
      ctx.TABS.push(te); ctx.V.lvn = function () { var h = notifView(); svm("v", curMap()); setTimeout(relabel, 0); return h; };
    }
    var tb = ctx.TABS.filter(function (x) { return x[0] === "leave"; })[0];
    if (tb) { if (role === "student") Object.defineProperty(tb, 1, { get: function () { var n = 0; try { var me = ctx.me(); n = me ? absTodo("", me.id).length : 0; } catch (e) {} var m2 = 0; try { var me2 = ctx.me(); m2 = me2 ? admTodo("", me2.id).length : 0; } catch (e) {} return "行訓請假" + (n ? "（⚠️補請假 " + n + "）" : "") + (m2 ? "（📎待補件 " + m2 + "）" : ""); }, configurable: true }); else Object.defineProperty(tb, 1, { get: tabLabel, configurable: true }); }
    ctx.V.leave = function () { if (role === "student") return studentView(ctx); var h = reviewView(ctx, role); svm("v", curMap()); setTimeout(relabel, 0); return h; };
    if (role !== "student") setInterval(function () { try { watch(ctx); } catch (e) {} }, 4000);
    /* 補請假提醒：學生端首頁、小隊老師首頁與請假通知頁最上方 */
    if (role !== "admin") {
      var wrapV = function (k, fn) { var o = ctx.V[k]; if (o) ctx.V[k] = function () { var h = ""; try { h = fn(); } catch (e) {} return h + o.apply(this, arguments); }; };
      var fixFor = function () { if (role === "student") { var me = ctx.me(); return me ? fixCard("student", absTodo("", me.id)) + admCard("student", admTodo("", me.id)) : ""; } var t = myTeam(); return t ? fixCard("teacher", absTodo(t)) + admCard("teacher", admTodo(t)) : ""; };
      wrapV(ctx.V.hub ? "hub" : "home", fixFor);
      if (role === "teacher") { wrapV("lvn", fixFor); wrapV("roll", fixFor); }
    }
    if (role === "admin") {
      document.addEventListener("toggle", function (e) { if (e.target && e.target.id === "admnew") admNew.open = e.target.open; }, true);
      var keep = function () { var g = function (i) { var e = document.getElementById(i); return e ? e.value : ""; }; admNew.sid = g("an_s"); admNew.n = g("an_n"); admNew.type = g("an_t"); var r = document.querySelector("input[name=an_st]:checked"); if (r) admNew.st = r.value; };
      ctx.H.admNT = function (d, el) { keep(); admNew.open = true; admNew.team = el.value; admNew.sid = ""; ctx.render(); };
      ctx.H.admNew = function () {
        keep(); var g = function (i) { var e = document.getElementById(i); return e ? e.value.trim() : ""; }, a = admNew;
        if (!a.team) return alert("請選擇小隊"); if (!a.sid) return alert("請選擇學生"); if (!a.n) return alert("請選擇請假場次"); if (!a.type) return alert("請選擇假別");
        var st = KC.student(a.sid), n = +a.n, dup = KC.S.leaves.filter(function (l) { return isPT(l) && l.sid === a.sid && +l.n === n && l.status !== "rejected"; })[0];
        if (dup && !confirm((st ? st.name : "") + " 第 " + n + " 次已有一筆" + (dup.status === "approved" ? "已核准" : "審核中") + "的請假，仍要再建立一筆嗎？")) return;
        var reason = g("an_r") || "口頭通知";
        KC.S.leaves.push({ id: KC.uid(), kind: "pt", sid: a.sid, n: n, date: sessDate(n) || KC.today(), type: a.type, reason: reason, mode: "self", mk: 0, mdate: g("an_m"), docs: [], rec: [],
          sign: {}, late: false, status: a.st, done: false, proof: "", byAdmin: true, note: "行政代為建立（口頭通知）", at: new Date().toISOString() });
        var nm = st ? st.name : a.sid; admNew = { open: true, team: a.team, sid: "", n: "", type: "", st: a.st };
        ctx.done(); alert("已建立 " + nm + " 第 " + n + " 次" + C.noun + "的請假紀錄（" + (a.st === "approved" ? "已核准" : "待審核") + "）");
      };
    }
    ctx.H.ptFix = function (d) { if (d.id) lvSel = d.id; else { draft = { n: d.n }; lvSel = ""; } ctx.H.tab({ t: "leave" }); setTimeout(function () { var e = document.getElementById(d.id ? "lvDet" : "pt_n"); if (e) e.scrollIntoView({ behavior: "smooth", block: "center" }); }, 80); };
    var H = ctx.H, find = function (id) { return KC.S.leaves.filter(function (l) { return l.id === id; })[0]; };
    H.ptSubmit = function () {
      var me = ctx.me(), f = readForm();
      draft = f;
      if (!f.n) return alert("請選擇請假場次");
      f.date = sessDate(f.n) || KC.today();
      if (!f.type) return alert("請勾選事由（假別）");
      if (!f.reason) return alert("請填寫事由說明");
      f.mode = "self";
      if (!f.mdate) return alert("請填寫與活動組約定的補訓日期");
      if (!f.sign.parent || !f.sign.teacher) return alert("請先取得家長及導師簽名（紙本），再勾選確認");
      if (f.type === C.leadOnly && !f.sign.lead) return alert("公假須有帶隊老師或承辦單位簽名");
      var today = KC.today(), late = lateOf(f.type, f.date, today);
      if (C.selfDays && f.mode === "self" && f.mdate > addDays(f.date, C.selfDays) && !confirm("自行補訓須於請假後一個月（" + addDays(f.date, C.selfDays) + "）內完成，你填的日期超過期限，仍要送出嗎？")) return;
      if (late && !confirm("依規定這份申請已逾期（" + (/事後/.test(f.type) ? "活動後一週內" : "活動前一週") + "），將標示為逾期申請，仍要送出嗎？")) return;
      KC.S.leaves.push({ id: KC.uid(), kind: "pt", sid: me.id, n: +f.n, date: f.date, type: f.type, reason: f.reason, mode: "self", mk: 0, mdate: f.mdate, docs: [], rec: [],
        sign: f.sign, late: late, status: "pending", done: false, proof: "", at: new Date().toISOString() });
      draft = {}; ctx.done(); alert("線上申請已送出。證明文件與補訓紀錄可稍後在申請紀錄中補傳。接著請：①到活動組領取（或用「列印申請單」）紙本 ②家長、導師簽名 ③回到此頁「上傳簽名後的紙本申請單」。行政端審核通過才算請假完成。");
    };
    H.ptDocOk = function (d) { var l = find(d.id); if (!l) return; l.ok = l.ok || {}; l.ok[d.k] = !l.ok[d.k]; ctx.done(); };
    H.ptAssign = function (d, el) { var l = find(d.id); if (!l) return; l.assign = el.value || ""; l.assignAt = l.assign ? new Date().toISOString() : ""; ctx.done(); };
    H.ptMkSet = function (d, el) { var l = find(d.id); if (!l) return; l.mk = +el.value || 0; l.mdate = l.mk ? sessDate(l.mk) : ""; ctx.done(); };
    H.ptAtt = function (d, el) {
      var f = el.files && el.files[0], l = find(d.id); if (!f || !l) return;
      var lim = KC.mode === "cloud" ? 600 * 1024 : 5 * 1024 * 1024, isPdf = /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name);
      var rd = function (file) { return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = rej; fr.readAsDataURL(file); }); };
      var get = isPdf ? (f.size > lim ? Promise.reject(new Error("PDF 超過 " + Math.round(lim / 1024) + " KB，請改拍照上傳或壓縮後再傳")) : rd(f)) : (window.KCD && KCD.photo ? KCD.photo(f).then(function (p) { return p.big; }) : Promise.reject(new Error("上傳功能未載入")));
      var byA = role === "admin";
      return get.then(function (u) { var id = KC.uid(), pid = "pa|" + d.id + "|" + id; return KCH.put(pid, u).then(function () {
        ctx.sync(); var L = find(d.id); if (!L) return; var k = d.k; L[k] = L[k] || []; L[k].push({ id: id, pid: pid, name: f.name, mime: isPdf ? "application/pdf" : "image/jpeg", at: new Date().toISOString(), by: byA ? "行政代傳" : "" }); ctx.done();
      }); }).catch(function (e) { alert("上傳失敗：" + (e && e.message || e)); });
    };
    H.ptAttDel = function (d, el, ev) { if (ev) ev.preventDefault(); var l = find(d.id); if (!l || !confirm("刪除這個檔案？")) return; var it = (l[d.k] || [])[+d.i]; if (it && it.pid) KCH.del(it.pid); (l[d.k] || []).splice(+d.i, 1); ctx.done(); };
    H.ptAttView = function (d, el, ev) {
      if (ev) ev.preventDefault(); var l = find(d.id), it = l && (l[d.k] || [])[+d.i]; if (!it) return;
      KCH.get(it.pid).then(function (u) {
        if (!u) return alert("找不到檔案內容");
        var o = document.createElement("div"); o.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.88);z-index:80;display:flex;flex-direction:column;padding:10px;gap:8px";
        o.innerHTML = '<div style="display:flex;gap:8px;align-items:center;color:#fff"><b style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + E(it.name) + '</b><a class="sm" data-a="dl" download="' + E(it.name) + '" style="color:#fff;border:1px solid #fff;border-radius:99px;padding:4px 12px;text-decoration:none">下載</a><button class="sm" data-a="x">✕ 關閉</button></div><div data-a="b" style="flex:1;min-height:0;background:#fff;border-radius:10px;overflow:auto;text-align:center"></div>';
        document.body.appendChild(o); o.addEventListener("click", function (e) { if (e.target.getAttribute && e.target.getAttribute("data-a") === "x") o.remove(); });
        var bd = o.querySelector("[data-a=b]"), show = function (url) { o.querySelector("[data-a=dl]").href = url; bd.innerHTML = it.mime === "application/pdf" ? '<iframe src="' + url + '" style="width:100%;height:100%;border:0"></iframe>' : '<img src="' + url + '" style="max-width:100%">'; };
        if (it.mime === "application/pdf" && u.indexOf("data:") === 0) fetch(u).then(function (r) { return r.blob(); }).then(function (b) { show(URL.createObjectURL(b)); }); else show(u);
      });
    };
    H.ptProof = function (d) {
      var l = find(d.id), e = document.getElementById("pf_" + d.id); if (!l || !e) return;
      if (!e.value.trim()) return alert("請填寫佐證連結或說明");
      l.proof = e.value.trim(); l.proofAt = new Date().toISOString(); ctx.done(); alert("已送出，待老師確認");
    };
    H.ptReview = function (d) {
      var l = find(d.id); if (!l) return;
      if (d.v === "approved" && isPT(l)) {
        if (!l.img) return alert("學生尚未上傳簽名後的紙本申請單，無法核准");
        var lack = reqDocs(l).filter(function (x) { return x.req && (!x.have || !(l.ok && l.ok[x.k])); }).map(function (x) { return x.have ? x.label + "（尚未核准）" : x.label + "（未繳）"; });
        if (lack.length && !confirm("以下文件尚未齊全／審核：\n・" + lack.join("\n・") + "\n\n仍要核准請假嗎？")) return;
      }
      if (d.v === "rejected") { var n = prompt("退回原因（選填，學生會看到）", l.note || ""); if (n === null) return; l.note = n.trim(); }
      l.status = d.v; ctx.done();
    };
    H.ptView = function (d) { var l = find(d.id); if (l && l.img && window.KCD) KCD.showPhoto(l.img.pid, l.img.thumb); };
    H.ptUp = function (d, el) {
      var f = el.files && el.files[0]; if (!f) return; if (!window.KCD || !KCD.photo) return alert("上傳功能未載入");
      KCD.photo(f).then(function (p) { var pid = "lv|" + d.id + "|" + Date.now(); return KCH.put(pid, p.big).then(function () {
        ctx.sync(); var l = find(d.id); if (!l) return; if (l.img && l.img.pid) KCH.del(l.img.pid);
        l.img = { pid: pid, thumb: p.thumb, at: new Date().toISOString(), by: role === "admin" ? "行政代傳" : "" }; if (l.status === "rejected") l.status = "pending"; ctx.done();
        alert(role === "admin" ? "已代為上傳紙本申請單。" : "已上傳，待行政端審核。審核通過後才算請假完成。");
      }); }).catch(function (e) { alert("上傳失敗：" + (e && e.message || e)); });
    };
    /* 行政端協助補件：用按鈕開檔案選擇（行政端 change 事件只處理下拉選單） */
    H.ptAdmUp = function (d) {
      var inp = document.createElement("input"); inp.type = "file"; inp.accept = d.k === "paper" ? "image/*" : "image/*,application/pdf"; inp.multiple = d.k !== "paper"; inp.style.display = "none"; document.body.appendChild(inp);
      inp.onchange = function () {
        var fs = [].slice.call(inp.files || []); inp.remove(); if (!fs.length) return; window.__ptByAdmin = true;
        if (d.k === "paper") { H.ptUp({ id: d.id }, { files: fs }); return; }
        fs.reduce(function (p, f) { return p.then(function () { return H.ptAtt({ id: d.id, k: d.k }, { files: [f] }); }); }, Promise.resolve());
      };
      inp.click();
    };
    H.ptMdate = function (d) { var l = find(d.id); if (!l) return; var v = prompt("補訓日期（YYYY-MM-DD）", l.mdate || ""); if (v === null) return; v = v.trim(); if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return alert("格式請用 YYYY-MM-DD"); l.mdate = v; ctx.done(); };
    H.ptDone = function (d) { var l = find(d.id); if (l) { l.done = d.v === "1"; l.doneAt = l.done ? new Date().toISOString() : ""; ctx.done(); } };
    H.ptNote = function (d) { var l = find(d.id); if (!l) return; var n = prompt("備註（學生可看到）", l.note || ""); if (n === null) return; l.note = n.trim(); ctx.done(); };
    H.ptPrint = function (d) { var l = find(d.id); if (l) printForm(l); };
    H.ptDel = function (d) { if (!confirm("確定刪除這筆申請？")) return; KC.S.leaves = KC.S.leaves.filter(function (l) { return l.id !== d.id; }); ctx.done(); };
    H.ptExport = function () {
      KC.csv(C.noun + "請假補訓申請", [["班級", "姓名", "學號", KC.cfg.unit, "場次", "請假日期", "假別", "事由", "補訓方式", "補訓日期", "逾期申請", "審核", "補訓完成", "佐證", "備註", "申請時間"]].concat(
        KC.S.leaves.map(function (l) {
          var s = KC.student(l.sid) || {}, t = KC.team(s.team);
          return [s.cls, s.name, s.id || l.sid, t ? t.name : "", isPT(l) ? "第" + l.n + "次" : "", l.date, l.type, l.reason, l.mode === "other" ? "公辦場次" : l.mode === "self" ? "自行補訓" : "", l.mdate || "",
            l.late ? "是" : "", l.status === "approved" ? "已核准" : l.status === "rejected" ? "已退回" : "待審", l.done ? "是" : "", l.proof || "", l.note || "", l.at || ""];
        })));
    };
    /* 草稿：雲端同步重繪時不遺失已填內容 */
    document.addEventListener("input", function (e) { if (e.target.closest && e.target.closest("#ptf")) draft = readForm(); });
    document.addEventListener("change", function (e) { if (e.target.closest && e.target.closest("#ptf")) draft = readForm(); });
  }
  return { mount: mount, enabled: !!C };
})();
