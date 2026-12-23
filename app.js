const state = {
  user: null,
  balance: 10000,
  deposits: [],
  withdrawals: [],
  userBanks: [],
  withdrawPassword: null,
  withdrawUnlocked: false,
  selectedScreenshot: null,
  activeBet: null
};

const MATCHES = [
  { id: 1, league: "LIVE • Cricket", teams: "India vs Australia", score: "IND 168/4 (17.2 ov)", back: 1.72, lay: 1.74 },
  { id: 2, league: "LIVE • Cricket", teams: "Mumbai vs Chennai", score: "MI 142/5 (16.0 ov)", back: 2.05, lay: 2.10 },
  { id: 3, league: "LIVE • Football", teams: "Real Madrid vs Barcelona", score: "2 - 1 (68')", back: 1.55, lay: 1.58 },
  { id: 4, league: "LIVE • Tennis", teams: "Alcaraz vs Sinner", score: "6-4, 3-2", back: 1.88, lay: 1.92 }
];

function init() {
  const savedUser = localStorage.getItem("reddy_user");
  const savedBal = localStorage.getItem("reddy_balance");
  const savedDep = localStorage.getItem("reddy_deposits");
  const savedWd = localStorage.getItem("reddy_withdrawals");
  const savedBanks = localStorage.getItem("reddy_user_banks");
  const savedWdPass = localStorage.getItem("reddy_wd_pass");

  if (savedBal) state.balance = Number(savedBal);
  if (savedDep) state.deposits = JSON.parse(savedDep);
  if (savedWd) state.withdrawals = JSON.parse(savedWd);
  if (savedBanks) state.userBanks = JSON.parse(savedBanks);
  if (savedWdPass) state.withdrawPassword = savedWdPass;

  if (savedUser) {
    state.user = JSON.parse(savedUser);
    showApp();
  }
  renderMatches();
  renderMinesGrid();
}

function handleLogin(e) {
  e.preventDefault();
  const username = document.getElementById("login-username").value.trim();
  const mobile = document.getElementById("login-mobile").value.trim();
  const password = document.getElementById("login-password").value.trim();

  if (!username) return showToast("Enter username!");
  if (!/^\d{10}$/.test(mobile)) return showToast("Enter valid 10-digit mobile number!");
  if (!password) return showToast("Enter password!");

  state.user = { username, mobile };
  localStorage.setItem("reddy_user", JSON.stringify(state.user));
  showApp();
  showToast(`Welcome, ${username}!`);
}

function showApp() {
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("main-app").classList.remove("hidden");
  const cfg = getAppConfig();
  document.getElementById("header-brand").textContent = cfg.siteName;
  document.getElementById("ticker-text").textContent = cfg.tickerText;
  document.getElementById("drawer-username").textContent = state.user.username;
  document.getElementById("drawer-mobile").textContent = state.user.mobile;
  updateBalanceUI();
  renderDepositSection();
  renderWithdrawSection();
}

function signOut() {
  localStorage.removeItem("reddy_user");
  state.user = null;
  state.withdrawUnlocked = false;
  closeDrawer();
  document.getElementById("main-app").classList.add("hidden");
  document.getElementById("login-screen").classList.remove("hidden");
}

function updateBalance(delta) {
  state.balance = Math.max(0, state.balance + delta);
  localStorage.setItem("reddy_balance", String(state.balance));
  updateBalanceUI();
}

function updateBalanceUI() {
  document.getElementById("wallet-balance").textContent = "₹" + state.balance.toLocaleString("en-IN");
}

function switchTab(tabId, el) {
  document.querySelectorAll(".tab-section").forEach(s => s.classList.add("hidden"));
  document.getElementById("tab-" + tabId).classList.remove("hidden");
  document.querySelectorAll(".nav-tab").forEach(t => t.classList.remove("active"));
  if (el) el.classList.add("active");
  if (tabId === "deposit") renderDepositSection();
  if (tabId === "withdraw") renderWithdrawSection();
}

function renderMatches() {
  const container = document.getElementById("matches-list");
  container.innerHTML = MATCHES.map(m => `
    <div class="match-row">
      <div class="match-info">
        <div class="match-teams">${m.teams}</div>
        <div class="match-meta">${m.league} • ${m.score}</div>
      </div>
      <div class="odds-group">
        <button class="odd-btn odd-back" onclick="openBetSlip('${m.teams}', 'BACK', ${m.back})">
          ${m.back}<small>BACK</small>
        </button>
        <button class="odd-btn odd-lay" onclick="openBetSlip('${m.teams}', 'LAY', ${m.lay})">
          ${m.lay}<small>LAY</small>
        </button>
      </div>
    </div>
  `).join("");
}

