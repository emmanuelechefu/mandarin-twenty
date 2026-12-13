// Existing IDs 1–1500 and the original score keys are stable across upgrades.
const CORE_SIZE = WORDS.length,
  COURSE_SETS = Math.ceil(CORE_SIZE / 20);
WORDS.push(...EXTRA_WORDS);
const COURSE_WORDS = WORDS.length;
const byId = (id) => WORDS[id - 1];
const el = (id) => document.getElementById(id);
const groups = new Map();
const coreIds = Array.from({ length: COURSE_SETS }, (_, i) => i);

// Keep each theme independent. Spread both parts of speech through the sets
// and interleave them within each set. A word tagged both ways occurs once.
THEMES.forEach((theme, i) => {
  theme.index = i;
  const verbs = new Set(theme.v);
  const nouns = theme.n.filter((id) => !verbs.has(id));
  const vs = [...verbs];
  theme.ids = [...nouns, ...vs];
  const n = theme.ids.length;
  const count = Math.max(1, Math.round(n / 20));
  theme.keys = [];
  let prevN = 0,
    prevV = 0;
  for (let k = 1; k <= count; k++) {
    const end = Math.round((n * k) / count),
      endV = Math.round((vs.length * k) / count);
    const endN = end - endV;
    const lens = endN - prevN + endV - prevV;
    const words = [];
    let a = prevN,
      b = prevV;
    for (let j = 1; j <= lens; j++) {
      const useVerb = b - prevV < Math.round((j * (endV - prevV)) / lens);
      words.push(byId(useVerb ? vs[b++] : nouns[a++]));
    }
    const key = "theme-" + i + "-" + k;
    groups.set(key, { theme, part: k, words });
    theme.keys.push(key);
    prevN = endN;
    prevV = endV;
  }
});

const validSet = (i) => groups.has(i) || coreIds.includes(i);
const setWords = (i) =>
  groups.get(i)?.words || WORDS.slice(i * 20, i * 20 + 20);
const setTitle = (i) =>
  groups.has(i)
    ? groups.get(i).theme.name + " · Set " + num(groups.get(i).part - 1)
    : "Set " + num(i);
const setNext = (i) =>
  groups.has(i)
    ? groups.get(i).theme.keys[groups.get(i).part]
    : i + 1 < COURSE_SETS
      ? i + 1
      : null;

const app = document.getElementById("app");
let progress = { known: [], scores: {}, last: THEMES[0].keys[0] },
  storageOK = true;
try {
  const s = JSON.parse(localStorage.getItem("mandarin20-v1"));
  if (s && Array.isArray(s.known) && s.scores && typeof s.scores === "object")
    progress = { ...progress, ...s };
} catch (e) {
  storageOK = false;
}
progress.customSets = Array.isArray(progress.customSets)
  ? progress.customSets
      .filter(
        (s) =>
          s &&
          typeof s.id === "string" &&
          typeof s.name === "string" &&
          Array.isArray(s.wordIds),
      )
      .map((s) => ({
        ...s,
        wordIds: [
          ...new Set(
            s.wordIds.filter(
              (id) => Number.isInteger(id) && id >= 1 && id <= COURSE_WORDS,
            ),
          ),
        ],
        scores: s.scores && typeof s.scores === "object" ? s.scores : {},
      }))
  : [];
progress.known = [
  ...new Set(progress.known.filter((id) => Number.isInteger(id) && byId(id))),
];
progress.grammar ??= {};
let setIndex = validSet(progress.last) ? progress.last : THEMES[0].keys[0],
  cardIndex = 0,
  revealed = false,
  filter = "all",
  view = "home",
  quiz = null;
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

