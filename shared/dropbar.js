/* G10 單車環臺：🚲 彎把車申請
   學生端：閱讀「單車環臺彎把車使用風險知情同意書」→ 申請 → 列印同意書 → 紙本簽名後拍照／PDF 上傳 → 等待審核（被退回時跳出通知，修改後重新上傳）
   行政端：全部小隊的申請；核准／退回（必填說明）
   教師端：自己小隊的申請；核准／退回（必填說明）
   資料：att["dbar:main"][學生id] = { st:"applied"|"pending"|"ok"|"re", at, files:[{id,pid,name,size,type,thumb}], upAt, chk:{st,note,at,by}, cancel } */
var KCDB = (function () {
  if (window.ACT !== "g10") return { enabled: false };
  var E = KC.esc, ROLE = "", CTX = null, ui = { st: "", team: "", sel: "" };
  var DOCX = "doc/dropbar-consent.docx";
  var CONSENT = {
    title: "單車環臺彎把車使用風險知情同意書",
    items: [
      ["操作方式與直把車不同", "彎把車具有上把、煞車把手座及下彎把等不同握持位置，各位置的操控方式及煞車操作有所差異。若騎乘者尚未熟悉煞車把手位置、煞車力道及變速方式，可能影響緊急狀況下的反應與操控。"],
      ["騎乘姿勢與車輛設定", "彎把車的騎乘姿勢通常較為前傾。若車架尺寸、座墊高度、手把位置或煞車把手距離不合適，長時間騎乘可能造成頸部、肩膀、腰部、手腕或手掌疲勞、疼痛及麻木。"],
      ["視線與道路觀察", "使用下彎把或採較低姿勢騎乘時，騎乘者仍應保持抬頭，持續注意前方路況、交通號誌、車輛及隊伍動態，避免因姿勢過低或疲勞而影響道路觀察。"],
      ["煞車與緊急操控", "騎乘者須熟悉前、後煞車的操作及力道控制。於下坡、濕滑路面、彎道或緊急狀況下，若煞車操作不當，可能發生打滑、失控或翻覆。"],
      ["路面適應性", "部分彎把車配置較窄輪胎，通過坑洞、碎石、積水、道路接縫或崎嶇路面時，可能較容易受到路面影響。騎乘者應主動減速，保持適當間距，並依領騎人員指示通行。"],
      ["操作熟悉與訓練要求", "學生應於活動前完成彎把車操作練習，並具備起步、停車、轉彎、變速、煞車、下坡及緊急應變等基本能力。若經學校或專業人員評估操作能力、車輛設定或安全狀況不適合，學生應配合調整車輛或改用學校建議之車型。"],
      ["車輛檢查與維護", "活動前及騎乘期間，應確認車輛尺寸合適，並檢查彎把、龍頭、煞車、變速系統、輪胎、輪組及其他固定部件。若發現異常，應立即停止使用並交由專業人員檢查。"]
    ],
    end: "本人與學生已充分了解上述彎把車之操作特性及相關風險，並同意遵守學校、教練及合作廠商所訂之安全規範與專業指示。學生因未遵守騎乘規範、未據實告知身體或車輛狀況，或擅自操作、改裝及使用未經確認之設備所造成之損害，願依實際情形承擔相應責任，更換適合車輛以續參與活動。",
    sign: ["學生簽名", "家長簽名", "隨隊老師簽名", "導師簽名"],
    back: "請繳回體育館一樓學務處活動組。"
  };
  var NUM = "一二三四五六七";
  var STX = { applied: ["已申請，待上傳同意書", "wn"], pending: ["已上傳，待審核", "wn"], ok: ["✅ 已核准", "ok"], re: ["↩ 退回，需修改", "no"] };
  function $(i) { return document.getElementById(i); }
  function stamp() { return new Date().toLocaleString("zh-TW", { hour12: false }); }
  function all() { return KC.S.att["dbar:main"] || {}; }
  function rec(sid) { var r = all()[sid]; return r && !r.cancel ? r : null; }
  function setRec(sid) { var A = KC.S.att, m = A["dbar:main"] = A["dbar:main"] || {}; return m[sid] = m[sid] || {}; }
  function st(sid) { var r = rec(sid); return r ? r.st || "applied" : ""; }
  function badge(s) { var x = STX[s]; return x ? '<span class="badge ' + x[1] + '">' + x[0] + "</span>" : '<span class="mut">未申請</span>'; }
  function clsOf(s) { return String(s.cls || "") || "＿＿＿"; }
  function teamCode(s) { return s.team ? KC.tcode(s.team) : "未編組"; }
  function myTeam() { return ROLE === "teacher" && window.KCW ? KCW.scopeTeam("teacher") : ""; }

  /* ---------- 同意書內容（畫面與列印共用） ---------- */
  function consentHtml(s, print) {
    var name = s ? E(s.name) : "＿＿＿＿＿＿＿＿", cls = s ? E(clsOf(s)) : "＿＿＿";
    return '<div class="dbdoc' + (print ? " pr" : "") + '"><h2>' + CONSENT.title + "</h2>" +
      "<p>本人同意子女十年級 <u>&nbsp;" + cls + "&nbsp;</u> 班，學生姓名 <u>&nbsp;" + name + "&nbsp;</u>，參加康橋國際學校於 2027 年 3 月 23 日至 4 月 1 日辦理之「2027築夢康橋・壯遊臺灣」活動，並使用彎把車參與單車環臺。</p>" +
      "<p>本人與學生已詳閱並了解彎把車之操作特性、使用注意事項及可能風險，內容如下：</p>" +
      CONSENT.items.map(function (x, i) { return '<div class="dbit"><b>' + NUM[i] + "、" + x[0] + "</b><p>" + x[1] + "</p></div>"; }).join("") +
      "<p>" + CONSENT.end + "</p>" +
      (print ? '<div class="dbsg">' + CONSENT.sign.map(function (x) { return "<div>" + x + "：＿＿＿＿＿＿＿＿＿＿</div>"; }).join("") + "<div>日期：＿＿年＿＿月＿＿日</div></div><p style=\"margin-top:18px\">" + CONSENT.back + "</p>" : '<p class="mut">簽名欄：學生、家長、隨隊老師、導師簽名及日期（請列印紙本簽名）。' + CONSENT.back + "</p>") + "</div>";
  }
  function printConsent(s) {
    var box = $("dbPrint"); if (box) box.remove();
    box = document.createElement("div"); box.id = "dbPrint"; box.innerHTML = consentHtml(s, true); document.body.appendChild(box);
    document.body.classList.add("dbprinting");
    var done = function () { document.body.classList.remove("dbprinting"); var b = $("dbPrint"); if (b) b.remove(); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done); setTimeout(function () { window.print(); setTimeout(done, 1500); }, 60);
  }
  function files(L, edit) {
    return (L || []).map(function (f) {
      return f.thumb ? '<span class="dph"><img src="' + E(f.thumb) + '" alt="" data-do="dbPh" data-pid="' + E(f.pid) + '" data-th="' + E(f.thumb) + '">' + (edit ? '<button class="dng x" data-do="dbDel" data-id="' + E(f.id) + '">×</button>' : "") + "</span>"
        : '<div class="row" style="gap:6px"><a href="#" data-do="dbDl" data-pid="' + E(f.pid) + '" data-n="' + E(f.name) + '">📄 ' + E(f.name) + '</a><span class="mut">' + Math.round((f.size || 0) / 1024) + " KB</span>" + (edit ? '<button class="sm dng" data-do="dbDel" data-id="' + E(f.id) + '">刪除</button>' : "") + "</div>";
    }).join("");
  }

  /* ---------- 學生端 ---------- */
  function studentView() {
    var me = CTX.me(); if (!me) return "";
    var r = rec(me.id), s = st(me.id), c = r && r.chk;
    var h = '<div class="card"><h3>🚲 彎把車申請</h3><p class="mut" style="margin:0">想在單車環臺使用彎把車的同學請依下列步驟申請：① 與家長一起詳閱同意書 → ② 按「申請使用彎把車」 → ③ 列印同意書，完成學生、家長、隨隊老師、導師簽名 → ④ 拍照或掃描成 PDF 上傳 → ⑤ 等待審核。</p>' +
      '<div class="row" style="margin-top:8px"><span>目前狀態：</span>' + badge(s) + "</div></div>";
    if (s === "re" && c) h += '<div class="card" style="border:2px solid #d9534f;background:var(--nob)"><b style="color:var(--no)">↩ 申請被退回（' + E(c.by || "") + "　" + E(c.at || "") + '）</b><div style="white-space:pre-wrap;margin-top:4px">' + E(c.note || "") + '</div><small class="mut">請依說明修改後重新上傳同意書，上傳後會重新送審。</small></div>';
    if (s === "ok") h += '<div class="card" style="border:2px solid #2e9e5b"><b style="color:var(--ok)">✅ 你的彎把車申請已核准</b>' + (c && c.note ? '<div style="white-space:pre-wrap;margin-top:4px">' + E(c.note) + "</div>" : "") + '<p class="mut" style="margin:4px 0 0">紙本同意書請繳回體育館一樓學務處活動組。</p></div>';
    h += '<div class="card"><details' + (s ? "" : " open") + '><summary style="cursor:pointer"><b>📄 同意書內容</b>（點此' + (s ? "展開" : "收合") + "）</summary>" + consentHtml(me) + "</details>" +
      '<div class="row" style="margin-top:8px"><button class="sec" data-do="dbPrint">🖨️ 列印同意書（已帶入班級、姓名）</button><a class="dbbtn" href="' + DOCX + '" download="單車環臺彎把車使用風險知情同意書.docx">⬇️ 下載 Word 檔</a></div></div>';
    if (!s) return h + '<div class="card"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="db_ok" style="width:auto;margin-top:4px">我與家長已詳閱同意書內容，了解彎把車的操作特性與風險，想申請使用彎把車。</label><div class="row" style="margin-top:8px"><button class="pri" data-do="dbApply">🚲 申請使用彎把車</button></div></div>';
    var edit = s !== "ok";
    h += '<div class="card"><h4 style="margin:0 0 6px">📎 上傳簽名後的同意書 ' + ((r.files || []).length ? '<small class="mut">（' + r.files.length + " 個檔案，上傳時間 " + E(r.upAt || "") + "）</small>" : "") + "</h4>" +
      ((r.files || []).length ? files(r.files, edit) : '<p class="mut" style="margin:0">尚未上傳。請列印同意書，完成所有簽名後拍照（可多張）或掃描成 PDF 上傳。</p>') +
      (edit ? '<div class="row" style="margin-top:8px"><button class="pri" data-do="dbPick">📷 上傳簽名同意書（照片或 PDF）</button>' + (s === "re" && (r.files || []).length ? '<button class="sec" data-do="dbResend">📤 已修改，重新送審</button>' : "") + "</div>" : "") + "</div>";
    if (s !== "ok") h += '<div class="card"><button class="sm sec" data-do="dbCancel">取消彎把車申請</button></div>';
    return h;
  }

  /* ---------- 行政端／教師端 ---------- */
  function staffView() {
    var tm = myTeam(), A = all(), L = Object.keys(A).filter(function (sid) { return rec(sid); }).map(function (sid) { return KC.student(sid); }).filter(function (s) { return s && (!tm || s.team === tm) && (!ui.team || s.team === ui.team); });
    var ord = function (s) { var t = KC.team(s.team); return t ? +String(t.id).replace(/\D/g, "") : 99; };
    L.sort(function (a, b) { return ord(a) - ord(b) || String(a.name).localeCompare(String(b.name), "zh-Hant"); });
    var cnt = { applied: 0, pending: 0, ok: 0, re: 0 }; L.forEach(function (s) { cnt[st(s.id)]++; });
    var V = ui.st ? L.filter(function (s) { return st(s.id) === ui.st; }) : L;
    /* 已核准名單：依小隊列出使用彎把車的同學與人數 */
    var okAll = Object.keys(A).filter(function (sid) { return st(sid) === "ok"; }).map(function (sid) { return KC.student(sid); }).filter(function (s) { return s && (!tm || s.team === tm); });
    var tids = KC.S.teams.map(function (t) { return t.id; }).filter(function (id) { return !tm || id === tm; }).sort(function (a, b) { return +a.replace(/\D/g, "") - +b.replace(/\D/g, ""); });
    var okCard = '<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">✅ 已核准使用彎把車名單</h3><span>共 <b style="font-size:20px">' + okAll.length + '</b> 人 ' + (okAll.length ? '<button class="sm sec" data-do="dbCsv">匯出 CSV</button>' : "") + "</span></div>" +
      '<div class="scroll"><table class="gt" style="margin-top:8px"><tr><th>小隊</th><th style="text-align:center">人數</th><th>名單</th></tr>' + tids.map(function (id) {
        var M = okAll.filter(function (s) { return s.team === id; }).sort(function (a, b) { return String(a.name).localeCompare(String(b.name), "zh-Hant"); });
        return "<tr" + (M.length ? "" : ' class="mut"') + "><td><b>" + E(KC.tcode(id)) + '</b></td><td style="text-align:center">' + (M.length ? "<b>" + M.length + "</b>" : "0") + "</td><td>" + (M.map(function (s) { return E(s.name); }).join("、") || "—") + "</td></tr>";
      }).join("") + "</table></div></div>";
    var h = '<div class="card"><h3>🚲 彎把車申請' + (ROLE === "admin" ? "審核" : "") + '</h3><p class="mut" style="margin:0 0 6px">學生在學生端申請並上傳簽名後的同意書；' + (ROLE === "admin" ? "行政端可審核全部小隊" : "小隊老師可審核自己小隊") + "。退回時請寫明原因，學生端會跳出通知。</p>" +
      '<div class="row">' + (tm ? "" : '<select data-do="dbTeam"><option value="">全部小隊</option>' + KC.S.teams.map(function (t) { return '<option value="' + t.id + '"' + (ui.team === t.id ? " selected" : "") + ">" + E(KC.tcode(t.id)) + "</option>"; }).join("") + "</select>") +
      '<a class="dbbtn" href="' + DOCX + '" download="單車環臺彎把車使用風險知情同意書.docx">⬇️ 同意書 Word 檔</a></div>' +
      '<div class="seg" style="margin-top:8px;flex-wrap:wrap">' + [["", "全部 " + L.length], ["pending", "待審核 " + cnt.pending], ["applied", "待上傳 " + cnt.applied], ["re", "已退回 " + cnt.re], ["ok", "已核准 " + cnt.ok]].map(function (x) { return '<button class="' + (ui.st === x[0] ? "on s2" : "") + '" data-do="dbSt" data-v="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div></div>" + okCard;
    if (!V.length) return h + '<div class="card"><p class="mut">目前沒有' + (ui.st ? "這個狀態的" : "") + "申請。</p></div>";
    return h + V.map(function (s) {
      var r = rec(s.id), c = r.chk || {}, sel = ui.sel === s.id, k = st(s.id);
      return '<div class="card" id="db_' + E(s.id) + '"' + (k === "pending" ? ' style="border-left:4px solid #e0a21b"' : "") + '><div class="row" style="justify-content:space-between"><div><b>' + E(teamCode(s)) + "　" + E(s.name) + '</b> <small class="mut">' + E(s.cls || "") + "　申請 " + E(r.at || "") + "</small></div>" + badge(k) + "</div>" +
        ((r.files || []).length ? '<div style="margin-top:6px">' + files(r.files) + '<small class="mut">上傳時間：' + E(r.upAt || "") + "</small></div>" : '<p class="mut" style="margin:6px 0 0">尚未上傳簽名同意書</p>') +
        (c.st ? '<p style="margin:6px 0 0;' + (c.st === "re" ? "color:var(--no)" : "color:var(--ok)") + '">' + (c.st === "re" ? "↩ 退回" : "✅ 核准") + "（" + E(c.by || "") + "　" + E(c.at || "") + "）" + (c.note ? "：" + E(c.note) : "") + "</p>" : "") +
        (r.lastChk ? '<p class="mut" style="margin:4px 0 0;font-size:12px">上次退回：' + E(r.lastChk.note || "") + "（" + E(r.lastChk.at || "") + "）</p>" : "") +
        '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--line)"><textarea data-dbnote="' + E(s.id) + '" placeholder="審核說明（退回時必填，學生端會看到）" style="min-height:44px">' + E(sel ? ui.note || "" : "") + '</textarea><div class="row" style="margin-top:6px">' +
        '<button class="sm pri" data-do="dbChk" data-s="' + E(s.id) + '" data-v="ok"' + ((r.files || []).length ? "" : " disabled") + '>✅ 核准</button><button class="sm dng" data-do="dbChk" data-s="' + E(s.id) + '" data-v="re">↩ 退回並說明</button>' + (c.st ? '<button class="sm sec" data-do="dbChk" data-s="' + E(s.id) + '" data-v="">清除審核</button>' : "") + "</div></div></div>";
    }).join("");
  }

  function css() {
    if ($("dbcss")) return; var st = document.createElement("style"); st.id = "dbcss";
    st.textContent = ".dbdoc{line-height:1.8;margin-top:8px}.dbdoc h2{text-align:center;font-size:19px;margin:6px 0 10px}.dbdoc .dbit{margin:6px 0}.dbdoc .dbit p{margin:2px 0 0 1.6em}.dbdoc u{text-decoration:none;border-bottom:1px solid currentColor;padding:0 4px}" +
      ".dbbtn{display:inline-block;border:1px solid var(--line);border-radius:10px;padding:7px 13px;background:var(--card);color:var(--ink);text-decoration:none;font-size:14px}" +
      ".dbsg{display:grid;grid-template-columns:1fr 1fr;gap:22px 30px;margin-top:26px}#dbPrint{display:none}" +
      "@media print{body.dbprinting>*{display:none!important}body.dbprinting>#dbPrint{display:block!important}#dbPrint .dbdoc{font-size:13.5pt;color:#000;margin:0}#dbPrint h2{font-size:18pt}@page{size:A4;margin:16mm}}";
    document.head.appendChild(st);
  }
  function toast(L) {
    var o = $("dbToast"); if (o) o.remove(); o = document.createElement("div"); o.id = "dbToast";
    o.style.cssText = "position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:9999;width:min(92vw,420px);background:#b3261e;color:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.3);font-size:14px;line-height:1.6";
    o.innerHTML = "<b>🔔 彎把車申請被退回</b><div style=\"margin-top:6px;white-space:pre-wrap\">（" + E(L.by || "老師") + "）" + E(L.note || "") + '</div><div style="margin-top:10px;display:flex;gap:8px;justify-content:flex-end"><button data-go="1" style="background:#fff;color:#b3261e;border:0;border-radius:99px;padding:6px 14px;font-weight:700">前往修改</button><button data-x="1" style="background:transparent;color:#fff;border:1px solid #fff;border-radius:99px;padding:6px 14px">知道了</button></div>';
    o.onclick = function (e) { if (e.target.getAttribute("data-go")) { o.remove(); CTX.H.tab({ t: "dbar" }); } else if (e.target.getAttribute("data-x")) o.remove(); };
    document.body.appendChild(o); if (navigator.vibrate) try { navigator.vibrate([120, 60, 120]); } catch (e) {}
  }
  function readURL(f) { return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = function () { rej(fr.error); }; fr.readAsDataURL(f); }); }

  function mount(role, ctx) {
    ROLE = role; CTX = ctx; css();
    var T = ctx.TABS, H = ctx.H, ix = function (k) { return T.map(function (x) { return x[0]; }).indexOf(k); };
    if (role === "student") { var j = ix("hbs"); T.splice(j < 0 ? T.length : j + 1, 0, ["dbar", "🚲 彎把車申請"]); ctx.V.dbar = studentView; }
    else { var k = ix("leave"); T.splice(k < 0 ? T.length : k + 1, 0, ["dbar", role === "admin" ? "🚲 彎把車申請審核" : "🚲 彎把車申請"]); ctx.V.dbar = staffView; }
    H.dbPh = function (d) { if (window.KCD && KCD.showPhoto) KCD.showPhoto(d.pid, d.th); };
    H.dbDl = function (d, el, ev) { if (ev) ev.preventDefault(); KCH.get(d.pid).then(function (u) { if (!u) return alert("找不到檔案"); var a = document.createElement("a"); a.href = u; a.download = d.n; document.body.appendChild(a); a.click(); a.remove(); }); };
    if (role === "student") {
      H.dbPrint = function () { printConsent(ctx.me()); };
      H.dbApply = function () {
        if (!($("db_ok") || {}).checked) return alert("請先勾選「我與家長已詳閱同意書內容」");
        var me = ctx.me(), r = setRec(me.id); delete r.cancel; r.st = (r.files || []).length ? "pending" : "applied"; r.at = stamp(); ctx.done();
        alert("✅ 已送出申請。\n下一步：列印同意書，完成學生、家長、隨隊老師、導師簽名後，拍照或掃描上傳。");
      };
      H.dbCancel = function () { if (!confirm("確定取消彎把車申請？")) return; var me = ctx.me(), r = setRec(me.id); r.cancel = stamp(); r.st = ""; ctx.done(); };
      H.dbPick = function () {
        var inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*,application/pdf"; inp.multiple = true; inp.style.display = "none"; document.body.appendChild(inp);
        inp.onchange = function () {
          var fs = [].slice.call(inp.files || []); inp.remove(); if (!fs.length) return; var me = ctx.me(), ok = [], lim = KC.mode === "cloud" ? 600 * 1024 : 5 * 1048576;
          fs.reduce(function (p, f) { return p.then(function () {
            var id = KC.uid(), pid = "dbar|" + me.id + "|" + id;
            if (/^image\//.test(f.type) && window.KCD && KCD.photo) return KCD.photo(f).then(function (x) { return KCH.put(pid, x.big).then(function () { ok.push({ id: id, pid: pid, name: f.name, size: Math.round(x.big.length * .75), type: "image/jpeg", thumb: x.thumb }); }); });
            if (f.size > lim) { alert(f.name + " 超過 " + Math.round(lim / 1024) + " KB，請改用拍照上傳"); return; }
            return readURL(f).then(function (u) { return KCH.put(pid, u).then(function () { ok.push({ id: id, pid: pid, name: f.name, size: f.size, type: f.type }); }); });
          }).catch(function (e) { alert(f.name + " 上傳失敗：" + (e && e.message || e)); }); }, Promise.resolve()).then(function () {
            if (!ok.length) return; ctx.sync(); var r = setRec(me.id); r.files = (r.files || []).concat(ok); r.upAt = stamp();
            if (r.st !== "re") r.st = "pending"; ctx.done(); alert(r.st === "re" ? "已上傳。確認檔案都正確後，請按「📤 已修改，重新送審」。" : "✅ 已上傳，等待老師審核");
          });
        };
        inp.click();
      };
      H.dbResend = function () { var me = ctx.me(), r = setRec(me.id); if (r.chk) r.lastChk = r.chk; delete r.chk; r.st = "pending"; r.upAt = stamp(); ctx.done(); alert("✅ 已重新送審"); };
      H.dbDel = function (d) { if (!confirm("刪除這個檔案？")) return; var me = ctx.me(), r = setRec(me.id); (r.files || []).forEach(function (f) { if (f.id === d.id) KCH.del(f.pid); }); r.files = (r.files || []).filter(function (f) { return f.id !== d.id; }); if (!r.files.length && r.st === "pending") r.st = "applied"; ctx.done(); };
      var wk = function () { var m = ctx.me(); return "kcdbret:" + (m ? m.id : ""); };
      var watch = function () { try { var me = ctx.me(); if (!me) return; var r = rec(me.id); if (!r || r.st !== "re" || !r.chk) return; var seen = ""; try { seen = localStorage.getItem(wk()) || ""; } catch (e) {} if (seen === r.chk.at) return; try { localStorage.setItem(wk(), r.chk.at); } catch (e) {} toast(r.chk); } catch (e) {} };
      setTimeout(watch, 1500); setInterval(watch, 4000);
    } else {
      H.dbTeam = function (d, el) { ui.team = el.value; ctx.render(); };
      H.dbSt = function (d) { ui.st = d.v; ctx.render(); };
      H.dbCsv = function () {
        var tm = myTeam(), rows = [["小隊", "班級", "姓名", "學號", "核准時間", "審核者"]];
        Object.keys(all()).filter(function (sid) { return st(sid) === "ok"; }).map(function (sid) { return KC.student(sid); }).filter(function (s) { return s && (!tm || s.team === tm); })
          .sort(function (a, b) { return +String(a.team).replace(/\D/g, "") - +String(b.team).replace(/\D/g, "") || String(a.name).localeCompare(String(b.name), "zh-Hant"); })
          .forEach(function (s) { var c = (rec(s.id) || {}).chk || {}; rows.push([KC.tcode(s.team), s.cls || "", s.name, s.id, c.at || "", c.by || ""]); });
        var csv = "\ufeff" + rows.map(function (r) { return r.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(","); }).join("\r\n");
        var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "彎把車核准名單.csv"; document.body.appendChild(a); a.click(); a.remove();
      };
      H.dbChk = function (d) {
        var el = document.querySelector('[data-dbnote="' + d.s + '"]'), note = el ? el.value.trim() : "";
        if (d.v === "re" && !note) { alert("退回時請寫明原因，讓學生知道要怎麼修改"); if (el) el.focus(); return; }
        ctx.sync(); var r = setRec(d.s);
        if (d.v) { r.chk = { st: d.v, note: note, at: stamp(), by: role === "admin" ? "行政老師" : "小隊老師" }; r.st = d.v; }
        else { delete r.chk; r.st = (r.files || []).length ? "pending" : "applied"; }
        ui.sel = ""; ctx.done();
      };
    }
  }
  /* 分頁紅色數字：學生＝被退回；教師＝自己小隊待審核；行政＝全部待審核 */
  function count(role) {
    var A = all(); if (role === "student") { var me = KC.bdgMe && KC.bdgMe(), r = me && rec(me); return r && r.st === "re" ? 1 : 0; }
    var tm = role === "teacher" && window.KCW ? KCW.scopeTeam("teacher") : "";
    return Object.keys(A).filter(function (sid) { var r = rec(sid), s = KC.student(sid); return r && r.st === "pending" && s && (!tm || s.team === tm); }).length;
  }
  return { enabled: true, mount: mount, count: count };
})();
