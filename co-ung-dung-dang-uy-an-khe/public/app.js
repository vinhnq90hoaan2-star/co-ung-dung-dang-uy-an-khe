const APP_NAME = "Cổng ứng dụng Đảng ủy phường An Khê - Tp Đà Nẵng";
const STORAGE_KEYS = {
  session: "dangUyAnKheSession",
  aiChats: "dangUyAnKheAiChats",
  prompts: "dangUyAnKhePrompts"
};

const SAMPLE_PROMPTS = [
  "Hãy soạn thông báo họp chi bộ tháng 4 theo văn phong hành chính.",
  "Hãy soạn báo cáo công tác tháng 3 của Văn phòng Đảng ủy.",
  "Hãy viết lại đoạn văn sau theo phong cách hành chính, ngắn gọn và trang trọng.",
  "Hãy tóm tắt dự thảo kế hoạch công tác thành 5 ý chính.",
  "Hãy soạn tờ trình đề nghị kiện toàn tổ công tác chuyển đổi số."
];

const SAMPLE_AI_HISTORY = [
  {
    id: "chat_001",
    title: "Soạn thông báo họp chi bộ",
    userMessage: "Hãy soạn thông báo họp chi bộ tháng 4",
    aiReply: "THÔNG BÁO ...\n\nChuyên viên cần kiểm tra nội dung trước khi ban hành.",
    createdAt: "2026-03-20 08:15"
  },
  {
    id: "chat_002",
    title: "Soạn báo cáo tháng",
    userMessage: "Hãy soạn báo cáo công tác tháng 3",
    aiReply: "BÁO CÁO ...\n\nChuyên viên cần kiểm tra nội dung trước khi ban hành.",
    createdAt: "2026-03-20 09:30"
  },
  {
    id: "chat_003",
    title: "Viết lại văn phong hành chính",
    userMessage: "Viết lại nội dung sau theo phong cách hành chính",
    aiReply: "Nội dung chỉnh lý ...\n\nChuyên viên cần kiểm tra nội dung trước khi ban hành.",
    createdAt: "2026-03-21 10:10"
  },
  {
    id: "chat_004",
    title: "Tóm tắt văn bản",
    userMessage: "Tóm tắt nội dung dự thảo nghị quyết",
    aiReply: "Tóm tắt gồm 5 ý chính ...\n\nChuyên viên cần kiểm tra nội dung trước khi ban hành.",
    createdAt: "2026-03-21 14:25"
  },
  {
    id: "chat_005",
    title: "Soạn tờ trình",
    userMessage: "Soạn tờ trình về kiện toàn tổ công tác chuyển đổi số",
    aiReply: "TỜ TRÌNH ...\n\nChuyên viên cần kiểm tra nội dung trước khi ban hành.",
    createdAt: "2026-03-22 08:45"
  }
];

const state = {
  user: null,
  token: "",
  route: "dashboard",
  selectedDraftId: "",
  draftDetail: null,
  drafts: [],
  comments: [],
  users: [],
  dashboard: null,
  profile: null,
  aiMessages: [],
  aiSending: false
};

function initStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.aiChats)) {
    localStorage.setItem(STORAGE_KEYS.aiChats, JSON.stringify(SAMPLE_AI_HISTORY));
  }
  if (!localStorage.getItem(STORAGE_KEYS.prompts)) {
    localStorage.setItem(STORAGE_KEYS.prompts, JSON.stringify(SAMPLE_PROMPTS));
  }
}

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.session) || "null");
  } catch {
    return null;
  }
}

function setSession(data) {
  localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(data));
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.session);
}

function getSavedPrompts() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.prompts) || "[]");
  } catch {
    return [...SAMPLE_PROMPTS];
  }
}

function getSavedChats() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.aiChats) || "[]");
  } catch {
    return [...SAMPLE_AI_HISTORY];
  }
}

function saveChatHistory(chats) {
  localStorage.setItem(STORAGE_KEYS.aiChats, JSON.stringify(chats));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3200);
}

