const tabButtons = document.querySelectorAll(".tab-button");
const forms = document.querySelectorAll(".auth-form");
const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const messageEl = document.getElementById("message");
const authShell = document.getElementById("authShell");
const feedShell = document.getElementById("feedShell");
const menuToggleBtn = document.getElementById("menuToggleBtn");
const addVideoBtn = document.getElementById("addVideoBtn");
const topSearchInput = document.getElementById("topSearchInput");
const topSearchBtn = document.getElementById("topSearchBtn");
const accountMenu = document.getElementById("accountMenu");
const menuMyAccount = document.getElementById("menuMyAccount");
const menuWallet = document.getElementById("menuWallet");
const menuExportData = document.getElementById("menuExportData");
const menuImportData = document.getElementById("menuImportData");
const menuAddAccount = document.getElementById("menuAddAccount");
const menuLogout = document.getElementById("menuLogout");
const importDataInput = document.getElementById("importDataInput");
const supportToggleBtn = document.getElementById("supportToggleBtn");
const supportInfo = document.getElementById("supportInfo");
const myAccountPanel = document.getElementById("myAccountPanel");
const walletPanel = document.getElementById("walletPanel");
const walletPoints = document.getElementById("walletPoints");
const accountName = document.getElementById("accountName");
const accountEmail = document.getElementById("accountEmail");
const profileInput = document.getElementById("profileInput");
const coverInput = document.getElementById("coverInput");
const profilePreview = document.getElementById("profilePreview");
const coverPreview = document.getElementById("coverPreview");
const taskCard = document.getElementById("taskCard");
const navHomeBtn = document.getElementById("navHomeBtn");
const navFriendsBtn = document.getElementById("navFriendsBtn");
const navMessagesBtn = document.getElementById("navMessagesBtn");
const navVideoBtn = document.getElementById("navVideoBtn");
const navNotificationBtn = document.getElementById("navNotificationBtn");
const navMarketplaceBtn = document.getElementById("navMarketplaceBtn");
const notificationBadge = document.getElementById("notificationBadge");
const friendsPanel = document.getElementById("friendsPanel");
const videoUploadPanel = document.getElementById("videoUploadPanel");
const videoReelsPanel = document.getElementById("videoReelsPanel");
const videoInput = document.getElementById("videoInput");
const videoFileName = document.getElementById("videoFileName");
const uploadVideoBtn = document.getElementById("uploadVideoBtn");
const videoReelsList = document.getElementById("videoReelsList");
const notificationsPanel = document.getElementById("notificationsPanel");
const notificationsList = document.getElementById("notificationsList");
const friendsUsersCount = document.getElementById("friendsUsersCount");
const friendsReqCount = document.getElementById("friendsReqCount");
const friendsReqList = document.getElementById("friendsReqList");
const friendsUsersList = document.getElementById("friendsUsersList");
const postText = document.getElementById("postText");
const postPhotoInput = document.getElementById("postPhotoInput");
const postBtn = document.getElementById("postBtn");
const photoPreviewWrap = document.getElementById("photoPreviewWrap");
const photoPreviewImg = document.getElementById("photoPreviewImg");
const removePhotoBtn = document.getElementById("removePhotoBtn");
const postsList = document.getElementById("postsList");
const postsCount = document.getElementById("postsCount");
const feedMsg = document.getElementById("feedMsg");

const USERS_KEY = "authflow_users";
const SESSION_KEY = "authflow_current_user";
const POSTS_KEY = "authflow_posts";
const FRIENDS_KEY = "authflow_friends_map";
const FRIEND_REQUESTS_KEY = "authflow_friend_requests";
const POST_METRICS_KEY = "authflow_post_metrics";
const VIDEOS_KEY = "authflow_videos";
const CHAT_MESSAGES_KEY = "authflow_room_messages";
const NOTIFICATIONS_LAST_SEEN_KEY = "authflow_notifications_last_seen";
const APP_STORAGE_KEYS = [
  USERS_KEY,
  SESSION_KEY,
  POSTS_KEY,
  FRIENDS_KEY,
  FRIEND_REQUESTS_KEY,
  POST_METRICS_KEY,
  VIDEOS_KEY,
  CHAT_MESSAGES_KEY,
  NOTIFICATIONS_LAST_SEEN_KEY,
  "authflow_marketplace_items",
];
const DEFAULT_PROFILE_IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%23111827'/><circle cx='100' cy='78' r='34' fill='%23e2e8f0'/><rect x='46' y='124' width='108' height='50' rx='25' fill='%23334155'/></svg>";
const DEFAULT_COVER_IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 300'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%2393c5fd'/><stop offset='1' stop-color='%236366f1'/></linearGradient></defs><rect width='800' height='300' fill='url(%23g)'/></svg>";
let activeSearchQuery = "";

