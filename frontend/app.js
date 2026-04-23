const API = "";   // same origin; change to http://localhost:8000 for local dev

// ── Utilities ────────────────────────────────────────────────────────────────

async function api(method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || "Request failed");
  return data;
}

function toast(msg, error = false) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.style.borderColor = error ? "var(--danger)" : "var(--accent2)";
  el.classList.remove("hidden");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add("hidden"), 2800);
}

function formatCurrency(amount, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

function daysUntil(dateStr) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const d = new Date(dateStr + "T00:00:00");
  return Math.round((d - today) / 86400000);
}

function dueBadge(dateStr) {
  const days = daysUntil(dateStr);
  if (days < 0)  return `<span class="badge overdue">Overdue</span>`;
  if (days === 0) return `<span class="badge due-soon">Due today</span>`;
  if (days <= 7) return `<span class="badge due-soon">In ${days}d</span>`;
  return `<span class="badge">In ${days}d</span>`;
}

// ── State ────────────────────────────────────────────────────────────────────

let cards = [];
let subs  = [];

// ── Navigation ───────────────────────────────────────────────────────────────

const views = document.querySelectorAll(".view");
const navBtns = document.querySelectorAll(".nav-btn");

navBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.view;
    views.forEach(v => v.classList.toggle("active", v.id === `view-${target}`));
    navBtns.forEach(b => b.classList.toggle("active", b === btn));
    if (target === "dashboard") loadDashboard();
    if (target === "cards")     renderCards();
    if (target === "subscriptions") renderSubs();
  });
});

// ── Cards ─────────────────────────────────────────────────────────────────────

function renderCards() {
  const grid = document.getElementById("cards-list");
  if (!cards.length) {
    grid.innerHTML = `<p class="empty">No cards yet. Add one to get started.</p>`;
    return;
  }

  const subsByCard = {};
  subs.forEach(s => {
    subsByCard[s.card_id] = (subsByCard[s.card_id] || 0) + 1;
  });

  grid.innerHTML = cards.map(c => `
    <div class="card-item" style="--card-color:${c.color}">
      <button class="card-delete" data-id="${c.id}" title="Delete card">✕</button>
      <div class="card-chip"></div>
      <div class="card-name">${c.name}</div>
      <div class="card-last4">•••• ${c.last4}</div>
      <div class="card-sub-count">${subsByCard[c.id] || 0} subscription(s)</div>
    </div>
  `).join("");

  grid.querySelectorAll(".card-delete").forEach(btn => {
    btn.addEventListener("click", () => deleteCard(+btn.dataset.id));
  });
}

async function deleteCard(id) {
  if (!confirm("Delete this card and all its subscriptions?")) return;
  try {
    await api("DELETE", `/api/cards/${id}`);
    cards = cards.filter(c => c.id !== id);
    subs  = subs.filter(s => s.card_id !== id);
    renderCards();
    toast("Card deleted");
  } catch (e) { toast(e.message, true); }
}

// Add card modal
document.getElementById("open-card-modal").addEventListener("click", () => {
  document.getElementById("modal-card").classList.remove("hidden");
});
document.getElementById("close-card-modal").addEventListener("click", () => {
  document.getElementById("modal-card").classList.add("hidden");
});

document.getElementById("form-card").addEventListener("submit", async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  try {
    const card = await api("POST", "/api/cards", {
      name:  fd.get("name"),
      last4: fd.get("last4"),
      color: fd.get("color"),
    });
    cards.push(card);
    renderCards();
    populateCardSelects();
    e.target.reset();
    document.getElementById("modal-card").classList.add("hidden");
    toast("Card added");
  } catch (err) { toast(err.message, true); }
});

// ── Subscriptions ─────────────────────────────────────────────────────────────

function populateCardSelects() {
  const opts = cards.map(c => `<option value="${c.id}">${c.name} (••${c.last4})</option>`).join("");
  document.getElementById("sub-card-select").innerHTML = opts;

  const filter = document.getElementById("card-filter");
  filter.innerHTML = `<option value="">All cards</option>` +
    cards.map(c => `<option value="${c.id}">${c.name}</option>`).join("");
}

function renderSubs(filterCardId = "") {
  const list = document.getElementById("subs-list");
  let data = filterCardId ? subs.filter(s => s.card_id === +filterCardId) : subs;
  data = [...data].sort((a, b) => new Date(a.next_billing) - new Date(b.next_billing));

  if (!data.length) {
    list.innerHTML = `<p class="empty">No subscriptions found.</p>`;
    return;
  }

  list.innerHTML = data.map(s => `
    <div class="sub-item" style="--card-color:${s.color}">
      <div class="sub-stripe"></div>
      <div class="sub-body">
        <div class="sub-name">${s.name}</div>
        <div class="sub-meta">
          <span>${s.card_name} ••${s.last4}</span>
          <span class="badge">${s.category}</span>
          ${dueBadge(s.next_billing)}
          <span>Next: ${s.next_billing}</span>
        </div>
      </div>
      <div class="sub-right">
        <div class="sub-amount">${formatCurrency(s.amount, s.currency)}</div>
        <div class="sub-cycle">/ ${s.cycle}</div>
        <div class="sub-actions">
          <button class="btn-icon" data-edit="${s.id}" title="Edit">✎</button>
          <button class="btn-icon danger" data-del="${s.id}" title="Delete">✕</button>
        </div>
      </div>
    </div>
  `).join("");

  list.querySelectorAll("[data-edit]").forEach(btn => {
    btn.addEventListener("click", () => openEditSub(+btn.dataset.edit));
  });
  list.querySelectorAll("[data-del]").forEach(btn => {
    btn.addEventListener("click", () => deleteSub(+btn.dataset.del));
  });
}