function openBetSlip(match, type, odd) {
  state.activeBet = { match, type, odd };
  document.getElementById("bet-title").textContent = `${type} — ${match} @ ${odd}`;
  document.getElementById("bet-stake").value = 500;
  document.getElementById("bet-modal").classList.remove("hidden");
}

function closeBetSlip() {
  document.getElementById("bet-modal").classList.add("hidden");
}

function placeBet() {
  const stake = Number(document.getElementById("bet-stake").value);
  if (!stake || stake < 10) return showToast("Minimum stake ₹10");
  if (stake > state.balance) return showToast("Insufficient balance!");
  updateBalance(-stake);
  closeBetSlip();
  showToast(`Bet placed: ₹${stake} on ${state.activeBet.match}`);
}

// Deposit Section (Dynamic QR + Multiple Banks + UTR + Screenshot Upload)
function renderDepositSection() {
  const cfg = getAppConfig();
  const qrContainer = document.getElementById("qr-container");
  if (cfg.qrCodeUrl) {
    qrContainer.innerHTML = `<img src="${cfg.qrCodeUrl}" alt="Payment QR" />`;
  } else {
    qrContainer.innerHTML = `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="100" fill="#fff"/>
        <rect x="10" y="10" width="25" height="25" fill="#000"/>
        <rect x="15" y="15" width="15" height="15" fill="#fff"/>
        <rect x="19" y="19" width="7" height="7" fill="#000"/>
        <rect x="65" y="10" width="25" height="25" fill="#000"/>
        <rect x="70" y="15" width="15" height="15" fill="#fff"/>
        <rect x="74" y="19" width="7" height="7" fill="#000"/>
        <rect x="10" y="65" width="25" height="25" fill="#000"/>
        <rect x="15" y="70" width="15" height="15" fill="#fff"/>
        <rect x="19" y="74" width="7" height="7" fill="#000"/>
        <rect x="42" y="42" width="16" height="16" fill="#000"/>
        <rect x="65" y="65" width="10" height="10" fill="#000"/>
        <rect x="80" y="80" width="10" height="10" fill="#000"/>
        <rect x="45" y="15" width="10" height="10" fill="#000"/>
        <rect x="45" y="75" width="10" height="10" fill="#000"/>
      </svg>
    `;
  }

  const bankList = document.getElementById("deposit-banks-list");
  bankList.innerHTML = cfg.depositBanks.map(b => `
    <div class="bank-card">
      <p><strong>${b.bankName}</strong></p>
      <p>A/C Name: ${b.accountName}</p>
      <p>A/C No: <code>${b.accountNumber}</code></p>
      <p>IFSC: <code>${b.ifsc}</code></p>
      <p>UPI ID: <code>${b.upiId}</code></p>
    </div>
  `).join("");

  const tbody = document.getElementById("deposit-history-body");
  tbody.innerHTML = state.deposits.length ? state.deposits.map(d => `
    <tr>
      <td>${d.date}</td>
      <td>₹${d.amount}</td>
      <td>${d.utr}</td>
      <td>${d.screenshot ? "✅ Uploaded" : "—"}</td>
      <td><span class="badge badge-pending">${d.status}</span></td>
    </tr>
  `).join("") : `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);">No deposits yet</td></tr>`;
}

function previewScreenshot(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    state.selectedScreenshot = ev.target.result;
    const img = document.getElementById("screenshot-preview");
    img.src = ev.target.result;
    img.classList.remove("hidden");
  };
  reader.readAsDataURL(file);
}

function submitDeposit(e) {
  e.preventDefault();
  const amount = Number(document.getElementById("dep-amount").value);
  const utr = document.getElementById("dep-utr").value.trim();
  if (!amount || amount < 100) return showToast("Minimum deposit ₹100");
  if (!utr || utr.length < 6) return showToast("Enter valid UTR number!");
  if (!state.selectedScreenshot) return showToast("Please upload payment screenshot!");

  state.deposits.unshift({
    date: new Date().toLocaleString(),
    amount,
    utr,
    screenshot: true,
    status: "Pending"
  });
  localStorage.setItem("reddy_deposits", JSON.stringify(state.deposits));
  document.getElementById("deposit-form").reset();
  document.getElementById("screenshot-preview").classList.add("hidden");
  state.selectedScreenshot = null;
  renderDepositSection();
  showToast("Deposit request submitted for verification!");
}