const known = (id) => progress.known.includes(id);
const learned = (i) => setWords(i).filter((w) => known(w.id)).length;
const TEST_MODES = {
  hanzi: "Hanzi",
  pinyin: "Pinyin",
  reverse: "Reverse Hanzi",
  typed: "Type English",
  pinyinTyped: "Type Pinyin",
};
const num = (i) => String(i + 1).padStart(2, "0");
function save() {
  try {
    localStorage.setItem("mandarin20-v1", JSON.stringify(progress));
  } catch (e) {
    storageOK = false;
  }
  updateHeader();
}
function shuffle(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
function score(i, type) {
  const s = progress.scores[i + "-" + type];
  return s === undefined ? "Not tested" : s + "/" + setWords(i).length;
}
function nav(grammar = false) {
  for (const [id, on] of [
    ["learnNav", !grammar],
    ["grammarNav", grammar],
  ]) {
    const b = el(id);
    b.classList.toggle("active", on);
    if (on) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  }
  document.title =
    "Mandarin Twenty · " + (grammar ? "Sentence builder" : "Your learning");
  window.speechSynthesis?.cancel();
  if (el("panel").open) el("panel").close();
  window.scrollTo(0, 0);
}

function openSet(i, resume = false) {
  if (!validSet(i)) return;
  setIndex = i;
  cardIndex =
    resume && progress.last === i && Number.isInteger(progress.cardIndex)
      ? Math.max(0, Math.min(setWords(i).length - 1, progress.cardIndex))
      : 0;
  progress.cardIndex = cardIndex;
  progress.last = i;
  progress.hasStarted = true;
  save();
  revealed = false;
  study();
  window.scrollTo(0, 0);
}
function study() {
  view = "study";
  nav();
  const group = groups.get(setIndex),
    size = setWords(setIndex).length;
  app.innerHTML = `<button class="back" id="back">← ${group ? esc(group.theme.name) : "Original sets"}</button><div class="eyebrow">${group ? "Theme " + num(group.theme.index) + " · Set " + group.part + " of " + group.theme.keys.length : "Original course · Words " + (setIndex * 20 + 1) + "–" + (setIndex * 20 + size)}</div><div class="study-heading"><h1>${esc(setTitle(setIndex))}</h1>${group ? '<button class="button" id="themeGrammar">' + icon("languages", 18) + " Practise sentences</button>" : ""}</div><div class="workspace"><aside class="side-panel"><div class="eyebrow">PRACTICE YOUR WAY</div><button class="mode selected" id="flashMode">▤ &nbsp; Flashcards<span>Learn at your own pace</span></button><button class="mode" id="hanziMode">字 &nbsp; Test Hanzi<span>Recognize the characters</span></button><button class="mode" id="pinyinMode">ā &nbsp; Test Pinyin<span>Recognize sounds & tones</span></button><button class="mode" id="reverseMode">字 → A &nbsp; Reverse Hanzi<span>Choose the English meaning</span></button><button class="mode" id="typedMode">⌨ &nbsp; Type English<span>Recall without options</span></button><button class="mode" id="pinyinTypedMode">⌨ &nbsp; Type Pinyin<span>Hanzi → numbered tones</span></button><button class="mode" id="infiniteSetMode">∞ &nbsp; Infinite Mode<span>Mix all five test types</span></button><div class="side-note">Your best full-set scores<br><strong>Hanzi: ${score(setIndex, "hanzi")}<br>Pinyin: ${score(setIndex, "pinyin")}<br>Reverse: ${score(setIndex, "reverse")}<br>Typed: ${score(setIndex, "typed")}<br>Type Pinyin: ${score(setIndex, "pinyinTyped")}</strong><br><br>Tip: say each word aloud before revealing its meaning.</div></aside><section><div id="card"></div><div class="section-head" style="margin-top:38px;margin-bottom:0"><h2>Inside this set</h2><span class="small" id="setLearnedCount">${learned(setIndex)} / ${size} learned</span></div><input id="search" class="search" placeholder="Find a word, Pinyin or meaning…" aria-label="Search this set"><p class="small" style="margin-top:12px">Tick Learned beside any word to add it to your learned collection. Untick to undo.</p><div class="word-list" id="wordList"></div><p class="notice">Pinyin shows dictionary tones. 一 and 不 can change tone in speech; some words have other readings.</p></section></div>`;
  el("back").onclick = () =>
    group ? openTheme(group.theme.index) : home("original");
  if (group) el("themeGrammar").onclick = () => grammarHome(group.theme.index);
  document.getElementById("flashMode").onclick = () => {
    cardIndex = 0;
    progress.cardIndex = 0;
    save();
    revealed = false;
    renderCard();
  };
  document.getElementById("hanziMode").onclick = () => startQuiz("hanzi");
  document.getElementById("pinyinMode").onclick = () => startQuiz("pinyin");
  document.getElementById("reverseMode").onclick = () => startQuiz("reverse");
  document.getElementById("typedMode").onclick = () => startQuiz("typed");
  document.getElementById("pinyinTypedMode").onclick = () =>
    startQuiz("pinyinTyped");
  document.getElementById("infiniteSetMode").onclick = () =>
    startInfinite(setWords(setIndex), "set");
  document.getElementById("search").oninput = (e) =>
    renderWordList(e.target.value);
  renderCard();
  renderWordList("");
}
function renderCard() {
  const w = setWords(setIndex)[cardIndex];
  document.getElementById("card").innerHTML =
    `<div class="study-card"><span class="counter">FLASHCARD ${cardIndex + 1} / ${setWords(setIndex).length}${partOfSpeech(w)}</span><div class="hanzi ${w.hz.length > 3 ? "long-word" : ""}" lang="zh-CN">${w.hz}</div>${revealed ? `<div class="pinyin" lang="zh-Latn">${w.py}</div><div class="meaning">${esc(w.en)}</div><button class="sound" style="margin-top:16px" id="listen" aria-label="Listen to pronunciation">♪</button>` : `<p class="small" style="margin:15px 0 20px">Do you know this word?</p><button class="button" id="reveal">Reveal Pinyin & meaning</button>`}</div><div class="card-tools"><div class="group"><button class="button ghost" id="prev" ${cardIndex === 0 ? "disabled" : ""} aria-label="Previous word">←</button><button class="button ghost" id="next" ${cardIndex === setWords(setIndex).length - 1 ? "disabled" : ""} aria-label="Next word">→</button></div><button class="button ${known(w.id) ? "ghost" : "primary"}" id="mark">${known(w.id) ? "✓ Learned · undo" : "Mark as learned ✓"}</button>${cardIndex === setWords(setIndex).length - 1 ? '<button class="button" id="testNow">Test this set ↗</button>' : ""}</div><div class="status" id="audioStatus" role="status"></div>${revealed ? examplesMarkup(w, "card-") : ""}`;
  bindExamples();
  const r = document.getElementById("reveal");
  if (r)
    r.onclick = () => {
      revealed = true;
      renderCard();
    };
  const l = document.getElementById("listen");
  if (l) l.onclick = () => speak(w.hz);
  document.getElementById("prev").onclick = () => move(-1);
  document.getElementById("next").onclick = () => move(1);
  document.getElementById("mark").onclick = () =>
    setWordLearned(w.id, !known(w.id));
  const t = document.getElementById("testNow");
  if (t) t.onclick = () => startQuiz("hanzi");
}
function examplesMarkup(w, prefix) {
  const examples = EXAMPLES[w.id] || [];
  const notes = USAGE_NOTES.filter((n) => n.words.includes(w.hz));
  if (!examples.length && !notes.length) return "";
  return `<section class="examples-block" aria-label="Examples for ${esc(w.hz)}"><div class="example-heading"><h3>${examples.length ? "In everyday sentences" : "Usage notes"}</h3><span class="small">${examples.length ? examples.length + (examples.length === 1 ? " example" : " examples") : "Usage"}</span></div><ol class="examples-list">${examples
    .map(
      (e, i) =>
        `<li><div class="example-line"><p class="example-hanzi" lang="zh-CN">${e.hz
          .split(w.hz)
          .map(esc)
          .join(
            "<mark>" + esc(w.hz) + "</mark>",
          )}</p><button class="sound" data-example-word="${w.id}" data-example-index="${i}" data-example-status="${prefix}audio" aria-label="Listen to example ${i + 1} for ${esc(w.hz)}">♪</button></div><p class="example-pinyin" lang="zh-Latn">${esc(e.py)}</p><p class="example-english">${esc(e.en)}</p></li>`,
    )
    .join(
      "",
    )}</ol><div id="${prefix}audio" class="status" role="status"></div>${notes.map((n) => `<details class="usage-note"><summary>${esc(n.title)}</summary><p>${esc(n.body)}</p></details>`).join("")}<p class="notice">Pinyin uses dictionary tones, with syllables spaced for reading. Spoken 一, 不 and adjacent third tones may change; 儿 (er) can merge into the preceding syllable.</p></section>`;
}
function bindExamples() {
  document.querySelectorAll("[data-example-word]").forEach(
    (b) =>
      (b.onclick = () => {
        const e = EXAMPLES[b.dataset.exampleWord][+b.dataset.exampleIndex];
        speak(e.hz, b.dataset.exampleStatus);
      }),
  );
}
function move(d) {
  cardIndex = Math.max(
    0,
    Math.min(setWords(setIndex).length - 1, cardIndex + d),
  );
  progress.cardIndex = cardIndex;
  save();
  revealed = false;
  renderCard();
}
function renderWordList(q) {
  const norm = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s/g, "");
  const rows = setWords(setIndex).filter((w) =>
    norm(w.hz + w.py + w.en).includes(norm(q)),
  );
  document.getElementById("wordList").innerHTML =
    rows
      .map(
        (w) =>
          `<div class="word-row study-word-row"><span class="small">${groups.has(setIndex) ? partOfSpeech(w, true) : w.id}</span><span class="zh" lang="zh-CN">${w.hz}</span><span class="small">${w.py}</span><span class="translation">${esc(w.en)}</span><button class="sound" data-say="${w.id}" aria-label="Listen to ${w.hz}">♪</button><label class="learned-tick"><input type="checkbox" data-learned-word="${w.id}" aria-label="Mark ${w.hz} as learned" ${known(w.id) ? "checked" : ""}> Learned</label></div>${exampleDetails(w)}`,
      )
      .join("") || '<p class="empty">No matching words in this set.</p>';
  document
    .querySelectorAll("[data-say]")
    .forEach((b) => (b.onclick = () => speak(WORDS[+b.dataset.say - 1].hz)));
  document
    .querySelectorAll("[data-learned-word]")
    .forEach(
      (input) =>
        (input.onchange = () =>
          setWordLearned(+input.dataset.learnedWord, input.checked)),
    );
  bindExamples();
}
function exampleDetails(w) {
  const body = examplesMarkup(w, "list-" + w.id + "-");
  return body
    ? `<details class="word-examples"><summary>${EXAMPLES[w.id]?.length ? "Examples & usage" : "Usage notes"} for <span lang="zh-CN">${w.hz}</span></summary>${body}</details>`
    : "";
}
function partOfSpeech(w, short = false) {
  const t = groups.get(setIndex)?.theme;
  if (!t) return "";
  const roles = [
    t.n.includes(w.id) && (short ? "N" : "Noun"),
    t.v.includes(w.id) && (short ? "V" : "Verb"),
  ].filter(Boolean);
  return (short ? "" : " · ") + roles.join("/");
}

