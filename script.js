const $ = (s, root = document) => root.querySelector(s);
const GH = "https://github.com/nicksttar/";

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* приватный режим */ } }
};

function firstLang() {
  const saved = store.get("language");
  if (T[saved]) return saved;
  const nav = (navigator.language || "").slice(0, 2);
  return T[nav] ? nav : "en";
}
let lang = firstLang();
let os = store.get("os") || (/Mac|Linux|X11|iPhone|iPad/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent) ? "unix" : "win");
if (os !== "win" && os !== "unix") os = "win";

const pick = v => (v && typeof v === "object" ? v[os] : v);
// cmd /c "..." работает одинаково и в cmd, и в PowerShell (там && может не быть)
const wrap = parts => {
  const line = parts.filter(Boolean).join(" && ");
  return os === "win" && parts.filter(Boolean).length > 1 ? `cmd /c "${line}"` : line;
};
const getCmd = p => {
  const clone = `git clone ${GH}${p.repo}.git`;
  return wrap([clone, `cd ${p.repo}`, pick(p.install), p.manual ? null : pick(p.run)]);
};
const runCmd = p => wrap([`cd ${p.repo}`, pick(p.run)]);

function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter(k => k !== null && k !== undefined && k !== ""));
  return n;
}
const link = (href, text) => el("a", { href, textContent: text, target: "_blank", rel: "noopener" });

function cmdBox(text, label) {
  const t = T[lang];
  const code = el("code", { textContent: text });
  const btn = el("button", { type: "button", textContent: t.copy });
  btn.setAttribute("aria-label", `${t.copy}: ${label}`);
  btn.onclick = async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(text); }
    catch {
      const r = document.createRange(); r.selectNodeContents(code);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      ok = document.execCommand("copy");
    }
    btn.textContent = $("#status").textContent = ok ? t.copied : t.copyFail;
    btn.classList.toggle("done", ok);
    clearTimeout(btn.timer);
    btn.timer = setTimeout(() => { btn.textContent = t.copy; btn.classList.remove("done"); $("#status").textContent = ""; }, 2000);
  };
  return el("div", { className: "cmd" }, code, btn);
}

function project(p) {
  const t = T[lang], [desc, note] = t.p[p.id];
  const blocked = p.winOnly && os !== "win";
  const take = el("div", { className: "take" });

  if (blocked) take.append(el("p", { className: "blocked", textContent: t.winOnly }));
  else {
    take.append(cmdBox(getCmd(p), p.title));
    const n = el("p", { className: "note" });
    n.append(`${t.needs}: `);
    p.needs.forEach((k, i) => n.append(i ? ", " : "", el("a", { href: "#setup", textContent: TOOLS[k].name })));
    n.append(". ");
    if (note) n.append(note + " ");
    if (p.url) n.append(`${t.opens} `, link(p.url, p.url.replace("http://", "")), ".");
    take.append(n);
  }

  const links = el("div", { className: "links" },
    el("a", { href: `${GH}${p.repo}/archive/refs/heads/main.zip`, textContent: t.zip }),
    link(GH + p.repo, t.code));
  if (p.run && !p.once && !blocked) {
    links.append(el("details", {}, el("summary", { textContent: p.manual ? t.start : t.again }), cmdBox(runCmd(p), p.title)));
  }
  take.append(links);

  const info = el("div", { className: "info" },
    el("h3", { textContent: p.title }), el("p", { textContent: desc }), el("p", { className: "stack", textContent: p.stack }));
  const row = el("article", { className: p.shot ? "app" : "script" });
  if (p.shot) row.append(el("img", { src: p.shot, alt: "", loading: "lazy", width: 1280, height: 800 }), el("div", {}, info, take));
  else row.append(info, take);
  return row;
}

// Терминал на главном экране: слева список, справа команда выбранного проекта
let current = 0;

function renderPicker() {
  $("#picker").replaceChildren(...PROJECTS.map((p, i) => {
    const b = el("button", { type: "button", textContent: p.title });
    b.setAttribute("aria-pressed", i === current);
    b.onclick = () => select(i);
    return b;
  }));
  showPicked(false);
}

function select(i) {
  current = (i + PROJECTS.length) % PROJECTS.length;
  [...$("#picker").children].forEach((b, n) => b.setAttribute("aria-pressed", n === current));
  showPicked(true);
}

function showPicked(animate) {
  const p = PROJECTS[current], t = T[lang];
  const blocked = p.winOnly && os !== "win";
  const box = blocked ? el("p", { className: "blocked", textContent: t.winOnly }) : cmdBox(getCmd(p), p.title);
  $("#picked").replaceChildren(
    el("p", { className: "what", textContent: t.p[p.id][0] }), box,
    el("p", { className: "note", textContent: `${t.needs}: ${p.needs.map(k => TOOLS[k].name).join(", ")}` }));
  if (animate && !blocked) type($("code", box));
}

function type(code) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const full = code.textContent, t0 = performance.now();
  // невидимый хвост держит высоту блока, пока команда печатается
  const rest = el("span", { className: "rest" }), head = document.createTextNode("");
  code.replaceChildren(head, rest);
  (function step(now) {
    const n = Math.min(full.length, Math.max(0, Math.round((now - t0) / 450 * full.length)));
    head.data = full.slice(0, n); rest.textContent = full.slice(n);
    if (n < full.length && code.isConnected) requestAnimationFrame(step);
  })(t0);
}

$("#picker").onkeydown = e => {
  const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!d) return;
  e.preventDefault(); select(current + d); $("#picker").children[current].focus();
};

function render() {
  const t = T[lang];
  document.documentElement.lang = lang;
  document.title = t.title;
  $("#lang").value = lang;
  document.querySelectorAll("[data-t]").forEach(n => { n.textContent = t[n.dataset.t]; });
  document.querySelectorAll("[data-aria]").forEach(n => n.setAttribute("aria-label", t[n.dataset.aria]));
  document.querySelectorAll("[data-os]").forEach(b => b.setAttribute("aria-pressed", b.dataset.os === os));

  renderPicker();
  $("#apps").replaceChildren(...PROJECTS.filter(p => p.shot).map(project));
  $("#scripts").replaceChildren(...PROJECTS.filter(p => !p.shot).map(project));
  $(".second").hidden = !PROJECTS.some(p => !p.shot); // нет скриптов, нет и заголовка
  $("#steps").replaceChildren(...t.steps[os].map(s => el("li", { textContent: s })));
  $("#tools").replaceChildren(
    el("p", { textContent: t.tools + (os === "unix" ? " " + t.linux : "") }),
    ...Object.keys(TOOLS).filter(k => PROJECTS.some(p => p.needs.includes(k))).map(k => TOOLS[k]).map(x => el("div", { className: "tool" },
      el("h3", { textContent: x.name }), cmdBox(x[os], x.name), link(x.site, t.site))));
}

$("#lang").onchange = e => { lang = e.target.value; store.set("language", lang); render(); };
document.querySelectorAll("[data-os]").forEach(b => { b.onclick = () => { os = b.dataset.os; store.set("os", os); render(); }; });
render();
