const rules = [
  [
    "Subject + verb + object",
    "Put the person doing the action first, then the verb, then what the action affects. Use 是 to identify a thing. For a description, put 很 before the adjective.",
  ],
  [
    "Number + classifier + noun",
    "Place a measure word between a number and the noun. Use 两 for two before the measure word. To show ownership, put 的 between the owner and the object.",
  ],
  [
    "不 or 没 + verb",
    "Use 不 for a habit, intention or state. Choose 没 when an action did not happen. To say you do not have something, use 没有 before the noun.",
  ],
  [
    "Statement + 吗？",
    "Add 吗 to turn a statement into a yes-or-no question. You can also repeat the verb around 不, as in 想不想. With a question word like 谁, leave it in the answer’s usual position and skip 吗.",
  ],
  [
    "Subject + time + action",
    "Place time before the action. It can come before or after the subject. To say who joins you, put 跟 + person before the verb.",
  ],
  [
    "Subject + modal + action",
    "Put a wish, ability, permission or obligation before the action. 想 means “would like to”, 可以 gives permission and 应该 expresses advice. The next verb keeps its usual form.",
  ],
  [
    "正在 + action · verb + 过",
    "Put 正在 before an ongoing action. Add 过 directly after a verb to talk about experience, or 了 to mark a completed event. Use 还没 for “not yet”.",
  ],
  [
    "A + 比 + B + adjective",
    "Put the comparison word 比 between the things you compare, then finish with an adjective. Leave out 很 in this pattern. For an equal comparison, use 跟 … 一样.",
  ],
  [
    "请 + action · action + 吧",
    "Start with 请 for a polite request and 别 to ask someone to stop. End a shared suggestion with 吧. 能不能 introduces a question about whether someone can help.",
  ],
  [
    "Verb + result",
    "Put the result immediately after the action. 找 means “look for” and 找到 means “find”. Slip 得 or 不 between the verb and its result to say whether it is possible.",
  ],
  [
    "Verb + direction + 来 or 去",
    "After the verb, use a direction such as 进 or 出. End with 来 for movement towards the speaker and 去 for movement away. A destination goes before 来 or 去.",
  ],
  [
    "因为 … 所以 …",
    "Give a reason after 因为 and its result after 所以. Contrast two clauses with 虽然 … 但是 … or link a condition and outcome with 如果 … 就 ….",
  ],
  [
    "Action + 之前 or 以后",
    "Attach 之前 or 以后 to the action you use as a time reference. 吃饭之前 means “before eating” and 吃饭以后 means “after eating”. Use 一 … 就 … when the second action follows immediately.",
  ],
  [
    "Description + 的 + noun",
    "Put the entire description in front of the noun it identifies. End the description with 的, where English often uses “who” or “that” after the noun.",
  ],
  [
    "Subject + 把 + object + result",
    "Use 把 to move a known object before the verb and say what happens to it. In a passive sentence, the affected object comes before 被. Use 是 … 的 to highlight a detail of a known event.",
  ],
  [
    "Subject + focus word + verb",
    "Place 都, 也 or 只 before the predicate they affect. 都 includes the whole group, 也 adds another person or action, and 只 limits the statement.",
  ],
  [
    "只要 … 就 … · 只有 … 才 …",
    "Use 只要 with 就 when a condition is enough. Use 只有 with 才 when the condition is required. For a result that holds even under difficult conditions, use 即使 … 也 ….",
  ],
  [
    "Subject + 觉得 + clause",
    "Follow 觉得, 听说 or 以为 with a complete thought. English “that” needs no extra word. Use 以为 for a previous assumption, often one that turned out to be mistaken.",
  ],
  [
    "Clause + 吗, 呢 or 吧",
    "Finish a yes-or-no question with 吗. Use 呢 to ask “what about …?” or underline an ongoing action. Use 吧 when checking an assumption.",
  ],
  [
    "Speaking frame + clause",
    "Start with a short phrase that signals your intention. 我的意思是 clarifies your point, 说实话 introduces a frank comment and 对了 brings up another thought.",
  ],
];
const exerciseTypes = [
  {
    title: "Translate into Chinese",
    description: "Choose the Chinese tiles in order.",
  },
  {
    title: "Translate into English",
    description: "Choose the English tiles in order.",
  },
  {
    title: "Tap what you hear",
    description: "Listen, then rebuild the sentence in Chinese.",
  },
];
let chosenTheme = -1,
  lessonQuery = "",
  lesson = null,
  round = null;
