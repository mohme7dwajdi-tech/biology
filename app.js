(() => {
  "use strict";

  const data = window.BIOLOGY_DATA;
  const app = document.getElementById("app");
  const storageKey = "biology-selected-grade";

  const icons = {
    leaf: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 4C10 4 5 9 5 15c0 3 2 5 5 5 6 0 10-6 10-16Z"/><path d="M5 20c2-5 6-8 11-10"/></svg>',
    home: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/></svg>',
    library: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h5v14H4zM10 5h5v14h-5zM16 5h4v14h-4z"/></svg>',
    results: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/></svg>',
    logout: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 5H5v14h5"/><path d="M14 8l4 4-4 4M18 12H9"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m9 5 7 7-7 7"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m15 5-7 7 7 7"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h6a3 3 0 0 1 3 3v11a3 3 0 0 0-3-3H4z"/><path d="M20 5h-4a3 3 0 0 0-3 3v11a3 3 0 0 1 3-3h4z"/></svg>',
    video: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="14" height="12" rx="2"/><path d="m17 10 4-2v8l-4-2z"/></svg>',
    audio: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18V6l10-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/></svg>',
    exercise: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 3h14v18H5z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    test: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 4h6M10 2h4v4h-4z"/><path d="M7 5H5v17h14V5h-2"/><path d="m8 13 2 2 5-5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  };

  const roleNames = {
    student: "طالب",
    teacher: "معلم",
    guardian: "ولي أمر",
  };

  let selectedGrade = getStoredGrade();
  let currentRole = "student";

  function getStoredGrade() {
    const stored = localStorage.getItem(storageKey);
    return data.grades.some((grade) => grade.id === stored) ? stored : null;
  }

  function setGrade(id) {
    selectedGrade = id;
    localStorage.setItem(storageKey, id);
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function route() {
    const hash = window.location.hash.slice(1) || "/home";
    const [path, query = ""] = hash.split("?");
    const params = new URLSearchParams(query);
    return { path, params };
  }

  function navigate(path, params = {}) {
    const query = new URLSearchParams(params).toString();
    window.location.hash = `${path}${query ? `?${query}` : ""}`;
  }

  function goBack() {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate("/home");
    }
  }

  function gradeLabel(id = selectedGrade) {
    return data.grades.find((grade) => grade.id === id)?.label || "";
  }

  function unitsFor(id = selectedGrade) {
    return data.units[id] || [];
  }

  function lessonCount(count) {
    if (count === 1) return "درس واحد";
    if (count === 2) return "درسان";
    return `${count} دروس`;
  }

  function unitCount(count) {
    if (count === 1) return "وحدة واحدة";
    if (count === 2) return "وحدتان";
    return `${count} وحدات`;
  }

  function findUnit(unitId) {
    const unit = unitsFor().find((item) => item.id === unitId);
    return unit ? { unit, gradeId: selectedGrade } : null;
  }

  function findLesson(lessonId) {
    for (const unit of unitsFor()) {
      const lessonIndex = unit.lessons.findIndex(
        (item) => item.id === lessonId,
      );
      if (lessonIndex >= 0) {
        return {
          unit,
          gradeId: selectedGrade,
          lesson: unit.lessons[lessonIndex],
          lessonIndex,
        };
      }
    }
    return null;
  }

  function navLink(path, label, icon, active) {
    return `<a class="nav-link ${active ? "active" : ""}" href="#${path}" aria-current="${active ? "page" : "false"}">${icons[icon]}<span>${label}</span></a>`;
  }

  function renderShell(content, activePage) {
    const roleOptions = Object.entries(roleNames)
      .map(
        ([id, label]) =>
          `<button class="role-option ${currentRole === id ? "active" : ""}" data-role="${id}" type="button">${label}</button>`,
      )
      .join("");

    app.innerHTML = `
      <div class="app-shell">
        <aside class="sidebar">
          <a class="brand" href="#/home">
            <span class="brand-mark">${icons.leaf}</span>
            <span><span class="brand-name">منصة الأحياء التعليمية</span><span class="brand-subtitle">تعلم ممتع وواضح</span></span>
          </a>
          <nav class="side-nav" aria-label="التنقل الرئيسي">
            ${navLink("/home", "الرئيسية", "home", activePage === "home")}
            ${navLink("/library", "المكتبة", "library", activePage === "library")}
            ${navLink("/soon?reason=results", "نتائجي", "results", activePage === "results")}
          </nav>
          <div class="sidebar-bottom">
            <a class="change-grade-link" href="#/grade">تغيير الصف</a>
            <div class="role-switcher">
              <span class="role-label">تبديل الدور التجريبي</span>
              <div class="role-options">${roleOptions}</div>
            </div>
            <div class="user-card">
              <div class="avatar">${escapeHtml(data.student.name.charAt(0))}</div>
              <div><div class="user-name">${escapeHtml(data.student.name)}</div><div class="user-role">${roleNames[currentRole]}</div></div>
              <button class="icon-button" type="button" data-action="logout" aria-label="تسجيل الخروج">${icons.logout}</button>
            </div>
          </div>
        </aside>
        <main class="main">${content}</main>
        <nav class="mobile-nav" aria-label="التنقل السريع">
          <a class="mobile-link ${activePage === "home" ? "active" : ""}" href="#/home">${icons.home}<span>الرئيسية</span></a>
          <a class="mobile-link ${activePage === "library" ? "active" : ""}" href="#/library">${icons.library}<span>المكتبة</span></a>
          <a class="mobile-link ${activePage === "results" ? "active" : ""}" href="#/soon?reason=results">${icons.results}<span>نتائجي</span></a>
          <a class="mobile-link" href="#/grade">${icons.book}<span>تغيير الصف</span></a>
        </nav>
      </div>`;

    bindShell();
  }

  function bindShell() {
    document.querySelectorAll("[data-role]").forEach((button) => {
      button.addEventListener("click", () => {
        const role = button.dataset.role;
        currentRole = role;
        if (role !== "student") {
          navigate("/soon", { reason: role });
        } else {
          render();
        }
      });
    });

    document.querySelectorAll("[data-action='logout']").forEach((button) => {
      button.addEventListener("click", () => navigate("/soon", { reason: "logout" }));
    });
  }

  function renderHome() {
    const units = unitsFor();

    const quickCards = [
      ["book", "كتاب PDF", "pdf"],
      ["video", "فيديوهات", "video"],
      ["audio", "صوتيات", "audio"],
      ["exercise", "تمارين", "exercise"],
      ["test", "اختبارات", "test"],
    ]
      .map(
        ([icon, label, type]) =>
          `<button class="quick-card" type="button" data-quick="${type}"><span class="quick-icon">${icons[icon]}</span><span class="quick-label">${label}</span></button>`,
      )
      .join("");

    const unitCards = units
      .map((unit) => {
        const lessonTotal = unit.lessons.length;
        return `
          <article class="unit-card">
            <div class="unit-number">${escapeHtml(unit.number)}</div>
            <div>
              <h3 class="unit-title">${escapeHtml(unit.title)}</h3>
              <p class="unit-description">${escapeHtml(unit.description)}</p>
              <div class="tags">
                <span class="tag">${lessonCount(lessonTotal)}</span>
                <span class="tag">PDF</span>
                <span class="tag">فيديو</span>
                <span class="tag">صوت</span>
              </div>
            </div>
            <button class="arrow" type="button" data-unit="${unit.id}" aria-label="فتح الوحدة">${icons.arrow}</button>
          </article>`;
      })
      .join("");

    renderShell(
      `<div class="page">
        <section class="welcome">
          <div>
            <h1>مرحباً، ${escapeHtml(data.student.name)}</h1>
            <p>أهلاً بك في منصة الأحياء التعليمية. ابدأ من الوحدة المناسبة لك.</p>
          </div>
          <div class="chips">
            <span class="chip">${escapeHtml(gradeLabel())}</span>
            <span class="chip">رقم الجلوس: ${escapeHtml(data.student.seat)}</span>
          </div>
        </section>

        <section class="section" aria-labelledby="quick-heading">
          <div class="section-header">
            <h2 class="section-title" id="quick-heading">الوصول السريع</h2>
          </div>
          <div class="quick-grid">${quickCards}</div>
        </section>

        <section class="section" aria-labelledby="units-heading">
          <div class="section-header">
            <h2 class="section-title" id="units-heading">الوحدات - ${escapeHtml(gradeLabel())}</h2>
            <div class="section-actions">
              <span class="section-count">${unitCount(units.length)}</span>
              <a class="text-link" href="#/library?type=all">كل المحتوى</a>
            </div>
          </div>
          <div class="unit-grid">${unitCards}</div>
        </section>
      </div>`,
      "home",
    );

    document.querySelectorAll("[data-quick]").forEach((button) => {
      button.addEventListener("click", () => {
        const type = button.dataset.quick;
        if (type === "exercise" || type === "test") {
          navigate("/soon", { reason: type });
        } else {
          navigate("/library", { type });
        }
      });
    });

    document.querySelectorAll("[data-unit]").forEach((button) => {
      button.addEventListener("click", () => navigate("/unit", { id: button.dataset.unit }));
    });
  }

  function renderLibrary(params) {
    const requestedType = params.get("type") || "all";
    const type = ["all", "pdf", "video", "audio"].includes(requestedType)
      ? requestedType
      : "all";

    const items = [];
    unitsFor().forEach((unit) => {
      unit.lessons.forEach((lesson) => {
        items.push({
          type: "pdf",
          title: "كتاب PDF",
          meta: `${unit.title} - درس ${lesson.number}`,
          lesson,
          unit,
        });
        items.push({
          type: "video",
          title: "فيديو",
          meta: `${unit.title} - درس ${lesson.number}`,
          lesson,
          unit,
        });
        items.push({
          type: "audio",
          title: "صوت",
          meta: `${unit.title} - درس ${lesson.number}`,
          lesson,
          unit,
        });
      });
    });

    const filtered = type === "all" ? items : items.filter((item) => item.type === type);
    const typeLabels = { all: "كل المحتوى", pdf: "كتاب PDF", video: "فيديوهات", audio: "صوتيات" };
    const filterButtons = Object.entries(typeLabels)
      .map(
        ([id, label]) =>
          `<button class="filter-button ${type === id ? "active" : ""}" type="button" data-filter="${id}">${label}</button>`,
      )
      .join("");

    const cards = filtered
      .map(
        (item) => `
          <article class="library-card" data-library-lesson="${item.lesson.id}">
            <span class="type-icon">${icons[item.type === "pdf" ? "book" : item.type]}</span>
            <div>
              <h3 class="library-title">${escapeHtml(item.title)}</h3>
              <p class="library-meta">${escapeHtml(item.meta)}</p>
            </div>
            <span class="text-link">فتح الدرس ←</span>
          </article>`,
      )
      .join("");

    renderShell(
      `<div class="page">
        <div class="inner-header">
          <button class="back-button" type="button" data-back aria-label="رجوع">${icons.back}</button>
          <div><h1 class="inner-title">المكتبة</h1><p class="inner-subtitle">${escapeHtml(gradeLabel())} - ${filtered.length} عنصر</p></div>
        </div>
        <div class="filters">
          <div class="filter-group">${filterButtons}</div>
        </div>
        <div class="library-grid">${cards}</div>
      </div>`,
      "library",
    );

    document.querySelector("[data-back]").addEventListener("click", goBack);
    document.querySelectorAll("[data-filter]").forEach((button) => {
      button.addEventListener("click", () =>
        navigate("/library", { type: button.dataset.filter }),
      );
    });
    document.querySelectorAll("[data-library-lesson]").forEach((card) => {
      card.addEventListener("click", () =>
        navigate("/lesson", { id: card.dataset.libraryLesson }),
      );
    });
  }

  function renderUnit(params) {
    const found = findUnit(params.get("id"));
    if (!found) return renderSoon("missing");
    const { unit, gradeId } = found;
    setGrade(gradeId);

    const lessonRows = unit.lessons
      .map(
        (lesson) => `
          <article class="lesson-row" data-lesson="${lesson.id}">
            <span class="lesson-index">${escapeHtml(lesson.number)}</span>
            <div><div class="row-title">${escapeHtml(lesson.title)}</div><div class="row-meta">${escapeHtml(lesson.description)}</div></div>
            <span>${icons.arrow}</span>
          </article>`,
      )
      .join("");

    const mediaRows = unit.lessons
      .map(
        (lesson) => `
          <article class="media-row" data-lesson="${lesson.id}">
            <span class="lesson-index">${icons.video}</span>
            <div><div class="row-title">فيديو - درس ${escapeHtml(lesson.number)}</div><div class="row-meta">${escapeHtml(lesson.title)}</div></div>
            <span>${icons.arrow}</span>
          </article>
          <article class="media-row" data-lesson="${lesson.id}">
            <span class="lesson-index">${icons.audio}</span>
            <div><div class="row-title">صوت - درس ${escapeHtml(lesson.number)}</div><div class="row-meta">${escapeHtml(lesson.title)}</div></div>
            <span>${icons.arrow}</span>
          </article>`,
      )
      .join("");

    renderShell(
      `<div class="page">
        <div class="inner-header">
          <button class="back-button" type="button" data-back aria-label="رجوع">${icons.back}</button>
          <div><h1 class="inner-title">الوحدة ${escapeHtml(unit.number)} - ${escapeHtml(unit.title)}</h1><p class="inner-subtitle">${escapeHtml(gradeLabel())} - ${lessonCount(unit.lessons.length)}</p></div>
        </div>
        <section class="panel">
          <div class="section-header"><h2 class="section-title">الدروس</h2><span class="section-count">${lessonCount(unit.lessons.length)}</span></div>
          <div class="lesson-list">${lessonRows}</div>
        </section>
        <section class="section">
          <div class="section-header"><h2 class="section-title">فيديوهات وصوتيات الوحدة</h2></div>
          <div class="media-list">${mediaRows}</div>
        </section>
      </div>`,
      "home",
    );

    document.querySelector("[data-back]").addEventListener("click", goBack);
    document.querySelectorAll("[data-lesson]").forEach((row) => {
      row.addEventListener("click", () => navigate("/lesson", { id: row.dataset.lesson }));
    });
  }

  function renderLesson(params) {
    const found = findLesson(params.get("id"));
    if (!found) return renderSoon("missing");
    const { unit, gradeId, lesson, lessonIndex } = found;
    setGrade(gradeId);
    const previous = unit.lessons[lessonIndex - 1];
    const next = unit.lessons[lessonIndex + 1];

    renderShell(
      `<div class="page">
        <div class="inner-header">
          <button class="back-button" type="button" data-back aria-label="رجوع">${icons.back}</button>
          <div><h1 class="inner-title">الدرس ${escapeHtml(lesson.number)} - ${escapeHtml(lesson.title)}</h1><p class="inner-subtitle">${escapeHtml(unit.title)} - ${escapeHtml(gradeLabel())}</p></div>
        </div>
        <section class="panel">
          <div class="section-header"><h2 class="section-title">الفيديو</h2></div>
          <div class="media-player" data-player="video">
            <button class="player-button" type="button" data-play="video">${icons.video}<span>تشغيل الفيديو</span></button>
          </div>
          <div class="media-grid">
            <div>
              <h3 class="section-title">الصوت</h3>
              <div class="media-player" data-player="audio">
                <button class="player-button" type="button" data-play="audio">${icons.audio}<span>تشغيل الصوت</span></button>
              </div>
            </div>
            <div>
              <h3 class="section-title">الكتاب المدرسي</h3>
              <a class="library-card" href="#/library?type=pdf">
                <span class="type-icon">${icons.book}</span>
                <div><h3 class="library-title">كتاب PDF</h3><p class="library-meta">فتح الكتاب في المكتبة</p></div>
              </a>
            </div>
          </div>
        </section>
        <div class="lesson-nav">
          <button class="nav-button" type="button" data-prev ${previous ? "" : "disabled"}><span>الدرس السابق</span><span>${previous ? `درس ${escapeHtml(previous.number)}` : "—"}</span></button>
          <button class="nav-button" type="button" data-next ${next ? "" : "disabled"}><span>الدرس التالي</span><span>${next ? `درس ${escapeHtml(next.number)}` : "—"}</span></button>
        </div>
      </div>`,
      "home",
    );

    document.querySelector("[data-back]").addEventListener("click", goBack);
    document.querySelectorAll("[data-play]").forEach((button) => {
      button.addEventListener("click", () => {
        const type = button.dataset.play;
        const container = document.querySelector(`[data-player="${type}"]`);
        const media = document.createElement(type === "video" ? "video" : "audio");
        media.controls = true;
        media.autoplay = true;
        media.preload = "none";
        media.src = type === "video" ? lesson.videoUrl : lesson.audioUrl;
        container.replaceChildren(media);
        media.play().catch(() => {
          container.innerHTML =
            '<p class="row-meta">تعذر تشغيل الوسائط. حاول مرة أخرى.</p>';
        });
      });
    });

    const prevButton = document.querySelector("[data-prev]");
    const nextButton = document.querySelector("[data-next]");
    if (previous) {
      prevButton.addEventListener("click", () => navigate("/lesson", { id: previous.id }));
    }
    if (next) {
      nextButton.addEventListener("click", () => navigate("/lesson", { id: next.id }));
    }
  }

  function renderSoon(reason = "") {
    const titles = {
      results: "نتائجي",
      teacher: "معلم",
      guardian: "ولي أمر",
      exercise: "تمارين",
      test: "اختبارات",
      logout: "تسجيل الخروج",
      missing: "المحتوى غير متاح",
    };
    const title = titles[reason] || "قريباً";
    renderShell(
      `<div class="page soon">
        <div class="soon-card">
          <div class="soon-icon">${icons.clock}</div>
          <h1>${escapeHtml(title)}</h1>
          <p>هذه الصفحة قيد التجهيز وستكون متاحة قريباً.</p>
          <button class="primary-button" type="button" data-back>العودة إلى الرئيسية</button>
        </div>
      </div>`,
      reason === "results" ? "results" : "home",
    );
    document.querySelector("[data-back]").addEventListener("click", () => navigate("/home"));
  }

  function renderGradeSelection() {
    const gradeCards = data.grades
      .map(
        (grade) => `
          <button class="grade-choice" type="button" data-grade="${grade.id}">
            <span class="grade-choice-number">${grade.id}</span>
            <span class="grade-choice-label">${escapeHtml(grade.label)}</span>
            <span class="grade-choice-arrow">${icons.arrow}</span>
          </button>`,
      )
      .join("");

    app.innerHTML = `
      <main class="grade-entry">
        <section class="grade-entry-card">
          <div class="brand grade-entry-brand">
            <span class="brand-mark">${icons.leaf}</span>
            <span><span class="brand-name">منصة الأحياء التعليمية</span><span class="brand-subtitle">تعلم ممتع وواضح</span></span>
          </div>
          <h1>اختر الصف الدراسي</h1>
          <p>سيتم عرض محتوى الصف المختار فقط، ويمكنك تغييره لاحقاً.</p>
          <div class="grade-choice-list">${gradeCards}</div>
        </section>
      </main>`;

    document.querySelectorAll("[data-grade]").forEach((button) => {
      button.addEventListener("click", () => {
        setGrade(button.dataset.grade);
        navigate("/home");
      });
    });
  }

  function render() {
    const { path, params } = route();
    if (path === "/grade") renderGradeSelection();
    else if (!selectedGrade) {
      navigate("/grade");
    } else if (path === "/home" || path === "/") renderHome();
    else if (path === "/library") renderLibrary(params);
    else if (path === "/unit") renderUnit(params);
    else if (path === "/lesson") renderLesson(params);
    else if (path === "/soon") renderSoon(params.get("reason") || "");
    else renderSoon("");
  }

  window.addEventListener("hashchange", render);
  render();
})();