function statusBadge(status) {
  const map = {
    draft: "badge badge-draft",
    collecting: "badge badge-collecting",
    closed: "badge badge-closed",
    issued: "badge badge-issued",
    submitted: "badge badge-submitted",
    reviewing: "badge badge-reviewing",
    responded: "badge badge-responded",
    accepted: "badge badge-accepted"
  };

  const textMap = {
    draft: "Dự thảo",
    collecting: "Đang lấy ý kiến",
    closed: "Đã đóng góp ý",
    issued: "Đã ban hành",
    submitted: "Đã gửi",
    reviewing: "Đang xem xét",
    responded: "Đã phản hồi",
    accepted: "Đã tiếp thu"
  };

  return `<span class="${map[status] || "badge"}">${textMap[status] || status}</span>`;
}

function roleBadge(role) {
  const cls = role === "Admin" ? "role-badge role-admin" : "role-badge role-user";
  return `<span class="${cls}">${escapeHtml(role)}</span>`;
}

function pageTitle(route) {
  const map = {
    dashboard: "Dashboard",
    drafts: "Danh sách dự thảo văn bản",
    "draft-detail": "Chi tiết dự thảo",
    comments: "Quản lý góp ý",
    ai: "Trợ lý AI cho chuyên viên",
    users: "Quản lý người dùng",
    profile: "Hồ sơ cá nhân"
  };
  return map[route] || APP_NAME;
}

async function apiFetch(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(path, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Có lỗi xảy ra khi gọi API.");
  }

  return data;
}

function getHashRoute() {
  const hash = window.location.hash.replace("#", "").trim();
  return hash || "dashboard";
}

function navigate(route, params = {}) {
  const url = new URL(window.location.href);
  url.hash = route;
  Object.keys(params).forEach((key) => {
    if (params[key] !== undefined && params[key] !== null && params[key] !== "") {
      url.searchParams.set(key, params[key]);
    } else {
      url.searchParams.delete(key);
    }
  });
  history.pushState({}, "", url);
  state.route = route;
  renderApp();
}

function getQueryParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name) || "";
}

function renderLogin() {
  const app = document.getElementById("app");
  app.innerHTML = `
    <div class="auth-shell">
      <div class="auth-card">
        <h1 class="auth-title">${APP_NAME}</h1>
        <p class="auth-subtitle">
          Cổng ứng dụng nội bộ phục vụ góp ý dự thảo văn bản và trợ lý AI cho chuyên viên.
        </p>

        <div class="demo-box">
          <strong>Tài khoản demo</strong>
          <ul>
            <li>admin / 123456</li>
            <li>nguyenvana / 123456</li>
            <li>tranthib / 123456</li>
            <li>levanhieu / 123456</li>
          </ul>
        </div>

        <form id="login-form">
          <div class="form-group">
            <label class="form-label">Tên đăng nhập</label>
            <input class="form-control" name="username" placeholder="Nhập tên đăng nhập" />
          </div>

          <div class="form-group">
            <label class="form-label">Mật khẩu</label>
            <input class="form-control" type="password" name="password" placeholder="Nhập mật khẩu" />
          </div>

          <button class="btn btn-primary full-width" type="submit">Đăng nhập</button>
        </form>
      </div>
    </div>
  `;

  document.getElementById("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const username = String(form.get("username") || "").trim();
    const password = String(form.get("password") || "").trim();

    if (!username || !password) {
      showToast("Vui lòng nhập đầy đủ thông tin đăng nhập.", "error");
      return;
    }

    try {
      const data = await apiFetch("/api/auth-login", {
        method: "POST",
        body: JSON.stringify({ username, password })
      });

      state.user = data.user;
      state.token = data.token;
      setSession({ user: data.user, token: data.token });
      showToast("Đăng nhập thành công.", "success");
      navigate("dashboard");
    } catch (error) {
      showToast(error.message, "error");
    }
  });
}

function buildMenu() {
  const baseMenu = [
    { route: "dashboard", label: "Dashboard" },
    { route: "drafts", label: "Dự thảo văn bản" },
    { route: "comments", label: "Góp ý" },
    { route: "ai", label: "Trợ lý AI" },
    { route: "profile", label: "Hồ sơ cá nhân" }
  ];

  if (state.user?.role === "Admin") {
    baseMenu.splice(3, 0, { route: "users", label: "Quản lý người dùng" });
  }

  return baseMenu
    .map(
      (item) => `
        <a href="#${item.route}" data-route="${item.route}" class="nav-link ${state.route === item.route ? "active" : ""}">
          ${item.label}
        </a>
      `
    )
    .join("");
}

