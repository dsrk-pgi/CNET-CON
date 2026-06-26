const STEPS = [
  "Account",
  "CNET",
  "Personal",
  "Aadhaar",
  "Category",
  "Marks",
  "Documents",
  "Review"
];

let step = 0;
let fd = {};
let editId = null;

const app = document.getElementById("app");
const progressWrap = document.getElementById("progressWrap");
const progressInner = document.getElementById("progressInner");
const editBanner = document.getElementById("editBanner");

const esc = value => String(value ?? "")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

function field(id, label, type = "text", required = true, opts = {}) {
  const full = opts.full ? " full" : "";
  const req = required ? '<span class="req">*</span>' : "";
  const ph = opts.ph ? `placeholder="${esc(opts.ph)}"` : "";
  let input = "";

  if (type === "textarea") {
    input = `<textarea id="${id}" ${required ? "required" : ""} ${ph}></textarea>`;
  } else if (type === "select") {
    const options = (opts.options || []).map(o => {
      const v = typeof o === "string" ? o : o.v;
      const l = typeof o === "string" ? o : o.l;
      return `<option value="${esc(v)}">${esc(l)}</option>`;
    }).join("");
    input = `<select id="${id}" ${required ? "required" : ""}>
      <option value="">Select...</option>${options}
    </select>`;
  } else {
    input = `<input id="${id}" type="${type}" ${required ? "required" : ""} ${ph} />`;
  }

  return `
    <div class="field${full}">
      <label for="${id}">${label}${req}</label>
      ${input}
      <span class="emsg" id="e_${id}"></span>
    </div>
  `;
}

function markField(id, label, max = 24) {
  return `
    <div class="field">
      <label for="${id}">${label}<span class="req">*</span></label>
      <div class="mark-wrap">
        <input id="${id}" type="number" min="0" max="${max}" step="0.01" required placeholder="0" />
        <span class="mark-badge">/${max}</span>
      </div>
      <span class="emsg" id="e_${id}"></span>
    </div>
  `;
}

function radio(name, options, required = true, onChange = "") {
  return options.map(o => `
    <label class="pill">
      <input type="radio" name="${name}" value="${esc(o.v)}" ${required ? "required" : ""} onchange="syncPills('${name}');${onChange}" />
      ${esc(o.l)}
    </label>
  `).join("");
}

function fileField(id, label, required = true) {
  return `
    <div class="field full">
      <span class="field-label">${label}${required ? '<span class="req">*</span>' : ""}</span>
      <div class="file-area" data-file-field="${id}" data-required="${required ? "1" : "0"}">
        <input id="${id}" type="file" accept=".pdf,.jpg,.jpeg,.png" onchange="showFileName('${id}')" />
        <div class="file-icon">📎</div>
        <p>Click to upload PDF / JPG / PNG. Metadata will be saved.</p>
        <div class="file-name" id="fn_${id}"></div>
        <span class="emsg" id="e_${id}"></span>
      </div>
    </div>
  `;
}

window.syncPills = function(name) {
  document.querySelectorAll(`input[name="${name}"]`).forEach(input => {
    input.closest(".pill").classList.toggle("checked", input.checked);
  });
};

window.showFileName = function(id) {
  const input = document.getElementById(id);
  const box = document.getElementById(`fn_${id}`);
  if (!input || !box || !input.files[0]) return;
  const f = input.files[0];
  box.textContent = `${f.name} (${Math.round(f.size / 1024)} KB)`;
};

function renderProgress() {
  progressInner.innerHTML = STEPS.map((s, i) => {
    const state = i < step ? "done" : i === step ? "active" : "";
    const dot = i < step ? "✓" : i + 1;
    const line = i < STEPS.length - 1
      ? `<div class="step-line ${i < step ? "done" : ""}"></div>`
      : "";

    return `
      <div class="step-item ${state}">
        <div class="step-dot">${dot}</div>
        <div class="step-label">${s}</div>
      </div>${line}
    `;
  }).join("");
}

