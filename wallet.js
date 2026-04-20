(function () {
  const SESSION_KEY = "authflow_current_user";

  function getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch {
      return null;
    }
  }

  function getWalletOwnerId() {
    const user = getCurrentUser();
    return user?.email ? String(user.email).toLowerCase() : "guest";
  }

  function pointsKey(ownerId) {
    return `authflow_wallet_points:${ownerId}`;
  }

  function earnIndexKey(ownerId) {
    return `authflow_earn_index:${ownerId}`;
  }

  function getPoints(ownerId = getWalletOwnerId()) {
    const raw = localStorage.getItem(pointsKey(ownerId));
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? num : 0;
  }

  function setPoints(points, ownerId = getWalletOwnerId()) {
    const safe = Math.max(0, Math.floor(Number(points) || 0));
    localStorage.setItem(pointsKey(ownerId), String(safe));
    return safe;
  }

  function addPoints(delta = 1, ownerId = getWalletOwnerId()) {
    const next = getPoints(ownerId) + (Number(delta) || 0);
    return setPoints(next, ownerId);
  }

  function getEarnIndex(ownerId = getWalletOwnerId()) {
    const raw = localStorage.getItem(earnIndexKey(ownerId));
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? num : 0;
  }

  function setEarnIndex(idx, ownerId = getWalletOwnerId()) {
    const safe = Math.max(0, Math.floor(Number(idx) || 0));
    localStorage.setItem(earnIndexKey(ownerId), String(safe));
    return safe;
  }

  window.Wallet = {
    getCurrentUser,
    getWalletOwnerId,
    getPoints,
    setPoints,
    addPoints,
    getEarnIndex,
    setEarnIndex,
  };
})();