function layout(content) {
  const app = document.getElementById("app");
  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand">
          <h1>${APP_NAME}</h1>
          <p>Hệ thống nội bộ phục vụ quản lý dự thảo và trợ lý AI.</p>
        </div>

        <div class="user-panel">
          <div><strong>${escapeHtml(state.user?.fullName || "")}</strong></div>
          <div class="muted">${escapeHtml(state.user?.department || "")}</div>
          <div class="role-badge-wrapper">${roleBadge(state.user?.role || "")}</div>
        </div>

        <nav class="nav-menu">
          ${buildMenu()}
        </nav>

        <div class="sidebar-footer">
          Phiên bản MVP demo<br />
          Netlify Functions + Coze
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <h2>${pageTitle(state.route)}</h2>
          <div class="topbar-actions">
            <span class="muted">${escapeHtml(state.user?.username || "")}</span>
            <button id="btn-logout" class="btn btn-outline btn-sm">Đăng xuất</button>
          </div>
        </header>

        <main class="content">
          ${content}
        </main>
      </div>
    </div>
  `;

  document.querySelectorAll(".nav-link").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      navigate(el.dataset.route);
    });
  });

  document.getElementById("btn-logout").addEventListener("click", () => {
    clearSession();
    state.user = null;
    state.token = "";
    showToast("Đã đăng xuất.", "info");
    renderApp();
  });
}

async function loadDashboard() {
  state.dashboard = await apiFetch("/api/dashboard");
}

async function renderDashboard() {
  await loadDashboard();
  const dashboard = state.dashboard;

  layout(`
    <div class="page-header">
      <div>
        <h3>Tổng quan hệ thống</h3>
        <p>Theo dõi nhanh số liệu về dự thảo, góp ý, người dùng và lượt sử dụng AI.</p>
      </div>
    </div>

    <div class="grid grid-4">
      <div class="card stat-card">
        <div class="stat-label">Số dự thảo</div>
        <div class="stat-value">${dashboard.stats.totalDrafts}</div>
      </div>
      <div class="card stat-card">
        <div class="stat-label">Số góp ý</div>
        <div class="stat-value">${dashboard.stats.totalComments}</div>
      </div>
      <div class="card stat-card">
        <div class="stat-label">Số người dùng</div>
        <div class="stat-value">${dashboard.stats.totalUsers}</div>
      </div>
      <div class="card stat-card">
        <div class="stat-label">Số lượt chat AI</div>
        <div class="stat-value">${dashboard.stats.totalAIChats}</div>
      </div>
    </div>

    <div class="grid grid-2" style="margin-top:18px;">
      <div class="card">
        <h4 class="section-title">Thống kê trạng thái dự thảo</h4>
        <div class="grid grid-2">
          <div class="meta-item"><strong>Dự thảo</strong>${dashboard.draftStatus.draft}</div>
          <div class="meta-item"><strong>Đang lấy ý kiến</strong>${dashboard.draftStatus.collecting}</div>
          <div class="meta-item"><strong>Đã đóng góp ý</strong>${dashboard.draftStatus.closed}</div>
          <div class="meta-item"><strong>Đã ban hành</strong>${dashboard.draftStatus.issued}</div>
        </div>
      </div>

      <div class="card">
        <h4 class="section-title">Thống kê trạng thái góp ý</h4>
        <div class="grid grid-2">
          <div class="meta-item"><strong>Đã gửi</strong>${dashboard.commentStatus.submitted}</div>
          <div class="meta-item"><strong>Đang xem xét</strong>${dashboard.commentStatus.reviewing}</div>
          <div class="meta-item"><strong>Đã phản hồi</strong>${dashboard.commentStatus.responded}</div>
          <div class="meta-item"><strong>Đã tiếp thu</strong>${dashboard.commentStatus.accepted}</div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top:18px;">
      <h4 class="section-title">Nhật ký hoạt động gần đây</h4>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Thời gian</th>
              <th>Nội dung</th>
            </tr>
          </thead>
          <tbody>
            ${dashboard.recentActivities
              .map(
                (item) => `
              <tr>
                <td>${escapeHtml(item.time)}</td>
                <td>${escapeHtml(item.text)}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `);
}

async function loadDrafts() {
  const keyword = document.getElementById("draft-keyword")?.value || "";
  const status = document.getElementById("draft-status-filter")?.value || "";
  const query = new URLSearchParams();
  if (keyword) query.set("keyword", keyword);
  if (status) query.set("status", status);
  const data = await apiFetch(`/api/drafts?${query.toString()}`);
  state.drafts = data.items || [];
}

async function renderDrafts() {
  layout(`
    <div class="page-header">
      <div>
        <h3>Danh sách dự thảo văn bản</h3>
        <p>Tra cứu dự thảo, xem chi tiết và tham gia góp ý theo thẩm quyền.</p>
      </div>
    </div>

    <div class="card">
      <div class="toolbar">
        <input id="draft-keyword" class="form-control" placeholder="Tìm theo tiêu đề, mã hoặc loại văn bản" />
        <select id="draft-status-filter" class="form-select">
          <option value="">Tất cả trạng thái</option>
          <option value="draft">Dự thảo</option>
          <option value="collecting">Đang lấy ý kiến</option>
          <option value="closed">Đã đóng góp ý</option>
          <option value="issued">Đã ban hành</option>
        </select>
        <button id="btn-search-drafts" class="btn btn-primary">Tra cứu</button>
      </div>

      <div id="drafts-table-area" class="loading-inline">Đang tải danh sách dự thảo...</div>
    </div>
  `);

  document.getElementById("btn-search-drafts").addEventListener("click", async () => {
    await fillDraftTable();
  });

  await fillDraftTable();
}

async function fillDraftTable() {
  const area = document.getElementById("drafts-table-area");
  area.innerHTML = `<div class="loading-inline">Đang tải dữ liệu...</div>`;

  try {
    await loadDrafts();

    if (!state.drafts.length) {
      area.innerHTML = `<div class="empty-state">Không có dự thảo phù hợp.</div>`;
      return;
    }

    area.innerHTML = `
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Mã</th>
              <th>Tiêu đề</th>
              <th>Loại</th>
              <th>Trạng thái</th>
              <th>Đơn vị</th>
              <th>Góp ý</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${state.drafts
              .map(
                (item) => `
              <tr>
                <td>${escapeHtml(item.code)}</td>
                <td>
                  <strong>${escapeHtml(item.title)}</strong>
                  <div class="muted">${escapeHtml(item.summary)}</div>
                </td>
                <td>${escapeHtml(item.type)}</td>
                <td>${statusBadge(item.status)}</td>
                <td>${escapeHtml(item.author)}</td>
                <td>${item.commentCount}</td>
                <td class="text-right">
                  <button class="btn btn-primary btn-sm btn-view-draft" data-id="${item.id}">
                    Xem chi tiết
                  </button>
                </td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    document.querySelectorAll(".btn-view-draft").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedDraftId = btn.dataset.id;
        navigate("draft-detail", { draftId: btn.dataset.id });
      });
    });
  } catch (error) {
    area.innerHTML = `<div class="error-state">${escapeHtml(error.message)}</div>`;
  }
}

