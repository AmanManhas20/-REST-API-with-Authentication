const state = {
  token: "",
  user: null,
  notes: [],
};

const sessionPre = document.querySelector("#session pre");
const messagesPre = document.querySelector("#messages pre");
const notesList = document.querySelector("#notes-list");

function renderSession() {
  sessionPre.textContent = JSON.stringify(
    {
      user: state.user,
      tokenPreview: state.token ? `${state.token.slice(0, 24)}...` : null,
    },
    null,
    2
  );
}

function renderResponse(payload) {
  messagesPre.textContent = JSON.stringify(payload, null, 2);
}

function renderNotes() {
  const title = '<h4>Notes</h4>';
  if (!state.notes.length) {
    notesList.innerHTML = `${title}<div class="empty">No notes loaded yet.</div>`;
    return;
  }

  notesList.innerHTML =
    title +
    state.notes
      .map(
        (note) => `
          <article class="note-item">
            <header>
              <strong>${escapeHtml(note.title)}</strong>
              <span class="pill">${note.status}</span>
            </header>
            <p>${escapeHtml(note.content)}</p>
            <small>Owner: ${note.ownerId}</small>
            <div class="note-actions">
              <button data-edit="${note.id}">Archive</button>
              <button data-delete="${note.id}">Delete</button>
            </div>
          </article>
        `
      )
      .join("");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function api(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(path, { ...options, headers });
  const payload = await response.json();
  renderResponse(payload);

  if (!response.ok) {
    throw new Error(payload.error?.message || "Request failed");
  }

  return payload.data;
}

document.querySelector("#register-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const payload = Object.fromEntries(form.entries());
  const data = await api("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  state.user = data.user;
  state.token = data.token;
  renderSession();
});

document.querySelector("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const payload = Object.fromEntries(form.entries());
  const data = await api("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  state.user = data.user;
  state.token = data.token;
  renderSession();
});

document.querySelector("#load-profile").addEventListener("click", async () => {
  state.user = await api("/api/v1/auth/me");
  renderSession();
});

document.querySelector("#load-users").addEventListener("click", async () => {
  const users = await api("/api/v1/admin/users");
  renderResponse({ success: true, data: users });
});

document.querySelector("#note-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const payload = Object.fromEntries(form.entries());
  await api("/api/v1/notes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  event.currentTarget.reset();
  state.notes = await api("/api/v1/notes");
  renderNotes();
});

document.querySelector("#refresh-notes").addEventListener("click", async () => {
  state.notes = await api("/api/v1/notes");
  renderNotes();
});

document.querySelector("#logout").addEventListener("click", () => {
  state.token = "";
  state.user = null;
  state.notes = [];
  renderSession();
  renderNotes();
  renderResponse({ success: true, message: "Session cleared on the client." });
});

notesList.addEventListener("click", async (event) => {
  const editId = event.target.getAttribute("data-edit");
  const deleteId = event.target.getAttribute("data-delete");

  if (editId) {
    await api(`/api/v1/notes/${editId}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "archived" }),
    });
    state.notes = await api("/api/v1/notes");
    renderNotes();
  }

  if (deleteId) {
    await api(`/api/v1/notes/${deleteId}`, { method: "DELETE" });
    state.notes = await api("/api/v1/notes");
    renderNotes();
  }
});

renderSession();
renderNotes();