function setMessage(text, type = "") {
  messageEl.textContent = text;
  messageEl.className = "message";
  if (type) {
    messageEl.classList.add(type);
  }
}

function setFeedMessage(text, type = "") {
  if (!feedMsg) return;
  feedMsg.textContent = text || "";
  feedMsg.className = "message";
  if (type) {
    feedMsg.classList.add(type);
  }
}

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function setCurrentUser(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
}

function clearCurrentUser() {
  localStorage.removeItem(SESSION_KEY);
}

function getCurrentEmail() {
  const u = getCurrentUser();
  return u?.email ? String(u.email).toLowerCase() : "";
}

function loadJson(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function loadFriendsMap() {
  const map = loadJson(FRIENDS_KEY, {});
  return typeof map === "object" && map ? map : {};
}

function saveFriendsMap(map) {
  saveJson(FRIENDS_KEY, map);
}

function loadFriendRequests() {
  const list = loadJson(FRIEND_REQUESTS_KEY, []);
  return Array.isArray(list) ? list : [];
}

function saveFriendRequests(list) {
  saveJson(FRIEND_REQUESTS_KEY, list);
}

function loadChatMessages() {
  const list = loadJson(CHAT_MESSAGES_KEY, []);
  return Array.isArray(list) ? list : [];
}

function loadNotificationsSeenMap() {
  const data = loadJson(NOTIFICATIONS_LAST_SEEN_KEY, {});
  return typeof data === "object" && data ? data : {};
}

function setNotificationsSeenNow() {
  const email = getCurrentEmail();
  if (!email) return;
  const seenMap = loadNotificationsSeenMap();
  seenMap[email] = Date.now();
  saveJson(NOTIFICATIONS_LAST_SEEN_KEY, seenMap);
}

function getNotificationsSeenAt() {
  const email = getCurrentEmail();
  const seenMap = loadNotificationsSeenMap();
  const ts = Number(seenMap[email] || 0);
  return Number.isFinite(ts) ? ts : 0;
}

function exportAppData() {
  const payload = {};
  APP_STORAGE_KEYS.forEach((key) => {
    payload[key] = localStorage.getItem(key);
  });
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `personal-endeavor-backup-${Date.now()}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function importAppData(jsonText) {
  const data = JSON.parse(jsonText);
  if (!data || typeof data !== "object") {
    throw new Error("Invalid backup file");
  }
  APP_STORAGE_KEYS.forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      const value = data[key];
      if (value === null || typeof value === "string") {
        if (value === null) {
          localStorage.removeItem(key);
        } else {
          localStorage.setItem(key, value);
        }
      }
    }
  });
}

function areFriends(emailA, emailB) {
  const a = String(emailA || "").toLowerCase();
  const b = String(emailB || "").toLowerCase();
  if (!a || !b) return false;
  const map = loadFriendsMap();
  const set = map[a] || [];
  return Array.isArray(set) && set.includes(b);
}

function addFriendLink(emailA, emailB) {
  const a = String(emailA || "").toLowerCase();
  const b = String(emailB || "").toLowerCase();
  if (!a || !b || a === b) return;

  const map = loadFriendsMap();
  const listA = Array.isArray(map[a]) ? map[a] : [];
  const listB = Array.isArray(map[b]) ? map[b] : [];

  if (!listA.includes(b)) listA.push(b);
  if (!listB.includes(a)) listB.push(a);

  map[a] = listA;
  map[b] = listB;
  saveFriendsMap(map);
}

function removeFriendRequest(id) {
  const list = loadFriendRequests().filter((r) => r.id !== id);
  saveFriendRequests(list);
}

function sendFriendRequest(toEmail) {
  const fromEmail = getCurrentEmail();
  const to = String(toEmail || "").toLowerCase();
  if (!fromEmail || !to || fromEmail === to) return;

  if (areFriends(fromEmail, to)) {
    setFeedMessage("Already friends.", "error");
    return;
  }

  const reqs = loadFriendRequests();
  const exists = reqs.some(
    (r) =>
      (r.from === fromEmail && r.to === to && r.status === "pending") ||
      (r.from === to && r.to === fromEmail && r.status === "pending"),
  );
  if (exists) {
    setFeedMessage("Friend request already pending.", "error");
    return;
  }

  reqs.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    from: fromEmail,
    to,
    status: "pending",
    createdAt: new Date().toISOString(),
  });
  saveFriendRequests(reqs);
  setFeedMessage("Friend request sent.", "success");
  renderFriends();
  renderNotifications();
  renderNotificationBadge();
}

function acceptFriendRequest(id) {
  const email = getCurrentEmail();
  if (!email) return;
  const reqs = loadFriendRequests();
  const req = reqs.find((r) => r.id === id && r.status === "pending");
  if (!req || req.to !== email) return;

  addFriendLink(req.from, req.to);
  removeFriendRequest(id);
  setFeedMessage("Friend request accepted.", "success");
  renderFriends();
  renderNotifications();
  renderNotificationBadge();
}

function declineFriendRequest(id) {
  removeFriendRequest(id);
  setFeedMessage("Friend request declined.", "success");
  renderFriends();
  renderNotifications();
  renderNotificationBadge();
}

function closeFriendsPanel() {
  if (friendsPanel) friendsPanel.classList.add("hidden");
}

function openFriendsPanel() {
  if (friendsPanel) friendsPanel.classList.remove("hidden");
}

function closeNotificationsPanel() {
  if (notificationsPanel) notificationsPanel.classList.add("hidden");
}

function openNotificationsPanel() {
  if (notificationsPanel) notificationsPanel.classList.remove("hidden");
}

function closeVideoUploadPanel() {
  if (videoUploadPanel) videoUploadPanel.classList.add("hidden");
}

function openVideoUploadPanel() {
  if (videoUploadPanel) videoUploadPanel.classList.remove("hidden");
}

function closeVideoReelsPanel() {
  if (videoReelsPanel) videoReelsPanel.classList.add("hidden");
}

function openVideoReelsPanel() {
  if (videoReelsPanel) videoReelsPanel.classList.remove("hidden");
}

function setActiveNav(button) {
  const navButtons = [navHomeBtn, navFriendsBtn, navMessagesBtn, navVideoBtn, navNotificationBtn, navMarketplaceBtn];
  navButtons.forEach((btn) => {
    if (!btn) return;
    btn.classList.toggle("active", btn === button);
  });
}

function closeAllPanels() {
  closeFriendsPanel();
  closeNotificationsPanel();
  closeVideoUploadPanel();
  closeVideoReelsPanel();
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function loadPosts() {
  try {
    const data = JSON.parse(localStorage.getItem(POSTS_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function loadVideos() {
  try {
    const data = JSON.parse(localStorage.getItem(VIDEOS_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveVideos(videos) {
  localStorage.setItem(VIDEOS_KEY, JSON.stringify(videos));
}

function savePosts(posts) {
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
}

function loadPostMetrics() {
  const m = loadJson(POST_METRICS_KEY, {});
  return typeof m === "object" && m ? m : {};
}

function savePostMetrics(m) {
  saveJson(POST_METRICS_KEY, m);
}

function ensurePostMetric(postId) {
  const m = loadPostMetrics();
  if (!m[postId]) {
    m[postId] = { views: 0, likes: {}, comments: [] };
    savePostMetrics(m);
  }
  return m[postId];
}

function incrementViews(postId, n = 1) {
  const m = loadPostMetrics();
  const item = m[postId] || { views: 0, likes: {}, comments: [] };
  item.views = Math.max(0, Math.floor(Number(item.views) || 0) + (Number(n) || 0));
  m[postId] = item;
  savePostMetrics(m);
  return item.views;
}

function toggleLike(postId) {
  const email = getCurrentEmail() || "guest";
  const m = loadPostMetrics();
  const item = m[postId] || { views: 0, likes: {}, comments: [] };
  item.likes = item.likes && typeof item.likes === "object" ? item.likes : {};
  if (item.likes[email]) {
    delete item.likes[email];
  } else {
    item.likes[email] = true;
  }
  m[postId] = item;
  savePostMetrics(m);
  return Object.keys(item.likes).length;
}

function addComment(postId, text) {
  const email = getCurrentEmail() || "guest";
  const user = getCurrentUser();
  const name = user?.name || email;
  const clean = String(text || "").trim();
  if (!clean) return;

  const m = loadPostMetrics();
  const item = m[postId] || { views: 0, likes: {}, comments: [] };
  item.comments = Array.isArray(item.comments) ? item.comments : [];
  item.comments.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    author: String(name),
    text: clean.slice(0, 300),
    createdAt: new Date().toISOString(),
  });
  item.comments = item.comments.slice(0, 20);
  m[postId] = item;
  savePostMetrics(m);
}

function timeAgo(iso) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "Now";
  const diff = Math.max(0, Date.now() - t);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `${days}d`;
}

function buildNotifications() {
  const me = getCurrentEmail();
  if (!me) return [];

  const reqs = loadFriendRequests()
    .filter((r) => r.status === "pending" && r.to === me)
    .map((r) => ({
      id: `req-${r.id}`,
      type: "friend",
      text: `${r.from} sent you a friend request.`,
      createdAt: r.createdAt,
      createdAtTs: Date.parse(r.createdAt) || 0,
    }));

  const messages = loadChatMessages()
    .filter((m) => String(m.targetEmail || "").toLowerCase() === me)
    .map((m) => ({
      id: `msg-${m.id}`,
      type: "message",
      text: `${m.authorName || m.authorEmail || "User"} sent you a message.`,
      createdAt: m.createdAt,
      createdAtTs: Date.parse(m.createdAt) || 0,
    }));

  return [...reqs, ...messages].sort((a, b) => b.createdAtTs - a.createdAtTs);
}

function renderNotificationBadge() {
  if (!notificationBadge) return;
  const list = buildNotifications();
  const seenAt = getNotificationsSeenAt();
  const unread = list.filter((n) => n.createdAtTs > seenAt).length;
  if (!unread) {
    notificationBadge.textContent = "0";
    notificationBadge.classList.add("hidden");
    return;
  }
  notificationBadge.textContent = unread > 99 ? "99+" : String(unread);
  notificationBadge.classList.remove("hidden");
}

function renderNotifications() {
  if (!notificationsList) return;
  const list = buildNotifications();
  if (!list.length) {
    notificationsList.innerHTML = `<div class="wallet-empty">No notifications yet.</div>`;
    return;
  }
  notificationsList.innerHTML = list
    .slice(0, 100)
    .map((n) => {
      return `
        <div class="wallet-card" style="margin-bottom: 10px;">
          <div class="wallet-row">
            <span class="wallet-row-label">${n.type}</span>
            <span class="wallet-row-value">${escapeHtml(timeAgo(n.createdAt))}</span>
          </div>
          <p class="notification-text">${escapeHtml(n.text)}</p>
        </div>
      `;
    })
    .join("");
}

function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function fuzzyIncludes(text, query) {
  const src = normalizeText(text);
  const q = normalizeText(query);
  if (!q) return true;
  if (src.includes(q)) return true;
  let i = 0;
  for (const ch of src) {
    if (ch === q[i]) i += 1;
    if (i >= q.length) return true;
  }
  return false;
}

function postMatchesQuery(post, query) {
  if (!query) return true;
  const author = post?.authorName || "";
  const text = post?.text || "";
  const titleLike = String(text).split("\n")[0];
  return fuzzyIncludes(author, query) || fuzzyIncludes(text, query) || fuzzyIncludes(titleLike, query);
}

function buildHighlightRegex(query) {
  const parts = normalizeText(query)
    .split(" ")
    .filter((p) => p.length >= 2)
    .slice(0, 8)
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!parts.length) return null;
  return new RegExp(`(${parts.join("|")})`, "gi");
}

function highlightMatch(text, query) {
  const clean = String(text || "");
  const escaped = escapeHtml(clean);
  const rx = buildHighlightRegex(query);
  if (!rx) return escaped;
  return escaped.replace(rx, '<mark class="search-highlight">$1</mark>');
}

function renderPosts(query = activeSearchQuery) {
  if (!postsList) {
    return;
  }
  const allPosts = loadPosts();
  const posts = allPosts.filter((post) => postMatchesQuery(post, query));
  if (postsCount) {
    postsCount.textContent = query ? `Posts: ${posts.length} (filtered)` : `Posts: ${posts.length}`;
  }

  if (posts.length === 0) {
    postsList.innerHTML = `
      <article class="post-card">
        <p class="post-text" style="margin: 0;">${query ? "No matching posts found." : "No posts yet. Write something and press Post."}</p>
      </article>
    `;
    return;
  }

  postsList.innerHTML = posts
    .slice(0, 200)
    .map((post) => {
      const name = query ? highlightMatch(post.authorName || "User", query) : escapeHtml(post.authorName || "User");
      const meta = `${escapeHtml(timeAgo(post.createdAt))} · Public`;
      const text = post.text ? (query ? highlightMatch(post.text, query) : escapeHtml(post.text)) : "";
      const hasImg = Boolean(post.photoData);
      const imgHtml = hasImg
        ? `<img class="post-photo" src="${post.photoData}" alt="Post photo" loading="lazy" decoding="async">`
        : "";

      if (post?.id) {
        ensurePostMetric(post.id);
        incrementViews(post.id, 1);
      }
      const item = post?.id ? (loadPostMetrics()[post.id] || ensurePostMetric(post.id)) : null;
      const views = item ? Number(item.views || 0) : 0;
      const likesCount = item && item.likes ? Object.keys(item.likes).length : 0;
      const comments = item && Array.isArray(item.comments) ? item.comments : [];

      return `
        <article class="post-card">
          <div class="post-header">
            <div class="avatar-circle small">P</div>
            <div>
              <h4>${name}</h4>
              <p class="post-meta">${meta}</p>
            </div>
          </div>
          ${text ? `<p class="post-text">${text}</p>` : ""}
          ${imgHtml ? `<div class="post-image post-image-real">${imgHtml}</div>` : ""}
          <div class="post-actions">
            <button class="ghost-btn" type="button" data-post-like="${post.id}">Like (${likesCount})</button>
            <button class="ghost-btn" type="button" data-post-comment="${post.id}">Comment</button>
            <span class="post-views">Views: ${views}</span>
          </div>
          <div class="post-comments">
            <div class="post-comment-box hidden" id="commentBox-${post.id}">
              <input class="post-comment-input" placeholder="Write a comment..." data-post-comment-input="${post.id}" />
              <button class="primary-btn" type="button" data-post-comment-send="${post.id}" style="width: auto; padding: 10px 14px;">Send</button>
            </div>
            ${
              comments.length
                ? `<div class="post-comment-list">${comments
                    .slice(0, 5)
                    .map((c) => {
                      return `<div class="post-comment"><strong>${escapeHtml(c.author)}:</strong> ${escapeHtml(c.text)}</div>`;
                    })
                    .join("")}</div>`
                : ""
            }
          </div>
        </article>
      `;
    })
    .join("");
}

function renderVideoReels() {
  if (!videoReelsList) return;
  const videos = loadVideos();
  if (!videos.length) {
    videoReelsList.innerHTML = `
      <article class="reel-card reel-empty">
        <p>No videos yet. Use + button to upload.</p>
      </article>
    `;
    return;
  }

  videoReelsList.innerHTML = videos
    .slice(0, 100)
    .map((video) => {
      const name = escapeHtml(video.authorName || "User");
      const caption = escapeHtml(video.caption || "Reel");
      return `
        <article class="reel-card">
          <video class="reel-video" src="${video.videoData}" controls preload="none"></video>
          <div class="reel-meta">
            <strong>${name}</strong>
            <p>${caption}</p>
          </div>
        </article>
      `;
    })
    .join("");
}

function handleVideoFilePick() {
  const file = videoInput?.files?.[0];
  if (!videoFileName) return;
  videoFileName.textContent = file ? `Selected: ${file.name}` : "No video selected.";
}

function handleVideoUpload() {
  const user = getCurrentUser();
  const file = videoInput?.files?.[0];
  if (!file) {
    setFeedMessage("Please select a video first.", "error");
    return;
  }
  if (!user) {
    setFeedMessage("Please login first.", "error");
    return;
  }
  if (file.size > 25 * 1024 * 1024) {
    setFeedMessage("Video too large. Max 25MB for local storage.", "error");
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const videos = loadVideos();
    videos.unshift({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      authorName: user.name || "User",
      authorEmail: String(user.email || "").toLowerCase(),
      caption: file.name,
      videoData: String(reader.result || ""),
      createdAt: new Date().toISOString(),
    });
    saveVideos(videos.slice(0, 50));
    if (videoInput) videoInput.value = "";
    if (videoFileName) videoFileName.textContent = "No video selected.";
    setFeedMessage("Video uploaded.", "success");
    renderVideoReels();
    openVideoReelsPanel();
  };
  reader.readAsDataURL(file);
}

let selectedPhotoData = "";

function setPhotoPreview(dataUrl) {
  selectedPhotoData = dataUrl || "";
  if (!photoPreviewWrap || !photoPreviewImg) return;
  if (!selectedPhotoData) {
    photoPreviewWrap.classList.add("hidden");
    photoPreviewImg.removeAttribute("src");
    return;
  }
  photoPreviewImg.src = selectedPhotoData;
  photoPreviewWrap.classList.remove("hidden");
}

function handlePhotoSelected() {
  const file = postPhotoInput?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    setPhotoPreview(String(reader.result || ""));
  };
  reader.readAsDataURL(file);
  postPhotoInput.value = "";
}

function handleCreatePost() {
  const user = getCurrentUser();
  const text = postText ? postText.value.trim() : "";
  const photoData = selectedPhotoData;

  if (!text && !photoData) {
    setFeedMessage("Write something or add a photo.", "error");
    return;
  }

  const posts = loadPosts();
  posts.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    authorName: user?.name || "User",
    authorEmail: user?.email || "",
    text,
    photoData,
    createdAt: new Date().toISOString(),
  });
  savePosts(posts);

  if (postText) postText.value = "";
  setPhotoPreview("");
  setFeedMessage("Post uploaded.", "success");
  renderPosts();
  if (postsList) {
    postsList.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function updateUserRecord(email, updates) {
  const users = getUsers();
  const userIndex = users.findIndex((user) => user.email === email);
  if (userIndex === -1) {
    return null;
  }
  users[userIndex] = { ...users[userIndex], ...updates };
  saveUsers(users);
  return users[userIndex];
}

function renderMyAccount(user) {
  if (!user) {
    return;
  }
  accountName.textContent = user.name;
  accountEmail.textContent = user.email;
  profilePreview.src = user.profilePhoto || DEFAULT_PROFILE_IMAGE;
  coverPreview.src = user.coverPhoto || DEFAULT_COVER_IMAGE;
}

function closeMyAccountPanel() {
  myAccountPanel.classList.add("hidden");
}

function closeWalletPanel() {
  walletPanel.classList.add("hidden");
}

function renderWallet() {
  const points = window.Wallet?.getPoints ? window.Wallet.getPoints() : 0;
  if (walletPoints) {
    walletPoints.textContent = String(points);
  }
}

function renderFriends() {
  if (!friendsUsersList || !friendsReqList) {
    return;
  }

  const me = getCurrentEmail();
  const users = getUsers()
    .map((u) => ({
      name: u?.name ? String(u.name) : "",
      email: u?.email ? String(u.email).toLowerCase() : "",
    }))
    .filter((u) => u.email);

  const unique = new Map();
  for (const u of users) {
    if (!unique.has(u.email)) unique.set(u.email, u);
  }
  const allUsers = Array.from(unique.values()).filter((u) => u.email !== me);
  allUsers.sort((a, b) => a.name.localeCompare(b.name) || a.email.localeCompare(b.email));

  const reqs = loadFriendRequests().filter((r) => r.status === "pending" && r.to === me);

  if (friendsUsersCount) friendsUsersCount.textContent = String(allUsers.length);
  if (friendsReqCount) friendsReqCount.textContent = String(reqs.length);

  friendsReqList.innerHTML =
    reqs.length === 0
      ? `<div class="wallet-empty">No friend requests.</div>`
      : reqs
          .map((r) => {
            return `
              <div class="wallet-card" style="margin-bottom: 10px;">
                <div class="wallet-row">
                  <span class="wallet-row-label">From</span>
                  <span class="wallet-row-value">${escapeHtml(r.from)}</span>
                </div>
                <div class="wallet-actions">
                  <button class="primary-btn" type="button" data-friend-accept="${r.id}">Accept</button>
                  <button class="ghost-btn" type="button" data-friend-decline="${r.id}">Decline</button>
                </div>
              </div>
            `;
          })
          .join("");

  friendsUsersList.innerHTML =
    allUsers.length === 0
      ? `<div class="wallet-empty">No users found.</div>`
      : allUsers
          .map((u) => {
            const isFriend = areFriends(me, u.email);
            return `
              <div class="wallet-card" style="margin-bottom: 10px;">
                <div class="wallet-row">
                  <span class="wallet-row-label">User</span>
                  <span class="wallet-row-value">${escapeHtml(u.name || u.email)}</span>
                </div>
                <div class="wallet-row">
                  <span class="wallet-row-label">Email</span>
                  <span class="wallet-row-value">${escapeHtml(u.email)}</span>
                </div>
                <div class="wallet-actions">
                  ${
                    isFriend
                      ? `<button class="primary-btn" type="button" disabled>Friend</button>`
                      : `<button class="primary-btn" type="button" data-friend-send="${escapeHtml(u.email)}">Add Friend</button>`
                  }
                  <button class="ghost-btn" type="button" disabled>${isFriend ? "Connected" : "Pending"}</button>
                </div>
              </div>
            `;
          })
          .join("");
}

function closeAccountMenu() {
  accountMenu.classList.add("hidden");
  menuToggleBtn.setAttribute("aria-expanded", "false");
}

function performLogout(messageText = "You have been logged out.") {
  clearCurrentUser();
  closeAccountMenu();
  showDashboard(null);
  activateTab("login");
  setMessage(messageText, "success");
}

function showDashboard(user) {
  if (!user) {
    authShell.classList.remove("hidden");
    feedShell.classList.add("hidden");
    closeAccountMenu();
    closeMyAccountPanel();
    closeWalletPanel();
    closeAllPanels();
    setActiveNav(null);
    return;
  }

  renderMyAccount(user);
  renderWallet();
  renderPosts();
  renderFriends();
  renderVideoReels();
  renderNotifications();
  renderNotificationBadge();
  setActiveNav(navHomeBtn);
  authShell.classList.add("hidden");
  feedShell.classList.remove("hidden");
}

function activateTab(tabName) {
  tabButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tabName);
  });

  forms.forEach((form) => {
    form.classList.toggle("active", form.id === `${tabName}Form`);
  });

  setMessage("");
}

tabButtons.forEach((button) => {
  button.addEventListener("click", () => activateTab(button.dataset.tab));
});

supportToggleBtn.addEventListener("click", () => {
  supportInfo.classList.toggle("hidden");
});

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = signupForm.name.value.trim();
  const email = signupForm.email.value.trim().toLowerCase();
  const password = signupForm.password.value;
  const confirmPassword = signupForm.confirmPassword.value;

  if (!name || !email || !password || !confirmPassword) {
    setMessage("All fields are required.", "error");
    return;
  }

  if (password.length < 6) {
    setMessage("Password must be at least 6 characters.", "error");
    return;
  }

  if (password !== confirmPassword) {
    setMessage("Passwords do not match.", "error");
    return;
  }

  const users = getUsers();
  const alreadyExists = users.some((user) => user.email === email);

  if (alreadyExists) {
    setMessage("This email is already registered. Please login.", "error");
    return;
  }

  const newUser = { name, email, password };
  users.push(newUser);
  saveUsers(users);
  setCurrentUser({ name, email });
  showDashboard({ name, email });
  signupForm.reset();
  setMessage("Account created successfully. You are now logged in.", "success");
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const email = loginForm.email.value.trim().toLowerCase();
  const password = loginForm.password.value;

  if (!email || !password) {
    setMessage("Please enter email and password.", "error");
    return;
  }

  const users = getUsers();
  const existingUser = users.find((user) => user.email === email && user.password === password);

  if (!existingUser) {
    setMessage("Invalid credentials. Please try again.", "error");
    return;
  }

  setCurrentUser({ name: existingUser.name, email: existingUser.email });
  showDashboard({ name: existingUser.name, email: existingUser.email });
  loginForm.reset();
  setMessage("Login successful.", "success");
});

menuToggleBtn.addEventListener("click", () => {
  const willOpen = accountMenu.classList.contains("hidden");
  accountMenu.classList.toggle("hidden");
  menuToggleBtn.setAttribute("aria-expanded", String(willOpen));
});

menuMyAccount.addEventListener("click", () => {
  const currentUser = getCurrentUser();
  if (currentUser) {
    renderMyAccount(currentUser);
    closeWalletPanel();
    myAccountPanel.classList.toggle("hidden");
    setMessage("My Account opened.", "success");
  }
  closeAccountMenu();
});

menuWallet.addEventListener("click", () => {
  window.location.href = "./wallet.html";
});

if (menuExportData) {
  menuExportData.addEventListener("click", () => {
    exportAppData();
    closeAccountMenu();
    setMessage("Backup file exported.", "success");
  });
}

if (menuImportData) {
  menuImportData.addEventListener("click", () => {
    importDataInput?.click();
    closeAccountMenu();
  });
}

menuAddAccount.addEventListener("click", () => {
  performLogout("Add account mode enabled. Please create or login to another account.");
  activateTab("signup");
});

menuLogout.addEventListener("click", () => {
  performLogout();
});

document.addEventListener("click", (event) => {
  const clickedInsideMenu = accountMenu.contains(event.target);
  const clickedToggle = menuToggleBtn.contains(event.target);
  if (!clickedInsideMenu && !clickedToggle) {
    closeAccountMenu();
  }

  const sendBtn = event.target.closest("[data-friend-send]");
  if (sendBtn) {
    sendFriendRequest(sendBtn.getAttribute("data-friend-send"));
  }

  const acceptBtn = event.target.closest("[data-friend-accept]");
  if (acceptBtn) {
    acceptFriendRequest(acceptBtn.getAttribute("data-friend-accept"));
  }

  const declineBtn = event.target.closest("[data-friend-decline]");
  if (declineBtn) {
    declineFriendRequest(declineBtn.getAttribute("data-friend-decline"));
  }

  const likeBtn = event.target.closest("[data-post-like]");
  if (likeBtn) {
    toggleLike(likeBtn.getAttribute("data-post-like"));
    renderPosts();
  }

  const commentToggleBtn = event.target.closest("[data-post-comment]");
  if (commentToggleBtn) {
    const postId = commentToggleBtn.getAttribute("data-post-comment");
    const box = document.getElementById(`commentBox-${postId}`);
    if (box) {
      box.classList.toggle("hidden");
    }
  }

  const commentSendBtn = event.target.closest("[data-post-comment-send]");
  if (commentSendBtn) {
    const postId = commentSendBtn.getAttribute("data-post-comment-send");
    const input = document.querySelector(`[data-post-comment-input="${postId}"]`);
    addComment(postId, input?.value || "");
    if (input) input.value = "";
    renderPosts();
  }
});

function handlePhotoUpload(inputEl, fieldName) {
  const file = inputEl.files[0];
  const currentUser = getCurrentUser();
  if (!file || !currentUser) {
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const imageData = reader.result;
    const updatedUser = updateUserRecord(currentUser.email, { [fieldName]: imageData });
    if (!updatedUser) {
      return;
    }
    const sessionUser = {
      name: updatedUser.name,
      email: updatedUser.email,
      profilePhoto: updatedUser.profilePhoto,
      coverPhoto: updatedUser.coverPhoto,
    };
    setCurrentUser(sessionUser);
    renderMyAccount(sessionUser);
    setMessage(`${fieldName === "profilePhoto" ? "Profile" : "Cover"} photo updated.`, "success");
  };
  reader.readAsDataURL(file);
  inputEl.value = "";
}

profileInput.addEventListener("change", () => handlePhotoUpload(profileInput, "profilePhoto"));
coverInput.addEventListener("change", () => handlePhotoUpload(coverInput, "coverPhoto"));

if (importDataInput) {
  importDataInput.addEventListener("change", async () => {
    const file = importDataInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importAppData(text);
      setMessage("Backup imported. Refreshing UI...", "success");
      showDashboard(getCurrentUser());
    } catch {
      setMessage("Invalid backup file.", "error");
    }
    importDataInput.value = "";
  });
}

if (postPhotoInput) {
  postPhotoInput.addEventListener("change", handlePhotoSelected);
}
if (removePhotoBtn) {
  removePhotoBtn.addEventListener("click", () => setPhotoPreview(""));
}
if (postBtn) {
  postBtn.addEventListener("click", handleCreatePost);
}
if (navHomeBtn) {
  navHomeBtn.addEventListener("click", () => {
    closeAllPanels();
    setActiveNav(navHomeBtn);
    activeSearchQuery = "";
    if (topSearchInput) topSearchInput.value = "";
    renderPosts();
    setMessage("Home refreshed.", "success");
  });
}

if (navFriendsBtn) {
  navFriendsBtn.addEventListener("click", () => {
    closeAllPanels();
    setActiveNav(navFriendsBtn);
    openFriendsPanel();
    renderFriends();
    setMessage("Friends opened.", "success");
  });
}

if (navMessagesBtn) {
  navMessagesBtn.addEventListener("click", () => {
    window.location.href = "./messages.html";
  });
}

if (addVideoBtn) {
  addVideoBtn.addEventListener("click", () => {
    closeAllPanels();
    setActiveNav(navVideoBtn);
    openVideoUploadPanel();
    setFeedMessage("Select a video and press Upload.", "success");
  });
}

if (navVideoBtn) {
  navVideoBtn.addEventListener("click", () => {
    closeAllPanels();
    setActiveNav(navVideoBtn);
    openVideoReelsPanel();
    renderVideoReels();
    setFeedMessage("Reels opened.", "success");
  });
}

if (videoInput) {
  videoInput.addEventListener("change", handleVideoFilePick);
}

if (uploadVideoBtn) {
  uploadVideoBtn.addEventListener("click", handleVideoUpload);
}

if (navNotificationBtn) {
  navNotificationBtn.addEventListener("click", () => {
    closeAllPanels();
    setActiveNav(navNotificationBtn);
    openNotificationsPanel();
    renderNotifications();
    setNotificationsSeenNow();
    renderNotificationBadge();
    setFeedMessage("Notifications opened.", "success");
  });
}

if (navMarketplaceBtn) {
  navMarketplaceBtn.addEventListener("click", () => {
    setActiveNav(navMarketplaceBtn);
    window.location.href = "./marketplace.html";
  });
}

if (topSearchBtn) {
  topSearchBtn.addEventListener("click", () => {
    activeSearchQuery = String(topSearchInput?.value || "").trim();
    closeAllPanels();
    setActiveNav(navHomeBtn);
    renderPosts(activeSearchQuery);
    setFeedMessage(
      activeSearchQuery ? `Showing search results for "${activeSearchQuery}".` : "Search cleared.",
      "success",
    );
  });
}

if (topSearchInput) {
  topSearchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      topSearchBtn?.click();
    }
  });
}

window.addEventListener("storage", (event) => {
  if (event.key === FRIEND_REQUESTS_KEY || event.key === CHAT_MESSAGES_KEY || event.key === NOTIFICATIONS_LAST_SEEN_KEY) {
    renderNotifications();
    renderNotificationBadge();
  }
});

const currentUser = getCurrentUser();
if (currentUser) {
  showDashboard(currentUser);
  setMessage("Session restored.", "success");
} else {
  showDashboard(null);
}

// Keep views increasing in the background while on feed
setInterval(() => {
  if (!postsList) return;
  if (friendsPanel && !friendsPanel.classList.contains("hidden")) return;
  renderPosts();
}, 5000);