async function renderDraftDetail() {
  const draftId = getQueryParam("draftId") || state.selectedDraftId;

  if (!draftId) {
    layout(`<div class="error-state">Không tìm thấy mã dự thảo cần xem.</div>`);
    return;
  }

  try {
    const draftData = await apiFetch(`/api/draft-detail?id=${encodeURIComponent(draftId)}`);
    const commentsData = await apiFetch(`/api/comments?draftId=${encodeURIComponent(draftId)}`);
    state.draftDetail = draftData.item;
    const comments = commentsData.items || [];

    layout(`
      <div class="page-header">
        <div>
          <h3>Chi tiết dự thảo</h3>
          <p>Xem nội dung văn bản và gửi góp ý trực tiếp.</p>
        </div>
        <div>
          <button id="btn-back-drafts" class="btn btn-outline">Quay lại danh sách</button>
        </div>
      </div>

      <div class="grid grid-2">
        <div class="card">
          <h4>${escapeHtml(state.draftDetail.title)}</h4>
          <div class="meta-list" style="margin-bottom:16px;">
            <div class="meta-item"><strong>Mã dự thảo</strong>${escapeHtml(state.draftDetail.code)}</div>
            <div class="meta-item"><strong>Loại văn bản</strong>${escapeHtml(state.draftDetail.type)}</div>
            <div class="meta-item"><strong>Trạng thái</strong>${statusBadge(state.draftDetail.status)}</div>
            <div class="meta-item"><strong>Đơn vị soạn thảo</strong>${escapeHtml(state.draftDetail.author)}</div>
            <div class="meta-item"><strong>Ngày tạo</strong>${escapeHtml(state.draftDetail.createdAt)}</div>
            <div class="meta-item"><strong>Cập nhật</strong>${escapeHtml(state.draftDetail.updatedAt)}</div>
          </div>

          <div class="detail-box">${escapeHtml(state.draftDetail.content)}</div>
        </div>

        <div class="card">
          <h4>Gửi góp ý</h4>
          ${
            state.draftDetail.status === "collecting" || state.draftDetail.status === "draft"
              ? `
                <form id="comment-form">
                  <div class="form-group">
                    <label class="form-label">Nội dung góp ý</label>
                    <textarea class="form-textarea" name="content" placeholder="Nhập góp ý về căn cứ pháp lý, câu chữ hành chính, bố cục văn bản..."></textarea>
                  </div>
                  <button class="btn btn-primary" type="submit">Gửi góp ý</button>
                </form>
              `
              : `
                <div class="disclaimer">Dự thảo hiện không còn ở trạng thái tiếp nhận góp ý.</div>
              `
          }

          <div style="margin-top:20px;">
            <h4 class="section-title">Danh sách góp ý liên quan</h4>
            ${
              comments.length
                ? `
                  <div class="chat-history-list">
                    ${comments
                      .map(
                        (item) => `
                      <div class="history-item">
                        <strong>${escapeHtml(item.userName)}</strong>
                        <div class="muted" style="margin:4px 0 8px;">${escapeHtml(item.createdAt)}</div>
                        <div>${escapeHtml(item.content)}</div>
                        <div style="margin-top:10px;">${statusBadge(item.status)}</div>
                      </div>
                    `
                      )
                      .join("")}
                  </div>
                `
                : `<div class="empty-state">Chưa có góp ý nào cho dự thảo này.</div>`
            }
          </div>
        </div>
      </div>
    `);

    document.getElementById("btn-back-drafts").addEventListener("click", () => {
      navigate("drafts");
    });

    const commentForm = document.getElementById("comment-form");
    if (commentForm) {
      commentForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const form = new FormData(e.target);
        const content = String(form.get("content") || "").trim();

        if (!content) {
          showToast("Vui lòng nhập nội dung góp ý.", "error");
          return;
        }

        try {
          const data = await apiFetch("/api/comments", {
            method: "POST",
            body: JSON.stringify({
              draftId: state.draftDetail.id,
              draftTitle: state.draftDetail.title,
              content
            })
          });

          showToast(data.message, "success");
          navigate("comments");
        } catch (error) {
          showToast(error.message, "error");
        }
      });
    }
  } catch (error) {
    layout(`<div class="error-state">${escapeHtml(error.message)}</div>`);
  }
}