const randomTopic = () => Math.floor(Math.random() * THEMES.length);
const lessonResults = (i) => Object.values(progress.grammar[i] || {});
const lessonBest = (i) =>
  lessonResults(i).length ? Math.max(...lessonResults(i)) : null;
const themePicker = (id, current) =>
  `<label class="theme-picker" for="${id}"><span>Practice theme</span><select class="select" id="${id}"><option value="-1">Random theme</option>${themeOptions(current)}</select></label>`;
const formulaKey =
  "S = subject · V = verb · O = object · N = noun · Adj = adjective · MW = measure word · C = clause";
function grammarHome(theme = -1) {
  view = "grammar";
  nav(true);
  chosenTheme = theme;
  lessonQuery = "";
  const done = STAGES.filter((s, i) => lessonBest(i) !== null).length;
  app.innerHTML = `
 <div class="grammar-heading"><div><div class="eyebrow"><span class="rule"></span>Grammar · ${done} of 20 lessons practised</div><h1>Sentence builder</h1>
 <p class="sub">Pick a lesson. Read the rule, then build six sentences from tiles.</p></div>
 ${themePicker("grammarTheme", theme)}</div>
 <div class="lesson-tools">
 <h2>Grammar lessons</h2>
 <label class="finder">${icon("search", 18)}<input id="lessonSearch" type="search" aria-label="Search lessons or patterns" placeholder="Search lessons or patterns…"></label>
 </div>
 <div class="lessons" id="lessons"></div>
 <p class="notice">The 20 lessons include all 432 numbered patterns from your curriculum. Each lesson has a themed round and a library of original examples.</p>`;
  el("grammarTheme").onchange = (e) => {
    chosenTheme = Number(e.target.value);
    drawLessons();
  };
  el("lessonSearch").oninput = (e) => {
    lessonQuery = e.target.value;
    drawLessons();
  };
  drawLessons();
}
function patternMatch(p, q) {
  return searchText(
    [p.id, p.form, p.meaning, p.hz, p.py, p.en].join(" "),
  ).includes(q);
}
function drawLessons() {
  const query = searchText(lessonQuery);
  el("lessons").innerHTML =
    STAGES.map((s, i) => {
      const match = query && s.patterns.find((p) => patternMatch(p, query));
      if (
        query &&
        !match &&
        !searchText(num(i) + s.name + rules[i][0]).includes(query)
      )
        return "";
      const score =
        chosenTheme < 0 ? lessonBest(i) : progress.grammar[i]?.[chosenTheme];
      return `<button class="lesson-entry" data-lesson="${i}">
     <span class="lesson-num ${score === 6 ? "done" : ""}">${score === 6 ? icon("check") : num(i)}</span>
     <span class="lesson-label"><strong>${esc(s.name)}</strong>
     <span>${match ? esc(match.id + " · " + match.form) : esc(rules[i][0])}</span>
     <small>${s.patterns.length} patterns${score != null ? " · Best " + score + "/6" : ""}</small></span>${icon("chevron-right", 18)}
   </button>`;
    }).join("") ||
    '<p class="empty">No lessons found. Try “time”, “比” or a pattern ID like G015.</p>';
  document
    .querySelectorAll("[data-lesson]")
    .forEach((b) => (b.onclick = () => openLesson(+b.dataset.lesson)));
}
function openLesson(i, theme = chosenTheme, variation = 0) {
  const topic = theme < 0 ? randomTopic() : theme;
  lesson = {
    i,
    topic,
    stage: STAGES[i],
    theme,
    variation,
    examples: themedSentences(i, topic, variation),
  };
  lessonPage();
}
function themeTag(topic) {
  return `<span class="theme-tag">${icon(themeIcons[topic], 17)}${esc(THEMES[topic].name)}</span>`;
}
function readExample(s, idx, label = "Listen to sentence") {
  return `<div class="example-line"><p class="example-hanzi" lang="zh-CN">${esc(s.hz)}</p>
 <button class="sound" data-read="${idx}" aria-label="${label}">${icon("volume-2", 18)}</button></div>
 <p class="example-pinyin" lang="zh-Latn">${esc(s.py)}</p><p class="example-english">${esc(s.en)}</p>`;
}
function lessonPage() {
  view = "lesson";
  nav(true);
  const { i, stage, examples, topic, theme } = lesson;
  const best = progress.grammar[i]?.[topic];
  const matches =
    lessonQuery &&
    stage.patterns.some((p) => patternMatch(p, searchText(lessonQuery)));
  app.innerHTML = `<div class="lesson-page">
 <button class="back" id="allLessons">← All grammar lessons</button>
 <div class="eyebrow">Lesson ${num(i)} of 20</div>
 <h1>${esc(stage.name)}</h1>
 <div class="lesson-layout">
  <section class="teach">
    <div class="rule-box"><div class="eyebrow">The rule</div><h2>${esc(rules[i][0])}</h2>
    <p>${esc(rules[i][1])}</p></div>
    <div class="worked">
      <div class="section-head"><h3>Worked example</h3>
      <button id="anotherExample" class="text-link">Next example ${icon("arrow-right", 16)}</button></div>
      <div id="model"></div><div role="status" class="status" id="audioStatus"></div>
    </div>
  </section>
  <aside class="setup">
   <h2>Practice round</h2>
   ${themePicker("roundTheme", theme)}
   <p class="small" id="chosen">${theme < 0 ? "Selected at random · " + esc(THEMES[topic].name) : "Six sentences on this theme"}</p>
   <div class="format-list">${["languages", "book-open", "headphones"].map((name, k) => `<div>${icon(name, 18)}${exerciseTypes[k].title}<span>× 2</span></div>`).join("")}</div>
   <button class="button primary" id="practise">Start practice ${icon("arrow-right", 18)}</button>
   ${best != null ? `<p class="small">Best for this theme · ${best}/6</p>` : ""}
  </aside>
 </div>
 <details class="more-rules" ${matches ? "open" : ""} id="library">
  <summary>Pattern library <span>${stage.patterns.length} examples</span></summary>
  <p>${esc(stage.note)}</p>
  <p class="small">These drills use the original curriculum examples. Your selected theme applies to the six-sentence round above.</p>
  <label class="finder">${icon("search", 17)}<input type="search" id="patternSearch" value="${matches ? esc(lessonQuery) : ""}" placeholder="Find a pattern" aria-label="Find a pattern"></label>
  <p class="small">${formulaKey}</p><div id="patterns"></div>
 </details>
 <details class="more-rules"><summary>Speaking checkpoint</summary><p>${esc(stage.checkpoint)}</p></details>
 </div>`;
  el("allLessons").onclick = () => grammarHome(chosenTheme);
  el("roundTheme").onchange = (e) => {
    chosenTheme = Number(e.target.value);
    openLesson(i, chosenTheme);
  };
  let sample = 0;
  const display = () => {
    const ex = examples[sample];
    el("model").innerHTML =
      `<p class="example-rule">${esc(ex.pattern.form)}</p>${readExample(ex, sample)}`;
    el("model").querySelector("[data-read]").onclick = () => speak(ex.hz);
  };
  display();
  el("anotherExample").onclick = () => {
    sample = (sample + 1) % examples.length;
    display();
  };
  el("practise").onclick = () =>
    startRound(examples.map((s, k) => ({ s, type: k % 3 })));
  el("patternSearch").oninput = renderPatterns;
  renderPatterns();
}
function renderPatterns() {
  const list = lesson.stage.patterns.filter((p) =>
    patternMatch(p, searchText(el("patternSearch").value)),
  );
  el("patterns").innerHTML =
    list
      .map(
        (p, j) => `<article class="reference-example">
 <div class="eyebrow">${p.id} · ${esc(p.meaning)}</div>
 <h3>${esc(p.form)}</h3>${readExample(p, j)}<div class="status" id="libAudio${j}" role="status"></div>
 <button class="text-link" data-drill="${j}">Practise this example ${icon("arrow-right", 16)}</button>
 </article>`,
      )
      .join("") || '<p class="empty">No matching patterns in this lesson.</p>';
  el("patterns")
    .querySelectorAll("[data-read]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          speak(list[+b.dataset.read].hz, "libAudio" + b.dataset.read)),
    );
  el("patterns")
    .querySelectorAll("[data-drill]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          const s = sourceExample(list[+b.dataset.drill]);
          startRound(
            [0, 1, 2].map((type) => ({ type, s })),
            true,
          );
        }),
    );
}

