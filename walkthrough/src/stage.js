// HAIT walk-through — the live demo scene.
// Four windows on one stage: the researcher dashboard, one browser per participant,
// and the Railway server log. A layout puts one or two windows in the middle and
// parks the others in a strip on the left. "Beats" are the steps of the demo.
(() => {
  const H = window.HAIT;
  const { S, CLIENTS: CL, PLAYS, ic } = H;
  const UI = window.UI;
  const A = window.__A;
  const $ = (s, r = document) => r.querySelector(s);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  let root = null;
  let token = 0; // changes when a new beat starts; running sequences then stop
  let cur = -1;
  let layout = "admin";
  let quiet = false; // true while the stage rebuilds a state without showing each step
  let active = false;

  // ---------- Windows ----------
  const WINS = {
    admin: { w: 1440, h: 900, label: "Researcher dashboard" },
    X: { w: 900, h: 920, label: "Participant X · own home" },
    Y: { w: 900, h: 920, label: "Participant Y · own home" },
    rail: { w: 900, h: 580, label: "Railway · server log" },
  };
  const TOP = 108;
  const BOT = 952;
  const fit = (id, x, y, w, h, z) => {
    const d = WINS[id];
    const s = Math.min(w / d.w, h / d.h);
    return { x: x + (w - d.w * s) / 2, y: y + (h - d.h * s) / 2, s, z };
  };
  const strip = (ids, width, x) => {
    const gap = 58;
    const sizes = ids.map((id) => ({ id, s: width / WINS[id].w, h: (WINS[id].h * width) / WINS[id].w }));
    let y = TOP + (BOT - TOP - sizes.reduce((a, b) => a + b.h, 0) - gap * (ids.length - 1)) / 2 - 10;
    const out = {};
    for (const z of sizes) {
      out[z.id] = { x, y, s: z.s };
      y += z.h + gap;
    }
    return out;
  };
  const LAYOUTS = {
    // The researcher in the middle, the participants waiting on the left.
    admin: () => ({ stage: { admin: fit("admin", 476, TOP, 1420, BOT - TOP) }, strip: strip(["X", "Y"], 356, 44) }),
    // Two homes side by side.
    duo: () => ({
      stage: { X: fit("X", 306, TOP, 785, BOT - TOP), Y: fit("Y", 1111, TOP, 785, BOT - TOP) },
      strip: strip(["admin"], 236, 32),
    }),
    // What the researcher watches: Chat Logs and, in front, the server log.
    watch: () => ({
      stage: { admin: { x: 773, y: TOP, s: 0.78, z: 4 }, rail: { x: 286, y: BOT - 522, s: 0.9, z: 6 } },
      strip: strip(["X", "Y"], 216, 32),
    }),
    // Everything at once.
    trio: () => ({
      stage: { admin: fit("admin", 24, TOP, 1443, BOT - TOP), X: { x: 1491, y: TOP, s: 0.45 }, Y: { x: 1491, y: TOP + 430, s: 0.45 } },
      strip: {},
    }),
  };
  const onStage = (id) => !!LAYOUTS[layout]().stage[id];

  function makeWin(id) {
    const d = WINS[id];
    const w = document.createElement("div");
    w.className = "win off";
    w.dataset.win = id;
    w.style.width = d.w + "px";
    w.style.height = d.h + "px";
    w.innerHTML = `<div class="win-in"><div class="host" style="width:100%;height:100%"></div><div class="win-cover" title="Bring to the middle"></div></div><div class="win-label"><i></i>${d.label}</div>`;
    root.appendChild(w);
    d.el = w;
    d.host = w.querySelector(".host");
    w.querySelector(".win-cover").addEventListener("click", () => setLayout(id === "admin" ? "admin" : id === "rail" ? "watch" : "duo"));
  }

  function setLayout(name) {
    layout = name;
    const L = LAYOUTS[name]();
    for (const id in WINS) {
      const d = WINS[id];
      let p = L.stage[id];
      const parked = !p && !!L.strip[id];
      if (parked) p = L.strip[id];
      d.el.classList.toggle("strip", parked);
      d.el.classList.toggle("off", !p);
      if (!p) p = { x: 1180, y: 300, s: 0.7 };
      d.el.style.transform = `translate(${p.x}px, ${p.y}px) scale(${p.s})`;
      d.el.style.setProperty("--inv", 1 / p.s);
      d.el.style.zIndex = parked ? 2 : p.z || 4;
    }
    root.querySelectorAll(".ctl [data-lay]").forEach((b) => b.classList.toggle("on", b.dataset.lay === name));
    updateDock();
  }
  const rectOf = (el) => {
    const k = UI.k();
    const f = $("#fit").getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: (r.left - f.left) / k, y: (r.top - f.top) / k, w: r.width / k, h: r.height / k };
  };
  const pulse = (id) => {
    const el = WINS[id].el;
    el.classList.remove("pulse");
    void el.offsetWidth;
    el.classList.add("pulse");
  };

  // ---------- Railway log window ----------
  let logEl = null;
  function mountRail(host) {
    host.innerHTML = `<div class="rail">
      <div class="rail-top"><span class="dots"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></span>
        <span>Railway</span><span>/</span><b>hait-turn-taking</b><span class="env">production</span></div>
      <div class="rail-tabs"><span>Deployments</span><span class="on">Deploy Logs</span><span>HTTP Logs</span><span>Metrics</span><span class="live"><i></i>Live</span></div>
      <div class="rail-log" id="rail-log"></div></div>`;
    logEl = $("#rail-log", host);
    bootLines();
  }
  const clock = () => new Date().toLocaleTimeString([], { hour12: false });
  const klass = (t) =>
    /^\[turn\]/.test(t) ? "k-turn" : /^\[socket\]|^\[session\]/.test(t) ? "k-socket" : /^\[approve-gate\]|^\[stop-ai\]/.test(t) ? "k-gate"
    : /^\[sessions\]|^\[pooling\]/.test(t) ? "k-ok" : /^(POST|GET) /.test(t) ? "k-http" : /^\s/.test(t) ? "k-dim" : "";
  function log(text, fresh = true) {
    if (!logEl) return;
    const ln = document.createElement("div");
    ln.className = "ln" + (fresh && !quiet ? " new" : "");
    ln.innerHTML = `<span class="ts">${clock()}</span><span class="tx ${klass(text)}">${H.esc(text)}</span>`;
    logEl.appendChild(ln);
    while (logEl.children.length > 400) logEl.firstChild.remove();
    logEl.scrollTop = logEl.scrollHeight;
  }
  function bootLines() {
    logEl.innerHTML = "";
    ["Starting Container", "> hait-server@1.0.0 start", "> node dist/index.js", "[db] connected to MongoDB Atlas", "[server] listening on :8080 (HTTP API + Socket.IO)"].forEach((t) => log(t, false));
  }
  const short = (t) => (t.length > 64 ? t.slice(0, 62) + "…" : t);
  // One block per human message, in the format of the server's turn trace.
  function logTurn({ s, m, play, nextIsAI }) {
    const code = s.sessionCode;
    if (m.senderRole === "ai") {
      if (m.seq === 1) {
        log(`[turn] ${code} opening — Alex broadcast #1`);
        return;
      }
      log(`  outcome: Alex broadcast #${m.seq} via build_on`);
      log(`  elapsed: ${(2.1 + (m.seq % 5) * 0.3).toFixed(1)}s`);
      return;
    }
    const n = play.humansSinceAI; // counted after this message
    const outcome = nextIsAI ? "spoken — build_on" : n < 2 ? "silent — cooldown" : "silent — no need to speak";
    log(`[pooling] coverage: surfaced ${m.seq % 3 === 0 ? 1 : 2}, newly recorded ${m.seq % 3 === 0 ? 1 : 2}, verification=verified role=${m.senderRole} seq=${m.seq} session=${code}`);
    log(`[turn] ${code} #${m.seq} ${m.senderRole} — ${outcome}`);
    log(`  message: “${short(m.content)}”`);
    if (nextIsAI) log(`  plan: build_on (adds to what was just shared) after 3000ms`);
    else {
      log(`  decision: silent (${n < 2 ? `cooldown ${n}/2 human messages` : "humans are exchanging facts; judge: wait"})`);
      log(`  elapsed: 0.${3 + (m.seq % 6)}s`);
    }
  }

  // ---------- Avatars ----------
  const SCREEN_NAME = {
    blank: "Has not joined yet", code: "Opened the link", hold: "Waits for the researcher", consent: "Consent form", demographics: "Pre-survey",
    infoCards: "Reads the info cards", pre: "First choice", waiting: "Waiting room", room: "In the discussion", team: "Team decision",
    post: "Post-survey", debrief: "Debrief", complete: "Finished",
  };
  const DOCK = [
    { who: "R", name: "Researcher", cls: "sk", text: "SK", win: "admin" },
    { who: "X", name: "Participant X", img: "avX", win: "X" },
    { who: "Y", name: "Participant Y", img: "avY", win: "Y" },
    { who: "A", name: "Alex · AI", img: "avAlex" },
  ];
  function mountDock() {
    const d = document.createElement("div");
    d.id = "dock";
    d.innerHTML = DOCK.map(
      (a) => `<div class="dk" data-who="${a.who}"><div class="ph ${a.cls || ""}" ${a.img ? `style="background-image:url(${A[a.img]})"` : ""}>${a.text || ""}</div><div><b>${a.name}</b><small></small></div></div>`,
    ).join("");
    root.appendChild(d);
    d.addEventListener("click", (e) => {
      const who = e.target.closest(".dk")?.dataset.who;
      if (who === "R") setLayout(layout === "admin" ? "watch" : "admin");
      if (who === "X" || who === "Y") setLayout("duo");
    });
  }
  const stageSession = () => (S.stageCode ? H.findSession(S.stageCode) : null);
  const stagePlay = () => (S.stageCode ? PLAYS.get(S.stageCode) : null);
  function updateDock() {
    if (!root) return;
    const pl = stagePlay();
    const inRoom = ["X", "Y"].some((k) => CL[k]?.p.screen === "room");
    const set = (who, on, talk, sub) => {
      const el = $(`.dk[data-who="${who}"]`, root);
      el.classList.toggle("on", on);
      el.classList.toggle("talk", !!talk);
      const sm = el.querySelector("small");
      if (sm.textContent !== sub) sm.textContent = sub;
    };
    set("R", onStage("admin") || onStage("rail"), false, onStage("rail") ? "Chat Logs + server log" : S.admin.route === "chat-logs" ? "Chat Logs" : "Dashboard");
    for (const k of ["X", "Y"]) {
      const c = CL[k];
      const typing = pl && pl.typing.has(k) && c.p.screen === "room";
      set(k, onStage(k), typing, typing ? "Typing…" : c.tab === "ext" ? "Qualtrics survey" : SCREEN_NAME[c.p.screen]);
    }
    const live = !!pl && inRoom && !pl.done;
    set("A", live, live && pl.aiTyping, !pl ? "Joins in the discussion" : pl.aiTyping ? "Writing a reply…" : pl.done ? "Discussion finished" : inRoom ? "Listening" : "Joins in the discussion");
  }

  // ---------- Small effects ----------
  function toast(text, who = "R") {
    if (quiet || !active) return;
    const a = $(`.dk[data-who="${who}"]`, root);
    const r = rectOf(a);
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `${ic("lock-open")}${H.esc(text)}`;
    t.style.left = r.x + r.w / 2 + "px";
    t.style.top = r.y - 58 + "px";
    root.appendChild(t);
    setTimeout(() => t.remove(), 2700);
  }
  function ripple(el) {
    if (quiet || !active) return;
    const r = rectOf(el);
    if (r.w < 2) return;
    const d = document.createElement("div");
    d.className = "ripple";
    d.style.left = r.x + r.w / 2 + "px";
    d.style.top = r.y + r.h / 2 + "px";
    root.appendChild(d);
    setTimeout(() => d.remove(), 650);
  }
  // A click the walk-through makes on a real button of a window.
  function press(c, sel) {
    const b = (c ? c.view : $("#v-admin")).querySelector(sel);
    if (!b || b.disabled) return false;
    ripple(b);
    b.click();
    return true;
  }
  // The copied link travels from the dashboard to the participant's browser.
  function flyLink(fromEl, slot, code) {
    const c = CL[slot];
    const land = () => {
      H.deliver(c, code);
      pulse(slot);
      log(`GET /chat?code=${code} 200`);
    };
    if (quiet || !active || !fromEl || !fromEl.isConnected) return land();
    const a = rectOf(fromEl);
    const b = rectOf(WINS[slot].el);
    const chip = document.createElement("div");
    chip.className = "linkchip";
    chip.innerHTML = `${UI.icon("link")}…/chat?code=${code}`;
    root.appendChild(chip);
    const x0 = a.x + a.w / 2 - 120, y0 = a.y - 10;
    const x1 = b.x + b.w / 2 - 130, y1 = b.y + Math.min(b.h / 2, 120);
    chip
      .animate(
        [
          { transform: `translate(${x0}px, ${y0}px) scale(0.6)`, opacity: 0 },
          { transform: `translate(${x0}px, ${y0 - 26}px) scale(1)`, opacity: 1, offset: 0.18 },
          { transform: `translate(${x1}px, ${y1}px) scale(1)`, opacity: 1, offset: 0.85 },
          { transform: `translate(${x1}px, ${y1}px) scale(0.5)`, opacity: 0 },
        ],
        { duration: 1150, easing: "cubic-bezier(0.5, 0, 0.2, 1)" },
      )
      .finished.then(() => {
        chip.remove();
        land();
      });
  }

  // Chat Logs: keep the newest message in view while the session runs.
  function showLastLog() {
    const m = $("#admin-main");
    const last = m && m.querySelector(".divide-y > div:last-child");
    if (!last) return;
    const mr = m.getBoundingClientRect();
    const scale = mr.height / m.clientHeight || 1;
    const over = (last.getBoundingClientRect().bottom - mr.bottom) / scale;
    if (over > -24) m.scrollTop += over + 24;
  }

  // ---------- What the app tells the stage ----------
  let dockRaf = 0;
  window.HAIT_STAGE = {
    on(type, d) {
      if (type === "log") log(d.line);
      if (type === "message") {
        logTurn(d);
        if (S.admin.route === "chat-logs")
          requestAnimationFrame(() => requestAnimationFrame(showLastLog));
      }
      if (type === "gate") toast(`Researcher approved → ${H.gateById(d.gate).nextLabel}`);
      if (type === "screen") {
        if (d.prev === "code") log(`[session] human${d.client.slot} joined ${S.stageCode || ""}`);
        if (!onStage(d.client.slot) && !quiet) pulse(d.client.slot);
      }
      if (type === "copied" && active) {
        const s = stageSession();
        const btn = document.activeElement?.dataset?.act === "copy" ? document.activeElement : $(`#v-admin [data-key="${d.key}"]`);
        if (s && d.key === "msg") s.participants.forEach((p) => CL[p.assignedProfile] && CL[p.assignedProfile].p.screen === "blank" && flyLink(btn, p.assignedProfile, p.participantCode));
        const hit = s && s.participants.find((p) => p.participantCode === d.key);
        if (hit && CL[hit.assignedProfile]) flyLink(btn, hit.assignedProfile, hit.participantCode);
      }
      if (!dockRaf)
        dockRaf = requestAnimationFrame(() => {
          dockRaf = 0;
          updateDock();
        });
    },
  };

  // ---------- Driver: moves the participants along the study by pressing their buttons ----------
  const ORDER = ["blank", "code", "hold:consent", "consent", "hold:demographics", "demographics", "hold:infoCards", "infoCards", "pre",
    "hold:waiting", "waiting", "room", "hold:teamDecision", "team", "post", "hold:debrief", "debrief", "complete"];
  const AT = Object.fromEntries(ORDER.map((k, i) => [k, i]));
  const pos = (c) => AT[c.p.screen === "hold" ? "hold:" + c.p.gate : c.p.screen];
  const FIRST_CHOICE = { X: "D", Y: "B" };

  function stepClient(c) {
    const P = c.p;
    const s = stageSession();
    const me = s.participants.find((p) => p.assignedProfile === c.slot);
    if (c.tab === "ext") return press(c, '[data-act="ext-submit"]');
    switch (P.screen) {
      case "blank":
        return H.deliver(c, me.participantCode);
      case "code":
        return !P.submitting && press(c, '[data-act="code-submit"]');
      case "consent":
      case "demographics":
      case "post":
        return press(c, '[data-act="survey-done"]');
      case "infoCards":
        return press(c, '[data-act="cards-done"]');
      case "pre":
        return P.selected ? press(c, '[data-act="pre-submit"]') : press(c, `[data-act="pick-pre"][data-c="${FIRST_CHOICE[c.slot]}"]`);
      case "room": {
        const pl = stagePlay();
        if (pl && !pl.done) pl.finishNow();
        return press(c, '[data-act="exit-room"]');
      }
      case "team":
        return P.selected ? !P.submitting && press(c, '[data-act="team-submit"]') : press(c, '[data-act="pick-team"][data-c="C"]');
      case "debrief":
        return press(c, '[data-act="debrief-done"]');
    }
  }

  async function driveTo(target, my, fast) {
    const cs = [CL.X, CL.Y];
    const done = () => cs.every((c) => pos(c) >= target) && (target === 0 || stageSession());
    if (done()) return;
    H.setWarp(quiet ? 60 : fast ? 2.2 : 1);
    const dt = quiet ? 12 : fast ? 240 : 420;
    for (let guard = 0; guard < 900 && my === token && !done(); guard++) {
      let s = stageSession();
      if (!s) {
        s = H.createSession(S.admin.createCond, true);
        S.stageCode = s.sessionCode;
        H.renderAdminMain();
        await sleep(dt);
        continue;
      }
      for (const c of cs) {
        if (pos(c) >= target) continue;
        stepClient(c);
        if (!quiet) await sleep(dt * 0.45);
        if (my !== token) break;
      }
      // The team waits at a gate: the researcher approves.
      const g = H.pendingGate(s);
      if (g && AT["hold:" + g.id] < target && cs.every((c) => c.p.screen === "hold" && c.p.gate === g.id && c.p.checked)) {
        if (!quiet) await sleep(dt * 0.6);
        if (my !== token) break;
        H.approveGate(s, g.id);
      }
      await sleep(dt);
    }
    H.setWarp(1);
  }

  // ---------- Beats ----------
  const adminRoute = (route) => {
    S.admin.route = route;
    S.admin.detail = null;
    if (route === "chat-logs") {
      S.admin.logsCode = S.stageCode;
      S.admin.logsFilter = "all";
      S.admin.view = "all";
    }
    H.renderAll();
  };
  const BEATS = [
    {
      title: "The researcher creates a session",
      hint: "Pick a condition, create the session, then copy each participant’s link.",
      layout: "admin", pre: 0, chips: ["React", "Vercel"],
      enter: () => adminRoute("sessions"),
    },
    {
      title: "Each participant opens the link at home",
      hint: "Two separate browsers. The code arrives inside the link — both press Continue.",
      layout: "duo", pre: 1, chips: ["React", "Socket.IO"],
      enter: () => adminRoute("sessions"),
    },
    {
      title: "The researcher lets the team in — together",
      hint: "2/2 arrived. Approve, then confirm: both waiting screens move on at the same moment.",
      layout: "admin", pre: 2, chips: ["Socket.IO", "Railway"],
    },
    {
      title: "The survey opens with the code already filled in",
      hint: "Open the consent form: the participant code travels in the link, so nobody can mistype it.",
      layout: "duo", pre: 3, chips: ["Qualtrics"],
    },
    {
      title: "Fast-forward: surveys done, each step approved",
      hint: "The same pattern repeats — finish a step, wait, the researcher approves.",
      layout: "duo", pre: 3, end: 7, chips: ["Qualtrics"],
      after: { title: "Each person holds different facts", hint: "Same four candidates, different information for X and Y. That is why they have to talk." },
    },
    {
      title: "Fast-forward: first choice, then the room opens",
      hint: "Each person picks alone first. The room opens only when both are connected.",
      layout: "duo", pre: 7, end: 11, chips: ["Socket.IO"],
      after: { title: "The discussion — live in both windows", hint: "A line typed in one home appears in the other. Alex decides by itself when to speak." },
    },
    {
      title: "How the researcher watches a live session",
      hint: "Chat Logs in the dashboard, and the server log on Railway: every AI turn with its reason.",
      layout: "watch", pre: 11, chips: ["Railway", "MongoDB"],
      enter: () => adminRoute("chat-logs"),
    },
    {
      title: "Fast-forward: team decision, survey, debrief",
      hint: "The team has to submit the same answer. Then the last survey and the debrief.",
      layout: "duo", pre: 11, end: 17, chips: ["Qualtrics", "MongoDB"],
      enter: () => adminRoute("sessions"),
      after: { title: "Session complete — data ready for analysis", hint: "Every message, choice and AI decision is saved. The status moves to data_ready.", layout: "admin" },
    },
  ];

  function caption(b, n) {
    const tx = $(".cap .tx", root);
    $(".cap .no", root).textContent = `DEMO ${n + 1}/${BEATS.length}`;
    tx.innerHTML = `<h2>${b.title}</h2><p>${b.hint}</p>`;
    tx.classList.remove("sw");
    void tx.offsetWidth;
    tx.classList.add("sw");
    if (b.chips) $(".cap .chips", root).innerHTML = b.chips.map((c) => UI.chip(c, "sm pop")).join("");
  }
  const ffBadge = (on) => $(".ff", root).classList.toggle("on", on);

  async function goBeat(n, back) {
    const my = ++token;
    cur = n;
    const b = BEATS[n];
    ffBadge(false);
    UI.hash();
    if (back) {
      // Rebuild the state this beat rests in.
      quiet = true;
      H.reset();
      bootLines();
      setLayout((b.after && b.after.layout) || b.layout);
      caption({ ...b, ...(b.after || {}) }, n);
      await driveTo(b.end ?? b.pre, my);
      quiet = false;
      if (my !== token) return;
      if (b.enter) b.enter();
      H.renderAll();
      updateDock();
      return;
    }
    caption(b, n);
    setLayout(b.layout);
    await driveTo(b.pre, my, true); // only does something when a step was skipped
    if (my !== token) return;
    if (b.enter) b.enter();
    if (b.end == null) return;
    ffBadge(true);
    await sleep(500);
    await driveTo(b.end, my, true);
    if (my !== token) return;
    ffBadge(false);
    await sleep(b.end === 17 ? 2100 : 300);
    if (my !== token) return;
    caption({ ...b, ...b.after }, n);
    if (b.after.layout) setLayout(b.after.layout);
  }

  // ---------- Scene interface ----------
  function mount(el) {
    root = el;
    el.innerHTML = `<div class="cap"><span class="no"></span><div class="tx"></div><div class="chips"></div></div>
      <div class="ctl">
        <button data-lay="admin" title="Researcher in the middle (A)">${ic("layout-dashboard")}</button>
        <button data-lay="duo" title="Both participants (D)">${ic("users")}</button>
        <button data-lay="watch" title="Dashboard + server log (W)">${ic("activity")}</button>
        <button data-lay="trio" title="All three (T)">${ic("view")}</button>
      </div>
      <div class="ff">${UI.icon("fast-forward")}FAST-FORWARD</div>`;
    Object.keys(WINS).forEach(makeWin);
    H.mountAdmin(WINS.admin.host);
    new H.Client("X", WINS.X.host);
    new H.Client("Y", WINS.Y.host);
    mountRail(WINS.rail.host);
    mountDock();
    el.querySelector(".ctl").addEventListener("click", (e) => {
      const b = e.target.closest("[data-lay]");
      if (b) setLayout(b.dataset.lay);
    });
    setLayout("admin");
    caption(BEATS[0], 0);
    setInterval(() => active && updateDock(), 300);
  }
  window.STAGE = {
    mount,
    count: BEATS.length,
    get beat() {
      return Math.max(cur, 0);
    },
    enter(n = 0, back = false) {
      active = true;
      goBeat(Math.min(Math.max(n, 0), BEATS.length - 1), back || n > 0);
    },
    leave() {
      active = false;
      token++;
      ffBadge(false);
      const pl = stagePlay();
      if (pl) pl.paused = true;
    },
    resume() {
      active = true;
      const pl = stagePlay();
      if (pl) pl.paused = false;
    },
    next() {
      if (cur >= BEATS.length - 1) return false;
      goBeat(cur + 1);
      return true;
    },
    prev() {
      if (cur <= 0) return false;
      goBeat(cur - 1, true);
      return true;
    },
    key(e) {
      const k = e.key.toLowerCase();
      const lay = { a: "admin", d: "duo", w: "watch", t: "trio" }[k];
      if (lay) return setLayout(lay), true;
      const pl = stagePlay();
      if (k === "p" && pl) return (pl.paused = !pl.paused), true;
      if (k === "f" && pl && !pl.done) return pl.finishNow(), true;
      return false;
    },
  };
})();