function speak(text, statusId = "audioStatus", rate = 0.8) {
  const status = document.getElementById(statusId);

  if (!("speechSynthesis" in window)) {
    if (status) status.textContent = "Audio not supported.";
    return;
  }

  const synth = window.speechSynthesis;
  const voices = synth.getVoices();

  const mandarin = voices.filter((v) =>
    /^(zh|cmn)([-_](CN|TW|SG|Hans|Hant))*$/i.test(v.lang),
  );

  // Prefer Google Mainland Mandarin
  const voice =
    mandarin.find(
      (v) => /Google/i.test(v.name) && /^zh[-_]CN$/i.test(v.lang),
    ) ||
    mandarin.find((v) => /Google/i.test(v.name)) ||
    mandarin.find((v) => /^zh[-_]CN$/i.test(v.lang)) ||
    mandarin[0];

  synth.cancel();

  const u = new SpeechSynthesisUtterance(text);

  u.lang = voice ? voice.lang : "zh-CN";
  u.rate = rate;
  u.pitch = 1;
  u.volume = 1;

  // If no matching voice is listed,
  // let the device choose its own Mandarin voice.
  if (voice) {
    u.voice = voice;
  }

  u.onerror = (e) => {
    if (["canceled", "interrupted"].includes(e.error)) return;

    if (status) {
      status.textContent = "Audio error: " + e.error;
    }
  };

  if (status) status.textContent = "";

  try {
    synth.speak(u);
  } catch (e) {
    if (status)
      status.textContent =
        "Playback unavailable. Check the Mandarin voice on your device.";
  }
}

