const themeIcons =
  "cloud-sun soup map-pin message-circle-more shopping-bag train-front music volleyball users palette graduation-cap target newspaper swatch-book clock-3 ruler house heart-pulse siren id-card brain hand package-open wrench refresh-cw search messages-square".split(
    " ",
  );
const themeLabels =
  "天气 饮食 旅行 交流 购物 交通 影视 运动 家庭 爱好 学业 计划 社会 颜色 时间 数量 日常 健康 紧急 身份 感情 动作 收发 使用 变化 查找 讨论".split(
    " ",
  );
const themeTones = [
  0, 1, 2, 3, 4, 5, 1, 2, 3, 0, 5, 4, 2, 3, 0, 1, 4, 5, 1, 0, 3, 2, 5, 4, 0, 2,
  3,
];
const fmt = (n) => n.toLocaleString("en-GB");
const bar = (v, n) =>
  `<div class="bar" aria-hidden="true"><span style="width:${(100 * v) / n}%"></span></div>`;
const searchText = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\s.,-]/g, "");
const themeIcon = (i) =>
  `<span class="topic-icon tone-${themeTones[i]}">${icon(themeIcons[i], 25)}</span>`;
const themeOptions = (selected) =>
  THEMES.map(
    (t, i) =>
      `<option value="${i}" ${i === selected ? "selected" : ""}>${num(i)} · ${esc(t.name)}</option>`,
  ).join("");
const themeStorageNote =
  "Progress can’t be saved. Check browser storage permissions.";
let shelf = groups.has(setIndex) ? "themes" : "original",
  term = "",
  lastScroll = 0;

function updateHeader() {
  const count = progress.known.length;
  el("collection").innerHTML =
    `${icon("bookmark-check", 18)}<span><b>${fmt(count)}</b> learned</span>`;
  el("collection").title = "Review your learned words";
  el("storageNote").textContent = storageOK
    ? "Your progress stays in this browser"
    : themeStorageNote;
}