async function renderComments() {
  layout(`
    <div class="page-header">
      <div>
        <h3>${state.user.role === "Admin" ? "Quản lý góp ý" : "Góp ý của tôi"}</h3>
        <p>${state.user.role === "Admin" ? "Xem và cập nhật trạng thái góp ý." : "Theo dõi các góp ý đã gửi."}</p>
      </div>
    </div>

    <div class="card">
      <div class="toolbar">
        <select id="comment-status-filter" class="form-select">
          <option value="">Tất cả trạng thái</option>
          <option value="submitted">Đã gửi</option>
          <option value="reviewing">Đang xem xét</option>
          <option value="responded">Đã phản hồi</option>
          <option value="accepted">Đã tiếp thu</option>
        </select>
        <button id="btn-search-comments" class="btn btn-primary">Lọc dữ liệu</button>
      </div>

      <div id="comments-area" class="loading-inline">Đang tải dữ liệu góp ý...</div>
    </div>
  `);

  document.getElementById("btn-search-comments").addEventListener("click", async () => {
    await fillComments();
  });

  await fillComments();
}

async function fillComments() {
  const area = document.getElementById("comments-area");
  area.innerHTML = `<div class="loading-inline">Đang tải dữ liệu...</div>`;

  try {
    const status = document.getElementById("comment-status-filter")?.value || "";
    const query = new URLSearchParams();
    if (status) query.set("status", status);
    if (state.user.role !== "Admin") query.set("mine", "1");

    const data = await apiFetch(`/api/comments?${query.toString()}`);
    state.comments = data.items || [];

    if (!state.comments.length) {
      area.innerHTML = `<div class="empty-state">Không có góp ý phù hợp.</div>`;
      return;
    }

    area.innerHTML = `
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Dự thảo</th>
              <th>Người góp ý</th>
              <th>Nội dung</th>
              <th>Trạng thái</th>
              <th>Ngày gửi</th>
              ${state.user.role === "Admin" ? "<th>Cập nhật</th>" : ""}
            </tr>
          </thead>
          <tbody>
            ${state.comments
              .map(
                (item) => `
              <tr>
                <td>${escapeHtml(item.draftTitle)}</td>
                <td>${escapeHtml(item.userName)}</td>
                <td>${escapeHtml(item.content)}</td>
                <td>${statusBadge(item.status)}</td>
                <td>${escapeHtml(item.createdAt)}</td>
                ${
                  state.user.role === "Admin"
                    ? `
                      <td>
                        <select class="form-select comment-status-update" data-id="${item.id}">
                          <option value="submitted" ${item.status === "submitted" ? "selected" : ""}>Đã gửi</option>
                          <option value="reviewing" ${item.status === "reviewing" ? "selected" : ""}>Đang xem xét</option>
                          <option value="responded" ${item.status === "responded" ? "selected" : ""}>Đã phản hồi</option>
                          <option value="accepted" ${item.status === "accepted" ? "selected" : ""}>Đã tiếp thu</option>
                        </select>
                      </td>
                    `
                    : ""
                }
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    if (state.user.role === "Admin") {
      document.querySelectorAll(".comment-status-update").forEach((select) => {
        select.addEventListener("change", async () => {
          try {
            const data = await apiFetch("/api/comments", {
              method: "PUT",
              body: JSON.stringify({
                id: select.dataset.id,
                status: select.value
              })
            });
            showToast(data.message, "success");
          } catch (error) {
            showToast(error.message, "error");
          }
        });
      });
    }
  } catch (error) {
    area.innerHTML = `<div class="error-state">${escapeHtml(error.message)}</div>`;
  }
}