function startRound(items, reference = false, retry = false) {
  round = {
    items,
    reference,
    retry,
    at: 0,
    score: 0,
    missed: [],
    noAudio: false,
  };
  nextExercise();
}
function makeBank(item) {
  const english = item.type === 1;
  const tiles = english ? item.s.e : item.s.z;
  const extra = english
    ? [
        "never",
        "already",
        "always",
        "sometimes",
        "yesterday",
        "still",
        "too",
        "tomorrow",
      ]
    : [
        "没",
        "才",
        "又",
        "在",
        "很",
        "都",
        "也",
        "还",
        "想",
        "从来",
        "要",
        "已经",
        "会",
        "就",
      ];
  const distractors = shuffle(extra.filter((w) => !tiles.includes(w))).slice(
    0,
    2,
  );
  const all = shuffle([...tiles, ...distractors]);
  if (
    tiles.length > 1 &&
    all.filter((t) => !distractors.includes(t)).join("|") === tiles.join("|")
  ) {
    const a = all.indexOf(tiles[0]),
      b = all.indexOf(tiles.find((w) => w !== tiles[0]) ?? tiles[0]);
    [all[a], all[b]] = [all[b], all[a]];
  }
  return all;
}
function nextExercise() {
  const r = round;
  if (r.at === r.items.length) {
    finishRound();
    return;
  }
  const item = r.items[r.at];
  r.type = r.noAudio && item.type === 2 ? 0 : item.type;
  r.item = item;
  r.bank = makeBank(item);
  r.selected = [];
  r.checked = false;
  exercisePage();
}
function exercisePage() {
  view = "exercise";
  nav(true);
  const r = round,
    { s } = r.item,
    t = r.type;
  const progressN = r.at,
    total = r.items.length;
  const listen = t === 2,
    english = t === 1;
  app.innerHTML = `<section class="exercise">
  <div class="exercise-progress">
   <button class="plain" id="exitRound" aria-label="Back to lesson">${icon("x", 23)}</button>
   ${bar(progressN, total)}<span>${progressN + 1} / ${total}</span>
  </div>
  <div class="exercise-tag"><span>Lesson ${num(lesson.i)}</span><i>·</i>${r.reference ? esc(s.pattern.id) : themeTag(lesson.topic)}</div>
  <h1>${exerciseTypes[t].title}</h1>
  <p class="small">${exerciseTypes[t].description}</p>
  <div class="prompt-box">
    <span class="speaker-seal" lang="zh-CN">${listen ? "听" : english ? "译" : "写"}</span>
    <div class="bubble">
     ${
       listen
         ? `<button class="play normal" id="hear">${icon("volume-2", 25)} Listen</button><button class="play" id="slow">${icon("turtle", 25)} Slow</button>`
         : english
           ? `<button class="play" id="hear" aria-label="Listen to sentence">${icon("volume-2", 25)}</button><span lang="zh-CN">${esc(s.hz)}</span>`
           : esc(s.en)
     }
    </div>
  </div>
  <p class="status" id="audioStatus" role="status"></p>
  <div class="answer-wrap"><div class="answer-line" id="answerLine" aria-label="Your sentence" aria-live="polite"></div><button class="plain" id="undo" aria-label="Undo last tile" title="Undo last tile">${icon("undo-2", 19)}</button></div>
  <div class="word-bank" id="tileBank" aria-label="Word bank"></div>
  <div class="hints">
   ${listen ? '<button class="text-link" id="noSound">Can’t listen now</button>' : `<button class="text-link" aria-expanded="false" id="hint">${icon("lightbulb", 17)} ${english ? "Show Pinyin" : "Show pattern"}</button>`}
   <button class="text-link" id="clear">Clear answer</button>
  </div>
  <p class="hint-box" id="hintBox" hidden>${esc(english ? s.py : s.pattern.form)}</p>
  <div id="exFeedback" aria-live="polite"></div>
  <div class="exercise-actions" id="checkActions"><button class="text-link" id="skipSentence">I don’t know</button><button class="button primary" id="checkSentence" disabled>Check ${icon("check", 19)}</button></div>
 </section>`;
  el("exitRound").onclick = lessonPage;
  if (el("hear")) el("hear").onclick = () => speak(s.hz, "audioStatus", 0.92);
  if (listen) {
    el("slow").onclick = () => speak(s.hz, "audioStatus", 0.55);
    el("noSound").onclick = () => {
      r.noAudio = true;
      r.type = 0;
      exercisePage();
    };
    speak(s.hz, "audioStatus", 0.92);
  } else
    el("hint").onclick = () => {
      const hint = el("hintBox");
      hint.hidden = !hint.hidden;
      el("hint").setAttribute("aria-expanded", String(!hint.hidden));
      el("hint").innerHTML =
        icon("lightbulb", 17) +
        (hint.hidden ? " Show " : " Hide ") +
        (english ? "Pinyin" : "pattern");
    };
  el("undo").onclick = () => {
    r.selected.pop();
    drawTiles();
  };
  el("clear").onclick = () => {
    r.selected = [];
    drawTiles();
  };
  el("checkSentence").onclick = () => checkSentence(false);
  el("skipSentence").onclick = () => checkSentence(true);
  drawTiles();
}
function drawTiles() {
  const r = round;
  const lang = r.type === 1 ? "en" : "zh-CN";
  const focused = document.activeElement;
  el("answerLine").innerHTML = r.selected
    .map(
      (i, j) =>
        `<button class="tile picked" data-remove="${j}" aria-label="Remove ${esc(r.bank[i])}" lang="${lang}">${esc(r.bank[i])}</button>`,
    )
    .join("");
  el("tileBank").innerHTML = r.bank
    .map(
      (w, i) =>
        `<button class="tile" data-tile="${i}" lang="${lang}" ${r.selected.includes(i) ? "disabled" : ""}>${esc(w)}</button>`,
    )
    .join("");
  document.querySelectorAll("[data-tile]").forEach(
    (b) =>
      (b.onclick = () => {
        const index = +b.dataset.tile;
        if (r.checked || r.selected.includes(index)) return;
        r.selected.push(index);
        drawTiles();
      }),
  );
  document.querySelectorAll("[data-remove]").forEach(
    (b) =>
      (b.onclick = () => {
        if (!r.checked) {
          r.selected.splice(+b.dataset.remove, 1);
          drawTiles();
        }
      }),
  );
  for (const id of ["undo", "checkSentence", "clear"])
    el(id).disabled = !r.selected.length || r.checked;
  if (focused?.matches("[data-tile],[data-remove]")) {
    const buttons = [...document.querySelectorAll("[data-tile]:enabled")];
    (
      buttons.find((b) => +b.dataset.tile > +focused.dataset.tile) ||
      buttons[0] ||
      el("checkSentence")
    ).focus({ preventScroll: true });
  }
}
function validSentence(s, type, answer) {
  const en = type === 1;
  const target = en ? s.e : s.z;
  const norm = (a) =>
    a
      .join(en ? " " : "")
      .toLowerCase()
      .replaceAll("’", "'");
  const solutions = [target];
  // Mandarin time expressions may stand before the subject.
  if (
    type === 0 &&
    ["我", "我们", "他们", "你"].includes(target[0]) &&
    ["今天", "明天", "下午", "晚上", "昨天"].includes(target[1])
  ) {
    solutions.push([target[1], target[0], ...target.slice(2)]);
  }
  if (
    type === 0 &&
    ["今天", "明天", "下午", "晚上", "昨天"].includes(target[0]) &&
    ["我", "我们", "他们", "你"].includes(target[1])
  ) {
    solutions.push([target[1], target[0], ...target.slice(2)]);
  }
  if (
    en &&
    ["today", "tomorrow", "yesterday"].includes(target.at(-1)?.toLowerCase())
  )
    solutions.push([target.at(-1), ...target.slice(0, -1)]);
  return solutions.some((a) => norm(a) === norm(answer));
}
function checkSentence(skip) {
  const r = round;
  if (r.checked || (!skip && !r.selected.length)) return;
  r.checked = true;
  const { s } = r.item;
  const correct =
    !skip &&
    validSentence(
      s,
      r.type,
      r.selected.map((i) => r.bank[i]),
    );
  if (correct) r.score++;
  else r.missed.push(r.item);
  document
    .querySelectorAll(".exercise .tile, #undo")
    .forEach((b) => (b.disabled = true));
  el("checkActions").hidden = true;
  document.querySelector(".hints").hidden = true;
  el("hintBox").hidden = true;
  document.querySelector(".exercise-progress .bar span").style.width =
    ((r.at + 1) * 100) / r.items.length + "%";
  el("exFeedback").innerHTML =
    `<div class="response ${correct ? "right" : "wrong"}">
 <h2>${correct ? "Correct!" : skip ? "Here’s the sentence" : "Compare your sentence"}</h2>
 ${readExample(s, "response")}
 <p class="pattern-note">${esc(s.pattern.form)} · ${esc(s.pattern.meaning)}</p>
 <button class="button primary" id="advance">${r.at + 1 === r.items.length ? "See results" : "Continue"} ${icon("arrow-right", 18)}</button></div>`;
  el("exFeedback").querySelector("[data-read]").onclick = () => speak(s.hz);
  el("advance").onclick = () => {
    r.at++;
    nextExercise();
  };
  el("advance").focus({ preventScroll: true });
  el("exFeedback").scrollIntoView({ block: "nearest" });
}
function finishRound() {
  view = "grammar-results";
  nav(true);
  const r = round,
    { i, topic, stage, theme, variation } = lesson;
  if (!r.retry && !r.reference) {
    progress.grammar[i] ??= {};
    progress.grammar[i][topic] = Math.max(
      progress.grammar[i][topic] || 0,
      r.score,
    );
    save();
  }
  app.innerHTML = `<div class="question">
 <button class="back" id="returnLesson">← Lesson ${num(i)}</button>
 <div class="result"><div class="eyebrow">${r.reference ? "Pattern drill" : esc(THEMES[topic].name)} · ${r.retry ? "Review" : "Round"} complete</div>
 <h1>${r.missed.length ? "Keep practising" : "All correct!"}</h1>
 <div class="result-number">${r.score} / ${r.items.length}</div><p>${esc(stage.name)}</p>
 <div class="result-links">
 ${r.missed.length ? '<button class="button primary" id="redo">Retry missed sentences</button>' : ""}
 <button class="button" id="newRound">${r.reference ? "Repeat drill" : "Another round"}</button>
 ${i < 19 && !r.reference ? '<button class="button" id="nextLesson">Next lesson →</button>' : ""}
 <button class="button" id="browseLessons">All lessons</button></div></div>
 ${r.missed.length ? '<h2 class="review-title">Sentences to revisit</h2>' + r.missed.map(({ s }, j) => `<div class="reference-example">${readExample(s, j)}<p class="small">${esc(s.pattern.form)}</p></div>`).join("") : ""}
 <div id="audioStatus" class="status" role="status"></div></div>`;
  el("returnLesson").onclick = lessonPage;
  el("browseLessons").onclick = () => grammarHome(chosenTheme);
  if (el("redo"))
    el("redo").onclick = () => startRound(r.missed, r.reference, true);
  if (el("nextLesson"))
    el("nextLesson").onclick = () => openLesson(i + 1, theme);
  el("newRound").onclick = () => {
    if (r.reference) {
      startRound(
        [0, 1, 2].map((type) => ({ s: r.items[0].s, type })),
        true,
      );
      return;
    }
    openLesson(i, theme, variation + 1);
    startRound(
      lesson.examples.map((s, k) => ({ s, type: (k + variation + 1) % 3 })),
    );
  };
  document
    .querySelectorAll("[data-read]")
    .forEach((b) => (b.onclick = () => speak(r.missed[+b.dataset.read].s.hz)));
}
