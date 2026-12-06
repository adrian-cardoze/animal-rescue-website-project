// Structured data arrays/objects for opportunities and shift windows
const OPPORTUNITIES = [
    {
        id: "adopt-greeter",
        title: "Weekend Adoption Event Greeter",
        category: "volunteer",
        schedule: "Saturdays, 9:00 AM - 1:00 PM",
        location: "Twin Cities Adoption Center",
        summary: "Welcome families, check in visitors, and introduce guests to adoptable pets.",
        checkboxID: "interest-volunteer",
        topicValue: "foster-volunteer",
        availabilityText: "Saturdays (9:00 AM - 1:00 PM)"
    },
    {
        id: "foster-puppies-kittens",
        title: "Short-Term Puppy & Kitten Foster",
        category: "foster",
        schedule: "Flexible (2–6 week foster placements)",
        location: "In-Home (Supplies & Vet Care Provided)",
        summary: "Provide a safe, loving home while young pets grow and prepare for permanent adoption.",
        checkboxId: "interest-foster",
        topicValue: "foster-volunteer",
        availabilityText: "Flexible home foster care"
  },
  {
        id: "dog-walker-enrichment",
        title: "Dog Walker & Enrichment Helper",
        category: "volunteer",
        schedule: "Monday – Friday, 10:00 AM – 2:00 PM or 3:00 PM – 6:00 PM",
        location: "Minneapolis & St. Paul Partner Kennels",
        summary: "Lead daily outdoor walks, socialization play, and enrichment activities for shelter dogs.",
        checkboxId: "interest-volunteer",
        topicValue: "foster-volunteer",
        availabilityText: "Weekday mornings or afternoons"
  },
  {
        id: "pet-transport",
        title: "Vet & Foster Transport Driver",
        category: "volunteer",
        schedule: "Weekday Appointments & Saturday Mornings",
        location: "7-County Twin Cities Metro Area",
        summary: "Drive rescue animals safely between partner veterinary clinics, foster homes, and events.",
        checkboxId: "interest-volunteer",
        topicValue: "foster-volunteer",
        availabilityText: "Weekdays or Saturday mornings"
  },
  {
        id: "adoption-match-consult",
        title: "Family Adoption Match Consultation",
        category: "adopt",
        schedule: "Monday – Saturday During Office Hours",
        location: "Twin Cities Adoption Center",
        summary: "Schedule a one-on-one meet-and-greet to find a companion pet suited to your household.",
        checkboxId: "interest-adopt",
        topicValue: "adoption",
        availabilityText: "During regular office hours"
  },
  {
        id: "medical-recovery-foster",
        title: "Quiet Recovery Foster Host",
        category: "foster",
        schedule: "Flexible (1–4 week recovery periods)",
        location: "In-Home (Quiet Space Preferred)",
        summary: "Offer a calm environment for pets recovering from routine spay/neuter or minor procedures.",
        checkboxId: "interest-foster",
        topicValue: "foster-volunteer",
        availabilityText: "Quiet home availability"
  }
];

const SHIFT_GUIDES = [
  { category: "all", label: "All Opportunities", note: "Showing all adoption, foster, and volunteer openings." },
  { category: "adopt", label: "Adoption", note: "Adoption consultations run Monday–Saturday during regular hours." },
  { category: "foster", label: "Fostering", note: "All food, crates, and veterinary care are covered by Twin Cities Animal Rescue." },
  { category: "volunteer", label: "Volunteering", note: "Volunteer orientation takes 30 minutes and shifts are flexible." }
];

// Storage keys
const STORAGE_KEYS = {
  filter: "tcar_selected_filter",
  opportunityId: "tcar_selected_opportunity",
  formDraft: "tcar_contact_draft"
};

let activeCategory = "all";
let selectedOpportunityId = null;

// Load saved state from localStorage
function loadSavedState() {
  const savedFilter = localStorage.getItem(STORAGE_KEYS.filter);
  const savedOppId = localStorage.getItem(STORAGE_KEYS.opportunityId);

  if (savedFilter && SHIFT_GUIDES.some((item) => item.category === savedFilter)) {
    activeCategory = savedFilter;
  }

  if (savedOppId && OPPORTUNITIES.some((opp) => opp.id === savedOppId)) {
    selectedOpportunityId = savedOppId;
  }
}

