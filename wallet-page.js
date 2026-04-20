const MIN_WITHDRAW_POINTS = 100;

const withdrawForm = document.getElementById("withdrawForm");
const walletPointsBig = document.getElementById("walletPointsBig");
const walletMsg = document.getElementById("walletMsg");
const pendingBox = document.getElementById("pendingBox");
const historyBox = document.getElementById("historyBox");

function setWalletMsg(text, type = "") {
  if (!walletMsg) return;
  walletMsg.textContent = text || "";
  walletMsg.className = "message";
  if (type) walletMsg.classList.add(type);
}

function getOwnerId() {
  return window.Wallet?.getWalletOwnerId ? window.Wallet.getWalletOwnerId() : "guest";
}

function withdrawalsKey(ownerId) {
  return `authflow_withdrawals:${ownerId}`;
}

function loadWithdrawals() {
  const key = withdrawalsKey(getOwnerId());
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveWithdrawals(list) {
  const key = withdrawalsKey(getOwnerId());
  localStorage.setItem(key, JSON.stringify(list));
}

function nowIso() {
  return new Date().toISOString();
}

function generateTicket() {
  const part = () => Math.random().toString(36).slice(2, 8).toUpperCase();
  return `TICKET-${part()}-${part()}`;
}

function normalizeBkashNumber(value) {
  const raw = String(value || "").trim();
  return raw.replace(/\s+/g, "");
}

function renderPoints() {
  const points = window.Wallet?.getPoints ? window.Wallet.getPoints() : 0;
  if (walletPointsBig) walletPointsBig.textContent = String(points);
}

function formatRow(label, value) {
  return `<div class="wallet-row"><span class="wallet-row-label">${label}</span><span class="wallet-row-value">${value}</span></div>`;
}

function getPendingRequest(withdrawals) {
  return withdrawals.find((w) => w.status === "pending") || null;
}

function renderPending() {
  const withdrawals = loadWithdrawals();
  const pending = getPendingRequest(withdrawals);

  if (!pendingBox) return;

  if (!pending) {
    pendingBox.innerHTML = `<div class="wallet-empty">No pending ticket.</div>`;
    return;
  }

  pendingBox.innerHTML = `
    <div class="wallet-card">
      ${formatRow("point amount", pending.amount)}
      ${formatRow("bKash number", pending.bkash)}
      ${formatRow("ticket", pending.ticket)}
      <div class="wallet-actions">
        <button id="confirmBtn" class="primary-btn" type="button">Confirm</button>
        <button id="declineBtn" class="ghost-btn" type="button">Decline</button>
      </div>
    </div>
  `;

  const confirmBtn = document.getElementById("confirmBtn");
  const declineBtn = document.getElementById("declineBtn");

  if (confirmBtn) {
    confirmBtn.addEventListener("click", () => {
      const list = loadWithdrawals();
      const idx = list.findIndex((w) => w.id === pending.id);
      if (idx === -1) return;
      list[idx] = { ...list[idx], status: "success", decidedAt: nowIso() };
      saveWithdrawals(list);
      setWalletMsg("Withdraw confirmed (successful).", "success");
      renderAll();
    });
  }

  if (declineBtn) {
    declineBtn.addEventListener("click", () => {
      const list = loadWithdrawals();
      const idx = list.findIndex((w) => w.id === pending.id);
      if (idx === -1) return;
      list[idx] = { ...list[idx], status: "declined", decidedAt: nowIso() };
      saveWithdrawals(list);

      if (window.Wallet?.addPoints) {
        window.Wallet.addPoints(pending.amount);
      }

      setWalletMsg("Withdraw declined. Points refunded.", "success");
      renderAll();
    });
  }
}

function renderHistory() {
  if (!historyBox) return;

  const withdrawals = loadWithdrawals()
    .filter((w) => w.status !== "pending")
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

  if (withdrawals.length === 0) {
    historyBox.innerHTML = `<div class="wallet-empty">No history yet.</div>`;
    return;
  }

  historyBox.innerHTML = withdrawals
    .map((w) => {
      const statusClass = w.status === "success" ? "status-success" : "status-declined";
      return `
        <div class="wallet-card">
          <div class="wallet-status ${statusClass}">${w.status}</div>
          ${formatRow("point amount", w.amount)}
          ${formatRow("bKash number", w.bkash)}
          ${formatRow("ticket", w.ticket)}
        </div>
      `;
    })
    .join("");
}

function renderAll() {
  renderPoints();
  renderPending();
  renderHistory();
}

function handleWithdrawSubmit(event) {
  event.preventDefault();
  setWalletMsg("");

  const wallet = window.Wallet;
  if (!wallet?.getPoints || !wallet?.setPoints) {
    setWalletMsg("Wallet is not ready.", "error");
    return;
  }

  const withdrawals = loadWithdrawals();
  const pending = getPendingRequest(withdrawals);
  if (pending) {
    setWalletMsg("You already have a pending ticket.", "error");
    renderAll();
    return;
  }

  const amount = Math.floor(Number(withdrawForm.amount.value));
  const bkash = normalizeBkashNumber(withdrawForm.bkash.value);

  if (!Number.isFinite(amount) || amount < MIN_WITHDRAW_POINTS) {
    setWalletMsg(`Minimum withdraw is ${MIN_WITHDRAW_POINTS} points.`, "error");
    return;
  }
  if (!bkash) {
    setWalletMsg("Please enter bKash number.", "error");
    return;
  }

  const currentPoints = wallet.getPoints();
  if (currentPoints < amount) {
    setWalletMsg("Not enough points.", "error");
    return;
  }

  wallet.setPoints(currentPoints - amount);

  const req = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    amount,
    bkash,
    ticket: generateTicket(),
    status: "pending",
    createdAt: nowIso(),
  };

  withdrawals.push(req);
  saveWithdrawals(withdrawals);

  withdrawForm.reset();
  setWalletMsg("Withdraw request created. Ticket generated.", "success");
  renderAll();
}

if (withdrawForm) {
  withdrawForm.addEventListener("submit", handleWithdrawSubmit);
}

renderAll();