async function renderUsers() {
  if (state.user.role !== "Admin") {
    layout(`<div class="error-state">Bạn không có quyền truy cập chức năng này.</div>`);
    return;
  }

  layout(`
    <div class="page-header">
      <div>
        <h3>Quản lý người dùng</h3>
        <p>Danh sách tài khoản nội bộ phục vụ demo MVP.</p>
      </div>
    </div>

    <div class="card">
      <div id="users-area" class="loading-inline">Đang tải dữ liệu người dùng...</div>
    </div>
  `);

  const area = document.getElementById("users-area");

  try {
    const data = await apiFetch("/api/users");
    state.users = data.items || [];

    area.innerHTML = `
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Tên đăng nhập</th>
              <th>Họ và tên</th>
              <th>Vai trò</th>
              <th>Đơn vị</th>
              <th>Chức danh</th>
              <th>Email</th>
              <th>Điện thoại</th>
            </tr>
          </thead>
          <tbody>
            ${state.users
              .map(
                (item) => `
              <tr>
                <td>${escapeHtml(item.username)}</td>
                <td>${escapeHtml(item.fullName)}</td>
                <td>${roleBadge(item.role)}</td>
                <td>${escapeHtml(item.department)}</td>
                <td>${escapeHtml(item.position)}</td>
                <td>${escapeHtml(item.email)}</td>
                <td>${escapeHtml(item.phone)}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  } catch (error) {
    area.innerHTML = `<div class="error-state">${escapeHtml(error.message)}</div>`;
  }
}

