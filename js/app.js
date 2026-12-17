(() => {
  const SUPPORTED = ["es", "en", "pt"];
  const storageKey = "cv-lang";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  function detectLang() {
    const saved = localStorage.getItem(storageKey);
    if (SUPPORTED.includes(saved)) return saved;
    const nav = (navigator.language || "es").slice(0, 2).toLowerCase();
    return SUPPORTED.includes(nav) ? nav : "es";
  }

  function currentLang() {
    return localStorage.getItem(storageKey) || detectLang();
  }

  function t() {
    return window.CV_I18N[currentLang()];
  }

  function setPressed(lang) {
    $$(".lang-switch button").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
    });
  }

  function tagsHtml(items) {
    return `<div class="tags">${items.map((s) => `<span class="tag">${s}</span>`).join("")}</div>`;
  }

  function renderExperience(items, full) {
    return items
      .map(
        (job) => `
      <article class="item">
        <div class="item__head">
          <h3 class="item__title">${job.title} · ${job.company}</h3>
          <span class="item__dates">${job.dates}</span>
        </div>
        <p class="item__meta">${job.type} · ${job.location}</p>
        ${job.tags?.length ? tagsHtml(job.tags) : ""}
        ${
          full
            ? `<ul class="item__bullets">${job.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
               ${job.extra ? `<p class="item__extra">${job.extra}</p>` : ""}`
            : ""
        }
      </article>`
      )
      .join("");
  }

  function renderEducation(items, labels, full) {
    return items
      .map(
        (edu) => `
      <article class="item">
        <div class="item__head">
          <h3 class="item__title">${edu.title}</h3>
          <span class="item__dates">${edu.dates}</span>
        </div>
        <p class="item__meta">${edu.school}</p>
        ${full ? `<p class="item__detail">${edu.detail}</p>` : ""}
        ${
          edu.items?.length
            ? `<div class="tags" aria-label="${labels.modules}">${edu.items
                .map((m) => `<span class="tag">${m}</span>`)
                .join("")}</div>`
            : ""
        }
        ${full && edu.extra ? `<p class="item__extra">${edu.extra}</p>` : ""}
      </article>`
      )
      .join("");
  }

  function renderSkills(skills) {
    return Object.values(skills)
      .map(
        (group) => `
      <div class="skill-group">
        <h3>${group.label}</h3>
        ${tagsHtml(group.items)}
      </div>`
      )
      .join("");
  }

  function pickLang(field, lang) {
    if (field == null) return "";
    if (typeof field === "string") return field;
    return field[lang] || field.es || Object.values(field)[0] || "";
  }

  function renderCertifications(full, data) {
    const lang = currentLang();
    const certs = window.CV_CERTS || [];
    const preview = full ? certs : certs.slice(0, 4);
    return preview
      .map((cert) => {
        const title = pickLang(cert.title, lang);
        const date = pickLang(cert.date, lang);
        const meta = pickLang(cert.meta, lang);
        // Prefer LinkedIn credential / treasury PDF for a professional link
        const href = cert.url || cert.file || null;
        const link =
          full && href
            ? `<p class="item__extra"><a class="cert-link" href="${href}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${data.viewCredential}</a></p>`
            : "";
        return `
      <article class="item">
        <div class="item__head">
          <h3 class="item__title">${title}</h3>
          <span class="item__dates">${date}</span>
        </div>
        <p class="item__meta">${cert.issuer}${meta ? ` · ${meta}` : ""}</p>
        ${cert.tags?.length ? tagsHtml(cert.tags) : ""}
        ${link}
      </article>`;
      })
      .join("");
  }

  function modalHtml(key, data) {
    switch (key) {
      case "about":
        return `<p class="about-text">${data.about}</p><p class="about-text" style="margin-top:0.9rem">${data.aboutExtra}</p>`;
      case "experience":
        return `<div class="timeline">${renderExperience(data.experience, true)}</div>`;
      case "education":
        return `<div class="timeline">${renderEducation(data.education, data.labels, true)}</div>`;
      case "certifications":
        return `<div class="timeline">${renderCertifications(true, data)}</div><p class="item__extra" style="margin-top:1rem">${data.certsExtra}</p>`;
      case "skills":
        return `${renderSkills(data.skills)}<p class="item__extra" style="margin-top:1rem">${data.skillsExtra}</p>`;
      case "soft":
        return `${tagsHtml(data.softSkills)}<p class="item__extra" style="margin-top:1rem">${data.softExtra}</p>`;
      case "languages":
        return `${tagsHtml(data.languagesList.map((l) => `${l.name} · ${l.level}`))}<p class="item__extra" style="margin-top:1rem">${data.languagesExtra}</p>`;
      case "info":
        return `${tagsHtml(data.infoItems)}<p class="item__extra" style="margin-top:1rem">${data.infoExtra}</p>`;
      default:
        return "";
    }
  }

  function openModal(key) {
    const data = t();
    const modal = $("#cv-modal");
    const title = data.sections[key] || "";
    $("#modal-title").textContent = title;
    $("#modal-content").innerHTML = modalHtml(key, data);
    modal.hidden = false;
    document.body.classList.add("modal-open");
    $(".modal__dialog")?.focus();
  }

  function closeModal() {
    const modal = $("#cv-modal");
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    $("#modal-content").innerHTML = "";
  }

  function renderCards(data) {
    $("#experience-list").innerHTML = renderExperience(data.experience, false);
    $("#education-list").innerHTML = renderEducation(data.education, data.labels, false);
    const certsEl = $("#certs-list");
    if (certsEl) certsEl.innerHTML = renderCertifications(false, data);
    $("#skills-list").innerHTML = renderSkills(data.skills);
    $("#soft-list").innerHTML = data.softSkills.map((s) => `<span class="tag">${s}</span>`).join("");
    $("#info-list").innerHTML = data.infoItems.map((s) => `<span class="tag">${s}</span>`).join("");
    $("#lang-list").innerHTML = data.languagesList
      .map((l) => `<span class="tag">${l.name} · ${l.level}</span>`)
      .join("");
  }

  function apply(lang) {
    const data = window.CV_I18N[lang];
    if (!data) return;

    document.documentElement.lang = lang;
    document.title = data.metaTitle;
    setPressed(lang);

    $("[data-i18n='role']").textContent = data.role;
    $("[data-i18n='tagline']").textContent = data.tagline;
    $("[data-i18n='print']").textContent = data.print;
    $("[data-i18n='about']").textContent = data.about;
    $("[data-i18n='locationLabel']").textContent = data.locationLabel;
    $$("[data-i18n='openHint']").forEach((el) => {
      el.textContent = data.openHint;
    });
    const closeBtn = $(".modal__close");
    if (closeBtn) closeBtn.setAttribute("aria-label", data.close);

    Object.entries(data.sections).forEach(([key, value]) => {
      const el = $(`[data-i18n-section='${key}']`);
      if (el) el.textContent = value;
    });

    renderCards(data);

    // If modal open, refresh its content in current language
    const modal = $("#cv-modal");
    if (modal && !modal.hidden) {
      const active = document.activeElement?.closest?.("[data-panel]")?.dataset?.panel;
      // keep last opened panel via dataset on modal
      const key = modal.dataset.activePanel;
      if (key) openModal(key);
    }

    localStorage.setItem(storageKey, lang);
  }

  function setupPhotoFallback() {
    const img = $("#profile-photo");
    const slot = img?.closest(".photo-slot");
    if (!img || !slot) return;
    const markMissing = () => slot.classList.add("is-empty");
    img.addEventListener("error", markMissing);
    if (img.complete && img.naturalWidth === 0) markMissing();
    else img.addEventListener("load", () => slot.classList.remove("is-empty"));
  }

  function init() {
    apply(detectLang());
    setupPhotoFallback();

    $$(".lang-switch button").forEach((btn) => {
      btn.addEventListener("click", () => apply(btn.dataset.lang));
    });

    $$(".panel--clickable").forEach((panel) => {
      panel.addEventListener("click", () => {
        const key = panel.dataset.panel;
        $("#cv-modal").dataset.activePanel = key;
        openModal(key);
      });
    });

    $$("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !$("#cv-modal").hidden) closeModal();
    });

    $("[data-action='print']")?.addEventListener("click", () => window.print());
  }

  document.addEventListener("DOMContentLoaded", init);
})();
