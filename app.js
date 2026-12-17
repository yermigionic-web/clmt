/* Screen flow, tab routing, filters, modal, outfits, calendar, generator, click. */
const TABS = [
  { id: "characters", label: "인물 도감" },
  { id: "calendar", label: "연례 재앙 달력" },
  { id: "generator", label: "영애 생성기" },
];

const OUTFITS = [
  { id: "formal", label: "공적 복장" },
  { id: "casual", label: "실내 복장" },
];

const state = {
  tab: "characters",
  stratum: "전체",
  month: 1,
  characterId: null,
  scope: "filter",
  outfit: "formal",
  lastFocus: null,
  entered: false,
};

const els = {};
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const indexById = new Map(OSTRA.characters.map((character, index) => [character.id, index]));

function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

function rich(value) {
  return esc(value)
    .replace(/~~([^~]+)~~/g, "<s>$1</s>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

function characterById(id) {
  return OSTRA.characters.find((character) => character.id === id) || null;
}

function tintClass(character) {
  const index = indexById.get(character.id) || 0;
  const lilac = character.stratum === "상층" || character.stratum === "하층";
  const deep = index % 2 === 1;
  if (lilac) return deep ? "tint-lilac-deep" : "tint-lilac";
  return deep ? "tint-blue-deep" : "tint-blue";
}

function filteredCharacters() {
  if (state.stratum === "전체") return OSTRA.characters;
  return OSTRA.characters.filter((character) => character.stratum === state.stratum);
}

function scopeList() {
  if (state.scope === "all") return OSTRA.characters;
  const filtered = filteredCharacters();
  if (filtered.some((character) => character.id === state.characterId)) return filtered;
  return OSTRA.characters;
}

function artSrc(filename) {
  const folder = /_casual\.png$/.test(filename) ? "casual" : "formal";
  return `./assets/standing/${folder}/${filename}`;
}

function riskRank(risk) {
  const index = OSTRA.risks.indexOf(risk);
  return index < 0 ? 1 : index + 1;
}

function riskTone(risk) {
  if (risk === "재앙" || risk === "과로 경보") return "lemon";
  if (risk === "주의") return "lavender";
  return "quiet";
}

function majorClass(month) {
  if (!month.major) return "";
  return month.risk === "주의" ? "major-lavender" : "major-lemon";
}

function announce(text) {
  if (!els.live) return;
  els.live.textContent = "";
  window.setTimeout(() => {
    els.live.textContent = text;
  }, 20);
}

function bindArt(root) {
  root.querySelectorAll(".art").forEach((frame) => {
    const img = frame.querySelector("img");
    if (!img || img.dataset.bound === "1") return;
    img.dataset.bound = "1";
    const show = () => {
      if (img.naturalWidth > 0) frame.classList.add("is-loaded");
    };
    const hide = () => frame.classList.remove("is-loaded");
    img.addEventListener("load", show);
    img.addEventListener("error", hide);
    if (img.complete) {
      if (img.naturalWidth > 0) show();
      else hide();
    }
  });
}

function artMarkup(filename, label, tint) {
  return `
    <span class="art ${tint}">
      <img alt="" src="${esc(artSrc(filename))}">
      <span class="ph">
        <span class="ph-kicker">${esc(label)}</span>
        <span class="ph-file">${esc(filename)}</span>
      </span>
    </span>`;
}

function renderTabs() {
  els.tabs.innerHTML = TABS.map((tab) => `
    <button class="tab${tab.id === state.tab ? " is-active" : ""}" type="button" role="tab" data-tab="${esc(tab.id)}" aria-selected="${tab.id === state.tab ? "true" : "false"}">${esc(tab.label)}</button>
  `).join("");
}

function renderFilters() {
  els.filters.innerHTML = OSTRA.strata.map((stratum) => `
    <button class="chip${stratum === state.stratum ? " is-active" : ""}" type="button" data-stratum="${esc(stratum)}" aria-pressed="${stratum === state.stratum ? "true" : "false"}">${esc(stratum)}</button>
  `).join("");
}

function renderGrid() {
  const people = filteredCharacters();
  els.count.textContent = `${people.length}명`;
  els.grid.innerHTML = people.map((character) => `
    <button class="char-card" type="button" data-char="${esc(character.id)}" aria-label="${esc(character.nameKo)} 상세">
      ${artMarkup(character.art.formal, "공적 복장", tintClass(character))}
      <span class="char-meta">
        <span class="meta-top">
          <span class="name-line">
            <span class="char-name">${esc(character.nameKo)}</span>
            ${character.nickname ? `<span class="nick">${esc(character.nickname)}</span>` : ""}
          </span>
          <span class="badge badge-${esc(character.stratum)}">${esc(character.stratum)}</span>
        </span>
        <span class="char-spec">${esc(character.age)} · ${esc(character.height)}</span>
        <span class="char-role">${esc(character.districtKo)} · ${esc(character.title)}</span>
      </span>
    </button>
  `).join("");
  bindArt(els.grid);
}

function renderMonths() {
  els.months.innerHTML = OSTRA.months.map((month) => {
    const selected = month.month === state.month;
    const monthClass = ["month", majorClass(month), selected ? "is-selected" : ""].filter(Boolean).join(" ");
    return `
      <button class="${monthClass}" type="button" data-month="${month.month}" aria-pressed="${selected ? "true" : "false"}" title="${esc(month.title)}">
        <span class="month-top">
          <span class="month-num">${String(month.month).padStart(2, "0")}</span>
          <span class="badge badge-${riskTone(month.risk)}">${esc(month.risk)}</span>
        </span>
        <span class="month-title">${esc(month.title)}</span>
      </button>`;
  }).join("");
}

function renderDetail() {
  const month = OSTRA.months.find((item) => item.month === state.month) || OSTRA.months[0];
  const rank = riskRank(month.risk);
  const segments = OSTRA.risks.map((_, index) => `<i class="${index < rank ? "on" : ""}"></i>`).join("");
  const people = month.related.map((id) => characterById(id)).filter(Boolean);
  els.detail.dataset.risk = month.risk;
  els.detail.innerHTML = `
    <p class="detail-kicker kicker">${esc(month.label)} · 제국력 ${OSTRA.year}</p>
    <h2 class="detail-title">${esc(month.title)}</h2>
    <div class="meter" data-risk="${esc(month.risk)}" role="meter" aria-valuemin="1" aria-valuemax="4" aria-valuenow="${rank}" aria-valuetext="${esc(month.risk)}">
      <span class="meter-label">위험도</span>
      <strong>${esc(month.risk)}</strong>
      <span class="segs" aria-hidden="true">${segments}</span>
    </div>
    <section class="block">
      <h3>공식 일정</h3>
      <p class="prose">${esc(month.official)}</p>
    </section>
    <section class="block">
      <h3>실무 현실</h3>
      <p class="prose">${esc(month.reality)}</p>
    </section>
    <section class="block">
      <h3>주요 관련 인물</h3>
      <div class="people">
        ${people.map((character) => `
          <button class="person" type="button" data-char="${esc(character.id)}" title="${esc(character.title)}">
            <span class="badge badge-${esc(character.stratum)}">${esc(character.stratum)}</span>
            <span>${esc(character.nameKo)}</span>
          </button>`).join("")}
      </div>
    </section>`;
}

function outfitControls(active) {
  const buttons = OUTFITS.map((outfit) => `
    <button type="button" data-outfit="${outfit.id}" aria-pressed="${outfit.id === active ? "true" : "false"}" class="${outfit.id === active ? "is-active" : ""}">${outfit.label}</button>
  `).join("");
  return `<div class="seg" role="group" aria-label="복장">${buttons}</div>`;
}

function renderModal() {
  const character = characterById(state.characterId);
  if (!character) return;
  const file = character.art[state.outfit];
  const outfitLabel = state.outfit === "formal" ? "공적 복장" : "실내 복장";
  const tint = tintClass(character);
  els.modal.innerHTML = `
    <button class="modal-backdrop" type="button" data-close tabindex="-1" aria-label="닫기"></button>
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button class="close" type="button" data-close aria-label="닫기">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
      </button>
      <div class="dialog-art ${tint}">
        ${outfitControls(state.outfit)}
        <div class="art-frame">
          <button class="nav-arrow prev" type="button" data-step="-1" aria-label="이전 인물">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <button class="nav-arrow next" type="button" data-step="1" aria-label="다음 인물">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          ${artMarkup(file, outfitLabel, tint)}
        </div>
        ${outfitControls(state.outfit)}
      </div>
      <div class="modal-copy">
        <div class="name-with-nick">
          <h2 id="modal-title" class="modal-name">${esc(character.nameKo)}</h2>
          ${character.nickname ? `<span class="nick">${esc(character.nickname)}</span>` : ""}
        </div>
        <p class="modal-en">${esc(character.nameEn)}</p>
        <div class="affil">
          <div class="affil-row">
            <span class="badge badge-${esc(character.stratum)}">${esc(character.stratum)}</span>
            <span>${esc(character.districtKo)} · <span class="district-en">${esc(character.districtEn)}</span></span>
          </div>
          <div>${esc(character.title)}</div>
        </div>
        <div class="specs">
          <span class="spec">나이 ${esc(character.age)}</span>
          <span class="spec">키 ${esc(character.height)}</span>
        </div>
        <section class="block">
          <h3>성격</h3>
          <div class="keywords">${character.keywords.map((word) => `<span class="kw">${esc(word)}</span>`).join("")}</div>
        </section>
        <section class="block">
          <h3>집안 및 배경</h3>
          <p class="prose">${rich(character.background)}</p>
        </section>
        <section class="block">
          <h3>TMI</h3>
          <ul class="tmi">${character.tmi.map((item) => `<li>${rich(item)}</li>`).join("")}</ul>
        </section>
        <p class="keyhint">← → 다른 인물 · ESC 닫기</p>
      </div>
    </div>`;
  bindArt(els.modal);
}

function ensureView(id) {
  let view = document.querySelector(`.view[data-view="${id}"]`);
  if (view) return view;
  const tab = TABS.find((item) => item.id === id);
  view = document.createElement("section");
  view.className = "view";
  view.dataset.view = id;
  view.hidden = true;
  view.innerHTML = `<div class="empty-tab"><p class="empty-title">${esc(tab ? tab.label : id)}</p><p>이 탭은 곧 연결됩니다.</p></div>`;
  els.stage.appendChild(view);
  return view;
}

function setTab(id, options = {}) {
  if (!TABS.some((tab) => tab.id === id)) return;
  state.tab = id;
  TABS.forEach((tab) => ensureView(tab.id));
  document.querySelectorAll(".view").forEach((view) => {
    view.hidden = view.dataset.view !== id;
  });
  els.tabs.querySelectorAll(".tab").forEach((tab) => {
    const on = tab.dataset.tab === id;
    tab.classList.toggle("is-active", on);
    tab.setAttribute("aria-selected", on ? "true" : "false");
  });
  if (!options.silent) {
    const next = `#${id}`;
    if (location.hash !== next) history.replaceState(null, "", next);
  }
  announce(`${TABS.find((tab) => tab.id === id).label} 탭`);
  if (state.entered) {
    if (id === "generator") audioController.switchBGM("generator");
    else if (id === "characters" || id === "calendar") audioController.switchBGM("main");
  }
  if (id === "generator") {
    openGenerator();
    if (window.OstraAvatar3D) OstraAvatar3D.resume();
  } else if (window.OstraAvatar3D) {
    OstraAvatar3D.pause();
  }
}

function setStratum(stratum) {
  if (!OSTRA.strata.includes(stratum)) return;
  state.stratum = stratum;
  els.filters.querySelectorAll("[data-stratum]").forEach((chip) => {
    const on = chip.dataset.stratum === stratum;
    chip.classList.toggle("is-active", on);
    chip.setAttribute("aria-pressed", on ? "true" : "false");
  });
  renderGrid();
  announce(`${stratum} 필터, ${filteredCharacters().length}명`);
}

function setMonth(monthNumber) {
  const month = OSTRA.months.find((item) => item.month === Number(monthNumber));
  if (!month) return;
  state.month = month.month;
  els.months.querySelectorAll("[data-month]").forEach((button) => {
    const on = Number(button.dataset.month) === month.month;
    button.classList.toggle("is-selected", on);
    button.setAttribute("aria-pressed", on ? "true" : "false");
  });
  renderDetail();
  announce(`${month.label} ${month.title}`);
}

function swapArt(frame, filename, label) {
  const img = frame.querySelector("img");
  const file = frame.querySelector(".ph-file");
  const kicker = frame.querySelector(".ph-kicker");
  const apply = () => {
    frame.classList.remove("is-loaded");
    if (kicker) kicker.textContent = label;
    if (file) file.textContent = filename;
    img.src = artSrc(filename);
    frame.classList.remove("is-fading");
  };
  if (reduceMotion) {
    apply();
    return;
  }
  frame.classList.add("is-fading");
  window.setTimeout(apply, 180);
}

function setOutfit(outfit) {
  if (!OUTFITS.some((item) => item.id === outfit) || outfit === state.outfit) return;
  state.outfit = outfit;
  const character = characterById(state.characterId);
  if (!character) return;
  els.modal.querySelectorAll("[data-outfit]").forEach((button) => {
    const on = button.dataset.outfit === outfit;
    button.classList.toggle("is-active", on);
    button.setAttribute("aria-pressed", on ? "true" : "false");
  });
  const frame = els.modal.querySelector(".dialog-art .art");
  if (frame) swapArt(frame, character.art[outfit], outfit === "formal" ? "공적 복장" : "실내 복장");
}

function openCharacter(id, scope) {
  const character = characterById(id);
  if (!character) return;
  const wasOpen = !els.modal.hidden;
  if (!wasOpen) {
    state.outfit = "formal";
    state.lastFocus = document.activeElement;
  }
  if (scope) state.scope = scope;
  state.characterId = character.id;
  renderModal();
  els.modal.hidden = false;
  els.shell.setAttribute("inert", "");
  const close = els.modal.querySelector(".close");
  if (close) close.focus();
}

function closeModal() {
  if (els.modal.hidden) return;
  els.modal.hidden = true;
  els.modal.innerHTML = "";
  state.characterId = null;
  if (state.entered) els.shell.removeAttribute("inert");
  if (state.lastFocus && state.lastFocus.isConnected) state.lastFocus.focus();
}

function stepCharacter(direction) {
  const list = scopeList();
  const index = list.findIndex((character) => character.id === state.characterId);
  if (index < 0 || list.length === 0) return;
  const next = list[(index + direction + list.length) % list.length];
  openCharacter(next.id, state.scope);
}

function focusables() {
  return Array.from(els.modal.querySelectorAll("button, [href], input, select, textarea")).filter((node) => !node.hidden && node.tabIndex >= 0);
}

function trapTab(event) {
  const nodes = focusables();
  if (nodes.length === 0) return;
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

const lastUiClick = { key: null, at: 0 };

function onUiClick(event) {
  const control = event.target.closest("button, [role='button'], label, input[type='checkbox']");
  if (!control || control.closest("#enter")) return;
  if (control.matches(":disabled, [aria-disabled='true']")) return;
  const key = control.closest("label") || control;
  const now = performance.now();
  if (key === lastUiClick.key && now - lastUiClick.at < 40) return;
  lastUiClick.key = key;
  lastUiClick.at = now;
  audioController.playClick();
}

function updateBgm(audioState) {
  const on = Boolean(audioState && audioState.playing);
  els.bgm.classList.toggle("is-on", on);
  els.bgm.setAttribute("aria-pressed", on ? "true" : "false");
  els.bgm.setAttribute("aria-label", on ? "BGM 끄기" : "BGM 켜기");
}

function enterApp() {
  if (state.entered) return;
  state.entered = true;
  audioController.enterSite();
  els.splash.classList.add("is-done");
  els.splash.setAttribute("aria-hidden", "true");
  els.shell.removeAttribute("inert");
  const hashed = location.hash.replace("#", "");
  if (TABS.some((tab) => tab.id === hashed)) setTab(hashed);
  else setTab("characters");
}

function showSplash() {
  closeModal();
  audioController.returnToSplash();
  state.entered = false;
  els.splash.classList.remove("is-done");
  els.splash.setAttribute("aria-hidden", "false");
  els.shell.setAttribute("inert", "");
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  els.enter.focus();
}

const GEN_ORDER = ["first", "middle", "last", "age", "height", "build", "hair", "eyes", "impression", "house", "talent1", "talent2", "flaw"];
const GEN_NAME_SLOTS = [
  { id: "first", label: "이름" },
  { id: "middle", label: "미들네임" },
  { id: "last", label: "성씨" },
];
const GEN_GRID_SLOTS = [
  { id: "age", label: "나이" },
  { id: "height", label: "키" },
  { id: "build", label: "몸매" },
  { id: "hair", label: "헤어컬러", swatch: true },
  { id: "eyes", label: "눈컬러", swatch: true },
  { id: "impression", label: "인상" },
  { id: "house", label: "집안 설정" },
  { id: "talent1", label: "특기·능력 1" },
  { id: "talent2", label: "특기·능력 2" },
  { id: "flaw", label: "약점·결함" },
];
const gen = {
  booted: false,
  middleOn: true,
  values: {},
  locks: {},
  tokens: {},
  toastTimer: 0,
};

function genSlot(id) {
  return GEN_NAME_SLOTS.concat(GEN_GRID_SLOTS).find((slot) => slot.id === id);
}

function genRand(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function genPick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function genPickExcept(list, blocked) {
  const pool = list.filter((item) => item !== blocked);
  return genPick(pool.length ? pool : list);
}

function rollOne(id, draft) {
  const data = GENERATOR;
  if (id === "first") return genPick(data.firstNames);
  if (id === "middle") return genPick(data.middleNames);
  if (id === "last") return genPick(data.surnames);
  if (id === "age") return genRand(data.age.min, data.age.max);
  if (id === "height") return genRand(data.height.min, data.height.max);
  if (id === "build") return genPick(data.builds);
  if (id === "hair") return genPick(data.hair);
  if (id === "eyes") return genPick(data.eyes);
  if (id === "impression") return genPick(data.impressions);
  if (id === "house") return genPick(data.houses);
  if (id === "flaw") return genPick(data.flaws);
  if (id === "talent1") return genPickExcept(data.talents, draft.talent2);
  if (id === "talent2") return genPickExcept(data.talents, draft.talent1);
  return "";
}

function heightBand(cm) {
  const band = GENERATOR.height.bands.find((item) => cm <= item.max);
  return band ? band.label : "";
}

function genText(id, value) {
  if (id === "middle" && !gen.middleOn) return "생략";
  if (value == null || value === "") return "";
  if (id === "age") return `${value}세`;
  if (id === "height") return `${value}cm · ${heightBand(value)}`;
  if (typeof value === "object") return value.name || "";
  return String(value);
}

function safeHex(hex) {
  return /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : "#23262C";
}

function swatchStyle(value) {
  if (!value || !value.hex) return "";
  const hex = safeHex(value.hex);
  if (value.hex2) return `background:linear-gradient(90deg, ${hex} 50%, ${safeHex(value.hex2)} 50%)`;
  return `background:${hex}`;
}

function valueInner(slot, value) {
  if (slot.id === "middle" && !gen.middleOn) return `<span class="gen-text">생략</span>`;
  const swatch = slot.swatch && value && value.hex
    ? `<span class="swatch" style="${esc(swatchStyle(value))}"></span>`
    : "";
  return `${swatch}<span class="gen-text">${esc(genText(slot.id, value))}</span>`;
}

function paintSlot(id, preview) {
  const slot = genSlot(id);
  const node = document.querySelector(`.gen-slot[data-slot="${id}"]`);
  if (!slot || !node) return;
  const hasPreview = arguments.length > 1;
  const value = hasPreview ? preview : gen.values[id];
  const off = id === "middle" && !gen.middleOn;
  const locked = Boolean(gen.locks[id]);
  node.classList.toggle("is-locked", locked);
  node.classList.toggle("is-off", off);
  node.querySelector(".gen-value").innerHTML = valueInner(slot, value);
  const text = node.querySelector(".gen-text");
  const shown = genText(id, off ? null : value);
  if (text && shown && shown !== "생략") text.title = shown;
  const reroll = node.querySelector("[data-reroll]");
  const lock = node.querySelector("[data-lock]");
  reroll.disabled = off;
  lock.disabled = off;
  lock.setAttribute("aria-pressed", locked ? "true" : "false");
  lock.textContent = locked ? "🔒" : "🔓";
  lock.setAttribute("aria-label", `${slot.label} ${locked ? "잠금 해제" : "잠그기"}`);
}

function slotMarkup(slot) {
  return `
    <article class="gen-slot" data-slot="${slot.id}">
      <div class="gen-slot-top">
        <span class="gen-label">${esc(slot.label)}</span>
        <span class="gen-actions">
          <button type="button" data-reroll="${slot.id}" aria-label="${esc(slot.label)} 다시 뽑기">🔄</button>
          <button type="button" data-lock="${slot.id}" aria-pressed="false" aria-label="${esc(slot.label)} 잠그기">🔓</button>
        </span>
      </div>
      <p class="gen-value"></p>
    </article>`;
}

function renderGeneratorSlots() {
  els.genNames.innerHTML = GEN_NAME_SLOTS.map(slotMarkup).join("");
  els.genSlots.innerHTML = GEN_GRID_SLOTS.map(slotMarkup).join("");
  GEN_ORDER.forEach((id) => paintSlot(id));
  syncAvatar();
  renderLiveCaption();
}

function syncAvatar() {
  if (!window.OstraAvatar3D || !gen.values.hair) return;
  OstraAvatar3D.update({
    hair: gen.values.hair,
    eyes: gen.values.eyes,
    impression: gen.values.impression,
    height: gen.values.height,
  }, { pop: !reduceMotion });
}

function fullName() {
  const value = gen.values;
  if (gen.middleOn && value.middle) return `${value.first} ${value.middle} ${value.last}`;
  return `${value.first} ${value.last}`;
}

function renderLiveCaption() {
  if (!els.genLiveName || !gen.values.first) return;
  els.genLiveName.textContent = fullName();
  els.genLiveMeta.textContent = `${gen.values.age}세 · ${gen.values.height}cm · ${heightBand(gen.values.height)}`;
}

function personaText() {
  const value = gen.values;
  return [
    `[이름] ${fullName()} (여성 / ${value.age}세)`,
    `[외형] ${value.height}cm, ${value.build}. ${value.hair.name} 머리에 ${value.eyes.name} 눈, ${value.impression}.`,
    `[배경] ${value.house}. 현재 오스트라 제국 수도 코흐베리아에서 활동 중.`,
    `[능력] ${value.talent1}, ${value.talent2}`,
    `[약점] ${value.flaw}`,
  ].join("\n");
}

function commitPersona() {
  if (!gen.values.first || !els.genOutput) return;
  els.genOutput.value = personaText();
  const sheet = document.querySelector(".gen-sheet");
  if (!sheet) return;
  sheet.classList.remove("is-flash");
  void sheet.offsetWidth;
  sheet.classList.add("is-flash");
}

function showGenToast(message) {
  if (!els.genToast) return;
  els.genToast.hidden = false;
  els.genToast.textContent = message;
  window.clearTimeout(gen.toastTimer);
  gen.toastTimer = window.setTimeout(() => {
    els.genToast.hidden = true;
  }, 2200);
}

function copyPersona() {
  const text = els.genOutput.value;
  const done = "복사 완료! 유니챗 페르소나에 붙여넣으세요";
  const fail = "복사하지 못했습니다. 텍스트를 선택한 뒤 직접 복사해 주세요.";
  const fallback = () => {
    els.genOutput.focus();
    els.genOutput.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    showGenToast(ok ? done : fail);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showGenToast(done)).catch(fallback);
    return;
  }
  fallback();
}

function planRoll(ids) {
  const draft = Object.assign({}, gen.values);
  GEN_ORDER.filter((id) => ids.includes(id)).forEach((id) => {
    draft[id] = rollOne(id, draft);
  });
  return draft;
}

function animateSlot(id, next, delay) {
  gen.tokens[id] = (gen.tokens[id] || 0) + 1;
  const token = gen.tokens[id];
  gen.values[id] = next;
  const frames = reduceMotion ? 0 : 5;
  window.setTimeout(() => {
    let frame = 0;
    const tick = () => {
      if (gen.tokens[id] !== token) return;
      if (frame < frames) {
        paintSlot(id, rollOne(id, gen.values));
        frame += 1;
        window.setTimeout(tick, 46);
        return;
      }
      paintSlot(id);
      const valueNode = document.querySelector(`.gen-slot[data-slot="${id}"] .gen-value`);
      if (valueNode && !reduceMotion) {
        valueNode.classList.remove("is-spinning");
        void valueNode.offsetWidth;
        valueNode.classList.add("is-spinning");
      }
    };
    tick();
  }, delay);
}

function rollIds(ids, options = {}) {
  const active = ids.filter((id) => {
    if (gen.locks[id]) return false;
    if (id === "middle" && !gen.middleOn) return false;
    return true;
  });
  const draft = planRoll(active);
  active.forEach((id, index) => animateSlot(id, draft[id], reduceMotion ? 0 : index * 34));
  renderLiveCaption();
  const wait = reduceMotion ? 20 : active.length * 34 + 5 * 46 + 30;
  window.setTimeout(() => {
    syncAvatar();
    if (options.commit) commitPersona();
  }, wait);
}

function rerollOne(id) {
  if (id === "middle" && !gen.middleOn) return;
  const next = rollOne(id, gen.values);
  animateSlot(id, next, 0);
  renderLiveCaption();
  window.setTimeout(() => {
    syncAvatar();
  }, reduceMotion ? 20 : 320);
}

function openGenerator() {
  if (!els.genNames) return;
  if (!gen.booted) {
    gen.booted = true;
    GEN_ORDER.forEach((id) => {
      gen.values[id] = rollOne(id, gen.values);
    });
    renderGeneratorSlots();
    commitPersona();
    return;
  }
  renderLiveCaption();
}

function bindGenerator() {
  els.genNames = document.getElementById("gen-names");
  els.genSlots = document.getElementById("gen-slots");
  els.genChibi = document.getElementById("gen-chibi");
  els.genOutput = document.getElementById("gen-output");
  els.genLiveName = document.getElementById("gen-live-name");
  els.genLiveMeta = document.getElementById("gen-live-meta");
  els.genToast = document.getElementById("gen-toast");
  if (window.OstraAvatar3D) OstraAvatar3D.mount(els.genChibi);
  const consoleEl = document.getElementById("gen-console");
  if (!consoleEl) return;
  document.getElementById("gen-roll").addEventListener("click", () => rollIds(GEN_ORDER));
  document.getElementById("gen-unlock").addEventListener("click", () => {
    gen.locks = {};
    GEN_ORDER.forEach((id) => paintSlot(id));
  });
  document.getElementById("gen-middle").addEventListener("change", (event) => {
    gen.middleOn = event.target.checked;
    if (gen.middleOn && !gen.values.middle) gen.values.middle = rollOne("middle", gen.values);
    paintSlot("middle");
    renderLiveCaption();
  });
  document.getElementById("gen-commit").addEventListener("click", () => commitPersona());
  document.getElementById("gen-copy").addEventListener("click", () => copyPersona());
  consoleEl.addEventListener("click", (event) => {
    const reroll = event.target.closest("[data-reroll]");
    if (reroll && !reroll.disabled) {
      rerollOne(reroll.dataset.reroll);
      return;
    }
    const lock = event.target.closest("[data-lock]");
    if (lock && !lock.disabled) {
      gen.locks[lock.dataset.lock] = !gen.locks[lock.dataset.lock];
      paintSlot(lock.dataset.lock);
    }
  });
}

function registerTab(tab) {
  if (!tab || !tab.id || TABS.some((item) => item.id === tab.id)) return;
  TABS.push(tab);
  renderTabs();
}

function init() {
  els.splash = document.getElementById("splash");
  els.enter = document.getElementById("enter");
  els.shell = document.getElementById("shell");
  els.home = document.getElementById("home");
  els.tabs = document.getElementById("tabs");
  els.bgm = document.getElementById("bgm");
  els.filters = document.getElementById("filters");
  els.grid = document.getElementById("char-grid");
  els.count = document.getElementById("char-count");
  els.months = document.getElementById("month-grid");
  els.detail = document.getElementById("month-detail");
  els.modal = document.getElementById("modal");
  els.live = document.getElementById("live");
  els.stage = document.getElementById("stage");

  renderTabs();
  renderFilters();
  renderGrid();
  renderMonths();
  renderDetail();
  bindGenerator();
  audioController.subscribe(updateBgm);
  updateBgm(audioController.getState());

  document.addEventListener("click", onUiClick);
  els.enter.addEventListener("click", enterApp);
  els.home.addEventListener("click", showSplash);
  els.bgm.addEventListener("click", () => audioController.toggleMute());
  els.tabs.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-tab]");
    if (tab) setTab(tab.dataset.tab);
  });
  els.filters.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-stratum]");
    if (chip) setStratum(chip.dataset.stratum);
  });
  els.grid.addEventListener("click", (event) => {
    const card = event.target.closest("[data-char]");
    if (card) openCharacter(card.dataset.char, "filter");
  });
  els.months.addEventListener("click", (event) => {
    const month = event.target.closest("[data-month]");
    if (month) setMonth(month.dataset.month);
  });
  els.detail.addEventListener("click", (event) => {
    const person = event.target.closest("[data-char]");
    if (person) openCharacter(person.dataset.char, "all");
  });
  els.modal.addEventListener("click", (event) => {
    if (event.target.closest("[data-close]")) {
      closeModal();
      return;
    }
    const step = event.target.closest("[data-step]");
    if (step) {
      stepCharacter(Number(step.dataset.step));
      return;
    }
    const outfit = event.target.closest("[data-outfit]");
    if (outfit) setOutfit(outfit.dataset.outfit);
  });
  document.addEventListener("keydown", (event) => {
    if (!state.characterId) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepCharacter(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepCharacter(-1);
    } else if (event.key === "Tab") {
      trapTab(event);
    }
  });
  window.addEventListener("hashchange", () => {
    if (!state.entered) return;
    const id = location.hash.replace("#", "");
    if (TABS.some((tab) => tab.id === id)) setTab(id, { silent: true });
  });

  window.OstraGuide = { registerTab, openCharacter, setTab, setStratum, setMonth };
}

init();
