const PASSCODES = {
  "pass191": 1,
  "moaz107": 2,
  "vip33": 4
};

const LEVELS = ["1.23x", "1.54x", "1.93x", "2.41x", "4.02x", "6.71x", "11.18x"];
const COLS = 5;
let timerInterval = null;
let roundCounter = 105;
let isScanning = false;

function renderEmptyGrid() {
  const grid = document.getElementById("appleGrid");
  grid.innerHTML = "";
  for (let r = 0; r < LEVELS.length; r++) {
    const row = document.createElement("div");
    row.className = "grid-row";

    const label = document.createElement("div");
    label.className = "row-mult";
    label.textContent = LEVELS[r];
    row.appendChild(label);

    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement("div");
      cell.className = "grid-cell";
      cell.id = `cell-${r}-${c}`;
      cell.textContent = "•";
      row.appendChild(cell);
    }
    grid.appendChild(row);
  }
}

function runSimulation() {
  if (isScanning) return;
  isScanning = true;

  const btn = document.getElementById("predictBtn");
  const status = document.getElementById("statusText");
  btn.disabled = true;
  status.className = "status-bar scanning";
  status.textContent = "جاري فحص الخوارزمية وتوليد المسار...";

  renderEmptyGrid();

  const activeSteps = Math.floor(Math.random() * 3) + 5;
  let currentStep = 0;

  const stepInterval = setInterval(() => {
    if (currentStep >= activeSteps) {
      clearInterval(stepInterval);
      isScanning = false;
      btn.disabled = false;
      status.className = "status-bar ready";
      status.textContent = `تم توليد مسار المحاكاة بنجاح (${activeSteps} خطوات)`;
      addLogEntry(activeSteps);
      return;
    }

    const randomCol = Math.floor(Math.random() * COLS);
    const cell = document.getElementById(`cell-${currentStep}-${randomCol}`);
    cell.classList.add("selected");
    cell.textContent = "🍎";
    currentStep++;
  }, 220);
}

function addLogEntry(steps) {
  const tbody = document.getElementById("simLogBody");
  const playerId = document.getElementById("activePlayerId").textContent;
  const maskedId = playerId.slice(0, 3) + "***";

  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td>#${roundCounter++}</td>
    <td>${maskedId}</td>
    <td><span class="pill-step">${steps} خطوات</span></td>
    <td style="color:#10b981;">مكتمل</td>
  `;
  tbody.prepend(tr);
  if (tbody.children.length > 4) {
    tbody.removeChild(tbody.lastChild);
  }
}

function handleLogin() {
  const playerId = document.getElementById("playerIdInput").value.trim();
  const passcode = document.getElementById("passcodeInput").value.trim();
  const errorBox = document.getElementById("loginError");

  if (!playerId) {
    errorBox.textContent = "يرجى إدخال معرّف اللاعب (Player ID)";
    return;
  }

  if (!PASSCODES[passcode]) {
    errorBox.textContent = "كود التفعيل غير صحيح أو منتهي الصلاحية";
    return;
  }

  errorBox.textContent = "";
  const durationHours = PASSCODES[passcode];
  const expiresAt = Date.now() + durationHours * 60 * 60 * 1000;

  localStorage.setItem("mezoo_apple_session", JSON.stringify({ playerId, expiresAt }));
  openDashboard(playerId, expiresAt);
}

function openDashboard(playerId, expiresAt) {
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("simScreen").classList.remove("hidden");
  document.getElementById("activePlayerId").textContent = playerId;

  renderEmptyGrid();
  tickTimer(expiresAt);

  clearInterval(timerInterval);
  timerInterval = setInterval(() => tickTimer(expiresAt), 1000);
}

function tickTimer(expiresAt) {
  const diff = expiresAt - Date.now();
  if (diff <= 0) {
    handleLogout("انتهت مدة كود التفعيل الخاص بك.");
    return;
  }

  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);

  document.getElementById("sessionTimer").textContent =
    `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function handleLogout(msg = "") {
  clearInterval(timerInterval);
  localStorage.removeItem("mezoo_apple_session");
  document.getElementById("simScreen").classList.add("hidden");
  document.getElementById("loginScreen").classList.remove("hidden");
  document.getElementById("passcodeInput").value = "";
  if (msg) {
    document.getElementById("loginError").textContent = msg;
  }
}

window.onload = () => {
  const saved = localStorage.getItem("mezoo_apple_session");
  if (saved) {
    const session = JSON.parse(saved);
    if (session.expiresAt > Date.now()) {
      openDashboard(session.playerId, session.expiresAt);
    } else {
      localStorage.removeItem("mezoo_apple_session");
    }
  }
};