function stepHtml() {
  if (step === 0) {
    return `
      <div class="panel">
        <div class="section-head">
          <h2>Account Details</h2>
          <p>Create basic contact credentials for your application.</p>
        </div>
        <div class="grid">
          ${field("email", "Email Address", "email")}
          ${field("mobile", "Mobile Number", "tel", true, { ph: "10-digit number" })}
          ${field("password", "Password", "password")}
          ${field("confirm_password", "Confirm Password", "password")}
        </div>
      </div>
    `;
  }

  if (step === 1) {
    return `
      <div class="panel">
        <div class="section-head">
          <h2>CNET / Exam Details</h2>
          <p>Enter details exactly as printed on your scorecard.</p>
        </div>
        <div class="grid">
          ${field("registration_id", "Registration ID")}
          ${field("roll_no", "Roll Number")}
          ${field("open_rank", "Open Rank", "number")}
          ${field("cnet_percentile", "CNET Percentile", "number", true, { ph: "e.g. 87.50" })}
          ${field("category_rank", "Category Rank", "number", false)}
          ${field("sub_category_rank", "Sub-Category Rank", "number", false)}
        </div>
      </div>
    `;
  }

  if (step === 2) {
    return `
      <div class="panel">
        <div class="section-head">
          <h2>Personal Details</h2>
          <p>Fill information as per your official documents.</p>
        </div>
        <div class="grid">
          ${field("full_name", "Full Name", "text", true, { full: true })}
          ${field("father_name", "Father's Name")}
          ${field("mother_name", "Mother's Name")}
          ${field("email_personal", "Personal Email", "email", false)}
          ${field("mobile_personal", "Personal Mobile", "tel", false)}
          ${field("name_10th", "Name as per 10th Certificate", "text", true, { full: true })}
          ${field("dob_10th", "DOB as per 10th Certificate", "date")}
          ${field("dob", "Date of Birth", "date")}
          ${field("address", "Residential Address", "textarea", true, {
            full: true,
            ph: "House No., Street, City, State, PIN"
          })}
          <div class="field full">
            <span class="field-label">Hostel Required<span class="req">*</span></span>
            <div class="radio-group">
              ${radio("hostel", [{v:"Yes",l:"Yes"}, {v:"No",l:"No"}])}
            </div>
            <span class="emsg" id="e_hostel"></span>
          </div>
        </div>
      </div>
    `;
  }

  if (step === 3) {
    return `
      <div class="panel">
        <div class="section-head">
          <h2>Aadhaar Verification</h2>
          <p>Details should match your Aadhaar card.</p>
        </div>
        <div class="grid">
          ${field("aadhar_name", "Name as on Aadhaar", "text", true, { full: true })}
          ${field("aadhar_dob", "DOB as on Aadhaar", "date")}
          ${field("aadhar_address", "Address as on Aadhaar", "textarea", true, {
            full: true,
            ph: "Full address as on Aadhaar"
          })}
        </div>
      </div>
    `;
  }

  if (step === 4) {
    return `
      <div class="panel">
        <div class="section-head">
          <h2>Category & Quota</h2>
          <p>Extra fields appear automatically based on your selections.</p>
        </div>
        <div class="grid">
          <div class="field full">
            <span class="field-label">Main Category<span class="req">*</span></span>
            <div class="radio-group">
              ${radio("main_category", [
                {v:"UR",l:"UR"}, {v:"EWS",l:"EWS"}, {v:"OBC",l:"OBC"}, {v:"SC",l:"SC"}, {v:"ST",l:"ST"}
              ], true, "onCatChange()")}
            </div>
            <span class="emsg" id="e_main_category"></span>
          </div>

          <div class="field full">
            <span class="field-label">Sub Category<span class="req">*</span></span>
            <div class="radio-group">
              ${radio("sub_category", [
                {v:"OPEN",l:"OPEN"}, {v:"PH",l:"PH"}, {v:"EX",l:"EX"}, {v:"FF",l:"FF"}, {v:"NCC",l:"NCC"}
              ], true, "onSubChange()")}
            </div>
            <span class="emsg" id="e_sub_category"></span>
          </div>
        </div>

        <div class="conditional" id="c_scst">
          <div class="conditional-title">SC / ST Caste Certificate</div>
          <div class="grid">
            ${field("caste_cert_name", "Certificate Name Of", "text", false)}
            ${field("caste_cert_date", "Issue Date", "date", false)}
          </div>
        </div>

        <div class="conditional" id="c_obc">
          <div class="conditional-title">OBC Certificate</div>
          <div class="grid">
            ${field("obc_cert_date", "OBC Certificate Date", "date", false)}
          </div>
        </div>

        <div class="conditional" id="c_ews">
          <div class="conditional-title">EWS Certificate</div>
          <div class="grid">
            ${field("ews_cert_date", "EWS Certificate Date", "date", false)}
          </div>
        </div>

        <div class="conditional" id="c_ph">
          <div class="conditional-title">PH / PwD Details</div>
          <div class="grid">
            ${field("pwd_percent", "Disability %", "number", false)}
            ${field("pwd_type", "Disability Type", "text", false)}
          </div>
        </div>

        <div class="conditional" id="c_ncc">
          <div class="conditional-title">NCC Details</div>
          <div class="grid">
            ${field("ncc_cert_type", "NCC Certificate Type", "text", false)}
            ${field("ncc_cert_grade", "NCC Grade", "text", false)}
          </div>
        </div>
      </div>
    `;
  }

  if (step === 5) {
    return `
      <div class="panel">
        <div class="section-head">
          <h2>Marks</h2>
          <p>CNET subjects are out of 24. Board values are percentages.</p>
        </div>

        <h3 class="conditional-title">CNET Marks</h3>
        <div class="grid">
          ${markField("marks_nursing", "Nursing Aptitude", 24)}
          ${markField("marks_physics", "Physics", 24)}
          ${markField("marks_chemistry", "Chemistry", 24)}
          ${markField("marks_biology", "Biology", 24)}
          ${markField("marks_english_cnet", "English CNET", 24)}
        </div>

        <br><br>

        <h3 class="conditional-title">Board Marks</h3>
        <div class="grid">
          ${markField("pct_10th", "10th Percentage", 100)}
          ${markField("pct_12_physics", "12th Physics %", 100)}
          ${markField("pct_12_chemistry", "12th Chemistry %", 100)}
          ${markField("pct_12_biology", "12th Biology %", 100)}
          ${markField("pct_12_english", "12th English %", 100)}

          <label class="pill full">
            <input type="checkbox" id="english_passed" />
            12th English passed as separate subject <span class="req">*</span>
          </label>
        </div>
      </div>
    `;
  }

  if (step === 6) {
    return `
      <div class="panel">
        <div class="section-head">
          <h2>Document Uploads</h2>
          <p>Upload fields are included. This version stores document metadata only.</p>
        </div>
        <div class="grid">
          ${fileField("doc_aadhar_front", "Aadhaar Card Front")}
          ${fileField("doc_aadhar_back", "Aadhaar Card Back")}
          ${fileField("doc_photo", "Passport Size Photograph")}
          ${fileField("doc_10th", "10th Marksheet")}
          ${fileField("doc_12th", "12th Marksheet")}
        </div>

        <div class="conditional" id="dc_scst">
          <div class="conditional-title">SC/ST Document</div>
          <div class="grid">${fileField("doc_caste", "Caste Certificate", false)}</div>
        </div>

        <div class="conditional" id="dc_obc">
          <div class="conditional-title">OBC Document</div>
          <div class="grid">${fileField("doc_obc", "OBC Certificate", false)}</div>
        </div>

        <div class="conditional" id="dc_ews">
          <div class="conditional-title">EWS Document</div>
          <div class="grid">${fileField("doc_ews", "EWS Certificate", false)}</div>
        </div>

        <div class="conditional" id="dc_ph">
          <div class="conditional-title">PH Document</div>
          <div class="grid">${fileField("doc_pwd", "PwD Certificate", false)}</div>
        </div>

        <div class="conditional" id="dc_ncc">
          <div class="conditional-title">NCC Document</div>
          <div class="grid">${fileField("doc_ncc", "NCC Certificate", false)}</div>
        </div>
      </div>
    `;
  }

  return reviewHtml();
}

