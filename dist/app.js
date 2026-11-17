const STORES = [
  { id: "janggeum", name: "장금이네", category: "순대국", emoji: "🍲", tone: "#eadff5", confirmed: true, menus: [
    { id: "sundaeguk", name: "장금이네 순대국", emoji: "🍲", reaction: "국물이 따뜻해서 힘이 나!" }
  ]},
  { id: "terirose", name: "테리로제", category: "로제 파스타", emoji: "🍝", tone: "#f7dfe8", confirmed: true, menus: [
    { id: "rose-pasta", name: "테리로제 로제 파스타", emoji: "🍝", reaction: "분홍빛 소스가 정말 예뻐!" }
  ]},
  { id: "yusin", name: "유신이네", category: "삼겹살", emoji: "🥓", tone: "#f4e3d4", confirmed: true, menus: [
    { id: "samgyeopsal", name: "유신이네 삼겹살", emoji: "🥓", reaction: "든든해서 모험을 떠날 수 있겠어!" }
  ]},
  { id: "nanuri", name: "나누리", category: "치킨·호프", emoji: "🍗", tone: "#f5e7bd", confirmed: true, menus: [
    { id: "chicken", name: "나누리 치킨", emoji: "🍗", reaction: "같이 먹으니까 더 맛있어!" }
  ]},
  { id: "yangsan", name: "양산골", category: "주점", emoji: "🍚", tone: "#e6edda", confirmed: false, menus: [
    { id: "yangsan-demo", name: "양산골 오늘의 식사 메뉴", emoji: "🍚", reaction: "오늘의 메뉴도 정말 든든해!", provisional: true }
  ]},
  { id: "jjimdak", name: "내가 찜한 닭", category: "닭요리", emoji: "🐔", tone: "#f2dfca", confirmed: false, menus: [
    { id: "chicken-dish-demo", name: "내가 찜한 닭 닭요리", emoji: "🍛", reaction: "달콤짭짤해서 자꾸 생각나!", provisional: true }
  ]}
];

const STORAGE_KEY = "raising-kuo:v1";
const defaultState = {
  exp: 0,
  fullness: 35,
  mood: 62,
  intimacy: 0,
  visits: [],
  inventory: {},
  fed: {},
  pettedToday: null,
  sound: false
};

let state = loadState();
let currentRoute = location.hash.replace("#", "") || "home";
let activeFilter = "all";

const screen = document.querySelector("#screen");
const modalRoot = document.querySelector("#modalRoot");
const toast = document.querySelector("#toast");
const soundButton = document.querySelector("#soundButton");

