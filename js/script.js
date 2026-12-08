/* ==========================================================
   Weft Technologies - Company Digital Card
   Edit ONLY the COMPANY object below to change details.
   ========================================================== */

const COMPANY = {
  name: "Weft Technologies",
  website: "https://wefttechnologies.com/",
  email: "Nidhin@wefttechnologies.com",
  phones: [
    // type: "mobile" | "whatsapp" | "landline"
    { label: "UAE · Mobile",    number: "+971 50 560 4388", type: "mobile" },
    { label: "UAE · WhatsApp",  number: "+971 50 229 9250", type: "whatsapp" },
    { label: "India · Mobile",  number: "+91 98474 32730",  type: "mobile" }
  ],
  note: ""
};

/* ---------- Icons ---------- */

const ICONS = {
  phone:
    '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  whatsapp:
    '<path d="M3 21l1.6-4.7A9 9 0 1 1 8 19.7L3 21z"/><path d="M9 10c0 3 2 5 5 6l1.5-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2L9 10z"/>',
  mail:
    '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  globe:
    '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>'
};

const svg = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;

/* ---------- Helpers ---------- */

const digits = (n) => n.replace(/\D/g, "");

// Escape text for vCard 3.0 values
const esc = (s = "") =>
  String(s)
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");

const bareDomain = (url) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

const toast = (message) => {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("is-visible");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("is-visible"), 2200);
};

/* ---------- Rendering ---------- */

function renderIntro() {
  document.getElementById("company-name").textContent = COMPANY.name;
  const site = document.getElementById("website-link");
  site.href = COMPANY.website;
  site.innerHTML = `${svg(ICONS.globe)} ${bareDomain(COMPANY.website)}`;
  document.title = `${COMPANY.name} | Digital Card`;
}

function renderQuickActions() {
  const call = COMPANY.phones.find((p) => p.type === "mobile");
  const wa = COMPANY.phones.find((p) => p.type === "whatsapp");

  const items = [];
  if (call) items.push({ href: `tel:+${digits(call.number)}`, label: "Call", icon: ICONS.phone });
  if (wa) items.push({ href: `https://wa.me/${digits(wa.number)}`, label: "WhatsApp", icon: ICONS.whatsapp, cls: "quick__icon--whatsapp", external: true });
  items.push({ href: `mailto:${COMPANY.email}`, label: "Email", icon: ICONS.mail });
  items.push({ href: COMPANY.website, label: "Website", icon: ICONS.globe, external: true });

  document.getElementById("quick-actions").innerHTML = items
    .map((i) => `
      <a class="quick__item" href="${i.href}"${i.external ? ' target="_blank" rel="noopener"' : ""}>
        <span class="quick__icon ${i.cls || ""}">${svg(i.icon)}</span>
        ${i.label}
      </a>`)
    .join("");
}

function renderDetails() {
  const rows = COMPANY.phones.map((p) => {
    const isWa = p.type === "whatsapp";
    return {
      label: p.label,
      value: p.number,
      href: isWa ? `https://wa.me/${digits(p.number)}` : `tel:+${digits(p.number)}`,
      icon: isWa ? ICONS.whatsapp : ICONS.phone,
      iconCls: isWa ? "details__icon--whatsapp" : "",
      external: isWa,
      copy: p.number
    };
  });

  rows.push({ label: "Email", value: COMPANY.email, href: `mailto:${COMPANY.email}`, icon: ICONS.mail, copy: COMPANY.email });

  document.getElementById("details-list").innerHTML = rows
    .map((r) => `
      <li class="details__item">
        <div class="details__row">
          <a class="details__link" href="${r.href}"${r.external ? ' target="_blank" rel="noopener"' : ""}>
            <span class="details__icon ${r.iconCls || ""}">${svg(r.icon)}</span>
            <span class="details__text">
              <span class="details__label">${r.label}</span>
              <span class="details__value">${r.value}</span>
            </span>
          </a>
          <button type="button" class="details__copy" data-copy="${r.copy}" aria-label="Copy ${r.label}">Copy</button>
        </div>
      </li>`)
    .join("");
}

/* ---------- vCard (Save contact) ---------- */

function buildVCard() {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:;${esc(COMPANY.name)};;;`,
    `FN:${esc(COMPANY.name)}`,
    `ORG:${esc(COMPANY.name)}`
  ];

  COMPANY.phones.forEach((p) => {
    lines.push(`TEL;TYPE=WORK,VOICE:+${digits(p.number)}`);
    if (p.type === "whatsapp") lines.push(`X-SOCIALPROFILE;TYPE=whatsapp:https://wa.me/${digits(p.number)}`);
  });

  lines.push(`EMAIL;TYPE=WORK,INTERNET:${esc(COMPANY.email)}`);
  lines.push(`URL;TYPE=WORK:${esc(COMPANY.website)}`);
  if (COMPANY.note) lines.push(`NOTE:${esc(COMPANY.note)}`);
  lines.push("END:VCARD");

  return lines.join("\r\n");
}

function saveContact() {
  const blob = new Blob([buildVCard()], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Weft-Technologies.vcf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Contact file downloaded");
}

/* ---------- Share & copy ---------- */

async function shareCard() {
  const data = {
    title: `${COMPANY.name} | Digital Card`,
    text: `${COMPANY.name}: save our contact`,
    url: window.location.href
  };

  if (navigator.share) {
    try {
      await navigator.share(data);
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }
  copyText(window.location.href, "Card link copied");
}

async function copyText(text, message = "Copied") {
  try {
    await navigator.clipboard.writeText(text);
    toast(message);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "absolute";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    toast(message);
  }
}

/* ---------- Init ---------- */

document.addEventListener("DOMContentLoaded", () => {
  renderIntro();
  renderQuickActions();
  renderDetails();

  document.getElementById("year").textContent = new Date().getFullYear();
  document.getElementById("save-contact").addEventListener("click", saveContact);
  document.getElementById("share-card").addEventListener("click", shareCard);

  document.getElementById("details-list").addEventListener("click", (e) => {
    const btn = e.target.closest(".details__copy");
    if (btn) copyText(btn.dataset.copy, "Copied to clipboard");
  });
});