function reviewHtml() {
  const groups = {
    Account: ["email", "mobile"],
    CNET: ["registration_id", "roll_no", "open_rank", "cnet_percentile", "category_rank", "sub_category_rank"],
    Personal: ["full_name", "father_name", "mother_name", "dob", "hostel", "address"],
    Aadhaar: ["aadhar_name", "aadhar_dob", "aadhar_address"],
    Category: ["main_category", "sub_category", "caste_cert_name", "caste_cert_date", "obc_cert_date", "ews_cert_date", "pwd_percent", "pwd_type", "ncc_cert_type", "ncc_cert_grade"],
    Marks: ["marks_nursing", "marks_physics", "marks_chemistry", "marks_biology", "marks_english_cnet", "pct_10th", "pct_12_physics", "pct_12_chemistry", "pct_12_biology", "pct_12_english", "english_passed"],
    Documents: ["doc_aadhar_front", "doc_aadhar_back", "doc_photo", "doc_10th", "doc_12th", "doc_caste", "doc_obc", "doc_ews", "doc_pwd", "doc_ncc"]
  };

  const sections = Object.entries(groups).map(([title, keys]) => {
    const rows = keys
      .filter(k => fd[k])
      .map(k => `
        <div class="review-row">
          <span class="review-key">${esc(labelize(k))}</span>
          <span class="review-val">${esc(fd[k])}</span>
        </div>
      `).join("");

    if (!rows) return "";

    return `
      <div class="review-section">
        <h3>${esc(title)}</h3>
        ${rows}
      </div>
    `;
  }).join("");

  return `
    <div class="panel">
      <div class="section-head">
        <h2>Review & Submit</h2>
        <p>Please verify all details carefully before final submission.</p>
      </div>
      ${sections}
      <p style="color:var(--muted);font-size:13px;">
        By submitting, you confirm that all information provided is true and correct.
      </p>
    </div>
  `;
}