if ("speechSynthesis" in window) speechSynthesis.getVoices();
function customSetById(id) {
  return progress.customSets.find((s) => s.id === id);
}
function createCustomSet(name) {
  name = String(name).trim().slice(0, 60);
  if (!name) return null;
  const set = {
    id:
      "custom-" +
      Date.now().toString(36) +
      "-" +
      Math.random().toString(36).slice(2, 10),
    name,
    wordIds: [],
    scores: {},
  };
  progress.customSets.push(set);
  save();
  return set;
}
function toggleCustomWord(id, wordId) {
  const set = customSetById(id);
  if (!set || !WORDS.some((w) => w.id === wordId)) return;
  if (set.wordIds.includes(wordId))
    set.wordIds = set.wordIds.filter((n) => n !== wordId);
  else set.wordIds.push(wordId);
  set.scores = {};
  save();
}
function customSetsPage() {
  view = "custom";
  nav();
  app.innerHTML = `<button class="back" id="customHome">← Your learning</button><div class="eyebrow">YOUR WORDS, YOUR WAY</div><h1>Custom sets</h1><p class="sub">Collect words from anywhere in the ${COURSE_WORDS}-word list. Make a set for tricky words, a topic, or your next review.</p><form id="createCustomForm" class="custom-create"><label for="customName">New set name</label><div class="custom-form-row"><input id="customName" class="search" maxlength="60" required placeholder="e.g. Words I keep mixing up"><button class="button primary" type="submit">Create set +</button></div></form><div class="sets">${
    progress.customSets
      .map(
        (set) =>
          `<button class="set-card" data-open-custom="${esc(set.id)}"><div class="card-top"><span class="set-number">CUSTOM SET</span><span class="pill">${set.wordIds.length} words</span></div><h2 style="font-size:22px;margin:20px 0;overflow-wrap:anywhere">${esc(set.name)}</h2><p class="small">${Object.entries(
            TEST_MODES,
          )
            .map(
              ([type, label]) =>
                `${label}: ${set.scores[type] === undefined ? "—" : set.scores[type] + "/" + set.wordIds.length}`,
            )
            .join(
              "<br>",
            )}</p><div class="card-bottom"><span class="small">Edit words & test</span><span class="arrow">↗</span></div></button>`,
      )
      .join("") ||
    '<p class="empty">Create your first set, then add the words you want to practise.</p>'
  }</div><p class="notice">Custom sets are saved in this browser.${storageOK ? "" : " Browser storage is unavailable; your changes may not persist."}</p>`;
  document.getElementById("customHome").onclick = () => home();
  document.getElementById("createCustomForm").onsubmit = (e) => {
    e.preventDefault();
    const set = createCustomSet(document.getElementById("customName").value);
    if (set) editCustomSet(set.id);
  };
  document
    .querySelectorAll("[data-open-custom]")
    .forEach((b) => (b.onclick = () => editCustomSet(b.dataset.openCustom)));
  window.scrollTo(0, 0);
}
function editCustomSet(id) {
  const set = customSetById(id);
  if (!set) {
    customSetsPage();
    return;
  }
  view = "custom-edit";
  nav();
  app.innerHTML = `<button class="back" id="customBack">← All custom sets</button><div class="eyebrow">CUSTOM SET</div><form id="renameCustomForm" class="custom-form-row"><input id="customRename" class="search custom-title" aria-label="Set name" maxlength="60" required value="${esc(set.name)}"><button class="button" type="submit">Rename</button></form><p id="customSaved" class="status" role="status"></p><section class="custom-test-panel"><div><h2 id="customCount">${set.wordIds.length} words selected</h2><p class="small">Every selected word appears once. Options can include other words from the full list.</p></div><div class="custom-test-actions" id="customTests"></div></section><div class="section-head"><h2>Choose your words</h2><select id="customFilter" aria-label="Filter words"><option value="all">All ${COURSE_WORDS} words</option><option value="selected">In this set</option><option value="learned">Marked as learned</option></select></div><input class="search" id="customSearch" aria-label="Find words for this set" placeholder="Search Hanzi, Pinyin or English…"><p class="small" style="margin-top:10px">Tick to add a word; untick to remove it. Changes save automatically. Changing words resets this set’s best scores.</p><div id="customWords" class="custom-word-list"></div><button id="deleteCustom" class="button ghost" style="margin-top:28px">Delete this set</button><div id="deleteConfirm"></div><p class="notice">${storageOK ? "Saved locally in this browser." : "Browser storage is unavailable; changes may not persist."}</p>`;
  document.getElementById("customBack").onclick = customSetsPage;
  document.getElementById("renameCustomForm").onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById("customRename").value.trim();
    if (name) {
      set.name = name.slice(0, 60);
      save();
      document.getElementById("customSaved").textContent = storageOK
        ? "Name saved."
        : "Name changed, but browser storage is unavailable.";
    }
  };
  document.getElementById("customSearch").oninput = () => renderCustomWords(id);
  document.getElementById("customFilter").onchange = () =>
    renderCustomWords(id);
  document.getElementById("deleteCustom").onclick = () => {
    document.getElementById("deleteConfirm").innerHTML =
      '<p class="notice">Delete this custom set and its scores? Your learned words and original sets will stay.</p><button class="button" id="confirmDeleteCustom">Delete set</button> <button class="button ghost" id="cancelDeleteCustom">Cancel</button>';
    document.getElementById("cancelDeleteCustom").onclick = () =>
      (document.getElementById("deleteConfirm").innerHTML = "");
    document.getElementById("confirmDeleteCustom").onclick = () => {
      progress.customSets = progress.customSets.filter((s) => s.id !== id);
      save();
      customSetsPage();
    };
  };
  renderCustomTests(id);
  renderCustomWords(id);
  window.scrollTo(0, 0);
}
function renderCustomTests(id) {
  const set = customSetById(id);
  document.getElementById("customCount").textContent =
    set.wordIds.length + " words selected";
  document.getElementById("customTests").innerHTML =
    Object.entries(TEST_MODES)
      .map(
        ([type, label]) =>
          `<button class="button" data-custom-test="${type}" ${set.wordIds.length ? "" : "disabled"}>${label}<span class="small">${set.scores[type] === undefined ? "Not tested" : "Best: " + set.scores[type] + "/" + set.wordIds.length}</span></button>`,
      )
      .join("") +
    `<button class="button primary" id="customInfinite" ${set.wordIds.length ? "" : "disabled"}>∞ Infinite Mode</button>`;
  document.getElementById("customInfinite").onclick = () =>
    startInfinite(
      set.wordIds.map((id) => WORDS[id - 1]),
      "custom",
      id,
    );
  document
    .querySelectorAll("[data-custom-test]")
    .forEach(
      (b) => (b.onclick = () => startCustomQuiz(id, b.dataset.customTest)),
    );
}
function customWordMatches(w, query) {
  const norm = (s) =>
    String(s)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s/g, "");
  return norm(w.hz + w.py + w.en).includes(norm(query));
}
function renderCustomWords(id) {
  const set = customSetById(id),
    query = document.getElementById("customSearch").value || "",
    filter = document.getElementById("customFilter").value || "all";
  const rows = WORDS.filter(
    (w) =>
      customWordMatches(w, query) &&
      (filter === "selected"
        ? set.wordIds.includes(w.id)
        : filter === "learned"
          ? known(w.id)
          : true),
  );
  document.getElementById("customWords").innerHTML =
    rows
      .map(
        (w) =>
          `<label class="custom-word"><input type="checkbox" data-custom-word="${w.id}" ${set.wordIds.includes(w.id) ? "checked" : ""}><span class="custom-word-hanzi" lang="zh-CN">${w.hz}</span><span class="small">${w.py}</span><span>${esc(w.en)}</span><span class="small">${w.id <= CORE_SIZE ? "Set " + num(Math.floor((w.id - 1) / 20)) : "Themed word"}${known(w.id) ? " · Learned" : ""}</span></label>`,
      )
      .join("") ||
    '<p class="empty">No matching words. Try a different search or filter.</p>';
  document.querySelectorAll("[data-custom-word]").forEach(
    (input) =>
      (input.onchange = () => {
        toggleCustomWord(id, +input.dataset.customWord);
        renderCustomTests(id);
        if (filter === "selected") renderCustomWords(id);
      }),
  );
}
function startCustomQuiz(id, type) {
  const set = customSetById(id);
  if (!set || !set.wordIds.length) return;
  startQuiz(
    type,
    set.wordIds.map((id) => WORDS[id - 1]),
    "custom",
    false,
    null,
    id,
  );
}
function returnFromQuiz(q) {
  if (q.scope === "custom") editCustomSet(q.customId);
  else if (q.scope === "set") study();
  else home();
}
function setWordLearned(id, value) {
  if (!WORDS.some((w) => w.id === id)) return;
  progress.known = progress.known.filter((n) => n !== id);
  if (value) progress.known.push(id);
  save();
  const count = document.getElementById("setLearnedCount");
  if (count)
    count.textContent =
      learned(setIndex) + " / " + setWords(setIndex).length + " learned";
  document.querySelectorAll("[data-learned-word]").forEach((input) => {
    if (+input.dataset.learnedWord === id) input.checked = value;
  });
  if (view === "study" && setWords(setIndex)[cardIndex].id === id) {
    const mark = document.getElementById("mark");
    if (mark) {
      mark.textContent = value ? "✓ Learned · undo" : "Mark as learned ✓";
      mark.className = "button " + (value ? "ghost" : "primary");
    }
  }
}
function addWordsToCustomSet(id, ids) {
  const set = customSetById(id);
  if (!set) return 0;
  const valid = [...new Set(ids)].filter(
    (id) => Number.isInteger(id) && WORDS.some((w) => w.id === id),
  );
  const added = valid.filter((id) => !set.wordIds.includes(id));
  if (added.length) {
    set.wordIds.push(...added);
    set.scores = {};
    save();
  }
  return added.length;
}
function setAdderMarkup(prefix, label) {
  return `<details class="set-adder"><summary>${esc(label)}</summary><form id="${prefix}form"><label for="${prefix}destination">Custom set</label><select id="${prefix}destination">${progress.customSets.map((set) => `<option value="${esc(set.id)}">${esc(set.name)}</option>`).join("")}<option value="__new__">+ Create a new set</option></select><div id="${prefix}new-wrap" ${progress.customSets.length ? "hidden" : ""}><label for="${prefix}name">New set name</label><input id="${prefix}name" maxlength="60" placeholder="e.g. Needs practice" ${progress.customSets.length ? "" : "required"}></div><button type="submit" class="button primary">Add to set</button><p class="small">Words already in the set are kept once. Adding new words resets that custom set’s best scores.</p><p class="status" id="${prefix}status" role="status"></p></form></details>`;
}
function bindSetAdder(prefix, getIds) {
  const form = document.getElementById(prefix + "form");
  if (!form) return;
  const dest = document.getElementById(prefix + "destination"),
    name = document.getElementById(prefix + "name"),
    wrap = document.getElementById(prefix + "new-wrap"),
    status = document.getElementById(prefix + "status");
  dest.onchange = () => {
    const fresh = dest.value === "__new__";
    wrap.hidden = !fresh;
    name.required = fresh;
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const ids = [...new Set(getIds())].filter(
      (id) => Number.isInteger(id) && WORDS.some((w) => w.id === id),
    );
    if (!ids.length) {
      status.textContent = "Select at least one word first.";
      return;
    }
    let set = customSetById(dest.value);
    if (dest.value === "__new__") {
      set = createCustomSet(name.value);
      if (!set) {
        status.textContent = "Enter a name for your new set.";
        name.focus();
        return;
      }
      dest.innerHTML =
        progress.customSets
          .map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`)
          .join("") + '<option value="__new__">+ Create a new set</option>';
      dest.value = set.id;
      wrap.hidden = true;
      name.required = false;
      name.value = "";
    }
    if (!set) {
      status.textContent = "Choose an existing set or create a new one.";
      return;
    }
    const added = addWordsToCustomSet(set.id, ids);
    status.textContent = added
      ? `Added ${added} ${added === 1 ? "word" : "words"} to “${set.name}”.`
      : `These words are already in “${set.name}”.`;
    if (!storageOK)
      status.textContent +=
        " Browser storage is unavailable; this may not persist.";
  };
}
function enableOptionMeanings() {
  const q = quiz;
  if (!q?.answered) return;
  document.querySelectorAll("[data-answer]").forEach((button, i) => {
    const w = q.choices[i];
    if (!w) return;
    button.classList.add("has-meaning");
    button.title = w.hz + " · " + w.py + " · " + w.en;
    const tipId = "option-meaning-" + i;
    button.setAttribute("aria-describedby", tipId);
    button.insertAdjacentHTML(
      "beforeend",
      `<span class="option-meaning" id="${tipId}" role="tooltip"><span lang="zh-CN">${esc(w.hz)}</span> · ${esc(w.py)}<br>${esc(w.en)}</span>`,
    );
  });
  const help = document.getElementById("optionHelp");
  if (help)
    help.textContent =
      "Hover over or focus an option to see its meaning. Tap an option to show its meaning and hear it.";
}
function pinyinCharacters(value) {
  const tones = { "\u0304": 1, "\u0301": 2, "\u030c": 3, "\u0300": 4 };
  const out = [];
  for (const char of String(value)
    .toLowerCase()
    .replace(/u:/g, "ü")
    .replace(/v/g, "ü")
    .normalize("NFD")) {
    if (/[\s'’\-]/.test(char)) continue;
    if (tones[char]) {
      const last = out[out.length - 1];
      if (!last || last.tone) return null;
      last.tone = tones[char];
    } else if (char === "\u0308") {
      const last = out[out.length - 1];
      if (!last || last.char !== "u") return null;
      last.char = "ü";
    } else if (/[a-z0-5]/.test(char)) out.push({ char, tone: 0 });
    else return null;
  }
  return out;
}
function pinyinSyllables(py) {
  return py
    .trim()
    .split(/\s+/)
    .map((s) => {
      const chars = pinyinCharacters(s);
      return {
        base: chars.map((x) => x.char).join(""),
        tone: chars.find((x) => x.tone)?.tone || 5,
      };
    });
}
function numberedPinyin(w) {
  return pinyinSyllables(w.py)
    .map((s) => s.base + (s.tone === 5 ? "" : s.tone))
    .join(" ");
}
function matchesPinyin(w, value, strict = false) {
  let input = pinyinCharacters(value);
  if (!input || !input.length) return false;
  let pos = 0;
  for (const syllable of pinyinSyllables(w.py)) {
    let tone = 0;
    for (const char of syllable.base) {
      const next = input[pos++];
      if (!next || next.char !== char) return false;
      if (next.tone) {
        if (tone && tone !== next.tone) return false;
        tone = next.tone;
      }
    }
    if (pos < input.length && /^[0-5]$/.test(input[pos].char)) {
      const digit = Number(input[pos++].char) || 5;
      if (tone && tone !== digit) return false;
      tone = digit;
    }
    if (tone && tone !== syllable.tone) return false;
    if (strict && !tone && syllable.tone !== 5) return false;
  }
  return pos === input.length;
}
function nextMixedType(q) {
  if (!q.modeBag.length) q.modeBag = shuffle(Object.keys(TEST_MODES));
  return q.modeBag.pop();
}
function startInfinite(words = WORDS, scope = "all", customId = null) {
  if (!words.length) return;
  quiz = {
    infinite: true,
    type: "hanzi",
    scope,
    customId,
    customName: customId ? customSetById(customId)?.name : "",
    pool: [...words],
    words: shuffle(words),
    at: 0,
    correct: 0,
    attempted: 0,
    missed: [],
    modeBag: [],
    answered: false,
    full: false,
    retry: false,
  };
  quiz.type = nextMixedType(quiz);
  view = "quiz";
  renderQuiz();
  window.scrollTo(0, 0);
}
function startHomeInfinite() {
  const value = document.getElementById("infinitePool").value;
  const set = customSetById(value);
  const words =
    value === "learned"
      ? WORDS.filter((w) => known(w.id))
      : set
        ? set.wordIds.map((id) => WORDS[id - 1])
        : WORDS;
  if (!words.length) {
    document.getElementById("infiniteStatus").textContent =
      "Add words to this collection before starting.";
    return;
  }
  startInfinite(
    words,
    set ? "custom" : value === "learned" ? "learned" : "all",
    set?.id || null,
  );
}
function advanceQuiz() {
  const q = quiz;
  q.at++;
  if (q.infinite) {
    if (q.at === q.words.length) {
      const last = q.words[q.at - 1];
      q.words = shuffle(q.pool);
      if (q.words.length > 1 && q.words[0].id === last.id)
        [q.words[0], q.words[1]] = [q.words[1], q.words[0]];
      q.at = 0;
    }
    q.type = nextMixedType(q);
    renderQuiz();
    window.scrollTo(0, 0);
  } else if (q.at === q.words.length) finish();
  else renderQuiz();
}
function finishInfinite() {
  const q = quiz;
  view = "results";
  app.innerHTML = `<div class="question"><button class="back" id="infiniteBack">← Back</button><div class="result" ><div class="eyebrow">INFINITE MODE · SESSION COMPLETE</div><h1 style="font-size:36px">Keep what you learned.</h1><div class="result-number">${q.correct}<span style="font-size:28px"> / ${q.attempted}</span></div><p class="sub" style="margin:0 auto 24px">${q.attempted ? Math.round((100 * q.correct) / q.attempted) + "% accuracy across mixed test types." : "No answers submitted this session."} Your regular test scores stay separate.</p><div class="review-actions" style="margin:auto;justify-content:center"><button class="button primary" id="infiniteAgain">Start another session</button>${q.missed.length ? '<button class="button" id="infiniteMissed">Practise missed words</button>' : ""}</div></div>${q.missed.length ? `<h2 style="margin-top:30px">Words to revisit</h2><p class="small">Words missed at least once this session. Select any to save.</p>${setAdderMarkup("infinite-add-", "Add selected words to a custom set")}<div class="word-list">${q.missed.map((w) => `<div class="word-row"><input type="checkbox" data-infinite-missed="${w.id}" checked aria-label="Select ${w.hz}"><span class="zh">${w.hz}</span><span>${w.py}</span><span class="translation">${esc(w.en)}</span></div>`).join("")}</div>` : ""}</div>`;
  document.getElementById("infiniteBack").onclick = () => returnFromQuiz(q);
  document.getElementById("infiniteAgain").onclick = () =>
    startInfinite(q.pool, q.scope, q.customId);
  if (q.missed.length) {
    document.getElementById("infiniteMissed").onclick = () =>
      startInfinite(q.missed, q.scope, q.customId);
    bindSetAdder("infinite-add-", () =>
      Array.from(document.querySelectorAll("[data-infinite-missed]"))
        .filter((x) => x.checked)
        .map((x) => +x.dataset.infiniteMissed),
    );
  }
  window.scrollTo(0, 0);
}
function startLearnedQuiz(type) {
  const words = WORDS.filter((w) => known(w.id));
  if (!words.length) return;
  startQuiz(type, words, "learned");
}
function startQuiz(
  type,
  words,
  scope = "set",
  retry = false,
  pool = null,
  customId = null,
) {
  const selected = words || setWords(setIndex);
  if (!selected.length) return;
  quiz = {
    type,
    scope,
    customId,
    customName: customId ? customSetById(customId)?.name : "",
    pool: pool || [...selected],
    words: shuffle(selected),
    at: 0,
    correct: 0,
    missed: [],
    answered: false,
    full: scope === "set" && !words,
    retry: retry || (scope === "set" && !!words),
  };
  view = "quiz";
  renderQuiz();
  window.scrollTo(0, 0);
}
function quizLabel(q) {
  return q.scope === "theme"
    ? esc(THEMES[+q.customId].name)
    : q.scope === "all"
      ? `ALL ${COURSE_WORDS} WORDS`
      : q.scope === "custom"
        ? "CUSTOM · " + esc(q.customName || "Custom set")
        : q.scope === "learned"
          ? "ALL LEARNED WORDS"
          : esc(setTitle(setIndex));
}
function replayQuiz(q, type = q.type) {
  if (q.scope === "custom") {
    startQuiz(type, q.pool, "custom", false, null, q.customId);
    return;
  }
  if (q.scope === "learned") startQuiz(type, q.pool, "learned");
  else startQuiz(type);
}
function normalizeEnglish(value) {
  return String(value)
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(?:to |a |an |the )+/, "");
}
const ENGLISH_ALIASES = {
  1: ["possessive particle", "possession", "possessive", "of"],
  4: ["be", "is", "am", "are"],
  5: ["completion particle", "change of state particle"],
  6: ["no"],
  9: ["we", "us"],
  14: ["know how", "know how to"],
  15: ["question particle", "yes no question"],
  16: ["want", "would like", "intend to"],
  20: ["would like", "would like to", "miss", "think"],
  25: ["suggestion particle"],
  30: ["be able to", "able to"],
  32: ["have not", "has not", "did not"],
  38: ["ah"],
  49: ["complement particle"],
  52: ["ongoing state particle", "aspect particle"],
  57: ["be allowed to", "allowed to"],
  59: ["follow up question particle"],
  62: ["dont"],
  85: ["thanks"],
  96: ["enjoy"],
  102: ["yes", "thats right"],
  128: ["mm", "hmm", "yes"],
  167: ["mom", "mother", "mum", "mommy", "mummy"],
  190: ["father", "dad", "daddy"],
  192: ["apologies", "apologize", "apologise"],
  199: ["dont", "do not"],
  200: ["sorry", "excuse me"],
  224: ["mom", "mother", "mum"],
  225: ["adverbial marker", "adverbial particle"],
  230: ["you"],
  237: ["particle", "persuasion particle"],
  243: ["etc", "et cetera", "and so on", "wait"],
  248: ["physician"],
  267: ["and", "with"],
  274: ["particle", "sentence final particle"],
  288: ["dad"],
  293: ["usa", "us", "america", "united states of america"],
  315: ["hello", "hey"],
  321: ["son"],
  332: ["particle"],
  337: ["ms", "madam", "lady"],
  342: ["not at all", "fundamentally"],
  360: ["how many", "how much"],
  375: ["week"],
  378: ["father", "daddy"],
  379: ["two", "two people"],
  381: ["cant", "cannot", "can not"],
  382: ["damn", "fuck", "fucking"],
  390: ["thanks", "thank you"],
  401: ["never", "always", "ever"],
  430: ["damn", "dammit"],
  438: ["well", "properly", "carefully"],
  444: ["jerk", "bastard"],
  445: ["cup", "glass"],
  458: ["movie", "film"],
  463: ["regardless of", "no matter"],
  473: ["outcome"],
  480: ["stay", "stunned"],
  488: ["ordinal prefix"],
  492: ["officer", "commanding officer"],
  493: ["member", "employee"],
  496: ["attorney"],
  497: ["oh"],
};
function englishAnswers(w) {
  const raw = w.en.replace(/\([^)]*\)/g, "").split(/[;/]/);
  return [
    ...new Set(
      [w.en, ...raw, ...(ENGLISH_ALIASES[w.id] || [])]
        .map(normalizeEnglish)
        .filter(Boolean),
    ),
  ];
}
function matchesEnglish(w, value) {
  const input = normalizeEnglish(value);
  return !!input && englishAnswers(w).includes(input);
}
function choicesFor(w, type) {
  const key = type === "hanzi" ? "hz" : type === "pinyin" ? "py" : "en",
    chosen = [w];
  for (const x of [...shuffle(quiz.pool), ...shuffle(WORDS)]) {
    if (chosen.some((c) => c[key] === x[key] || c.hz === x.hz || c.en === x.en))
      continue;
    if (
      key !== "py" &&
      chosen.some((c) =>
        englishAnswers(c).some((a) => englishAnswers(x).includes(a)),
      )
    )
      continue;
    chosen.push(x);
    if (chosen.length === 4) break;
  }
  return shuffle(chosen);
}
function renderQuiz() {
  nav();
  const q = quiz,
    w = q.words[q.at],
    hanzi = q.type === "hanzi",
    pinyinTyped = q.type === "pinyinTyped",
    typed = q.type === "typed" || pinyinTyped,
    reverse = q.type === "reverse" || typed;
  q.answered = false;
  q.override = false;
  q.choices = typed ? [] : choicesFor(w, q.type);
  app.innerHTML = `<div class="question"><button class="back" id="exitQuiz">${q.infinite ? "End session & see results" : "← Leave test"}</button><div class="quiz-top"><span class="eyebrow" style="margin:0">${quizLabel(q)} · ${TEST_MODES[q.type].toUpperCase()} ${q.infinite ? "· ∞ INFINITE" : q.retry ? "REVIEW" : "TEST"}</span><span class="small">${q.infinite ? "Question " + (q.attempted + 1) : q.at + 1 + " / " + q.words.length}</span></div><div class="bar"><span style="width:${(q.at / q.words.length) * 100}%"></span></div><div class="quiz-prompt"><p class="small">${hanzi ? "Choose the Hanzi for this meaning." : pinyinTyped ? "Type the Pinyin for this Hanzi." : typed ? "Type one English meaning for this word." : reverse ? "Choose the English meaning for this Hanzi." : "Choose the Pinyin, including the correct tones."}</p>${hanzi ? `<h2 style="margin-top:32px;font-size:30px">${esc(w.en)}</h2><div class="hint"><button class="button ghost" id="toggleHint" aria-expanded="false" aria-controls="pinyinHint">Show Pinyin hint</button><p id="pinyinHint" class="pinyin" lang="zh-Latn" hidden>${w.py}</p></div>` : `<button class="hanzi word-pronounce" id="promptWord" lang="zh-CN" aria-label="Listen to ${w.hz}">${w.hz}</button>${reverse ? "" : `<p class="small">${esc(w.en)}</p>`}`}<div class="test-audio"><button class="button" id="quizListen" aria-label="Play word pronunciation">♪ &nbsp; Listen to word</button><div class="status" id="audioStatus" role="status"></div></div></div>${typed ? `<form id="typedForm" class="typed-form"><label for="typedAnswer">${pinyinTyped ? "Pinyin" : "English meaning"}</label><input id="typedAnswer" class="search" placeholder="${pinyinTyped ? "e.g. shi4 or mei2you" : "Type one meaning…"}" autocomplete="off" autocapitalize="off" spellcheck="false" required maxlength="200" aria-describedby="typedHelp"><p class="small" id="typedHelp">${pinyinTyped ? "Use tone numbers or marks, with or without spaces. Neutral tone: no number, 0 or 5. Use ü, v or u:. Omitted tones are accepted unless strict mode is on; wrong tones are never accepted." : "One listed meaning is enough. Common variants are accepted; you can review and self-correct after checking."}</p>${pinyinTyped ? `<label class="strict-tones"><input id="strictPinyin" type="checkbox" ${progress.pinyinStrict ? "checked" : ""}> Require every tone (neutral tones can stay unmarked)</label>` : ""}<button class="button primary" id="checkTyped" type="submit">Check answer →</button></form>` : `<div class="options ${reverse ? "english-options" : ""}">${q.choices.map((c, i) => `<button class="option" data-answer="${i}" lang="${hanzi ? "zh-CN" : reverse ? "en" : "zh-Latn"}">${esc(hanzi ? c.hz : reverse ? c.en : c.py)}</button>`).join("")}</div><p class="small option-help" id="optionHelp">Select an answer to hear its pronunciation. After answering, tap any option to listen again.</p>`}<div id="feedback"></div><div class="quiz-bottom"><span class="small" id="quizTally">${q.correct} correct so far</span><button class="button ghost" id="skip">I don’t know</button></div><p class="notice">${q.infinite ? "Infinite Mode keeps reshuffling this collection and mixes all five test types. End the session any time for a summary." : q.retry ? "Retrying missed words. This does not replace your full-set score." : q.scope === "custom" ? `All ${q.words.length} custom-set words appear once. This set has its own scores.` : q.scope === "learned" ? `All ${q.words.length} learned words appear once, across your sets. Set scores stay separate.` : `Each of the ${q.words.length} words appears once. Your best score is saved when you finish.`}</p></div>`;
  document.getElementById("exitQuiz").onclick = () =>
    q.infinite ? finishInfinite() : returnFromQuiz(q);
  document.getElementById("quizListen").onclick = () => speak(w.hz);
  if (!hanzi) document.getElementById("promptWord").onclick = () => speak(w.hz);
  if (hanzi)
    document.getElementById("toggleHint").onclick = () => {
      const content = document.getElementById("pinyinHint"),
        hint = document.getElementById("toggleHint");
      content.hidden = !content.hidden;
      hint.setAttribute("aria-expanded", String(!content.hidden));
      hint.textContent = content.hidden
        ? "Show Pinyin hint"
        : "Hide Pinyin hint";
    };
  document
    .querySelectorAll("[data-answer]")
    .forEach((b) => (b.onclick = () => chooseAnswer(+b.dataset.answer)));
  if (pinyinTyped)
    document.getElementById("strictPinyin").onchange = (e) => {
      progress.pinyinStrict = e.target.checked;
      save();
    };
  if (typed) {
    document.getElementById("typedForm").onsubmit = (e) => {
      e.preventDefault();
      const value = document.getElementById("typedAnswer").value.trim();
      if (value) answerTyped(value);
    };
    document.getElementById("typedAnswer").focus();
  }
  document.getElementById("skip").onclick = () =>
    typed ? answerTyped("", true) : answer(-1);
}
function chooseAnswer(index) {
  const choice = quiz.choices[index];
  if (!choice) return;
  speak(choice.hz);
  if (!quiz.answered) answer(index);
  else
    document
      .querySelectorAll("[data-answer]")
      .forEach((b, i) => b.classList.toggle("show-meaning", i === index));
}
function answer(index) {
  if (quiz.answered) return;
  const chosen = index >= 0 ? quiz.choices[index] : null;
  completeAnswer(
    !!chosen && chosen.id === quiz.words[quiz.at].id,
    chosen,
    "",
    index < 0,
  );
}
function answerTyped(value, skipped = false) {
  if (quiz.answered) return;
  completeAnswer(
    !skipped &&
      (quiz.type === "pinyinTyped"
        ? matchesPinyin(quiz.words[quiz.at], value, !!progress.pinyinStrict)
        : matchesEnglish(quiz.words[quiz.at], value)),
    null,
    value,
    skipped,
  );
}
function wordFeedback(w, label) {
  return `<div class="word-feedback"><p class="small">${label}</p><button class="word-pronounce feedback-word" data-feedback-word="${w.id}" lang="zh-CN" aria-label="Listen to ${w.hz}">${w.hz} ♪</button><span class="feedback-pinyin">${esc(w.py)}</span><p>${esc(w.en)}</p></div>`;
}
function completeAnswer(correct, chosen, typedValue, skipped) {
  const q = quiz;
  if (q.answered) return;
  q.answered = true;
  q.lastCorrect = correct;
  enableOptionMeanings();
  const w = q.words[q.at];
  if (q.infinite) q.attempted++;
  if (correct) q.correct++;
  else if (!q.infinite || !q.missed.some((x) => x.id === w.id))
    q.missed.push(w);
  document.querySelectorAll("[data-answer]").forEach((b, i) => {
    if (q.choices[i].id === w.id) b.classList.add("correct");
    else if (chosen && q.choices[i].id === chosen.id) b.classList.add("wrong");
  });
  if (q.type === "typed" || q.type === "pinyinTyped") {
    document.getElementById("typedAnswer").disabled = true;
    document.getElementById("checkTyped").disabled = true;
  }
  document.getElementById("skip").disabled = true;
  document.getElementById("quizTally").textContent =
    q.correct + " correct so far";
  const related =
    q.type === "typed" && !correct && !chosen && typedValue
      ? WORDS.filter(
          (x) => x.id !== w.id && matchesEnglish(x, typedValue),
        ).slice(0, 3)
      : [];
  document.getElementById("feedback").innerHTML =
    `<div class="feedback"><strong id="answerStatus" tabindex="-1" role="status">${correct ? "Nicely done." : skipped ? "A word to revisit." : "Not quite. Compare the meanings below."}</strong>${typedValue ? `<p class="typed-response">Your answer: <strong>${esc(typedValue)}</strong></p>` : ""}${q.type === "pinyinTyped" ? `<p class="numbered-answer">Numbered Pinyin: <strong>${esc(numberedPinyin(w))}</strong></p>` : ""}<div class="answer-comparison">${wordFeedback(w, "Correct word")}${!correct && chosen ? wordFeedback(chosen, "You selected — this word means") : ""}</div>${related.length ? `<div class="typed-related"><p class="small">Your English answer also matches these entries:</p>${related.map((x) => wordFeedback(x, "Related word")).join("")}</div>` : ""}${!correct && q.type === "typed" && !skipped ? '<p class="small" style="margin-top:14px">Another valid translation? Compare it with the meaning above before self-correcting.</p><button class="button ghost" id="acceptTyped" style="margin-top:10px">Count my answer as correct</button>' : ""}<button class="button primary" id="nextQuestion" style="margin-top:16px">${!q.infinite && q.at === q.words.length - 1 ? "See results" : "Next word →"}</button></div>${setAdderMarkup("answer-add-", "Add this word to a custom set")}${examplesMarkup(w, "quiz-example-")}`;
  bindSetAdder("answer-add-", () => [w.id]);
  bindExamples();
  document
    .querySelectorAll("[data-feedback-word]")
    .forEach(
      (b) => (b.onclick = () => speak(WORDS[+b.dataset.feedbackWord - 1].hz)),
    );
  if (!correct && q.type === "typed" && !skipped)
    document.getElementById("acceptTyped").onclick = acceptTypedAnswer;
  document.getElementById("nextQuestion").onclick = advanceQuiz;
  document.getElementById("answerStatus").focus();
}
function acceptTypedAnswer() {
  const q = quiz;
  if (!q.answered || q.lastCorrect || q.override || q.type !== "typed") return;
  q.override = true;
  q.lastCorrect = true;
  q.correct++;
  const id = q.words[q.at].id;
  if (!q.infinite) q.missed = q.missed.filter((w) => w.id !== id);
  document.getElementById("answerStatus").textContent =
    "Counted as correct — self-reviewed.";
  document.getElementById("acceptTyped").disabled = true;
  document.getElementById("quizTally").textContent =
    q.correct + " correct so far";
}
function finish() {
  window.scrollTo(0, 0);
  if (quiz.infinite) {
    finishInfinite();
    return;
  }
  view = "results";
  const q = quiz;
  if (q.scope === "custom" && !q.retry) {
    const set = customSetById(q.customId);
    if (
      set &&
      set.wordIds.length === q.pool.length &&
      q.pool.every((w) => set.wordIds.includes(w.id))
    ) {
      set.scores[q.type] = Math.max(set.scores[q.type] || 0, q.correct);
      save();
    }
  }
  if (q.full) {
    const k = setIndex + "-" + q.type;
    progress.scores[k] = Math.max(progress.scores[k] || 0, q.correct);
    save();
  }
  app.innerHTML = `<div class="question"><button class="back" id="backSet">← ${q.scope === "custom" ? "Back to custom set" : q.scope === "learned" ? "Your learning" : "Back to set"}</button><div class="result"><div class="eyebrow">${quizLabel(q)} · ${TEST_MODES[q.type].toUpperCase()} ${q.retry ? "REVIEW" : "TEST"} COMPLETE</div><h1 style="font-size:36px">${q.correct === q.words.length ? "Another step forward." : "Every attempt is progress."}</h1><div class="result-number">${q.correct}<span style="font-size:28px;color:#8c9787"> / ${q.words.length}</span></div><p class="sub" style="margin:0 auto 25px">${q.missed.length ? `${q.missed.length} words could use another look. A quick retry helps them stick.` : "You answered every word in this round. Keep the momentum going."}</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${q.missed.length ? '<button class="button primary" id="retry">Retry missed words</button>' : ""}${Object.entries(
    TEST_MODES,
  )
    .filter(([type]) => type !== q.type)
    .map(
      ([type, label]) =>
        `<button class="button" data-replay-mode="${type}">${label}</button>`,
    )
    .join(
      "",
    )}<button class="button ghost" id="again">Retake full test</button>${q.scope === "set" && setNext(setIndex) != null ? '<button class="button ghost" id="nextSet">Next set →</button>' : ""}</div></div>${q.missed.length ? `<h2 style="margin-top:30px">Words to revisit</h2><p class="small" style="margin-top:10px">Select the words to add to a custom set. All missed words are selected to start.</p>${setAdderMarkup("revisit-add-", "Add selected words to a custom set")}<div class="word-list">${q.missed.map((w) => `<div class="word-row"><label class="revisit-tick"><input type="checkbox" data-revisit-word="${w.id}" checked aria-label="Select ${w.hz} for custom set"></label><span class="zh">${w.hz}</span><span>${w.py}</span><span class="translation">${esc(w.en)}</span></div>`).join("")}</div>` : ""}</div>`;
  if (q.missed.length)
    bindSetAdder("revisit-add-", () =>
      Array.from(document.querySelectorAll("[data-revisit-word]"))
        .filter((input) => input.checked)
        .map((input) => +input.dataset.revisitWord),
    );
  document.getElementById("backSet").onclick = () => returnFromQuiz(q);
  const retry = document.getElementById("retry");
  if (retry)
    retry.onclick = () =>
      startQuiz(q.type, q.missed, q.scope, true, q.pool, q.customId);
  document
    .querySelectorAll("[data-replay-mode]")
    .forEach((b) => (b.onclick = () => replayQuiz(q, b.dataset.replayMode)));
  document.getElementById("again").onclick = () => replayQuiz(q);
  const ns = document.getElementById("nextSet");
  if (ns) ns.onclick = () => openSet(setNext(setIndex));
}