async function renderProfile() {
  const data = await apiFetch("/api/profile");
  state.profile = data.item;

  layout(`
    <div class="page-header">
      <div>
        <h3>Hồ sơ cá nhân</h3>
        <p>Cập nhật thông tin cơ bản của người dùng.</p>
      </div>
    </div>

    <div class="card">
      <form id="profile-form" class="two-col-form">
        <div class="form-group">
          <label class="form-label">Tên đăng nhập</label>
          <input class="form-control" value="${escapeHtml(state.profile.username)}" disabled />
        </div>
        <div class="form-group">
          <label class="form-label">Vai trò</label>
          <input class="form-control" value="${escapeHtml(state.profile.role)}" disabled />
        </div>
        <div class="form-group">
          <label class="form-label">Họ và tên</label>
          <input class="form-control" name="fullName" value="${escapeHtml(state.profile.fullName)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Email</label>
          <input class="form-control" name="email" value="${escapeHtml(state.profile.email)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Điện thoại</label>
          <input class="form-control" name="phone" value="${escapeHtml(state.profile.phone)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Đơn vị</label>
          <input class="form-control" name="department" value="${escapeHtml(state.profile.department)}" />
        </div>
        <div class="form-group full-span">
          <label class="form-label">Chức danh</label>
          <input class="form-control" name="position" value="${escapeHtml(state.profile.position)}" />
        </div>
        <div class="form-group full-span">
          <button class="btn btn-primary" type="submit">Lưu hồ sơ</button>
        </div>
      </form>
    </div>
  `);

  document.getElementById("profile-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);

    try {
      const payload = {
        fullName: String(form.get("fullName") || "").trim(),
        email: String(form.get("email") || "").trim(),
        phone: String(form.get("phone") || "").trim(),
        department: String(form.get("department") || "").trim(),
        position: String(form.get("position") || "").trim()
      };

      const result = await apiFetch("/api/profile", {
        method: "PUT",
        body: JSON.stringify(payload)
      });

      state.user = {
        ...state.user,
        ...result.item
      };
      setSession({ user: state.user, token: state.token });
      showToast(result.message, "success");
      navigate("profile");
    } catch (error) {
      showToast(error.message, "error");
    }
  });
}

