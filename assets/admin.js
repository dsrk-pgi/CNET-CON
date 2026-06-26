let adminPassword = sessionStorage.getItem("cnet_admin_password") || "";
let applications = [];

const adminApp = document.getElementById("adminApp");

const esc = value => String(value ?? "")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

function renderLogin() {
  adminApp.innerHTML = `
    <div class="panel lookup-box">
      <div class="section-head">
        <h2>Admin Login</h2>
        <p>Enter the admin password configured in Netlify environment variables.</p>
      </div>

      <input id="adminPassword" type="password" placeholder="Admin password" />

      <div class="btn-row">
        <button class="btn btn-primary" onclick="login()">Login</button>
      </div>

      <p id="loginErr" style="color:var(--danger);font-size:13px;margin-top:12px"></p>
    </div>
  `;
}

window.login = async function() {
  adminPassword = document.getElementById("adminPassword").value;
  sessionStorage.setItem("cnet_admin_password", adminPassword);
  await loadAdmin();
};

async function api(action, options = {}) {
  const res = await fetch(`/.netlify/functions/admin?action=${encodeURIComponent(action)}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      "x-admin-password": adminPassword,
      ...(options.headers || {})
    }
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) throw new Error(data.error || "Admin request failed");
  return data;
}

async function loadAdmin() {
  adminApp.innerHTML = `
    <div class="panel loading">
      <div class="spinner"></div>
      <p>Loading applications...</p>
    </div>
  `;

  try {
    const data = await api("list");
    applications = data.records || [];
    renderDashboard();
  } catch (e) {
    sessionStorage.removeItem("cnet_admin_password");
    adminPassword = "";
    renderLogin();
    const err = document.getElementById("loginErr");
    if (err) err.textContent = e.message;
  }
}

function renderDashboard() {
  const total = applications.length;
  const approved = applications.filter(a => a.status === "Approved").length;
  const rejected = applications.filter(a => a.status === "Rejected").length;
  const underReview = applications.filter(a => a.status === "UnderReview").length;

  adminApp.innerHTML = `
    <div class="panel">
      <div class="section-head">
        <h2>Applications Dashboard</h2>
        <p>Total: ${total} | Approved: ${approved} | Under Review: ${underReview} | Rejected: ${rejected}</p>
      </div>

      <div class="admin-toolbar">
        <input id="searchBox" placeholder="Search name, mobile, ID, rank..." oninput="renderTable()" />
        <select id="statusFilter" onchange="renderTable()">
          <option value="">All Status</option>
          <option value="Submitted">Submitted</option>
          <option value="UnderReview">Under Review</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
        <button class="btn btn-blue" onclick="exportCSV()">Export CSV</button>
        <button class="btn btn-outline" onclick="loadAdmin()">Refresh</button>
        <button class="btn btn-danger" onclick="logout()">Logout</button>
      </div>

      <div id="tableSlot"></div>
    </div>
  `;

  renderTable();
}

window.renderTable = function() {
  const q = (document.getElementById("searchBox")?.value || "").toLowerCase();
  const status = document.getElementById("statusFilter")?.value || "";

  const rows = applications.filter(a => {
    const text = JSON.stringify(a).toLowerCase();
    const statusOk = !status || (a.status || "Submitted") === status;
    return text.includes(q) && statusOk;
  });

  document.getElementById("tableSlot").innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Application ID</th>
            <th>Name</th>
            <th>Mobile</th>
            <th>Category</th>
            <th>Rank</th>
            <th>Percentile</th>
            <th>Status</th>
            <th>Submitted</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(a => `
            <tr>
              <td><strong>${esc(a._id)}</strong></td>
              <td>${esc(a.full_name || "-")}</td>
              <td>${esc(a.mobile || "-")}</td>
              <td>${esc((a.main_category || "-") + " / " + (a.sub_category || "-"))}</td>
              <td>${esc(a.open_rank || "-")}</td>
              <td>${esc(a.cnet_percentile || "-")}</td>
              <td><span class="status ${esc(a.status || "Submitted")}">${esc(a.status || "Submitted")}</span></td>
              <td>${esc(a._submittedAt || "-")}</td>
              <td>
                <button class="btn btn-primary" onclick="viewApplication('${esc(a._id)}')">View</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
};

window.viewApplication = async function(id) {
  try {
    const data = await api(`get&id=${encodeURIComponent(id)}`);
    const a = data.record;

    const rows = Object.entries(a).map(([k, v]) => `
      <div class="review-row">
        <span class="review-key">${esc(labelize(k))}</span>
        <span class="review-val">${esc(v)}</span>
      </div>
    `).join("");

    document.body.insertAdjacentHTML("beforeend", `
      <div class="modal-backdrop" id="modal">
        <div class="modal">
          <div class="section-head">
            <h2>${esc(a.full_name || a._id)}</h2>
            <p>${esc(a._id)}</p>
          </div>

          <div class="grid">
            <div class="field">
              <label>Status</label>
              <select id="modalStatus">
                ${["Submitted", "UnderReview", "Approved", "Rejected"].map(s => `
                  <option value="${s}" ${(a.status || "Submitted") === s ? "selected" : ""}>${s}</option>
                `).join("")}
              </select>
            </div>

            <div class="field">
              <label>Admin Notes</label>
              <input id="modalNotes" value="${esc(a.admin_notes || "")}" placeholder="Optional note" />
            </div>
          </div>

          <div class="btn-row">
            <button class="btn btn-gold" onclick="saveStatus('${esc(a._id)}')">Save Status</button>
            <button class="btn btn-danger" onclick="deleteApplication('${esc(a._id)}')">Delete</button>
            <button class="btn btn-outline" onclick="closeModal()">Close</button>
          </div>

          <br>
          <div class="review-section">${rows}</div>
        </div>
      </div>
    `);
  } catch (e) {
    alert(e.message);
  }
};

window.saveStatus = async function(id) {
  const status = document.getElementById("modalStatus").value;
  const notes = document.getElementById("modalNotes").value;

  try {
    await api("status", {
      method: "POST",
      body: JSON.stringify({ id, status, admin_notes: notes })
    });
    closeModal();
    await loadAdmin();
  } catch (e) {
    alert(e.message);
  }
};

window.deleteApplication = async function(id) {
  if (!confirm(`Delete application ${id}? This cannot be undone.`)) return;

  try {
    await api("delete", {
      method: "POST",
      body: JSON.stringify({ id })
    });
    closeModal();
    await loadAdmin();
  } catch (e) {
    alert(e.message);
  }
};

window.closeModal = function() {
  document.getElementById("modal")?.remove();
};

window.logout = function() {
  sessionStorage.removeItem("cnet_admin_password");
  adminPassword = "";
  renderLogin();
};

window.exportCSV = function() {
  if (!applications.length) {
    alert("No applications to export.");
    return;
  }

  const keys = [...new Set(applications.flatMap(a => Object.keys(a)))];
  const csv = [
    keys.join(","),
    ...applications.map(a => keys.map(k => `"${String(a[k] ?? "").replaceAll('"', '""')}"`).join(","))
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `cnet-applications-${new Date().toISOString().slice(0,10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

function labelize(key) {
  return key.replaceAll("_", " ").replace(/\b\w/g, c => c.toUpperCase());
}

if (adminPassword) {
  loadAdmin();
} else {
  renderLogin();
}