// Render filter buttons and category guidance note
function renderFilterControls() {
  const filterBar = document.getElementById("opportunity-filters");
  const filterNote = document.getElementById("opportunity-filter-note");
  if (!filterBar || !filterNote) return;

  filterBar.innerHTML = "";

  SHIFT_GUIDES.forEach((guide) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter-btn" + (guide.category === activeCategory ? " active" : "");
    btn.textContent = guide.label;
    btn.setAttribute("aria-pressed", String(guide.category === activeCategory));

    btn.addEventListener("click", () => {
      activeCategory = guide.category;
      localStorage.setItem(STORAGE_KEYS.filter, activeCategory);
      renderFilterControls();
      renderOpportunityCards();
    });

    filterBar.appendChild(btn);
  });

  const currentGuide = SHIFT_GUIDES.find((g) => g.category === activeCategory);
  filterNote.textContent = currentGuide ? currentGuide.note : "";
}

// Render filtered opportunity cards dynamically
function renderOpportunityCards() {
  const grid = document.getElementById("opportunity-grid");
  if (!grid) return;

  const filtered =
    activeCategory === "all"
      ? OPPORTUNITIES
      : OPPORTUNITIES.filter((opp) => opp.category === activeCategory);

  grid.innerHTML = "";

  filtered.forEach((opp) => {
    const isSelected = opp.id === selectedOpportunityId;
    const card = document.createElement("article");
    card.className = "opportunity-card" + (isSelected ? " selected" : "");

    card.innerHTML = `
      <span class="opportunity-badge">${opp.category.toUpperCase()}</span>
      <h3>${opp.title}</h3>
      <p class="opportunity-meta"><strong>Schedule:</strong> ${opp.schedule}</p>
      <p class="opportunity-meta"><strong>Location:</strong> ${opp.location}</p>
      <p>${opp.summary}</p>
      <button type="button" class="select-opp-btn">
        ${isSelected ? "✓ Selected for Inquiry" : "Select Opportunity"}
      </button>
    `;

    card.querySelector(".select-opp-btn").addEventListener("click", () => {
      selectOpportunity(opp.id);
    });

    grid.appendChild(card);
  });
}

// Save chosen opportunity to localStorage and pre-fill the contact form
function selectOpportunity(oppId) {
  const chosen = OPPORTUNITIES.find((opp) => opp.id === oppId);
  if (!chosen) return;

  selectedOpportunityId = chosen.id;
  localStorage.setItem(STORAGE_KEYS.opportunityId, chosen.id);

  updateSelectedBanner();
  renderOpportunityCards();
  applyOpportunityToForm(chosen);
}

function clearSelectedOpportunity() {
  selectedOpportunityId = null;
  localStorage.removeItem(STORAGE_KEYS.opportunityId);
  updateSelectedBanner();
  renderOpportunityCards();
}

function updateSelectedBanner() {
  const banner = document.getElementById("selected-opportunity-banner");
  if (!banner) return;

  const chosen = OPPORTUNITIES.find((opp) => opp.id === selectedOpportunityId);
  if (!chosen) {
    banner.hidden = true;
    banner.innerHTML = "";
    return;
  }

  banner.hidden = false;
  banner.innerHTML = `
    <div>
      <strong>Saved Selection:</strong> ${chosen.title} (${chosen.schedule}) — pre-filled below.
    </div>
    <button type="button" id="clear-selection-btn" class="clear-btn">Clear</button>
  `;

  document
    .getElementById("clear-selection-btn")
    .addEventListener("click", clearSelectedOpportunity);
}

function applyOpportunityToForm(opp) {
  const checkbox = document.getElementById(opp.checkboxId);
  const topicSelect = document.getElementById("inquiry-topic");
  const availabilityInput = document.getElementById("availability");
  const messageInput = document.getElementById("message");

  if (checkbox) checkbox.checked = true;
  if (topicSelect) topicSelect.value = opp.topicValue;
  if (availabilityInput && !availabilityInput.value.trim()) {
    availabilityInput.value = opp.availabilityText;
  }
  if (messageInput && !messageInput.value.trim()) {
    messageInput.value = `Hi Twin Cities Animal Rescue team, I am interested in the "${opp.title}" opportunity (${opp.schedule}). Please let me know the next steps to get started!`;
  }

  saveFormDraft();
}

// Save and restore draft contact fields in localStorage
function saveFormDraft() {
  const draft = {
    fullName: document.getElementById("full-name")?.value || "",
    email: document.getElementById("email")?.value || "",
    phone: document.getElementById("phone")?.value || "",
    city: document.getElementById("city")?.value || "",
    availability: document.getElementById("availability")?.value || "",
    message: document.getElementById("message")?.value || ""
  };
  localStorage.setItem(STORAGE_KEYS.formDraft, JSON.stringify(draft));
}

