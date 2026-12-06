"use strict";

const $ = (id) => document.getElementById(id);

let quiz = null;      // the whole file, cleaned
let current = [];     // questions of the running attempt
let showAll = false;  // results: all questions or only mistakes
let picks = new Map();// question id -> Set of chosen option ids
let deadline = null;  // end time of a timed quiz, or null

/* ---------- reading and checking the file ---------- */

function parseQuiz(raw) {
  let data;
  try { data = JSON.parse(raw.replace(/^﻿/, "")); }
  catch (e) { throw new Error("This is not valid JSON: " + e.message); }

  if (!data || !Array.isArray(data.questions) || !data.questions.length)
    throw new Error('The file needs a non-empty "questions" list.');
  if (!Array.isArray(data.answers))
    throw new Error('The file needs an "answers" list at the end.');

  const key = new Map();
  const why = new Map();
  for (const a of data.answers) {
    if (!a || a.id === undefined || !Array.isArray(a.answers))
      throw new Error('Each answer must look like {"id": 1, "answers": ["2"]}.');
    if (key.has(String(a.id))) throw new Error(`Answer ${a.id} appears twice.`);
    key.set(String(a.id), [...new Set(a.answers.map(String))]);
    if (typeof a.explanation === "string") why.set(String(a.id), a.explanation.trim());
  }

  const seen = new Set();
  const questions = data.questions.map((q, i) => {
    const where = `Question ${q?.id ?? "#" + (i + 1)}`;
    if (!q || q.id === undefined) throw new Error(`${where} has no "id".`);
    const id = String(q.id);
    if (seen.has(id)) throw new Error(`${where}: this id is used twice.`);
    seen.add(id);
    if (typeof q.question !== "string" || !q.question.trim())
      throw new Error(`${where} has no "question" text.`);
    if (q.type !== "single" && q.type !== "multiple")
      throw new Error(`${where}: "type" must be "single" or "multiple".`);
    if (!Array.isArray(q.options) || q.options.length < 2)
      throw new Error(`${where} needs at least 2 options.`);

    const options = q.options.map((o) => {
      const entries = o && typeof o === "object" ? Object.entries(o) : [];
      if (entries.length !== 1)
        throw new Error(`${where}: each option must look like {"1": "text"}.`);
      return { id: entries[0][0], text: String(entries[0][1]) };
    });
    const ids = new Set(options.map((o) => o.id));
    if (ids.size !== options.length) throw new Error(`${where} repeats an option number.`);

    const correct = key.get(id);
    if (!correct || !correct.length) throw new Error(`${where} has no answer in "answers".`);
    const unknown = correct.find((c) => !ids.has(c));
    if (unknown !== undefined) throw new Error(`${where}: answer "${unknown}" is not one of its options.`);
    if (q.type === "single" && correct.length !== 1)
      throw new Error(`${where} is "single" but has ${correct.length} correct answers.`);

    return { id, number: i + 1, text: q.question, type: q.type, options, correct, explanation: why.get(id) || "" };
  });

  return { title: typeof data.title === "string" ? data.title : "", questions };
}

/* ---------- helpers ---------- */

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function shuffled(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function show(name) {
  for (const id of ["home", "quiz", "results"]) $(id).hidden = id !== name;
  window.scrollTo(0, 0);
  save();
}

function questionBlock(q, index) {
  return el("fieldset", { className: "question" },
    el("div", { className: "title" },
      el("span", { className: "num", textContent: index + 1 + "." }),
      el("span", { className: "text", dir: "auto", textContent: q.text })),
    el("p", { className: "hint", textContent: q.type === "single" ? "(one answer)" : "(one or more answers)" }));
}

/* ---------- the quiz ---------- */

function start(questions) {
  const mix = $("shuffle").checked;
  current = (mix ? shuffled(questions) : questions)
    .map((q) => ({ ...q, options: mix ? shuffled(q.options) : q.options }));
  picks = new Map(current.map((q) => [q.id, new Set()]));

  $("quizTitle").textContent = quiz.title;
  $("form").replaceChildren(...current.map((q, i) => {
    const block = questionBlock(q, i);
    for (const o of q.options) {
      const input = el("input", { type: q.type === "single" ? "radio" : "checkbox", name: "q" + q.id, value: o.id });
      block.append(el("label", { className: "option" }, input, el("span", { dir: "auto", textContent: o.text })));
    }
    block.addEventListener("change", () => {
      picks.set(q.id, new Set([...block.querySelectorAll("input:checked")].map((n) => n.value)));
      updateProgress();
    });
    return block;
  }));
  updateProgress();
  show("quiz");
  startTimer();
}

const answeredCount = () => [...picks.values()].filter((s) => s.size).length;

function updateProgress() {
  $("progress").textContent = `${answeredCount()} of ${current.length} answered`;
}

/* ---------- correction ---------- */

// A question counts only if the chosen set is exactly the correct set.
function isRight(q) {
  const chosen = picks.get(q.id);
  return chosen.size === q.correct.length && q.correct.every((c) => chosen.has(c));
}

function finish(timeUp) {
  const missing = current.length - answeredCount();
  if (timeUp !== true && missing && !confirm(`${missing} question(s) without an answer. Hand in anyway?`)) return;
  showAll = false;
  renderResults();
  show("results");
}

function renderResults() {
  const wrong = current.filter((q) => !isRight(q));
  const good = current.length - wrong.length;
  const mark = Math.round((good / current.length) * 2000) / 100;

  $("score").textContent = `${mark} / 20`;
  $("summary").textContent = `${good} right, ${wrong.length} wrong, out of ${current.length}. ` +
    (wrong.length ? "Here is what to review." : "No mistakes, well done.");
  $("redoWrong").hidden = !wrong.length;
  $("toggle").textContent = showAll ? "show only my mistakes" : "show all questions";

  const list = showAll ? current : wrong;
  $("review").replaceChildren(...list.map((q) => {
    const block = questionBlock(q, current.indexOf(q));
    const chosen = picks.get(q.id);
    if (!chosen.size) block.append(el("p", { className: "red", textContent: "You did not answer." }));
    for (const o of q.options) {
      const picked = chosen.has(o.id);
      const correct = q.correct.includes(o.id);
      let symbol = "", cls = "", note = "";
      if (picked && correct) [symbol, cls, note] = ["✓", "good", "your answer, correct"];
      else if (picked) [symbol, cls, note] = ["✗", "bad", "your answer, wrong"];
      else if (correct) [symbol, cls, note] = ["○", "missed", "correct answer, you missed it"];
      block.append(el("div", { className: `option answer ${cls}` },
        el("span", { className: "mark", textContent: symbol }),
        el("span", {},
          el("span", { className: "label", dir: "auto", textContent: o.text }),
          el("span", { className: "note", textContent: note ? `  (${note})` : "" }))));
    }
    if (q.explanation) block.append(el("p", { className: "why", dir: "auto", textContent: "Why: " + q.explanation }));
    return block;
  }));
}

/* ---------- events ---------- */

async function openFile(file) {
  if (!file) return;
  $("error").textContent = "";
  try {
    quiz = parseQuiz(await file.text());
    start(quiz.questions);
  } catch (e) {
    $("error").textContent = e.message;
  }
}

function goHome() {
  quiz = null;
  $("file").value = "";
  show("home");
}

$("file").addEventListener("change", (e) => openFile(e.target.files[0]));
for (const type of ["dragover", "drop"]) {
  window.addEventListener(type, (e) => e.preventDefault());
}
$("drop").addEventListener("dragover", () => $("drop").classList.add("over"));
$("drop").addEventListener("dragleave", () => $("drop").classList.remove("over"));
$("drop").addEventListener("drop", (e) => {
  $("drop").classList.remove("over");
  openFile(e.dataTransfer.files[0]);
});

$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("prompt").textContent);
    $("copied").textContent = "copied, now paste it to your AI";
  } catch {
    document.querySelector(".hintbox").open = true;
    getSelection().selectAllChildren($("prompt"));
    $("copied").textContent = "text selected, press Ctrl+C";
  }
});