// Withdrawal Section (Create Password First -> Add Bank Account + Withdraw)
function renderWithdrawSection() {
  const gateCreate = document.getElementById("wd-create-pass-box");
  const gateVerify = document.getElementById("wd-verify-pass-box");
  const mainBox = document.getElementById("wd-main-box");

  if (!state.withdrawPassword) {
    gateCreate.classList.remove("hidden");
    gateVerify.classList.add("hidden");
    mainBox.classList.add("hidden");
  } else if (!state.withdrawUnlocked) {
    gateCreate.classList.add("hidden");
    gateVerify.classList.remove("hidden");
    mainBox.classList.add("hidden");
  } else {
    gateCreate.classList.add("hidden");
    gateVerify.classList.add("hidden");
    mainBox.classList.remove("hidden");

    const cfg = getAppConfig();
    const bankSelect = document.getElementById("user-bank-name");
    bankSelect.innerHTML = cfg.supportedUserBanks.map(b => `<option value="${b}">${b}</option>`).join("");

    const savedSelect = document.getElementById("wd-select-bank");
    savedSelect.innerHTML = state.userBanks.length
      ? state.userBanks.map((b, i) => `<option value="${i}">${b.bankName} — ${b.accNo}</option>`).join("")
      : `<option value="">Add a bank account first</option>`;

    const userBanksList = document.getElementById("user-saved-banks");
    userBanksList.innerHTML = state.userBanks.map((b, i) => `
      <div class="bank-card" style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <strong>${b.bankName}</strong><br/>
          <small>${b.holder} | A/C: ${b.accNo} | IFSC: ${b.ifsc}</small>
        </div>
        <button class="btn btn-danger btn-sm" onclick="removeUserBank(${i})">Remove</button>
      </div>
    `).join("");

    const tbody = document.getElementById("withdraw-history-body");
    tbody.innerHTML = state.withdrawals.length ? state.withdrawals.map(w => `
      <tr>
        <td>${w.date}</td>
        <td>₹${w.amount}</td>
        <td>${w.bank}</td>
        <td><span class="badge badge-pending">${w.status}</span></td>
      </tr>
    `).join("") : `<tr><td colspan="4" style="text-align:center;color:var(--text-muted);">No withdrawals yet</td></tr>`;
  }
}

function createWithdrawPassword() {
  const p1 = document.getElementById("wd-new-pass").value.trim();
  const p2 = document.getElementById("wd-confirm-pass").value.trim();
  if (p1.length < 4) return showToast("Password must be at least 4 characters!");
  if (p1 !== p2) return showToast("Passwords do not match!");
  state.withdrawPassword = p1;
  state.withdrawUnlocked = true;
  localStorage.setItem("reddy_wd_pass", p1);
  renderWithdrawSection();
  showToast("Withdrawal password created & unlocked!");
}

function verifyWithdrawPassword() {
  const entered = document.getElementById("wd-enter-pass").value.trim();
  if (entered !== state.withdrawPassword) return showToast("Incorrect withdrawal password!");
  state.withdrawUnlocked = true;
  renderWithdrawSection();
  showToast("Withdrawal unlocked!");
}

function addUserBank(e) {
  e.preventDefault();
  const bankName = document.getElementById("user-bank-name").value;
  const holder = document.getElementById("user-bank-holder").value.trim();
  const accNo = document.getElementById("user-bank-acc").value.trim();
  const ifsc = document.getElementById("user-bank-ifsc").value.trim().toUpperCase();

  if (!holder || !accNo || !ifsc) return showToast("Fill all bank details!");
  state.userBanks.push({ bankName, holder, accNo, ifsc });
  localStorage.setItem("reddy_user_banks", JSON.stringify(state.userBanks));
  document.getElementById("add-bank-form").reset();
  renderWithdrawSection();
  showToast("Bank account added!");
}

function removeUserBank(idx) {
  state.userBanks.splice(idx, 1);
  localStorage.setItem("reddy_user_banks", JSON.stringify(state.userBanks));
  renderWithdrawSection();
  showToast("Bank account removed");
}

function submitWithdraw(e) {
  e.preventDefault();
  const amount = Number(document.getElementById("wd-amount").value);
  const bankIdx = document.getElementById("wd-select-bank").value;
  if (state.userBanks.length === 0 || bankIdx === "") return showToast("Please add a bank account first!");
  if (!amount || amount < 100) return showToast("Minimum withdrawal ₹100");
  if (amount > state.balance) return showToast("Insufficient balance!");

  const selectedBank = state.userBanks[Number(bankIdx)];
  updateBalance(-amount);
  state.withdrawals.unshift({
    date: new Date().toLocaleString(),
    amount,
    bank: `${selectedBank.bankName} (${selectedBank.accNo.slice(-4)})`,
    status: "Pending"
  });
  localStorage.setItem("reddy_withdrawals", JSON.stringify(state.withdrawals));
  document.getElementById("wd-amount").value = "";
  renderWithdrawSection();
  showToast("Withdrawal request submitted!");
}

// Drawer & Toast
function openDrawer() { document.getElementById("profile-drawer").classList.remove("hidden"); }
function closeDrawer() { document.getElementById("profile-drawer").classList.add("hidden"); }

let toastTimer;
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add("hidden"), 2600);
}

window.addEventListener("DOMContentLoaded", init);