function labelize(key) {
  return key.replaceAll("_", " ").replace(/\b\w/g, c => c.toUpperCase());
}

function render() {
  progressWrap.classList.remove("hidden");
  renderProgress();

  const isLast = step === STEPS.length - 1;

  app.innerHTML = `
    ${stepHtml()}
    <div class="nav-row">
      ${step > 0 ? '<button class="btn btn-outline" onclick="goBack()">Back</button>' : '<span></span>'}
      <button class="btn ${isLast ? "btn-gold" : "btn-primary"}" onclick="${isLast ? "submitApplication()" : "goNext()"}">
        ${isLast ? (editId ? "Save Changes" : "Submit Application") : "Next"}
      </button>
    </div>
  `;

  restore();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function collect() {
  document.querySelectorAll("#app input:not([type=radio]):not([type=checkbox]):not([type=file]), #app textarea, #app select")
    .forEach(el => {
      if (el.id) fd[el.id] = el.value.trim();
    });

  document.querySelectorAll("#app input[type=radio]:checked")
    .forEach(el => fd[el.name] = el.value);

  document.querySelectorAll("#app input[type=checkbox]")
    .forEach(el => {
      if (el.id) fd[el.id] = el.checked ? "Yes" : "No";
    });

  document.querySelectorAll("#app input[type=file]").forEach(el => {
    if (el.files && el.files[0]) {
      const f = el.files[0];
      fd[el.id] = `${f.name} (${Math.round(f.size / 1024)} KB, ${f.type || "file"})`;
    }
  });
}

function restore() {
  Object.entries(fd).forEach(([k, v]) => {
    const el = document.getElementById(k);
    if (!el) return;

    if (el.type === "checkbox") {
      el.checked = v === "Yes";
    } else if (el.type !== "file") {
      el.value = v;
    }

    const fn = document.getElementById(`fn_${k}`);
    if (fn && v) fn.textContent = v;
  });

  ["hostel", "main_category", "sub_category"].forEach(name => {
    if (!fd[name]) return;
    const r = document.querySelector(`input[name="${name}"][value="${CSS.escape(fd[name])}"]`);
    if (r) {
      r.checked = true;
      syncPills(name);
    }
  });

  if (step === 4) {
    onCatChange();
    onSubChange();
  }

  if (step === 6) {
    applyDocBlocks();
  }
}

function validate() {
  let ok = true;
  let first = null;

  document.querySelectorAll("#app [required]:not([type=radio]):not([type=file])").forEach(el => {
    const hiddenParent = el.closest(".conditional");
    if (hiddenParent && hiddenParent.style.display === "none") return;

    const emsg = document.getElementById(`e_${el.id}`);

    if (!String(el.value || "").trim()) {
      ok = false;
      el.classList.add("err");
      if (emsg) emsg.textContent = "Required.";
      if (!first) first = el;
    } else {
      el.classList.remove("err");
      if (emsg) emsg.textContent = "";
    }
  });

  const radioNames = [...new Set([...document.querySelectorAll("#app input[type=radio][required]")].map(r => r.name))];

  radioNames.forEach(name => {
    const selected = document.querySelector(`#app input[name="${name}"]:checked`);
    const emsg = document.getElementById(`e_${name}`);

    if (!selected) {
      ok = false;
      if (emsg) emsg.textContent = "Please select one.";
    } else if (emsg) {
      emsg.textContent = "";
    }
  });

  document.querySelectorAll(".file-area[data-required='1']").forEach(area => {
    const hiddenParent = area.closest(".conditional");
    if (hiddenParent && hiddenParent.style.display === "none") return;

    const id = area.dataset.fileField;
    const input = document.getElementById(id);
    const emsg = document.getElementById(`e_${id}`);
    const hasFile = input?.files?.[0] || fd[id];

    if (!hasFile) {
      ok = false;
      area.classList.add("err");
      if (emsg) emsg.textContent = "Required.";
      if (!first) first = area;
    } else {
      area.classList.remove("err");
      if (emsg) emsg.textContent = "";
    }
  });

  if (step === 0) {
    const p = document.getElementById("password");
    const cp = document.getElementById("confirm_password");
    const emsg = document.getElementById("e_confirm_password");

    if (p.value !== cp.value) {
      ok = false;
      cp.classList.add("err");
      if (emsg) emsg.textContent = "Passwords do not match.";
      if (!first) first = cp;
    }
  }

  if (step === 5 && fd.english_passed !== "Yes") {
    const check = document.getElementById("english_passed");
    ok = false;
    if (!first) first = check;
    alert("Please confirm 12th English passed as separate subject.");
  }

  if (!ok && first) first.scrollIntoView({ behavior: "smooth", block: "center" });

  return ok;
}

window.goNext = function() {
  collect();
  if (!validate()) return;
  step++;
  render();
};

window.goBack = function() {
  collect();
  step--;
  render();
};

window.onCatChange = function() {
  const cat = document.querySelector('input[name="main_category"]:checked')?.value || "";
  toggle("c_scst", cat === "SC" || cat === "ST");
  toggle("c_obc", cat === "OBC");
  toggle("c_ews", cat === "EWS");
};

window.onSubChange = function() {
  const sub = document.querySelector('input[name="sub_category"]:checked')?.value || "";
  toggle("c_ph", sub === "PH");
  toggle("c_ncc", sub === "NCC");
};

function applyDocBlocks() {
  const cat = fd.main_category || "";
  const sub = fd.sub_category || "";
  toggle("dc_scst", cat === "SC" || cat === "ST");
  toggle("dc_obc", cat === "OBC");
  toggle("dc_ews", cat === "EWS");
  toggle("dc_ph", sub === "PH");
  toggle("dc_ncc", sub === "NCC");
}

function toggle(id, show) {
  const el = document.getElementById(id);
  if (el) el.style.display = show ? "block" : "none";
}

window.submitApplication = async function() {
  collect();
  if (!validate()) return;

  progressWrap.classList.add("hidden");
  editBanner.classList.add("hidden");

  app.innerHTML = `
    <div class="panel loading">
      <div class="spinner"></div>
      <p>Saving your application...</p>
    </div>
  `;

  try {
    const payload = { ...fd };
    if (editId) payload._id = editId;

    const res = await fetch("/.netlify/functions/submit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || "Submit failed");

    showSuccess(data.id, Boolean(editId));
    editId = null;
  } catch (err) {
    app.innerHTML = `
      <div class="panel success">
        <div style="font-size:52px">⚠️</div>
        <h2>Could not save</h2>
        <p>${esc(err.message)}</p>
        <div class="btn-row" style="justify-content:center">
          <button class="btn btn-primary" onclick="render()">Try Again</button>
          <button class="btn btn-outline" onclick="showLanding()">Home</button>
        </div>
      </div>
    `;
  }
};

function showSuccess(id, wasEdit) {
  app.innerHTML = `
    <div class="panel success">
      <div style="font-size:58px">${wasEdit ? "✅" : "🎓"}</div>
      <h2>Application ${wasEdit ? "Updated" : "Submitted"}!</h2>
      <p>Please note your Application ID for future reference.</p>
      <div class="app-id">${esc(id)}</div>
      <p style="color:var(--ok);font-weight:800">Saved successfully.</p>
      <div class="btn-row" style="justify-content:center">
        <button class="btn btn-primary" onclick="showLanding()">Home</button>
        <button class="btn btn-gold" onclick="startEdit('${esc(id)}')">Edit This</button>
        ${!wasEdit ? '<button class="btn btn-outline" onclick="startNew()">Submit Another</button>' : ""}
      </div>
    </div>
  `;
}

window.showLanding = function() {
  fd = {};
  step = 0;
  editId = null;
  progressWrap.classList.add("hidden");
  editBanner.classList.add("hidden");

  app.innerHTML = `
    <section class="hero">
      <div class="hero-icon">🎓</div>
      <h2>CNET Admission Portal</h2>
      <p>Submit a new application or update an existing one using your Application ID.</p>

      <div class="card-grid">
        <div class="action-card" onclick="startNew()">
          <div class="icon">📝</div>
          <h3>New Application</h3>
          <p>Fill and submit a fresh application for 2025-26.</p>
        </div>

        <div class="action-card" onclick="showLookup()">
          <div class="icon">✏️</div>
          <h3>Edit Application</h3>
          <p>Update your submitted application using Application ID.</p>
        </div>
      </div>
    </section>
  `;
};

window.startNew = function() {
  fd = {};
  step = 0;
  editId = null;
  editBanner.classList.add("hidden");
  render();
};

window.showLookup = function() {
  progressWrap.classList.add("hidden");
  editBanner.classList.add("hidden");

  app.innerHTML = `
    <div class="panel lookup-box">
      <div class="section-head">
        <h2>Find Application</h2>
        <p>Enter your Application ID to load your submitted form.</p>
      </div>

      <div class="lookup-row">
        <input id="lookupId" placeholder="e.g. CNETABC123" oninput="this.value=this.value.toUpperCase()" />
        <button class="btn btn-primary" onclick="doLookup()">Find</button>
      </div>

      <p id="lookupErr" style="color:var(--danger);font-size:13px;margin-top:10px"></p>

      <div class="btn-row">
        <button class="btn btn-outline" onclick="showLanding()">Back</button>
      </div>
    </div>
  `;
};

window.doLookup = async function() {
  const id = document.getElementById("lookupId").value.trim().toUpperCase();
  const err = document.getElementById("lookupErr");

  if (!id) {
    err.textContent = "Please enter Application ID.";
    return;
  }

  try {
    const res = await fetch(`/.netlify/functions/application?id=${encodeURIComponent(id)}`);
    const data = await res.json();

    if (!res.ok || !data.ok) throw new Error(data.error || "Application not found");

    fd = data.record;
    editId = id;
    step = 0;

    editBanner.classList.remove("hidden");
    editBanner.innerHTML = `
      <div class="edit-banner-inner">
        <span>Editing Application <strong>${esc(id)}</strong></span>
        <button class="btn btn-outline" onclick="showLanding()">Cancel</button>
      </div>
    `;

    render();
  } catch (e) {
    err.textContent = e.message;
  }
};

window.startEdit = async function(id) {
  document.getElementById("lookupId") && (document.getElementById("lookupId").value = id);
  try {
    const res = await fetch(`/.netlify/functions/application?id=${encodeURIComponent(id)}`);
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error();

    fd = data.record;
    editId = id;
    step = 0;
    render();
  } catch {
    showLookup();
  }
};

showLanding();