function home(tab) {
  view = "home";
  nav();
  if (tab && tab !== shelf) {
    term = "";
    filter = "all";
    shelf = tab;
  }
  const group = groups.get(setIndex),
    size = setWords(setIndex).length;
  const started =
    progress.hasStarted || learned(setIndex) > 0 || progress.known.length > 0;
  const title = group ? group.theme.name : "Set " + num(setIndex);
  const current = learned(setIndex);
  const detail = group
    ? `Set ${num(group.part - 1)} of ${num(group.theme.keys.length - 1)}`
    : `Words ${setIndex * 20 + 1}–${setIndex * 20 + size}`;
  app.innerHTML = `
  <section class="landscape">
    <div class="intro">
      <div class="eyebrow"><span class="rule"></span>${started ? "Continue learning" : group ? "Themed vocabulary" : "Original course"}</div>
      <h1 class="${title.length > 25 ? "long-title" : ""}">${esc(title)}${group ? `<span lang="zh-CN">${themeLabels[group.theme.index]}</span>` : ""}</h1>
      <p>${detail}<span>·</span>${size} words<span>·</span>${current} learned</p>
      <button class="button start" id="continue">${started ? "Resume set" : "Start learning"} ${icon("arrow-right", 18)}</button>
    </div>
  </section>
  <section class="shelf">
   <div class="shelf-title">
    <h2>Vocabulary</h2>
    <div class="quick">
      <button class="button" id="learnedReview">${icon("bookmark-check", 18)} Review learned</button>
      <button class="button" id="infinite">${icon("infinity", 21)} Infinite mode</button>
    </div>
   </div>
   <div class="shelf-line">
    <div class="shelves">
     <button data-tab="themes">${icon("layers", 18)}Themed sets <span>27</span></button>
     <button data-tab="original">${icon("book-open", 18)}Original sets <span>${COURSE_SETS}</span></button>
     <button id="manageCustom">${icon("bookmark", 18)}My sets <span>${progress.customSets.length}</span></button>
    </div>
    <label class="finder">${icon("search", 17)}<input type="search" id="find" placeholder="Search themes or words" aria-label="Search themes or words" value="${esc(term)}"></label>
   </div>
   <div id="shelfSummary"></div>
   <div class="catalogue" id="sets"></div>
   <p class="notice">Learned words are shared across sets. Each set keeps its own quiz scores.</p>
  </section>`;
  el("continue").onclick = () => openSet(setIndex, true);
  el("manageCustom").onclick = customSetsPage;
  el("learnedReview").onclick = reviewWords;
  el("infinite").onclick = chooseInfinite;
  el("find").oninput = (e) => {
    term = e.target.value;
    renderShelf();
  };
  document.querySelectorAll("[data-tab]").forEach(
    (b) =>
      (b.onclick = () => {
        if (shelf === b.dataset.tab) return;
        shelf = b.dataset.tab;
        term = "";
        filter = "all";
        el("find").value = "";
        renderShelf();
      }),
  );
  renderShelf();
}
function matchesSet(ids, q) {
  return ids.some((id) => customWordMatches(byId(id), q));
}
function renderShelf() {
  const themed = shelf === "themes",
    q = searchText(term);
  document
    .querySelectorAll("[data-tab]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(shelf === b.dataset.tab)),
    );
  el("find").placeholder = themed
    ? "Search themes or words"
    : "Search sets or words";
  const total = themed ? groups.size : COURSE_SETS;
  const all = themed
    ? [...new Set(THEMES.flatMap((t) => t.ids))]
    : WORDS.slice(0, CORE_SIZE).map((w) => w.id);
  el("shelfSummary").innerHTML =
    `<div class="library-meta"><span>${themed ? "Custom sets by theme" : "Original course"} <i>·</i> ${total} sets <i>·</i> ${fmt(all.filter(known).length)} of ${fmt(all.length)} words learned</span>
 <select id="filter" aria-label="Filter by progress">${[
   ["all", themed ? "All themes" : "All sets"],
   ["started", "In progress"],
   ["complete", "Learned"],
 ]
   .map(
     ([id, name]) =>
       `<option value="${id}" ${filter === id ? "selected" : ""}>${name}</option>`,
   )
   .join("")}</select></div>`;
  el("filter").onchange = (e) => {
    filter = e.target.value;
    renderShelf();
  };
  const show = (k, n) =>
    filter === "all" || (filter === "started" ? k > 0 && k < n : k === n);
  el("sets").innerHTML =
    (themed
      ? THEMES.filter((t) => {
          const i = t.index;
          return (
            show(t.ids.filter(known).length, t.ids.length) &&
            (!q ||
              searchText(t.name + themeLabels[i]).includes(q) ||
              num(i) === q ||
              matchesSet(t.ids, q))
          );
        })
          .map(themeCard)
          .join("")
      : coreIds
          .filter(
            (i) =>
              show(learned(i), 20) &&
              (!q ||
                searchText(setTitle(i)).includes(q) ||
                setWords(i).some((w) => customWordMatches(w, q))),
          )
          .map(wordSetCard)
          .join("")) ||
    `<div class="empty">Nothing matches this search or filter. <button class="text-link" id="resetSearch">Show all</button></div>`;
  if (el("resetSearch"))
    el("resetSearch").onclick = () => {
      filter = "all";
      term = "";
      el("find").value = "";
      renderShelf();
    };
  document.querySelectorAll("[data-theme]").forEach(
    (b) =>
      (b.onclick = () => {
        lastScroll = window.scrollY;
        openTheme(+b.dataset.theme);
      }),
  );
  bindSetCards();
}
function themeCard(t) {
  const i = t.index,
    n = t.ids.length,
    k = t.ids.filter(known).length;
  return `<button class="topic" data-theme="${i}">
 <span class="topic-top">${themeIcon(i)}<span class="topic-cn" lang="zh-CN">${themeLabels[i]}</span></span>
 <span class="topic-name">${esc(t.name)}</span>
 <span class="topic-bottom"><span>${t.keys.length} set${t.keys.length > 1 ? "s" : ""} <i>·</i> ${n} words${k ? ` <i>·</i> ${k === n ? "✓ Learned" : k + " learned"}` : ""}</span>${icon("arrow-right", 18)}</span>
 ${k ? bar(k, n) : ""}</button>`;
}
function wordSetCard(key) {
  const group = groups.get(key),
    words = setWords(key),
    n = words.length,
    k = learned(key);
  const nounCount = words.filter(
    (w) => group?.theme.n.includes(w.id) && !group.theme.v.includes(w.id),
  ).length;
  const preview = words
    .slice(0, 3)
    .map((w) => w.hz)
    .join("  ");
  const scores = Object.entries(TEST_MODES).filter(
    ([type]) => progress.scores[key + "-" + type] !== undefined,
  );
  return `<button class="set-card" data-set="${key}">
 <div class="card-top"><span class="set-number">SET ${num(group ? group.part - 1 : key)}</span><span class="pill">${n} words</span></div>
 <div class="sample" lang="zh-CN">${esc(preview)}</div>
 <div class="small">${group ? `${nounCount} noun cards · ${n - nounCount} verb cards` : `Words ${20 * key + 1}–${20 * key + n}`}</div>
 ${bar(k, n)}${scores.length ? `<p class="small">${scores.map(([type, label]) => label + " " + score(key, type)).join(" · ")}</p>` : ""}
 <div class="card-bottom"><span class="small">${k} of ${n} learned</span>${icon("arrow-right", 18)}</div></button>`;
}
function bindSetCards() {
  document.querySelectorAll("[data-set]").forEach(
    (b) =>
      (b.onclick = () => {
        const key = b.dataset.set;
        if (view === "home") lastScroll = window.scrollY;
        openSet(groups.has(key) ? key : Number(key));
      }),
  );
}
function openTheme(i) {
  const t = THEMES[i];
  shelf = "themes";
  view = "theme";
  nav();
  app.innerHTML = `<button class="back" id="themesBack">← Themed sets</button>
 <section class="topic-header">${themeIcon(i)}<div><div class="eyebrow">Theme ${num(i)} · <span lang="zh-CN">${themeLabels[i]}</span></div><h1>${esc(t.name)}</h1>
 <p class="sub">${t.keys.length} set${t.keys.length === 1 ? "" : "s"} · ${t.ids.length} words · ${t.ids.filter(known).length} learned</p></div>
 <button class="button primary" id="sentenceLink">${icon("languages", 18)} Practise sentences</button></section>
 <div class="catalogue">${t.keys.map(wordSetCard).join("")}</div>
 <div class="section-head theme-help"><p class="small">Each set mixes nouns and verbs. Words that appear in both lists are shown once and counted with verbs.</p>
 <button class="button" id="copyTheme">${icon("plus", 16)} Save to my sets</button></div>`;
  el("themesBack").onclick = () => {
    home("themes");
    window.scrollTo(0, lastScroll);
  };
  el("sentenceLink").onclick = () => grammarHome(i);
  el("copyTheme").onclick = () => {
    panel(
      "Save to my sets",
      `<p>Choose a set to copy. You can then add or remove words in My sets.</p>
     <select class="select" id="copySource">${t.keys.map((k) => `<option value="${k}">Set ${groups.get(k).part} · ${setWords(k).length} words</option>`).join("")}<option value="all">Whole theme · ${t.ids.length} words</option></select>${setAdderMarkup("copy-", "Choose a destination")}`,
    );
    el("panel").querySelector("details").open = true;
    bindSetAdder("copy-", () =>
      el("copySource").value === "all"
        ? t.ids
        : setWords(el("copySource").value).map((w) => w.id),
    );
    el("copy-name").value = (t.name + " · Set 1").slice(0, 60);
    el("copySource").onchange = (e) =>
      (el("copy-name").value = (
        t.name +
        (e.target.value === "all"
          ? ""
          : " · Set " + groups.get(e.target.value).part)
      ).slice(0, 60));
  };
  bindSetCards();
}
function panel(title, body) {
  const d = el("panel");
  d.innerHTML = `<div class="section-head"><h2 id="panelTitle">${title}</h2><button class="plain" id="closePanel" aria-label="Close">${icon("x")}</button></div>${body}`;
  el("closePanel").onclick = () => d.close();
  d.showModal();
}
function reviewWords() {
  const n = progress.known.length;
  panel(
    "Learned words",
    `<strong>${fmt(n)} of ${fmt(COURSE_WORDS)} words</strong>${bar(n, COURSE_WORDS)}
 <p>${n ? "Test yourself on every learned word, shuffled together." : "Mark words as learned on a flashcard or in a set’s word list to start a review."}</p>
 ${
   n
     ? `<div class="review-grid">${Object.entries(TEST_MODES)
         .map(
           ([k, v]) =>
             `<button class="button" data-review="${k}">${v}</button>`,
         )
         .join("")}</div>`
     : ""
 }`,
  );
  document.querySelectorAll("[data-review]").forEach(
    (b) =>
      (b.onclick = () => {
        el("panel").close();
        startLearnedQuiz(b.dataset.review);
      }),
  );
}
function chooseInfinite() {
  panel(
    "Infinite mode",
    `<p>Mix all five tests in an endless shuffle. Finish when you like to see your results.</p>
 <label for="infinitePool">Choose your words</label>
 <select id="infinitePool" class="select"><option value="all">All ${fmt(COURSE_WORDS)} words</option>
 <option value="learned">My learned words</option>
 ${progress.customSets.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("")}
 <optgroup label="Themes">${themeOptions(-1)}</optgroup></select>
 <button class="button primary" id="startInfinite">Start infinite mode ${icon("arrow-right", 16)}</button>
 <div class="status" id="infiniteStatus" role="status"></div>`,
  );
  el("startInfinite").onclick = () => {
    const val = el("infinitePool").value;
    if (/^\d+$/.test(val)) {
      startInfinite(THEMES[+val].ids.map(byId), "theme", val);
      return;
    }
    startHomeInfinite();
  };
}
document.querySelector(".brand").onclick = (e) => {
  e.preventDefault();
  home();
};
el("learnNav").innerHTML = icon("book-open", 18) + "Your learning";
el("grammarNav").innerHTML = icon("languages", 20) + "Sentence builder";
el("learnNav").onclick = () => home();
el("grammarNav").onclick = () => grammarHome();
el("collection").onclick = reviewWords;
el("courseSize").textContent =
  fmt(COURSE_WORDS) + " words · 27 themes · 20 grammar lessons";
updateHeader();
home();