$("form").addEventListener("submit", (e) => e.preventDefault());
$("finish").addEventListener("click", finish);
$("quit").addEventListener("click", () => {
  if (!answeredCount() || confirm("Close this file? Your answers will be lost.")) goHome();
});
$("toggle").addEventListener("click", () => { showAll = !showAll; renderResults(); });
$("redoWrong").addEventListener("click", () => start(current.filter((q) => !isRight(q))));
$("redoAll").addEventListener("click", () => start(quiz.questions));
$("another").addEventListener("click", goHome);


/* ---------- night mode ---------- */

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("theme").textContent = theme === "dark" ? "day mode" : "night mode";
}

let savedTheme = null;
try { savedTheme = localStorage.getItem("qcm-theme"); } catch {}
setTheme(savedTheme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

$("theme").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(next);
  try { localStorage.setItem("qcm-theme", next); } catch {}
});

/* ---------- saving progress ---------- */

const SAVE_KEY = "qcm-progress";

function save() {
  try {
    if (!quiz) return localStorage.removeItem(SAVE_KEY);
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      quiz,
      current,
      picks: [...picks].map(([id, set]) => [id, [...set]]),
      view: $("results").hidden ? "quiz" : "results",
      showAll,
      shuffle: $("shuffle").checked,
      deadline,
      timed: $("timed").checked,
      minutes: $("minutes").value,
    }));
  } catch {} // storage blocked or full: the quiz still works
}

function restore() {
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!data) return;
    quiz = data.quiz;
    $("shuffle").checked = false;   // keep the saved order
    $("timed").checked = false;
    start(data.current);
    $("shuffle").checked = data.shuffle;
    deadline = data.deadline || null;
    $("timed").checked = !!data.timed;
    $("minutes").value = data.minutes || 30;
    $("durationRow").hidden = !data.timed;
    picks = new Map(data.picks.map(([id, list]) => [id, new Set(list)]));
    [...$("form").children].forEach((block, i) => {
      const chosen = picks.get(current[i].id);
      block.querySelectorAll("input").forEach((n) => { n.checked = chosen.has(n.value); });
    });
    updateProgress();
    if (data.view === "results") {
      showAll = data.showAll;
      renderResults();
      show("results");
    } else {
      save();
    }
    tick();
  } catch {
    quiz = null;                    // damaged save: start clean
    show("home");
  }
}

$("form").addEventListener("change", save);
$("toggle").addEventListener("click", save);
$("shuffle").addEventListener("change", save);
restore();

/* ---------- timer ---------- */

function startTimer() {
  const minutes = Math.max(1, Math.floor(Number($("minutes").value)) || 30);
  deadline = $("timed").checked ? Date.now() + minutes * 60000 : null;
  save();
  tick();
}

function tick() {
  $("clock").hidden = !deadline;
  if (!deadline || $("quiz").hidden) return;
  const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  const seconds = String(left % 60).padStart(2, "0");
  $("clock").textContent = `time left: ${Math.floor(left / 60)}:${seconds}`;
  if (left === 0) {
    deadline = null;
    finish(true);
    $("summary").textContent = "Time is up. " + $("summary").textContent;
  }
}

$("timed").addEventListener("change", () => {
  $("durationRow").hidden = !$("timed").checked;
});
setInterval(tick, 250);