function loadState() {
  try {
    return { ...defaultState, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function todayKey() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
}

function uniqueVisitedIds() {
  return [...new Set(state.visits.map(visit => visit.storeId))];
}

function stageInfo() {
  const count = uniqueVisitedIds().length;
  if (count >= 6) return { level: 4, name: "한신꿈길 지킴이", next: 6, outfit: "crown" };
  if (count >= 4) return { level: 3, name: "맛길 친구", next: 6, outfit: "scarf" };
  if (count >= 2) return { level: 2, name: "동네 탐험가", next: 4, outfit: "bag" };
  return { level: 1, name: "처음 만난 쿠오", next: 2, outfit: "none" };
}

function kuoSvg(compact = false) {
  const stage = stageInfo();
  const accessory = stage.outfit === "crown"
    ? '<path d="M101 37 116 13l16 24 23-15 6 32H96z" fill="#f3c95d" stroke="#292633" stroke-width="4" stroke-linejoin="round"/>'
    : stage.outfit === "scarf"
      ? '<path d="M84 164c23 13 52 13 75 0l4 17c-27 13-56 13-83 0z" fill="#ef9fc2" stroke="#292633" stroke-width="4"/><path d="M148 178l20 50-20-9-10 12-3-49z" fill="#ef9fc2" stroke="#292633" stroke-width="4"/>'
      : stage.outfit === "bag"
        ? '<path d="M68 165c-19 5-28 24-21 43l21-4z" fill="#f3c95d" stroke="#292633" stroke-width="4"/><path d="M61 169c8 3 17 3 25 0" fill="none" stroke="#292633" stroke-width="4"/>'
        : "";
  return `<svg viewBox="0 0 230 275" role="img" aria-label="보라색 공룡 캐릭터 쿠오">
    ${accessory}
    <path d="M155 51c11-25 29-34 43-26l-2 33c18-9 31-4 35 8 4 13-8 25-29 29 22 5 30 17 24 29-6 12-21 14-38 4 16 13 18 27 8 36-9 9-23 5-35-8" fill="#5d438f" stroke="#292633" stroke-width="5" stroke-linejoin="round"/>
    <path d="M166 186c25 17 48 38 58 63-25 7-51-1-70-18" fill="#8872b7" stroke="#292633" stroke-width="5" stroke-linejoin="round"/>
    <path d="M62 218c-18 7-29 4-31-7-1-9 5-14 15-15-14-6-17-17-10-25 7-7 15-5 24 0" fill="#fffdf8" stroke="#292633" stroke-width="5" stroke-linecap="round"/>
    <path d="M176 214c16 8 25 6 28-3 3-9-3-15-13-17 13-4 17-14 11-22-6-8-15-7-25-1" fill="#fffdf8" stroke="#292633" stroke-width="5" stroke-linecap="round"/>
    <path d="M67 66c6-26 28-43 57-44 34-2 60 17 65 48 3 18-1 34-9 48 7 21 7 54 2 86-3 17-13 26-28 25-8 12-21 17-34 6-13 10-27 6-34-6-17 2-27-8-28-25-3-31-4-65 3-86-5-16-2-36 6-52z" fill="#a998d0" stroke="#292633" stroke-width="5"/>
    <path d="M61 113c-6 18-6 47-2 76 16 8 39 11 62 11s45-3 61-11c3-31 2-58-3-76-17 8-35 11-58 11s-43-4-60-11z" fill="#55437e" stroke="#292633" stroke-width="5"/>
    <path d="M58 179c34 10 89 11 125 0v15c-34 12-91 12-125 0z" fill="#fffdf8" stroke="#292633" stroke-width="4"/>
    <path d="M72 77c10-16 31-25 50-25 21 0 41 9 50 25 4 8 4 20-2 26-12 13-30 14-48 11-20 4-39 1-50-11-7-7-6-19 0-26z" fill="#fffdf8"/>
    <ellipse cx="77" cy="100" rx="15" ry="8" fill="#efafd0" opacity=".75"/><ellipse cx="166" cy="100" rx="15" ry="8" fill="#efafd0" opacity=".75"/>
    <ellipse cx="104" cy="86" rx="6" ry="8" fill="#292633"/><ellipse cx="139" cy="86" rx="6" ry="8" fill="#292633"/>
    <path d="M116 95c3 3 8 3 11 0M112 108c6 4 14 4 20 0" fill="none" stroke="#292633" stroke-width="3" stroke-linecap="round"/>
    <text x="140" y="162" fill="#fffdf8" stroke="#292633" stroke-width="1.4" font-family="Arial, sans-serif" font-weight="900" font-size="33">H</text>
    <circle cx="115" cy="145" r="2.8" fill="#f3c95d"/><circle cx="115" cy="164" r="2.8" fill="#f3c95d"/>
    <path d="M106 48c5-5 7-13 5-20 6 3 13 3 19 0-2 7 0 14 6 19" fill="none" stroke="#fffdf8" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}

function dailyWish() {
  const index = Math.abs(new Date().getDate()) % STORES.length;
  const store = STORES[index];
  return { store, text: `오늘은 ${store.category}${store.category.endsWith("국") ? "이" : "가"} 생각나!` };
}

function inventoryCount() {
  return Object.values(state.inventory).reduce((sum, count) => sum + count, 0);
}

function statusChip(label, value, percentage) {
  return `<div class="status-chip"><span>${label}</span><strong>${value}</strong><div class="progress"><i style="width:${Math.min(100, percentage)}%"></i></div></div>`;
}

function renderHome() {
  const stage = stageInfo();
  const wish = dailyWish();
  const nextProgress = stage.level === 4 ? 100 : (uniqueVisitedIds().length / stage.next) * 100;
  screen.innerHTML = `<section class="page-enter">
    <div class="status-row">
      ${statusChip("포만감", `${state.fullness}%`, state.fullness)}
      ${statusChip("기분", `${state.mood}%`, state.mood)}
      ${statusChip("성장", `Lv.${stage.level}`, nextProgress)}
    </div>
    <div class="kuo-stage">
      <div class="speech" id="kuoSpeech">${wish.text}</div>
      <div class="kuo-wrap" id="kuoCharacter" tabindex="0" role="button" aria-label="쿠오 쓰다듬기">${kuoSvg()}</div>
      <span class="stage-label">${stage.name}</span>
    </div>
    <div class="action-row">
      <button class="primary-button" id="feedButton" type="button">🍽️ 음식 먹이기 · ${inventoryCount()}</button>
      <button class="secondary-button" id="visitButton" type="button">⌁ 방문 인증</button>
    </div>
    <div class="section-head"><h2>오늘 쿠오의 추천</h2><button class="text-button" data-go="stores">전체 보기</button></div>
    <article class="recommend-card">
      <div class="food-orb" style="background:${wish.store.tone}">${wish.store.emoji}</div>
      <div><h3>${wish.store.name}</h3><p>${wish.store.category} · ${isVisited(wish.store.id) ? "다시 만나기" : "아직 안 가본 곳"}</p></div>
      <button class="small-button" data-visit="${wish.store.id}">방문</button>
    </article>
  </section>`;

  document.querySelector("#feedButton").addEventListener("click", openFeedPicker);
  document.querySelector("#visitButton").addEventListener("click", () => navigate("stores"));
  const kuo = document.querySelector("#kuoCharacter");
  kuo.addEventListener("click", petKuo);
  kuo.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") petKuo(); });
  bindSharedActions();
}

function renderStores() {
  const visited = uniqueVisitedIds();
  const filtered = STORES.filter(store => activeFilter === "all" || (activeFilter === "new" && !visited.includes(store.id)) || (activeFilter === "visited" && visited.includes(store.id)));
  screen.innerHTML = `<section class="page-enter">
    <p class="eyebrow">RESTAURANT WALK</p>
    <h1 class="page-title">쿠오와 걷는 꿈길</h1>
    <p class="page-copy">식당에 도착해 방문을 인증하고, 그곳에서 먹은 메뉴를 쿠오와 나눠 보세요.</p>
    <div class="filter-row" role="group" aria-label="식당 필터">
      ${[["all","전체"],["new","처음 가는 곳"],["visited","다녀온 곳"]].map(([id,label]) => `<button class="filter-chip ${activeFilter === id ? "is-active" : ""}" data-filter="${id}">${label}</button>`).join("")}
    </div>
    <div class="store-list">
      ${filtered.map(store => `<article class="store-card">
        <div class="store-top">
          <div class="food-orb" style="background:${store.tone}">${store.emoji}</div>
          <div class="store-meta"><h3>${store.name}</h3><p>${store.category} · 한신대 꿈길</p><span class="tag ${store.confirmed ? "" : "provisional"}">${store.confirmed ? "메뉴 확인됨" : "메뉴 확인 필요"}</span></div>
          ${visited.includes(store.id) ? '<span class="visited-mark" aria-label="방문 완료">✓</span>' : ""}
        </div>
        <div class="store-actions">
          <button class="small-button ghost" data-detail="${store.id}">메뉴 보기</button>
          <button class="small-button" data-visit="${store.id}">방문 인증</button>
        </div>
      </article>`).join("") || '<div class="empty-card">조건에 맞는 식당이 없어요.</div>'}
    </div>
  </section>`;
  document.querySelectorAll("[data-filter]").forEach(button => button.addEventListener("click", () => { activeFilter = button.dataset.filter; renderStores(); }));
  bindSharedActions();
}

function renderMissions() {
  const unique = uniqueVisitedIds().length;
  const fedTotal = Object.values(state.fed).reduce((sum, count) => sum + count, 0);
  const missions = [
    { icon: "🗺️", title: "서로 다른 식당 3곳 방문", copy: "새로운 꿈길을 발견해요", value: Math.min(unique, 3), target: 3 },
    { icon: "🍽️", title: "쿠오에게 음식 3번 먹이기", copy: "함께 먹은 기억을 만들어요", value: Math.min(fedTotal, 3), target: 3 },
    { icon: "🏅", title: "한신꿈길 완주", copy: "6개 식당을 모두 만나 보세요", value: unique, target: 6 }
  ];
  screen.innerHTML = `<section class="page-enter">
    <p class="eyebrow">WEEKLY ADVENTURE</p><h1 class="page-title">이번 주 미션</h1>
    <p class="page-copy">하루에 다 하지 않아도 괜찮아요. 쿠오와 천천히 꿈길을 걸어 보세요.</p>
    <div class="mission-list">${missions.map(mission => `<article class="mission-card">
      <header><div class="mission-icon">${mission.icon}</div><div><h3>${mission.title}</h3><p>${mission.copy}</p></div></header>
      <div class="mission-progress"><div class="progress"><i style="width:${Math.min(100, mission.value / mission.target * 100)}%"></i></div><strong>${mission.value} / ${mission.target}</strong></div>
    </article>`).join("")}</div>
    <div class="section-head"><h2>추천 코스</h2><span>여러 날에 걸쳐 완주</span></div>
    <article class="mission-card"><header><div class="mission-icon">🌙</div><div><h3>수고했어 코스</h3><p>내가 찜한 닭 → 나누리</p></div></header></article>
    <article class="mission-card" style="margin-top:11px"><header><div class="mission-icon">☀️</div><div><h3>속풀이 코스</h3><p>나누리 → 장금이네</p></div></header></article>
  </section>`;
}

function allMenus() {
  return STORES.flatMap(store => store.menus.map(menu => ({ ...menu, store })));
}

function renderDex() {
  const visited = uniqueVisitedIds();
  const menus = allMenus();
  screen.innerHTML = `<section class="page-enter">
    <p class="eyebrow">KUO'S FOOD LOG</p><h1 class="page-title">함께 먹은 음식</h1>
    <p class="page-copy">식당을 방문해 쿠오에게 먹인 메뉴가 추억 카드로 남아요. ${menus.filter(item => state.fed[item.id]).length}/${menus.length} 수집</p>
    <div class="dex-grid">${menus.map(item => {
      const unlocked = !!state.fed[item.id];
      return `<article class="dex-card ${unlocked ? "" : "is-locked"}">
        ${unlocked ? `<span class="count-badge">${state.fed[item.id]}번</span>` : ""}
        <div class="food-orb" style="background:${item.store.tone}">${unlocked ? item.emoji : "?"}</div>
        <h3>${unlocked ? item.name : item.store.name + "의 음식"}</h3>
        <p>${unlocked ? item.reaction : visited.includes(item.store.id) ? "가방 속 음식을 먹여 보세요" : "방문하면 공개돼요"}</p>
      </article>`;
    }).join("")}</div>
    <div class="dev-actions"><button class="reset-button" id="resetButton">데모 기록 처음부터 시작하기</button></div>
  </section>`;
  document.querySelector("#resetButton").addEventListener("click", resetGame);
}

function render() {
  currentRoute = ["home", "stores", "missions", "dex"].includes(currentRoute) ? currentRoute : "home";
  document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("is-active", button.dataset.route === currentRoute));
  if (currentRoute === "home") renderHome();
  if (currentRoute === "stores") renderStores();
  if (currentRoute === "missions") renderMissions();
  if (currentRoute === "dex") renderDex();
  soundButton.setAttribute("aria-pressed", String(state.sound));
  soundButton.setAttribute("aria-label", state.sound ? "효과음 끄기" : "효과음 켜기");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function navigate(route) {
  currentRoute = route;
  if (location.hash !== `#${route}`) history.pushState(null, "", `#${route}`);
  render();
}

function bindSharedActions() {
  document.querySelectorAll("[data-go]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.go)));
  document.querySelectorAll("[data-visit]").forEach(button => button.addEventListener("click", () => openVisit(button.dataset.visit)));
  document.querySelectorAll("[data-detail]").forEach(button => button.addEventListener("click", () => openStoreDetail(button.dataset.detail)));
}

function isVisited(storeId) {
  return state.visits.some(visit => visit.storeId === storeId);
}

function visitedToday(storeId) {
  return state.visits.some(visit => visit.storeId === storeId && visit.day === todayKey());
}

function openModal(content) {
  modalRoot.innerHTML = `<div class="modal-backdrop" role="presentation"><section class="modal-sheet" role="dialog" aria-modal="true"><div class="grabber"></div>${content}</section></div>`;
  modalRoot.querySelector(".modal-backdrop").addEventListener("click", event => { if (event.target.classList.contains("modal-backdrop")) closeModal(); });
  modalRoot.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", closeModal));
  document.addEventListener("keydown", escapeModal);
}

function closeModal() {
  modalRoot.innerHTML = "";
  document.removeEventListener("keydown", escapeModal);
}

function escapeModal(event) { if (event.key === "Escape") closeModal(); }

function openVisit(storeId) {
  const store = STORES.find(item => item.id === storeId);
  const already = visitedToday(storeId);
  openModal(`<div class="modal-head"><div><h2>${store.name} 방문 인증</h2><p>${store.category} · 오늘의 쿠오 음식 받기</p></div><button class="close-button" data-close aria-label="닫기">×</button></div>
    <div class="demo-notice"><strong>데모 인증</strong><br>현재 버전에서는 버튼으로 QR 스캔을 대신합니다. 실제 출시판에서는 매장에 비치된 서버 검증형 QR만 사용할 수 있어요.</div>
    ${already ? '<div class="empty-card">오늘은 이미 이 식당의 방문 보상을 받았어요.<br>내일 다시 만나요!</div>' : `<button class="primary-button full-button" id="demoScan">⌁ 매장 QR 스캔 완료</button>`}`);
  if (!already) document.querySelector("#demoScan").addEventListener("click", () => openMenuChoice(storeId));
}

function openMenuChoice(storeId) {
  const store = STORES.find(item => item.id === storeId);
  openModal(`<div class="modal-head"><div><h2>오늘 먹은 메뉴는?</h2><p>${store.name}의 음식을 쿠오와 나눠요.</p></div><button class="close-button" data-close aria-label="닫기">×</button></div>
    ${store.confirmed ? "" : '<div class="demo-notice">이 식당의 상세 메뉴는 점주 확인 전입니다. 아래 음식명은 기능 체험용이며 출시 전에 실제 메뉴로 교체해야 합니다.</div>'}
    <div class="menu-list">${store.menus.map(menu => `<button class="menu-option" data-menu="${menu.id}"><span class="food-orb" style="background:${store.tone}">${menu.emoji}</span><span><strong>${menu.name}</strong><small>${menu.provisional ? "데모 메뉴 · 점주 확인 필요" : "쿠오 음식으로 받기"}</small></span></button>`).join("")}</div>`);
  document.querySelectorAll("[data-menu]").forEach(button => button.addEventListener("click", () => completeVisit(storeId, button.dataset.menu)));
}

function completeVisit(storeId, menuId) {
  const firstVisit = !isVisited(storeId);
  state.visits.push({ storeId, menuId, day: todayKey(), at: Date.now() });
  state.inventory[menuId] = (state.inventory[menuId] || 0) + 1;
  state.exp += firstVisit ? 20 : 10;
  state.intimacy = Math.min(100, state.intimacy + (firstVisit ? 10 : 5));
  saveState();
  const item = allMenus().find(menu => menu.id === menuId);
  openModal(`<div class="celebration"><div class="spark">✦</div><p class="eyebrow">VISIT COMPLETE</p><h2 class="page-title">${item.store.name} 도착!</h2><div class="feed-stage"><div class="food-orb" style="background:${item.store.tone}">${item.emoji}</div><h3>${item.name}</h3><p>쿠오 음식 1개와 경험치 ${firstVisit ? 20 : 10}을 받았어요.</p></div><button class="primary-button full-button" id="feedNow">지금 쿠오에게 먹이기</button><button class="secondary-button full-button" style="margin-top:8px" data-close>가방에 보관하기</button></div>`);
  document.querySelector("#feedNow").addEventListener("click", () => feedMenu(menuId));
  playTone(620);
}

function openStoreDetail(storeId) {
  const store = STORES.find(item => item.id === storeId);
  openModal(`<div class="modal-head"><div><p class="eyebrow">${store.category}</p><h2>${store.name}</h2><p>쿠오에게 먹일 수 있는 실제 메뉴</p></div><button class="close-button" data-close aria-label="닫기">×</button></div>
    ${store.confirmed ? "" : '<div class="demo-notice">상세 메뉴 정보는 점주 확인 후 확정됩니다.</div>'}
    <div class="menu-list">${store.menus.map(menu => `<div class="menu-option"><span class="food-orb" style="background:${store.tone}">${menu.emoji}</span><span><strong>${menu.name}</strong><small>${menu.reaction}</small></span></div>`).join("")}</div>
    <button class="primary-button full-button" id="detailVisit">이 식당 방문 인증하기</button>`);
  document.querySelector("#detailVisit").addEventListener("click", () => openVisit(storeId));
}

function openFeedPicker() {
  const foods = allMenus().filter(item => (state.inventory[item.id] || 0) > 0);
  openModal(`<div class="modal-head"><div><h2>무엇을 먹일까요?</h2><p>직접 방문해서 가져온 음식이에요.</p></div><button class="close-button" data-close aria-label="닫기">×</button></div>
    ${foods.length ? `<div class="menu-list">${foods.map(item => `<button class="menu-option" data-feed="${item.id}"><span class="food-orb" style="background:${item.store.tone}">${item.emoji}</span><span><strong>${item.name}</strong><small>${state.inventory[item.id]}개 보유 · ${item.store.name}</small></span></button>`).join("")}</div>` : '<div class="empty-card">아직 가방에 음식이 없어요.<br>꿈길의 식당을 방문하면 음식을 받을 수 있어요!</div><button class="primary-button full-button" id="goStores" style="margin-top:12px">식당 보러 가기</button>'}`);
  document.querySelectorAll("[data-feed]").forEach(button => button.addEventListener("click", () => feedMenu(button.dataset.feed)));
  document.querySelector("#goStores")?.addEventListener("click", () => { closeModal(); navigate("stores"); });
}

function feedMenu(menuId) {
  if (!state.inventory[menuId]) return;
  const item = allMenus().find(menu => menu.id === menuId);
  state.inventory[menuId] -= 1;
  state.fed[menuId] = (state.fed[menuId] || 0) + 1;
  state.fullness = Math.min(100, state.fullness + 24);
  state.mood = Math.min(100, state.mood + 12);
  state.intimacy = Math.min(100, state.intimacy + 8);
  saveState();
  openModal(`<div class="feed-stage"><div class="feed-kuo kuo-wrap is-eating">${kuoSvg(true)}</div><div class="food-orb" style="background:${item.store.tone}">${item.emoji}</div><h3>${item.reaction}</h3><p>${item.name}을(를) 맛있게 먹었어요.<br>포만감 +24 · 친밀도 +8</p><button class="primary-button full-button" id="feedDone">쿠오와 하이파이브!</button></div>`);
  document.querySelector("#feedDone").addEventListener("click", () => { closeModal(); navigate("home"); showToast("음식 도감에 새로운 추억이 기록됐어요 ✦"); });
  playTone(760);
}

function petKuo() {
  const kuo = document.querySelector("#kuoCharacter");
  kuo?.classList.remove("is-happy");
  requestAnimationFrame(() => kuo?.classList.add("is-happy"));
  const firstToday = state.pettedToday !== todayKey();
  if (firstToday) {
    state.pettedToday = todayKey();
    state.mood = Math.min(100, state.mood + 8);
    state.intimacy = Math.min(100, state.intimacy + 2);
    saveState();
  }
  const speech = document.querySelector("#kuoSpeech");
  if (speech) speech.textContent = firstToday ? "헤헤, 오늘도 만나서 반가워!" : "간지러워! 그래도 좋아!";
  playTone(520);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function playTone(frequency) {
  if (!state.sound) return;
  try {
    const context = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    oscillator.type = "sine";
    gain.gain.setValueAtTime(.06, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .18);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(); oscillator.stop(context.currentTime + .18);
  } catch { /* Audio is optional. */ }
}

function resetGame() {
  if (!confirm("쿠오의 방문·성장·도감 기록을 모두 지울까요?")) return;
  state = { ...defaultState };
  saveState();
  navigate("home");
  showToast("새로운 꿈길 모험을 시작해요!");
}

document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => navigate(button.dataset.route)));
soundButton.addEventListener("click", () => { state.sound = !state.sound; saveState(); render(); showToast(state.sound ? "효과음을 켰어요" : "효과음을 껐어요"); });
window.addEventListener("hashchange", () => { currentRoute = location.hash.replace("#", "") || "home"; render(); });
render();
