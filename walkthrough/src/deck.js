// HAIT walk-through — the presentation around the demo.
// Scenes are plain HTML built here. Keys: Right / Space = next, Left = back, 1-9 = scene.
(() => {
  const A = window.__A;
  const D = window.__DATA__;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fitEl = $("#fit");

  // ---------- Shared pieces ----------
  const ICONS = {
    server: '<rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
    window: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 4v4"/><path d="M2 8h20"/><path d="M6 4v4"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    "fast-forward": '<polygon points="13 19 22 12 13 5 13 19"/><polygon points="2 19 11 12 2 5 2 19"/>',
    pointer: '<path d="M12.586 12.586 19 19"/><path d="M3.688 3.037a.497.497 0 0 0-.651.651l6.5 15.999a.501.501 0 0 0 .947-.062l1.569-6.083a2 2 0 0 1 1.448-1.479l6.124-1.579a.5.5 0 0 0 .063-.947z"/>',
    key: '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>',
    palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
    braces: '<path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>',
    repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  };
  const icon = (name, cls = "") =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">${ICONS[name] || D.icons[name] || ""}</svg>`;

  const GLYPH = {
    React: '<svg viewBox="-12 -12 24 24" fill="none" stroke="#149eca" stroke-width="1.3"><circle r="2.1" fill="#149eca" stroke="none"/><ellipse rx="10.5" ry="4.2"/><ellipse rx="10.5" ry="4.2" transform="rotate(60)"/><ellipse rx="10.5" ry="4.2" transform="rotate(120)"/></svg>',
    Vercel: '<svg viewBox="0 0 24 24"><path d="M12 3.5 22 20.5H2z" fill="#111"/></svg>',
    "Socket.IO": '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#111"/><path d="M13.6 4.8 7.2 12.9h4l-1 6.3 6.6-8.2h-4.1z" fill="#fff"/></svg>',
  };
  const DOT = { Railway: "#7c3aed", MongoDB: "#10aa50", Qualtrics: "#1c9ad6", "Node.js": "#5fa04e", Express: "#444", "LLM API": "#e8a020", Tailwind: "#38bdf8" };
  const chip = (name, cls = "") => `<span class="chip ${cls}">${GLYPH[name] || `<i class="d" style="background:${DOT[name] || "#5548e0"}"></i>`}${name}</span>`;

  const k = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--k")) || 1;
  function resize() {
    document.documentElement.style.setProperty("--k", Math.min(innerWidth / 1920, innerHeight / 1080));
  }
  addEventListener("resize", resize);
  resize();

  // Lift + tilt + glare under the mouse.
  function tilt(el, o = {}) {
    const max = o.max ?? 8;
    const g = document.createElement("div");
    g.className = "glare";
    el.classList.add("tilt");
    el.appendChild(g);
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      el.classList.add("live");
      el.style.transform = `perspective(1200px) rotateX(${(-dy * 2 * max).toFixed(2)}deg) rotateY(${(dx * 2 * max).toFixed(2)}deg) translateY(${o.lift ?? -10}px) scale(${o.scale ?? 1.03})`;
      g.style.background = `radial-gradient(42% 58% at ${(dx + 0.5) * 100}% ${(dy + 0.5) * 100}%, ${o.glare || "rgba(120,105,245,.16)"}, transparent 72%)`;
    });
    el.addEventListener("pointerleave", () => {
      el.classList.remove("live");
      el.style.transform = "";
    });
  }

  // A big bubble that follows the mouse and explains the part under it.
  const bub = $("#cbubble");
  let bubFor = null;
  fitEl.addEventListener("pointermove", (e) => {
    const t = e.target.closest && e.target.closest("[data-tip]");
    if (t !== bubFor) {
      bubFor = t;
      bub.classList.remove("on");
      if (t) {
        bub.innerHTML = `${t.dataset.tipK ? `<b>${t.dataset.tipK}</b>` : ""}${t.dataset.tip}`;
        void bub.offsetWidth;
        bub.classList.add("on");
      }
    }
    if (!t) return;
    const f = fitEl.getBoundingClientRect();
    const s = k();
    let x = (e.clientX - f.left) / s + 20;
    const y = (e.clientY - f.top) / s - bub.offsetHeight - 18;
    if (x + bub.offsetWidth > 1900) x = 1900 - bub.offsetWidth;
    bub.style.setProperty("--x", x + "px");
    bub.style.setProperty("--y", Math.max(8, y) + "px");
  });
  fitEl.addEventListener("pointerleave", () => {
    bubFor = null;
    bub.classList.remove("on");
  });

  // Trait picture for an info card row. It is drawn on the canvas, not inside the
  // browser window, so the window edge never cuts it. It sits beside the row (left side,
  // as in the real app) and may cross the window border; the row text stays readable.
  const peek = $("#peek");
  const peekImg = peek.querySelector("img");
  let peekFor = null;
  const hidePeek = () => {
    peekFor = null;
    peek.classList.remove("on");
  };
  fitEl.addEventListener("pointermove", (e) => {
    const t = e.target.closest && e.target.closest("[data-peek]");
    const id = t ? t.dataset.peek : null;
    if (id !== peekFor) {
      const src = id && window.HAIT && window.HAIT.D.images[id];
      if (!src) return hidePeek();
      peekFor = id;
      peekImg.src = src;
      peek.classList.add("on");
    }
    if (!id) return;
    const f = fitEl.getBoundingClientRect();
    const s = k();
    const w = peek.offsetWidth;
    const h = peek.offsetHeight || w;
    const r = t.getBoundingClientRect();
    const left = (r.left - f.left) / s;
    const top = (r.top - f.top) / s;
    let x = left - w - 16;
    const flip = x < 16;
    if (flip) x = left + r.width / s + 16;
    peek.classList.toggle("flip", flip);
    const y = Math.min(1080 - h - 16, Math.max(16, top + r.height / s / 2 - h / 2));
    peek.style.setProperty("--x", x + "px");
    peek.style.setProperty("--y", y + "px");
  });
  fitEl.addEventListener("pointerleave", hidePeek);
  fitEl.addEventListener("scroll", hidePeek, true);
  window.addEventListener("keydown", hidePeek);

  // Nodes with a "design decision" pop-up: shown on hover, or by the keyboard step.
  function wireNodes(scene, order) {
    const nodes = $$(".node", scene);
    const show = (id) => {
      nodes.forEach((n) => {
        n.classList.toggle("focus", n.dataset.id === id);
        n.classList.toggle("dim", !!id && n.dataset.id !== id);
      });
      $$(".decision", scene).forEach((d) => d.classList.toggle("show", d.dataset.for === id));
      $$("[data-link]", scene).forEach((p) => p.classList.toggle("hot", !!id && p.dataset.link.split(" ").includes(id)));
      const h = $(".hint", scene);
      if (h) h.style.opacity = id && $(`.decision[data-for="${id}"]`, scene) ? 0 : 1;
    };
    nodes.forEach((n) => {
      n.addEventListener("pointerenter", () => show(n.dataset.id));
      n.addEventListener("pointerleave", () => show(scene._stepId || null));
    });
    return (step) => {
      scene._stepId = step > 0 ? order[step - 1] : null;
      show(scene._stepId);
    };
  }
  const decision = (id, title, body, style = "") =>
    `<div class="decision" data-for="${id}" style="${style}"><div class="dh">${icon("bulb")}So I designed it this way</div><h4>${title}</h4>${body}</div>`;

  // ---------- Scene 1: cover ----------
  const cover = {
    id: "sc-cover", name: "HAIT", steps: 1,
    html: () => `<div class="art" style="background-image:url(${A.cover})"></div><div class="sweep"></div>
      <div class="tag"><span class="pill">System walk-through</span><p>How the study platform<br>was designed and built</p></div>`,
  };

  // ---------- Scene 2: the five requirements ----------
  const REQ = [
    ["Full-stack", "A participant app, a server, and a database.",
      `<div class="v-stack"><div><i style="background:var(--sky)"></i>Participant app</div><div><i style="background:var(--indigo)"></i>Server</div><div><i style="background:var(--mint)"></i>Database</div></div>`],
    ["Real-time<br>100% online", "People and the AI chat live in one session, each from a different place.",
      `<div class="v-live"><span>A looks strong to me.</span><span>I have two negatives for A.</span><span>Alex<em></em><em></em><em></em></span></div>`],
    ["Stable", "Works with several participants in a session at the same time.",
      `<div class="v-many">${"<div><i></i><i></i><i></i></div>".repeat(6)}</div>`],
    ["Flexible", "Runs four AI conditions, each with its own prompt.",
      `<div class="v-cond"><s></s><u>Explain</u><u>Ask</u><s>Member</s><b>C1</b><b>C3</b><s>Chair</s><b>C2</b><b>C4</b></div>`],
    ["Reliable with data", "Saves every message and decision correctly for analysis.",
      `<div class="v-rows"><div><b>#1</b>message · humanX<i>✓</i></div><div><b>#2</b>message · humanY<i>✓</i></div><div><b>#3</b>decision · silent<i>✓</i></div><div><b>#4</b>message · ai<i>✓</i></div></div>`],
  ];
  const req = {
    id: "sc-req", name: "The problem", steps: REQ.length,
    html: () => `<div class="head"><div class="kicker">Problem</div><h1 class="h1">Build the system</h1>
        <p class="lead">To run my UX research study, I needed a system that was:</p></div>
      <div class="gal">${REQ.map(([t, p, v], i) => `<div class="gcard" data-i="${i}"><span class="n">0${i + 1} / 05</span><div class="viz">${v}</div><h3>${t}</h3><p>${p}</p></div>`).join("")}</div>
      <div class="dots">${REQ.map(() => "<i></i>").join("")}</div>`,
    init(el) {
      const cards = $$(".gcard", el);
      const dots = $$(".dots i", el);
      const W = 470;
      let pos = 0;
      let act = 0;
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
      const draw = () => {
        pos += (act - pos) * 0.14;
        cards.forEach((c, i) => {
          const d = i - pos;
          const a = Math.abs(d);
          c.style.transform = `translate3d(${d * W * 0.76}px, 0, ${-a * 130}px) rotateY(${clamp(-d, -1, 1) * Math.min(a, 1.4) * 34}deg) scale(${1 - a * 0.045})`;
          c.style.setProperty("--fade", Math.min(a / 2.6, 0.82).toFixed(3));
          c.style.zIndex = 100 - Math.round(a * 10);
        });
        if (el.classList.contains("on")) requestAnimationFrame(draw);
      };
      el._set = (i) => {
        act = i;
        cards.forEach((c, j) => c.classList.toggle("act", j === i));
        dots.forEach((c, j) => c.classList.toggle("on", j === i));
      };
      el._draw = draw;
      cards.forEach((c, i) =>
        c.addEventListener("pointerenter", () => {
          if (Math.abs(i - pos) < 2.2) Deck.setStep(i);
        }),
      );
    },
    enter(el) {
      requestAnimationFrame(el._draw);
    },
    step: (i, el) => el._set(i),
  };

  // ---------- Scene 3a: online, from separate places ----------
  const words = (t) =>
    t.split(" ").map((w, i) => {
      const hl = w.startsWith("*");
      return `<span class="w"><span style="--i:${i}" class="${hl ? "hl" : ""}">${hl ? w.slice(1) : w}</span></span>`;
    }).join("");
  const CAPS = [
    ["*Real-time, online", "Everyone joins from a different place. The chat has to feel live."],
    ["An *admin is needed", "Someone has to open each step and watch the session as it runs."],
    ["*Intuitive UI, no training", "Nobody can be trained in person, so every screen says what to do next."],
  ];
  const MS = 1140 / 975;
  const mp = (x, y) => `left:${(x * MS).toFixed(1)}px;top:${(y * MS).toFixed(1)}px`;
  const P = { X: [87, 363], Y: [870, 216], S: [470, 250], R: [715, 405] };
  const arc = (a, b, bend) => {
    const [x1, y1] = [a[0] * MS, a[1] * MS];
    const [x2, y2] = [b[0] * MS, b[1] * MS];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - bend;
    return `M${x1},${y1} Q${mx},${my} ${x2},${y2}`;
  };
  const map = {
    id: "sc-map", name: "Whole picture · where", steps: 4,
    html: () => `<div class="head"><div class="kicker">Whole picture · 1</div><h1 class="h1" style="font-size:58px">Everyone joins from their own place</h1></div>
      <div class="map" style="left:590px;top:196px;width:1140px;height:713px">
        <svg viewBox="0 0 1140 713"><g fill="#b3acdf">${A.usmap.dots.map(([x, y]) => `<circle cx="${(x * MS).toFixed(1)}" cy="${(y * MS).toFixed(1)}" r="2.4"/>`).join("")}</g>
          <path class="wire" data-step="1" d="${arc(P.X, P.S, 110)}"/><path class="wire" data-step="1" d="${arc(P.S, P.Y, 90)}"/>
          <path class="wire adm" data-step="2" d="${arc(P.S, P.R, -50)}"/></svg>
        <div class="pin in" style="${mp(...P.X)}"><div class="ring"></div><div class="av" style="background-image:url(${A.avX})"></div><div class="say"><em style="background:var(--mint)"></em><em style="background:var(--mint)"></em><em style="background:var(--mint)"></em></div><div class="lbl">Participant X</div></div>
        <div class="pin in" style="${mp(...P.Y)}"><div class="ring"></div><div class="av" style="background-image:url(${A.avY})"></div><div class="say"><em style="background:var(--sky)"></em><em style="background:var(--sky)"></em><em style="background:var(--sky)"></em></div><div class="lbl">Participant Y</div></div>
        <div class="pin srv" data-step="1" style="${mp(...P.S)}" data-tip="One server keeps every session. Each browser holds one live connection to it." data-tip-k="Server"><div class="av" style="pointer-events:auto">${icon("server")}</div><div class="lbl">Server · Alex (AI) lives here</div></div>
        <div class="pin me" data-step="2" style="${mp(...P.R)}"><div class="ring" style="border-color:var(--amber)"></div><div class="av">SK</div><div class="lbl">Researcher (admin)</div></div>
        <div class="onlink" data-step="1" style="${mp(300, 232)}" data-tip="A message sent in one home shows up in the other at once — no page reload." data-tip-k="Socket.IO">${chip("Socket.IO")}</div>
      </div>
      <div class="fade"></div>
      <div class="lower">${CAPS.map(([t, p]) => `<div class="cap"><div class="bar"></div><h2>${words(t)}</h2><p>${p}</p></div>`).join("")}</div>`,
    step(i, el) {
      $$(".lower .cap", el).forEach((c, j) => c.classList.toggle("on", j === i - 1));
    },
  };

  // ---------- Scene 3b: who sees what ----------
  const wf = (x, y, w, h, c = "") => `<i class="wf ${c}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></i>`;
  const mini = (x, y, w, h, title, body, extra = "", cls = "") =>
    `<div class="mini ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" ${extra}><div class="bar"><i></i><i></i><i></i>${title}</div><div class="body">${body}</div></div>`;
  const FLOW = ["Code", "L", "Consent", "L", "Pre-survey", "L", "Info cards", "First choice", "L", "*Discussion", "L", "Team decision", "Post-survey", "L", "Debrief"];
  const whole = {
    id: "sc-whole", name: "Whole picture · who sees what", steps: 4,
    html: () => `<div class="head"><div class="kicker">Whole picture · 2</div><h1 class="h1">Two kinds of screens,<br>one live session</h1></div>
      <svg class="wires">
        <defs><marker id="ah-am" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#e8a020"/></marker></defs>
        <g data-step="1"><path class="w1" d="M436 436 H838"/><path class="w1" d="M810 492 H838"/><path class="w1" d="M1088 464 H1190"/></g>
        <g data-step="2"><path class="w2" marker-end="url(#ah-am)" d="M1184 400 C 1110 296, 860 268, 706 352"/>
          <path class="w3" d="M1700 792 C 1700 720, 1560 660, 1400 624"/><path class="w3" d="M1730 792 C 1740 700, 1720 560, 1716 494"/><path class="w3" d="M1750 792 C 1790 740, 1800 700, 1790 644"/></g>
      </svg>
      <div class="zone" style="left:96px;top:318px" data-step="0"><div class="ztitle">Participants · <b>one step per screen</b></div></div>
      <div data-step="0">
        ${mini(96, 362, 340, 236, "Participant X", wf(152, 26, 36, 36, "v") + wf(110, 76, 120, 11) + wf(85, 96, 170, 8) + wf(60, 122, 220, 64, "w") + wf(80, 150, 180, 22, "p"), `data-tip="A participant sees one step at a time: no menu, nothing to get lost in." data-tip-k="React · participant app"`)}
        ${mini(470, 362, 340, 236, "Participant Y", wf(12, 12, 104, 186, "w") + wf(22, 24, 70, 8) + wf(22, 44, 84, 20, "g") + wf(22, 70, 84, 20, "b") + wf(22, 96, 84, 20, "v") + wf(22, 122, 84, 20, "g") + wf(130, 16, 130, 26, "v") + wf(196, 52, 132, 26, "p") + wf(130, 88, 150, 26, "b") + wf(196, 124, 132, 26, "p") + wf(130, 168, 198, 24, "w"), `data-tip="In the chat room: own information cards on the left, the group chat with Alex on the right." data-tip-k="React · chat room"`)}
        <div class="who" style="left:96px;top:622px"><img src="${A.avX}" alt=""><div>Participant X<small>own home, own browser</small></div></div>
        <div class="who" style="left:470px;top:622px"><img src="${A.avY}" alt=""><div>Participant Y<small>own home, own browser</small></div></div>
        <div style="position:absolute;left:96px;top:712px;display:flex;gap:10px">${chip("React")}</div>
      </div>
      <div data-step="1">
        <div class="srv" style="left:838px;top:404px" data-tip="Node.js, Express and Socket.IO in one process. It keeps the session state and runs Alex." data-tip-k="Railway · server"><h4>Server</h4><p>Session control · chat · Alex (AI)</p></div>
        <div style="position:absolute;left:838px;top:528px;display:flex;gap:10px">${chip("Railway")}</div>
        <div class="who" style="left:838px;top:596px"><img src="${A.avAlex}" alt=""><div>Alex · AI<small>speaks from the server</small></div></div>
        <div class="note" style="left:838px;top:352px">Socket.IO · one live link per browser</div>
      </div>
      <div data-step="2">
        <div class="zone" style="left:1190px;top:318px"><div class="ztitle">Researcher (me) · <b>watches three things</b></div></div>
        ${mini(1190, 362, 400, 262, "Researcher dashboard", wf(0, 0, 74, 236, "v") + wf(12, 16, 50, 9, "p") + wf(12, 40, 50, 7) + wf(12, 56, 50, 7) + wf(12, 72, 50, 7) + wf(90, 16, 120, 12) + wf(90, 44, 92, 44, "w") + wf(192, 44, 92, 44, "w") + wf(294, 44, 92, 44, "w") + wf(90, 102, 296, 122, "w") + [0, 1, 2, 3].map((r) => wf(102, 116 + r * 26, 70, 8) + wf(190, 114 + r * 26, 48, 12, r ? "g" : "b") + wf(330, 113 + r * 26, 44, 14, r ? "" : "p")).join(""), `data-tip="A dense dashboard: create sessions, approve each step, read the chat while it runs." data-tip-k="React · admin dashboard"`)}
        ${mini(1610, 362, 214, 132, "Railway logs", wf(12, 12, 150, 7, "c1") + wf(12, 27, 110, 7) + wf(12, 42, 170, 7) + wf(12, 57, 90, 7, "c2") + wf(12, 72, 140, 7) + wf(12, 87, 120, 7, "c3"), `data-tip="The server prints every AI turn with its reason. I watch it during a session." data-tip-k="Railway · server log"`, "dark")}
        ${mini(1610, 512, 214, 132, "Qualtrics", wf(14, 14, 110, 10) + wf(14, 36, 150, 24, "w") + wf(14, 70, 80, 8) + wf(14, 86, 64, 18, "b"), `data-tip="Consent and surveys live in Qualtrics. The app passes the participant code in the link." data-tip-k="Qualtrics · surveys"`)}
        <div class="who" style="left:1640px;top:800px"><div class="mono-av">SK</div><div>Me<small>researcher</small></div></div>
        <div style="position:absolute;left:1190px;top:644px;display:flex;gap:10px">${chip("React")}${chip("Vercel")}</div>
        <div class="note am" style="left:790px;top:266px">sends the links · approves each step</div>
        <div class="note" style="left:1190px;top:700px;white-space:normal;width:400px;font-weight:600">Same React app on Vercel, two designs:<br>guided for participants, dense for me.</div>
      </div>
      <div class="flow" data-step="3"><div class="t">How one session moves <span><i class="lk" style="display:inline-grid;width:24px;height:24px">${icon("lock")}</i>waits for my approval, so the team moves together</span></div>
        <div class="row">${FLOW.map((f, i) => (f === "L" ? `<i class="ar"></i><i class="lk" style="--i:${i}">${icon("lock")}</i><i class="ar"></i>` : `${i && FLOW[i - 1] !== "L" ? '<i class="ar"></i>' : ""}<span class="st ${f[0] === "*" ? "big" : ""}" style="--i:${i}">${f.replace("*", "")}</span>`)).join("")}</div></div>`,
  };

  // ---------- Scene 4: architecture ----------
  const arch = {
    id: "sc-arch", name: "Architecture", steps: 1, // one stop: the design decisions show on hover only
    html: () => `<div class="head"><div class="kicker">Architecture</div><h1 class="h1">One server in the middle</h1></div>
      <svg class="links"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#5b6d8a"/></marker></defs>
        <path data-link="web server" marker-start="url(#ah)" marker-end="url(#ah)" d="M514 610 H652"/>
        <text data-link="web server" x="583" y="552">HTTP API</text><text data-link="web server" x="583" y="582">Socket.IO</text>
        <path data-link="db server" marker-start="url(#ah)" marker-end="url(#ah)" d="M1208 500 H1282 V400 H1356"/>
        <text data-link="db server" x="1287" y="318" style="font-size:17px">Store / retrieve</text><text data-link="db server" x="1287" y="346" style="font-size:17px">research records</text>
        <path data-link="llm server" marker-start="url(#ah)" marker-end="url(#ah)" d="M1208 690 H1282 V820 H1356"/>
        <text data-link="llm server" x="1287" y="886" style="font-size:17px">Model requests</text><text data-link="llm server" x="1287" y="914" style="font-size:17px">Structured outputs</text>
      </svg>
      <div class="node" data-id="web" style="left:96px;top:455px;width:410px;height:310px"><div class="acard"><div class="t" style="color:#17304f">${icon("window")}Web interface</div><div class="host" style="color:#1f5f8f">Vercel</div><hr><ul><li>Participant screens</li><li>Researcher dashboard</li></ul></div></div>
      <div class="node" data-id="server" style="left:660px;top:330px;width:540px;height:430px"><div class="acard dark"><div class="t"><span style="color:#f5cf5a;display:flex">${icon("server")}</span>Application server</div><div class="host" style="color:#f5cf5a">Railway</div><hr><ul><li>Node.js · Express · Socket.IO</li><li>Session control</li><li>Conversation processing</li><li>Message validation and delivery</li></ul></div></div>
      <div class="node" data-id="db" style="left:1364px;top:250px;width:460px;height:320px"><div class="acard"><div class="t"><span style="color:#157a5b;display:flex">${icon("database")}</span>Database</div><div class="host" style="color:#157a5b">MongoDB Atlas</div><hr><ul><li>Sessions and participants</li><li>Messages and AI processing logs</li></ul></div></div>
      <div class="node" data-id="llm" style="left:1364px;top:650px;width:460px;height:360px"><div class="acard"><div class="t"><span style="color:#1d63b8;display:flex">${icon("braces")}</span>Language model API</div><div class="host" style="color:#1d63b8">via U-M GPT Toolkit</div><hr><ul><li>Interpretation and turn decisions</li><li>Response generation</li><li>Trait verification</li></ul></div></div>
      ${decision("web", "One app, two faces", "<p>Participants get one guided step per screen. The researcher gets a dashboard. Both are the same React app on Vercel.</p>", "left:96px;top:782px;--o:20% 0")}
      ${decision("server", "The server is the single source of truth", "<p>It numbers every message, holds the session state, and decides when Alex speaks. Browsers only show what it sends.</p>", "left:710px;top:776px;--o:50% 0")}
      ${decision("db", "Save the decisions, not only the chat", "<p>Each AI turn is stored with its reason — also when Alex decided to stay silent.</p>", "left:1384px;top:586px;--o:60% 0")}
      ${decision("llm", "The model proposes, the server checks", "<p>Models answer in a fixed structure. Each draft is checked before it is sent, with one rewrite at most.</p>", "left:1384px;top:412px;--o:60% 100%")}
      <div class="hint" style="left:96px;top:250px">${icon("pointer")}Hover a part to see the design decision</div>`,
    init(el) {
      $$(".acard", el).forEach((c) => tilt(c, { glare: c.classList.contains("dark") ? "rgba(255,255,255,.2)" : undefined }));
      el._nodes = wireNodes(el, ["web", "server", "db", "llm"]);
    },
    step: (i, el) => el._nodes(i),
  };

  // ---------- Scene 5a: database ----------
  const CW = 338, CH = 50, CR = 38;
  const COLL = {
    obs: { x: 600, y: 221, title: "ConversationObservation", color: "#e4defc", rows: [["PK", "_id"], ["FK", "sessionId"], ["", "anchorSeq", "= Message.seq"], ["", "speechAct, floor …"]] },
    msg: { x: 1478, y: 221, title: "Message", color: "#c9f2cf", rows: [["PK", "_id"], ["FK", "sessionId", "", 1], ["", "seq", "order in chat", 1], ["", "senderRole", "human / ai"], ["", "content"]] },
    ses: { x: 1039, y: 486, title: "Session", color: "#cfe3fb", rows: [["PK", "_id"], ["", "sessionCode", "T-… test · S-… real", 1], ["", "conditionCode", "C1–C4, CTRL", 1], ["", "status", "where it is now", 1], ["", "aiState"]] },
    par: { x: 600, y: 761, title: "Participant", color: "#fde3b3", rows: [["PK", "_id"], ["FK", "sessionId"], ["", "participantCode", "unique"], ["", "role", "humanX / Y / Z"], ["", "teamDecisionChoice"]] },
    ai: { x: 1478, y: 761, title: "AIIntervention", color: "#fbd5e3", rows: [["PK", "_id"], ["FK", "sessionId"], ["FK", "generateMessageId", "empty if silent"], ["", "turnIndex"], ["", "decision", "speak / silent", 1], ["", "reason", "required", 1]] },
  };
  for (const c of Object.values(COLL)) c.h = CH + c.rows.length * CR;
  const collHTML = (id, c, alert) =>
    `<div class="node" data-id="${id}" style="left:${c.x}px;top:${c.y}px;width:${CW}px;height:${c.h}px"><div class="coll"><div class="ch" style="background:${c.color}">${c.title}</div>${c.rows
      .map(([key, name, note, hot]) => `<div class="cr ${hot ? "hotrow" : ""}"><k class="${key.toLowerCase()}">${key}</k>${key ? `<b>${name}</b>` : name}${note ? `<small>${note}</small>` : ""}</div>`)
      .join("")}</div>${alert ? '<span class="alertdot">!</span>' : ""}</div>`;
  function dbLinks() {
    const { obs: O, msg: M, ses: Se, par: Pa, ai: Ai } = COLL;
    const out = [];
    const seg = (a, b) => out.push(`<path d="M${a[0]},${a[1]} L${b[0]},${b[1]}"/>`);
    // Crow's foot ends: "one", "many", "zeroOne". d points away from the box.
    const end = (p, d, kind) => {
      const n = [-d[1], d[0]];
      const at = (q, s = 0) => [p[0] + d[0] * q + n[0] * s, p[1] + d[1] * q + n[1] * s];
      if (kind === "many") {
        seg(at(16), at(0, -10)); seg(at(16), at(0, 10)); seg(at(22, -9), at(22, 9));
      } else if (kind === "one") {
        seg(at(11, -9), at(11, 9)); seg(at(18, -9), at(18, 9));
      } else {
        seg(at(11, -9), at(11, 9));
        out.push(`<circle cx="${at(25)[0]}" cy="${at(25)[1]}" r="6" fill="#f1effc" stroke="#4b5563" stroke-width="2"/>`);
      }
    };
    const line = (pts, link, dashed) => out.push(`<path data-link="${link}" ${dashed ? 'stroke-dasharray="7 6"' : ""} d="M${pts.map((p) => p.join(",")).join(" L")}"/>`);
    const label = (x, y, t, cls = "", anchor = "middle") => out.push(`<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}" style="text-anchor:${anchor}">${t}</text>`);
    const L = [-1, 0], R = [1, 0], U = [0, -1], Dn = [0, 1];
    const y1 = Se.y + 76, y2 = Se.y + 178;
    line([[Se.x, y1], [O.x + 169, y1], [O.x + 169, O.y + O.h]], "ses obs"); end([Se.x, y1], L, "one"); end([O.x + 169, O.y + O.h], Dn, "many"); label(900, y1 - 12, "1 : N");
    line([[Se.x, y2], [Pa.x + 169, y2], [Pa.x + 169, Pa.y]], "ses par"); end([Se.x, y2], L, "one"); end([Pa.x + 169, Pa.y], U, "many"); label(900, y2 + 28, "1 : 3 people");
    line([[Se.x + CW, y1], [M.x + 90, y1], [M.x + 90, M.y + M.h]], "ses msg"); end([Se.x + CW, y1], R, "one"); end([M.x + 90, M.y + M.h], Dn, "many"); label(1440, y1 - 12, "1 : N");
    line([[Se.x + CW, y2], [Ai.x + 90, y2], [Ai.x + 90, Ai.y]], "ses ai"); end([Se.x + CW, y2], R, "one"); end([Ai.x + 90, Ai.y], U, "many"); label(1440, y2 + 28, "1 : N");
    line([[M.x + 262, M.y + M.h], [M.x + 262, Ai.y]], "msg ai"); end([M.x + 262, M.y + M.h], Dn, "zeroOne"); end([M.x + 262, Ai.y], U, "zeroOne");
    label(M.x + 276, 608, "writes", "", "start"); label(M.x + 276, 630, "only when", "s", "start"); label(M.x + 276, 650, "Alex speaks", "s", "start");
    const yo = O.y + CH + 2.5 * CR;
    line([[O.x + CW, yo], [M.x, yo]], "obs msg", true); end([O.x + CW, yo], R, "zeroOne"); end([M.x, yo], L, "one");
    label(1208, yo - 16, "reads 1 human message"); label(1208, yo + 28, "anchorSeq = seq (matched by number)", "s");
    return out.join("");
  }
  const db = {
    id: "sc-db", name: "Data model", steps: 4,
    html: () => `<div class="head"><div class="kicker">Data model</div><h1 class="h1">Five collections, Session is the hub</h1></div>
      <svg class="links">${dbLinks()}</svg>
      ${Object.entries(COLL).map(([id, c]) => collHTML(id, c, ["ses", "msg", "ai"].includes(id))).join("")}
      <div class="panel">
        <div class="hint" style="left:0;top:8px;width:440px">${icon("pointer")}<span>Hover a collection marked <b style="color:var(--amber)">!</b> to see why it is built this way</span></div>
        ${decision("ses", "Session: one row controls the run", `<ul><li>The code prefix keeps test runs apart from real ones: <code>T-C1-001</code> vs <code>S-C1-001</code>.</li><li><code>conditionCode</code> sets Alex’s role and style for the whole session.</li><li><code>status</code> splits progress: <code>waiting</code> → <code>in_progress</code> → <code>completed</code> → <code>data_ready</code>.</li></ul>`)}
        ${decision("msg", "Message: linked and numbered", `<ul><li>Every message points to its Session.</li><li>The server gives each one a number, <code>seq</code>.</li><li>With both, the whole conversation can be rebuilt later in the exact order.</li></ul>`)}
        ${decision("ai", "AIIntervention: the reason is saved", `<ul><li>One row for every AI turn — when Alex speaks and when Alex stays silent.</li><li><code>reason</code> is required, so each decision can be explained in the analysis.</li></ul>`)}
      </div>
      <div class="legend"><b style="color:#b45309">PK</b>primary key &nbsp;·&nbsp; <b style="color:#2563eb">FK</b>points to another collection<br>Dashed line: matched by number, not by reference</div>`,
    init(el) {
      $$(".coll", el).forEach((c) => tilt(c, { max: 6, scale: 1.04 }));
      el._nodes = wireNodes(el, ["ses", "msg", "ai"]);
    },
    step: (i, el) => el._nodes(i),
  };

  // ---------- Scene 5b: AI dialogue processing ----------
  const rw = (mode, coll, name, field = "") => `<span class="rwc ${coll} ${mode === "R" ? "r" : ""}"><i>${mode === "R" ? "READ" : "WRITE"}</i>${name}${field ? `<u>${field}</u>` : ""}</span>`;
  const PW = 320;
  const PN = {
    hm: { x: 96, y: 285, h: 175, g: 1, t: "Human message", p: "Stored and shown in the group chat", c: rw("W", "msg", "Message", "human") },
    di: { x: 472, y: 285, h: 175, g: 1, t: "Dialogue interpretation", p: "Language model: who is addressed, requests, context", c: rw("R", "msg", "Message") + rw("R", "par", "Participant") + rw("W", "obs", "Observation", "speechAct, floor") },
    ds: { x: 848, y: 285, h: 175, g: 1, t: "Dialogue state update", p: "Program rules: topics and pending requests", c: rw("W", "obs", "Observation", "ledger state") },
    td: { x: 1224, y: 285, h: 175, g: 2, dec: 1, t: "Turn decision and response planning", p: "Rules + language model", c: rw("R", "ses", "Session", "aiState") },
    rp: { x: 1224, y: 790, h: 200, g: 3, t: "Response preparation and validation", p: "Model-written text, checked; one rewrite at most", c: rw("R", "msg", "Message", "transcript") + rw("R", "ses", "Session", "revealStats") },
    ps: { x: 848, y: 790, h: 200, g: 3, dec: 1, t: "Pre-send state check", p: "Still the current turn? Session still active?", c: rw("R", "ses", "Session", "aiState") },
    ad: { x: 472, y: 790, h: 200, g: 4, t: "AI message delivery", p: "Saved and broadcast to the group chat", c: rw("W", "msg", "Message", "ai") + rw("W", "ai", "AIIntervention", "speak") },
    ku: { x: 96, y: 790, h: 200, g: 4, t: "Knowledge and dialogue state update", p: "Disclosed facts and served requests", c: rw("W", "ses", "Session", "revealStats") + rw("W", "msg", "Message", "sharedInfoIds") + rw("W", "obs", "Observation") },
    ie: { x: 284, y: 520, h: 170, g: 1, side: 1, t: "Information extraction", p: "Rule matching; a model checks uncertain trait mentions", c: rw("W", "msg", "Message", "sharedInfoIds") + rw("W", "ses", "Session", "revealStats") },
    wt: { x: 848, y: 572, h: 122, g: 2, t: "Wait", p: "Until the next human message", c: rw("W", "ai", "AIIntervention", "silent") },
    ti: { x: 1590, y: 470, w: 234, h: 290, g: 2, g2: 3, side: 1, t: "Task and condition instructions", p: "Candidate facts · Member / Chair role · Explain / Ask style", c: rw("R", "ses", "Session", "conditionCode") + rw("R", "par", "Participant", "role, profile") },
  };
  const pipe = {
    id: "sc-pipe", name: "AI dialogue processing", steps: 5,
    html: () => {
      const mid = (n) => n.y + n.h / 2;
      const e = (d, g, cls = "") => `<path class="${cls}" data-g="${g}" marker-end="url(#ah2)" d="${d}"/>`;
      const tx = (x, y, t, g, anchor = "start") => `<text x="${x}" y="${y}" data-g="${g}" style="text-anchor:${anchor}">${t}</text>`;
      const { hm, di, ds, td, rp, ps, ad, ku, ie, wt, ti } = PN;
      return `<div class="head"><div class="kicker">AI dialogue processing</div><h1 class="h1">What happens after one message</h1></div>
      <div class="phase">${["All", "Listen", "Decide", "Write and check", "Send and record"].map((t, i) => `<span data-p="${i}">${i ? `<b>${i}</b>` : ""}${t}</span>`).join("")}</div>
      <svg class="links"><defs><marker id="ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="#6b7691"/></marker></defs>
        ${e(`M${hm.x + PW} ${mid(hm)} H${di.x - 4}`, "1")}${e(`M${di.x + PW} ${mid(di)} H${ds.x - 4}`, "1")}${e(`M${ds.x + PW} ${mid(ds)} H${td.x - 4}`, "1 2")}
        ${e(`M${td.x + 240} ${td.y + td.h} V${rp.y - 4}`, "2 3")}${tx(td.x + 252, 640, "Speak", "2 3")}
        ${e(`M${rp.x} ${mid(rp)} H${ps.x + PW + 4}`, "3")}${e(`M${ps.x} ${mid(ps)} H${ad.x + PW + 4}`, "3 4")}${tx(ps.x - 28, mid(ps) - 12, "Send", "3 4", "middle")}
        ${e(`M${ad.x} ${mid(ad)} H${ku.x + PW + 4}`, "4")}
        ${e(`M${ku.x} ${mid(ku)} H56 V${mid(hm)} H${hm.x - 4}`, "4 1")}${tx(66, 632, "Next message", "4 1")}
        ${e(`M${td.x + 60} ${td.y + td.h} V${wt.y + 34} H${wt.x + PW + 4}`, "2")}${tx(td.x + 72, 520, "Do not speak", "2")}
        ${e(`M${rp.x + 28} ${rp.y} V${wt.y + 84} H${wt.x + PW + 4}`, "3")}${tx(rp.x + 16, 752, "Draft or check failed", "3", "end")}
        ${e(`M${ps.x + 80} ${ps.y} V${wt.y + wt.h + 4}`, "3")}${tx(ps.x + 68, 752, "Turn cancelled", "3", "end")}
        ${e(`M${hm.x + 230} ${hm.y + hm.h} V${ie.y - 4}`, "1", "d")}
        ${e(`M${ie.x + PW} ${ie.y + 22} H${ds.x + 60} V${ds.y + ds.h + 4}`, "1", "d")}${tx(ie.x + PW + 16, ie.y + 12, "Some checks arrive later", "1")}
        ${e(`M${ti.x + 117} ${ti.y} V${mid(td)} H${td.x + PW + 4}`, "2", "d")}${tx(ti.x + 20, mid(td) - 12, "Role goal", "2")}
        ${e(`M${ti.x + 117} ${ti.y + ti.h} V${mid(rp)} H${rp.x + PW + 4}`, "3", "d")}
      </svg>
      ${Object.entries(PN).map(([id, n]) => `<div class="node" data-id="${id}" data-g="${n.g}${n.g2 ? " " + n.g2 : ""}" style="left:${n.x}px;top:${n.y}px;width:${n.w || PW}px;height:${n.h}px"><div class="pnode ${n.dec ? "dec" : ""} ${n.side ? "side" : ""}"><h4>${n.t}</h4><p>${n.p}</p><div class="rw">${n.c}</div></div></div>`).join("")}`;
    },
    init(el) {
      $$(".pnode", el).forEach((c) => tilt(c, { max: 5, scale: 1.04, lift: -6 }));
      // The one-stop version has no steps: hovering a box shows its phase instead.
      if (el.id !== "sc-pipe") return;
      $$(".node", el).forEach((n) => {
        n.addEventListener("pointerenter", () => pipe.step(+n.dataset.g.split(" ")[0], el));
        n.addEventListener("pointerleave", () => pipe.step(0, el));
      });
    },
    step(i, el) {
      $$(".phase span", el).forEach((s) => s.classList.toggle("on", +s.dataset.p === i));
      $$(".node", el).forEach((n) => n.classList.toggle("dim", i > 0 && !n.dataset.g.split(" ").includes(String(i))));
      $$("svg.links [data-g]", el).forEach((p) => p.classList.toggle("off", i > 0 && !p.dataset.g.split(" ").includes(String(i))));
    },
  };

  // ---------- Scene 6: the demo (stage.js) ----------
  const demo = {
    id: "sc-demo", name: "Live demo", steps: 1, html: () => "",
    init: (el) => window.STAGE.mount(el),
  };

  // ---------- Scene 7: what I would change ----------
  const change = {
    id: "sc-change", name: "What I would change", steps: 2,
    html: () => `<div class="head"><div class="kicker">Looking back</div><h1 class="h1">What I would change</h1></div>
      <div class="how">
        <div class="lab">What I did</div>
        <div class="stp"><b>1</b><div><h4>I designed it myself first</h4><p>The first design, the API, and a basic skeleton.</p></div></div>
        <div class="stp"><b>2</b><div><h4>Then I wrote it down for the AI</h4><p>The stack and the purpose of the system, defined in <span class="mono" style="font-size:.9em">CLAUDE.md</span>.</p></div></div>
        <div class="stp"><b>3</b><div><h4>Then I built fast</h4><p>With clear rules in place, building with an AI coding tool went quickly.</p></div></div>
      </div>
      <div class="next" data-step="1"><div class="lab">If I built it again</div><div class="cards">
        <div class="ccard"><div class="ico" style="background:var(--indigo)">${icon("key")}</div><h3>Add Auth</h3><p>Sign-in for the dashboard, to manage who has admin access.</p>
          <div class="viz">${wf(70, 26, 110, 12, "w")}${wf(70, 50, 110, 26, "w")}${wf(70, 84, 110, 26, "w")}${wf(70, 118, 110, 22, "p")}<i class="wf p" style="left:24px;top:56px;width:30px;height:30px;border-radius:50%;opacity:.25"></i></div></div>
        <div class="ccard"><div class="ico" style="background:#1f9d77">${icon("layout-dashboard")}</div><h3>A stronger dashboard</h3><p>The key data of a session visible right away, without opening logs.</p>
          <div class="viz">${wf(16, 16, 66, 44, "w")}${wf(92, 16, 66, 44, "w")}${wf(168, 16, 66, 44, "w")}${wf(26, 28, 30, 8, "g")}${wf(102, 28, 30, 8, "b")}${wf(178, 28, 30, 8, "v")}<svg viewBox="0 0 250 150" style="position:absolute;inset:0;width:100%;height:100%"><path d="M16 130 L60 104 L100 116 L150 84 L196 94 L236 72" fill="none" stroke="#1f9d77" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>
        <div class="ccard"><div class="ico" style="background:#d9608f">${icon("palette")}</div><h3>More refined design</h3><p>A deliberate color system and more polish on every screen.</p>
          <div class="viz"><div style="position:absolute;left:18px;top:22px;font:900 54px/1 Inter;letter-spacing:-.04em;color:var(--ink)">Aa</div>${["#5548e0", "#8b7cf6", "#57c9a4", "#5aa6ee", "#e8a020", "#e879a6"].map((c, i) => `<i class="wf" style="left:${18 + i * 36}px;top:98px;width:28px;height:28px;border-radius:9px;background:${c}"></i>`).join("")}</div></div>
      </div></div>`,
    init(el) {
      $$(".ccard", el).forEach((c) => tilt(c));
    },
  };

  // ---------- Navigation ----------
  // The video path comes first: the demo early, then the data model, then one stop each for the
  // architecture and the pipeline. The scenes after "change" are extra detail, kept for questions.
  const pipeOne = { ...pipe, steps: 1 };
  const pipeSteps = { ...pipe, id: "sc-pipe-steps", name: "AI dialogue processing, step by step" };
  const SCENES = [cover, req, demo, db, arch, pipeOne, change, map, whole, pipeSteps];
  const MAIN = SCENES.indexOf(change) + 1;
  const DEMO = SCENES.indexOf(demo);
  let si = -1;
  let st = 0;
  const els = SCENES.map((sc) => {
    const el = document.createElement("section");
    el.className = "scene";
    el.id = sc.id;
    el.innerHTML = sc.id === "sc-demo" ? "" : `<div class="inner">${sc.html()}</div>`;
    fitEl.insertBefore(el, $("#hud"));
    return el;
  });
  const hash = () => history.replaceState(null, "", `#${si + 1}.${si === DEMO ? window.STAGE.beat : st}`);
  const UIx = { chip, icon, tilt, k, hash };
  window.UI = UIx;

  function applyStep() {
    const sc = SCENES[si];
    const el = els[si];
    el.dataset.s = st;
    $$("[data-step]", el).forEach((x) => x.classList.toggle("in", +x.dataset.step <= st));
    if (sc.step) sc.step(st, el);
    hash();
  }
  function show(i, step = 0, back = false) {
    if (i < 0 || i >= SCENES.length) return;
    if (si === DEMO && i !== DEMO) window.STAGE.leave();
    const first = si !== i;
    si = i;
    st = Math.min(step, SCENES[i].steps - 1);
    els.forEach((e, j) => e.classList.toggle("on", j === i));
    fitEl.classList.toggle("in-demo", i === DEMO);
    $("#hud i").style.width = `${Math.min(1, (i + 1) / MAIN) * 100}%`;
    const no = i < MAIN ? String(i + 1).padStart(2, "0") : "+" + (i + 1 - MAIN);
    $("#chapter").innerHTML = i === 0 || i === DEMO ? "" : `<b>${no}</b>${SCENES[i].name}`;
    if (i === DEMO) {
      if (window.STAGE.started && back) window.STAGE.resume();
      else window.STAGE.enter(step, step > 0);
      window.STAGE.started = true;
      return hash();
    }
    if (first && SCENES[i].enter) SCENES[i].enter(els[i]);
    applyStep();
  }
  function next() {
    if (si === DEMO) {
      if (!window.STAGE.next()) show(si + 1);
      return;
    }
    if (st < SCENES[si].steps - 1) {
      st++;
      applyStep();
    } else show(si + 1);
  }
  function prev() {
    if (si === DEMO) {
      if (!window.STAGE.prev()) show(si - 1, 99, true);
      return;
    }
    if (st > 0) {
      st--;
      applyStep();
    } else show(si - 1, 99, true);
  }
  const Deck = {
    setStep(i) {
      if (i === st) return;
      st = i;
      applyStep();
    },
    start() {
      SCENES.forEach((sc, i) => sc.init && sc.init(els[i]));
      const m = /^#(\d+)(?:\.(\d+))?$/.exec(location.hash);
      show(m ? Math.min(+m[1] - 1, SCENES.length - 1) : 0, m && m[2] ? +m[2] : 0);
    },
    next, prev, show,
  };
  window.DECK = Deck;

  document.addEventListener("keydown", (e) => {
    const t = e.target;
    if (t.matches && t.matches("input, textarea, select, [contenteditable]")) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key;
    if (key === "ArrowRight" || key === " " || key === "PageDown") {
      e.preventDefault();
      next();
    } else if (key === "ArrowLeft" || key === "PageUp") {
      e.preventDefault();
      prev();
    } else if (/^[1-9]$/.test(key)) show(+key - 1);
    else if (key === "h" || key === "H") fitEl.classList.toggle("nohud");
    else if (key === "?" || key === "/") fitEl.classList.toggle("help");
    else if (si === DEMO) window.STAGE.key(e);
  });
  // A clicked button keeps the focus; without this, Space would press it again.
  document.addEventListener("click", () => {
    const a = document.activeElement;
    if (a && a !== document.body && !a.matches("input, textarea, select")) a.blur();
  });
  document.addEventListener("change", (e) => e.target.matches("select") && e.target.blur());
})();