async function deleteSub(id) {
  if (!confirm("Delete this subscription?")) return;
  try {
    await api("DELETE", `/api/subscriptions/${id}`);
    subs = subs.filter(s => s.id !== id);
    renderSubs(document.getElementById("card-filter").value);
    updateDashboard();
    toast("Subscription deleted");
  } catch (e) { toast(e.message, true); }
}

function openEditSub(id) {
  const s = subs.find(s => s.id === id);
  if (!s) return;
  const form = document.getElementById("form-sub");
  form.elements.id.value           = s.id;
  form.elements.name.value         = s.name;
  form.elements.amount.value       = s.amount;
  form.elements.currency.value     = s.currency;
  form.elements.cycle.value        = s.cycle;
  form.elements.next_billing.value = s.next_billing;
  form.elements.card_id.value      = s.card_id;
  form.elements.category.value     = s.category;
  document.getElementById("sub-modal-title").textContent = "Edit Subscription";
  document.getElementById("modal-sub").classList.remove("hidden");
}

document.getElementById("card-filter").addEventListener("change", e => {
  renderSubs(e.target.value);
});

// Add/Edit subscription modal
document.getElementById("open-sub-modal").addEventListener("click", () => {
  document.getElementById("form-sub").reset();
  document.getElementById("form-sub").elements.id.value = "";
  document.getElementById("sub-modal-title").textContent = "Add Subscription";
  document.getElementById("modal-sub").classList.remove("hidden");
});
document.getElementById("close-sub-modal").addEventListener("click", () => {
  document.getElementById("modal-sub").classList.add("hidden");
});

document.getElementById("form-sub").addEventListener("submit", async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const id = fd.get("id");
  const body = {
    name:         fd.get("name"),
    amount:       parseFloat(fd.get("amount")),
    currency:     fd.get("currency"),
    cycle:        fd.get("cycle"),
    next_billing: fd.get("next_billing"),
    card_id:      parseInt(fd.get("card_id")),
    category:     fd.get("category"),
  };

  try {
    let updated;
    if (id) {
      updated = await api("PATCH", `/api/subscriptions/${id}`, body);
      const idx = subs.findIndex(s => s.id === +id);
      if (idx !== -1) subs[idx] = updated;
    } else {
      updated = await api("POST", "/api/subscriptions", body);
      subs.push(updated);
    }
    renderSubs(document.getElementById("card-filter").value);
    updateDashboard();
    document.getElementById("modal-sub").classList.add("hidden");
    toast(id ? "Subscription updated" : "Subscription added");
  } catch (err) { toast(err.message, true); }
});

// ── Dashboard ─────────────────────────────────────────────────────────────────

function updateDashboard() {
  const active = subs.filter(s => s.active);
  let monthly = 0;
  active.forEach(s => {
    if (s.cycle === "monthly") monthly += s.amount;
    else if (s.cycle === "yearly")  monthly += s.amount / 12;
    else if (s.cycle === "weekly")  monthly += s.amount * 4.33;
  });

  document.getElementById("stat-count").textContent   = active.length;
  document.getElementById("stat-monthly").textContent = formatCurrency(monthly);
  document.getElementById("stat-yearly").textContent  = formatCurrency(monthly * 12);

  // Upcoming = next 30 days
  const upcoming = [...subs]
    .filter(s => s.active)
    .sort((a, b) => new Date(a.next_billing) - new Date(b.next_billing))
    .slice(0, 10);

  const list = document.getElementById("upcoming-list");
  if (!upcoming.length) {
    list.innerHTML = `<p class="empty">No upcoming fees.</p>`;
    return;
  }

  list.innerHTML = upcoming.map(s => `
    <div class="sub-item" style="--card-color:${s.color}">
      <div class="sub-stripe"></div>
      <div class="sub-body">
        <div class="sub-name">${s.name}</div>
        <div class="sub-meta">
          <span>${s.card_name} ••${s.last4}</span>
          <span class="badge">${s.category}</span>
          ${dueBadge(s.next_billing)}
        </div>
      </div>
      <div class="sub-right">
        <div class="sub-amount">${formatCurrency(s.amount, s.currency)}</div>
        <div class="sub-cycle">/ ${s.cycle}</div>
      </div>
    </div>
  `).join("");
}

async function loadDashboard() {
  updateDashboard();
}

// ── Bootstrap ─────────────────────────────────────────────────────────────────

async function init() {
  try {
    [cards, subs] = await Promise.all([
      api("GET", "/api/cards"),
      api("GET", "/api/subscriptions"),
    ]);
    populateCardSelects();
    updateDashboard();
    renderCards();
  } catch (e) {
    toast("Could not connect to server", true);
  }
}

init();
