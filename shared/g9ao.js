/* G9 教育旅行：行政長任務
   ‧ 行前任務：各隊專題的「行前探究問題」與「研究方法」（文字＋附件）
   ‧ 每日任務（6 天）：小隊精華照片 5 張、小隊心得（代表小隊上傳；優秀者由行政挑選刊登康橋林活動粉專）
   ‧ 學生端：行政長 1、2 上傳；小隊長、副小隊長可檢視
   ‧ 行政端：檢核（通過／退回需修改＋說明）、挑選粉專刊登；教師端：檢視自己班級
   資料存在 att["ao:<小隊id>"] = { pre:{...}, d1:{...} … d6:{...} }（每天一個欄位，兩位行政長同時上傳不會互相覆蓋）；照片、附件存 KCH（雲端 photos／Google 雲端硬碟）。 */
var KCAO = (function () {
  var E = KC.esc;
  if (window.ACT !== "g9") return { enabled: false };
  var DAYS = 6, NPH = 5, CLASSES = ["901", "902", "903", "904", "9A", "9B", "9C", "9D", "9E", "9F"];
  var SLOT = { leader: "小隊長", vice: "副小隊長", ao1: "行政長 1", ao2: "行政長 2" };
  var ROLE = "", CTX = null, ui = { k: "pre", tid: "", cls: "", busy: "" }, dr = {};   /* dr＝尚未儲存的草稿（畫面重畫時保留輸入中的文字） */
  function $(i) { return document.getElementById(i); }
  function stamp() { return new Date().toLocaleString("zh-TW", { hour12: false }); }
  function nl(s) { return E(s).replace(/\n/g, "<br>"); }
  function badge(t, c) { return '<span class="b ' + c + '">' + t + "</span>"; }
  function teams(cls) { return KC.S.teams.filter(function (t) { return /^(90[1-4]|9[A-F])-[1-3]$/.test(t.code || "") && (!cls || t.cls === cls); }).sort(function (a, b) { return CLASSES.indexOf(a.cls) - CLASSES.indexOf(b.cls) || (a.code < b.code ? -1 : 1); }); }
  function rec(tid, create) { var A = KC.S.att, k = "ao:" + tid; if (!A[k] && create) A[k] = {}; return A[k] || {}; }
  function part(tid, k, create) { var r = rec(tid, create); if (!r[k] && create) r[k] = {}; return r[k] || {}; }
  function dk(n) { return "d" + n; }
  function dayLabel(n) { var d = window.KCTRIP && KCTRIP.dayLabel ? KCTRIP.dayLabel(n) : ""; return "第 " + n + " 天" + (d ? " " + d : ""); }
  function fmtSize(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  function fileMax() { return KC.cloud && KC.cloud.driveOn && KC.cloud.driveOn() ? 20 * 1048576 : KC.cloud ? 650 * 1024 : 5 * 1048576; }
  function meName(m) { if (!m) return ""; var s = KC.g9slot ? KC.g9slot(m.id) : "", nm = /^(LD|VC|A[12])-/.test(m.id) ? String(m.name).split(/\s+/).slice(2).join(" ") : m.name; return (SLOT[s] || "") + (nm ? " " + nm : ""); }
  function who() { var m = CTX && CTX.me && CTX.me(); return { id: m ? m.id : "", by: meName(m) }; }
  function cnt(v, lang) { v = String(v || ""); if (lang === "zh") return "目前 " + (v.match(/[\u3400-\u9fff\uf900-\ufaff]/g) || []).length + " 字"; return (v.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) || []).length + " words"; }
  function esOk(es, any) { es = es || {}; return any ? !!(es.zh || es.en || es.text) : !!((es.zh && es.en) || es.text); }
  function esShow(es) { return (es.zh || es.text ? '<h5 style="margin:6px 0 2px">中文心得 <small class="mut">' + cnt(es.zh || es.text, "zh") + '</small></h5><div class="aotx">' + nl(es.zh || es.text) + "</div>" : "") + (es.en ? '<h5 style="margin:8px 0 2px">English Reflection <small class="mut">' + cnt(es.en, "en") + '</small></h5><div class="aotx">' + nl(es.en) + "</div>" : "") + ((es.files || []).length ? '<div class="aofs">' + fileList(es.files) + "</div>" : ""); }
  function dv(id, tid, k, saved) { var x = dr[id + "|" + tid + "|" + k]; return x != null ? x : saved || ""; }

  /* ---------- 狀態 ---------- */
  function filled(tid, k) {
    var p = part(tid, k);
    if (k === "pre") return { has: !!(p.q || p.m || (p.files || []).length), full: !!(p.q && p.m) };
    var n = (p.ph || []).length, es = p.es || {};
    return { has: !!(n || esOk(es, 1)), full: n >= NPH && esOk(es), n: n, es: esOk(es) };
  }
  /* none 未上傳／part 未完成／pend 待檢核／ok 通過／re 退回需修改 */
  function status(tid, k) {
    var f = filled(tid, k), c = part(tid, k).chk || {};
    if (c.st === "ok") return "ok"; if (c.st === "re") return "re";
    return !f.has ? "none" : f.full ? "pend" : "part";
  }
  var STX = { none: ["未上傳", "gr"], part: ["未完成", "wn"], pend: ["待檢核", "wn"], ok: ["✅ 通過", "ok"], re: ["↩ 需修改", "no"] };
  var SCOL = { none: "#c9cdd2", part: "#e0a800", pend: "#3a7bd5", ok: "#2e9e5b", re: "#d9534f" };
  function stBadge(tid, k) { var s = STX[status(tid, k)]; return badge(s[0], s[1]); }
  function pendCount(list) { var n = 0; (list || teams()).forEach(function (t) { ["pre"].concat([1, 2, 3, 4, 5, 6].map(dk)).forEach(function (k) { if (status(t.id, k) === "pend") n++; }); }); return n; }

  /* ---------- 圖片與檔案 ---------- */
  function readURL(file) { return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = function () { rej(fr.error); }; fr.readAsDataURL(file); }); }
  function shrink(u, max, q) { return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { var s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", q)); }; im.onerror = function () { rej(new Error("不是有效的圖片")); }; im.src = u; }); }
  function photo(file) {
    var lim = KC.cloud && KC.cloud.driveOn && KC.cloud.driveOn() ? 2 * 1048576 : 600 * 1024;
    return readURL(file).then(function (u) {
      return shrink(u, 1600, .8).then(function (big) { var q = .7, mx = 1280; return (function again(b) { if (b.length * .75 <= lim || q < .3) return b; q -= .1; mx = Math.max(800, mx - 160); return shrink(u, mx, q).then(again); })(big); })
        .then(function (big) { return shrink(u, 180, .55).then(function (th) { return { big: big, thumb: th }; }); });
    });
  }
  function upFiles(tid, k, fs) {
    var ok = [], bad = [];
    return fs.reduce(function (p, f) { return p.then(function () { return readURL(f).then(function (u) { var pid = "ao|" + tid + "|" + k + "|" + KC.uid(); return KCH.put(pid, u).then(function () { ok.push({ pid: pid, name: f.name, size: f.size, type: f.type }); }); }).catch(function () { bad.push(f.name); }); }); }, Promise.resolve())
      .then(function () { if (bad.length) alert("這些檔案上傳失敗：\n" + bad.join("\n")); return ok; });
  }
  function fileList(fs, edit, k) {
    return (fs || []).map(function (f) { return '<span class="aof">📎 <a href="#" data-do="aoDl" data-pid="' + E(f.pid) + '" data-name="' + E(f.name) + '">' + E(f.name) + '</a> <small class="mut">' + fmtSize(f.size || 0) + "</small>" + (edit ? ' <button class="sm dng" data-do="aoFDel" data-k="' + k + '" data-pid="' + E(f.pid) + '">×</button>' : "") + "</span>"; }).join("");
  }
  function thumbs(ph, edit, k) {
    return (ph || []).map(function (p, i) { return '<span class="aoph"><img src="' + E(p.thumb) + '" alt="" data-do="aoView" data-pid="' + E(p.pid) + '" data-th="' + E(p.thumb) + '" title="' + E((p.by || "") + " " + (p.at || "")) + '"><i>' + (i + 1) + "</i>" + (edit ? '<button class="dng x" data-do="aoPhDel" data-k="' + k + '" data-id="' + E(p.id) + '">×</button>' : "") + "</span>"; }).join("");
  }
  function chkNote(tid, k) {
    var c = part(tid, k).chk || {};
    return (c.st === "re" && c.note ? '<div class="aonote no">↩ 行政端退回說明：' + nl(c.note) + "</div>" : "") + (c.st === "ok" && c.note ? '<div class="aonote">💬 行政端備註：' + nl(c.note) + "</div>" : "") + (c.st && c.at ? '<div class="mut" style="font-size:12px">檢核時間 ' + E(c.at) + "</div>" : "");
  }

  /* ---------- 內容區（三端共用；edit＝行政長可編輯） ---------- */
  function preBody(tid, edit) {
    var p = part(tid, "pre"), g = window.KCPBL && KCPBL.byCode ? KCPBL.byCode((KC.team(tid) || {}).code) : null;
    var head = (g && g.theme ? '<p style="margin:0 0 6px"><b>專題：</b>' + E(String(g.theme).split("\n")[0]) + "</p>" : "") + chkNote(tid, "pre");
    if (edit) return head + '<label>① 行前探究問題</label><textarea id="ao_q" data-tid="' + tid + '" data-k="pre" style="min-height:90px" placeholder="這次專題想要探究的問題（可分點）">' + E(dv("ao_q", tid, "pre", p.q)) + '</textarea>' +
      '<label>② 研究方法</label><textarea id="ao_m" data-tid="' + tid + '" data-k="pre" style="min-height:90px" placeholder="例如：實地觀察、訪談、問卷、拍照記錄、蒐集資料…">' + E(dv("ao_m", tid, "pre", p.m)) + "</textarea>" +
      '<div class="row" style="margin-top:6px"><span class="mut">📎 附件（選填，可多選；單檔上限 ' + fmtSize(fileMax()) + '）</span><button class="sec sm" data-do="aoFPick" data-k="pre">📎 選擇檔案上傳</button></div>' + (p.files && p.files.length ? '<div class="aofs">' + fileList(p.files, true, "pre") + "</div>" : "") +
      '<div class="row"><button class="pri" data-do="aoPreSave">💾 儲存並送出檢核</button>' + (p.at ? '<span class="mut">上次送出：' + E(p.at) + (p.by ? "（" + E(p.by) + "）" : "") + "</span>" : "") + "</div>";
    if (!p.q && !p.m && !(p.files || []).length) return head + '<p class="mut">尚未上傳。</p>';
    return head + '<h4 style="margin:8px 0 4px">① 行前探究問題</h4><div class="aotx">' + (p.q ? nl(p.q) : '<span class="mut">（未填）</span>') + '</div><h4 style="margin:10px 0 4px">② 研究方法</h4><div class="aotx">' + (p.m ? nl(p.m) : '<span class="mut">（未填）</span>') + "</div>" +
      (p.files && p.files.length ? '<div class="aofs">' + fileList(p.files) + "</div>" : "") + '<p class="mut" style="font-size:12px;margin:6px 0 0">送出：' + E(p.at || "") + (p.by ? "（" + E(p.by) + "）" : "") + "</p>";
  }
  function dayBody(tid, n, edit) {
    var k = dk(n), p = part(tid, k), ph = p.ph || [], es = p.es || {}, left = NPH - ph.length;
    var h = chkNote(tid, k) + (p.fb ? '<div class="aonote ok">⭐ 小隊心得已獲選刊登「康橋林活動粉專」</div>' : "") +
      '<h4 style="margin:8px 0 4px">📷 小隊精華照片（' + ph.length + " / " + NPH + " 張）</h4>" + (ph.length ? '<div class="aophs">' + thumbs(ph, edit, k) + "</div>" : '<p class="mut" style="margin:0">尚未上傳照片</p>') +
      (edit ? (left > 0 ? '<div class="row" style="margin-top:6px"><button class="pri" data-do="aoPhPick" data-k="' + k + '">📷 選擇照片檔案上傳（還可上傳 ' + left + ' 張）</button><span class="mut">請挑選當天最精彩的 5 張</span></div>' : '<p class="mut" style="margin:6px 0 0">已上傳 5 張；要換照片請先按照片右上角 × 刪除。</p>') : "") +
      '<h4 style="margin:12px 0 4px">✍️ 小隊心得（代表小隊上傳）</h4>';
    if (edit) h += '<p class="mut" style="margin:0 0 6px">請直接在下方輸入後按「送出心得」。<b>中文約 150 字、English about 150 words</b>；優秀的心得會由行政挑選，刊登在康橋林活動粉專。</p>' +
      '<label>中文心得（約 150 字）<small class="mut" id="ao_zh_n" style="margin-left:8px">' + cnt(dv("ao_zh", tid, k, es.zh), "zh") + '</small></label><textarea id="ao_zh" data-tid="' + tid + '" data-k="' + k + '" style="min-height:120px" placeholder="代表小隊寫下今天的收穫與心得（約 150 字）">' + E(dv("ao_zh", tid, k, es.zh || es.text)) + "</textarea>" +
      '<label>English Reflection (about 150 words)<small class="mut" id="ao_en_n" style="margin-left:8px">' + cnt(dv("ao_en", tid, k, es.en), "en") + '</small></label><textarea id="ao_en" data-tid="' + tid + '" data-k="' + k + '" style="min-height:120px" placeholder="Write today\'s reflection in English (about 150 words).">' + E(dv("ao_en", tid, k, es.en)) + "</textarea>" +

      '<div class="row"><button class="pri" data-do="aoEsSave" data-k="' + k + '">📤 送出心得</button>' + (es.at ? '<span class="mut">上次送出：' + E(es.at) + (es.by ? "（" + E(es.by) + "）" : "") + "</span>" : "") + "</div>";
    else h += esOk(es, 1) ? esShow(es) + '<p class="mut" style="font-size:12px;margin:6px 0 0">' + E(es.at || "") + (es.by ? "（" + E(es.by) + "）" : "") + "</p>" : '<p class="mut" style="margin:0">尚未上傳心得</p>';
    return h;
  }
  function picker(tid) {
    var ks = [["pre", "📝 行前任務"]].concat([1, 2, 3, 4, 5, 6].map(function (n) { return [dk(n), "第 " + n + " 天"]; }));
    return '<div class="seg aoseg">' + ks.map(function (x) { var s = status(tid, x[0]); return '<button class="' + (ui.k === x[0] ? "on s2" : "") + '" data-do="aoK" data-k="' + x[0] + '"><i class="aodot" style="background:' + SCOL[s] + '"></i>' + x[1] + "</button>"; }).join("") + "</div>";
  }
  function bodyOf(tid, edit) { return ui.k === "pre" ? preBody(tid, edit) : dayBody(tid, +ui.k.slice(1), edit); }
  function kTitle(k) { return k === "pre" ? "📝 行前任務：專題行前探究問題與研究方法" : "📅 " + dayLabel(+k.slice(1)) + " 每日任務"; }

  /* ---------- 學生端 ---------- */
  function studentView() {
    var m = CTX.me(), t = m && KC.team(m.team); if (!t) return '<div class="card"><p class="mut">找不到你的小隊資料，請洽行政端。</p></div>';
    var slot = KC.g9slot ? KC.g9slot(m.id) : "", edit = slot === "ao1" || slot === "ao2";
    return '<div class="card"><h3>🗂️ ' + E(t.code) + " 行政長任務</h3><p class=\"mut\" style=\"margin:0\">目前登入：" + E(meName(m)) + "。" + (edit ? "由兩位行政長上傳，上傳後由行政端檢核；被退回時請依說明修改後再送出。" : "本頁由小隊的行政長 1、2 上傳，你目前只能檢視。<br><b style=\"color:var(--no)\">要上傳照片或心得，請按右上角「切換身分」，改選「行政長 1」或「行政長 2」登入。</b>") + "</p>" +
      '<ul class="mut" style="margin:6px 0 0;padding-left:20px;font-size:13px"><li><b>行前任務</b>：上傳專題的行前探究問題與研究方法</li><li><b>每日任務（共 6 天）</b>：每天上傳小隊精華照片 5 張，以及代表小隊撰寫的心得（優秀者將由行政挑選刊登康橋林活動粉專）</li></ul>' + picker(t.id) + "</div>" +
      '<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">' + kTitle(ui.k) + "</h3>" + stBadge(t.id, ui.k) + "</div>" + bodyOf(t.id, edit) + "</div>";
  }

  /* ---------- 行政端／教師端：總表＋明細 ---------- */
  function cell(tid, k) {
    var s = status(tid, k), f = filled(tid, k), p = part(tid, k), txt = k === "pre" ? (f.has ? (f.full ? "已上傳" : "部分") : "—") : (f.has ? "📷" + f.n + (f.es ? " ✍️" : "") : "—");
    return '<td class="aoc' + (ui.tid === tid && ui.k === k ? " on" : "") + '" data-do="aoPick" data-tid="' + tid + '" data-k="' + k + '" style="border-left:4px solid ' + SCOL[s] + '" title="' + STX[s][0] + '">' + txt + (p.fb ? " ⭐" : "") + "<br><small>" + STX[s][0].replace(/^✅ |^↩ /, "") + "</small></td>";
  }
  function staffView(role) {
    var cls = role === "teacher" ? (function () { try { return localStorage.getItem("kcg9cls") || ""; } catch (e) { return ""; } })() : ui.cls;
    var L = teams(cls), all = teams(), ks = ["pre"].concat([1, 2, 3, 4, 5, 6].map(dk));
    if (!all.length) return '<div class="card"><h3>🗂️ 行政長任務</h3><p class="mut">尚未建立 30 個小隊。</p></div>';
    var sum = ks.map(function (k) { var c = { ok: 0, pend: 0, re: 0, has: 0 }; all.forEach(function (t) { var s = status(t.id, k); if (s !== "none") c.has++; if (c[s] != null) c[s]++; }); return "<td><b>" + c.has + "</b>/" + all.length + (c.pend ? '<br><small style="color:#3a7bd5">待檢核 ' + c.pend + "</small>" : "") + (c.re ? '<br><small style="color:#d9534f">需修改 ' + c.re + "</small>" : "") + (c.ok ? '<br><small style="color:#2e9e5b">通過 ' + c.ok + "</small>" : "") + "</td>"; }).join("");
    var sel = '<select data-do="aoCls"><option value="">全部 30 隊</option>' + CLASSES.map(function (c) { return '<option value="' + c + '"' + (cls === c ? " selected" : "") + ">" + c + " 班</option>"; }).join("") + "</select>";
    var h = '<div class="card"><h3>🗂️ 行政長任務' + (role === "admin" ? "檢核" : "") + "</h3><p class=\"mut\" style=\"margin:0 0 6px\">各隊行政長（1、2）在學生端上傳：<b>行前任務</b>（專題行前探究問題、研究方法）與 <b>6 天每日任務</b>（小隊精華照片 5 張＋小隊心得）。" + (role === "admin" ? "點表格中的格子可查看內容並檢核；心得優秀者可按「⭐ 選為粉專刊登」。" : "點表格中的格子可查看內容（教師端僅能檢視）。") + "</p>" +
      '<div class="row">' + sel + '<span class="mut"><i class="aodot" style="background:' + SCOL.none + '"></i>未上傳 <i class="aodot" style="background:' + SCOL.part + '"></i>未完成 <i class="aodot" style="background:' + SCOL.pend + '"></i>待檢核 <i class="aodot" style="background:' + SCOL.ok + '"></i>通過 <i class="aodot" style="background:' + SCOL.re + '"></i>需修改　📷照片張數 ✍️已寫心得 ⭐粉專刊登</span></div>' +
      '<div class="scroll"><table class="gt aot"><tr><th>小隊</th><th>行前任務</th>' + [1, 2, 3, 4, 5, 6].map(function (n) { return "<th>第 " + n + " 天</th>"; }).join("") + "</tr>" +
      '<tr class="aosum"><td class="mut">全部已上傳</td>' + sum + "</tr>" +
      L.map(function (t) { return "<tr><td><b>" + E(t.code) + "</b></td>" + ks.map(function (k) { return cell(t.id, k); }).join("") + "</tr>"; }).join("") + "</table></div></div>";
    var t = ui.tid && KC.team(ui.tid);
    if (t && (!cls || t.cls === cls)) {
      var k = ui.k, p = part(t.id, k), c = p.chk || {};
      h += '<div class="card" id="aoDet"><div class="row" style="justify-content:space-between"><h3 style="margin:0">' + E(t.code) + "　" + kTitle(k) + "</h3><span>" + stBadge(t.id, k) + ' <button class="sm sec" data-do="aoPick" data-tid="">收合</button></span></div>' + bodyOf(t.id, false);
      if (role === "admin") h += '<div class="aoadm"><b>✏️ 行政檢核</b><textarea id="ao_note" placeholder="退回說明或備註（退回時必填，學生端會看到）" style="min-height:50px">' + E(c.note || "") + '</textarea><div class="row">' +
        '<button class="pri" data-do="aoChk" data-v="ok">✅ 通過</button><button class="dng" data-do="aoChk" data-v="re">↩ 退回需修改</button>' + (c.st ? '<button class="sec" data-do="aoChk" data-v="">清除檢核</button>' : "") +
        (k !== "pre" ? '<button class="' + (p.fb ? "sec" : "pri") + '" data-do="aoFb">' + (p.fb ? "取消粉專刊登" : "⭐ 選為粉專刊登") + "</button>" : "") + "</div></div>";
      h += "</div>";
    }
    var fb = []; all.forEach(function (tm) { for (var n = 1; n <= DAYS; n++) { var q = part(tm.id, dk(n)); if (q.fb) fb.push({ t: tm, n: n, p: q }); } });
    if (fb.length) h += '<div class="card"><h3>⭐ 粉專刊登精選（' + fb.length + " 篇）</h3>" + fb.sort(function (a, b) { return a.n - b.n || (a.t.code < b.t.code ? -1 : 1); }).map(function (x) { var es = x.p.es || {}; return '<details class="aofb"><summary><b>' + E(x.t.code) + "</b>　" + dayLabel(x.n) + '　<small class="mut">選入 ' + E(x.p.fb.at || "") + "</small></summary>" + esShow(es) + '<div class="aophs">' + thumbs(x.p.ph) + "</div></details>"; }).join("") + "</div>";
    return h;
  }

  /* ---------- 掛載 ---------- */
  function css() {
    if ($("aocss")) return; var st = document.createElement("style"); st.id = "aocss";
    st.textContent = ".aoseg{flex-wrap:wrap;margin-top:8px}.aodot{display:inline-block;width:9px;height:9px;border-radius:50%;margin:0 4px 0 2px;vertical-align:middle}" +
      ".aophs{display:flex;flex-wrap:wrap;gap:8px}.aoph{position:relative;display:inline-block}.aoph img{width:110px;height:110px;object-fit:cover;border-radius:10px;border:1px solid var(--line);cursor:zoom-in}.aoph i{position:absolute;left:4px;top:4px;background:rgba(0,0,0,.55);color:#fff;font-style:normal;font-size:11px;border-radius:99px;padding:0 6px}.aoph .x{position:absolute;right:-6px;top:-6px;border-radius:50%;width:24px;height:24px;padding:0;line-height:22px}" +
      ".aotx{background:rgba(0,0,0,.03);border:1px solid var(--line);border-radius:10px;padding:8px 10px;line-height:1.7}.aofs{margin:6px 0;display:flex;flex-direction:column;gap:4px}.aonote{margin:6px 0;padding:6px 10px;border-radius:8px;background:var(--okb);color:var(--ok)}.aonote.no{background:var(--nob);color:var(--no)}" +
      ".aot td.aoc{cursor:pointer;text-align:center;white-space:nowrap;font-size:13px}.aot td.aoc small{color:var(--mut)}.aot td.aoc.on{background:rgba(58,123,213,.12)}.aot tr.aosum td{text-align:center;font-size:13px;background:rgba(0,0,0,.03)}.aoadm{margin-top:12px;padding-top:10px;border-top:1px dashed var(--line)}.aobtn{display:inline-block;cursor:pointer;padding:6px 12px;border-radius:8px}.aofb{margin:6px 0}.aofb>summary{cursor:pointer}";
    document.head.appendChild(st);
  }
  function view(pid, th) {
    var o = document.createElement("div"); o.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px";
    o.innerHTML = '<div style="text-align:center"><img src="' + E(th || "") + '" style="max-width:100%;max-height:82vh;border-radius:10px"><div style="margin-top:10px"><a class="dl" style="color:#fff;border:1px solid #fff;border-radius:99px;padding:6px 16px;text-decoration:none" download="photo.jpg">⬇️ 下載原圖</a> <span style="color:#fff;margin-left:10px;cursor:pointer">✕ 關閉</span></div></div>';
    o.onclick = function (e) { if (e.target.tagName !== "A") o.remove(); }; document.body.appendChild(o);
    KCH.get(pid).then(function (d) { if (d) { o.querySelector("img").src = d; o.querySelector("a").href = d; } });
  }
  function mount(role, ctx) {
    ROLE = role; CTX = ctx; css();
    var T = ctx.TABS, V = ctx.V, H = ctx.H, after = function (k, tab) { var j = -1; T.forEach(function (t, x) { if (t[0] === k) j = x; }); T.splice(j < 0 ? T.length : j + 1, 0, tab); };
    if (role === "student") { after("g9chat", ["g9ao", "🗂️ 行政長任務"]); V.g9ao = studentView; }
    else if (role === "admin") { after("pbl", ["g9ao", "🗂️ 行政長任務檢核"]); V.g9ao = function () { return staffView("admin"); }; }
    else { after("g9cls", ["g9ao", "🗂️ 行政長任務"]); V.g9ao = function () { return staffView("teacher"); }; }
    if (window.KCQ && KCQ.post) { var op = KCQ.post; KCQ.post = function (root) { op(root); try { if (role === "admin") { var n = pendCount(), b = document.querySelector('nav.tabs button[data-t="g9ao"]'); if (b && n && !b.querySelector(".bdg")) b.insertAdjacentHTML("beforeend", '<i class="bdg">' + n + "</i>"); } } catch (e) {} }; }
    document.addEventListener("input", function (e) { var t = e.target; if (t && /^ao_(q|m|zh|en)$/.test(t.id) && t.dataset.tid) { dr[t.id + "|" + t.dataset.tid + "|" + t.dataset.k] = t.value; var c = $(t.id + "_n"); if (c) c.textContent = cnt(t.value, t.id === "ao_zh" ? "zh" : "en"); } });
    function pick(accept, cb) { var f = document.createElement("input"); f.type = "file"; f.multiple = true; if (accept) f.accept = accept; f.style.display = "none"; f.onchange = function () { var fs = [].slice.call(f.files || []); f.remove(); if (fs.length) cb(fs); }; document.body.appendChild(f); f.click(); }
    function myTid() { var m = ctx.me(); return m ? m.team : ""; }
    function canEdit() { var m = ctx.me(), s = m && KC.g9slot ? KC.g9slot(m.id) : ""; return role === "student" && (s === "ao1" || s === "ao2"); }
    function changed(p) { if (p.chk && p.chk.st) p.chk = { st: "", note: p.chk.note || "", prev: p.chk.st, at: p.chk.at }; }   /* 修改後重新送出檢核 */
    H.aoK = function (d) { ui.k = d.k; ctx.render(); };
    H.aoCls = function (d, el) { if (role === "teacher") { try { localStorage.setItem("kcg9cls", el.value); } catch (e) {} } else ui.cls = el.value; ui.tid = ""; ctx.render(); };
    H.aoPick = function (d) { ui.tid = d.tid || ""; if (d.k) ui.k = d.k; ctx.render(); if (ui.tid) setTimeout(function () { var x = $("aoDet"); if (x) x.scrollIntoView({ behavior: "smooth", block: "start" }); }, 30); };
    H.aoView = function (d) { view(d.pid, d.th); };
    H.aoDl = function (d) { KCH.get(d.pid).then(function (u) { if (!u) return alert("檔案讀取失敗"); var a = document.createElement("a"); a.href = u; a.download = d.name || "file"; document.body.appendChild(a); a.click(); a.remove(); }); };
    if (role === "student") {
      H.aoPreSave = function () {
        if (!canEdit()) return; var q = ($("ao_q") || {}).value || "", m = ($("ao_m") || {}).value || "";
        if (!q.trim() || !m.trim()) return alert("請填寫「行前探究問題」與「研究方法」");
        var p = part(myTid(), "pre", true), w = who(); delete dr["ao_q|" + myTid() + "|pre"]; delete dr["ao_m|" + myTid() + "|pre"]; p.q = q.trim(); p.m = m.trim(); p.at = stamp(); p.by = w.by; changed(p); ctx.done(); alert("✅ 已送出，等待行政端檢核");
      };
      H.aoEsSave = function (d) {
        if (!canEdit()) return; var zh = (($("ao_zh") || {}).value || "").trim(), en = (($("ao_en") || {}).value || "").trim(), p = part(myTid(), d.k, true), es = p.es = p.es || {};
        if (!zh || !en) return alert("請輸入中文心得與 English Reflection 兩個部分再送出");
        var nz = (zh.match(/[\u3400-\u9fff\uf900-\ufaff]/g) || []).length, ne = (en.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) || []).length;
        if ((nz < 150 || ne < 150) && !confirm("心得建議中文約 150 字、English about 150 words。\n目前：中文 " + nz + " 字、English " + ne + " words。\n\n仍要送出嗎？")) return;
        ["ao_zh", "ao_en"].forEach(function (x) { delete dr[x + "|" + myTid() + "|" + d.k]; });
        var w = who(); es.zh = zh; es.en = en; delete es.text; es.at = stamp(); es.by = w.by; changed(p); ctx.done(); alert("✅ 心得已送出" + ((p.ph || []).length < NPH ? "\n（照片還差 " + (NPH - (p.ph || []).length) + " 張）" : ""));
      };
      H.aoPhPick = function (d) { if (!canEdit()) return; pick("image/*", function (fs) { H.aoPhUp(d, { files: fs }); }); };
      H.aoFPick = function (d) { if (!canEdit()) return; pick("", function (fs) { H.aoFUp(d, { files: fs }); }); };
      H.aoPhUp = function (d, el) {
        if (!canEdit()) return; var tid = myTid(), fs = [].slice.call(el.files || []); if (!fs.length) return;
        var left = NPH - (part(tid, d.k).ph || []).length; if (left <= 0) return alert("已有 " + NPH + " 張照片，請先刪除再上傳");
        if (fs.length > left) { alert("每天最多 " + NPH + " 張，這次只會上傳前 " + left + " 張"); fs = fs.slice(0, left); }
        var w = who(), ok = [];
        ui.busy = "上傳中…"; var bt = document.querySelector('[data-do="aoPhPick"]'); if (bt) { bt.disabled = true; bt.textContent = "⏳ 上傳中，請稍候…"; }
        fs.reduce(function (p, f) { return p.then(function () { return photo(f).then(function (r) { var id = KC.uid(), pid = "ao|" + tid + "|" + d.k + "|" + id; return KCH.put(pid, r.big).then(function () { ok.push({ id: id, pid: pid, thumb: r.thumb, at: stamp(), by: w.by }); }); }).catch(function (e) { alert(f.name + " 上傳失敗：" + (e && e.message || e)); }); }); }, Promise.resolve())
          .then(function () { ui.busy = ""; ctx.sync(); var p = part(tid, d.k, true); p.ph = (p.ph || []).concat(ok).slice(0, NPH); if (ok.length) changed(p); ctx.done(); });
      };
      H.aoPhDel = function (d) {
        if (!canEdit() || !confirm("刪除這張照片？")) return; var p = part(myTid(), d.k, true), x = (p.ph || []).filter(function (y) { return y.id === d.id; })[0]; if (!x) return;
        p.ph = p.ph.filter(function (y) { return y.id !== d.id; }); changed(p); KCH.del(x.pid); ctx.done();
      };
      H.aoFUp = function (d, el) {
        if (!canEdit()) return; var tid = myTid(), fs = [].slice.call(el.files || []); if (!fs.length) return;
        var big = fs.filter(function (f) { return f.size > fileMax(); }); if (big.length) return alert("這些檔案超過 " + fmtSize(fileMax()) + "：\n" + big.map(function (f) { return f.name; }).join("\n"));
        upFiles(tid, d.k, fs).then(function (ok) {
          ctx.sync(); var p = part(tid, d.k, true), w = who();
          if (d.k === "pre") { p.files = (p.files || []).concat(ok); p.at = p.at || stamp(); p.by = p.by || w.by; } else { var es = p.es = p.es || {}; es.files = (es.files || []).concat(ok); es.at = stamp(); es.by = w.by; }
          changed(p); ctx.done();
        });
      };
      H.aoFDel = function (d) {
        if (!canEdit() || !confirm("刪除這個附件？")) return; var p = part(myTid(), d.k, true), box = d.k === "pre" ? p : (p.es = p.es || {});
        box.files = (box.files || []).filter(function (f) { return f.pid !== d.pid; }); changed(p); KCH.del(d.pid); ctx.done();
      };
    }
    if (role === "admin") {
      H.aoChk = function (d) {
        var t = KC.team(ui.tid); if (!t) return; var note = (($("ao_note") || {}).value || "").trim();
        if (d.v === "re" && !note) return alert("退回時請填寫說明，讓行政長知道要修改什麼");
        var p = part(t.id, ui.k, true); p.chk = d.v ? { st: d.v, note: note, at: stamp() } : {}; ctx.done();
      };
      H.aoFb = function () { var t = KC.team(ui.tid); if (!t) return; var p = part(t.id, ui.k, true); if (!p.fb && !esOk(p.es, 1)) return alert("這天還沒有心得"); p.fb = p.fb ? null : { at: stamp() }; if (!p.fb) delete p.fb; ctx.done(); };
    }
  }
  /* 學生端分頁依身分：🗺️ 闖關只給小隊長、副小隊長；🗂️ 行政長任務只給行政長 1、2 */
  var ALL = null;
  function tabsFor(T, me) {
    if (!ALL) ALL = T.slice(); var sl = me && KC.g9slot ? KC.g9slot(me.id) : "", ao = sl === "ao1" || sl === "ao2", cap = sl === "leader" || sl === "vice";
    var L = ALL.filter(function (t) { if (t[0] === "quest") return cap || !sl; if (t[0] === "g9ao") return ao; return true; });
    T.length = 0; L.forEach(function (t) { T.push(t); });
  }
  return { mount: mount, enabled: true, tabsFor: tabsFor, status: status, pendCount: pendCount, SLOT: SLOT };
})();
