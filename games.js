// Real Interactive Playable Games Engine

let aviatorState = {
  running: false,
  crashed: false,
  multiplier: 1.0,
  crashPoint: 2.0,
  bet: 0,
  timer: null
};

function startAviator() {
  const stake = Number(document.getElementById("aviator-stake").value);
  if (!stake || stake < 10) return showToast("Minimum bet ₹10");
  if (stake > state.balance) return showToast("Insufficient balance!");
  if (aviatorState.running) return;

  updateBalance(-stake);
  aviatorState.running = true;
  aviatorState.crashed = false;
  aviatorState.multiplier = 1.0;
  aviatorState.bet = stake;
  // Weighted random crash point (1.10x to 8.50x)
  aviatorState.crashPoint = Number((1.05 + Math.pow(Math.random(), 1.8) * 7.5).toFixed(2));

  document.getElementById("aviator-start-btn").classList.add("hidden");
  document.getElementById("aviator-cashout-btn").classList.remove("hidden");
  const disp = document.getElementById("aviator-mult");
  disp.classList.remove("multiplier-crashed");
  document.getElementById("aviator-status").textContent = "✈️ Flying... Cashout before crash!";

  aviatorState.timer = setInterval(() => {
    aviatorState.multiplier = Number((aviatorState.multiplier + 0.04).toFixed(2));
    disp.textContent = aviatorState.multiplier.toFixed(2) + "x";
    if (aviatorState.multiplier >= aviatorState.crashPoint) {
      clearInterval(aviatorState.timer);
      aviatorState.running = false;
      aviatorState.crashed = true;
      disp.classList.add("multiplier-crashed");
      disp.textContent = "CRASHED @ " + aviatorState.crashPoint.toFixed(2) + "x";
      document.getElementById("aviator-status").textContent = "Better luck next round!";
      document.getElementById("aviator-start-btn").classList.remove("hidden");
      document.getElementById("aviator-cashout-btn").classList.add("hidden");
      showToast("Plane crashed! Lost ₹" + stake);
    }
  }, 100);
}

function cashoutAviator() {
  if (!aviatorState.running || aviatorState.crashed) return;
  clearInterval(aviatorState.timer);
  aviatorState.running = false;
  const win = Math.round(aviatorState.bet * aviatorState.multiplier);
  updateBalance(win);
  document.getElementById("aviator-status").textContent = `Cashed out at ${aviatorState.multiplier.toFixed(2)}x! Won ₹${win}`;
  document.getElementById("aviator-start-btn").classList.remove("hidden");
  document.getElementById("aviator-cashout-btn").classList.add("hidden");
  showToast(`🎉 Won ₹${win} in Aviator!`);
}

// Dice Hi-Lo
function playDice(choice) {
  const stake = Number(document.getElementById("dice-stake").value);
  if (!stake || stake < 10) return showToast("Minimum bet ₹10");
  if (stake > state.balance) return showToast("Insufficient balance!");

  updateBalance(-stake);
  const roll = Math.floor(Math.random() * 100) + 1;
  document.getElementById("dice-num").textContent = roll;
  const won = (choice === "high" && roll > 50) || (choice === "low" && roll <= 50);
  if (won) {
    const winAmt = Math.round(stake * 1.95);
    updateBalance(winAmt);
    document.getElementById("dice-result").textContent = `You rolled ${roll} — WON ₹${winAmt}!`;
    showToast(`🎉 Dice WIN ₹${winAmt}!`);
  } else {
    document.getElementById("dice-result").textContent = `You rolled ${roll} — Lost ₹${stake}`;
    showToast(`Lost ₹${stake}`);
  }
}

// Color Prediction
function playColor(selected) {
  const stake = Number(document.getElementById("color-stake").value);
  if (!stake || stake < 10) return showToast("Minimum bet ₹10");
  if (stake > state.balance) return showToast("Insufficient balance!");

  updateBalance(-stake);
  const r = Math.random();
  let result = "RED";
  if (r < 0.45) result = "GREEN";
  else if (r < 0.90) result = "RED";
  else result = "VIOLET";

  const colorMap = { GREEN: "#2ecc71", RED: "#e74c3c", VIOLET: "#9b59b6" };
  const badge = document.getElementById("color-result");
  badge.innerHTML = `Result: <span style="color:${colorMap[result]};font-weight:800;">${result}</span>`;

  if (selected === result) {
    const mult = result === "VIOLET" ? 4.5 : 1.95;
    const win = Math.round(stake * mult);
    updateBalance(win);
    showToast(`🎉 Color ${result}! Won ₹${win}`);
  } else {
    showToast(`Result was ${result}. Lost ₹${stake}`);
  }
}

// Mines Game (5x5 Grid, 5 Bombs)
let minesState = {
  active: false,
  stake: 0,
  bombs: [],
  revealed: 0
};

function renderMinesGrid() {
  const grid = document.getElementById("mines-grid");
  if (!grid) return;
  grid.innerHTML = "";
  for (let i = 0; i < 25; i++) {
    const cell = document.createElement("div");
    cell.className = "mine-cell";
    cell.textContent = "❓";
    cell.onclick = () => clickMineCell(i, cell);
    grid.appendChild(cell);
  }
}

function startMines() {
  const stake = Number(document.getElementById("mines-stake").value);
  if (!stake || stake < 10) return showToast("Minimum bet ₹10");
  if (stake > state.balance) return showToast("Insufficient balance!");

  updateBalance(-stake);
  minesState.active = true;
  minesState.stake = stake;
  minesState.revealed = 0;
  minesState.bombs = [];
  while (minesState.bombs.length < 5) {
    const idx = Math.floor(Math.random() * 25);
    if (!minesState.bombs.includes(idx)) minesState.bombs.push(idx);
  }
  renderMinesGrid();
  document.getElementById("mines-cashout-btn").classList.remove("hidden");
  document.getElementById("mines-status").textContent = "Tap safe gems! Avoid 5 hidden bombs.";
}

function clickMineCell(idx, cellEl) {
  if (!minesState.active || cellEl.classList.contains("safe") || cellEl.classList.contains("bomb")) return;
  if (minesState.bombs.includes(idx)) {
    cellEl.classList.add("bomb");
    cellEl.textContent = "💣";
    minesState.active = false;
    document.getElementById("mines-cashout-btn").classList.add("hidden");
    document.getElementById("mines-status").textContent = "BOOM! Hit a bomb.";
    showToast(`💣 Boom! Lost ₹${minesState.stake}`);
  } else {
    cellEl.classList.add("safe");
    cellEl.textContent = "💎";
    minesState.revealed++;
    const mult = (1 + minesState.revealed * 0.28).toFixed(2);
    document.getElementById("mines-status").textContent = `Safe! Current Cashout: ₹${Math.round(minesState.stake * mult)} (${mult}x)`;
  }
}

function cashoutMines() {
  if (!minesState.active || minesState.revealed === 0) return;
  const mult = (1 + minesState.revealed * 0.28);
  const win = Math.round(minesState.stake * mult);
  updateBalance(win);
  minesState.active = false;
  document.getElementById("mines-cashout-btn").classList.add("hidden");
  document.getElementById("mines-status").textContent = `Cashed out ₹${win}!`;
  showToast(`🎉 Won ₹${win} in Mines!`);
}
