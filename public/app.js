// StarQuest Academy game logic. Gameplay is fully client-side; only the final
// anonymous badge (level/score/stars) is sent to the server for Stellar
// testnet recording. No name or personal data is ever collected.
const $ = (id) => document.getElementById(id);
const TOTAL = 10;
let level = 1, qIndex = 0, score = 0, correct = 0, streak = 0, current = null, locked = false;
const LEVEL_NAMES = { 1: "Level 1 · Sprout", 2: "Level 2 · Rocket", 3: "Level 3 · Galaxy" };
const CHEERS = ["Brilliant! ⭐", "You got it! 🚀", "Super brain! 🧠", "Exactly right! 🎉", "Star work! 🌟"];

const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
function makeQuestion() {
  let a, b, op, answer;
  if (level === 1) {
    op = Math.random() < 0.5 ? "+" : "−";
    a = rnd(2, 20); b = rnd(1, 20);
    if (op === "−" && b > a) [a, b] = [b, a];
    answer = op === "+" ? a + b : a - b;
  } else if (level === 2) {
    if (Math.random() < 0.6) { op = "×"; a = rnd(2, 9); b = rnd(2, 9); answer = a * b; }
    else { op = "÷"; b = rnd(2, 9); answer = rnd(2, 9); a = b * answer; }
  } else {
    const kind = rnd(1, 4);
    if (kind === 1) { op = "+"; a = rnd(25, 180); b = rnd(15, 160); answer = a + b; }
    else if (kind === 2) { op = "−"; a = rnd(60, 300); b = rnd(15, a - 5); answer = a - b; }
    else if (kind === 3) { op = "×"; a = rnd(3, 15); b = rnd(3, 12); answer = a * b; }
    else { op = "÷"; b = rnd(3, 12); answer = rnd(3, 15); a = b * answer; }
  }
  const options = new Set([answer]);
  while (options.size < 4) {
    const delta = rnd(1, Math.max(3, Math.round(answer * 0.25) || 3)) * (Math.random() < 0.5 ? -1 : 1);
    const candidate = answer + delta;
    if (candidate >= 0) options.add(candidate);
  }
  return { text: `${a} ${op} ${b} = ?`, answer, options: [...options].sort(() => Math.random() - 0.5) };
}

function startGame(chosen) {
  level = chosen; qIndex = 0; score = 0; correct = 0; streak = 0;
  $("score").textContent = "0";
  $("levelTitle").textContent = LEVEL_NAMES[level];
  $("levelSub").textContent = "Answer 10 questions to unlock your Stellar badge.";
  $("levels").classList.add("hidden");
  $("result").classList.add("hidden");
  $("play").classList.remove("hidden");
  nextQuestion();
  $("game").scrollIntoView({ behavior: "smooth" });
}

function nextQuestion() {
  locked = false;
  current = makeQuestion();
  $("qCount").textContent = `Question ${qIndex + 1} of ${TOTAL}`;
  $("streak").textContent = streak >= 2 ? `🔥 Streak ×${streak}` : "";
  $("progressBar").style.width = `${(qIndex / TOTAL) * 100}%`;
  $("question").textContent = current.text;
  $("feedback").textContent = "";
  const box = $("answers");
  box.innerHTML = "";
  for (const option of current.options) {
    const btn = document.createElement("button");
    btn.className = "answer";
    btn.textContent = option;
    btn.onclick = () => answer(btn, option);
    box.appendChild(btn);
  }
}

function answer(btn, option) {
  if (locked) return;
  locked = true;
  const right = option === current.answer;
  for (const b of $("answers").children) {
    b.disabled = true;
    if (Number(b.textContent) === current.answer) b.classList.add("right");
  }
  if (right) {
    correct++; streak++;
    score += 100 + Math.min(50, streak * 10);
    $("feedback").textContent = CHEERS[rnd(0, CHEERS.length - 1)];
  } else {
    streak = 0;
    btn.classList.add("wrong");
    $("feedback").textContent = `Good try! The answer is ${current.answer}. 💪`;
  }
  $("score").textContent = score;
  qIndex++;
  $("progressBar").style.width = `${(qIndex / TOTAL) * 100}%`;
  setTimeout(() => (qIndex >= TOTAL ? finish() : nextQuestion()), 1150);
}

function starsFor() { return correct >= 9 ? 3 : correct >= 7 ? 2 : correct >= 5 ? 1 : 0; }

async function recordBadge() {
  const status = $("receiptStatus");
  status.textContent = "Recording your badge on Stellar testnet…";
  $("receiptGrid").classList.add("hidden");
  try {
    const res = await fetch("/api/badge", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ level: LEVEL_NAMES[level], score, stars: starsFor(), correct, total: TOTAL }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
    status.textContent = "✅ Badge recorded on Stellar testnet — open the transaction to verify it:";
    const tx = $("txLink"); tx.href = data.explorerTx; tx.textContent = data.hash;
    $("ledger").textContent = data.ledger;
    const acct = $("acctLink"); acct.href = data.explorerAccount; acct.textContent = data.account;
    $("receiptGrid").classList.remove("hidden");
  } catch (err) {
    status.textContent = `⚠️ Your stars are safe, but the badge could not be recorded yet (${err.message}). Check the connection and tap “Retry badge recording”.`;
  }
}

function finish() {
  $("play").classList.add("hidden");
  $("result").classList.remove("hidden");
  const stars = starsFor();
  $("stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  $("resultTitle").textContent = stars === 3 ? "Galaxy champion! 🏆" : stars >= 1 ? "Quest complete! 🎉" : "Great exploring! 🌱";
  $("resultText").textContent = `You answered ${correct} of ${TOTAL} correctly and scored ${score} points on ${LEVEL_NAMES[level]}.`;
  recordBadge();
}

document.querySelectorAll(".level").forEach((el) => el.addEventListener("click", () => startGame(Number(el.dataset.level))));
$("startBtn").addEventListener("click", () => $("game").scrollIntoView({ behavior: "smooth" }));
$("againBtn").addEventListener("click", () => {
  $("result").classList.add("hidden");
  $("levels").classList.remove("hidden");
  $("levelTitle").textContent = "Pick your level";
  $("levelSub").textContent = "Warm-up sums, brave multiplication, or a mixed mission.";
});
$("retryBadgeBtn").addEventListener("click", recordBadge);
