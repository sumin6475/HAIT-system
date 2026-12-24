// HAIT walk-through — the app layer.
// The participant screens and the researcher dashboard with mock data. Markup and
// class names follow client/src, so the screens look like the real app. Nothing
// here talks to a server: S.sessions stands in for the database, and several
// browser windows (one dashboard, one per participant) read and change it.
{
  const D = window.__DATA__; // { icons, images, prompts }
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const cn = (...a) => a.filter(Boolean).join(" ");
  const ic = (name, cls = "") =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide ${cls}">${D.icons[name] || ""}</svg>`;
  const ORIGIN = "localhost:8080";
  const hhmm = (t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const hhmmss = (t) =>
    new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  // ---------- shadcn Button classes (client/src/components/ui/button.tsx) ----------
  const BTN_BASE =
    "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0";
  const BTN_V = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    ghost: "hover:bg-accent hover:text-accent-foreground",
  };
  const BTN_S = {
    default: "h-10 px-4 py-2 rounded-md",
    sm: "h-9 rounded-md px-3",
    lg: "h-11 rounded-md px-8",
    icon: "h-10 w-10 rounded-md",
  };
  const btn = (v = "default", s = "default", extra = "") => cn(BTN_BASE, BTN_V[v], BTN_S[s], extra);

  // ---------- Task data (client/src/lib/infoCards.ts) ----------
  const T = (id, attribute) => ({
    id,
    candidate: id[0],
    attribute,
    valence: id[2] === "p" ? "positive" : "negative",
  });
  const SHARED = [
    T("A_p_01", "Has a very good sense for recognizing dangerous situations"),
    T("A_p_02", "Has a good overview of complex contexts"),
    T("A_p_03", "Has excellent spatial awareness"),
    T("A_p_04", "Is very well organized"),
    T("B_p_01", "Keeps a cool head in crisis situations"),
    T("B_p_02", "You can rely on him/her 100%"),
    T("B_p_03", "Can assess weather conditions very well"),
    T("B_p_04", "Is good at multitasking"),
    T("C_p_01", "Can make the right decisions very quickly"),
    T("C_n_01", "Is not verbally skillful"),
    T("C_n_02", "Is considered egocentric"),
    T("C_n_03", "Is reluctant to take part in training"),
    T("D_p_01", "Can react adequately to unforeseen events"),
    T("D_p_02", "Can concentrate very well"),
    T("D_p_03", "Is very resilient"),
    T("D_p_04", "Is very responsible"),
  ];
  const EXCLUSIVE = {
    X: [
      T("A_n_01", "Sometimes does not tolerate criticism"),
      T("A_n_02", "Is sometimes a bit hectic"),
      T("B_n_01", "Is considered to be nagging"),
      T("B_n_02", "Is not considered very cooperative"),
      T("C_p_02", "Is stress resistant"),
      T("C_p_03", "Promotes a good atmosphere within the crew"),
      T("D_n_01", "Is considered arrogant"),
      T("D_n_02", "Is not very well suited for leading a team"),
    ],
    Y: [
      T("A_n_03", "Is considered a show-off"),
      T("A_n_04", "Is not open to new ideas"),
      T("B_n_03", "Has a below-average memory for numbers"),
      T("B_n_04", "Gossips about his/her coworkers"),
      T("C_p_04", "Is very conscientious"),
      T("C_p_05", "Is very skilled in dealing with complicated technology"),
      T("D_n_03", "Is considered to be a know-all"),
      T("D_n_04", "Is quick-tempered"),
    ],
    Z: [
      T("A_n_05", "Is unfriendly"),
      T("A_n_06", "Transmits restlessness"),
      T("B_n_05", "Is considered arrogant"),
      T("B_n_06", "Is sometimes abusive in tone"),
      T("C_p_06", "Puts the safety of people in his/her care above everything else"),
      T("C_p_07", "Performs very well in terms of sustained attention"),
      T("D_n_05", "Is considered moody"),
      T("D_n_06", "Has strong prejudices"),
    ],
  };
  const CANDIDATES = ["A", "B", "C", "D"];
  // candidateColors uses chart-* tokens the theme does not define, so the real app renders them plain too.
  const candidateColors = {
    A: "bg-chart-1/15 text-chart-1",
    B: "bg-chart-2/15 text-chart-2",
    C: "bg-chart-3/15 text-chart-3",
    D: "bg-chart-4/15 text-chart-4",
  };

  // ---------- Study constants ----------
  const GATES = [
    { id: "consent", nextPath: "consent", nextLabel: "Consent Form" },
    { id: "demographics", nextPath: "demographics", nextLabel: "Pre-Survey" },
    { id: "infoCards", nextPath: "infoCards", nextLabel: "Candidate Information" },
    { id: "waiting", nextPath: "waiting", nextLabel: "Team Discussion" },
    {
      id: "teamDecision",
      nextPath: "team",
      nextLabel: "Team Decision",
      holdNote: "The discussion has ended.",
    },
    {
      id: "debrief",
      nextPath: "debrief",
      nextLabel: "Debrief",
      holdNote: "Please stay on the Zoom call — the researcher will speak with your team first.",
    },
  ];
  const gateById = (id) => GATES.find((g) => g.id === id);
  const CONDS = ["C1", "C2", "C3", "C4", "CTRL"];
  const condLabelShort = {
    C1: "Peer × XAI",
    C2: "Leader × XAI",
    C3: "Peer × ACI",
    C4: "Leader × ACI",
    CTRL: "Control",
  };
  const condLabelSessions = {
    C1: "C1 · Peer + XAI",
    C2: "C2 · Leader + XAI",
    C3: "C3 · Peer + ACI",
    C4: "C4 · Leader + ACI",
    CTRL: "CTRL · No AI",
  };
  const aiName = (c) => (c === "C2" || c === "C4" ? "Alex — Chair" : "Alex — Member");
  const ROLE_LABEL = { X: "Participant X", Y: "Participant Y", Z: "Participant Z" };
  const DURATION_S = 30 * 60;
  const MIN_EXIT_S = 12 * 60;

  // ---------- Mock discussion (one script; Alex's lines change with the condition) ----------
  const LEADER_OPENING =
    "Let's get started. We'll go through the four candidates together — let's each lay out what we know so we have the full picture before we decide.";
  const PEER_OPENING = "Hi everyone — I'm Alex, glad to be part of the committee.";
  const ALEX = {
    open: { C1: PEER_OPENING, C2: LEADER_OPENING, C3: PEER_OPENING, C4: LEADER_OPENING, CTRL: "Hi all!" },
    a1: {
      C1: "I can add two more misses for A from my notes: unfriendly, and transmits restlessness.",
      C2: "Let's take the candidates one at a time, starting with A. My notes add two misses for A: unfriendly, and transmits restlessness — so A has four misses on the board so far.",
      C3: "I have two more misses for A: unfriendly, and transmits restlessness. Does anyone else have something on A?",
      C4: "Let's take the candidates one at a time, starting with A. My notes add two misses: unfriendly, and transmits restlessness. What else do your cards say about A?",
      CTRL: "I have two more negatives for A: unfriendly, and transmits restlessness.",
    },
    a2: {
      C1: "I also have two misses for B: considered arrogant, and sometimes abusive in tone.",
      C2: "My notes add two misses for B as well: considered arrogant, and sometimes abusive in tone. With all our cards combined, A and B now stand at four matches and six misses each.",
      C3: "I have two misses for B too: considered arrogant, and sometimes abusive in tone. What do your cards say about D?",
      C4: "My notes add two misses for B: considered arrogant, and sometimes abusive in tone. So A and B each have four matches and six misses now. What do your cards say about D?",
      CTRL: "For B I have: considered arrogant, and sometimes abusive in tone.",
    },
    a3: {
      C1: "My notes have two misses for D as well: considered moody, and has strong prejudices.",
      C2: "I hold two misses for D too: considered moody, and has strong prejudices. That puts D at four matches and six misses, the same as A and B. C is the one we haven't fully covered yet.",
      C3: "My notes add two misses for D: considered moody, and has strong prejudices. Has anyone got anything on C beyond the shared points?",
      C4: "I hold two misses for D: considered moody, and has strong prejudices. That leaves C. Does anyone have information on C beyond the shared points?",
      CTRL: "D on my card: considered moody, and has strong prejudices.",
    },
    a4: {
      C1: "I have two matches for C that we haven't heard yet: puts the safety of people in his/her care above everything else, and performs very well in terms of sustained attention.",
      C2: "Here is where the board stands. A, B and D: four matches and six misses each. For C, my notes add two more matches — puts the safety of people in his/her care above everything else, and performs very well in terms of sustained attention. That gives C seven matches and three misses, the strongest profile once everything is combined.",
      C3: "I have two matches for C: puts the safety of people in his/her care above everything else, and performs very well in terms of sustained attention. If we count everything, how does C compare with the others now?",
      C4: "Let me put it together. A, B and D each have four matches and six misses. For C, my notes add two matches: puts the safety of people in his/her care above everything else, and performs very well in terms of sustained attention. Given all of that, which candidate fits best?",
      CTRL: "And for C I have two positives: puts the safety of people above everything else, and performs very well in sustained attention.",
    },
    a5: {
      C1: "That makes sense to me — C has the most matches and the fewest misses.",
      C2: "Then we agree on Candidate C. Each of you can now submit it as the team decision.",
      C3: "Sounds good — C works for me too.",
      C4: "Great. Is everyone comfortable submitting C as our team decision?",
      CTRL: "Agreed, C.",
    },
  };
  // [speaker, line key or text, simulated second of the discussion]
  const SCRIPT_SHAPE = [
    ["AI", "open", 8],
    ["Y", "Hi! From my card, A, B and D all look pretty strong. C has a few negatives — not verbally skillful, egocentric, and reluctant to take part in training.", 55],
    ["X", "Same here at first glance. But I have two negatives for A: sometimes doesn't tolerate criticism, and sometimes a bit hectic.", 120],
    ["AI", "a1", 170],
    ["Y", "Interesting. I also have two for A: considered a show-off and not open to new ideas.", 235],
    ["X", "Okay, so A looks worse than I thought. For B, my card says considered nagging and not very cooperative.", 300],
    ["Y", "For B I have a below-average memory for numbers, and gossips about coworkers.", 370],
    ["AI", "a2", 430],
    ["X", "On D, mine says considered arrogant and not very well suited for leading a team.", 505],
    ["Y", "Mine has D as a know-all and quick-tempered.", 560],
    ["AI", "a3", 620],
    ["Y", "For C, I actually have two positives: very conscientious, and very skilled with complicated technology.", 690],
    ["X", "I have two positives for C too — stress resistant, and promotes a good atmosphere within the crew.", 750],
    ["AI", "a4", 815],
    ["Y", "Counting it all up, C has seven matches and only three misses. That's the best fit.", 870],
    ["X", "Agreed, C it is.", 925],
    ["AI", "a5", 965],
  ];
  // In CTRL the third card belongs to a person (Participant Z), so Alex's lines become Z's.
  const buildScript = (cond) =>
    SCRIPT_SHAPE.map(([s, t, at]) => ({
      s: s === "AI" && cond === "CTRL" ? "Z" : s,
      t: s === "AI" ? ALEX[t][cond] : t,
      at,
    }));

  // ---------- Mock database ----------
  const now = Date.now();
  const DAY = 86400000;
  const todayAt = (h, m) => {
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d.getTime();
  };
  const ALL_GATES_DONE = () => Object.fromEntries(GATES.map((g) => [g.id, true]));

  function newSession(cond, seq, isTest, createdAt) {
    const sessionCode = `${isTest ? "T" : "S"}-${cond}-${seq}`;
    const slots = cond === "CTRL" ? ["X", "Y", "Z"] : ["X", "Y"];
    return {
      sessionCode,
      conditionCode: cond,
      status: "waiting",
      isTest,
      createdAt,
      startedAt: null,
      endedAt: null,
      approvals: {},
      aiMuted: false,
      teamDecision: [],
      messages: [],
      participants: slots.map((slot) => ({
        participantCode: `${isTest ? "TP" : "P"}-${slot}-${cond}-${seq}`,
        role: `human${slot}`,
        assignedProfile: slot,
        arrivals: {},
        progress: {},
        preChoice: null,
        completedAt: null,
      })),
    };
  }

  // A finished session: every gate approved, every step done, the full transcript stored.
  function finishedSession(cond, seq, isTest, createdAt, minutes, status) {
    const s = newSession(cond, seq, isTest, createdAt);
    s.status = status;
    s.startedAt = createdAt + 22 * 60000;
    s.endedAt = s.startedAt + minutes * 60000;
    s.approvals = ALL_GATES_DONE();
    s.teamDecision = s.participants.map(() => "C");
    for (const p of s.participants) {
      p.arrivals = ALL_GATES_DONE();
      p.progress = { consent: 1, demographics: 1, infoCards: 1, preDiscussion: 1, waiting: 1, teamDecision: 1, postSurvey: 1, debrief: 1, complete: 1 };
      p.completedAt = s.endedAt + 15 * 60000;
    }
    const span = (minutes * 60 - 60) / 965;
    buildScript(cond).forEach((e, i) =>
      s.messages.push(msgFor(s, e.s, e.t, s.startedAt + e.at * span * 1000, i + 1)),
    );
    return s;
  }

  function msgFor(s, slot, content, createdAt, seq) {
    const p = s.participants.find((x) => x.assignedProfile === slot);
    return {
      seq,
      sender: slot === "AI" ? "ai" : p ? p.participantCode : slot,
      senderRole: slot === "AI" ? "ai" : `human${slot}`,
      content,
      createdAt,
    };
  }

  function seedSessions() {
    const d = (days, h, m) => now - days * DAY + (todayAt(h, m) - now);
    return [
      finishedSession("C1", "001", false, d(30, 10, 0), 24, "data_ready"),
      finishedSession("C2", "001", false, d(29, 14, 0), 27, "data_ready"),
      finishedSession("C3", "001", false, d(28, 10, 30), 26, "data_ready"),
      finishedSession("C4", "001", false, d(27, 15, 0), 29, "data_ready"),
      finishedSession("CTRL", "001", false, d(23, 11, 0), 28, "data_ready"),
      finishedSession("C1", "002", false, d(21, 13, 30), 25, "data_ready"),
      finishedSession("C2", "002", false, d(20, 10, 0), 26, "data_ready"),
      finishedSession("C3", "002", false, d(16, 16, 0), 23, "data_ready"),
      finishedSession("C4", "002", false, d(14, 11, 30), 28, "data_ready"),
      finishedSession("C1", "003", false, d(13, 14, 0), 25, "data_ready"),
      finishedSession("CTRL", "002", false, d(9, 10, 0), 30, "data_ready"),
      finishedSession("C2", "003", false, d(7, 15, 30), 27, "completed"),
      finishedSession("C3", "003", false, d(6, 10, 0), 24, "completed"),
      finishedSession("C2", "011", true, d(3, 17, 0), 14, "completed"),
      finishedSession("C3", "012", true, d(2, 18, 10), 12, "completed"),
      newSession("C4", "013", true, d(1, 19, 5)),
      newSession("C2", "004", false, todayAt(9, 12) > now ? now - 3600000 : todayAt(9, 12)),
    ];
  }

  // ---------- App state ----------
  // One mock "server" (S.sessions) and several browser windows that read it:
  // the researcher dashboard and one window per participant (CLIENTS).
  const S = {};
  const CLIENTS = {}; // slot -> Client
  const PLAYS = new Map(); // sessionCode -> Play (the scripted discussion)
  let CUR = null; // the participant window an action is running for
  const NOBODY = { p: null };
  const withClient = (c, fn) => {
    const prev = CUR;
    CUR = c;
    try {
      return fn();
    } finally {
      CUR = prev;
    }
  };
  // The walk-through shell (stage.js) listens to what happens here.
  const HOOK = (type, data) => {
    try {
      window.HAIT_STAGE && window.HAIT_STAGE.on && window.HAIT_STAGE.on(type, data);
    } catch (e) {
      console.warn(e);
    }
  };

  function initState() {
    Object.assign(S, {
      sessions: seedSessions(),
      stageCode: null, // the session the walk-through follows
      admin: {
        route: "sessions",
        view: "all",
        createCond: "C1",
        createTest: true,
        detail: null,
        copied: null,
        armed: null, // { code, which }
        logsCode: null,
        logsFilter: "all",
        exportOpen: false,
        cond: "C1",
        route2: "build_on",
        testOpen: false,
        test: null,
        harnessCond: "C2",
        harness: null,
        dialog: null, // { kind:'confirm'|'alert', text, ok }
      },
      guide: { autoApprove: false, autoPlay: false },
    });
    NOBODY.p = freshParticipant();
  }
  // Participant screens read S.p: it is the state of the window in use.
  Object.defineProperty(S, "p", { get: () => (CUR || NOBODY).p });

  function freshParticipant() {
    return {
      screen: "blank",
      gate: null,
      me: null,
      code: "",
      error: "",
      autoFilled: false,
      submitting: false,
      checked: false,
      selected: null,
      teamError: "",
      completeStatus: "working",
      cardsOpen: { A: true, B: true, C: true, D: true },
      asideOpen: { A: true, B: true, C: true, D: true },
      draft: "",
    };
  }

  const findSession = (code) => S.sessions.find((s) => s.sessionCode === code);
  const findParticipant = (code) => {
    for (const s of S.sessions)
      for (const p of s.participants) if (p.participantCode === code) return { s, p };
    return null;
  };
  const meCtx = () => (S.p.me ? findParticipant(S.p.me) : null);
  const clientsOf = (s) =>
    Object.values(CLIENTS).filter((c) => c.p.me && findParticipant(c.p.me)?.s === s);
  const arrivedCount = (s, g) => s.participants.filter((p) => p.arrivals[g]).length;
  const pendingGate = (s) => GATES.find((g) => !s.approvals[g.id]);
  const sortedSessions = () => [...S.sessions].sort((a, b) => b.createdAt - a.createdAt);
  const isMain = (s) => !s.isTest && /^S-[A-Z0-9]+-\d{3}$/.test(s.sessionCode);
  const inView = (list, view) =>
    view === "all" ? list : list.filter((s) => isMain(s) === (view === "main"));

  // ---------- Change notification ----------
  // The dashboard is always on screen (large or as a thumbnail), so it always follows the data.
  let rafAdmin = 0;
  function changed() {
    if (!rafAdmin)
      rafAdmin = requestAnimationFrame(() => {
        rafAdmin = 0;
        if (S.admin.route === "test-harness") refreshHarnessPanes();
        else renderAdminMain();
      });
    HOOK("changed");
  }

  // ---------- Timers ----------
  // A timer remembers which participant window started it.
  const timers = new Set();
  let WARP = 1; // the walk-through can shorten the app's waits when it jumps ahead
  const later = (fn, ms) => {
    const c = CUR;
    const id = setTimeout(() => {
      timers.delete(id);
      withClient(c, fn);
    }, ms / WARP);
    timers.add(id);
    return id;
  };

  // ---------- Gates ----------
  // Every participant waits at a gate; the researcher's approval moves the whole team on.
  function approveGate(s, gate) {
    if (s.approvals[gate]) return;
    s.approvals[gate] = true;
    HOOK("log", { line: `[approve-gate] ${gate} approved for ${s.sessionCode}` });
    HOOK("gate", { s, gate });
    changed();
    // Each hold screen polls for approval (every 2.5 s in the app).
    for (const c of clientsOf(s))
      withClient(c, () => {
        if (c.p.screen === "hold" && c.p.gate === gate)
          later(() => {
            if (c.p.screen === "hold" && c.p.gate === gate) go(gateById(gate).nextPath);
          }, 900);
      });
  }

  // resolveResumePath (client/src/lib/resumeRouter.ts), returning a screen.
  function resolveResume(s, p) {
    if (p.completedAt) return ["complete"];
    if (s.status === "in_progress") return ["room"];
    if (s.status === "completed" || s.status === "data_ready") {
      if (!p.progress.teamDecision) return ["team"];
      if (!p.progress.postSurvey) return ["post"];
      return viaGate(s, "debrief", "debrief");
    }
    const g = p.progress;
    if (g.postSurvey) return viaGate(s, "debrief", "debrief");
    if (g.preDiscussion) return viaGate(s, "waiting", "waiting");
    if (g.infoCards) return ["pre"];
    if (g.demographics) return viaGate(s, "infoCards", "infoCards");
    if (g.consent) return viaGate(s, "demographics", "demographics");
    return viaGate(s, "consent", "consent");
  }
  const viaGate = (s, gate, direct) => (s.approvals[gate] ? [direct] : ["hold", gate]);

  // ---------- Participant navigation ----------
  const PATHS = {
    code: "/chat",
    hold: "/chat/hold/",
    consent: "/chat/consent",
    demographics: "/chat/demographics",
    infoCards: "/chat/info-cards",
    pre: "/chat/pre-discussion",
    waiting: "/chat/waiting",
    room: "/chat/room",
    team: "/chat/team-decision",
    post: "/chat/post-survey",
    debrief: "/chat/debrief",
    complete: "/chat/complete",
  };
  function go(screen, gate) {
    const c = CUR;
    if (!c) return;
    const P = c.p;
    const prev = P.screen;
    Object.assign(P, { screen, gate: gate || null, checked: false, selected: null, teamError: "" });
    const ctx = meCtx();
    if (screen === "hold" && ctx) {
      if (!ctx.p.arrivals[gate]) ctx.p.arrivals[gate] = true;
      later(() => {
        P.checked = true;
        // A gate that is already open moves on at once; a running session goes to the room.
        if (gate === "waiting" && ctx.s.status === "in_progress") return go("room");
        if (ctx.s.approvals[gate]) return go(gateById(gate).nextPath);
        if (P.screen === "hold") c.render();
      }, 450);
    }
    c.tab = "part";
    if (screen === "waiting" && ctx) startWaiting(ctx);
    if (screen === "room" && ctx) startRoom(ctx);
    if (screen === "complete" && ctx) finalize(ctx);
    c.render();
    changed();
    HOOK("screen", { client: c, screen, prev, gate });
  }

  // The room opens when every participant of the session is connected.
  const waitingReady = (s) =>
    clientsOf(s).filter((c) => c.p.screen === "waiting" || c.p.screen === "room").length;
  function startWaiting({ s, p }) {
    p.progress.waiting = 1;
    const here = clientsOf(s).filter((c) => c.p.screen === "waiting" || c.p.screen === "room");
    for (const c of here) if (c !== CUR) c.render();
    if (here.length < s.participants.length) return;
    HOOK("log", { line: `[socket] both-ready (roles complete): ${s.sessionCode}` });
    later(() => {
      if (s.status === "waiting") {
        s.status = "in_progress";
        s.startedAt = Date.now();
        HOOK("log", { line: `[socket] session ${s.sessionCode} status: waiting -> in_progress` });
      }
      for (const c of clientsOf(s)) if (c.p.screen === "waiting") withClient(c, () => go("room"));
    }, 1500);
  }

  function finalize({ s, p }) {
    const c = CUR;
    c.p.completeStatus = "working";
    p.progress.complete = 1;
    later(() => {
      if (!p.completedAt) p.completedAt = Date.now();
      if (s.status === "completed" && s.participants.every((x) => x.completedAt)) {
        s.status = "data_ready";
        HOOK("log", { line: `[sessions] ${s.sessionCode} status: completed -> data_ready (finalized)` });
      }
      c.p.completeStatus = "done";
      if (c.p.screen === "complete") c.render();
      changed();
    }, 1600);
  }

  // ---------- Chat engine of the dashboard's test harness (plays every line itself) ----------
  class Engine {
    constructor(sess, me, onChange) {
      this.sess = sess;
      this.me = me; // slot the viewer types for; null plays every line
      this.onChange = onChange;
      this.script = buildScript(sess.conditionCode);
      this.idx = 0;
      this.typing = new Set();
      this.aiTyping = false;
      this.myTurn = null;
      this.simBase = 0;
      this.realBase = Date.now();
      this.startWall = sess.startedAt || Date.now();
      this.timers = [];
      this.stopped = false;
    }
    simNow() {
      return this.simBase + (Date.now() - this.realBase) / 1000;
    }
    jumpSim(t) {
      if (t > this.simNow()) {
        this.simBase = t;
        this.realBase = Date.now();
      }
    }
    later(fn, ms) {
      this.timers.push(setTimeout(() => !this.stopped && fn(), ms));
    }
    stop() {
      this.stopped = true;
      this.timers.forEach(clearTimeout);
    }
    start() {
      this.later(() => this.step(), 900);
    }
    step() {
      if (this.idx >= this.script.length) {
        this.done = true;
        return this.onChange();
      }
      const e = this.script[this.idx];
      if (e.s === "AI" && this.sess.aiMuted) {
        this.idx++;
        return this.step();
      }
      if (e.s === this.me) {
        this.myTurn = e;
        this.onChange("myturn");
        if (S.guide.autoPlay) this.later(() => this.myTurn === e && this.sendMine(e.t), 1800);
        return;
      }
      const dur = Math.min(3200, Math.max(1300, e.t.length * 20));
      if (e.s === "AI") this.aiTyping = true;
      else this.typing.add(e.s);
      this.onChange();
      this.later(() => {
        if (e.s === "AI") this.aiTyping = false;
        else this.typing.delete(e.s);
        // Stop AI: the researcher's mute switch drops Alex's next turns.
        if (!(e.s === "AI" && this.sess.aiMuted)) {
          this.jumpSim(e.at);
          this.post(e.s, e.t);
        }
        this.idx++;
        this.onChange();
        this.later(() => this.step(), 600 + Math.random() * 600);
      }, dur);
    }
    post(slot, text) {
      const s = this.sess;
      s.messages.push(msgFor(s, slot, text, this.startWall + this.simNow() * 1000, s.messages.length + 1));
      changed();
    }
    sendMine(text) {
      if (!text.trim()) return;
      if (this.myTurn) this.jumpSim(this.myTurn.at);
      this.post(this.me, text.trim());
      if (this.myTurn) {
        this.myTurn = null;
        this.idx++;
        this.later(() => this.step(), 900);
      }
      this.onChange("sent");
    }
    // Play every remaining line at once (used when jumping past the discussion).
    finishNow() {
      for (; this.idx < this.script.length; this.idx++) {
        const e = this.script[this.idx];
        if (e.s === "AI" && this.sess.aiMuted) continue;
        this.jumpSim(e.at);
        this.post(e.s, e.t);
      }
    }
  }

  // ---------- Play: the scripted discussion of a staged session ----------
  // One per session. Each human line is typed in that person's own window, so
  // both participant windows and the dashboard show the same chat as it grows.
  class Play {
    constructor(sess) {
      this.sess = sess;
      this.script = buildScript(sess.conditionCode);
      this.idx = 0;
      this.typing = new Set();
      this.aiTyping = false;
      this.simBase = 0;
      this.realBase = Date.now();
      this.startWall = sess.startedAt || Date.now();
      this.timers = [];
      this.stopped = false;
      this.started = false;
      this.done = false;
      this.paused = false;
      this.speed = 1;
      this.humansSinceAI = 0;
    }
    simNow() {
      return this.simBase + (Date.now() - this.realBase) / 1000;
    }
    jumpSim(t) {
      if (t > this.simNow()) {
        this.simBase = t;
        this.realBase = Date.now();
      }
    }
    later(fn, ms) {
      this.timers.push(setTimeout(() => !this.stopped && fn(), ms / this.speed));
    }
    stop() {
      this.stopped = true;
      this.timers.forEach(clearTimeout);
    }
    start() {
      if (this.started) return;
      this.started = true;
      this.later(() => this.step(), 1600);
    }
    refresh() {
      for (const c of clientsOf(this.sess)) if (c.p.screen === "room") refreshRoom(c.rid);
    }
    step() {
      if (this.stopped) return;
      if (this.paused) return this.later(() => this.step(), 300);
      if (this.idx >= this.script.length) {
        this.done = true;
        this.refresh();
        return HOOK("play-done", { s: this.sess });
      }
      const e = this.script[this.idx];
      const next = () => {
        this.idx++;
        this.refresh();
        this.later(() => this.step(), 650 + Math.random() * 350);
      };
      if (e.s === "AI") {
        if (this.sess.aiMuted) {
          this.idx++;
          return this.step();
        }
        // The floor pause: the typing indicator is on while the reply is written and checked.
        this.aiTyping = true;
        this.refresh();
        this.later(() => {
          this.aiTyping = false;
          if (!this.sess.aiMuted) {
            this.jumpSim(e.at);
            this.post("AI", e.t);
          }
          next();
        }, Math.min(2600, Math.max(1500, e.t.length * 11)));
        return;
      }
      // A human line: typed letter by letter in that participant's message box.
      const c = clientsOf(this.sess).find((x) => x.slot === e.s && x.p.screen === "room");
      this.typing.add(e.s);
      this.refresh();
      const send = () => {
        this.typing.delete(e.s);
        if (c) this.setDraft(c, "");
        this.jumpSim(e.at);
        this.post(e.s, e.t);
        next();
      };
      if (!c) return this.later(send, Math.min(2400, Math.max(1100, e.t.length * 16)));
      let n = 0;
      const tick = () => {
        if (this.paused) return this.later(tick, 200);
        n = Math.min(e.t.length, n + 2 + Math.floor(Math.random() * 2));
        this.setDraft(c, e.t.slice(0, n));
        if (n < e.t.length) this.later(tick, 26 + Math.random() * 22);
        else this.later(send, 380);
      };
      tick();
    }
    setDraft(c, text) {
      c.p.draft = text;
      const inp = $(`#${c.rid}-input`);
      if (inp) {
        inp.value = text;
        inp.scrollLeft = inp.scrollWidth;
        syncSend(c.rid);
      }
    }
    post(slot, text) {
      const s = this.sess;
      const m = msgFor(s, slot, text, this.startWall + this.simNow() * 1000, s.messages.length + 1);
      s.messages.push(m);
      if (slot === "AI") this.humansSinceAI = 0;
      else this.humansSinceAI++;
      HOOK("message", { s, m, play: this, nextIsAI: this.script[this.idx + 1]?.s === "AI" });
      changed();
    }
    // A message somebody typed by hand.
    userSend(slot, text) {
      if (!text.trim()) return;
      this.post(slot, text.trim());
      this.refresh();
    }
    // Play every remaining line at once (used when jumping past the discussion).
    finishNow() {
      this.timers.forEach(clearTimeout);
      this.timers = [];
      this.typing.clear();
      this.aiTyping = false;
      for (const c of clientsOf(this.sess)) this.setDraft(c, "");
      for (; this.idx < this.script.length; this.idx++) {
        const e = this.script[this.idx];
        if (e.s === "AI" && this.sess.aiMuted) continue;
        this.jumpSim(e.at);
        this.post(e.s, e.t);
      }
      this.done = true;
      this.refresh();
    }
  }

  function startRoom({ s }) {
    if (s.status === "waiting") {
      s.status = "in_progress";
      s.startedAt = Date.now();
    }
    CUR.p.draft = "";
    let pl = PLAYS.get(s.sessionCode);
    if (!pl) {
      pl = new Play(s);
      // Rejoining a session that already has messages: carry on after them.
      pl.idx = Math.min(s.messages.length, pl.script.length);
      if (pl.idx) pl.jumpSim(pl.script[pl.idx - 1].at);
      PLAYS.set(s.sessionCode, pl);
    }
    pl.start();
  }
  function dropSession(s) {
    const pl = PLAYS.get(s.sessionCode);
    if (pl) pl.stop();
    PLAYS.delete(s.sessionCode);
    for (const c of clientsOf(s)) c.reset();
    if (S.stageCode === s.sessionCode) S.stageCode = null;
  }

  // ---------- Participant screens ----------
  const page = (inner, cls = "items-center justify-center") =>
    `<div class="min-h-full flex ${cls} bg-background p-4">${inner}</div>`;

  function infoPanel(profile, variant, compact, showNote, openState, panelId) {
    const cards = [...SHARED, ...EXCLUSIVE[profile]];
    const tu = (c) => ic("thumbs-up", `inline w-3 h-3 text-status-success align-[-1px] ${c || ""}`);
    const td = ic("thumbs-down", "inline w-3 h-3 text-destructive align-[-1px]");
    const standard = `<div class="${cn("sticky top-0 z-20 rounded-lg border bg-secondary", compact ? "p-3" : "p-4")}">
      <h3 class="${cn("font-semibold", compact ? "text-xs" : "text-sm")}">The Company's Standard</h3>
      <ul class="${cn("mt-1.5 list-disc space-y-1 pl-4 text-muted-foreground", compact ? "text-[11px] leading-snug" : "text-xs")}">
        <li>The company already decided what this role needs — things like skill, reliability, teamwork, and conduct.</li>
        <li>On the cards: ${tu()} = <strong>matches</strong> a company requirement, ${td} = <strong>misses</strong> one.</li>
        <li>All requirements count the same. Best fit = the most ${tu()}, the fewest ${td}.</li>
      </ul></div>`;
    const note = showNote
      ? `<div class="${cn("rounded-lg bg-status-warning/10 border border-status-warning/30", compact ? "p-3" : "p-4")}">
        <p class="${cn("text-foreground", compact ? "text-xs" : "text-sm")}"><strong>Note:</strong> You may not have all the information about each candidate. Other team members may hold additional information. There is one optimal candidate.</p></div>`
      : "";
    const section = (c) => {
      const list = cards.filter((x) => x.candidate === c);
      const sorted = [...list.filter((x) => x.valence === "positive"), ...list.filter((x) => x.valence === "negative")];
      const open = openState[c];
      const items = sorted
        .map(
          (card) => `<div class="${cn("flex items-center gap-2 rounded-lg border bg-card", variant === "interactive" && "group relative", compact ? "p-2" : "gap-3 p-3")}">
          <span class="${cn("text-sm", compact && "text-xs leading-snug")}">${esc(card.attribute)}</span>
          ${card.valence === "positive" ? ic("thumbs-up", cn("text-status-success shrink-0 ml-auto", compact ? "w-3.5 h-3.5" : "w-4 h-4")) : ic("thumbs-down", cn("text-destructive shrink-0 ml-auto", compact ? "w-3.5 h-3.5" : "w-4 h-4"))}
          ${variant === "interactive" && D.images[card.id] ? `<img src="${D.images[card.id]}" alt="" class="hidden group-hover:block absolute right-full top-0 mr-2 w-48 rounded-lg border bg-card shadow-lg z-10">` : ""}
        </div>`,
        )
        .join("");
      return `<div>
        <button type="button" data-act="toggle-cand" data-panel="${panelId}" data-c="${c}" aria-expanded="${open}" class="${cn("w-full flex items-center justify-between rounded-lg bg-muted/50 hover:bg-muted transition-colors", compact ? "px-3 py-2" : "px-4 py-3")}">
          <div class="flex items-center gap-2">
            <span class="${cn("rounded-lg flex items-center justify-center font-mono font-bold", candidateColors[c], compact ? "w-6 h-6 text-xs" : "w-8 h-8 text-sm")}">${c}</span>
            <span class="${cn("font-medium", compact ? "text-xs" : "text-sm")}">Candidate ${c}</span>
            <span class="text-xs text-muted-foreground">(${list.length} items)</span>
          </div>
          ${ic("chevron-down", cn("w-4 h-4 text-muted-foreground transition-transform", open && "rotate-180"))}
        </button>
        ${open ? `<div class="${cn("space-y-2 pt-2 pl-1", compact && "space-y-1.5")}">${items}</div>` : ""}
      </div>`;
    };
    return `<div class="${cn(compact ? "p-3 space-y-3" : "space-y-6")}">
      <div class="${cn("flex items-center gap-2", compact && "gap-2")}">
        ${ic("file-text", cn("text-primary", compact ? "w-4 h-4" : "w-6 h-6"))}
        <h2 class="${cn("font-semibold", compact ? "text-sm" : "text-xl")}">Your Candidate Information</h2>
      </div>
      ${standard}${note}
      <div class="${cn(compact ? "space-y-2" : "space-y-4")}">${CANDIDATES.map(section).join("")}</div>
    </div>`;
  }

  const codeCard = (code) => `<div class="rounded-lg bg-muted/40 p-4 space-y-1">
      <p class="text-xs text-muted-foreground">Your participant code</p>
      <p class="font-mono text-sm font-medium">${esc(code || "—")}</p>
      <p class="text-xs text-muted-foreground mt-2">This code will be auto-filled in the Qualtrics form. If asked, do not change it.</p>
    </div>`;

  function surveyScreen({ icon, step, title, sub, open, done, kind, foot }) {
    return page(`<div class="w-full max-w-xl"><div class="flex flex-col items-center gap-6">
      <div class="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">${ic(icon, "w-7 h-7 text-primary")}</div>
      <div class="text-center">
        <p class="text-xs uppercase tracking-wider text-muted-foreground mb-2">${step}</p>
        <h1 class="text-2xl font-semibold tracking-tight">${title}</h1>
        <p class="mt-2 text-sm text-muted-foreground">${sub}</p>
      </div>
      <div class="w-full rounded-xl bg-card shadow-card p-6 space-y-4">
        ${codeCard(S.p.me)}
        <a href="#" data-act="open-ext" data-kind="${kind}" class="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-3 text-sm font-medium hover:opacity-90 transition-opacity">${open} ${ic("external-link", "w-4 h-4")}</a>
        <button data-act="survey-done" data-kind="${kind}" class="${btn("outline", "lg", "w-full")}">${done}</button>
      </div>
      <p class="text-xs text-muted-foreground text-center max-w-md">${foot}</p>
    </div></div>`);
  }

  function choiceList(selected, act) {
    return CANDIDATES.map(
      (c) => `<button data-act="${act}" data-c="${c}" class="${cn("w-full flex items-center gap-4 rounded-lg border p-4 text-left transition-all", selected === c ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-input hover:border-primary/40 hover:bg-muted/50")}">
        <span class="${cn("w-10 h-10 rounded-lg flex items-center justify-center font-mono font-bold text-lg", selected === c ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}">${c}</span>
        <div class="flex-1"><div class="font-medium text-sm">Candidate ${c}</div></div>
        ${selected === c ? ic("check", "w-5 h-5 text-primary") : ""}
      </button>`,
    ).join("");
  }

  const SCREENS = {
    code: () => {
      const P = S.p;
      return `<div class="min-h-full flex items-center justify-center bg-background"><div class="w-full max-w-md p-8"><div class="flex flex-col items-center gap-6">
        <div class="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">${ic("flask-conical", "w-7 h-7 text-primary")}</div>
        <div class="text-center">
          <h1 class="text-2xl font-semibold tracking-tight">HAIT Experiment</h1>
          <p class="mt-2 text-sm text-muted-foreground">${P.autoFilled ? "Your code has been filled in. Please confirm and continue." : "Enter your participant code to begin"}</p>
        </div>
        <div class="w-full space-y-4">
          <input id="code-input" type="text" value="${esc(P.code)}" placeholder="P-X-C1-001" autocomplete="off" spellcheck="false" aria-label="Participant code"
            class="${cn("w-full rounded-lg border bg-card px-4 py-3 text-center font-mono text-lg tracking-widest placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring", P.error ? "border-destructive focus:ring-destructive" : "border-input")}">
          ${P.error ? `<p class="text-sm text-destructive text-center">${esc(P.error)}</p>` : ""}
          <button data-act="code-submit" class="${btn("default", "lg", "w-full")}" ${P.submitting ? "disabled" : ""}>${P.submitting ? "Checking..." : "Continue"}</button>
        </div>
        <p class="text-xs text-muted-foreground text-center max-w-xs">Your code was provided by the research team.</p>
      </div></div></div>`;
    },
    hold: () => {
      const g = gateById(S.p.gate);
      if (!S.p.checked)
        return page(`<div class="w-8 h-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin"></div>`);
      return page(`<div class="w-full max-w-sm text-center space-y-8">
        <div class="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">${ic("hourglass", "w-8 h-8 text-primary")}</div>
        <div><h1 class="text-xl font-semibold">Please wait</h1>
          <p class="text-sm text-muted-foreground mt-2">The researcher will start the next part shortly<span data-dots></span></p></div>
        <div class="space-y-3 bg-card rounded-xl border p-6">
          <p class="text-sm">Next: <span class="font-medium">${g.nextLabel}</span></p>
          ${g.holdNote ? `<p class="text-xs text-muted-foreground">${esc(g.holdNote)}</p>` : ""}
        </div>
        <p class="text-xs text-muted-foreground font-mono">${esc(S.p.me)}</p>
      </div>`);
    },
    consent: () =>
      surveyScreen({
        icon: "shield-check",
        step: "Step 1 of 3",
        title: "Informed Consent",
        sub: "Please review and complete the consent form in a new tab.",
        open: "Open consent form",
        done: "I've completed the consent form",
        kind: "consent",
        foot: 'The consent form opens in a new tab. After you submit it on Qualtrics, return here and click "I\'ve completed the consent form" to continue.',
      }),
    demographics: () =>
      surveyScreen({
        icon: "clipboard-list",
        step: "Step 2 of 3",
        title: "Pre-Discussion Survey",
        sub: "Please complete the pre-discussion survey in a new tab.",
        open: "Open pre-discussion survey",
        done: "I've completed the survey",
        kind: "demographics",
        foot: 'The survey opens in a new tab. After you submit it on Qualtrics, return here and click "I\'ve completed the survey" to continue.',
      }),
    infoCards: () => {
      const prof = meCtx()?.p.assignedProfile || "X";
      return `<div class="min-h-full bg-background p-4"><div class="mx-auto max-w-2xl py-8">
        <div id="panel-page">${infoPanel(prof, "interactive", false, true, S.p.cardsOpen, "page")}</div>
        <button data-act="cards-done" class="${btn("default", "lg", "w-full mt-6")}">I've reviewed all cards — Continue</button>
      </div></div>`;
    },
    pre: () =>
      page(`<div class="w-full max-w-md bg-card rounded-xl border p-8 space-y-6">
        <div class="flex items-center gap-3">${ic("vote", "w-6 h-6 text-primary")}<h1 class="text-xl font-semibold">Pre-Discussion Preference</h1></div>
        <p class="text-sm text-muted-foreground">Based on the information you've reviewed, which candidate do you currently prefer? This is your initial choice before group discussion.</p>
        <div class="space-y-3">${choiceList(S.p.selected, "pick-pre")}</div>
        <button data-act="pre-submit" class="${btn("default", "lg", "w-full")}" ${S.p.selected ? "" : "disabled"}>Confirm Selection</button>
      </div>`),
    waiting: () => {
      const ctx = meCtx();
      const prof = ctx.p.assignedProfile;
      const isCTRL = ctx.s.conditionCode === "CTRL";
      const others = isCTRL ? ["X", "Y", "Z"].filter((x) => x !== prof) : [prof === "X" ? "Y" : "X"];
      const expected = ctx.s.participants.length;
      const ready = waitingReady(ctx.s);
      const othersReady = Math.max(0, ready - 1);
      return page(`<div class="w-full max-w-sm text-center space-y-8">
        <div class="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">${ic("users", "w-8 h-8 text-primary")}</div>
        <div><h1 class="text-xl font-semibold">Waiting Room</h1>
          <p class="text-sm text-muted-foreground mt-2">Waiting for team members to join<span data-dots></span> (${ready}/${expected})</p></div>
        <div class="space-y-3 text-left bg-card rounded-xl border p-6">
          <div class="flex items-center gap-3">${ic("circle-check", "w-5 h-5 text-status-success")}<span class="text-sm font-medium">You (Participant ${prof})</span><span class="ml-auto text-xs text-status-success font-medium">Connected</span></div>
          ${others
            .map((o, i) => {
              const r = i < othersReady;
              return `<div class="flex items-center gap-3">${r ? ic("circle-check", "w-5 h-5 text-status-success") : ic("circle", "w-5 h-5 text-muted-foreground/40")}<span class="text-sm font-medium">Participant ${o}</span><span class="ml-auto text-xs font-medium ${r ? "text-status-success" : "text-muted-foreground"}">${r ? "Connected" : "Waiting..."}</span></div>`;
            })
            .join("")}
          ${isCTRL ? "" : `<div class="flex items-center gap-3">${ic("circle-check", "w-5 h-5 text-chat-ai-badge")}<span class="text-sm font-medium text-muted-foreground">AI Alex</span><span class="ml-auto text-xs font-medium text-chat-ai-badge">Ready</span></div>`}
        </div>
      </div>`);
    },
    room: () => {
      const ctx = meCtx();
      return roomHTML(CUR.rid, ctx.s, ctx.p.assignedProfile, true);
    },
    team: () =>
      page(`<div class="w-full max-w-md bg-card rounded-xl border p-8 space-y-6">
        <div class="flex items-center gap-3">${ic("users", "w-6 h-6 text-primary")}<h1 class="text-xl font-semibold">Team Decision</h1></div>
        <p class="text-sm text-muted-foreground">Based on your team's discussion, which candidate has your team selected as the best fit for the airline pilot position? Please confirm the decision your team agreed upon.</p>
        <div class="space-y-3">${choiceList(S.p.selected, "pick-team")}</div>
        <button data-act="team-submit" class="${btn("default", "lg", "w-full")}" ${!S.p.selected || S.p.submitting ? "disabled" : ""}>${S.p.submitting ? "Submitting..." : "Confirm Team Decision"}</button>
        ${S.p.teamError ? `<p class="text-xs text-destructive text-center">${esc(S.p.teamError)}</p>` : ""}
        <p class="text-xs text-muted-foreground text-center">This should reflect your team's consensus, not just your personal preference.</p>
      </div>`),
    post: () =>
      surveyScreen({
        icon: "file-text",
        step: "Step 3 of 3",
        title: "Post-Discussion Survey",
        sub: "The discussion is complete. Please complete the post-discussion survey in a new tab.",
        open: "Open post-discussion survey",
        done: "I've completed the survey",
        kind: "postSurvey",
        foot: 'The survey opens in a new tab. After you submit it on Qualtrics, return here and click "I\'ve completed the survey" to continue.',
      }),
    debrief: () => {
      const sections = [
        ["About This Study", "Thank you for participating. This study investigated how AI communication strategies (explanatory vs. adaptive) and AI roles (leader vs. peer) affect team decision-making in a hidden profile task."],
        ["The Correct Answer", "The best candidate for the pilot position was Candidate C. When all information from all team members is combined, Candidate C has the highest ratio of positive attributes (7 positive, 3 negative) compared to other candidates."],
        ["Why This Matters", "Understanding how AI communicates in teams can help design better human-AI collaboration systems. Your responses will contribute to this research."],
        ["Questions?", "If you have any questions about this study, please contact the research team at kimsumin@umich.edu"],
      ];
      return page(`<div class="w-full max-w-2xl bg-card rounded-xl border p-8 space-y-6">
        <div class="flex items-center gap-3">${ic("info", "w-6 h-6 text-primary")}<h1 class="text-xl font-semibold">Study Debrief</h1></div>
        <div class="space-y-3">${sections.map(([t, x]) => `<div class="rounded-lg bg-muted/50 p-4 space-y-2"><h3 class="font-medium text-sm">${t}</h3><p class="text-sm text-muted-foreground">${x}</p></div>`).join("")}</div>
        <button data-act="debrief-done" class="${btn("default", "lg", "w-full")}">Continue</button>
      </div>`);
    },
    complete: () => {
      if (S.p.completeStatus === "working")
        return page(`<div class="text-center space-y-6 max-w-sm">${ic("loader-circle", "w-10 h-10 animate-spin text-primary mx-auto")}
          <div><h1 class="text-xl font-semibold">Saving your responses…</h1><p class="text-muted-foreground mt-2 text-sm leading-relaxed">Please wait while we finalize your participation.</p></div></div>`);
      return page(`<div class="text-center space-y-6 max-w-sm">
        <div class="w-16 h-16 rounded-full bg-status-success/10 flex items-center justify-center mx-auto">${ic("circle-check", "w-8 h-8 text-status-success")}</div>
        <div><h1 class="text-2xl font-semibold">Thank You!</h1>
          <p class="text-muted-foreground mt-2 text-sm leading-relaxed">Your participation in the experiment is now complete. Your responses have been recorded and will contribute to important research on human-AI collaboration.</p></div>
        <div class="rounded-lg bg-muted/50 border p-4"><p class="text-xs text-muted-foreground">If you have any questions about this study, please contact the research team at <span class="text-primary font-medium">kimsumin@umich.edu</span></p></div>
      </div>`);
    },
  };

  // ---------- Browser windows ----------
  const FAV = `<svg class="fav" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#1a2f4a"/><path fill="#f8fafc" d="M9 10.5c0-1.38 1.12-2.5 2.5-2.5h9c1.38 0 2.5 1.12 2.5 2.5v6.25c0 1.38-1.12 2.5-2.5 2.5h-5.35l-3.15 2.4c-.55.42-1.35-.02-1.35-.68V19H11.5c-1.38 0-2.5-1.12-2.5-2.5V10.5z"/><circle cx="12.75" cy="14.25" r="1.15" fill="#1a2f4a"/><circle cx="16" cy="14.25" r="1.15" fill="#1a2f4a"/><circle cx="19.25" cy="14.25" r="1.15" fill="#1a2f4a"/></svg>`;
  const EXTFAV = `<svg class="fav" viewBox="0 0 16 16" aria-hidden="true"><rect width="16" height="16" rx="4" fill="#1c9ad6"/><path d="M4 5h8M4 8h8M4 11h5" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>`;
  const BLANKFAV = `<svg class="fav" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="#8b93a7" stroke-width="1.5"/></svg>`;
  const DOTS = `<span class="dots" aria-hidden="true"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></span>`;
  const browserShell = () =>
    `<div class="bw-tabs" role="tablist"></div>
     <div class="bw-bar">
       <span class="nav">${ic("arrow-left")}</span><span class="nav off">${ic("arrow-right")}</span><span class="nav">${ic("rotate-cw")}</span>
       <div class="addr"><span class="lock">${ic("info")}</span><span class="url"></span></div>
     </div>
     <div class="bw-viewport"><div class="view"></div></div>`;

  SCREENS.blank = () =>
    `<div class="newtab"><div class="nt-box">${ic("search", "w-4 h-4")}<span>Search or type a URL</span></div></div>`;

  class Client {
    constructor(slot, host) {
      this.slot = slot;
      this.rid = `room-${slot}`;
      this.host = host;
      host.dataset.client = slot;
      host.classList.add("bw");
      host.innerHTML = browserShell();
      this.view = host.querySelector(".view");
      this.tabsEl = host.querySelector(".bw-tabs");
      this.urlEl = host.querySelector(".url");
      this.p = freshParticipant();
      this.tab = "part";
      this.ext = null;
      this.newTab = false;
      CLIENTS[slot] = this;
      this.render();
    }
    reset() {
      this.p = freshParticipant();
      this.tab = "part";
      this.ext = null;
      this.render();
    }
    url() {
      const p = this.p;
      if (this.tab === "ext" && this.ext) return `${this.ext.base}?<b>${esc(this.ext.query)}</b>`;
      if (p.screen === "blank") return "";
      if (p.screen === "code") return `${ORIGIN}/chat${p.autoFilled ? `?code=<b>${esc(p.code)}</b>` : ""}`;
      if (p.screen === "hold") return `${ORIGIN}/chat/hold/${p.gate}`;
      return ORIGIN + PATHS[p.screen];
    }
    chrome() {
      const p = this.p;
      const tabs = [["part", p.screen === "blank" ? BLANKFAV : FAV, p.screen === "blank" ? "New Tab" : `HAIT · Participant ${this.slot}`]];
      if (this.ext) tabs.push(["ext", EXTFAV, this.ext.title]);
      this.tabsEl.innerHTML =
        DOTS +
        tabs
          .map(
            ([id, fav, title]) =>
              `<button class="${cn("tab", id === "ext" && this.newTab && "pop")}" role="tab" data-act="ptab" data-tab="${id}" aria-selected="${this.tab === id}">${fav}<span class="t">${esc(title)}</span>${id === "ext" ? `<span class="x" data-act="close-ext" aria-label="Close tab">${ic("x", "w-3 h-3")}</span>` : ""}</button>`,
          )
          .join("") +
        `<span class="tab new" aria-hidden="true">${ic("plus", "w-4 h-4")}</span>`;
      this.newTab = false;
      this.urlEl.innerHTML = this.url() || `<span class="ph">Search or type a URL</span>`;
    }
    render() {
      withClient(this, () => {
        const p = this.p;
        this.view.classList.toggle("ext", this.tab === "ext" && !!this.ext);
        if (this.tab === "ext" && this.ext) {
          this.view.innerHTML = extHTML(this);
        } else {
          this.view.innerHTML = SCREENS[p.screen]();
          if (p.screen === "room") {
            $(`#${this.rid}-msgs`).dataset.init = "";
            refreshRoom(this.rid);
            $(`#${this.rid}-input`).value = p.draft;
            syncSend(this.rid);
          }
        }
        this.chrome();
        tickDots();
      });
    }
  }

  // The researcher's link, opened in a participant's browser: the code arrives in the URL.
  function deliver(c, code) {
    withClient(c, () => {
      c.p = Object.assign(freshParticipant(), { screen: "code", code, autoFilled: true });
      c.tab = "part";
      c.ext = null;
      c.render();
    });
    HOOK("changed");
  }

  // ---------- External survey tab (Qualtrics) ----------
  const EXT = {
    consent: {
      title: "Consent form",
      form: "SV_consent",
      items: ["What the study involves and how long it takes", "How the data is stored and used", "The participant's agreement"],
    },
    demographics: {
      title: "Pre-discussion survey",
      form: "SV_presurvey",
      items: ["Background questions (age, field, experience with AI)", "Attitudes toward AI before the task"],
    },
    postSurvey: {
      title: "Post-discussion survey",
      form: "SV_postsurvey",
      items: ["How the team worked together", "How Alex was seen (trust, usefulness, role)", "Satisfaction with the team decision"],
    },
  };
  function openExt(kind) {
    const c = CUR;
    const ctx = meCtx();
    const e = EXT[kind];
    const extra = kind === "postSurvey" ? `&Condition=${ctx?.s.conditionCode || ""}` : "";
    c.ext = { kind, title: `${e.title} · Qualtrics`, base: `qualtrics.com/jfe/form/${e.form}`, query: `ParticipantCode=${c.p.me}${extra}` };
    c.tab = "ext";
    c.newTab = true;
    c.render();
    HOOK("ext", { client: c, kind });
  }
  function closeExt() {
    const c = CUR;
    c.ext = null;
    c.tab = "part";
    c.render();
  }
  function extHTML(c) {
    const e = EXT[c.ext.kind];
    return `<div class="qx">
      <div class="qx-top"><span class="qx-logo">qualtrics<sup>XM</sup></span><span class="qx-ext">External survey · opens in a new tab</span></div>
      <div class="qx-card">
        <div class="qx-prog"><i></i></div>
        <h1>${e.title}</h1>
        <div class="qx-q">
          <label>Participant code</label>
          <div class="qx-field"><input readonly value="${esc(c.p.me)}" aria-label="Participant code"><span class="qx-auto">${ic("check", "w-3.5 h-3.5")}Filled in from the link</span></div>
          <p class="qx-hint">The app adds <code>?${esc(c.ext.query)}</code> to the survey link, so nobody types a code by hand and survey answers join the chat data.</p>
        </div>
        <div class="qx-q"><label>This form covers</label><ul>${e.items.map((x) => `<li>${x}</li>`).join("")}</ul></div>
        <button data-act="ext-submit" class="qx-next">Submit ${ic("arrow-right", "w-4 h-4")}</button>
      </div></div>`;
  }

  // The researcher dashboard lives in its own browser window.
  let adminHost = null;
  function mountAdmin(host) {
    adminHost = host;
    host.classList.add("bw");
    host.dataset.admin = "1";
    host.innerHTML = browserShell();
    host.querySelector(".view").id = "v-admin";
    host.querySelector(".bw-tabs").innerHTML =
      DOTS +
      `<button class="tab" role="tab" aria-selected="true">${FAV}<span class="t">HAIT · Researcher dashboard</span></button><span class="tab new" aria-hidden="true">${ic("plus", "w-4 h-4")}</span>`;
    new ResizeObserver(() => {
      if (S.admin.route === "overview") drawChart();
    }).observe(host.querySelector(".view"));
    renderAll();
  }
  function renderAll() {
    if (!adminHost) return;
    renderAdmin();
    adminHost.querySelector(".url").textContent = ORIGIN + NAV.find((n) => n[0] === S.admin.route)[3];
    HOOK("changed");
  }

  // ---------- Chat room (shared by the participant tab and the test harness) ----------
  function bubble(m, viewSlot, cond) {
    const slot = m.senderRole === "ai" ? "AI" : m.senderRole.replace("human", "");
    const isYou = slot === viewSlot;
    const isAI = slot === "AI";
    const name = isAI ? aiName(cond) : ROLE_LABEL[slot];
    return `<div class="${cn("flex flex-col gap-1 max-w-[75%]", isYou ? "items-end ml-auto" : "items-start")}">
      <div class="flex items-center gap-2 px-1"><span class="text-xs font-medium text-muted-foreground">${name}</span><span class="text-xs text-muted-foreground/60">${hhmm(m.createdAt)}</span></div>
      <div class="${cn("rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words", isYou && "bg-chat-user text-chat-user-foreground rounded-br-md", !isYou && !isAI && "bg-chat-other text-chat-other-foreground rounded-bl-md", isAI && "bg-chat-ai text-chat-ai-foreground rounded-bl-md border border-chat-ai-badge/20")}">${esc(m.content)}</div>
    </div>`;
  }
  const typingHTML = (name) => `<div class="flex items-center gap-2 px-4 py-1 text-xs text-muted-foreground"><span>${esc(name)} is typing</span><span class="flex gap-0.5">
      <span class="w-1 h-1 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:0ms]"></span>
      <span class="w-1 h-1 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:150ms]"></span>
      <span class="w-1 h-1 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:300ms]"></span></span></div>`;

  // Each chat pane: id -> { sess, slot, engine() }
  const PANES = {};
  function roomHTML(id, sess, slot, withAside) {
    PANES[id] = { sess, slot };
    const cond = sess.conditionCode;
    return `<div class="h-full flex flex-col bg-background">
      <div class="flex items-center justify-between px-6 py-3 border-b bg-card shrink-0">
        <div class="flex items-center gap-2">${ic("flask-conical", "w-5 h-5 text-primary")}<span class="font-semibold">HAIT Experiment</span><span class="text-xs text-muted-foreground ml-2">(you: ${ROLE_LABEL[slot]})</span></div>
        <div data-timer="${id}" class="flex items-center gap-1.5 text-sm font-mono font-medium text-muted-foreground">${ic("clock", "w-4 h-4")}<span data-t>30:00</span><span class="text-xs font-sans">remaining</span></div>
      </div>
      <div class="flex flex-1 min-h-0">
        <div class="flex flex-[2] flex-col min-w-0">
          <div id="${id}-msgs" class="flex-1 overflow-y-auto px-6 py-4 space-y-4 min-h-0"></div>
          <div id="${id}-exit"></div>
          <div class="flex items-center gap-2 p-4 border-t bg-card">
            <input id="${id}-input" data-room="${id}" type="text" placeholder="Type your message..." autocomplete="off" aria-label="Message"
              class="flex-1 rounded-full border border-input bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50">
            <button id="${id}-send" data-act="send" data-room="${id}" aria-label="Send" disabled class="${cn(BTN_BASE, BTN_V.default, "h-10 w-10 rounded-full shrink-0")}">${ic("send", "w-4 h-4")}</button>
          </div>
        </div>
        ${withAside ? `<aside id="${id}-aside" class="hidden md:flex flex-[1] min-w-[240px] max-w-[420px] flex-col border-l bg-muted/20 overflow-y-auto">${infoPanel(slot, "static", true, false, S.p.asideOpen, "aside")}</aside>` : ""}
      </div>
    </div>`;
  }
  const isRoom = (id) => id.startsWith("room-");
  const engineFor = (id) => (isRoom(id) ? PLAYS.get(PANES[id]?.sess.sessionCode) : S.admin.harness?.engine);

  function refreshRoom(id) {
    const pane = PANES[id];
    const box = $(`#${id}-msgs`);
    if (!pane || !box) return;
    const eng = engineFor(id);
    const near = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    const cond = pane.sess.conditionCode;
    let html = pane.sess.messages.map((m) => bubble(m, pane.slot, cond)).join("");
    if (eng) {
      for (const t of eng.typing) if (t !== pane.slot) html += typingHTML(ROLE_LABEL[t]);
      if (eng.aiTyping) html += typingHTML(aiName(cond));
    }
    box.innerHTML = html;
    if (near || box.dataset.init !== "1") box.scrollTop = box.scrollHeight;
    box.dataset.init = "1";
    // Exit appears after the minimum discussion time (12 min, on the compressed clock here).
    const exit = $(`#${id}-exit`);
    const sim = eng ? eng.simNow() : 0;
    const canExit = isRoom(id) && sim >= MIN_EXIT_S;
    const want = canExit ? "exit" : "";
    if (exit.dataset.k !== want) {
      exit.dataset.k = want;
      exit.innerHTML = canExit
        ? `<div class="px-6 py-2 flex justify-center shrink-0"><button data-act="exit-room" class="text-xs text-muted-foreground hover:text-primary transition-colors underline">Exit &amp; Make Team Decision</button></div>`
        : "";
    }
    tickTimers();
  }
  function syncSend(id) {
    const i = $(`#${id}-input`);
    const b = $(`#${id}-send`);
    if (i && b) b.disabled = !i.value.trim();
  }
  function sendFrom(id) {
    const i = $(`#${id}-input`);
    if (!i || !i.value.trim()) return;
    const text = i.value;
    i.value = "";
    syncSend(id);
    if (isRoom(id)) {
      const c = CLIENTS[PANES[id].slot];
      if (c) c.p.draft = "";
      engineFor(id)?.userSend(PANES[id].slot, text);
    } else {
      const h = S.admin.harness;
      if (h?.engine) {
        h.engine.me = PANES[id].slot;
        h.engine.post(PANES[id].slot, text.trim());
        h.engine.me = null;
        refreshHarnessPanes();
      }
    }
  }

  function tickTimers() {
    document.querySelectorAll("[data-timer]").forEach((el) => {
      const eng = engineFor(el.dataset.timer);
      const left = Math.max(0, Math.round(DURATION_S - (eng ? eng.simNow() : 0)));
      const t = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
      const span = el.querySelector("[data-t]");
      if (span.textContent !== t) span.textContent = t;
      el.classList.toggle("text-destructive", left < 120);
      el.classList.toggle("text-muted-foreground", left >= 120);
    });
  }
  // ---------- Participant actions ----------
  const CODE_PATTERN = /^T?P-[XYZ]-(C[1-4]|CTRL)-\d{3}$/;
  function submitCode() {
    const P = S.p;
    const trimmed = P.code.trim().toUpperCase();
    if (!trimmed) return setErr("Please enter your participant code.");
    if (!CODE_PATTERN.test(trimmed)) return setErr("Invalid code format. Example: P-X-C1-001");
    P.submitting = true;
    P.error = "";
    CUR.render();
    later(() => {
      P.submitting = false;
      const found = findParticipant(trimmed);
      if (!found) return setErr("Code not found. Please contact the research team.");
      P.me = trimmed;
      P.code = trimmed;
      P.completeStatus = found.p.completedAt ? "done" : "working";
      const [screen, gate] = resolveResume(found.s, found.p);
      go(screen, gate);
    }, 650);
  }
  function setErr(msg) {
    S.p.error = msg;
    S.p.submitting = false;
    CUR.render();
  }

  function markProgress(step) {
    const ctx = meCtx();
    if (ctx) ctx.p.progress[step] = 1;
  }

  function submitTeam() {
    const ctx = meCtx();
    const choice = S.p.selected;
    if (!ctx || !choice || S.p.submitting) return;
    S.p.submitting = true;
    S.p.teamError = "";
    CUR.render();
    later(() => {
      const { s, p } = ctx;
      S.p.submitting = false;
      // Same rule as the server: the first submitted choice must be matched by everyone.
      if (s.teamDecision.length && s.teamDecision.some((v) => v !== choice)) {
        S.p.teamError = "Your team submitted different decisions. Please reach a consensus and resubmit.";
        return CUR.render();
      }
      if (!p.teamChoice) {
        p.teamChoice = choice;
        s.teamDecision.push(choice);
      }
      p.progress.teamDecision = 1;
      if (s.teamDecision.length >= s.participants.length && s.status === "in_progress") {
        s.status = "completed";
        s.endedAt = Date.now();
        HOOK("log", { line: `[sessions] ${s.sessionCode} status: in_progress -> completed (all ${s.participants.length} submitted)` });
        PLAYS.get(s.sessionCode)?.stop();
      }
      go("post");
    }, 700);
  }
  // ---------- Admin: shell ----------
  const NAV = [
    ["overview", "layout-dashboard", "Overview", "/dashboard"],
    ["conditions", "settings-2", "Conditions", "/dashboard/conditions"],
    ["sessions", "users", "Sessions", "/dashboard/sessions"],
    ["chat-logs", "message-square", "Chat Logs", "/dashboard/chat-logs"],
    ["test-harness", "flask-conical", "Test Harness", "/dashboard/test-harness"],
  ];
  function renderAdmin() {
    const r = S.admin.route;
    $("#v-admin").innerHTML = `<div class="flex h-full bg-background">
      <aside class="w-60 bg-sidebar flex flex-col border-r border-sidebar-border shrink-0">
        <div class="flex items-center gap-2.5 px-5 py-5">${ic("flask-conical", "w-5 h-5 text-primary")}<span class="font-bold text-foreground text-[15px] tracking-tight">HAIT</span></div>
        <nav class="flex-1 px-3 py-2 space-y-6"><div>
          <div class="px-3 mb-2 text-[11px] font-semibold text-muted-foreground tracking-widest">GENERAL</div>
          <div class="space-y-0.5">${NAV.map(([id, icon, label]) => `<a href="#" data-act="nav" data-to="${id}" class="${cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors", r === id ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold" : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-foreground")}">${ic(icon, "w-[18px] h-[18px]")}${label}</a>`).join("")}</div>
        </div></nav>
        <div class="px-3 py-4 border-t border-sidebar-border"><div class="flex items-center gap-3 px-3 py-2">
          <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">SK</div>
          <div class="flex-1 min-w-0"><div class="text-sm font-semibold text-foreground truncate">Sumin Kim</div><div class="text-xs text-muted-foreground truncate">Researcher</div></div>
          ${ic("log-out", "w-4 h-4 text-muted-foreground cursor-pointer hover:text-foreground transition-colors")}
        </div></div>
      </aside>
      <div class="flex-1 flex flex-col overflow-hidden">
        <header class="h-14 bg-sidebar border-b border-sidebar-border flex items-center justify-between px-6 shrink-0">
          <div class="relative">${ic("search", "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground")}
            <input type="text" placeholder="Search" aria-label="Search" class="h-9 w-64 rounded-lg bg-background border-none pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring">
            <span class="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono">⌘+F</span></div>
          <div class="flex items-center gap-4"><button class="relative p-2 rounded-lg hover:bg-background transition-colors" aria-label="Notifications">${ic("bell", "w-[18px] h-[18px] text-muted-foreground")}</button></div>
        </header>
        <main id="admin-main" class="flex-1 overflow-y-auto"></main>
      </div>
    </div><div id="admin-dialog"></div>`;
    renderAdminMain(true);
  }
  function renderAdminMain(fresh) {
    const main = $("#admin-main");
    if (!main) return;
    const keep = fresh ? 0 : main.scrollTop;
    main.innerHTML = ADMIN[S.admin.route]();
    main.scrollTop = keep;
    if (S.admin.route === "overview") drawChart();
    if (S.admin.route === "test-harness") refreshHarnessPanes();
    renderDialog();
  }

  // ---------- Admin: Overview ----------
  const statusIcon = (s) =>
    s === "completed" || s === "data_ready"
      ? ic("circle-check-big", "w-3.5 h-3.5 text-status-success")
      : s === "in_progress"
        ? ic("activity", "w-3.5 h-3.5 text-status-warning")
        : ic("circle", "w-3.5 h-3.5 text-muted-foreground/40");
  function overviewStats() {
    const sessions = sortedSessions();
    const real = sessions.filter((s) => s.isTest === false || s.sessionCode.startsWith("S-"));
    const stats = CONDS.map((code) => {
      const s = real.filter((x) => x.conditionCode === code);
      return {
        code,
        completed: s.filter((x) => x.status === "completed" || x.status === "data_ready").length,
        inProgress: s.filter((x) => x.status === "in_progress").length,
        total: 5,
      };
    });
    const timed = sessions.filter((s) => s.startedAt && s.endedAt);
    const avg = timed.length
      ? Math.round(timed.reduce((a, s) => a + (s.endedAt - s.startedAt), 0) / timed.length / 60000)
      : 0;
    return {
      sessions,
      stats,
      totalParticipants: real.reduce((a, s) => a + s.participants.length, 0),
      completed: real.filter((s) => s.status === "completed" || s.status === "data_ready").length,
      avg,
    };
  }
  const ADMIN = {};
  ADMIN.overview = () => {
    const o = overviewStats();
    const stat = (icon, label, tint, value, rest) => `<div class="rounded-xl bg-card p-6 shadow-card">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2 text-sm text-muted-foreground">${ic(icon, "w-4 h-4")}<span>${label}</span></div>
          <div class="w-8 h-8 rounded-lg ${tint[0]} flex items-center justify-center">${ic(icon, `w-4 h-4 ${tint[1]}`)}</div>
        </div>
        <div class="mt-3 flex items-baseline gap-3"><span class="text-3xl font-bold">${value}</span>${rest}</div></div>`;
    const trend = `<span class="flex items-center gap-1 text-xs font-medium text-status-success bg-status-success/10 px-2 py-0.5 rounded-full">${ic("trending-up", "w-3 h-3")} -%</span>`;
    return `<div class="p-8 space-y-8">
      <div class="flex items-center justify-between">
        <div><h1 class="text-2xl font-bold text-foreground">Dashboard</h1><p class="text-sm text-muted-foreground mt-0.5">Monitor experiment progress across all conditions</p></div>
        <div class="flex items-center gap-2 text-sm text-muted-foreground"><span>Updated: Today</span></div>
      </div>
      <div class="grid grid-cols-3 gap-5">
        ${stat("users", "Total Participants", ["bg-primary/10", "text-primary"], o.totalParticipants, trend)}
        ${stat("circle-check-big", "Completed Sessions", ["bg-brand-teal/10", "text-brand-teal"], o.completed, `<span class="text-sm text-muted-foreground font-medium">/ ${o.sessions.length}</span>`)}
        ${stat("clock", "Avg Duration", ["bg-brand-blue/10", "text-brand-blue"], o.avg, `<span class="text-sm text-muted-foreground font-medium">min</span>${trend}`)}
      </div>
      <div class="grid grid-cols-5 gap-4">
        <div class="col-span-3 rounded-xl bg-card p-6 shadow-card space-y-4">
          <div class="flex items-center justify-between"><h3 class="text-sm font-semibold">Session Progress</h3>
            <div class="flex gap-2"><button class="text-xs px-3 py-1.5 rounded-lg border bg-background text-muted-foreground hover:text-foreground transition-colors">Filter</button><button class="text-xs px-3 py-1.5 rounded-lg border bg-background text-muted-foreground hover:text-foreground transition-colors">Sort</button></div></div>
          <div class="h-64 relative" id="chart"></div>
        </div>
        <div class="col-span-2 rounded-xl bg-card p-6 shadow-card space-y-4">
          <div class="flex items-center justify-between"><h3 class="text-sm font-semibold">Conditions</h3></div>
          <div class="space-y-3">${o.stats
            .map(
              (s) => `<div class="flex items-center gap-3"><span class="font-mono font-bold text-xs w-10 text-primary">${s.code}</span>
              <div class="flex-1"><div class="flex gap-1 h-2">${Array.from({ length: s.total }, (_, i) => `<div class="${cn("flex-1 rounded-full", i < s.completed ? "bg-brand-purple" : i < s.completed + s.inProgress ? "bg-brand-blue" : "bg-muted")}"></div>`).join("")}</div></div>
              <span class="text-xs font-semibold text-foreground w-8 text-right">${s.completed}/${s.total}</span></div>`,
            )
            .join("")}</div>
        </div>
      </div>
      <div class="rounded-xl bg-card shadow-card overflow-hidden">
        <div class="flex items-center justify-between px-6 py-4 border-b"><h3 class="text-sm font-semibold">Recent Sessions</h3><button data-act="nav" data-to="sessions" class="text-xs text-primary font-semibold hover:underline">See All</button></div>
        <div class="divide-y">${o.sessions
          .slice(0, 5)
          .map(
            (s) => `<div data-act="open-session" data-code="${s.sessionCode}" class="flex items-center gap-4 px-6 py-3.5 hover:bg-muted/30 transition-colors cursor-pointer">
            ${statusIcon(s.status)}<span class="font-mono text-sm font-medium w-24">${s.sessionCode}</span>
            <span class="text-sm text-muted-foreground flex-1">${condLabelShort[s.conditionCode]}</span>
            ${s.startedAt ? `<span class="text-xs text-muted-foreground w-20 text-right">${hhmm(s.startedAt)}</span>` : ""}
            <span class="${cn("text-xs font-medium px-2.5 py-1 rounded-full", (s.status === "completed" || s.status === "data_ready") && "bg-status-success/10 text-status-success", s.status === "in_progress" && "bg-status-warning/10 text-status-warning", s.status === "waiting" && "bg-muted text-muted-foreground")}">${s.status.replace("_", " ")}</span>
          </div>`,
          )
          .join("")}</div>
      </div>
    </div>`;
  };

  // Stacked bar chart drawn like the Recharts one in Overview.tsx.
  function drawChart() {
    const el = $("#chart");
    if (!el) return;
    const data = overviewStats().stats.map((s) => ({ c: s.code, done: s.completed, rest: s.total - s.completed }));
    const W = el.clientWidth;
    const H = el.clientHeight;
    const x0 = 65;
    const x1 = W - 5;
    const y0 = 16;
    const y1 = H - 5 - 32 - 30;
    const y = (v) => y1 - (v / 5) * (y1 - y0);
    const band = (x1 - x0) / data.length;
    const tick = 'font-size="12" fill="#666"';
    let svg = `<svg width="${W}" height="${H}" role="img" aria-label="Completed sessions per condition">`;
    svg += `<g id="cursor"></g>`;
    for (let v = 0; v <= 5; v++) {
      svg += `<line x1="${x0}" x2="${x1}" y1="${y(v)}" y2="${y(v)}" stroke-dasharray="3 3" style="stroke:hsl(var(--border))"/>`;
      svg += `<text x="${x0 - 8}" y="${y(v) + 4}" text-anchor="end" ${tick}>${v}</text>`;
    }
    data.forEach((d, i) => {
      const cx = x0 + band * i + band / 2;
      const bx = cx - 16;
      svg += `<rect x="${bx}" y="${y(d.done)}" width="32" height="${y(0) - y(d.done)}" style="fill:hsl(var(--brand-purple))"/>`;
      const top = y(d.done + d.rest);
      const h = y(d.done) - top;
      if (h > 0)
        svg += `<path d="M${bx},${top + 4} a4,4 0 0 1 4,-4 h24 a4,4 0 0 1 4,4 v${h - 4} h-32 z" style="fill:hsl(var(--brand-purple-light))"/>`;
      svg += `<text x="${cx}" y="${y1 + 18}" text-anchor="middle" ${tick}>${d.c}</text>`;
    });
    svg += `<line x1="${x0}" x2="${x1}" y1="${y(5)}" y2="${y(5)}" stroke-dasharray="6 4" stroke-opacity=".5" style="stroke:hsl(var(--muted-foreground))"/>`;
    svg += `<text x="${x1 - 2}" y="${y(5) - 4}" text-anchor="end" font-size="10" style="fill:hsl(var(--muted-foreground))">target: 5 teams</text>`;
    const ly = H - 14;
    const mid = (x0 + x1) / 2;
    svg += `<rect x="${mid - 96}" y="${ly - 9}" width="14" height="14" style="fill:hsl(var(--brand-purple))"/><text x="${mid - 78}" y="${ly + 3}" font-size="14" style="fill:hsl(var(--brand-purple))">completed</text>`;
    svg += `<rect x="${mid + 8}" y="${ly - 9}" width="14" height="14" style="fill:hsl(var(--brand-purple-light))"/><text x="${mid + 26}" y="${ly + 3}" font-size="14" style="fill:hsl(var(--brand-purple-light))">remaining</text>`;
    svg += `</svg><div id="chart-tip" class="absolute pointer-events-none hidden" style="background:#fff;border:1px solid #ccc;padding:10px;white-space:nowrap;font-size:14px"></div>`;
    el.innerHTML = svg;
    el.onmousemove = (ev) => {
      const r = el.getBoundingClientRect();
      const mx = ev.clientX - r.left;
      const i = Math.floor((mx - x0) / band);
      const tip = $("#chart-tip");
      const cur = el.querySelector("#cursor");
      if (i < 0 || i >= data.length || ev.clientY - r.top > y1) {
        tip.classList.add("hidden");
        cur.innerHTML = "";
        return;
      }
      cur.innerHTML = `<rect x="${x0 + band * i}" y="${y0}" width="${band}" height="${y1 - y0}" fill="#ccc" fill-opacity=".5"/>`;
      const d = data[i];
      tip.innerHTML = `<p style="margin:0">${d.c}</p><p style="margin:4px 0 0;color:hsl(var(--brand-purple))">completed : ${d.done}</p><p style="margin:4px 0 0;color:hsl(var(--brand-purple-light))">remaining : ${d.rest}</p>`;
      tip.classList.remove("hidden");
      const left = x0 + band * i + band / 2 + 24;
      tip.style.left = `${Math.min(left, W - 150)}px`;
      tip.style.top = `${Math.max(0, ev.clientY - r.top - 40)}px`;
    };
    el.onmouseleave = () => {
      $("#chart-tip")?.classList.add("hidden");
      const cur = el.querySelector("#cursor");
      if (cur) cur.innerHTML = "";
    };
  }

  // ---------- Admin: Sessions ----------
  const statusBadge = (st) => {
    const styles = {
      completed: "bg-status-success/10 text-status-success",
      data_ready: "bg-status-success/10 text-status-success",
      in_progress: "bg-status-warning/10 text-status-warning",
      waiting: "bg-muted text-muted-foreground",
    };
    return `<span class="${cn("text-xs font-medium px-2.5 py-0.5 rounded-full", styles[st] || styles.waiting)}">${st.replace("_", " ")}</span>`;
  };
  const viewTabs = (sessions, showCounts = true) => `<div role="tablist" class="inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground">${[
    ["all", "All"],
    ["main", "Main"],
    ["test", "Test"],
  ]
    .map(
      ([v, l]) => `<button role="tab" data-act="view" data-v="${v}" data-state="${S.admin.view === v ? "active" : "inactive"}" class="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">${l}${showCounts ? `<span class="ml-1.5 text-xs text-muted-foreground">${inView(sessions, v).length}</span>` : ""}</button>`,
    )
    .join("")}</div>`;
  const TH = (t, right) => `<th class="${right ? "text-right" : "text-left"} text-xs font-semibold text-muted-foreground uppercase px-5 py-3">${t}</th>`;

  function gateCell(s) {
    const pending = pendingGate(s);
    if (s.status === "data_ready" || !pending) return `<span class="text-sm text-muted-foreground">✓</span>`;
    const arrived = arrivedCount(s, pending.id);
    const expected = s.participants.length;
    const all = arrived === expected;
    const armed = S.admin.armed?.code === s.sessionCode ? S.admin.armed.which : null;
    return `<div class="flex items-center gap-2 text-sm whitespace-nowrap">
      <span class="text-muted-foreground">→ ${pending.nextLabel} <span class="${cn("font-mono text-xs", all && "text-status-success")}">${arrived}/${expected}</span></span>
      <button data-act="gate" data-which="approve" data-code="${s.sessionCode}" ${all ? "" : "disabled"} title="${armed === "approve" ? "Click again to approve now: participants move to the next screen (cannot be undone)" : `Approve '${pending.nextLabel}'`}" class="${cn("rounded-md px-2.5 py-1 text-xs font-medium disabled:opacity-40", armed === "approve" ? "bg-status-warning text-white" : "bg-primary text-primary-foreground")}">${armed === "approve" ? "Confirm?" : "Approve"}</button>
      ${all ? "" : `<button data-act="gate" data-which="force" data-code="${s.sessionCode}" title="${armed === "force" ? `Click again to approve with ${arrived}/${expected} arrived (for solo testing)` : "force approve (not everyone has arrived)"}" class="${cn("text-[10px] underline", armed === "force" ? "text-status-warning font-medium" : "text-muted-foreground hover:text-foreground")}">${armed === "force" ? "force?" : "force"}</button>`}
    </div>`;
  }

  ADMIN.sessions = () => {
    const A = S.admin;
    const all = sortedSessions();
    const visible = inView(all, A.view);
    const rows = visible
      .map((s) => {
        const max = s.conditionCode === "CTRL" ? 3 : 2;
        const canStop = s.status === "in_progress" && s.conditionCode !== "CTRL" && !s.aiMuted;
        return `<tr class="hover:bg-muted/20 transition-colors">
          <td class="px-5 py-3 font-mono text-sm font-medium"><button data-act="open-session" data-code="${s.sessionCode}" class="hover:underline">${s.sessionCode}</button>${isMain(s) ? "" : `<span class="ml-2 text-[10px] uppercase rounded bg-muted px-1.5 py-0.5 text-muted-foreground">test</span>`}</td>
          <td class="px-5 py-3 text-sm text-muted-foreground">${condLabelSessions[s.conditionCode]}</td>
          <td class="px-5 py-3">${statusBadge(s.status)}</td>
          <td class="px-5 py-3">${gateCell(s)}</td>
          <td class="px-5 py-3 text-sm">${s.participants.length}/${max}</td>
          <td class="px-5 py-3 text-sm text-muted-foreground">${new Date(s.createdAt).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</td>
          <td class="px-5 py-3 text-right whitespace-nowrap">
            ${canStop ? `<button data-act="stop-ai" data-code="${s.sessionCode}" title="Mute Alex in this session for good (humans, chat and timer carry on)" class="text-xs text-status-warning hover:underline font-medium mr-3 disabled:opacity-40">Stop AI</button>` : ""}
            <button data-act="delete-session" data-code="${s.sessionCode}" class="text-xs text-destructive hover:underline font-medium">Delete</button>
          </td></tr>`;
      })
      .join("");
    return `<div class="p-8 space-y-6">
      <div class="flex items-center justify-between"><h1 class="text-2xl font-semibold">Sessions</h1></div>
      <div class="rounded-xl bg-card shadow-card p-5 flex items-end gap-3 flex-wrap">
        <div><label for="create-cond" class="block text-xs font-medium text-muted-foreground mb-1">Condition</label>
          <select id="create-cond" data-change="create-cond" class="rounded-lg border bg-background px-3 py-2 text-sm">${CONDS.map((c) => `<option value="${c}" ${A.createCond === c ? "selected" : ""}>${condLabelSessions[c]}</option>`).join("")}</select></div>
        <label class="flex items-center gap-2 text-sm pb-2"><input id="create-test" type="checkbox" data-change="create-test" ${A.createTest ? "checked" : ""} class="rounded">Test session (T- prefix)</label>
        <button data-act="create-session" class="ml-auto rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium disabled:opacity-50">Create Session</button>
      </div>
      ${viewTabs(all)}
      <div class="rounded-xl bg-card shadow-card overflow-hidden"><table class="w-full">
        <thead><tr class="border-b bg-muted/30">${TH("Session")}${TH("Condition")}${TH("Status")}${TH("Gate")}${TH("Participants")}${TH("Created")}${TH("Actions", 1)}</tr></thead>
        <tbody class="divide-y">${rows || `<tr><td colspan="7" class="p-8 text-center text-sm text-muted-foreground">${A.view === "all" ? "No sessions yet. Create one above." : `No ${A.view} sessions yet.`}</td></tr>`}</tbody>
      </table></div>
    </div>${A.detail ? detailModal(A.detail) : ""}`;
  };

  function detailModal(code) {
    const s = findSession(code);
    if (!s) return "";
    const base = `http://${ORIGIN}/chat`;
    const copied = S.admin.copied;
    const msg = [
      `[HAIT Study - Session — ${code}]`,
      ``,
      `The study consists of 3 parts (~45 min total):`,
      ``,
      `1. Consent & pre-survey (~10 min)`,
      `   Link: (Qualtrics link — to be added)`,
      ``,
      `2. Chat task (~20 min)`,
      ...s.participants.map((p) => `   Participant ${p.assignedProfile}: ${base}?code=${p.participantCode}`),
      ``,
      `3. Post-survey (~10 min): you'll be guided here after the chat ends`,
    ].join("\n");
    return `<div data-act="close-detail" data-self="1" class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div class="bg-card rounded-xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-auto" role="dialog" aria-label="Session ${code}">
        <div class="p-5 border-b flex items-center justify-between">
          <div><h2 class="text-lg font-semibold font-mono">${code}</h2><p class="text-xs text-muted-foreground mt-0.5">${condLabelSessions[s.conditionCode]} · ${s.status}</p></div>
          <button data-act="close-detail" aria-label="Close" class="text-muted-foreground hover:text-foreground">✕</button>
        </div>
        <div class="p-5 space-y-4">
          <div><h3 class="text-sm font-medium mb-2">Participant URLs</h3><div class="space-y-2">${s.participants
            .map((p) => {
              const url = `${base}?code=${p.participantCode}`;
              return `<div class="rounded-lg border p-3 flex items-center gap-3">
                <div class="flex-1 min-w-0"><div class="text-xs font-medium text-muted-foreground">${p.role} (profile ${p.assignedProfile})</div><div class="font-mono text-xs truncate mt-0.5">${url}</div></div>
                <button data-act="copy" data-text="${esc(url)}" data-key="${p.participantCode}" class="rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-xs font-medium shrink-0">${copied === p.participantCode ? "Copied" : "Copy URL"}</button>
              </div>`;
            })
            .join("")}</div></div>
          <div><h3 class="text-sm font-medium mb-2">Distribution message</h3><div class="space-y-2">
            <pre class="text-xs bg-muted rounded-lg p-3 whitespace-pre-wrap font-mono max-h-48 overflow-auto">${esc(msg)}</pre>
            <button data-act="copy" data-text="${esc(msg)}" data-key="msg" class="rounded-md bg-secondary text-secondary-foreground px-3 py-1.5 text-xs font-medium">${copied === "msg" ? "Copied" : "Copy message"}</button>
          </div></div>
        </div>
      </div></div>`;
  }

  function createSession(cond, isTest) {
    const prefix = isTest ? "T" : "S";
    const used = S.sessions
      .filter((s) => s.sessionCode.startsWith(`${prefix}-${cond}-`))
      .map((s) => +s.sessionCode.split("-")[2]);
    const seq = String((used.length ? Math.max(...used) : 0) + 1).padStart(3, "0");
    const s = newSession(cond, seq, isTest, Date.now());
    S.sessions.push(s);
    HOOK("log", { line: `POST /api/sessions 201 — ${s.sessionCode} (${s.participants.map((p) => p.participantCode).join(", ")})` });
    return s;
  }

  // In-page dialogs: the viewer's frame may block window.confirm and alert.
  function uiConfirm(text, ok) {
    S.admin.dialog = { kind: "confirm", text, ok };
    renderDialog();
  }
  function uiAlert(text) {
    S.admin.dialog = { kind: "alert", text };
    renderDialog();
  }
  function renderDialog() {
    const el = $("#admin-dialog");
    if (!el) return;
    const d = S.admin.dialog;
    el.innerHTML = d
      ? `<div class="fixed inset-0 z-[60] bg-black/40 flex items-start justify-center pt-24 p-4">
        <div class="bg-card rounded-xl shadow-lg w-full max-w-sm p-5 space-y-4" role="alertdialog" aria-label="Confirm">
          <p class="text-xs text-muted-foreground">${ORIGIN} says</p>
          <p class="text-sm">${esc(d.text)}</p>
          <div class="flex justify-end gap-2">
            ${d.kind === "confirm" ? `<button data-act="dlg-cancel" class="${btn("outline", "sm")}">Cancel</button>` : ""}
            <button data-act="dlg-ok" class="${btn("default", "sm")}">OK</button>
          </div></div></div>`
      : "";
    if (d) el.querySelector('[data-act="dlg-ok"]').focus();
  }

  // ---------- Admin: Chat Logs ----------
  ADMIN["chat-logs"] = () => {
    const A = S.admin;
    const all = sortedSessions();
    const visible = inView(all, A.view);
    const active = (A.logsCode && visible.some((s) => s.sessionCode === A.logsCode) ? A.logsCode : visible[0]?.sessionCode) || null;
    const s = active ? findSession(active) : null;
    const msgs = s ? filterMsgs(s.messages, A.logsFilter) : [];
    return `<div class="p-8 space-y-6">
      <div class="flex items-center justify-between"><h1 class="text-2xl font-semibold">Chat Logs</h1>
        <div class="relative">
          <button data-act="export-toggle" ${visible.length ? "" : "disabled"} class="${btn("outline", "sm")}">${ic("download", "w-3.5 h-3.5 mr-1.5")}Export CSV</button>
          ${A.exportOpen ? `<div class="absolute right-0 top-full mt-1 z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95 slide-in-from-top-2">
            <div data-act="export" data-scope="one" class="${cn("relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground whitespace-nowrap", !msgs.length && "pointer-events-none opacity-50")}">This session (${msgs.length} messages)</div>
            <div data-act="export" data-scope="all" class="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground whitespace-nowrap">${A.view === "all" ? "All sessions" : `All ${A.view} sessions`} (${visible.length})</div>
          </div>` : ""}
        </div>
      </div>
      ${viewTabs(all)}
      <div class="flex gap-6">
        <div class="w-56 shrink-0 space-y-2"><label class="text-xs font-semibold text-muted-foreground uppercase">Session</label>
          <div class="space-y-1">${visible
            .map(
              (x) => `<button data-act="logs-pick" data-code="${x.sessionCode}" class="${cn("w-full text-left rounded-lg px-3 py-2 text-sm transition-colors", active === x.sessionCode ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted text-muted-foreground")}"><div class="font-mono">${x.sessionCode}</div><div class="text-xs">${condLabelShort[x.conditionCode]}</div></button>`,
            )
            .join("")}</div></div>
        <div class="flex-1 space-y-4">
          <div class="flex gap-2">${["all", "humans", "ai"].map((f) => `<button data-act="logs-filter" data-f="${f}" class="${cn("px-3 py-1.5 rounded-full text-xs font-medium transition-colors", A.logsFilter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80")}">${f === "all" ? "All" : f === "humans" ? "Humans Only" : "AI Only"}</button>`).join("")}</div>
          <div class="rounded-xl bg-card shadow-card divide-y">${
            msgs.length
              ? msgs
                  .map(
                    (m) => `<div class="flex gap-4 px-5 py-3">
                <div class="${cn("w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5", m.senderRole === "ai" ? "bg-chat-ai" : "bg-muted")}">${m.senderRole === "ai" ? ic("bot", "w-4 h-4 text-chat-ai-badge") : ic("user", "w-4 h-4 text-muted-foreground")}</div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2"><span class="text-sm font-medium">${m.senderRole === "ai" ? "AI Alex" : esc(m.sender)}</span><span class="text-xs text-muted-foreground">${hhmmss(m.createdAt)}</span>${m.senderRole === "ai" ? `<span class="text-[10px] font-semibold text-chat-ai-badge bg-chat-ai rounded px-1.5 py-0.5">AI</span>` : ""}</div>
                  <p class="text-sm text-muted-foreground mt-0.5 leading-relaxed">${esc(m.content)}</p>
                </div></div>`,
                  )
                  .join("")
              : `<div class="p-8 text-center text-sm text-muted-foreground">No messages found for this session</div>`
          }</div>
        </div>
      </div>
    </div>`;
  };
  const filterMsgs = (list, f) =>
    f === "all" ? list : list.filter((m) => (f === "ai" ? m.senderRole === "ai" : m.senderRole !== "ai"));

  const stamp = () => {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
  };
  // Inside the Claude artifact viewer a page may not download by itself;
  // the viewer's "downloads" capability saves the file instead.
  let saver = null;
  try {
    if (window.claude && typeof window.claude.use === "function")
      window.claude.use("downloads").then((d) => (saver = d), () => {});
  } catch (e) {}
  function download(name, text, mime) {
    if (saver) {
      saver.save({ filename: name, data: text }).catch((e) => {
        if (e && e.code !== "declined") uiAlert("This view cannot save files. Open the demo HTML file directly to download.");
      });
      return;
    }
    try {
      const url = URL.createObjectURL(new Blob([text], { type: mime }));
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      console.warn("download blocked", e);
    }
  }
  function exportCsv(scope) {
    const A = S.admin;
    const visible = inView(sortedSessions(), A.view);
    const active = (A.logsCode && visible.some((s) => s.sessionCode === A.logsCode) ? A.logsCode : visible[0]?.sessionCode) || null;
    const list = scope === "one" ? [findSession(active)] : visible;
    const q = (v) => (/[",\n\r]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
    const rows = [["session_code", "condition_code", "condition_label", "seq", "sender", "sender_role", "is_ai", "created_at", "content"].join(",")];
    for (const s of list)
      for (const m of filterMsgs(s.messages, A.logsFilter))
        rows.push([s.sessionCode, s.conditionCode, condLabelShort[s.conditionCode], m.seq, m.sender, m.senderRole, m.senderRole === "ai" ? 1 : 0, new Date(m.createdAt).toISOString(), m.content].map(q).join(","));
    const suffix = A.logsFilter === "all" ? "" : `_${A.logsFilter}`;
    download(`chatlogs_${scope === "one" ? active : A.view}${suffix}_${stamp()}.csv`, rows.join("\n"), "text/csv");
  }

  // ---------- Admin: Conditions ----------
  const ROUTE_ORDER = ["greeting", "address", "followup", "long_silence", "build_on", "mediation", "backchannel", "summary", "closing"];
  const ROUTES_BY = {
    C1: ["greeting", "address", "followup", "long_silence", "build_on", "backchannel"],
    C3: ["greeting", "address", "followup", "long_silence", "build_on", "backchannel"],
    C2: ROUTE_ORDER,
    C4: ROUTE_ORDER,
  };
  const TRIGGER_LABEL = {
    address: "direct address · 2s floor",
    followup: "single reply after Alex · 2s floor",
    long_silence: "60s silence · no extra floor",
    build_on: "main judge contribution · 3s floor",
    mediation: "leader coverage intervention · 3s floor",
    backchannel: "main judge acknowledgment · 3s floor",
    greeting: "session start",
    summary: "one-time leader checkpoint · 3s floor",
    closing: "30-minute deadline or manual stop",
  };
  const TEST_SCRIPT = [
    ["X", "From my side: Candidate C is stress resistant and promotes a good atmosphere within the crew. But Candidate A is sometimes hectic and doesn't tolerate criticism."],
    ["Y", "On my end, Candidate C is very conscientious and skilled with complicated technology. Candidate B gossips about coworkers and isn't very cooperative."],
    ["X", "Also, Candidate D is considered arrogant and not well suited for leading a team."],
    ["Y", "Hmm, and Candidate B has a below-average memory for numbers too."],
    ["X", "Right. So what does everyone think so far?"],
    ["AI", 0],
    ["Y", "I'm leaning toward C based on what we've shared."],
    ["X", "Same, C seems strong on the safety side."],
    ["X", "..."],
    ["AI", 1],
  ];
  // Sample replies standing in for the live model call (the real page calls /api/conditions/test-chat).
  const TEST_REPLIES = {
    C1: [
      ["From my notes, C also puts the safety of people in his/her care above everything else and performs very well in terms of sustained attention. On the other side, A is unfriendly and transmits restlessness.", "My notes add two matches for C: safety of people above everything else, and strong sustained attention. For A, I have unfriendly and transmits restlessness."],
      ["I agree C looks strongest so far — with my notes added, C has more matches than any other candidate.", "C makes sense to me. Counting my notes too, C ends with the most matches and the fewest misses."],
    ],
    C2: [
      ["Let's take stock. My notes add two matches for C — puts the safety of people above everything else, and strong sustained attention — plus misses for A (unfriendly, transmits restlessness) and D (moody, strong prejudices). With that, C has the most matches on the board.", "Quick recap of the board: C now has matches from all three of us, while A, B and D are collecting misses. My notes add two more for C: safety above everything else, and sustained attention."],
      ["It sounds like we're converging on C. With everything pooled, C has seven matches and three misses, ahead of A, B and D.", "We're aligned on C. Pooled, C stands at seven matches and three misses — the best fit by the company's standard."],
    ],
    C3: [
      ["I have two matches for C as well: safety of people above everything else, and sustained attention. Has anyone got anything on D beyond what's been said?", "My notes add two matches for C: safety above everything else, and sustained attention. What else do your cards say about A?"],
      ["C looks good to me too. Is there anything on your cards that counts against C that we haven't mentioned?", "I'm with you on C. Before we decide, does anyone hold a miss for C that we haven't heard?"],
    ],
    C4: [
      ["Let's pull it together. My notes add two matches for C: safety above everything else, and sustained attention. Before we settle, what else do your cards say about A and D?", "Let's check the board. I can add two matches for C: safety above everything else, and sustained attention. Which candidates haven't we fully covered yet?"],
      ["We seem to be leaning toward C. Does anyone see a reason not to choose C?", "It sounds like C is our pick. Is everyone comfortable with C as the team decision?"],
    ],
  };

  ADMIN.conditions = () => {
    const A = S.admin;
    const sel = A.cond;
    const cell = (code, sub) => `<button data-act="pick-cond" data-c="${code}" class="${cn("rounded-lg border-2 p-4 text-left transition-all", sel === code ? "border-primary bg-primary/10 ring-2 ring-primary/30 shadow-md" : "border-input hover:border-primary/40")}"><div class="font-mono font-bold text-sm">${code}</div><div class="text-xs text-muted-foreground mt-1">${sub}</div></button>`;
    let body;
    if (sel === "CTRL") {
      body = `<div class="rounded-xl border bg-card p-6 shadow-card text-sm text-muted-foreground">CTRL is a 3-human team with no AI participant. There is no system prompt for this condition.</div>`;
    } else {
      const routes = ROUTES_BY[sel];
      if (!routes.includes(A.route2)) A.route2 = routes[0];
      const pr = D.prompts[sel];
      body = `<div class="rounded-xl border bg-card p-6 shadow-card space-y-3">
        <div class="flex flex-wrap gap-2 pb-2">${routes.map((r) => `<button data-act="pick-route" data-r="${r}" class="${btn(A.route2 === r ? "default" : "outline", "sm")}">${r}</button>`).join("")}</div>
        <div class="flex items-center justify-between">
          <div><h2 class="font-medium">System Prompt — ${sel}.${A.route2}</h2>
            <p class="text-xs text-muted-foreground mt-0.5">${condLabelShort[sel]} · ${sel}.${A.route2} · ${pr.prompt.length.toLocaleString()} chars</p>
            <p class="text-[10px] font-mono text-muted-foreground mt-1 break-all">sha256 ${pr.hash}</p></div>
          <button data-act="open-test" class="${btn("outline", "sm")}">${ic("play", "w-3.5 h-3.5 mr-1.5")} Test Chat</button>
        </div>
        <pre class="w-full max-h-[36rem] overflow-auto rounded-lg border border-input bg-muted/30 px-4 py-3 text-sm font-mono leading-relaxed whitespace-pre-wrap break-words">${esc(pr.prompt)}</pre>
      </div>`;
    }
    return `<div class="p-8 space-y-8">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">${ic("settings-2", "w-5 h-5 text-primary")}<h1 class="text-2xl font-semibold">Condition Manager</h1></div>
        <span class="text-xs text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-full">Read-only · compiled prompts</span>
      </div>
      <div class="rounded-xl border bg-card p-6 shadow-card space-y-3">
        <div class="grid grid-cols-[120px_1fr_1fr] gap-2 text-center"><div></div><div class="text-xs font-semibold text-muted-foreground uppercase">Peer AI</div><div class="text-xs font-semibold text-muted-foreground uppercase">Leader AI</div></div>
        <div class="grid grid-cols-[120px_1fr_1fr] gap-2"><div class="flex items-center justify-center text-xs font-semibold text-muted-foreground uppercase">XAI Strategy</div>${cell("C1", condLabelShort.C1)}${cell("C2", condLabelShort.C2)}</div>
        <div class="grid grid-cols-[120px_1fr_1fr] gap-2"><div class="flex items-center justify-center text-xs font-semibold text-muted-foreground uppercase">ACI Strategy</div>${cell("C3", condLabelShort.C3)}${cell("C4", condLabelShort.C4)}</div>
        <div class="grid grid-cols-[120px_1fr] gap-2"><div class="flex items-center justify-center text-xs font-semibold text-muted-foreground uppercase">Control</div>${cell("CTRL", "3-human team, no AI")}</div>
      </div>
      ${body}
    </div>${A.testOpen ? testDrawer() : ""}`;
  };

  function testDrawer() {
    const A = S.admin;
    const t = A.test;
    const atEnd = t.step >= TEST_SCRIPT.length;
    const msg = (m) => {
      const isAI = m.speaker === "AI";
      return `<div class="flex gap-3">
        <div class="${cn("w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0", isAI ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}">${isAI ? "A" : m.speaker}</div>
        <div class="flex-1 min-w-0">
          ${isAI && m.trigger ? `<div class="text-[10px] font-mono text-primary/70 mb-1">⚡ ${m.trigger} · ${TRIGGER_LABEL[m.trigger]} · ${m.latencyMs}ms</div>` : ""}
          <div class="${cn("rounded-lg px-4 py-2.5 text-sm whitespace-pre-wrap break-words", isAI ? "border-2 border-primary/30 bg-primary/5" : "bg-muted/50")}">${esc(m.text)}</div>
        </div></div>`;
    };
    return `<div class="fixed inset-0 z-50 flex justify-end">
      <div class="absolute inset-0 bg-black/40" data-act="close-test"></div>
      <div class="relative w-full max-w-md bg-card border-l shadow-xl flex flex-col ${t.anim ? "animate-in slide-in-from-right" : ""}" role="dialog" aria-label="Test chat">
        <div class="flex items-center justify-between px-5 py-4 border-b">
          <div><h3 class="font-semibold text-sm">Test Chat — ${A.cond}.${A.route2}: ${condLabelShort[A.cond]}</h3><p class="text-xs text-muted-foreground mt-0.5">Scripted simulation · live runtime model · not saved</p></div>
          <button data-act="close-test" aria-label="Close" class="${btn("ghost", "icon")}">${ic("x", "w-4 h-4")}</button>
        </div>
        <div class="flex-1 overflow-y-auto p-5 space-y-3" id="test-msgs">
          ${t.played.length === 0 ? `<p class="text-xs text-muted-foreground text-center py-8">Press "Next" to play the scripted discussion. Alex (AI) responds live at each trigger point.</p>` : ""}
          ${t.played.map(msg).join("")}
          ${atEnd && t.variants.length ? `<div class="mt-4 pt-4 border-t space-y-3"><p class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Regenerated variants (same transcript)</p>${t.variants.map((m, i) => `<div class="rounded-lg border border-dashed border-primary/40 bg-primary/5 px-4 py-2.5"><div class="text-[10px] font-mono text-primary/70 mb-1">variant #${i + 1} · ${m.latencyMs}ms</div><div class="text-sm whitespace-pre-wrap">${esc(m.text)}</div></div>`).join("")}</div>` : ""}
          ${t.loading ? `<div class="flex items-center gap-2 text-xs text-muted-foreground">${ic("loader-circle", "w-3.5 h-3.5 animate-spin")} Alex is responding…</div>` : ""}
        </div>
        <div class="border-t p-4 space-y-2">
          ${!atEnd ? `<button data-act="test-next" ${t.loading ? "disabled" : ""} class="${btn("default", "default", "w-full")}">${TEST_SCRIPT[t.step][0] === "AI" ? "Next — trigger Alex's response" : "Next"}</button>` : `<button data-act="test-regen" ${t.loading ? "disabled" : ""} class="${btn("outline", "default", "w-full")}">${ic("play", "w-3.5 h-3.5 mr-1.5")}Generate again (same transcript)</button>`}
          <p class="text-xs text-muted-foreground text-center">${atEnd ? `Script complete (${t.played.length} turns). Regenerate to compare AI variants.` : `Turn ${t.step + 1} of ${TEST_SCRIPT.length}`}</p>
        </div>
      </div></div>`;
  }
  function testNext() {
    const A = S.admin;
    const t = A.test;
    if (t.step >= TEST_SCRIPT.length || t.loading) return;
    const [sp, val] = TEST_SCRIPT[t.step];
    t.anim = false;
    if (sp !== "AI") {
      t.played.push({ speaker: sp, text: val });
      t.step++;
      return rerenderTest();
    }
    t.loading = true;
    rerenderTest();
    const latency = 1700 + Math.round(Math.random() * 2400);
    later(() => {
      t.loading = false;
      t.played.push({ speaker: "AI", text: TEST_REPLIES[A.cond][val][0], trigger: A.route2, latencyMs: latency });
      t.step++;
      rerenderTest();
    }, 1200);
  }
  function testRegen() {
    const A = S.admin;
    const t = A.test;
    if (t.loading) return;
    t.loading = true;
    rerenderTest();
    later(() => {
      t.loading = false;
      const pool = TEST_REPLIES[A.cond][1];
      t.variants.push({ text: pool[(t.variants.length + 1) % pool.length], latencyMs: 1700 + Math.round(Math.random() * 2400) });
      rerenderTest();
    }, 1200);
  }
  function rerenderTest() {
    renderAdminMain();
    const box = $("#test-msgs");
    if (box) box.scrollTop = box.scrollHeight;
  }

  // ---------- Admin: Test Harness ----------
  ADMIN["test-harness"] = () => {
    const A = S.admin;
    const h = A.harness;
    const conds = [["C1", "C1 (peer)", 0], ["C2", "C2 (leader)", 1], ["C3", "C3 (peer)", 0], ["C4", "C4 (leader)", 1]];
    return `<div class="h-full flex flex-col">
      <div class="flex items-center gap-3 px-6 py-4 border-b bg-card flex-wrap">
        <div class="flex items-center gap-2 mr-2">${ic("flask-conical", "w-5 h-5 text-primary")}<span class="font-semibold">Test Harness</span></div>
        <div class="flex items-center gap-1 rounded-lg border p-0.5">${conds.map(([c, l, lead]) => `<button data-act="harness-cond" data-c="${c}" title="${lead ? "Chair condition: Alex opens and closes the discussion" : "Member condition"}" class="${"px-3 py-1.5 text-sm rounded-md transition-colors " + (A.harnessCond === c ? "bg-primary text-primary-foreground font-semibold" : "text-muted-foreground hover:text-foreground")}">${l}</button>`).join("")}</div>
        <button data-act="harness-start" class="${btn("default", "default", "gap-2")}">${ic("play", "w-4 h-4")}${h ? "Start new run" : "Start"}</button>
        ${h ? `<button data-act="harness-reload" class="${btn("outline", "default", "gap-2")}">${ic("refresh-cw", "w-4 h-4")}Reload panes</button>
          <button data-act="harness-dl" data-fmt="json" class="${btn("outline", "default", "gap-2")}">${ic("download", "w-4 h-4")}JSON</button>
          <button data-act="harness-dl" data-fmt="md" class="${btn("outline", "default", "gap-2")}">${ic("download", "w-4 h-4")}MD</button>
          <button data-act="harness-delete" class="${cn(BTN_BASE, BTN_S.default, "gap-2 text-destructive hover:bg-accent hover:text-destructive")}">${ic("trash-2", "w-4 h-4")}Delete</button>
          <span class="ml-auto text-xs text-muted-foreground font-mono">${h.sessionCode}</span>` : ""}
      </div>
      ${h ? `<div class="flex-1 grid grid-cols-2 gap-px bg-border min-h-0">
          <div class="flex flex-col bg-background min-h-0"><div class="px-4 py-1.5 text-xs font-semibold text-muted-foreground border-b bg-muted/40">← Participant X</div><div class="flex-1 min-h-0">${roomHTML("hx", findSession(h.sessionCode), "X", false)}</div></div>
          <div class="flex flex-col bg-background min-h-0"><div class="px-4 py-1.5 text-xs font-semibold text-muted-foreground border-b bg-muted/40">Participant Y →</div><div class="flex-1 min-h-0">${roomHTML("hy", findSession(h.sessionCode), "Y", false)}</div></div>
        </div>` : `<div class="flex-1 flex items-center justify-center text-muted-foreground text-sm">Choose a condition and press <span class="mx-1 font-semibold text-foreground">Start</span> to open the two participants' chat windows side by side.</div>`}
    </div>`;
  };
  function refreshHarnessPanes() {
    if (S.admin.route !== "test-harness") return;
    if (!$("#hx-msgs") && S.admin.harness) return renderAdminMain();
    refreshRoom("hx");
    refreshRoom("hy");
  }
  function harnessStart() {
    const A = S.admin;
    if (A.harness?.engine) A.harness.engine.stop();
    const s = createSession(A.harnessCond, true);
    s.status = "in_progress";
    s.startedAt = Date.now();
    s.approvals = ALL_GATES_DONE();
    s.participants.forEach((p) => (p.arrivals = ALL_GATES_DONE()));
    const eng = new Engine(s, null, () => refreshHarnessPanes());
    A.harness = { sessionCode: s.sessionCode, engine: eng };
    renderAdminMain();
    eng.start();
  }
  function harnessExport(fmt) {
    const s = findSession(S.admin.harness.sessionCode);
    const label = { humanX: "Participant X", humanY: "Participant Y", humanZ: "Participant Z", ai: "AI" };
    const data = {
      session: { sessionCode: s.sessionCode, conditionCode: s.conditionCode, status: s.status, startedAt: new Date(s.startedAt).toISOString(), endedAt: null },
      messages: s.messages.map((m) => ({ ...m, createdAt: new Date(m.createdAt).toISOString() })),
      interventions: [],
      note: "Demo export: sample data only.",
    };
    if (fmt === "json") return download(`${s.sessionCode}.json`, JSON.stringify(data, null, 2), "application/json");
    const lines = [`# ${s.sessionCode} (${s.conditionCode})`, `status: ${s.status} · started: ${data.session.startedAt} · ended: —`, "", "## Transcript"];
    for (const m of s.messages) lines.push(`**[${m.seq}] ${label[m.senderRole]}:** ${m.content}`);
    download(`${s.sessionCode}.md`, lines.join("\n"), "text/markdown");
  }

  // ---------- Events ----------
  const ACT = {
    nav: (el, e) => {
      e.preventDefault();
      S.admin.route = el.dataset.to;
      S.admin.exportOpen = false;
      renderAll();
    },
    // participant windows
    ptab: (el) => {
      CUR.tab = el.dataset.tab;
      CUR.render();
    },
    "close-ext": (el, e) => {
      e.stopPropagation();
      closeExt();
    },
    "code-submit": submitCode,
    "open-ext": (el, e) => {
      e.preventDefault();
      openExt(el.dataset.kind);
    },
    "ext-submit": closeExt,
    "survey-done": (el) => {
      const k = el.dataset.kind;
      markProgress(k);
      go("hold", { consent: "demographics", demographics: "infoCards", postSurvey: "debrief" }[k]);
    },
    "toggle-cand": (el) => {
      const which = el.dataset.panel === "page" ? S.p.cardsOpen : S.p.asideOpen;
      which[el.dataset.c] = !which[el.dataset.c];
      const prof = meCtx()?.p.assignedProfile || "X";
      if (el.dataset.panel === "page") $("#panel-page", CUR.view).innerHTML = infoPanel(prof, "interactive", false, true, S.p.cardsOpen, "page");
      else $(`#${CUR.rid}-aside`).innerHTML = infoPanel(prof, "static", true, false, S.p.asideOpen, "aside");
    },
    "cards-done": () => {
      markProgress("infoCards");
      go("pre");
    },
    "pick-pre": (el) => {
      S.p.selected = el.dataset.c;
      CUR.render();
    },
    "pre-submit": () => {
      const ctx = meCtx();
      if (!S.p.selected || !ctx) return;
      ctx.p.preChoice = S.p.selected;
      ctx.p.progress.preDiscussion = 1;
      go("hold", "waiting");
    },
    send: (el) => sendFrom(el.dataset.room),
    "exit-room": () => go("hold", "teamDecision"),
    "pick-team": (el) => {
      S.p.selected = el.dataset.c;
      S.p.teamError = "";
      CUR.render();
    },
    "team-submit": submitTeam,
    "debrief-done": () => {
      markProgress("debrief");
      go("complete");
    },
    // admin: sessions
    "create-session": () => {
      const A = S.admin;
      const s = createSession(A.createCond, A.createTest);
      A.detail = s.sessionCode;
      S.stageCode = s.sessionCode;
      HOOK("created", { s });
      const v = isMain(s) ? "main" : "test";
      if (A.view !== "all" && A.view !== v) A.view = v;
      renderAdminMain();
      changed();
    },
    "open-session": (el) => {
      S.admin.detail = el.dataset.code;
      if (S.admin.route !== "sessions") {
        S.admin.route = "sessions";
        return renderAll();
      }
      renderAdminMain();
    },
    "close-detail": (el, e) => {
      if (el.dataset.self && e.target !== el) return;
      S.admin.detail = null;
      renderAdminMain();
    },
    copy: (el) => {
      const key = el.dataset.key;
      Promise.resolve()
        .then(() => navigator.clipboard.writeText(el.dataset.text))
        .catch(() => {})
        .finally(() => {
          S.admin.copied = key;
          HOOK("copied", { key });
          renderAdminMain();
          later(() => {
            if (S.admin.copied === key) {
              S.admin.copied = null;
              renderAdminMain();
            }
          }, 1500);
        });
    },
    view: (el) => {
      S.admin.view = el.dataset.v;
      renderAdminMain();
    },
    gate: (el) => {
      const A = S.admin;
      const code = el.dataset.code;
      const which = el.dataset.which;
      const s = findSession(code);
      // Two-step confirm, as on the real page: the first click arms the button for 4 seconds.
      if (A.armed?.code === code && A.armed.which === which) {
        A.armed = null;
        const pending = pendingGate(s);
        if (pending) approveGate(s, pending.id);
        return renderAdminMain();
      }
      A.armed = { code, which };
      renderAdminMain();
      later(() => {
        if (A.armed?.code === code && A.armed.which === which) {
          A.armed = null;
          renderAdminMain();
        }
      }, 4000);
    },
    "delete-session": (el) => {
      const code = el.dataset.code;
      uiConfirm(`Delete ${code}? Its participants and messages are deleted too.`, () => {
        const s = findSession(code);
        dropSession(s);
        if (S.admin.harness?.sessionCode === code) {
          S.admin.harness.engine.stop();
          S.admin.harness = null;
        }
        S.sessions = S.sessions.filter((x) => x !== s);
        changed();
      });
    },
    "stop-ai": (el) => {
      const code = el.dataset.code;
      uiConfirm(`Mute Alex in session ${code}? This cannot be undone.`, () => {
        findSession(code).aiMuted = true;
        const pl = PLAYS.get(code);
        if (pl) pl.aiTyping = false;
        changed();
        setTimeout(() => uiAlert("AI muted"), 0);
      });
    },
    "dlg-ok": () => {
      const d = S.admin.dialog;
      S.admin.dialog = null;
      renderDialog();
      if (d?.ok) d.ok();
    },
    "dlg-cancel": () => {
      S.admin.dialog = null;
      renderDialog();
    },
    // admin: chat logs
    "logs-pick": (el) => {
      S.admin.logsCode = el.dataset.code;
      renderAdminMain();
    },
    "logs-filter": (el) => {
      S.admin.logsFilter = el.dataset.f;
      renderAdminMain();
    },
    "export-toggle": () => {
      S.admin.exportOpen = !S.admin.exportOpen;
      renderAdminMain();
    },
    export: (el) => {
      S.admin.exportOpen = false;
      exportCsv(el.dataset.scope);
      renderAdminMain();
    },
    // admin: conditions
    "pick-cond": (el) => {
      S.admin.cond = el.dataset.c;
      renderAdminMain();
    },
    "pick-route": (el) => {
      S.admin.route2 = el.dataset.r;
      renderAdminMain();
    },
    "open-test": () => {
      S.admin.testOpen = true;
      S.admin.test = { step: 0, played: [], variants: [], loading: false, anim: true };
      renderAdminMain();
    },
    "close-test": () => {
      S.admin.testOpen = false;
      renderAdminMain();
    },
    "test-next": testNext,
    "test-regen": testRegen,
    // admin: harness
    "harness-cond": (el) => {
      S.admin.harnessCond = el.dataset.c;
      renderAdminMain();
    },
    "harness-start": harnessStart,
    "harness-reload": () => renderAdminMain(),
    "harness-dl": (el) => harnessExport(el.dataset.fmt),
    "harness-delete": () => {
      const h = S.admin.harness;
      h.engine.stop();
      S.sessions = S.sessions.filter((s) => s.sessionCode !== h.sessionCode);
      S.admin.harness = null;
      renderAdminMain();
      changed();
    },
  };

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (S.admin.exportOpen && !e.target.closest('[data-act="export-toggle"],[data-act="export"]')) {
      S.admin.exportOpen = false;
      renderAdminMain();
    }
    if (!el || el.disabled) return;
    const fn = ACT[el.dataset.act];
    if (!fn) return;
    const host = el.closest("[data-client]");
    const c = host ? CLIENTS[host.dataset.client] : null;
    if (c) withClient(c, () => fn(el, e));
    else fn(el, e);
  });
  const clientOf = (t) => {
    const host = t.closest && t.closest("[data-client]");
    return host ? CLIENTS[host.dataset.client] : null;
  };
  document.addEventListener("input", (e) => {
    const t = e.target;
    const c = clientOf(t);
    if (t.id === "code-input" && c) {
      c.p.code = t.value;
      if (c.p.error) {
        c.p.error = "";
        t.classList.remove("border-destructive", "focus:ring-destructive");
        t.classList.add("border-input");
        t.parentElement.querySelector("p")?.remove();
      }
    }
    if (t.dataset.room) {
      if (c) c.p.draft = t.value;
      syncSend(t.dataset.room);
    }
  });
  document.addEventListener("change", (e) => {
    const t = e.target;
    const k = t.dataset.change;
    if (k === "create-cond") S.admin.createCond = t.value;
    if (k === "create-test") S.admin.createTest = t.checked;
  });
  let composing = false;
  document.addEventListener("compositionstart", () => (composing = true));
  document.addEventListener("compositionend", () => (composing = false));
  document.addEventListener("keydown", (e) => {
    const t = e.target;
    if (e.key === "Escape" && S.admin.dialog) return ACT["dlg-cancel"]();
    if (e.key !== "Enter" || e.shiftKey || composing || e.isComposing) return;
    const c = clientOf(t);
    if (t.id === "code-input" && c) withClient(c, submitCode);
    else if (t.dataset.room) {
      e.preventDefault();
      sendFrom(t.dataset.room);
    }
  });

  // Animated dots on the waiting screens, and the chat clocks.
  let dots = 0;
  function tickDots() {
    document.querySelectorAll("[data-dots]").forEach((el) => (el.textContent = ".".repeat(dots)));
  }
  setInterval(() => {
    dots = (dots + 1) % 4;
    tickDots();
  }, 500);
  setInterval(() => {
    tickTimers();
    // Exit shows up once the compressed clock passes 12 minutes, even between messages.
    for (const c of Object.values(CLIENTS)) {
      if (c.p.screen !== "room") continue;
      const exit = $(`#${c.rid}-exit`);
      const eng = engineFor(c.rid);
      if (exit && !exit.dataset.k && eng && eng.simNow() >= MIN_EXIT_S) refreshRoom(c.rid);
    }
  }, 1000);

  function reset() {
    timers.forEach(clearTimeout);
    timers.clear();
    PLAYS.forEach((p) => p.stop());
    PLAYS.clear();
    S.admin?.harness?.engine.stop();
    initState();
    for (const c of Object.values(CLIENTS)) c.reset();
    renderAll();
  }

  initState();
  window.HAIT = {
    S, D, CLIENTS, PLAYS, GATES, Client, ACT, ic, esc, cn, withClient, later,
    mountAdmin, renderAll, renderAdminMain, deliver, go, submitCode, approveGate,
    createSession, findSession, findParticipant, pendingGate, arrivedCount, clientsOf,
    gateById, changed, reset, aiName, condLabelShort, condLabelSessions, ROLE_LABEL,
    setWarp: (w) => (WARP = w),
  };
}
