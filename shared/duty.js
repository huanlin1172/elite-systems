/* G10 單車環臺：小隊幹部入口（教師端）＋ 幹部回報（行政端）
   小隊長：點名／裝備檢核　副小隊長：行為表現／特殊狀況　環保長：午餐前後照片　資訊長：每日訓練照片（5 張）　行政長：正式活動 10 天手冊資料
   資料存在 att["<類型>:pt<次>"]["t<小隊>"]（團隊層級）或 [學生id]（個人層級）；照片檔存 KCH（雲端 photos／單機 IndexedDB）。 */
var KCD = (function () {
  var E = KC.esc, D = window.G10_CREW;
  if (window.ACT !== "g10" || !D) return { enabled: false };
  var TR = [["2025-12-06", "第1次"], ["2025-12-20", "第2次"], ["2026-01-11", "第3次"], ["2026-03-07", "第4次"], ["2026-03-15", "第5次"], ["2026-03-21", "第6次"]];
  var RL = [["leader", "🧭 小隊長", "小隊員點名、裝備檢核"], ["vice", "🤝 副小隊長", "小隊員行為表現、特殊狀況記錄"], ["eco", "🌱 環保長", "中午用餐點拍照回報（用餐前、用餐後各一張）"], ["info", "📷 資訊長", "每日訓練照片（5 張）與訓練影片（1～3 支）上傳"], ["admin", "📋 行政長", "行前訓練單車手冊檢核、10天正式環臺手冊上傳"]];
  var HBK = ["已完成", "未完整", "未繳交"], HCLS = { 已完成: "ok", 未完整: "wn", 未繳交: "no" };
  var BEH = ["優良", "良好", "尚可", "需關注"], BCLS = { 優良: "ok", 良好: "ok", 尚可: "wn", 需關注: "no" };
  var ui = { n: 1, role: "leader", team: "", day: 0, adm: "hbk", hbDay: 1 }, ROLE = "", ctxRef = null;
  var FMAX = function () { return KC.mode === "cloud" ? 600 * 1024 : 5 * 1024 * 1024; };
  function sess(n) { return "pt" + (n || ui.n); }
  function myTid() { if (ROLE === "student") { var m = ctxRef.me(); return m ? m.team : ""; } return ROLE === "teacher" ? (window.KCW && KCW.scopeTeam("teacher")) : ui.team; }
  function allowed() { if (ROLE === "student") return (window.KCW && KCW.cadreRoles(ctxRef.me())) || []; return RL.map(function (r) { return r[0]; }); }
  function tinfo(tid) { return D.teams.filter(function (t) { return "t" + t.no === tid; })[0]; }
  function rec(kind, key, create) {
    var A = KC.S.att, k = kind + ":" + sess(), m = A[k] = A[k] || {};
    if (!m[key] && create) m[key] = {}; return m[key];
  }
  function stamp() { return new Date().toLocaleString("zh-TW", { hour12: false }); }
  function ensureSessions() {
    var S = KC.S, ch = false;
    TR.forEach(function (t, i) { var id = "pt" + (i + 1), ex = S.sessions.filter(function (x) { return x.id === id; })[0]; if (ex) t[0] = ex.date; if (!ex) { S.sessions.push({ id: id, title: "第" + (i + 1) + "次行前訓練", date: t[0] }); ch = true; } });
    return ch;
  }
  function nl(x) { return E(x).replace(/\n/g, "<br>"); }

  /* ---------- 圖片處理 ---------- */
  function load(file) { return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = function () { rej(fr.error); }; fr.readAsDataURL(file); }); }
  function shrink(file, max, q) {
    return load(file).then(function (u) { return new Promise(function (res, rej) {
      var im = new Image(); im.onload = function () { var s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", q)); };
      im.onerror = function () { rej(new Error("不是有效的圖片")); }; im.src = u; }); });
  }
  function photo(file) {      /* → {big, thumb}；大圖壓到 FMAX 以內 */
    var lim = Math.min(FMAX(), 600 * 1024);
    return shrink(file, 1280, .72).then(function (big) { var q = .6; return (function again(b) { if (b.length * .75 <= lim || q < .3) return b; q -= .1; return shrink(file, 1000, q).then(again); })(big); })
      .then(function (big) { return shrink(file, 220, .6).then(function (th) { return { big: big, thumb: th }; }); });
  }
  function showPhoto(pid, thumb) {
    var o = document.createElement("div"); o.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.88);z-index:80;display:flex;align-items:center;justify-content:center;padding:16px;cursor:zoom-out";
    o.innerHTML = '<div style="text-align:center"><img src="' + E(thumb || "") + '" style="max-width:100%;max-height:82vh;border-radius:10px"><div style="margin-top:10px"><a class="dl" style="color:#fff;border:1px solid #fff;border-radius:99px;padding:6px 16px;text-decoration:none" download="photo.jpg">下載原圖</a>　<span style="color:#fff;opacity:.7">點任一處關閉</span></div></div>'; o.onclick = function (e) { if (!e.target.classList.contains("dl")) o.remove(); }; document.body.appendChild(o);
    KCH.get(pid).then(function (u) { if (u) { o.querySelector("img").src = u; o.querySelector(".dl").href = u; } });
  }

  var css = document.createElement("style");
  css.textContent = ".dpill{display:inline-block;border:1px solid var(--line);border-radius:99px;padding:6px 12px;margin:3px;cursor:pointer;background:#fff;font-size:14px}.dpill.on{background:var(--ac,#7b4fa0);color:#fff;border-color:var(--ac,#7b4fa0)}" +
    ".dph{display:inline-block;position:relative;margin:4px}.dph img{width:104px;height:104px;object-fit:cover;border-radius:10px;border:1px solid var(--line);cursor:zoom-in;display:block}.dph .x{position:absolute;top:-6px;right:-6px;border-radius:50%;width:24px;height:24px;padding:0;line-height:22px}" +
    ".dbeh button.lt{background:#3a7bd5;color:#fff;border-color:#3a7bd5;opacity:1}" +
    ".hbst th,.hbst td{white-space:nowrap;padding:5px 6px}.hbst td:first-child{position:sticky;left:0;background:var(--card);z-index:1}" +
    ".dbeh button{padding:4px 10px;margin:2px;border:1px solid var(--line);border-radius:99px;background:#fff;cursor:pointer}.dbeh button.on{color:#fff}.dbeh button.on.ok{background:#2e9e5b}.dbeh button.on.wn{background:#e0a21b}.dbeh button.on.no{background:#d9534f}";
  document.head.appendChild(css);

  /* ---------- 教師端：幹部入口 ---------- */
  function pills(o) {
    return '<div>' + TR.map(function (t, i) { return '<span class="dpill' + (ui.n === i + 1 ? " on" : "") + '" data-do="dN" data-n="' + (i + 1) + '">' + t[1] + '<br><small>' + KC.md(t[0]) + "</small></span>"; }).join("") + "</div>";
  }
  function rolePills(t) {
    return '<div style="margin-top:6px">' + RL.filter(function (r) { return allowed().indexOf(r[0]) >= 0; }).map(function (r) { return '<span class="dpill' + (ui.role === r[0] ? " on" : "") + '" data-do="dRole" data-r="' + r[0] + '">' + r[1] + '<br><small>' + E(t.roles[r[0]] || "") + "</small></span>"; }).join("") + "</div>";
  }
  function dutyView() {
    var tid = myTid(), t = tinfo(tid);
    if (!t) return '<div class="card"><p class="mut">找不到小隊資料。</p></div>';
    var al = allowed(); if (!al.length) return '<div class="card"><p class="mut">你不是小隊幹部，沒有幹部任務。</p></div>';
    if (al.indexOf(ui.role) < 0) ui.role = al[0];
    var role = RL.filter(function (r) { return r[0] === ui.role; })[0], body = "";
    var head = '<div class="card"><h3>🎖️ ' + (ROLE === "student" ? "幹部任務" : "小隊幹部入口") + '　<small class="mut">' + KC.tcode(t) + "</small></h3>" + (ui.role === "admin" ? '<div class="seg" style="margin:6px 0"><button class="' + (ui.adm === "hbk" ? "on s2" : "") + '" data-do="dAdm" data-v="hbk">📒 行前訓練單車手冊</button><button class="' + (ui.adm === "hb" ? "on s2" : "") + '" data-do="dAdm" data-v="hb">📋 10天正式環臺手冊</button></div>' : "") + (ui.role === "admin" && ui.adm === "hb" ? "" : '<p class="mut" style="margin:0">先選擇訓練場次：</p>' + pills()) + rolePills(t) + '<p class="mut" style="margin:6px 0 0"><b>' + role[1] + "</b>：" + role[2] + "</p></div>";
    var nk = { leader: "att", vice: "beh", eco: "eco", info: "info", admin: ui.adm === "hb" ? "hb" : "hbk" }[ui.role];
    return head + noteShow(nk, tid, ui.n) + ({ leader: leaderV, vice: viceV, eco: ecoV, info: infoV, admin: adminV }[ui.role])(tid, t);
  }
  function members(tid, sid) { return sid ? KC.sessMembers(tid, sid) : KC.S.students.filter(function (s) { return s.team === tid && s.signup; }); }
  function leaderV(tid, t) {
    var x = KC.S.sessions.filter(function (y) { return y.id === sess(); })[0], ms = members(tid, sess()), cnt = { 出席: 0, 遲到: 0, 請假: 0, 缺席: 0, "": 0 };
    ms.forEach(function (s) { cnt[x ? KC.statusFor(x, s) : ""]++; });
    var rows = ms.map(function (s) {
      var cur = x ? KC.statusFor(x, s) : "";
      return "<tr><td>" + E(s.name) + KC.mkTag(sess(), s.id) + (x && KC.leaveTag ? KC.leaveTag(x, s) : "") + '</td><td><div class="seg">' + KC.STATUS.map(function (k, i) { return '<button class="' + (cur === k ? "on s" + i : "") + '" data-do="dMark" data-s="' + E(s.id) + '" data-v="' + k + '">' + k + "</button>"; }).join("") + "</div></td></tr>";
    }).join("");
    return '<div class="card"><h3>小隊員點名　<small class="mut">' + TR[ui.n - 1][1] + "行前訓練 " + TR[ui.n - 1][0] + '</small></h3><p class="mut">出席 ' + cnt.出席 + "　遲到 " + cnt.遲到 + "　請假 " + cnt.請假 + "　缺席 " + cnt.缺席 + "　未點 " + cnt[""] + '（學生送出假單後自動帶入請假，含審核中）</p><div class="row"><button class="sec" data-do="dAllIn">未點名者全部出席</button><button class="dng" data-do="dClr">一鍵取消點名</button></div><div class="scroll"><table><tr><th>姓名</th><th>狀態</th></tr>' + rows + "</table></div></div>" +
      '<div class="card"><h3>裝備檢核</h3><p class="mut">依「裝備檢核表」逐位檢查本小隊隊員的必帶裝備。</p><div class="row"><button class="pri" data-do="dGear">開啟本場次裝備檢核 →</button></div></div>';
  }
  function viceV(tid, t) {
    var ms = members(tid), B = rec("beh", "_"), A = KC.S.att["beh:" + sess()] || {}, sp = (rec("sp", tid) || {}).items || [];
    var rows = ms.map(function (s) {
      var r = A[s.id] || {};
      return "<tr><td>" + E(s.name) + '</td><td class="dbeh">' + BEH.map(function (k) { return '<button class="' + BCLS[k] + (r.r === k ? " on" : "") + '" data-do="dBeh" data-s="' + E(s.id) + '" data-v="' + k + '">' + k + "</button>"; }).join("") + '</td><td><input data-dnote="' + E(s.id) + '" placeholder="行為說明（選填）" value="' + E(r.note || "") + '" style="width:100%;min-width:140px"></td></tr>';
    }).join("");
    return '<div class="card"><h3>小隊員行為表現　<small class="mut">' + TR[ui.n - 1][1] + "行前訓練</small></h3><div class=\"scroll\"><table><tr><th>姓名</th><th>表現</th><th>說明</th></tr>" + rows + "</table></div></div>" +
      '<div class="card"><h3>特殊狀況記錄</h3><div class="row"><select id="dsp_s"><option value="">（全隊／非特定隊員）</option>' + ms.map(function (s) { return '<option value="' + E(s.id) + '">' + E(s.name) + "</option>"; }).join("") + '</select></div><textarea id="dsp_t" placeholder="例：身體不適、擦傷、單車故障、遲到原因…"></textarea><div class="row"><button class="pri" data-do="dSpAdd">新增記錄</button></div>' +
      (sp.slice().reverse().map(function (it) { var s = KC.student(it.sid); return '<div class="nt"><div class="mut">' + E(it.at) + (s ? "　" + E(s.name) : "") + ' <button class="sm dng" data-do="dSpDel" data-id="' + E(it.id) + '">刪除</button></div>' + nl(it.text) + "</div>"; }).join("") || '<p class="mut">本場次尚無記錄</p>') + "</div>";
  }
  function phBox(p, kind, extra) {
    return '<span class="dph"><img src="' + E(p.thumb) + '" alt="" data-do="dView" data-pid="' + E(p.pid) + '" data-th="' + E(p.thumb) + '"><button class="dng x" data-do="dPhDel" data-k="' + kind + '" data-id="' + E(p.id) + '"' + (extra || "") + '>×</button></span>';
  }
  function ecoV(tid) {
    var r = rec("eco", tid) || {};
    function slot(k, lab) { return '<div style="margin:8px 0"><b>' + lab + "</b><div>" + (r[k] ? phBox(r[k], k) : '<span class="mut">尚未上傳</span>') + '</div><input type="file" accept="image/*" capture="environment" data-dup="eco" data-k="' + k + '"></div>'; }
    return '<div class="card"><h3>午餐用餐點拍照回報　<small class="mut">' + TR[ui.n - 1][1] + "行前訓練</small></h3><p class=\"mut\">用餐前、用餐後各拍一張，確認環境整潔。重新選檔會取代舊照片。</p>" + slot("before", "🍱 用餐前") + slot("after", "🧹 用餐後") +
      '<input id="deco_n" placeholder="備註（選填，例：用餐地點）" value="' + E(r.note || "") + '" style="width:100%" data-dnote2="eco"></div>';
  }
  function vidList(r, del) {
    var L = (r && r.vids) || [];
    return L.map(function (v) { var u = v.drive ? "https://drive.google.com/file/d/" + encodeURIComponent(v.drive) + "/view" : v.url; return '<div class="row" style="gap:6px;align-items:flex-start"><span>🎬 <a href="' + E(u) + '" target="_blank" rel="noopener">' + E(v.title || "觀看影片") + "</a> <small class=\"mut\">" + (v.drive ? "☁️ 系統雲端　" + (v.size ? (v.size / 1048576).toFixed(1) + " MB　" : "") : "🔗 連結　") + (v.min ? v.min + " 分鐘　" : "") + E(v.at || "") + "</small>" + (v.note ? "<br><small>備註：" + E(v.note) + "</small>" : "") + "</span>" + (del ? '<button class="sm dng" data-do="dVidDel" data-id="' + E(v.id) + '">刪除</button>' : "") + "</div>"; }).join("");
  }
  function infoV(tid) {
    var r = rec("info", tid) || {}, L = r.list || [], left = 5 - L.length;
    return '<div class="card"><h3>每日訓練照片　<small class="mut">' + TR[ui.n - 1][1] + "行前訓練（" + L.length + '/5）</small></h3>' + (L.length ? "<div>" + L.map(function (p) { return phBox(p, "info"); }).join("") + "</div>" : '<p class="mut">尚未上傳</p>') +
      (left > 0 ? '<div class="row"><input type="file" accept="image/*" multiple data-dup="info"><span class="mut">還可上傳 ' + left + " 張</span></div>" : '<p class="mut">已達 5 張上限；刪除後可再上傳。</p>') + "</div>" +
      '<div class="card"><h3>🎬 訓練影片　<small class="mut">' + TR[ui.n - 1][1] + "行前訓練（已上傳 " + ((r.vids || []).length) + ' 支；可上傳 1～3 支，每支最長 5 分鐘，上傳 1 支即完成）</small></h3>' + (vidList(r, true) || '<p class="mut">尚未上傳</p>') +
      ((r.vids || []).length < 3 ? (KC.cloud && KC.cloud.driveOn && KC.cloud.driveOn() ?
        '<p class="mut" style="margin:6px 0">直接選擇手機裡的影片上傳，會存到系統的雲端硬碟。每支最長 5 分鐘；建議用 720p 拍攝，檔案較小、上傳較快（上傳時請保持此頁開啟）。</p><div class="row"><input id="dvt" placeholder="影片名稱（選填）"><select id="dvm">' + [1, 2, 3, 4, 5].map(function (m) { return '<option value="' + m + '"' + (m === 5 ? " selected" : "") + ">長度 " + m + " 分鐘" + (m === 5 ? "（上限）" : "") + "</option>"; }).join("") + '</select></div><div class="row"><input id="dvn" placeholder="備註（拍攝內容、人物、地點…）" style="min-width:200px;flex:1"></div><div class="row"><label class="pri" style="display:inline-block;cursor:pointer;padding:8px 14px;border-radius:8px">📤 選擇影片並上傳<input type="file" accept="video/*" data-dvup="1" style="display:none"></label><span id="dvprog" class="mut"></span></div>'
        : '<p class="mut" style="margin:6px 0">⚠️ 行政端尚未啟用系統雲端，暫時無法直接上傳影片。</p>') : '<p class="mut">已達 3 支上限；刪除後可再新增。</p>') + "</div>";
  }
  function adminV(tid) { return ui.adm === "hb" ? hbUpV(tid) : hbkV(tid); }
  /* 行政長：行前訓練後檢核每位小隊員的手冊書寫／繳交狀況，完成後回報小隊老師與行政端 */
  /* 繳交期限：att["hbk:ptN"].DL = { at:"YYYY-MM-DDTHH:MM", by, set }；超過期限後只有行政端能改 */
  function hbkEff(r) { return r && r.late ? "已補繳" : (r && r.r) || ""; }   /* 行政端註記補繳日期者，狀態顯示「已補繳」 */
  function hbkDL(sid) { var d = ((KC.S.att["hbk:" + sid] || {}).DL || {}).at; return d || ""; }
  function hbkLocked(sid) { var d = hbkDL(sid); return !!d && ROLE !== "admin" && Date.now() > new Date(d).getTime(); }
  function dlFmt(d) { if (!d) return ""; var x = new Date(d); return (x.getMonth() + 1) + "/" + x.getDate() + " " + ("0" + x.getHours()).slice(-2) + ":" + ("0" + x.getMinutes()).slice(-2); }
  function hbkV(tid) {
    var ms = members(tid, sess()), A = KC.S.att["hbk:" + sess()] || {}, fin = A["T:" + tid], cnt = { 已完成: 0, 未完整: 0, 未繳交: 0, "": 0 }, late = 0;
    var dl = hbkDL(sess()), lock = hbkLocked(sess()), adm = ROLE === "admin", passed = dl && Date.now() > new Date(dl).getTime();
    ms.forEach(function (s) { var e = hbkEff(A[s.id]); if (e === "已補繳") late++; else cnt[e]++; });
    var rows = ms.map(function (s) {
      var r = A[s.id] || {}, dis = lock ? " disabled" : "";
      var lc = adm ? '<td><input type="date" data-dlate="' + E(s.id) + '" value="' + E(r.late || "") + '" title="補繳日期" style="min-width:130px"></td>' : "";
      var lb = r.late ? '<button class="lt on" disabled title="行政端註記補繳">✅ 已補繳 ' + E(KC.md(r.late)) + "</button>" : "";
      return "<tr><td>" + E(s.name) + '</td><td class="dbeh">' + HBK.map(function (k) { return '<button class="' + HCLS[k] + (r.r === k && !r.late ? " on" : "") + '" data-do="dHbk" data-s="' + E(s.id) + '" data-v="' + k + '"' + (dis || (r.late && !adm ? " disabled" : "")) + ">" + k + "</button>"; }).join("") + lb + '</td><td><input data-dhbk="' + E(s.id) + '" placeholder="說明（選填，例：缺第 3 頁心得）" value="' + E(r.note || "") + '" style="width:100%;min-width:140px"' + dis + "></td>" + lc + "</tr>";
    }).join("");
    var dlBar = dl ? (passed ? '<div style="margin:6px 0;padding:8px 10px;border-radius:10px;background:var(--nob);color:var(--no)"><b>⏰ 已超過繳交期限（' + dlFmt(dl) + "）</b>" + (adm ? "，小隊老師與行政長已無法修改；行政端仍可修改，並可在「補繳」欄註記補繳日期。" : "，已無法再修改繳交狀態；補繳請洽行政端。") + "</div>"
      : '<div style="margin:6px 0;padding:8px 10px;border-radius:10px;background:var(--wnb);color:var(--wn)">⏰ 繳交期限：<b>' + dlFmt(dl) + "</b> 前（期限後只有行政端可以修改）</div>") : "";
    return '<div class="card"><h3>📒 行前訓練單車手冊檢核　<small class="mut">' + TR[ui.n - 1][1] + "行前訓練 " + TR[ui.n - 1][0] + "</small></h3>" +
      dlBar + '<p class="mut">訓練結束後，逐一檢查每位隊員單車手冊的書寫與繳交狀況。已完成 ' + cnt.已完成 + "　未完整 " + cnt.未完整 + "　未繳交 " + cnt.未繳交 + "　未檢核 " + cnt[""] + (late ? "　已補繳 " + late : "") + "</p>" +
      (lock ? "" : '<div class="row"><button class="sec" data-do="dHbkAll">未檢核者全部設為「已完成」</button></div>') + '<div class="scroll"><table><tr><th>姓名</th><th>手冊狀況</th><th>說明</th>' + (adm ? "<th>補繳日期</th>" : "") + "</tr>" + rows + "</table></div>" +
      '<div class="row" style="margin-top:10px">' + (fin ? '<span class="badge ok">✔ 已回報 ' + E(fin.at) + "</span>" + (lock ? "" : '<button class="sm sec" data-do="dHbkSend">更新回報</button>') : lock ? '<span class="badge no">期限內未回報</span>' : '<button class="pri" data-do="dHbkSend">✅ 檢核完成，回報小隊老師與行政端</button>') + "</div>" +
      '<p class="mut" style="margin:6px 0 0">回報後，小隊老師在「✅ 任務檢核」、行政端在「📒 行前訓練單車手冊」會看到本次結果；之後修改也會即時更新。</p></div>';
  }
  /* ---------- 10天正式環臺：每位學生每天上傳自己的心得（文字＋照片／PDF） ----------
     資料：att["hbs:d<天>"][學生id] = { text, files:[{id,pid,name,size,type,thumb}], at }
     學生端：每人只能上傳、看自己的；行政長另有「小隊員上傳狀態」表（只看有沒有交，看不到內容）
     教師端、行政端：小隊員 × 10 天狀態表，點格子可看內容 */
  var DAYS10 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  function hbsRec(sid, d) { var m = KC.S.att["hbs:d" + d]; return m && m[sid] ? m[sid] : null; }
  function hbsAny(sid, d) { var r = hbsRec(sid, d); return !!(r && ((r.text || "").trim() || (r.files || []).length)); }
  function hbsHas(sid, d) { var r = hbsRec(sid, d); return hbsAny(sid, d) && !r.ret; }   /* 被退回重繳的不算已交 */
  function hbsRe(sid, d) { var r = hbsRec(sid, d); return !!(r && r.ret); }
  function hbsMembers(tid) { return members(tid).slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), "zh-Hant"); }); }
  function hbsFiles(L, edit, d) {
    return (L || []).map(function (f) {
      return f.thumb ? '<span class="dph"><img src="' + E(f.thumb) + '" alt="" data-do="hbsPh" data-pid="' + E(f.pid) + '" data-th="' + E(f.thumb) + '">' + (edit ? '<button class="dng x" data-do="hbsDel" data-d="' + d + '" data-id="' + E(f.id) + '">×</button>' : "") + "</span>"
        : '<div class="row" style="gap:6px"><a href="#" data-do="dHbDl" data-pid="' + E(f.pid) + '" data-n="' + E(f.name) + '">📄 ' + E(f.name) + '</a><span class="mut">' + Math.round((f.size || 0) / 1024) + " KB</span>" + (edit ? '<button class="sm dng" data-do="hbsDel" data-d="' + d + '" data-id="' + E(f.id) + '">刪除</button>' : "") + "</div>";
    }).join("");
  }
  function hbsContent(sid, d) {
    var r = hbsRec(sid, d); if (!r || !hbsAny(sid, d)) return '<p class="mut" style="margin:0">尚未上傳</p>';
    return ((r.text || "").trim() ? '<div style="white-space:pre-wrap;line-height:1.7;background:rgba(0,0,0,.03);border:1px solid var(--line);border-radius:10px;padding:8px 10px">' + E(r.text) + "</div>" : "") +
      ((r.files || []).length ? '<div style="margin-top:6px">' + hbsFiles(r.files) + "</div>" : "") + '<p class="mut" style="font-size:12px;margin:4px 0 0">上傳時間：' + E(r.at || "") + "</p>";
  }
  /* 小隊員 × 10 天狀態表；content＝可點格子看內容（教師端、行政端） */
  function hbsTable(tid, content) {
    var ms = hbsMembers(tid), sel = ui.hbsSel || {};
    var cnt = DAYS10.map(function (d) { return ms.filter(function (s) { return hbsHas(s.id, d); }).length; });
    var h = '<div class="scroll"><table class="gt hbst"><tr><th>姓名</th>' + DAYS10.map(function (d) { return '<th style="text-align:center">D' + d + "</th>"; }).join("") + '<th style="text-align:center">已交</th></tr>' +
      '<tr style="background:rgba(0,0,0,.03)"><td class="mut">已交人數</td>' + cnt.map(function (n) { return '<td style="text-align:center"><small>' + n + "/" + ms.length + "</small></td>"; }).join("") + "<td></td></tr>" +
      ms.map(function (s) {
        var n = 0; return "<tr><td>" + E(s.name) + "</td>" + DAYS10.map(function (d) {
          var ok = hbsHas(s.id, d), re = hbsRe(s.id, d); if (ok) n++; var on = content && sel.sid === s.id && sel.d === d;
          return '<td style="text-align:center' + (on ? ";background:rgba(58,123,213,.15)" : "") + (content && (ok || re) ? ';cursor:pointer" data-do="hbsSee" data-s="' + E(s.id) + '" data-d="' + d + '" title="點一下看內容"' : '"') + ">" + (ok ? '<span class="badge ok">✔</span>' : re ? '<span class="badge no" title="已退回重繳">↩</span>' : '<span class="mut">—</span>') + "</td>";
        }).join("") + '<td style="text-align:center">' + chip([n, 10]) + "</td></tr>";
      }).join("") + "</table></div>";
    if (content && sel.sid && sel.tid === tid) {
      var st = KC.student(sel.sid);
      if (st) h += '<div class="card" id="hbsDet" style="margin-top:10px;border:2px solid #3a7bd5"><div class="row" style="justify-content:space-between"><h4 style="margin:0">' + E(st.name) + "　Day " + sel.d + " 心得</h4><span>" +
        '<button class="sm sec" data-do="hbsSee" data-s="' + E(sel.sid) + '" data-d="' + (sel.d - 1) + '"' + (sel.d > 1 ? "" : " disabled") + '>‹ 前一天</button> <button class="sm sec" data-do="hbsSee" data-s="' + E(sel.sid) + '" data-d="' + (sel.d + 1) + '"' + (sel.d < 10 ? "" : " disabled") + '>後一天 ›</button> <button class="sm sec" data-do="hbsSee" data-s="">關閉</button></span></div>' + hbsContent(sel.sid, sel.d) + hbsRetBox(sel.sid, sel.d) + "</div>";
    }
    var old = (KC.S.att["hb:main"] || {})[tid] || {}, oldN = DAYS10.filter(function (d) { return (old["d" + d] || []).length; });
    if (content && oldN.length) h += '<details style="margin-top:8px"><summary class="mut">舊版：行政長代表小隊上傳的手冊檔案（' + oldN.length + " 天）</summary>" + oldN.map(function (d) { return "<div><b>Day " + d + "</b>　" + (old["d" + d] || []).map(function (f) { return '<a href="#" data-do="dHbDl" data-pid="' + E(f.pid) + '" data-n="' + E(f.name) + '">📄 ' + E(f.name) + "</a>"; }).join("　") + "</div>"; }).join("") + "</details>";
    return h;
  }
  /* 教師端、行政端：退回重繳（附備註，學生端會看到） */
  function hbsRetBox(sid, d) {
    if (!hbsAny(sid, d)) return ""; var r = hbsRec(sid, d), rt = r.ret;
    if (rt) return '<div style="margin-top:10px;padding:8px 10px;border-radius:10px;background:var(--nob);color:var(--no)"><b>↩ 已退回重繳</b>（' + E(rt.by || "") + "　" + E(rt.at || "") + "）<div style=\"white-space:pre-wrap;margin-top:4px\">" + E(rt.note || "") + '</div><div class="row" style="margin-top:6px"><button class="sm sec" data-do="hbsRetX" data-s="' + E(sid) + '" data-d="' + d + '">取消退回</button></div></div>';
    return '<div style="margin-top:10px;padding-top:8px;border-top:1px dashed var(--line)"><b>↩ 退回重繳</b><textarea id="hbs_rn" placeholder="請寫下退回原因，學生端會看到（例如：內容太簡短，請補充今天的騎乘感想）" style="min-height:60px;margin-top:4px"></textarea>' +
      (r.lastRet ? '<p class="mut" style="font-size:12px;margin:4px 0">上次退回：' + E(r.lastRet.note || "") + "（" + E(r.lastRet.at || "") + "，學生已於 " + E(r.at || "") + " 重新繳交）</p>" : "") +
      '<div class="row"><button class="sm dng" data-do="hbsRet" data-s="' + E(sid) + '" data-d="' + d + '">↩ 退回重繳</button></div></div>';
  }
  /* 學生端：自己的 10 天心得上傳；行政長多一張小隊員上傳狀態表（看不到內容） */
  function hbsView() {
    var me = ctxRef.me(); if (!me) return "";
    var d = ui.hbsDay || 1, r = hbsRec(me.id, d) || {}, isAo = ((window.KCW && KCW.cadreRoles(me)) || []).indexOf("admin") >= 0;
    var dr = (ui.hbsDraft || {})[d], txt = dr != null ? dr : (r.text || "");
    var h = '<div class="card"><h3>📋 10天正式環臺　每日心得</h3><p class="mut" style="margin:0 0 6px">每天寫下自己的心得，可以直接輸入文字，也可以上傳手冊頁面的照片或 PDF（PDF 單檔上限 ' + Math.round(FMAX() / 1024) + " KB）。內容只有你自己、小隊老師與行政老師看得到。</p><div>" +
      DAYS10.map(function (x) { var ok = hbsHas(me.id, x), re = hbsRe(me.id, x); return '<span class="dpill' + (d === x ? " on" : "") + '" data-do="hbsDay" data-d="' + x + '"' + (re && d !== x ? ' style="border-color:#d9534f;color:#d9534f"' : "") + '>Day ' + x + "<br><small>" + (ok ? "✔ 已上傳" : re ? "↩ 需重繳" : "未上傳") + "</small></span>"; }).join("") + "</div></div>" +
      '<div class="card"><h4 style="margin:0 0 6px">Day ' + d + " 我的心得 " + (hbsHas(me.id, d) ? '<span class="badge ok">已上傳</span>' : hbsRe(me.id, d) ? '<span class="badge no">↩ 退回重繳</span>' : '<span class="badge wn">未上傳</span>') + "</h4>" +
      (r.ret ? '<div style="margin:0 0 8px;padding:8px 10px;border-radius:10px;background:var(--nob);color:var(--no)"><b>↩ 老師退回重繳</b>（' + E(r.ret.by || "") + "　" + E(r.ret.at || "") + '）<div style="white-space:pre-wrap;margin-top:4px">' + E(r.ret.note || "") + '</div><small>請依說明修改後，按「💾 儲存心得」重新繳交。</small></div>' : "") +
      '<textarea id="hbs_t" data-d="' + d + '" style="min-height:150px" placeholder="寫下今天的騎乘心得、收穫與感想…">' + E(txt) + "</textarea>" +
      ((r.files || []).length ? '<div style="margin-top:6px">' + hbsFiles(r.files, true, d) + "</div>" : "") +
      '<div class="row" style="margin-top:8px"><button class="pri" data-do="hbsSave" data-d="' + d + '">💾 儲存心得</button><button class="sec" data-do="hbsPick" data-d="' + d + '">📎 上傳照片或 PDF</button>' + (r.at ? '<span class="mut">上次儲存：' + E(r.at) + "</span>" : "") + "</div></div>";
    if (isAo) h += '<div class="card"><h3>🗂️ 小隊員上傳狀態（行政長）</h3><p class="mut" style="margin:0 0 6px">✔＝已上傳、↩＝被退回重繳、—＝還沒上傳。這裡只看得到有沒有交，看不到同學的內容；請提醒還沒上傳的同學。</p>' + hbsTable(me.team, false) + "</div>";
    return h;
  }
  /* 教師端幹部入口（行政長）／行政端修改：小隊員狀態＋內容；學生端幹部任務（行政長）：只有狀態 */
  function hbUpV(tid) {
    return '<div class="card"><h3>📋 10天正式環臺　小隊員每日心得</h3><p class="mut" style="margin:0 0 6px">每位小隊員在學生端「📋 環臺每日心得」上傳自己的心得。✔＝已上傳、↩＝退回重繳' + (ROLE !== "student" ? "；點 ✔ 或 ↩ 可看內容，並可退回重繳" : "；這裡看不到同學的內容") + "。</p>" + hbsTable(tid, ROLE !== "student") + "</div>";
  }

  /* ---------- 任務檢核（行政端＝全部小隊；教師端＝自己小隊）---------- */
  function A_() { return KC.S.att; }
  function comp(tid, n) {       /* 某小隊在第 n 次訓練的各項任務完成度；手冊為正式活動 10 天的累計 */
    var A = A_(), sid = "pt" + n, ms = members(tid, sid), x = KC.S.sessions.filter(function (y) { return y.id === sid; })[0];
    var marked = x ? ms.filter(function (s) { return KC.statusFor(x, s); }).length : 0;
    var beh = A["beh:" + sid] || {}, nb = ms.filter(function (s) { return beh[s.id] && beh[s.id].r; }).length;
    var eco = (A["eco:" + sid] || {})[tid] || {}, ne = (eco.before ? 1 : 0) + (eco.after ? 1 : 0);
    var inf = (((A["info:" + sid] || {})[tid]) || {}).list || [], nh = 0, hm = members(tid);
    for (var d = 1; d <= 10; d++) if (hm.length && hm.every(function (q) { return hbsHas(q.id, d); })) nh++;   /* 10 天中全隊都上傳心得的天數 */
    var gk = A["gear:" + sid] || {}, gdone = !!(gk["T:" + tid] && gk["T:" + tid].done);
    var hk = A["hbk:" + sid] || {}, nk = ms.filter(function (s) { return hbkEff(hk[s.id]); }).length, vn = ((((A["info:" + sid] || {})[tid]) || {}).vids || []).length;
    return { att: [marked, ms.length], gear: [gdone ? 1 : 0, 1], beh: [nb, ms.length], eco: [ne, 2], info: [inf.length, 5], hbk: [nk, ms.length], vid: [Math.min(vn, 1), 1, vn], hb: [nh, 10], n: ms.length };
  }
  /* 行前訓練任務檢核欄位：[代號, 名稱, 負責幹部] */
  var COLS = [["att", "點名", "leader"], ["gear", "裝備檢核", "leader"], ["beh", "隊員表現", "vice"], ["eco", "午餐場地照", "eco"], ["info", "訓練照片", "info"], ["vid", "訓練影片", "info"], ["hbk", "單車手冊", "admin"]];
  var RT = { leader: "小隊長", vice: "副小隊長", eco: "環保長", info: "資訊長", admin: "行政長" };
  function who(t, r) { var n = (t.roles || {})[r]; return RT[r] + (n ? " " + n : "（未設定）"); }
  function chip(v, label) {
    var st = v[1] && v[0] >= v[1] ? 2 : v[0] > 0 ? 1 : 0, bg = st === 2 ? "#2e9e5b" : st === 1 ? "#e0a21b" : "#d9534f", tx = st === 2 ? "✔" : v[0] + "/" + v[1];
    if (label === "gear") tx = st === 2 ? "✔ 已確認" : "未確認";
    if (label === "vid") tx = v[2] ? "✔ " + v[2] + " 支" : "未上傳";
    return '<span class="badge" style="background:' + bg + ';color:#fff;white-space:nowrap">' + tx + "</span>";
  }
  function allDone(c) { return COLS.every(function (k) { return c[k[0]][1] && c[k[0]][0] >= c[k[0]][1]; }); }
  function phView(p) { return '<span class="dph"><img src="' + E(p.thumb) + '" alt="" data-do="dView" data-pid="' + E(p.pid) + '" data-th="' + E(p.thumb) + '"></span>'; }
  function detailHtml(tid) {
    var t = tinfo(tid), A = A_(), sid = sess(), x = KC.S.sessions.filter(function (y) { return y.id === sid; })[0], ms = members(tid, sid), h = "";
    var c = { 出席: [], 遲到: [], 請假: [], 缺席: [], 未點: [] };
    ms.forEach(function (s) { var st = x ? KC.statusFor(x, s) : ""; c[st || "未點"].push(s.name); });
    h += '<div class="card"><h3>' + KC.tcode(t) + "（" + E(t.teacher) + "）　" + TR[ui.n - 1][1] + "行前訓練 " + TR[ui.n - 1][0] + "</h3>";
    h += "<h4>🧭 出缺席（小隊長：" + E(t.roles.leader || "—") + "）</h4><p>出席 <b>" + c.出席.length + "</b>　遲到 <b>" + c.遲到.length + "</b>　請假 <b>" + c.請假.length + "</b>　缺席 <b>" + c.缺席.length + "</b>　未點 <b>" + c.未點.length + "</b></p>" +
      ["缺席", "遲到", "請假", "未點"].map(function (k) { return c[k].length ? '<p class="mut" style="margin:0"><b>' + k + "：</b>" + c[k].map(E).join("、") + "</p>" : ""; }).join("");
    if (window.KCG && KCG.load) KCG.load();
    var gk = A["gear:" + sid] || {}, miss = {}; ms.forEach(function (s) { var r = gk[s.id]; if (r && r.m) Object.keys(r.m).forEach(function (k) { (miss[k] = miss[k] || []).push(s.name); }); });
    h += "<h4>🧰 裝備檢核（小隊長：" + E(t.roles.leader || "—") + "）" + (gk["T:" + tid] ? ' <span class="badge ok">已確認完成</span>' : ' <span class="badge wn">尚未確認</span>') + "</h4>" + (Object.keys(miss).length ? Object.keys(miss).map(function (k) { return '<p class="mut" style="margin:0"><b>' + E(KCG.NAME[k] || k) + "（" + miss[k].length + "）：</b>" + miss[k].map(E).join("、") + "</p>"; }).join("") : '<p class="mut">無未帶品項</p>');
    var beh = A["beh:" + sid] || {}, sp = (((A["sp:" + sid] || {})[tid]) || {}).items || [];
    h += "<h4>🤝 隊員表現與特殊狀況（副小隊長：" + E(t.roles.vice || "—") + "）</h4>" + (ms.filter(function (s) { return beh[s.id] && beh[s.id].r; }).length ? '<div class="scroll"><table class="gt">' + ms.filter(function (s) { return beh[s.id] && beh[s.id].r; }).map(function (s) { var b = beh[s.id]; return "<tr><td>" + E(s.name) + '</td><td><span class="badge ' + (BCLS[b.r] || "gr") + '">' + E(b.r) + "</span></td><td>" + E(b.note || "") + "</td></tr>"; }).join("") + "</table></div>" : '<p class="mut">尚未填寫</p>') +
      (sp.map(function (it) { var s = KC.student(it.sid); return '<div class="nt"><div class="mut">' + E(it.at) + (s ? "　" + E(s.name) : "") + "</div>" + nl(it.text) + "</div>"; }).join("") || '<p class="mut">無特殊狀況記錄</p>');
    var eco = (A["eco:" + sid] || {})[tid] || {}, inf = (((A["info:" + sid] || {})[tid]) || {}).list || [];
    h += "<h4>🌱 午餐用餐場地照片（環保長：" + E(t.roles.eco || "—") + "）</h4>" + ((eco.before || eco.after) ? ["before", "after"].map(function (k) { return eco[k] ? "<span><b>" + (k === "before" ? "用餐前" : "用餐後") + "</b><br>" + phView(eco[k]) + "</span>" : ""; }).join("") + (eco.note ? '<p class="mut">' + E(eco.note) + "</p>" : "") : '<p class="mut">尚未上傳</p>');
    var vids = (((A["info:" + sid] || {})[tid]) || {}).vids || [];
    h += "<h4>📷 訓練照片（資訊長：" + E(t.roles.info || "—") + "，" + inf.length + "/5）</h4>" + (inf.map(phView).join("") || '<p class="mut">尚未上傳</p>') +
      "<h4>🎬 訓練影片（資訊長：" + E(t.roles.info || "—") + "，" + vids.length + " 支；可上傳 1～3 支，上傳 1 支即完成）</h4>" + (vidList((A["info:" + sid] || {})[tid]) || '<p class="mut">尚未上傳</p>') + "</div>";
    var hk = A["hbk:" + sid] || {}, hg = { 已完成: [], 已補繳: [], 未完整: [], 未繳交: [], 未檢核: [] };
    ms.forEach(function (s) { var r = hk[s.id] || {}; hg[hbkEff(r) || "未檢核"].push(s.name + (r.note ? "（" + r.note + "）" : "")); });
    h += '<div class="card"><h4 style="margin:0 0 6px">📒 單車手冊繳交（行政長：' + E(t.roles.admin || "—") + "）" + (hk["T:" + tid] ? ' <span class="badge ok">已回報 ' + E(hk["T:" + tid].at) + "</span>" : ' <span class="badge wn">尚未回報</span>') + "</h4><p>已完成 <b>" + hg.已完成.length + "</b>" + (hg.已補繳.length ? "　已補繳 <b>" + hg.已補繳.length + "</b>" : "") + "　未完整 <b>" + hg.未完整.length + "</b>　未繳交 <b>" + hg.未繳交.length + "</b>　未檢核 <b>" + hg.未檢核.length + "</b></p>" +
      ["未繳交", "未完整", "未檢核", "已補繳"].map(function (k) { return hg[k].length ? '<p class="mut" style="margin:0"><b>' + k + "：</b>" + hg[k].map(E).join("、") + "</p>" : ""; }).join("") + "</div>";
    return h;
  }
  function reportView() {
    var isS = ROLE === "student", isT = ROLE === "teacher" || isS, mine = isS ? myTid() : isT ? (window.KCW && KCW.scopeTeam("teacher")) : "";
    if (isT) ui.team = mine;
    var tid = ui.team, ts = isT ? D.teams.filter(function (t) { return "t" + t.no === mine; }) : D.teams;
    var head = '<div class="card"><h3>✅ 任務檢核' + (isT ? "（本小隊）" : "（全部小隊）") + '</h3><p class="mut" style="margin:0 0 6px">選擇訓練場次，查看各幹部的任務完成狀況。</p>' + pills() + "</div>";
    var rows = ts.map(function (t) {
      var id = "t" + t.no, c = comp(id, ui.n), okAll = allDone(c);
      return '<tr style="' + (okAll ? "" : "background:rgba(217,83,79,.07)") + '"><td><a href="#" data-do="dTeamGo" data-t="' + id + '"><b>' + KC.tcode(t) + "</b></a><br><small class=\"mut\">" + E(t.teacher) + "</small></td>" + COLS.map(function (k) { return '<td style="text-align:center">' + chip(c[k[0]], k[0]) + (isT ? "" : '<br><small class="mut" style="white-space:nowrap">' + E((t.roles || {})[k[2]] || "—") + "</small>") + "</td>"; }).join("") + '<td style="text-align:center">' + (okAll ? '<span class="badge ok">全部完成</span>' : '<span class="badge no">未完成</span>') + "</td></tr>";
    });
    var nDone = ts.filter(function (t) { return allDone(comp("t" + t.no, ui.n)); }).length;
    var matrix = '<div class="card"><h3>' + TR[ui.n - 1][1] + "行前訓練　任務完成總表</h3><p>" + (isT ? "" : "已全部完成 <b>" + nDone + "</b> / " + ts.length + " 個小隊；<b style=\"color:#d9534f\">" + (ts.length - nDone) + "</b> 個小隊尚有未完成。") + '</p><div class="scroll"><table class="gt"><tr><th>小隊</th>' + COLS.map(function (k) { return '<th style="text-align:center">' + k[1] + '<br><small style="font-weight:normal;opacity:.75">' + (isT && ts[0] ? E(who(ts[0], k[2])) : RT[k[2]]) + "</small></th>"; }).join("") + '<th style="text-align:center">本次</th></tr>' + rows.join("") + '</table></div><p class="mut">✔ 完成　<span style="color:#e0a21b">黃</span>＝部分完成（已完成數/應完成數）　<span style="color:#d9534f">紅</span>＝尚未開始。點小隊名稱看明細。每欄下方為負責幹部；10天正式環臺手冊請到行政端「📋 10天正式環臺手冊」查看。</p></div>';
    var sel = isT ? "" : '<div class="card"><div class="row"><select data-do="dTeamSel"><option value="">（選擇小隊查看明細）</option>' + D.teams.map(function (t) { return '<option value="t' + t.no + '"' + (tid === "t" + t.no ? " selected" : "") + ">" + KC.tcode(t) + "（" + E(t.teacher) + "）</option>"; }).join("") + "</select></div></div>";
    if (isS) return head + matrix + '<div class="card"><p class="mut" style="margin:0">這裡只顯示本小隊各項任務的完成狀況；隊員名單與表現紀錄只有小隊老師看得到。各項任務請到「🎖️ 幹部任務」完成。</p></div>';
    return head + matrix + sel + (tid ? detailHtml(tid) : (isT ? "" : '<div class="card"><p class="mut">點總表中的小隊名稱，或從上方選單選擇，查看該小隊的個別資料。</p></div>'));
  }
  /* ---------- 照片分享（學生端／教師端）：每次行前訓練資訊長上傳的照片 ---------- */
  function photosView() {
    var A = A_(), h = '<div class="card"><h3>📷 行前訓練照片分享</h3><p class="mut" style="margin:0">依訓練場次整理各小隊資訊長上傳的照片，點照片可放大下載。</p></div>';
    TR.forEach(function (t, i) {
      var m = A["info:pt" + (i + 1)] || {}, tids = Object.keys(m).filter(function (k) { return (m[k].list || []).length; }).sort(function (a, b) { return +a.slice(1) - +b.slice(1); });
      var total = tids.reduce(function (a, k) { return a + m[k].list.length; }, 0);
      h += '<div class="card"><h3>' + t[1] + "行前訓練 <small class=\"mut\">" + t[0] + "　" + total + " 張</small></h3>" + (tids.length ? tids.map(function (k) { var tm = tinfo(k); return "<div><b>" + KC.tcode(tm || k) + "</b>" + (tm ? ' <small class="mut">' + E(tm.teacher) + "</small>" : "") + "<br>" + m[k].list.map(phView).join("") + "</div>"; }).join("") : '<p class="mut">尚無照片</p>') + "</div>";
    });
    return h;
  }

  /* ---------- 行政端：幹部上傳檢核（行政長手冊／資訊長訓練照片／環保長用餐照片），可選分次或全部、分小隊或所有小隊 ---------- */
  var CK = { hb: { team: "", day: 0 }, info: { team: "", n: 0 }, eco: { team: "", n: 0 }, hbk: { team: "", n: 0 }, att: { team: "", n: 0 }, beh: { team: "", n: 0 } };
  function ckTeams(k) { return D.teams.filter(function (t) { return !CK[k].team || "t" + t.no === CK[k].team; }); }
  function ckCtl(k) {
    var c = CK[k], h = '<div class="card"><div class="row"><select data-do="cT" data-k="' + k + '"><option value="">全部小隊（' + D.teams.length + "）</option>" + D.teams.map(function (t) { return '<option value="t' + t.no + '"' + (c.team === "t" + t.no ? " selected" : "") + ">" + KC.tcode(t) + "（" + E(t.teacher) + "）</option>"; }).join("") + "</select>";
    if (k === "hb") h += '<select data-do="cD" data-k="hb"><option value="0">全部 10 天</option>' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (d) { return '<option value="' + d + '"' + (c.day === d ? " selected" : "") + ">Day " + d + "</option>"; }).join("") + "</select>";
    h += "</div>";
    if (k !== "hb") h += '<div class="seg" style="margin-top:6px;flex-wrap:wrap"><button class="' + (c.n === 0 ? "on s2" : "") + '" data-do="cN2" data-k="' + k + '" data-n="0">全部 6 次</button>' + TR.map(function (t, i) { return '<button class="' + (c.n === i + 1 ? "on s2" : "") + '" data-do="cN2" data-k="' + k + '" data-n="' + (i + 1) + '">' + t[1] + "<br><small>" + E(KC.md(t[0])) + "</small></button>"; }).join("") + "</div>";
    return h + "</div>";
  }
  function ckChip(n, m) { var st = m && n >= m ? 2 : n > 0 ? 1 : 0; return '<span class="badge" style="background:' + (st === 2 ? "#2e9e5b" : st === 1 ? "#e0a21b" : "#d9534f") + ';color:#fff;white-space:nowrap">' + (st === 2 ? "✔" : "") + n + (m ? "/" + m : "") + "</span>"; }
  function hbCheck() {
    ensureSessions(); var c = CK.hb, ts = ckTeams("hb"), days = c.day ? [c.day] : DAYS10;
    var tot = 0, done = 0;
    var rows = ts.map(function (t) {
      var id = "t" + t.no, ms = hbsMembers(id), cells = days.map(function (d) { var n = ms.filter(function (s) { return hbsHas(s.id, d); }).length, k = ms.filter(function (s) { return hbsRe(s.id, d); }).length; tot += ms.length; done += n; return '<td style="text-align:center">' + chip([n, ms.length]) + (k ? '<br><small style="color:#d9534f">↩ 退回 ' + k + "</small>" : "") + "</td>"; }).join("");
      return '<tr><td><a href="#" data-do="cTeam" data-k="hb" data-t="' + id + '"><b>' + KC.tcode(t) + "</b></a></td><td>" + ms.length + "</td>" + cells + "</tr>";
    }).join("");
    var h = ckCtl("hb") + '<div class="card"><h3>📋 10天正式環臺　每日心得上傳統計</h3><p class="mut" style="margin:0 0 6px">每位學生每天在學生端上傳自己的心得。表格為各小隊已上傳人數／小隊人數；點小隊名稱可看每位隊員的上傳狀態與內容。</p><p>' + (c.day ? "Day " + c.day : "10 天") + " 合計已上傳 <b>" + done + "</b> / " + tot + ' 人次。</p><div class="scroll"><table class="gt"><tr><th>小隊</th><th>人數</th>' + days.map(function (d) { return '<th style="text-align:center">D' + d + "</th>"; }).join("") + "</tr>" + rows + "</table></div></div>";
    if (c.team) { var tt = tinfo(c.team); h += '<div class="card"><h3>' + (tt ? KC.tcode(tt) : "") + "　小隊員每日心得</h3><p class=\"mut\" style=\"margin:0 0 6px\">點 ✔ 可看內容。</p>" + hbsTable(c.team, true) + "</div>"; }
    return h;
  }
  /* 行政端：行前訓練小隊員手冊繳交統計 */
  CK.hbk = { team: "", n: 0 };
  /* ---------- 行政端：在各幹部檢核頁直接修改資料、加註（沿用幹部自己的操作畫面） ---------- */
  var KNAME = { att: ["小隊長", "點名"], beh: ["副小隊長", "隊員行為表現"], hbk: ["行政長", "行前訓練單車手冊檢核"], hb: ["行政長", "10天正式環臺手冊"], info: ["資訊長", "訓練照片／影片"], eco: ["環保長", "午餐場地照"] };
  function noteKey(k, n) { return "note:" + k + ":" + (k === "hb" ? "main" : "pt" + n); }
  function noteOf(k, tid, n) { return ((KC.S.att[noteKey(k, n)] || {})[tid]) || null; }
  function noteShow(k, tid, n) { var o = noteOf(k, tid, n); return o && o.text ? '<div class="card" style="border-left:4px solid #6b5bd2;background:#f6f4ff"><b>📝 行政加註</b>' + (k === "hb" ? "" : "（" + E(TR[n - 1][1]) + "）") + '<div style="margin-top:4px">' + nl(o.text) + '</div><div class="mut" style="font-size:12px">' + E(o.at || "") + "</div></div>" : ""; }
  function admBlock(k) {
    var c = CK[k] || {}, n = k === "hb" ? 0 : c.n;
    if (!c.team) return '<div class="card" style="border:2px dashed #6b5bd2"><b>✏️ 行政修改／加註</b><p class="mut" style="margin:4px 0 0">在上方選擇小隊（或點表格中的小隊名稱）' + (k === "hb" ? "" : "，再選擇場次") + "，即可直接修改" + KNAME[k][0] + "的資料或加註。</p></div>";
    var t = tinfo(c.team); if (!t) return "";
    if (k !== "hb" && !n) return '<div class="card" style="border:2px dashed #6b5bd2"><b>✏️ 行政修改／加註：' + KC.tcode(t) + '</b><p class="mut" style="margin:4px 0">請選擇要修改的場次：</p><div class="seg" style="flex-wrap:wrap">' + TR.map(function (x, i) { var has = noteOf(k, c.team, i + 1); return '<button data-do="cN2" data-k="' + k + '" data-n="' + (i + 1) + '">' + x[1] + "<br><small>" + E(KC.md(x[0])) + (has && has.text ? " 📝" : "") + "</small></button>"; }).join("") + "</div></div>";
    ui.team = c.team; if (n) ui.n = n; if (k === "hb" && c.day) ui.hbDay = c.day;
    var view = { att: function () { return leaderV(c.team, t); }, beh: function () { return viceV(c.team, t); }, hbk: function () { return hbkV(c.team); }, hb: function () { return hbUpV(c.team); }, info: function () { return infoV(c.team); }, eco: function () { return ecoV(c.team); } }[k];
    var o = noteOf(k, c.team, n) || {};
    return '<div class="card" style="border:2px solid #6b5bd2;background:#f6f4ff"><h3 style="margin:0">✏️ 行政修改：' + KC.tcode(t) + "　" + (k === "hb" ? "" : E(TR[n - 1][1]) + "（" + E(TR[n - 1][0]) + "）　") + E(KNAME[k][1]) + '</h3><p class="mut" style="margin:4px 0 0">下方是' + E(KNAME[k][0]) + "（" + E(t.roles[{ att: "leader", beh: "vice", hbk: "admin", hb: "admin", info: "info", eco: "eco" }[k]] || "—") + "）使用的同一個畫面，行政端在這裡修改會直接更新，小隊老師、學生端同步看到。</p></div>" +
      view() +
      '<div class="card" style="border-left:4px solid #6b5bd2"><h3 style="margin:0 0 6px">📝 行政加註</h3><p class="mut" style="margin:0 0 6px">加註內容會顯示在' + E(KNAME[k][0]) + "的幹部任務頁與小隊老師的幹部入口（同一小隊、同一場次）。</p>" +
      '<textarea id="adm_note" placeholder="例：已電話確認、照片補交於 12/10、請小隊長下次提早點名…">' + E(o.text || "") + '</textarea><div class="row"><button class="pri" data-do="dAdmNote" data-k="' + k + '" data-t="' + E(c.team) + '" data-n="' + (n || 0) + '">儲存加註</button>' + (o.text ? '<button class="sec" data-do="dAdmNote" data-k="' + k + '" data-t="' + E(c.team) + '" data-n="' + (n || 0) + '" data-clr="1">清除加註</button><span class="mut">最後更新 ' + E(o.at || "") + "</span>" : "") + "</div></div>";
  }
  /* 行政端：小隊長行前訓練點名（呈現方式比照行前訓練單车手冊） */
  function attCheck() {
    ensureSessions(); var c = CK.att, ts = ckTeams("att"), ns = c.n ? [c.n] : [1, 2, 3, 4, 5, 6], K = ["出席", "遲到", "請假", "缺席", "未點"];
    var st = function (t, n) { var tid = "t" + t.no, sid = "pt" + n, x = KC.S.sessions.filter(function (y) { return y.id === sid; })[0], ms = members(tid, sid), o = { 出席: [], 遲到: [], 請假: [], 缺席: [], 未點: [], n: ms.length }; ms.forEach(function (s) { o[(x && KC.statusFor(x, s)) || "未點"].push(s.name); }); o.m = o.n - o.未點.length; return o; };
    var tot = { 出席: 0, 遲到: 0, 請假: 0, 缺席: 0, 未點: 0, n: 0, m: 0 }, fullN = 0;
    ts.forEach(function (t) { ns.forEach(function (n) { var o = st(t, n); K.forEach(function (k) { tot[k] += o[k].length; }); tot.n += o.n; tot.m += o.m; if (o.n && o.m >= o.n) fullN++; }); });
    var pct = tot.n ? Math.round(tot.m * 100 / tot.n) : 0, att = tot.m ? Math.round((tot.出席 + tot.遲到) * 100 / tot.m) : 0;
    var h = ckCtl("att") + '<div class="card"><h3>🧭 小隊長行前訓練點名　統計</h3>' +
      '<div class="grid"><div class="stat"><b>' + pct + '%</b><span>點名完成率</span></div><div class="stat"><b>' + att + '%</b><span>到課率（出席＋遲到）</span></div><div class="stat"><b style="color:#2e9e5b">' + tot.出席 + '</b><span>出席</span></div><div class="stat"><b style="color:#e0a21b">' + tot.遲到 + '</b><span>遲到</span></div><div class="stat"><b style="color:#3a78c2">' + tot.請假 + '</b><span>請假</span></div><div class="stat"><b style="color:#d9534f">' + tot.缺席 + '</b><span>缺席</span></div><div class="stat"><b>' + tot.未點 + '</b><span>未點名</span></div><div class="stat"><b>' + fullN + "/" + ts.length * ns.length + '</b><span>小隊長已點完</span></div></div>' +
      '<div class="scroll" style="margin-top:8px"><table class="gt"><tr><th>小隊</th><th>小隊長</th>' + ns.map(function (n) { return '<th style="text-align:center;font-size:12px">' + E(TR[n - 1][1]) + "<br>" + E(KC.md(TR[n - 1][0])) + "</th>"; }).join("") + "</tr>" +
      ts.map(function (t) { return '<tr><td><a href="#" data-do="cTeam" data-k="att" data-t="t' + t.no + '"><b>' + KC.tcode(t) + "</b></a></td><td>" + E(t.roles.leader || "—") + "</td>" + ns.map(function (n) { var o = st(t, n); return '<td style="text-align:center">' + ckChip(o.m, o.n) + (o.遲到.length ? ' <span class="badge wn">遲' + o.遲到.length + "</span>" : "") + (o.請假.length ? ' <span class="badge" style="background:#3a78c2;color:#fff">假' + o.請假.length + "</span>" : "") + (o.缺席.length ? ' <span class="badge no">缺' + o.缺席.length + "</span>" : "") + '<br><small class="mut">' + (o.n && o.m >= o.n ? "已點完" : o.m ? "點名中" : "未點名") + "</small></td>"; }).join("") + "</tr>"; }).join("") +
      '</table></div><p class="mut">綠＝已點名人數／應到人數（含已核准請假自動帶入）；「遲」＝遲到、「假」＝請假、「缺」＝缺席人數。點小隊名稱看名單。</p></div>';
    if (c.team || c.n) h += ts.map(function (t) {
      return '<div class="card"><h4 style="margin:0 0 6px">' + KC.tcode(t) + "（" + E(t.teacher) + "）　小隊長：" + E(t.roles.leader || "—") + "</h4>" + ns.map(function (n) {
        var o = st(t, n);
        return '<div style="margin:6px 0"><b>' + E(TR[n - 1][1]) + "</b>　" + (o.n && o.m >= o.n ? '<span style="color:#2e9e5b">已點完</span>' : '<span class="mut">' + (o.m ? "點名中" : "未點名") + "</span>") + "<br>出席 " + o.出席.length + "　遲到 " + o.遲到.length + "　請假 " + o.請假.length + "　缺席 " + o.缺席.length + "　未點 " + o.未點.length +
          [["缺席", "#d9534f"], ["請假", "#3a78c2"], ["遲到", "#b07a00"], ["未點", "#777"]].map(function (k) { return o[k[0]].length && (k[0] !== "未點" || o.m) ? '<br><span style="color:' + k[1] + '"><b>' + k[0] + "：</b>" + o[k[0]].map(E).join("、") + "</span>" : ""; }).join("") + "</div>";
      }).join("") + "</div>";
    }).join("");
    return h;
  }
  /* 行政端：副小隊長的小隊員行為表現（呈現方式比照其他檢核頁，分小隊） */
  function behCheck() {
    ensureSessions(); var c = CK.beh, ts = ckTeams("beh"), ns = c.n ? [c.n] : [1, 2, 3, 4, 5, 6], COL = { 優良: "#2e9e5b", 良好: "#5aa36f", 尚可: "#e0a21b", 需關注: "#d9534f", 未評: "#777" };
    var st = function (t, n) { var tid = "t" + t.no, sid = "pt" + n, A = KC.S.att["beh:" + sid] || {}, ms = members(tid, sid), o = { 優良: [], 良好: [], 尚可: [], 需關注: [], 未評: [], n: ms.length, sp: (((KC.S.att["sp:" + sid] || {})[tid]) || {}).items || [] };
      ms.forEach(function (s) { var r = A[s.id] || {}; o[r.r || "未評"].push({ name: s.name, note: r.note || "" }); }); o.m = o.n - o.未評.length; return o; };
    var tot = { 優良: 0, 良好: 0, 尚可: 0, 需關注: 0, 未評: 0, n: 0, m: 0, sp: 0 }, fullN = 0;
    ts.forEach(function (t) { ns.forEach(function (n) { var o = st(t, n); BEH.concat(["未評"]).forEach(function (k) { tot[k] += o[k].length; }); tot.n += o.n; tot.m += o.m; tot.sp += o.sp.length; if (o.n && o.m >= o.n) fullN++; }); });
    var pct = tot.n ? Math.round(tot.m * 100 / tot.n) : 0;
    var h = ckCtl("beh") + '<div class="card"><h3>🤝 副小隊長　小隊員行為表現　統計</h3>' +
      '<div class="grid"><div class="stat"><b>' + pct + '%</b><span>評量完成率</span></div>' + BEH.map(function (k) { return '<div class="stat"><b style="color:' + COL[k] + '">' + tot[k] + "</b><span>" + k + "</span></div>"; }).join("") + '<div class="stat"><b>' + tot.未評 + '</b><span>未評量</span></div><div class="stat"><b>' + tot.sp + '</b><span>特殊狀況記錄</span></div><div class="stat"><b>' + fullN + "/" + ts.length * ns.length + '</b><span>副小隊長已評完</span></div></div>' +
      '<div class="scroll" style="margin-top:8px"><table class="gt"><tr><th>小隊</th><th>副小隊長</th>' + ns.map(function (n) { return '<th style="text-align:center;font-size:12px">' + E(TR[n - 1][1]) + "<br>" + E(KC.md(TR[n - 1][0])) + "</th>"; }).join("") + "</tr>" +
      ts.map(function (t) { return '<tr><td><a href="#" data-do="cTeam" data-k="beh" data-t="t' + t.no + '"><b>' + KC.tcode(t) + "</b></a></td><td>" + E(t.roles.vice || "—") + "</td>" + ns.map(function (n) { var o = st(t, n); return '<td style="text-align:center">' + ckChip(o.m, o.n) + (o.尚可.length ? ' <span class="badge wn">可' + o.尚可.length + "</span>" : "") + (o.需關注.length ? ' <span class="badge no">關注' + o.需關注.length + "</span>" : "") + (o.sp.length ? ' <span class="badge" style="background:#6b5bd2;color:#fff">記' + o.sp.length + "</span>" : "") + '<br><small class="mut">' + (o.n && o.m >= o.n ? "已評完" : o.m ? "評量中" : "未評量") + "</small></td>"; }).join("") + "</tr>"; }).join("") +
      '</table></div><p class="mut">綠＝已評量人數／應到人數；「可」＝尚可、「關注」＝需關注人數、「記」＝特殊狀況記錄筆數。點小隊名稱看名單與說明。</p></div>';
    if (c.team || c.n) h += ts.map(function (t) {
      return '<div class="card"><h4 style="margin:0 0 6px">' + KC.tcode(t) + "（" + E(t.teacher) + "）　副小隊長：" + E(t.roles.vice || "—") + "</h4>" + ns.map(function (n) {
        var o = st(t, n), li = function (x) { return E(x.name) + (x.note ? "（" + E(x.note) + "）" : ""); };
        return '<div style="margin:6px 0"><b>' + E(TR[n - 1][1]) + "</b>　" + (o.n && o.m >= o.n ? '<span style="color:#2e9e5b">已評完</span>' : '<span class="mut">' + (o.m ? "評量中" : "未評量") + "</span>") + "<br>" + BEH.map(function (k) { return k + " " + o[k].length; }).join("　") + "　未評 " + o.未評.length +
          ["需關注", "尚可", "良好", "優良"].concat(o.m ? ["未評"] : []).map(function (k) { return o[k].length ? '<br><span style="color:' + COL[k] + '"><b>' + k + "：</b>" + o[k].map(li).join("、") + "</span>" : ""; }).join("") +
          (o.sp.length ? '<div style="margin-top:4px;padding:6px 8px;background:#f4f1ff;border-radius:8px"><b>📝 特殊狀況記錄</b>' + o.sp.map(function (it) { var s = KC.student(it.sid); return '<div class="mut" style="margin-top:2px">' + E(it.at || "") + (s ? "　<b>" + E(s.name) + "</b>" : "　全隊") + "：" + E(it.text || "") + "</div>"; }).join("") + "</div>" : "") + "</div>";
      }).join("") + "</div>";
    }).join("");
    return h;
  }
  function hbkCheck() {
    ensureSessions(); var c = CK.hbk, ts = ckTeams("hbk"), ns = c.n ? [c.n] : [1, 2, 3, 4, 5, 6];
    var st = function (t, n) { var tid = "t" + t.no, sid = "pt" + n, A = A_()["hbk:" + sid] || {}, ms = members(tid, sid), o = { 已完成: 0, 已補繳: 0, 未完整: 0, 未繳交: 0, 未檢核: 0, n: ms.length, sent: A["T:" + tid] }; ms.forEach(function (s) { o[hbkEff(A[s.id]) || "未檢核"]++; }); return o; };
    var tot = { 已完成: 0, 未完整: 0, 未繳交: 0, 未檢核: 0, n: 0 }, sentN = 0;
    ts.forEach(function (t) { ns.forEach(function (n) { var o = st(t, n); ["已完成", "未完整", "未繳交", "未檢核", "n"].forEach(function (k) { tot[k] += o[k]; }); if (o.sent) sentN++; }); });
    var lateOf = function (t, n) { var A = A_()["hbk:pt" + n] || {}; return members("t" + t.no, "pt" + n).filter(function (s) { return (A[s.id] || {}).late; }).length; };
    var lateTot = 0; ts.forEach(function (t) { ns.forEach(function (n) { lateTot += lateOf(t, n); }); });
    var pct = tot.n ? Math.round((tot.已完成 + lateTot) * 100 / tot.n) : 0;
    var dlCard = '<details class="card" data-hbkdl' + (ui.dlOpen ? " open" : "") + '><summary style="cursor:pointer"><b>⏰ 繳交期限設定</b>　<span class="mut" style="font-size:13px">期限一到，小隊老師與學生端行政長就不能再改繳交狀態；行政端仍可修改並註記補繳</span></summary><div class="scroll"><table class="gt" style="margin-top:8px"><tr><th>場次</th><th>訓練日期</th><th>繳交期限</th><th>狀態</th></tr>' +
      TR.map(function (x, i) { var n = i + 1, dl = hbkDL("pt" + n), past = dl && Date.now() > new Date(dl).getTime(); return "<tr><td>" + E(x[1]) + "</td><td>" + E(KC.md(x[0])) + '</td><td><input type="datetime-local" data-dhbkdl="' + n + '" value="' + E(dl) + '" style="min-width:190px"></td><td>' + (!dl ? '<span class="mut">未設定（不限期）</span>' : past ? '<span class="badge no">已截止</span>' : '<span class="badge wn">收件中</span>') + "</td></tr>"; }).join("") +
      '</table></div><p class="mut" style="margin:6px 0 0">選好日期時間即自動儲存；清空欄位＝取消期限。</p></details>';
    var h = ckCtl("hbk") + dlCard + '<div class="card"><h3>📒 行前訓練單車手冊　繳交統計</h3>' +
      '<div class="grid"><div class="stat"><b>' + pct + '%</b><span>完成率</span></div><div class="stat"><b style="color:#2e9e5b">' + tot.已完成 + '</b><span>已完成</span></div><div class="stat"><b style="color:#e0a21b">' + tot.未完整 + '</b><span>未完整</span></div><div class="stat"><b style="color:#d9534f">' + tot.未繳交 + '</b><span>未繳交</span></div><div class="stat"><b>' + tot.未檢核 + '</b><span>未檢核</span></div><div class="stat"><b>' + sentN + "/" + ts.length * ns.length + '</b><span>行政長已回報</span></div><div class="stat"><b style="color:#3a7bd5">' + lateTot + '</b><span>補繳</span></div></div>' +
      '<div class="scroll" style="margin-top:8px"><table class="gt"><tr><th>小隊</th><th>行政長</th>' + ns.map(function (n) { return '<th style="text-align:center;font-size:12px">' + E(TR[n - 1][1]) + "<br>" + E(KC.md(TR[n - 1][0])) + "</th>"; }).join("") + "</tr>" +
      ts.map(function (t) { return '<tr><td><a href="#" data-do="cTeam" data-k="hbk" data-t="t' + t.no + '"><b>' + KC.tcode(t) + "</b></a></td><td>" + E(t.roles.admin || "—") + "</td>" + ns.map(function (n) { var o = st(t, n); return '<td style="text-align:center">' + ckChip(o.已完成 + o.已補繳, o.n) + (o.未完整 ? ' <span class="badge wn">缺' + o.未完整 + "</span>" : "") + (o.未繳交 ? ' <span class="badge no">未' + o.未繳交 + "</span>" : "") + (function (k) { return k ? ' <span class="badge" style="background:#e6efff;color:#3a7bd5">補' + k + "</span>" : ""; })(lateOf(t, n)) + "<br><small class=\"mut\">" + (o.sent ? "已回報" : "未回報") + "</small></td>"; }).join("") + "</tr>"; }).join("") +
      '</table></div><p class="mut">綠＝已完成人數／應到人數；「缺」＝未完整、「未」＝未繳交、「補」＝補繳人數。點小隊名稱看名單；要註記補繳，請在下方「✏️ 行政修改」選小隊與場次，於「補繳日期」欄填日期。</p></div>';
    if (c.team || c.n) h += ts.map(function (t) {
      return '<div class="card"><h4 style="margin:0 0 6px">' + KC.tcode(t) + "（" + E(t.teacher) + "）</h4>" + ns.map(function (n) {
        var A = A_()["hbk:pt" + n] || {}, ms = members("t" + t.no, "pt" + n);
        var g = { 已完成: [], 已補繳: [], 未完整: [], 未繳交: [], 未檢核: [] }; ms.forEach(function (s) { var r = A[s.id] || {}; g[hbkEff(r) || "未檢核"].push(s.name + (r.note ? "（" + r.note + "）" : "")); });
        return '<div style="margin:6px 0"><b>' + E(TR[n - 1][1]) + "</b>　" + (A["T:t" + t.no] ? '<span style="color:#2e9e5b">已回報 ' + E(A["T:t" + t.no].at) + "</span>" : '<span class="mut">未回報</span>') + "<br>已完成 " + g.已完成.length + "　未完整 " + g.未完整.length + "　未繳交 " + g.未繳交.length + "　未檢核 " + g.未檢核.length +
          ["未繳交", "未完整"].map(function (k) { return g[k].length ? '<br><span style="color:' + (k === "未繳交" ? "#d9534f" : "#b07a00") + '"><b>' + k + "：</b>" + g[k].map(E).join("、") + "</span>" : ""; }).join("") +
          (function () { var L = ms.filter(function (s) { return (A[s.id] || {}).late; }); return L.length ? '<br><span style="color:#3a7bd5"><b>補繳：</b>' + L.map(function (s) { return E(s.name) + "（" + E(KC.md(A[s.id].late)) + "）"; }).join("、") + "</span>" : ""; })() + "</div>";
      }).join("") + "</div>";
    }).join("");
    return h;
  }
  function photoCheck(k) {
    ensureSessions(); var c = CK[k], ts = ckTeams(k), ns = c.n ? [c.n] : [1, 2, 3, 4, 5, 6], need = k === "info" ? 5 : 2;
    var get = function (t, n) { var v = ((A_()[k + ":pt" + n] || {})["t" + t.no]) || {}; return k === "info" ? (v.list || []) : [v.before ? { l: "用餐前", p: v.before } : null, v.after ? { l: "用餐後", p: v.after } : null].filter(Boolean); };
    var nvid = function (t, n) { return k === "info" ? (((A_()["info:pt" + n] || {})["t" + t.no] || {}).vids || []).length : 1; };
    var ok1 = function (t, n) { return get(t, n).length >= need && nvid(t, n) >= 1; };
    var okT = ts.filter(function (t) { return ns.every(function (n) { return ok1(t, n); }); }).length;
    var title = k === "info" ? "📷 資訊長：行前訓練照片／影片上傳檢核（每次照片 5 張＋影片 1～3 支，影片傳 1 支即完成）" : "🌱 環保長：午餐用餐前後照片上傳檢核（每次 2 張）";
    var h = ckCtl(k) + '<div class="card"><h3>' + title + "</h3><p>" + (c.n ? TR[c.n - 1][1] : "全部 6 次") + " 全部繳交完成的小隊 <b>" + okT + "</b> / " + ts.length + "；尚未完成 <b style=\"color:#d9534f\">" + (ts.length - okT) + '</b> 隊。</p><div class="scroll"><table class="gt"><tr><th>小隊</th><th>' + (k === "info" ? "資訊長" : "環保長") + "</th>" + ns.map(function (n) { return '<th style="text-align:center;font-size:12px">' + E(TR[n - 1][1]) + "<br>" + E(KC.md(TR[n - 1][0])) + "</th>"; }).join("") + "</tr>" +
      ts.map(function (t) { var done = ns.every(function (n) { return ok1(t, n); }); return '<tr style="' + (done ? "" : "background:rgba(217,83,79,.07)") + '"><td><a href="#" data-do="cTeam" data-k="' + k + '" data-t="t' + t.no + '"><b>' + KC.tcode(t) + "</b></a></td><td>" + E(t.roles[k === "info" ? "info" : "eco"] || "—") + "</td>" + ns.map(function (n) { var nv = k === "info" ? (((A_()["info:pt" + n] || {})["t" + t.no] || {}).vids || []).length : 0; return '<td style="text-align:center">' + ckChip(get(t, n).length, need) + (k === "info" ? '<br><span class="badge" style="background:' + (nv ? "#2e9e5b" : "#d9534f") + ';color:#fff;white-space:nowrap">🎬 ' + (nv ? nv + " 支" : "未上傳") + "</span>" : "") + "</td>"; }).join("") + "</tr>"; }).join("") + "</table></div></div>";
    if (c.team || c.n) h += ts.map(function (t) { var body = ns.map(function (n) { var L = get(t, n); return "<div><b>" + E(TR[n - 1][1]) + "（" + E(TR[n - 1][0]) + "）</b><br>" + (L.length ? L.map(function (x) { return k === "info" ? phView(x) : "<span><small>" + x.l + "</small><br>" + phView(x.p) + "</span>"; }).join("") : '<span class="mut">尚未上傳</span>') + (k === "info" ? vidList((A_()["info:pt" + n] || {})["t" + t.no]) : "") + "</div>"; }).join(""); return '<div class="card"><h4 style="margin:0 0 6px">' + KC.tcode(t) + "</h4>" + body + "</div>"; }).join("");
    return h;
  }
  /* ---------- 掛載與事件 ---------- */
  function mount(role, ctx) {
    ROLE = role; ctxRef = ctx;
    var tabs = ctx.TABS;
    if (role === "teacher" || role === "student") {
      var i = tabs.map(function (x) { return x[0]; }).indexOf("crew"); tabs.splice(i < 0 ? tabs.length : i + 1, 0, ["duty", role === "student" ? "🎖️ 幹部任務" : "🎖️ 幹部入口"]); ctx.V.duty = function () { if (ensureSessions()) KC.save(); return dutyView(); };
      if (role === "student") { tabs.splice(i < 0 ? tabs.length : i + 1, 0, ["hbs", "📋 環臺每日心得"]); ctx.V.hbs = hbsView; }   /* 所有學生都有 */
      if (role === "teacher" || role === "student") { tabs.push(["dreport", "✅ 任務檢核"]); ctx.V.dreport = function () { if (ensureSessions()) KC.save(); return reportView(); }; }
    } else { var j = tabs.map(function (x) { return x[0]; }).indexOf("gear"); tabs.splice(j < 0 ? tabs.length : j + 1, 0, ["dreport", "✅ 任務檢核"]); ctx.V.dreport = function () { if (ensureSessions()) KC.save(); return reportView(); }; }
    var H = ctx.H;
    if (role === "admin") {
      var ia = tabs.map(function (x) { return x[0]; }).indexOf("dreport");
      tabs.splice(ia + 1, 0, ["ck_att", "🧭 小隊長行前訓練點名"], ["ck_beh", "🤝 副小隊長隊員表現"], ["ck_hbk", "📒 行前訓練單車手冊"], ["ck_hb", "📋 10天正式環臺手冊"], ["ck_info", "📷 資訊長檢核"], ["ck_eco", "🌱 環保長檢核"]);
      var wrapA = function (k, f) { return function () { return f() + admBlock(k); }; };
      ctx.V.ck_att = wrapA("att", attCheck); ctx.V.ck_beh = wrapA("beh", behCheck); ctx.V.ck_hb = wrapA("hb", hbCheck); ctx.V.ck_hbk = wrapA("hbk", hbkCheck); ctx.V.ck_info = wrapA("info", function () { return photoCheck("info"); }); ctx.V.ck_eco = wrapA("eco", function () { return photoCheck("eco"); });
    }
    H.cT = function (d, el) { CK[d.k].team = el.value; ctx.render(); };
    H.cD = function (d, el) { CK.hb.day = +el.value; ctx.render(); };
    H.cN2 = function (d) { CK[d.k].n = +d.n; ctx.render(); };
    H.cTeam = function (d, el, ev) { if (ev) ev.preventDefault(); CK[d.k].team = d.t; ctx.render(); };
    H.dAdmNote = function (d) { var key = noteKey(d.k, +d.n), m = KC.S.att[key] = KC.S.att[key] || {}, el = document.getElementById("adm_note"), v = d.clr ? "" : (el ? el.value.trim() : "");
      if (d.clr && !confirm("清除這則行政加註？")) return; if (v) m[d.t] = { text: v, at: stamp() }; else delete m[d.t]; ctx.done(); if (!d.clr) alert("已儲存加註"); };
    H.dN = function (d) { ui.n = +d.n; ctx.render(); };
    H.dRole = function (d) { ui.role = d.r; ctx.render(); };
    H.dTeamSel = function (d, el) { ui.team = el.value; ctx.render(); };
    H.dTeamGo = function (d, el, ev) { if (ev) ev.preventDefault(); ui.team = d.t; ctx.render(); };
    H.dView = function (d) { showPhoto(d.pid, d.th); };
    document.addEventListener("toggle", function (e) { if (e.target && e.target.matches && e.target.matches("details[data-hbkdl]")) ui.dlOpen = e.target.open; }, true);
    H.dAdm = function (d) { ui.adm = d.v; ctx.render(); };
    H.dHbDay = function (d) { ui.hbDay = +d.d; ctx.render(); };
    function lockMsg() { if (hbkLocked(sess())) { alert("已超過繳交期限（" + dlFmt(hbkDL(sess())) + "），無法再修改；補繳請洽行政端。"); ctx.render(); return true; } return false; }
    H.dHbk = function (d) { if (lockMsg()) return; var m = KC.S.att["hbk:" + sess()] = KC.S.att["hbk:" + sess()] || {}, r = m[d.s] = m[d.s] || {}; r.r = r.r === d.v ? "" : d.v; r.at = stamp(); ctx.done(); };
    H.dHbkAll = function () { if (lockMsg()) return; var m = KC.S.att["hbk:" + sess()] = KC.S.att["hbk:" + sess()] || {}; members(myTid(), sess()).forEach(function (s) { var r = m[s.id] = m[s.id] || {}; if (!r.r) { r.r = "已完成"; r.at = stamp(); } }); ctx.done(); };
    H.dHbkSend = function () {
      if (lockMsg()) return; var tid = myTid(), m = KC.S.att["hbk:" + sess()] = KC.S.att["hbk:" + sess()] || {}, ms = members(tid, sess()), left = ms.filter(function (s) { return !(m[s.id] && m[s.id].r); }).length;
      if (left && !confirm("還有 " + left + " 位隊員未檢核，仍要回報嗎？")) return;
      var me = ctxRef.me && ctxRef.me(); m["T:" + tid] = { done: 1, at: stamp(), by: (me && me.name) || "" }; ctx.done(); alert("已回報小隊老師與行政端");
    };
    H.dGear = function () { if (window.KCG && KCG.setSess) KCG.setSess(sess()); ctx.H.tab({ t: "gear" }); };
    H.dMark = function (d) { var m = KC.S.att[sess()] = KC.S.att[sess()] || {}; if (m[d.s] === d.v) delete m[d.s]; else m[d.s] = d.v; ctx.done(); };
    H.dAllIn = function () { var x = KC.S.sessions.filter(function (y) { return y.id === sess(); })[0], m = KC.S.att[sess()] = KC.S.att[sess()] || {}; members(myTid(), sess()).forEach(function (s) { if (!KC.statusFor(x, s)) m[s.id] = "出席"; }); ctx.done(); };
    H.dClr = function () { var m = KC.S.att[sess()] || {}, ms = members(myTid(), sess()), n = ms.filter(function (s) { return m[s.id]; }).length; if (!n) return alert("目前沒有已點名的紀錄"); if (!confirm("取消本場次 " + n + " 位隊員的點名紀錄？")) return; ms.forEach(function (s) { delete m[s.id]; }); ctx.done(); };
    H.dBeh = function (d) { var m = KC.S.att["beh:" + sess()] = KC.S.att["beh:" + sess()] || {}, r = m[d.s] = m[d.s] || {}; r.r = r.r === d.v ? "" : d.v; r.at = stamp(); ctx.done(); };
    H.dSpAdd = function () { var t = document.getElementById("dsp_t").value.trim(); if (!t) return alert("請輸入內容"); var r = rec("sp", myTid(), true); (r.items = r.items || []).push({ id: KC.uid(), sid: document.getElementById("dsp_s").value, text: t, at: stamp() }); ctx.done(); };
    H.dSpDel = function (d) { var r = rec("sp", myTid()); if (r) r.items = (r.items || []).filter(function (x) { return x.id !== d.id; }); ctx.done(); };
    H.dVidAdd = function () {
      var u = document.getElementById("dvu").value.trim(), m = +document.getElementById("dvm").value;
      if (!/^https:\/\//i.test(u)) return alert("請貼上 https:// 開頭的雲端分享連結");
      if (!(m >= 1 && m <= 5)) return alert("影片長度最多 5 分鐘");
      var r = rec("info", myTid(), true); r.vids = r.vids || []; if (r.vids.length >= 3) return alert("每次訓練最多 3 支影片");
      r.vids.push({ id: KC.uid(), url: u, title: document.getElementById("dvt").value.trim(), min: m, note: document.getElementById("dvn").value.trim(), at: stamp(), by: ui.role });
      ctx.done();
    };
    H.dVidDel = function (d) { if (!confirm("刪除這支影片？")) return; var r = rec("info", myTid()); if (r) { (r.vids || []).forEach(function (v) { if (v.id === d.id && v.drive && KC.cloud) KC.cloud.driveDel(v.drive); }); r.vids = (r.vids || []).filter(function (v) { return v.id !== d.id; }); } ctx.done(); };
    var vBusy = false;
    document.addEventListener("change", function (e) {
      var t = e.target; if (!t || !t.dataset || !t.dataset.dvup || !t.files || !t.files[0]) return;
      var f = t.files[0], m = +((document.getElementById("dvm") || {}).value || 5), tid = myTid(), n = sess(); t.value = "";
      if (vBusy) return alert("上一支影片還在上傳中，請稍候");
      if (!/^video\//.test(f.type || "video/")) return alert("請選擇影片檔");
      if (f.size > 1024 * 1048576) return alert("影片超過 1 GB，請改用較低畫質（例如 720p）重新拍攝或裁剪後再上傳");
      var r0 = rec("info", tid); if (r0 && (r0.vids || []).length >= 3) return alert("每次訓練最多 3 支影片");
      var title = ((document.getElementById("dvt") || {}).value || "").trim() || f.name, note = ((document.getElementById("dvn") || {}).value || "").trim();
      var pr = function (x) { var el = document.getElementById("dvprog"); if (el) el.textContent = "上傳中… " + Math.round(x * 100) + "%（" + (f.size / 1048576).toFixed(1) + " MB）"; };
      vBusy = true; pr(0);
      KC.cloud.videoUpload(f, "dp|info|" + n + "|" + tid + "|v" + KC.uid(), pr).then(function (o) {
        vBusy = false; ctx.sync(); var a = KC.S.att["info:" + n] = KC.S.att["info:" + n] || {}, r = a[tid] = a[tid] || {}; r.vids = r.vids || [];
        r.vids.push({ id: KC.uid(), drive: o.id, title: title, min: m, size: f.size, note: note, at: stamp(), by: ui.role });
        ctx.done(); alert("影片已上傳到系統雲端");
      }, function (err) { vBusy = false; var el = document.getElementById("dvprog"); if (el) el.textContent = "⚠️ " + (err && err.message || err); alert("影片上傳失敗：" + (err && err.message || err)); });
    });
    H.dPhDel = function (d) {
      if (!confirm("刪除這張照片？")) return; var tid = myTid();
      if (d.k === "info") { var r = rec("info", tid); if (r) { (r.list || []).forEach(function (p) { if (p.id === d.id) KCH.del(p.pid); }); r.list = (r.list || []).filter(function (p) { return p.id !== d.id; }); } }
      else { var e = rec("eco", tid); if (e && e[d.k]) { KCH.del(e[d.k].pid); delete e[d.k]; } }
      ctx.done();
    };
    H.dHbDel = function (d) { if (!confirm("刪除這個檔案？")) return; var r = ((KC.S.att["hb:main"] || {})[myTid()] || {}), L = r["d" + d.d] || []; L.forEach(function (f) { if (f.id === d.id) KCH.del(f.pid); }); r["d" + d.d] = L.filter(function (f) { return f.id !== d.id; }); ctx.done(); };
    /* ---- 10天環臺心得 ---- */
    function hbsSet(d) { var me = ctx.me(), m = KC.S.att["hbs:d" + d] = KC.S.att["hbs:d" + d] || {}; return m[me.id] = m[me.id] || { text: "", files: [] }; }
    document.addEventListener("input", function (e) { if (e.target && e.target.id === "hbs_t") { ui.hbsDraft = ui.hbsDraft || {}; ui.hbsDraft[e.target.dataset.d] = e.target.value; } });
    H.hbsDay = function (d) { ui.hbsDay = +d.d; ctx.render(); };
    H.hbsPh = function (d) { showPhoto(d.pid, d.th); };
    H.hbsSave = function (d) {
      var el = document.getElementById("hbs_t"), v = el ? el.value.trim() : "", r = hbsSet(+d.d);
      if (!v && !(r.files || []).length) return alert("請輸入心得，或上傳照片／PDF");
      var re = !!r.ret; if (re) { r.lastRet = r.ret; delete r.ret; } r.text = v; r.at = stamp(); if (ui.hbsDraft) delete ui.hbsDraft[d.d]; ctx.done(); alert("✅ Day " + d.d + " 心得已" + (re ? "重新繳交" : "儲存"));
    };
    H.hbsPick = function (d) {
      var inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*,application/pdf"; inp.multiple = true; inp.style.display = "none"; document.body.appendChild(inp);
      inp.onchange = function () {
        var fs = [].slice.call(inp.files || []); inp.remove(); if (!fs.length) return; var me = ctx.me(), day = +d.d, ok = [];
        var el = document.getElementById("hbs_t"); if (el) { ui.hbsDraft = ui.hbsDraft || {}; ui.hbsDraft[day] = el.value; }
        fs.reduce(function (p, f) { return p.then(function () {
          var id = KC.uid(), pid = "hbs|d" + day + "|" + me.id + "|" + id;
          if (/^image\//.test(f.type)) return photo(f).then(function (x) { return KCH.put(pid, x.big).then(function () { ok.push({ id: id, pid: pid, name: f.name, size: Math.round(x.big.length * .75), type: "image/jpeg", thumb: x.thumb }); }); });
          if (f.size > FMAX()) { alert(f.name + " 超過 " + Math.round(FMAX() / 1024) + " KB，無法上傳"); return; }
          return load(f).then(function (u) { return KCH.put(pid, u).then(function () { ok.push({ id: id, pid: pid, name: f.name, size: f.size, type: f.type }); }); });
        }).catch(function (e) { alert(f.name + " 上傳失敗：" + (e && e.message || e)); }); }, Promise.resolve()).then(function () {
          if (!ok.length) return; ctx.sync(); var r = hbsSet(day); r.files = (r.files || []).concat(ok); r.at = stamp(); ctx.done();
        });
      };
      inp.click();
    };
    H.hbsDel = function (d) { if (!confirm("刪除這個檔案？")) return; var r = hbsSet(+d.d); (r.files || []).forEach(function (f) { if (f.id === d.id) KCH.del(f.pid); }); r.files = (r.files || []).filter(function (f) { return f.id !== d.id; }); r.at = stamp(); ctx.done(); };
    function hbsRetSet(d, val) { ctx.sync(); var m = KC.S.att["hbs:d" + d.d] || {}, r = m[d.s]; if (!r) return; if (val) r.ret = val; else delete r.ret; ctx.done(); }
    H.hbsRet = function (d) {
      var el = document.getElementById("hbs_rn"), note = el ? el.value.trim() : ""; if (!note) return alert("請寫下退回原因，讓學生知道要怎麼修改");
      hbsRetSet(d, { note: note, at: stamp(), by: ROLE === "admin" ? "行政老師" : "小隊老師" });
    };
    H.hbsRetX = function (d) { if (confirm("取消退回？這份心得會恢復為已上傳。")) hbsRetSet(d, null); };
    if (role === "student") {   /* 被退回重繳時跳出通知（每次退回只跳一次） */
      var rk = function () { var m = ctx.me(); return "kchbsret:" + (m ? m.id : ""); };
      var hbsWatch = function () {
        try {
          var me = ctx.me(); if (!me) return; var seenR = {}; try { seenR = JSON.parse(localStorage.getItem(rk()) || "{}"); } catch (e) {}
          var L = []; DAYS10.forEach(function (d) { var r = hbsRec(me.id, d); if (r && r.ret && seenR["d" + d] !== r.ret.at) { L.push({ d: d, ret: r.ret }); seenR["d" + d] = r.ret.at; } });
          if (!L.length) return; try { localStorage.setItem(rk(), JSON.stringify(seenR)); } catch (e) {}
          var old = document.getElementById("hbsToast"); if (old) old.remove();
          var o = document.createElement("div"); o.id = "hbsToast";
          o.style.cssText = "position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:9999;width:min(92vw,420px);background:#b3261e;color:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.3);font-size:14px;line-height:1.6";
          o.innerHTML = "<b>🔔 環臺每日心得被退回重繳</b>" + L.map(function (x) { return '<div style="margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,.3)"><b>Day ' + x.d + "</b>（" + E(x.ret.by || "老師") + "）<div style=\"white-space:pre-wrap\">" + E(x.ret.note || "") + "</div></div>"; }).join("") +
            '<div style="margin-top:10px;display:flex;gap:8px;justify-content:flex-end"><button class="sm" data-hbsgo="' + L[0].d + '" style="background:#fff;color:#b3261e;border:0;border-radius:99px;padding:6px 14px;font-weight:700">前往修改</button><button class="sm" data-hbsx="1" style="background:transparent;color:#fff;border:1px solid #fff;border-radius:99px;padding:6px 14px">知道了</button></div>';
          o.onclick = function (e) { var g = e.target.getAttribute && e.target.getAttribute("data-hbsgo"); if (g) { ui.hbsDay = +g; o.remove(); ctx.H.tab({ t: "hbs" }); } else if (e.target.getAttribute && e.target.getAttribute("data-hbsx")) o.remove(); };
          document.body.appendChild(o); if (navigator.vibrate) try { navigator.vibrate([120, 60, 120]); } catch (e) {}
        } catch (e) {}
      };
      setTimeout(hbsWatch, 1500); setInterval(hbsWatch, 4000);
    }
    H.hbsSee = function (d) { var tid = ROLE === "admin" ? (CK.hb.team || ui.team) : myTid(); ui.hbsSel = d.s ? { sid: d.s, d: +d.d, tid: tid } : {}; ctx.render(); if (d.s) setTimeout(function () { var x = document.getElementById("hbsDet"); if (x) x.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 30); };
    H.dHbDl = function (d, el, ev) { if (ev) ev.preventDefault(); KCH.get(d.pid).then(function (u) { if (!u) return alert("找不到檔案"); var a = document.createElement("a"); a.href = u; a.download = d.n; document.body.appendChild(a); a.click(); a.remove(); }); };
    document.addEventListener("change", function (e) {
      var t = e.target, ds = t.dataset || {};
      if (ds.dnote != null) { KC.reload(); var m = KC.S.att["beh:" + sess()] = KC.S.att["beh:" + sess()] || {}, r = m[ds.dnote] = m[ds.dnote] || {}; r.note = t.value.trim(); r.at = stamp(); KC.save(); return; }
      if (ds.dlate != null) { KC.reload(); var ml = KC.S.att["hbk:" + sess()] = KC.S.att["hbk:" + sess()] || {}, rl = ml[ds.dlate] = ml[ds.dlate] || {}; if (t.value) { rl.late = t.value; rl.lateBy = stamp(); } else { delete rl.late; delete rl.lateBy; } KC.save(); ctxRef.render(); return; }
      if (ds.dhbkdl != null) { KC.reload(); var md = KC.S.att["hbk:pt" + ds.dhbkdl] = KC.S.att["hbk:pt" + ds.dhbkdl] || {}; if (t.value) md.DL = { at: t.value, set: stamp() }; else delete md.DL; KC.save(); ctxRef.render(); return; }
      if (ds.dhbk != null) { if (hbkLocked(sess())) { alert("已超過繳交期限，無法再修改"); ctxRef.render(); return; } KC.reload(); var mh = KC.S.att["hbk:" + sess()] = KC.S.att["hbk:" + sess()] || {}, rh = mh[ds.dhbk] = mh[ds.dhbk] || {}; rh.note = t.value.trim(); rh.at = stamp(); KC.save(); return; }
      if (ds.dnote2) { KC.reload(); var q = rec("eco", myTid(), true); q.note = t.value.trim(); KC.save(); return; }
      if (!ds.dup || !t.files || !t.files.length) return;
      var files = Array.prototype.slice.call(t.files), tid = myTid(), kind = ds.dup, key = ds.k, day = ds.d; t.value = "";
      var chain = Promise.resolve(), bad = [];
      files.forEach(function (f) {
        chain = chain.then(function () {
          if (kind === "hb") {
            var isImg = /^image\//.test(f.type), pr = isImg ? shrink(f, 1600, .72) : load(f);
            return pr.then(function (u) {
              var size = Math.round(u.length * .75); if (size > FMAX()) { bad.push(f.name + "（" + Math.round(size / 1024) + " KB）"); return; }
              var id = KC.uid(), pid = "hb|" + tid + "|" + id;
              return KCH.put(pid, u).then(function () { ctx.sync(); var a = KC.S.att["hb:main"] = KC.S.att["hb:main"] || {}, r = a[tid] = a[tid] || {}; (r["d" + day] = r["d" + day] || []).push({ id: id, pid: pid, name: f.name, size: size, at: stamp() }); KC.save(); });
            });
          }
          return photo(f).then(function (p) {
            var id = KC.uid(), pid = "dp|" + kind + "|" + sess() + "|" + tid + "|" + id, item = { id: id, pid: pid, thumb: p.thumb, at: stamp() };
            return KCH.put(pid, p.big).then(function () {
              ctx.sync(); var r = rec(kind, tid, true);
              if (kind === "info") { r.list = r.list || []; if (r.list.length >= 5) { KCH.del(pid); bad.push(f.name + "（超過 5 張）"); return; } r.list.push(item); }
              else { if (r[key]) KCH.del(r[key].pid); r[key] = item; }
              KC.save();
            });
          });
        });
      });
      chain.then(function () { ctx.done(); if (bad.length) alert("以下檔案未上傳：\n" + bad.join("\n")); }, function (er) { alert("上傳失敗：" + (er && er.message || er)); });
    });
  }
  return { mount: mount, enabled: true, ensureSessions: ensureSessions, showPhoto: showPhoto, photo: photo };
})();
