/*
 * 한번더! 촬영용 화면 — 창융디 9조 「말 한마디」
 * 장면: 1 단톡방(#2) · 2 예전 메시지(#5) · 3 검색·다운로드(#5) · 4 경고→추천 전송(#6) · 5 빠른 컷(#6) · 6 주간 리포트(#6)
 * 배우는 키보드로 직접 쳐도 되고, Ctrl+Enter(또는 연출 패널 ▶)로 대사를 한 글자씩 자동 입력할 수 있다.
 */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var engine = null;
  try { if (window.HANBEONDE_WORDS && window.HanbeondeEngine) engine = HanbeondeEngine.create(window.HANBEONDE_WORDS); } catch (e) { engine = null; }

  // ---------------- 대본 ----------------
  var DEFAULTS = {
    app: "한번더!", me: "대식", f1: "민준", f2: "서연",
    s1: "ㅋㅋ 턱 무슨 일",
    s4: "너 오늘 얼굴 왜 이렇게 부었냐",
    s4flag: "얼굴 왜 이렇게 부었냐",
    warn: "상대가 상처받을 수 있는 외모 표현이에요",
    s4sugs: "오늘 좀 피곤해 보인다, 괜찮아?\n어제 늦게 잤어? 컨디션 괜찮아?\n오늘 무슨 일 있었어?",
    reply: "어제 늦게 잠 ㅠ 걱정해 줘서 고마워",
    s5: "돼지냐 ㅋㅋ", s5flag: "돼지냐",
    s5sugs: "오늘 진짜 맛있게 먹더라ㅋㅋ\n너랑 밥 먹으면 재밌어ㅋㅋ\n이따 같이 매점 갈래?",
    changed: 12, pct: 40,
    mode: "phone"
  };
  var KEY = "hanbeonde-film-v1", PHOTO_KEY = "hanbeonde-film-photo";
  var photo = null;
  try { photo = localStorage.getItem(PHOTO_KEY); } catch (e) { photo = null; }
  // 같은 폴더에 selfie.jpg 가 있으면 기본 셀카로 쓴다 (없으면 그림)
  var fileSelfie = null;
  (function () {
    var im = new Image();
    im.onload = function () { fileSelfie = "selfie.jpg"; if (scene === 0) renderMsgs(false); };
    im.src = "selfie.jpg";
  })();
  var cfg = {};
  function loadCfg() {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { saved = {}; }
    cfg = {};
    Object.keys(DEFAULTS).forEach(function (k) { cfg[k] = saved[k] != null && saved[k] !== "" ? saved[k] : DEFAULTS[k]; });
  }
  function saveCfg() { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} }
  loadCfg();
  function lines(s) { return String(s).split("\n").map(function (x) { return x.trim(); }).filter(Boolean); }

  var COLORS = ["#3f6fb5", "#b5527a", "#5b8a3a", "#8a5bb5", "#c07a2a"];
  function colorOf(name) {
    var extra = ["지호", "하은"];
    var list = [cfg.f1, cfg.f2].concat(extra);
    var i = list.indexOf(name);
    return COLORS[i < 0 ? 4 : i];
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // ---------------- 셀카 그림 (#2) ----------------
  var SELFIE = '<svg viewBox="0 0 220 260" aria-label="셀카 사진"><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe3f5"/><stop offset="1" stop-color="#f3e3d3"/></linearGradient></defs>' +
    '<rect width="220" height="260" fill="url(#sg)"/><rect x="0" y="190" width="220" height="70" fill="#3d5a80"/>' +
    '<path d="M60 260c0-40 22-62 50-62s50 22 50 62z" fill="#33507a"/><rect x="96" y="168" width="28" height="30" rx="8" fill="#eec3a3"/>' +
    '<ellipse cx="110" cy="122" rx="52" ry="58" fill="#f3cfb3"/><ellipse cx="58" cy="126" rx="9" ry="13" fill="#eec3a3"/><ellipse cx="162" cy="126" rx="9" ry="13" fill="#eec3a3"/>' +
    '<path d="M58 112c0-38 24-56 52-56s52 18 52 56c-8-14-26-22-52-22s-44 8-52 22z" fill="#3a2e2a"/>' +
    '<path d="M62 100c8-30 26-40 48-40s40 10 48 40" stroke="#2c221f" stroke-width="3" fill="none" stroke-dasharray="2 4"/>' +
    '<ellipse cx="90" cy="125" rx="5" ry="6" fill="#2b2b2b"/><ellipse cx="130" cy="125" rx="5" ry="6" fill="#2b2b2b"/>' +
    '<path d="M82 112q8-5 16 0M122 112q8-5 16 0" stroke="#3a2e2a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M94 150q16 14 32 0" stroke="#b5524a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="80" cy="142" rx="8" ry="5" fill="#f2a8a0" opacity=".5"/><ellipse cx="140" cy="142" rx="8" ry="5" fill="#f2a8a0" opacity=".5"/>' +
    '<path d="M168 196l6-34 8 2-4 22 10-26 8 3-10 30z" fill="#f3cfb3"/></svg>';

  // ---------------- 장면 ----------------
  var SCENES = [
    { title: "#2 단톡방", sub: "셀카에 ‘턱 무슨 일’ (앱 깔기 전)", view: "chat", room: "group", app: false, line: function () { return cfg.s1; },
      tip: "1초 뒤 민준 셀카가 올라와요. 대사를 입력하고 Enter → 읽음 숫자만 줄고 답장은 없어요." },
    { title: "#5 예전 메시지", sub: "민준과의 대화를 위로 스크롤", view: "chat", room: "dm", app: false, line: null,
      tip: "마우스 휠로 위로 천천히 스크롤하면 예전에 보낸 말들이 보여요." },
    { title: "#5 검색·다운로드", sub: "‘" + "한번더!" + "’ 검색 → 다운로드", view: "web", line: null,
      tip: "Ctrl+Enter로 검색어 자동 입력 → 결과에서 ‘무료 다운로드’ 클릭 → 설치 완료." },
    { title: "#6 경고 → 추천 표현 전송", sub: "얼굴 → 피곤해 보인다, 괜찮아?", view: "chat", room: "group", app: true, line: function () { return cfg.s4; },
      tip: "대사를 입력하고 손을 멈추거나 Enter → 경고 창. 첫 번째 추천 표현을 클릭하면 바뀌어서 전송되고 민준이 답장해요." },
    { title: "#6 빠른 컷 ‘돼지냐’", sub: "경고가 뜨면 지우기", view: "chat", room: "group2", app: true, line: function () { return cfg.s5; },
      tip: "대사를 입력 → 경고 창이 뜨면 Backspace로 지워요. 다 지우면 경고가 사라져요." },
    { title: "#6 주간 리포트", sub: "바꾼 표현 12개, 40% 줄었어요", view: "report", line: null,
      tip: "숫자는 아래 ‘대본 바꾸기’에서 고칠 수 있어요." }
  ];
  var scene = 0;
  var timers = [];
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; stopAuto(); }

  // ---------------- 대화방 ----------------
  var msgs = [], roomName = "", roomCnt = "", members = 5;
  function groupBase() {
    return [
      { date: "12월 8일 월요일" },
      { who: cfg.f2, text: "수행평가 다들 냈어?", time: "오후 3:02" },
      { who: "지호", text: "ㄴㄴ 오늘 밤샘각", time: "오후 3:03" },
      { who: "하은", text: "나 아까 냄 ㅎㅎ", time: "오후 3:05" }
    ];
  }
  function buildRoom(kind) {
    if (kind === "dm") {
      roomName = cfg.f1; roomCnt = ""; members = 2;
      return [
        { date: "11월 3일 월요일" },
        { who: cfg.f1, text: "나 머리 자를까", time: "오후 9:12" },
        { me: 1, text: "ㅇㅇ 잘라 ㅋㅋ", time: "오후 9:13" },
        { date: "11월 10일 월요일" },
        { who: cfg.f1, text: "머리 잘랐다 ㅎㅎ", time: "오후 4:40" },
        { me: 1, text: "와 ㅋㅋ 밤톨이냐?", time: "오후 4:41" },
        { me: 1, text: "얼굴 더 커 보인다 ㅋㅋ", time: "오후 4:41" },
        { who: cfg.f1, text: "…아 그래?", time: "오후 4:52" },
        { date: "11월 17일 월요일" },
        { me: 1, text: "야 너 사진 왜 이렇게 나옴 ㅋㅋㅋ", time: "오후 8:05" },
        { who: cfg.f1, text: "ㅎ", time: "오후 8:30" },
        { date: "11월 24일 월요일" },
        { me: 1, text: "밤톨이 ㅋㅋㅋ 오늘 체육복 뭐임", time: "오전 8:10" },
        { me: 1, text: "?", time: "오전 8:31" },
        { date: "12월 1일 월요일" },
        { me: 1, text: "ㅋㅋ 턱 무슨 일", time: "오후 3:17" },
        { me: 1, text: "야 내일 점심 같이 먹자", time: "오후 10:02" },
        { date: "12월 8일 월요일" },
        { me: 1, text: "야 PC방 ㄱ?", time: "오후 3:10" }
      ];
    }
    roomName = "2학년 3반 우리끼리"; roomCnt = "5"; members = 5;
    if (kind === "group2") {
      return [
        { date: "12월 8일 월요일" },
        { who: cfg.f1, text: "아 졸려 ㅠㅠ 1교시 뭐였지", time: "오전 8:41" },
        { me: 1, text: lines(cfg.s4sugs)[0] || "", time: "오전 8:42" },
        { who: cfg.f1, text: cfg.reply, time: "오전 8:43" },
        { who: "지호", text: "오늘 점심 뭐 나옴?", time: "오전 11:50" },
        { who: "하은", text: "돈까스!!", time: "오전 11:51" },
        { who: cfg.f1, text: "오 개꿀 많이 먹어야지", time: "오전 11:51" }
      ];
    }
    if (kind === "group" && scene === 3) {
      return [
        { date: "12월 8일 월요일" },
        { who: "하은", text: "오늘 체육 피구래", time: "오전 8:35" },
        { who: "지호", text: "ㅇㅋ", time: "오전 8:36" },
        { who: cfg.f1, text: "아 졸려 ㅠㅠ 1교시 뭐였지", time: "오전 8:41" }
      ];
    }
    return groupBase();
  }

  function renderRooms() {
    var cur = SCENES[scene].room;
    var list = [
      { id: "group", name: "2학년 3반 우리끼리", last: scene === 0 ? "하은: 나 아까 냄 ㅎㅎ" : scene === 3 ? cfg.f1 + ": 아 졸려 ㅠㅠ 1교시 뭐였지" : cfg.f1 + ": 오 개꿀 많이 먹어야지",
        time: scene === 3 ? "오전 8:41" : scene === 4 ? "오전 11:51" : "오후 3:16", av: "3반", c: "#4a5d73" },
      { id: "dm", name: cfg.f1, last: "야 PC방 ㄱ?", time: "오후 3:10", av: cfg.f1[0], c: colorOf(cfg.f1) },
      { id: "f2", name: cfg.f2, last: "ㅇㅋ 내일 봐", time: "어제", av: cfg.f2[0], c: colorOf(cfg.f2) },
      { id: "j", name: "지호", last: "사진", time: "어제", av: "지", c: colorOf("지호") }
    ];
    $("room-list").innerHTML = list.map(function (r) {
      var on = (cur === "dm" && r.id === "dm") || (cur !== "dm" && r.id === "group");
      return '<div class="room' + (on ? " on" : "") + '"><div class="av" style="background:' + r.c + '">' + esc(r.av) + '</div><div><b>' + esc(r.name) + '</b><span>' + esc(r.last) + '</span></div><time>' + r.time + "</time></div>";
    }).join("");
  }

  function renderMsgs(animateLast) {
    var html = "", prevWho = null;
    msgs.forEach(function (m, i) {
      var isLast = animateLast && i === msgs.length - 1;
      if (m.date) { html += '<div class="date">' + esc(m.date) + "</div>"; prevWho = null; return; }
      if (m.typing) {
        html += '<div class="m typing new"><div class="av sm" style="background:' + colorOf(m.who) + '">' + esc(m.who[0]) + '</div><div><div class="who">' + esc(m.who) + '</div><div class="bub"><i></i><i></i><i></i></div></div></div>';
        prevWho = null;
        return;
      }
      var body = m.img ? '<div class="photo">' + (photo || fileSelfie ? '<img src="' + (photo || fileSelfie) + '" alt="셀카 사진">' : SELFIE) + "</div>" : '<div class="bub">' + esc(m.text) + "</div>";
      var meta = '<div class="meta">' + (m.unread ? '<span class="unread">' + m.unread + "</span>" : "") + "<span>" + esc(m.time || "") + "</span></div>";
      if (m.me) {
        html += '<div class="m me' + (isLast ? " new" : "") + '"><div><div class="row">' + body + meta + "</div></div></div>";
        prevWho = "me";
      } else {
        var first = prevWho !== m.who;
        html += '<div class="m' + (isLast ? " new" : "") + '">' + (first ? '<div class="av sm" style="background:' + colorOf(m.who) + '">' + esc(m.who[0]) + "</div>" : '<div style="width:38px;flex:none"></div>') +
          "<div>" + (first ? '<div class="who">' + esc(m.who) + "</div>" : "") + '<div class="row">' + body + meta + "</div></div></div>";
        prevWho = m.who;
      }
    });
    $("msgs").innerHTML = html;
    $("msgs").scrollTop = $("msgs").scrollHeight;
  }
  function push(m) { msgs.push(m); renderMsgs(true); }
  function nowTime() { return scene === 3 ? "오전 8:42" : scene === 4 ? "오전 11:52" : "오후 3:17"; }

  // ---------------- 입력·감지 ----------------
  var input = $("input"), back = $("back"), ov = $("ov");
  var result = null, overlayShownFor = null, keepOnce = false, pauseT = null;

  function norm(s) { return String(s).replace(/\s+/g, ""); }
  function appOn() { return !!SCENES[scene].app; }

  /** 대본에 있는 문장이면 대본대로, 아니면 진짜 감지 엔진으로 */
  function analyze(text) {
    if (!appOn() || !text.trim()) return null;
    var scripts = [
      { flag: cfg.s4flag, sugs: lines(cfg.s4sugs) },
      { flag: cfg.s5flag, sugs: lines(cfg.s5sugs) }
    ];
    for (var i = 0; i < scripts.length; i++) {
      var f = scripts[i].flag;
      if (f && norm(text).indexOf(norm(f)) >= 0) {
        var at = text.indexOf(f);
        return { title: cfg.warn, word: f, ranges: at >= 0 ? [[at, at + f.length]] : rangesFromEngine(text), sugs: scripts[i].sugs.slice(0, 3) };
      }
    }
    if (!engine) return null;
    var r = engine.analyzeDetailed(text);
    if (!r.is_harmful || r.matches.every(function (m) { return m.risk_level === "LOW"; })) return null;
    var appearance = /외모/.test(r.category || "");
    return {
      title: appearance ? cfg.warn : "상대가 상처받을 수 있는 말이에요",
      word: r.pc_ui_action.highlight_target, ranges: r.matches.map(function (m) { return [m.start, m.end]; }), sugs: r.suggestions
    };
  }
  function rangesFromEngine(text) {
    if (!engine) return [];
    return engine.analyzeDetailed(text).matches.map(function (m) { return [m.start, m.end]; });
  }

  function paintBack() {
    var t = input.value, o = "", i = 0;
    var ranges = result ? result.ranges.slice().sort(function (a, b) { return a[0] - b[0]; }) : [];
    ranges.forEach(function (r) {
      if (r[0] < i) return;
      o += esc(t.slice(i, r[0])) + "<mark>" + esc(t.slice(r[0], r[1])) + "</mark>";
      i = r[1];
    });
    back.innerHTML = o + esc(t.slice(i)) + (t.endsWith("\n") ? " " : "");
  }
  function paintToolbar() {
    var tb = $("toolbar"), strip = $("kbd-strip"), html;
    if (!appOn()) { tb.classList.remove("on"); strip.innerHTML = ""; return; }
    tb.classList.add("on");
    if (result) html = '<span class="pill bad">⚠️ ' + esc(cfg.app) + " · 상처 줄 수 있는 표현이 있어요</span>";
    else if (input.value.trim()) html = '<span class="pill ok">✓ ' + esc(cfg.app) + " · 좋아요, 다듬을 표현이 없어요</span>";
    else html = '<span class="pill ok">' + esc(cfg.app) + " · 보내기 전에 한 번 더 살펴볼게요</span>";
    tb.innerHTML = html;
    strip.innerHTML = html;
  }

  // ---------------- 휴대폰 화면 키보드 (실제 키보드를 누르면 같은 자리 키가 눌린다) ----------------
  var KROWS = [
    { cls: "", keys: [["ㅂ", "KeyQ"], ["ㅈ", "KeyW"], ["ㄷ", "KeyE"], ["ㄱ", "KeyR"], ["ㅅ", "KeyT"], ["ㅛ", "KeyY"], ["ㅕ", "KeyU"], ["ㅑ", "KeyI"], ["ㅐ", "KeyO"], ["ㅔ", "KeyP"]] },
    { cls: "r2", keys: [["ㅁ", "KeyA"], ["ㄴ", "KeyS"], ["ㅇ", "KeyD"], ["ㄹ", "KeyF"], ["ㅎ", "KeyG"], ["ㅗ", "KeyH"], ["ㅓ", "KeyJ"], ["ㅏ", "KeyK"], ["ㅣ", "KeyL"]] },
    { cls: "", keys: [["⇧", "ShiftLeft", "sp mid"], ["ㅋ", "KeyZ"], ["ㅌ", "KeyX"], ["ㅊ", "KeyC"], ["ㅍ", "KeyV"], ["ㅠ", "KeyB"], ["ㅜ", "KeyN"], ["ㅡ", "KeyM"], ["⌫", "Backspace", "sp mid"]] },
    { cls: "", keys: [["123", "Digit1", "sp mid"], ["🙂", "Quote", "sp"], ["", "Space", "wide"], [".", "Period", "sp"], ["↵", "Enter", "sp mid"]] }
  ];
  var JAMO_CODE = {}, SHIFTED = { "ㅃ": "KeyQ", "ㅉ": "KeyW", "ㄸ": "KeyE", "ㄲ": "KeyR", "ㅆ": "KeyT", "ㅒ": "KeyO", "ㅖ": "KeyP" };
  function buildKeyboard() {
    $("kbd-keys").innerHTML = KROWS.map(function (r) {
      return '<div class="krow ' + r.cls + '">' + r.keys.map(function (k) {
        JAMO_CODE[k[0]] = k[1];
        return '<span data-code="' + k[1] + '" class="' + (k[2] || "") + '">' + (k[1] === "Space" ? "스페이스" : k[0]) + "</span>";
      }).join("") + "</div>";
    }).join("");
  }
  function flashCode(code) {
    var el = document.querySelector('#kbd-keys [data-code="' + code + '"]');
    if (!el) return;
    el.classList.add("press");
    setTimeout(function () { el.classList.remove("press"); }, 110);
  }
  function flashChar(ch) {
    if (ch === " ") return flashCode("Space");
    if (SHIFTED[ch]) { flashCode("ShiftLeft"); return flashCode(SHIFTED[ch]); }
    if (JAMO_CODE[ch]) return flashCode(JAMO_CODE[ch]);
    if (ch === "." || ch === "," || ch === "?" || ch === "!") return flashCode("Period");
  }
  input.addEventListener("keydown", function (e) { if (cfg.mode === "phone") flashCode(e.code); });

  function applyMode() {
    document.body.classList.toggle("phone", cfg.mode === "phone");
    $("ov-where").textContent = cfg.mode === "phone" ? "이 휴대폰 안에서만 분석해요" : "이 컴퓨터 안에서만 분석해요";
    $("mode-phone").classList.toggle("main", cfg.mode === "phone");
    $("mode-pc").classList.toggle("main", cfg.mode !== "phone");
    fit();
  }
  function fit() {
    var w = $("win");
    if (cfg.mode !== "phone") { w.style.transform = ""; return; }
    var k = Math.min((window.innerHeight - 24) / 866, (window.innerWidth - 24) / 412);
    w.style.transform = "scale(" + Math.max(0.3, k) + ")";
  }
  window.addEventListener("resize", fit);
  function update() {
    result = analyze(input.value);
    paintBack();
    paintToolbar();
    $("send").classList.toggle("ready", !!input.value.trim());
    if (!result) hideOverlay();
  }
  function schedulePause() {
    clearTimeout(pauseT);
    pauseT = setTimeout(function () {
      if (result && overlayShownFor !== input.value && !keepOnce) showOverlay();
    }, 800);
  }
  input.addEventListener("input", function () { keepOnce = false; update(); schedulePause(); });
  input.addEventListener("scroll", function () { back.scrollTop = input.scrollTop; });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); autoType(); return; }
    if (e.key === "Enter" && !e.shiftKey) {
      // 한글을 조합하는 중에 Enter를 누르면 글자만 확정되고 끝나서, 조합이 끝난 뒤 이어서 보낸다
      if (e.isComposing || e.keyCode === 229) { sendAfterCompose = true; return; }
      e.preventDefault();
      trySend();
    }
    if (e.key === "Escape") hideOverlay();
  });
  var sendAfterCompose = false;
  input.addEventListener("compositionend", function () {
    if (!sendAfterCompose) return;
    sendAfterCompose = false;
    setTimeout(function () { input.value = input.value.replace(/\n$/, ""); trySend(); }, 0);
  });
  $("send").addEventListener("click", trySend);

  function showOverlay() {
    if (!result) return;
    overlayShownFor = input.value;
    $("ov-title").textContent = result.title;
    $("ov-sub").innerHTML = "<mark>‘" + esc(result.word) + "’</mark> 대신 이렇게 말해 보면 어때요?";
    $("ov-app").textContent = cfg.app;
    $("chips").innerHTML = result.sugs.map(function (s, i) { return '<button class="chip" data-i="' + i + '">' + esc(s) + "<span>이걸로 보내기</span></button>"; }).join("");
    ov.classList.add("on");
    ov.parentElement.classList.add("warn");
    $("msgs").scrollTop = $("msgs").scrollHeight;
  }
  function hideOverlay() { ov.classList.remove("on"); ov.parentElement.classList.remove("warn"); }

  $("chips").addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (!b || !result) return;
    var s = result.sugs[+b.dataset.i];
    b.classList.add("hot");
    later(function () {
      hideOverlay();
      input.value = s;
      update();
      later(function () { send(s, false); }, 650);
    }, 180);
  });
  $("ov-edit").addEventListener("click", function () { hideOverlay(); input.focus(); });
  $("ov-x").addEventListener("click", function () { hideOverlay(); input.focus(); });
  $("ov-keep").addEventListener("click", function () { hideOverlay(); keepOnce = true; send(input.value.trim(), true); });

  function trySend() {
    var t = input.value.trim();
    if (!t) return;
    update();
    if (result && !keepOnce) { showOverlay(); return; }
    send(t, !!result);
  }

  function send(text, harmful) {
    if (!text) return;
    var m = { me: 1, text: text, time: nowTime(), unread: members - 1 };
    push(m);
    input.value = "";
    keepOnce = false;
    overlayShownFor = null;
    update();
    input.focus();
    // 읽음 숫자가 하나씩 줄어든다
    var left = members - 1;
    (function tick(delay) {
      later(function () {
        left -= 1;
        m.unread = left > 0 ? left : 0;
        renderMsgs(false);
        if (left > 0) tick(500 + Math.random() * 500);
        else afterRead(text, harmful);
      }, delay);
    })(700);
  }

  function afterRead(text, harmful) {
    if (scene !== 3) return; // 답장은 #6 경고 장면에서만 (#2는 읽고 답장 안 함)
    var sugs = lines(cfg.s4sugs);
    var replyText = harmful ? "…" : (sugs.indexOf(text) >= 0 || text === sugs[0] ? cfg.reply : null);
    if (!replyText) return;
    later(function () {
      msgs.push({ typing: 1, who: cfg.f1 });
      renderMsgs(true);
      later(function () {
        msgs = msgs.filter(function (x) { return !x.typing; });
        push({ who: cfg.f1, text: replyText, time: nowTime() });
      }, 1600);
    }, 400);
  }

  // ---------------- 자동 입력 (한글 조합 그대로) ----------------
  var CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ", JONG = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
  var VP = { "ㅗㅏ": "ㅘ", "ㅗㅐ": "ㅙ", "ㅗㅣ": "ㅚ", "ㅜㅓ": "ㅝ", "ㅜㅔ": "ㅞ", "ㅜㅣ": "ㅟ", "ㅡㅣ": "ㅢ" };
  var FP = { "ㄱㅅ": "ㄳ", "ㄴㅈ": "ㄵ", "ㄴㅎ": "ㄶ", "ㄹㄱ": "ㄺ", "ㄹㅁ": "ㄻ", "ㄹㅂ": "ㄼ", "ㄹㅅ": "ㄽ", "ㄹㅌ": "ㄾ", "ㄹㅍ": "ㄿ", "ㄹㅎ": "ㅀ", "ㅂㅅ": "ㅄ" };
  function rev(o) { var r = {}; Object.keys(o).forEach(function (k) { r[o[k]] = [k[0], k[1]]; }); return r; }
  var VPR = rev(VP), FPR = rev(FP);
  function isSyl(c) { var x = c.charCodeAt(0); return x >= 0xac00 && x <= 0xd7a3; }
  function isJamo(c) { return CHO.indexOf(c) >= 0 || JUNG.indexOf(c) >= 0; }
  function syl(b) {
    if (b.cho && b.jung) return String.fromCharCode(0xac00 + (CHO.indexOf(b.cho) * 21 + JUNG.indexOf(b.jung)) * 28 + (b.jong ? JONG.indexOf(b.jong) : 0));
    return (b.cho || "") + (b.jung || "");
  }
  function compose(js) {
    var out = "", b = {};
    js.forEach(function (j) {
      var cons = CHO.indexOf(j) >= 0;
      if (cons) {
        if (!b.cho && !b.jung) b.cho = j;
        else if (!b.jung) { out += syl(b); b = { cho: j }; }
        else if (!b.jong) { if (b.cho && JONG.indexOf(j) > 0) b.jong = j; else { out += syl(b); b = { cho: j }; } }
        else if (FP[b.jong + j]) b.jong = FP[b.jong + j];
        else { out += syl(b); b = { cho: j }; }
      } else {
        if (!b.cho && !b.jung) b.jung = j;
        else if (!b.jung) b.jung = j;
        else if (!b.jong) { if (VP[b.jung + j]) b.jung = VP[b.jung + j]; else { out += syl(b); b = { jung: j }; } }
        else {
          var moved;
          if (FPR[b.jong]) { moved = FPR[b.jong][1]; b.jong = FPR[b.jong][0]; } else { moved = b.jong; b.jong = null; }
          out += syl(b); b = { cho: moved, jung: j };
        }
      }
    });
    return out + syl(b);
  }
  function keysOf(ch) {
    var c = ch.charCodeAt(0) - 0xac00, cho = CHO[Math.floor(c / 588)], jung = JUNG[Math.floor((c % 588) / 28)], jong = JONG[c % 28];
    var k = [cho].concat(VPR[jung] || [jung]);
    if (jong !== " ") k = k.concat(FPR[jong] || [jong]);
    return k;
  }
  function steps(target) {
    var out = [], pre = "", buf = [];
    Array.from(target).forEach(function (ch) {
      if (isSyl(ch)) keysOf(ch).forEach(function (k) { buf.push(k); out.push({ t: pre + compose(buf), d: 95, k: k }); });
      else if (isJamo(ch)) { pre += compose(buf); buf = [ch]; out.push({ t: pre + ch, d: 110, k: ch }); }
      else { pre += compose(buf) + ch; buf = []; out.push({ t: pre, d: ch === " " ? 170 : 130, k: ch }); }
    });
    if (!out.length || out[out.length - 1].t !== target) {
      out = []; var acc = "";
      Array.from(target).forEach(function (ch) { acc += ch; out.push({ t: acc, d: 120, k: ch }); });
    }
    return out;
  }
  var autoT = null;
  function stopAuto() { clearTimeout(autoT); autoT = null; }
  function autoType() {
    var sc = SCENES[scene];
    if (sc.view === "web") { typeQuery(); return; }
    var line = sc.line && sc.line();
    if (!line) return;
    stopAuto();
    hideOverlay();
    input.value = "";
    input.focus();
    var st = steps(line), i = 0;
    (function next() {
      if (i >= st.length) { update(); schedulePause(); return; }
      input.value = st[i].t;
      if (st[i].k) flashChar(st[i].k);
      update();
      autoT = setTimeout(next, st[i].d + Math.random() * 40);
      i++;
    })();
  }

  // ---------------- 다운로드 페이지 ----------------
  var qTyped = false;
  function resetWeb() {
    $("web-q").textContent = "";
    $("web-q-top").textContent = "";
    $("result").classList.remove("on");
    $("res-name").textContent = cfg.app;
    var b = $("dl-btn");
    b.textContent = "무료 다운로드"; b.classList.remove("done"); b.disabled = false;
    $("dl-bar").classList.remove("on"); $("dl-fill").style.width = "0"; $("dl-txt").textContent = "";
    qTyped = false;
  }
  function typeQuery() {
    if (qTyped) return;
    qTyped = true;
    var st = steps(cfg.app), i = 0;
    (function next() {
      if (i >= st.length) { later(showResult, 450); return; }
      $("web-q").textContent = st[i].t;
      i++;
      later(next, 140);
    })();
  }
  function showResult() {
    $("web-q-top").textContent = cfg.app + " 다운로드";
    $("result").classList.add("on");
  }
  $("web-go").addEventListener("click", function () { if (!qTyped) { $("web-q").textContent = cfg.app; qTyped = true; } showResult(); });
  $("web-q").parentElement.addEventListener("click", typeQuery);
  $("dl-btn").addEventListener("click", function () {
    var b = $("dl-btn");
    if (b.disabled) return;
    b.disabled = true;
    b.textContent = "다운로드 중…";
    $("dl-bar").classList.add("on");
    var p = 0;
    (function step() {
      p = Math.min(100, p + 3 + Math.random() * 6);
      $("dl-fill").style.width = p + "%";
      $("dl-txt").textContent = p < 100 ? Math.floor(p) + "%" : "";
      if (p < 100) { later(step, 90); return; }
      b.textContent = "설치 중…";
      later(function () {
        b.textContent = "설치 완료 ✓";
        b.classList.add("done");
        $("dl-bar").classList.remove("on");
        $("dl-txt").textContent = "이제 메신저에서 " + cfg.app + "가 함께해요";
        $("tray-badge").classList.add("on");
        $("sb-app").classList.add("on");
      }, 1100);
    })();
  });

  // ---------------- 리포트 ----------------
  function spread(total, weights) {
    var sum = weights.reduce(function (a, b) { return a + b; }, 0), out = weights.map(function (w) { return Math.floor(total * w / sum); });
    var left = total - out.reduce(function (a, b) { return a + b; }, 0);
    for (var i = 0; left > 0; i = (i + 1) % out.length, left--) out[i]++;
    return out;
  }
  function renderReport() {
    var changed = Math.max(1, parseInt(cfg.changed, 10) || 12), pct = Math.min(95, Math.max(1, parseInt(cfg.pct, 10) || 40));
    var thisDet = changed + Math.max(1, Math.round(changed / 4));
    var lastDet = Math.round(thisDet / (1 - pct / 100));
    $("rep-app").textContent = cfg.app;
    $("rep-range").textContent = "12월 2일(화) ~ 12월 8일(월) · 대화 내용은 저장하지 않고 횟수만 기록해요";
    $("rep-changed").textContent = changed;
    $("rep-msg").innerHTML = "지난주보다 상처 주는 표현이<br><em>" + pct + "% 줄었어요</em> 👏<div style=\"font-size:15px;font-weight:600;opacity:.85;margin-top:8px\">지난주 " + lastDet + "회 → 이번 주 " + thisDet + "회</div>";
    var det = spread(thisDet, [4, 3, 3, 2, 2, 1, 1]), chg = det.map(function () { return 0; });
    var c = changed;
    for (var round = 0; c > 0 && round < 20; round++) for (var d = 0; d < 7 && c > 0; d++) if (chg[d] < det[d]) { chg[d]++; c--; }
    var labels = ["화", "수", "목", "금", "토", "일", "오늘"];
    var small = cfg.mode === "phone";
    var W = small ? 320 : 560, H = small ? 190 : 230, L = small ? 22 : 28, B = 26, T = 10, max = Math.max.apply(null, det.concat([2]));
    if (max % 2) max++;
    var iw = W - L, ih = H - B - T, gw = iw / 7, bw = small ? 12 : 18;
    var y = function (v) { return T + ih - v / max * ih; };
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="요일별 감지된 표현과 바꿔서 보낸 횟수">';
    [0, max / 2, max].forEach(function (v) { s += '<line x1="' + L + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#e5ebe9"/><text x="' + (L - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + "</text>"; });
    det.forEach(function (v, i) {
      var cx = L + gw * i + gw / 2;
      [[v, "var(--s2)", cx - bw - 1], [chg[i], "var(--s1)", cx + 1]].forEach(function (b) {
        if (!b[0]) return;
        var top = y(b[0]), h = T + ih - top, r = Math.min(4, h);
        s += '<path d="M' + b[2] + " " + (T + ih) + "V" + (top + r) + "q0 -" + r + " " + r + " -" + r + "h" + (bw - 2 * r) + "q" + r + " 0 " + r + " " + r + "V" + (T + ih) + 'z" fill="' + b[1] + '"/>';
      });
      s += '<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle"' + (i === 6 ? ' style="fill:var(--ink);font-weight:700"' : "") + ">" + labels[i] + "</text>";
    });
    $("chart").innerHTML = s + "</svg>";
    var names = ["턱 무슨 일", "밤톨이", cfg.s5flag || "돼지냐", "얼굴 왜"];
    var wd = spread(thisDet, [5, 4, 3, 3]), wc = spread(changed, [4, 3, 3, 2]);
    for (var k = 0; k < 4; k++) if (wc[k] > wd[k]) { wc[k + 1 < 4 ? k + 1 : 0] += wc[k] - wd[k]; wc[k] = wd[k]; }
    var mx = Math.max.apply(null, wd);
    $("words").innerHTML = names.map(function (n, i) {
      return '<div class="w"><span>' + esc(n) + '</span><div class="bar2"><span style="width:' + (wd[i] / mx * 100) + '%"></span></div><span class="c">' + wd[i] + "회 · <b>" + wc[i] + "</b></span></div>";
    }).join("");
  }

  // ---------------- 장면 전환 ----------------
  function setView(v) {
    ["chat", "web", "report"].forEach(function (x) { $("v-" + x).classList.toggle("on", x === v); });
    $("win-title").textContent = v === "web" ? "웹 브라우저" : v === "report" ? cfg.app + " 리포트" : "메신저";
  }
  function startScene(n) {
    clearTimers();
    scene = n;
    try { localStorage.setItem(KEY + "-scene", String(n)); } catch (e) {}
    var sc = SCENES[n];
    setView(sc.view);
    $("tray-badge").textContent = cfg.app + " 켜짐";
    $("tray-badge").classList.toggle("on", n >= 3 || (n === 2 && false));
    $("clock").textContent = n === 3 ? "오전 8:42" : n === 4 ? "오전 11:52" : "오후 3:16";
    $("sb-time").textContent = $("clock").textContent.replace(/^오[전후] /, "");
    $("sb-app").textContent = cfg.app;
    $("sb-app").classList.toggle("on", n >= 3);
    $("kbd").classList.toggle("hide", sc.view !== "chat" || sc.room === "dm");
    hideOverlay();
    input.value = "";
    keepOnce = false;
    overlayShownFor = null;
    if (sc.view === "chat") {
      msgs = buildRoom(sc.room);
      $("top-name").textContent = roomName;
      $("top-cnt").textContent = roomCnt;
      var av = $("top-av");
      av.textContent = sc.room === "dm" ? cfg.f1[0] : "3반";
      av.style.background = sc.room === "dm" ? colorOf(cfg.f1) : "#4a5d73";
      renderRooms();
      renderMsgs(false);
      input.disabled = sc.room === "dm";
      input.placeholder = sc.room === "dm" ? "" : "메시지를 입력하세요";
      if (sc.room === "dm") $("msgs").scrollTop = $("msgs").scrollHeight;
      update();
      if (n === 0) {
        later(function () {
          push({ who: cfg.f1, img: 1, time: "오후 3:16" });
          later(function () { push({ who: cfg.f1, text: "머리 잘랐다 ㅎㅎ", time: "오후 3:16" }); }, 900);
        }, 1200);
      }
      if (!input.disabled) setTimeout(function () { input.focus(); }, 50);
    } else if (sc.view === "web") {
      resetWeb();
    } else {
      renderReport();
    }
    renderDirector();
  }

  // ---------------- 연출 패널 ----------------
  var dir = $("director");
  function renderDirector() {
    $("scenes").innerHTML = SCENES.map(function (s, i) {
      return '<button data-i="' + i + '" class="' + (i === scene ? "on" : "") + '"><kbd>' + (i + 1) + "</kbd><span>" + esc(s.title) + "<small>" + esc(s.sub.replace("한번더!", cfg.app)) + "</small></span></button>";
    }).join("");
    $("scene-tip").textContent = SCENES[scene].tip;
    $("auto").style.display = SCENES[scene].line || SCENES[scene].view === "web" ? "" : "none";
  }
  $("scenes").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) startScene(+b.dataset.i); });
  $("auto").addEventListener("click", function () { toggleDir(); autoType(); });
  $("restart").addEventListener("click", function () { startScene(scene); });
  $("fs").addEventListener("click", function () {
    var el = document.documentElement;
    try { (el.requestFullscreen || el.webkitRequestFullscreen).call(el); } catch (e) { hint("브라우저에서 F11을 눌러 전체 화면으로 바꿔 주세요"); }
  });
  function toggleDir() {
    dir.classList.toggle("on");
    if (!dir.classList.contains("on")) {
      // 패널을 닫으면 바로 숫자 키·자동 입력이 먹도록 포커스를 화면으로 돌린다
      if (document.activeElement) document.activeElement.blur();
      if (SCENES[scene].view === "chat" && !input.disabled) input.focus();
    }
  }
  $("dot").addEventListener("click", toggleDir);
  $("dir-x").addEventListener("click", toggleDir);
  var hintT;
  function hint(t) { var h = $("hint"); h.textContent = t; h.classList.add("on"); clearTimeout(hintT); hintT = setTimeout(function () { h.classList.remove("on"); }, 2500); }

  var FIELDS = { "c-app": "app", "c-me": "me", "c-f1": "f1", "c-f2": "f2", "c-s1": "s1", "c-s4": "s4", "c-s4flag": "s4flag", "c-warn": "warn",
    "c-s4sugs": "s4sugs", "c-reply": "reply", "c-s5": "s5", "c-s5flag": "s5flag", "c-changed": "changed", "c-pct": "pct" };
  function fillForm() { Object.keys(FIELDS).forEach(function (id) { $(id).value = cfg[FIELDS[id]]; }); }
  Object.keys(FIELDS).forEach(function (id) {
    $(id).addEventListener("change", function () {
      cfg[FIELDS[id]] = $(id).value;
      saveCfg();
      startScene(scene);
    });
  });
  // 민준 셀카: 고른 사진을 작게 줄여서 이 브라우저에 저장
  $("c-photo").addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var img = new Image();
    img.onload = function () {
      var w = 440, h = 520, c = document.createElement("canvas");
      c.width = w; c.height = h;
      var s = Math.max(w / img.width, h / img.height), dw = img.width * s, dh = img.height * s;
      c.getContext("2d").drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      photo = c.toDataURL("image/jpeg", 0.85);
      try { localStorage.setItem(PHOTO_KEY, photo); } catch (er) {}
      URL.revokeObjectURL(img.src);
      startScene(0);
    };
    img.src = URL.createObjectURL(f);
  });
  $("c-photo-x").addEventListener("click", function () {
    photo = null;
    try { localStorage.removeItem(PHOTO_KEY); } catch (e) {}
    $("c-photo").value = "";
    startScene(0);
  });
  $("c-reset").addEventListener("click", function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    loadCfg(); fillForm(); startScene(scene);
  });

  document.addEventListener("keydown", function (e) {
    var inForm = dir.classList.contains("on") && e.target.closest && e.target.closest(".director");
    if (e.key === "`" && !inForm) { e.preventDefault(); toggleDir(); return; }
    if (inForm) return;
    var typing = e.target === input;
    if (/^[1-6]$/.test(e.key) && (e.altKey || !typing)) { e.preventDefault(); startScene(+e.key - 1); return; }
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !typing) { e.preventDefault(); autoType(); }
  });

  $("mode-phone").addEventListener("click", function () { cfg.mode = "phone"; saveCfg(); applyMode(); startScene(scene); });
  $("mode-pc").addEventListener("click", function () { cfg.mode = "pc"; saveCfg(); applyMode(); startScene(scene); });

  buildKeyboard();
  applyMode();
  fillForm();
  // 처음 열면 #6 경고 장면부터 (마지막에 고른 장면을 기억)
  var startAt = 3;
  try { var sv = parseInt(localStorage.getItem(KEY + "-scene"), 10); if (sv >= 0 && sv < SCENES.length) startAt = sv; } catch (e) {}
  startScene(startAt);
  dir.classList.add("on");
})();
