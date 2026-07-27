(() => {
  "use strict";

  const STORAGE_KEY = "past-exam-player-six-projects-v1";
  const ACTIVE_KEY = "past-exam-player-active-project-v1";
  const NAMES_KEY = "past-exam-player-project-names-v1";
  const WORLD_KEY = "past-exam-player-active-world-v1";
  const WORLD_NAMES_KEY = "past-exam-player-world-names-v1";
  const legacyWorldId = ["seed", "relo"].join("");
  const dayPlan = [40, 55, 70, 25, 75, 70];
  const colors = ["#058fc9", "#7a62c9", "#d06a47", "#269b76", "#c38b10", "#d05286"];
  const icons = ["🌌", "💧", "🌍", "🌳", "🐾", "🧑"];
  const names = ["天空", "水", "大地", "植物", "動物", "人類"];
  const worlds = [
    {
      id: "exam",
      label: "自訂",
      icon: "📚",
      eyebrow: "PUBLIC EXAM CREATION",
      title: "創造世界，<br><em>每天完成一小步。</em>",
      description: "從天空建立秩序，到人類完成最終整合。選擇目前的創造階段，完成今天的學習後撕下票券。",
      projects: [
        ["建立整體秩序", "考試日期、科目、教材、讀書地點、每日時段、進度表全部確定"],
        ["讓知識開始流動", "第一輪課程／教材快速走完，知道每科「到底在講什麼」"],
        ["建立穩固知識骨架", "各科章節架構、核心概念、法條體系建立完成"],
        ["讓知識長出來", "題庫、筆記、錯題、申論模板，把抽象知識變成可以使用的內容"],
        ["讓系統動起來", "大量刷題、限時作答、混合題、模擬考，訓練知識的實際運作"],
        ["最終整合", "全真模考、弱點修補、考場策略、作息調整，形成「能上考場的自己」"]
      ]
    },
    {
      id: "world-2",
      label: "自訂",
      icon: "🎵",
      eyebrow: "MUSIC CREATION",
      title: "創造世界，<br><em>每天完成一小步。</em>",
      description: "從頻道世界觀開始，逐步建立內容流、作品資產與觀眾社群，走向 500 位真正期待作品的訂閱者。",
      projects: [
        ["創造頻道世界觀", "定位、視覺、音樂方向、縮圖規則、核心理念固定"],
        ["建立穩定內容流", "找到固定製作流程，能持續發布，不再每支都從零開始"],
        ["建立內容資產庫", "累積一批完整作品、播放清單與系列，觀眾進來有東西可探索"],
        ["找到會自然生長的內容", "找出真正有觀看、搜尋、推薦潛力的題材與系列，開始複製成功模式"],
        ["形成活的觀眾群", "出現回訪觀眾、留言、訂閱、作品之間互相導流"],
        ["形成真正的社群", "500 訂閱，並且有人認得這個頻道、期待下一首作品"]
      ]
    }
  ];
  worlds.forEach((world) => {
    world.projects = world.projects.map(([stage, goal], index) => ({
      id: world.id === "exam" ? `project-${index + 1}` : `${world.id}-project-${index + 1}`,
      name: names[index],
      icon: icons[index],
      days: dayPlan[index],
      color: colors[index],
      stage,
      goal
    }));
  });
  const allProjects = worlds.flatMap((world) => world.projects);
  const storedWorldId = localStorage.getItem(WORLD_KEY) === legacyWorldId
    ? "world-2"
    : localStorage.getItem(WORLD_KEY);
  let activeWorldId = worlds.some((world) => world.id === storedWorldId)
    ? storedWorldId
    : worlds[0].id;
  let projects = worldById().projects;

  const $ = (selector) => document.querySelector(selector);
  const els = {
    tabs: $("#projectTabs"),
    worlds: $("#worldTabs"),
    grid: $("#ticketGrid"),
    overview: $("#overviewGrid"),
    message: $("#dailyMessage"),
    toast: $("#toast"),
    clear: $("#clearButton"),
    editor: $("#projectEditor"),
    editorForm: $("#projectEditorForm"),
    nameFields: $("#projectNameFields"),
    editProjects: $("#editProjectsButton")
    ,worldEditor: $("#worldEditor")
    ,worldEditorForm: $("#worldEditorForm")
    ,worldNameFields: $("#worldNameFields")
    ,editWorlds: $("#editWorldsButton")
  };

  applySavedWorldNames();
  applySavedNames();
  let data = loadData();
  let activeId = projects.some((project) => project.id === localStorage.getItem(ACTIVE_KEY))
    ? localStorage.getItem(ACTIVE_KEY)
    : projects[0].id;
  let toastTimer;

  function applySavedWorldNames() {
    try {
      const saved = JSON.parse(localStorage.getItem(WORLD_NAMES_KEY));
      worlds.forEach((world) => {
        const label = saved?.[world.id] ?? (world.id === "world-2" ? saved?.[legacyWorldId] : undefined);
        const legacyDefault = world.id === "exam" ? "公職備考" : ["Seed", "Relo"].join("");
        if (typeof label === "string" && label.trim() && label.trim() !== legacyDefault) {
          world.label = label.trim().slice(0, 24);
        }
      });
    } catch {}
  }

  function applySavedNames() {
    try {
      const saved = JSON.parse(localStorage.getItem(NAMES_KEY));
      allProjects.forEach((project, index) => {
        const legacyProjectId = project.id.startsWith("world-2-")
          ? project.id.replace("world-2", legacyWorldId)
          : project.id;
        const name = saved?.[project.id] ?? saved?.[legacyProjectId];
        const oldDefault = `項目${["一", "二", "三", "四", "五", "六"][index % 6]}`;
        if (typeof name === "string" && name.trim() && name.trim() !== oldDefault) {
          project.name = name.trim().slice(0, 24);
        }
      });
    } catch {}
  }

  function emptyData() {
    return Object.fromEntries(allProjects.map((project) => [project.id, []]));
  }

  function loadData() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      const result = emptyData();
      allProjects.forEach((project) => {
        const legacyProjectId = project.id.startsWith("world-2-")
          ? project.id.replace("world-2", legacyWorldId)
          : project.id;
        const savedRecords = saved?.[project.id] ?? saved?.[legacyProjectId];
        if (Array.isArray(savedRecords)) {
          result[project.id] = savedRecords
            .filter((item) => item && Number.isInteger(item.day) && item.day > 0 && item.day <= project.days)
            .sort((a, b) => a.day - b.day);
        }
      });
      return result;
    } catch {
      return emptyData();
    }
  }

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function projectById(id = activeId) {
    return projects.find((project) => project.id === id) || projects[0];
  }

  function worldById(id = activeWorldId) {
    return worlds.find((world) => world.id === id) || worlds[0];
  }

  function localDate(value = new Date()) {
    const date = new Date(value);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function formatDate(value = new Date()) {
    return new Intl.DateTimeFormat("zh-TW", { year: "numeric", month: "2-digit", day: "2-digit" }).format(value);
  }

  function notify(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2300);
  }

  function records(project = projectById()) {
    return data[project.id] || [];
  }

  function checkedToday(project = projectById()) {
    const today = localDate();
    return records(project).some((record) => record.date === today);
  }

  function streak(project = projectById()) {
    const dates = [...new Set(records(project).map((record) => record.date))].sort().reverse();
    if (!dates.length) return 0;
    const cursor = new Date();
    if (dates[0] !== localDate(cursor)) {
      cursor.setDate(cursor.getDate() - 1);
      if (dates[0] !== localDate(cursor)) return 0;
    }
    let count = 0;
    for (const date of dates) {
      if (date !== localDate(cursor)) break;
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }

  function renderTabs() {
    els.tabs.innerHTML = projects.map((project, index) => {
      const done = records(project).length;
      const active = project.id === activeId;
      return `<button class="project-tab${active ? " active" : ""}" type="button" role="tab"
        aria-selected="${active}" data-project="${project.id}" style="--project:${project.color}">
        <small>${project.stage}</small>
        <strong>${project.icon} ${project.name}</strong>
        <span>${done} / ${project.days} 天</span>
      </button>`;
    }).join("");
  }

  function renderWorlds() {
    els.worlds.innerHTML = worlds.map((world) => {
      const active = world.id === activeWorldId;
      const completed = world.projects.reduce((sum, project) => sum + records(project).length, 0);
      const total = world.projects.reduce((sum, project) => sum + project.days, 0);
      return `<button class="world-tab${active ? " active" : ""}" type="button" role="tab"
        aria-selected="${active}" data-world="${world.id}">
        <span>${world.icon}</span>
        <div><small>CREATION WORLD</small><strong>${world.label}</strong><em>${completed} / ${total} 天</em></div>
      </button>`;
    }).join("");
  }

  function renderTickets(project) {
    const completed = new Set(records(project).map((record) => record.day));
    const nextDay = records(project).length + 1;
    const canCheckIn = !checkedToday(project) && nextDay <= project.days;

    els.grid.style.setProperty("--project", project.color);
    els.grid.innerHTML = Array.from({ length: project.days }, (_, index) => {
      const day = index + 1;
      const claimed = completed.has(day);
      const current = day === nextDay && canCheckIn;
      const locked = day > nextDay || (day === nextDay && !canCheckIn);
      const record = records(project).find((item) => item.day === day);
      return `<article class="day-ticket ${claimed ? "claimed" : current ? "current" : "locked"}" data-day="${day}">
        <div class="ticket-main">
          <small>DAY</small>
          <strong>${String(day).padStart(2, "0")}</strong>
          <span>${project.icon} ${project.name}</span>
        </div>
        <div class="tear-line" aria-hidden="true"></div>
        <div class="ticket-stub">
          <span>${claimed ? "DONE" : current ? "TODAY" : "LOCKED"}</span>
          <button class="ticket-action" type="button" ${current ? "" : "disabled"}>
            ${claimed ? record.date.replaceAll("-", "/") : current ? "完成並撕票" : "尚未解鎖"}
          </button>
        </div>
        <div class="claim-stamp">CHECKED</div>
      </article>`;
    }).join("");
  }

  function renderOverview() {
    els.overview.innerHTML = projects.map((project, index) => {
      const done = records(project).length;
      const percent = Math.round((done / project.days) * 100);
      return `<button class="overview-card" type="button" data-project="${project.id}" style="--project:${project.color}">
        <small>CREATION ${String(index + 1).padStart(2, "0")}・${project.days} DAYS</small>
        <strong>${project.icon} ${project.name}</strong>
        <span class="overview-stage">${project.stage}</span>
        <p>${project.goal}</p>
        <i><b style="width:${percent}%"></b></i>
        <em>${percent}%</em>
      </button>`;
    }).join("");
  }

  function render() {
    const world = worldById();
    const project = projectById();
    const done = records(project).length;
    const percent = Math.round((done / project.days) * 100);
    const now = new Date();

    renderWorlds();
    renderTabs();
    renderTickets(project);
    renderOverview();
    $("#currentProject").textContent = `${project.icon} ${project.name}`;
    $("#currentProject").style.color = project.color;
    $("#currentTarget").textContent = `${project.days} 天・${project.stage}`;
    $("#progressCount").textContent = `${done} / ${project.days}`;
    $("#streakCount").textContent = String(streak(project)).padStart(2, "0");
    $("#todayDate").textContent = formatDate(now);
    $("#todayDate").dateTime = localDate(now);
    $("#todayWeekday").textContent = new Intl.DateTimeFormat("zh-TW", { weekday: "long" }).format(now);
    $("#attendanceTitle").textContent = `${project.icon} ${project.name}撕票牆`;
    $("#heroEyebrow").textContent = world.eyebrow;
    $("#heroTitle").innerHTML = world.title;
    $("#heroDescription").textContent = world.description;
    $("#overviewTitle").textContent = `${world.label}創世六階段`;
    $("#progressPercent").textContent = `${percent}% COMPLETE`;
    $("#progressBar").style.width = `${percent}%`;
    $("#progressBar").style.background = project.color;

    if (done >= project.days) {
      els.message.textContent = `恭喜完成「${project.icon} ${project.name}」的 ${project.days} 天創造挑戰！`;
    } else if (checkedToday(project)) {
      els.message.textContent = `今天的「${project.icon} ${project.name}」已完成，明天再回來撕第 ${done + 1} 張票。`;
    } else {
      els.message.textContent = `${project.stage}：${project.goal}。完成今天的任務後，撕下第 ${done + 1} 張票。`;
    }
  }

  function switchProject(id) {
    activeId = id;
    localStorage.setItem(ACTIVE_KEY, id);
    render();
    document.querySelector(".attendance")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function switchWorld(id) {
    activeWorldId = id;
    localStorage.setItem(WORLD_KEY, id);
    projects = worldById().projects;
    activeId = projects[0].id;
    localStorage.setItem(ACTIVE_KEY, activeId);
    render();
  }

  function openEditor() {
    els.nameFields.innerHTML = projects.map((project, index) => `
      <label class="name-field" style="--project:${project.color}">
        <span>${project.icon} 階段 ${index + 1}<small>${project.days} 天・${project.stage}</small></span>
        <input name="${project.id}" type="text" maxlength="24" value="${escapeHtml(project.name)}"
          aria-label="項目 ${index + 1} 名稱" required>
      </label>
    `).join("");
    els.editor.hidden = false;
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => els.editor.classList.add("open"));
    els.nameFields.querySelector("input")?.focus();
  }

  function closeEditor() {
    els.editor.classList.remove("open");
    document.body.classList.remove("modal-open");
    setTimeout(() => { els.editor.hidden = true; }, 180);
  }

  function openWorldEditor() {
    els.worldNameFields.innerHTML = worlds.map((world, index) => `
      <label class="name-field world-name-field">
        <span>${world.icon} 創造世界 ${index + 1}</span>
        <input name="${world.id}" type="text" maxlength="24" value="${escapeHtml(world.label)}"
          aria-label="創造世界 ${index + 1} 名稱" required>
      </label>
    `).join("");
    els.worldEditor.hidden = false;
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => els.worldEditor.classList.add("open"));
    els.worldNameFields.querySelector("input")?.focus();
  }

  function closeWorldEditor() {
    els.worldEditor.classList.remove("open");
    document.body.classList.remove("modal-open");
    setTimeout(() => { els.worldEditor.hidden = true; }, 180);
  }

  function escapeHtml(text) {
    return String(text)
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  }

  els.tabs.addEventListener("click", (event) => {
    const button = event.target.closest("[data-project]");
    if (button) switchProject(button.dataset.project);
  });

  els.worlds.addEventListener("click", (event) => {
    const button = event.target.closest("[data-world]");
    if (button) switchWorld(button.dataset.world);
  });

  els.overview.addEventListener("click", (event) => {
    const button = event.target.closest("[data-project]");
    if (button) switchProject(button.dataset.project);
  });

  els.editProjects.addEventListener("click", openEditor);
  els.editWorlds.addEventListener("click", openWorldEditor);

  els.editor.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-editor]")) closeEditor();
  });

  els.editorForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(els.editorForm);
    let savedNames = {};
    try { savedNames = JSON.parse(localStorage.getItem(NAMES_KEY)) || {}; } catch {}
    projects.forEach((project) => {
      const name = String(formData.get(project.id) || "").trim().slice(0, 24);
      project.name = name || project.name;
      savedNames[project.id] = project.name;
    });
    localStorage.setItem(NAMES_KEY, JSON.stringify(savedNames));
    closeEditor();
    render();
    notify("六個項目名稱已更新");
  });

  els.worldEditor.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-world-editor]")) closeWorldEditor();
  });

  els.worldEditorForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(els.worldEditorForm);
    const savedNames = {};
    worlds.forEach((world) => {
      const label = String(formData.get(world.id) || "").trim().slice(0, 24);
      world.label = label || world.label;
      savedNames[world.id] = world.label;
    });
    localStorage.setItem(WORLD_NAMES_KEY, JSON.stringify(savedNames));
    closeWorldEditor();
    render();
    notify("創造世界名稱已更新");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!els.editor.hidden) closeEditor();
    if (!els.worldEditor.hidden) closeWorldEditor();
  });

  els.grid.addEventListener("click", (event) => {
    const button = event.target.closest(".ticket-action");
    if (!button || button.disabled) return;
    const project = projectById();
    const ticket = button.closest(".day-ticket");
    const day = Number(ticket.dataset.day);
    if (checkedToday(project)) {
      notify("這個項目今天已經打卡了");
      return;
    }
    if (day !== records(project).length + 1) {
      notify("請依序完成票券");
      return;
    }
    button.disabled = true;
    ticket.classList.add("tearing");
    setTimeout(() => {
      data[project.id].push({ day, date: localDate(), checkedAt: Date.now() });
      saveData();
      render();
      notify(`${project.name}第 ${day} 天打卡完成！`);
    }, 650);
  });

  els.clear.addEventListener("click", () => {
    const project = projectById();
    if (!records(project).length || !confirm(`確定清除「${project.name}」的全部進度嗎？`)) return;
    data[project.id] = [];
    saveData();
    render();
    notify(`${project.name}進度已清除`);
  });

  render();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(() => {}));
  }
})();