function restoreFormDraft() {
  const raw = localStorage.getItem(STORAGE_KEYS.formDraft);
  if (!raw) return;

  try {
    const draft = JSON.parse(raw);
    if (draft.fullName) document.getElementById("full-name").value = draft.fullName;
    if (draft.email) document.getElementById("email").value = draft.email;
    if (draft.phone) document.getElementById("phone").value = draft.phone;
    if (draft.city) document.getElementById("city").value = draft.city;
    if (draft.availability) document.getElementById("availability").value = draft.availability;
    if (draft.message) document.getElementById("message").value = draft.message;
  } catch (err) {
    localStorage.removeItem(STORAGE_KEYS.formDraft);
  }
}

// Inline validation helpers
function setFieldError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const errorBox = document.getElementById(errorId);
  if (!input || !errorBox) return;

  if (message) {
    input.classList.add("input-invalid");
    input.setAttribute("aria-invalid", "true");
    errorBox.textContent = message;
  } else {
    input.classList.remove("input-invalid");
    input.removeAttribute("aria-invalid");
    errorBox.textContent = "";
  }
}

function validateContactForm() {
  let isValid = true;

  const fullName = document.getElementById("full-name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const message = document.getElementById("message").value.trim();

  // 1. Required + name format check
  if (fullName.length < 2 || !/^[A-Za-z\s\-]+$/.test(fullName)) {
    setFieldError(
      "full-name",
      "error-full-name",
      "Please enter your full name (at least 2 letters, spaces or hyphens only)."
    );
    isValid = false;
  } else {
    setFieldError("full-name", "error-full-name", "");
  }

  // 2. Email format validation
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setFieldError(
      "email",
      "error-email",
      "Please enter a valid email address (for example, alex@example.com)."
    );
    isValid = false;
  } else {
    setFieldError("email", "error-email", "");
  }

  // 3. Optional phone pattern validation
  if (phone !== "" && !/^\d{3}-\d{3}-\d{4}$/.test(phone)) {
    setFieldError(
      "phone",
      "error-phone",
      "Please format your phone number as 555-555-5555 or leave it blank."
    );
    isValid = false;
  } else {
    setFieldError("phone", "error-phone", "");
  }

  // 4. Required + minimum length check for message
  if (message.length < 15) {
    setFieldError(
      "message",
      "error-message",
      `Please enter at least 15 characters so we can assist you (currently ${message.length}).`
    );
    isValid = false;
  } else {
    setFieldError("message", "error-message", "");
  }

  return isValid;
}

function setupFormHandlers() {
  const form = document.getElementById("contact-form");
  const statusBox = document.getElementById("form-status-message");
  if (!form || !statusBox) return;

  // Save draft & clear field errors live as user types
  ["full-name", "email", "phone", "city", "availability", "message"].forEach((id) => {
    const field = document.getElementById(id);
    if (!field) return;

    field.addEventListener("input", () => {
      saveFormDraft();
      if (field.classList.contains("input-invalid")) {
        validateContactForm();
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validateContactForm()) {
      statusBox.hidden = false;
      statusBox.className = "form-status error";
      statusBox.textContent = "Please fix the highlighted fields above before submitting.";
      return;
    }

    const name = document.getElementById("full-name").value.trim();
    const chosen = OPPORTUNITIES.find((opp) => opp.id === selectedOpportunityId);
    const interestNote = chosen ? ` regarding "${chosen.title}"` : "";

    statusBox.hidden = false;
    statusBox.className = "form-status success";
    statusBox.textContent = `Thank you, ${name}! Your message${interestNote} has been received. Our Twin Cities team will respond within 48 hours.`;

    form.reset();
    localStorage.removeItem(STORAGE_KEYS.formDraft);
    clearSelectedOpportunity();
  });
}

// Initialize page on load
document.addEventListener("DOMContentLoaded", () => {
  loadSavedState();
  renderFilterControls();
  renderOpportunityCards();
  updateSelectedBanner();
  restoreFormDraft();

  if (selectedOpportunityId) {
    const chosen = OPPORTUNITIES.find((opp) => opp.id === selectedOpportunityId);
    if (chosen) applyOpportunityToForm(chosen);
  }

  setupFormHandlers();
});