function renderAI() {
  const prompts = getSavedPrompts();
  const histories = getSavedChats();

  layout(`
    <div class="page-header">
      <div>
        <h3>Trợ lý AI cho chuyên viên</h3>
        <p>Hỗ trợ soạn thảo văn bản hành chính, tóm tắt, viết lại nội dung và tham khảo mẫu diễn đạt.</p>
      </div>
    </div>

    <div class="disclaimer">
      Nội dung do AI gợi ý, chuyên viên cần kiểm tra trước khi ban hành.
    </div>

    <div class="chat-layout" style="margin-top:18px;">
      <div class="grid">
        <div class="card">
          <h4 class="section-title">Prompt mẫu thường dùng</h4>
          <div class="prompt-list">
            ${prompts
              .map(
                (prompt, index) => `
              <div class="prompt-item">
                <button class="btn btn-outline btn-use-prompt" data-index="${index}">
                  ${escapeHtml(prompt)}
                </button>
              </div>
            `
              )
              .join("")}
          </div>
        </div>

        <div class="card">
          <h4 class="section-title">Lịch sử chat mẫu</h4>
          <div class="chat-history-list">
            ${histories
              .map(
                (item) => `
              <div class="history-item">
                <strong>${escapeHtml(item.title)}</strong>
                <div class="muted" style="margin:4px 0 8px;">${escapeHtml(item.createdAt)}</div>
                <div>${escapeHtml(item.userMessage)}</div>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      </div>

      <div class="chat-panel">
        <div id="chat-messages" class="chat-messages"></div>
        <div class="card">
          <div class="chat-input-box">
            <textarea id="ai-input" class="form-textarea" placeholder="Nhập câu hỏi, ví dụ: Hãy soạn công văn mời họp triển khai nhiệm vụ quý II..."></textarea>
            <div style="display:flex; flex-direction:column; gap:10px;">
              <button id="btn-send-ai" class="btn btn-primary">Gửi AI</button>
              <button id="btn-clear-chat" class="btn btn-secondary">Xóa hội thoại</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `);

  if (!state.aiMessages.length) {
    state.aiMessages = [
      {
        role: "ai",
        content:
          "Xin chào. Tôi là trợ lý AI hỗ trợ chuyên viên hành chính. Bạn có thể yêu cầu soạn thông báo, công văn, báo cáo, tờ trình hoặc tóm tắt văn bản.\n\nChuyên viên cần kiểm tra nội dung trước khi ban hành."
      }
    ];
  }

  renderChatMessages();

  document.querySelectorAll(".btn-use-prompt").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prompt = prompts[Number(btn.dataset.index)];
      document.getElementById("ai-input").value = prompt;
    });
  });

  document.getElementById("btn-send-ai").addEventListener("click", sendAIMessage);
  document.getElementById("btn-clear-chat").addEventListener("click", () => {
    state.aiMessages = [];
    renderAI();
  });
}

function renderChatMessages() {
  const container = document.getElementById("chat-messages");
  if (!container) return;

  if (!state.aiMessages.length) {
    container.innerHTML = `<div class="empty-state">Chưa có hội thoại nào.</div>`;
    return;
  }

  container.innerHTML = state.aiMessages
    .map((msg, index) => {
      const copyButton =
        msg.role === "ai"
          ? `<div style="margin-top:8px;"><button class="btn btn-outline btn-sm btn-copy-ai" data-index="${index}">Sao chép phản hồi</button></div>`
          : "";

      return `
        <div class="chat-bubble ${msg.role === "user" ? "user" : "ai"}">
          <div>${escapeHtml(msg.content)}</div>
          ${copyButton}
        </div>
      `;
    })
    .join("");

  document.querySelectorAll(".btn-copy-ai").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const message = state.aiMessages[Number(btn.dataset.index)];
      await navigator.clipboard.writeText(message.content);
      showToast("Đã sao chép phản hồi AI.", "success");
    });
  });

  container.scrollTop = container.scrollHeight;
}

async function sendAIMessage() {
  if (state.aiSending) return;

  const input = document.getElementById("ai-input");
  const message = String(input.value || "").trim();

  if (!message) {
    showToast("Vui lòng nhập nội dung câu hỏi cho AI.", "error");
    return;
  }

  state.aiSending = true;
  state.aiMessages.push({ role: "user", content: message });
  state.aiMessages.push({ role: "ai", content: "Đang xử lý yêu cầu..." });
  renderChatMessages();
  input.value = "";

  try {
    const response = await apiFetch("/api/ai-chat", {
      method: "POST",
      body: JSON.stringify({
        message,
        sessionId: `session_${state.user.id}`,
        userId: state.user.id,
        conversationId: `conv_${Date.now()}`
      })
    });

    state.aiMessages.pop();
    state.aiMessages.push({
      role: "ai",
      content: response.reply || "AI chưa trả về nội dung."
    });

    const chats = getSavedChats();
    chats.unshift({
      id: `chat_${Date.now()}`,
      title: message.slice(0, 40),
      userMessage: message,
      aiReply: response.reply,
      createdAt: new Date().toLocaleString("vi-VN")
    });
    saveChatHistory(chats.slice(0, 20));
  } catch (error) {
    state.aiMessages.pop();
    state.aiMessages.push({
      role: "ai",
      content:
        "Hệ thống AI đang gặp sự cố khi xử lý yêu cầu. Chuyên viên cần thử lại sau.\n\nChuyên viên cần kiểm tra nội dung trước khi ban hành."
    });
    showToast(error.message, "error");
  } finally {
    state.aiSending = false;
    renderChatMessages();
  }
}

async function bootstrapAuth() {
  const session = getSession();
  if (!session?.token || !session?.user) {
    return false;
  }

  try {
    const data = await apiFetch("/api/auth-me", {
      headers: {
        Authorization: `Bearer ${session.token}`
      }
    });

    state.user = data.user;
    state.token = session.token;
    return true;
  } catch {
    clearSession();
    return false;
  }
}

async function renderProtectedRoute() {
  state.route = getHashRoute();

  try {
    if (state.route === "dashboard") {
      await renderDashboard();
      return;
    }

    if (state.route === "drafts") {
      await renderDrafts();
      return;
    }

    if (state.route === "draft-detail") {
      await renderDraftDetail();
      return;
    }

    if (state.route === "comments") {
      await renderComments();
      return;
    }

    if (state.route === "users") {
      await renderUsers();
      return;
    }

    if (state.route === "profile") {
      await renderProfile();
      return;
    }

    if (state.route === "ai") {
      renderAI();
      return;
    }

    navigate("dashboard");
  } catch (error) {
    layout(`<div class="error-state">${escapeHtml(error.message)}</div>`);
  }
}

async function renderApp() {
  initStorage();

  if (!state.user || !state.token) {
    const ok = await bootstrapAuth();
    if (!ok) {
      renderLogin();
      return;
    }
  }

  await renderProtectedRoute();
}

window.addEventListener("hashchange", () => {
  state.route = getHashRoute();
  renderApp();
});

window.addEventListener("DOMContentLoaded", () => {
  renderApp();
});
