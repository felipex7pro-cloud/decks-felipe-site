let allCards = [];
let mainDeck = [];
let extraDeck = [];
let activeModalCard = null;
let selectedGuideId = "dark-magician";

const STORAGE_KEY = "decks_felipe_saved_v1";

const DECK_GUIDES = [
  {
    id: "dark-magician",
    name: "Mago Negro (Controle / Combo)",
    tag: "Clássico",
    note: "Foco em invocar Mago Negro rápido, ativar Círculo Mágico Negro e proteger com Alma Eterna / Navegação do Mago.",
    cards: [
      { name: "Mago Negro", qty: 3, role: "Core" },
      { name: "Maga da Ilusão Aprendiz", qty: 2, role: "Core" },
      { name: "Mago da Ilusão Negra", qty: 2, role: "Core" },
      { name: "Círculo Mágico Negro", qty: 3, role: "Core" },
      { name: "Navegação do Mago", qty: 2, role: "Core" },
      { name: "Alma Eterna", qty: 2, role: "Core" },
      { name: "Segredos da Magia Negra", qty: 2, role: "Suporte" },
      { name: "Véu do Mago Negro", qty: 1, role: "Suporte" },
      { name: "Tufão Espacial Místico", qty: 2, role: "Staple" },
      { name: "Livro da Lua", qty: 2, role: "Staple" }
    ]
  },
  {
    id: "fast-combo",
    name: "Combo Rápido (Explosão / OTK)",
    tag: "Combo Rápido",
    note: "Busca peças de fusão, busca de campo e compra extra para abrir jogadas em 1 turno.",
    cards: [
      { name: "Stratos, o Herói do Elemento", qty: 2, role: "Core" },
      { name: "EN - Engajar Neo Espaço", qty: 2, role: "Core" },
      { name: "Fusão Neos", qty: 2, role: "Core" },
      { name: "Polimerização", qty: 2, role: "Core" },
      { name: "Arte do Invocador", qty: 2, role: "Consistência" },
      { name: "Mudar a Máscara", qty: 2, role: "Combo" },
      { name: "Tufão Espacial Místico", qty: 2, role: "Staple" },
      { name: "Livro da Lua", qty: 2, role: "Staple" },
      { name: "Mestre Nova, o Herói do Elemento", qty: 1, role: "Extra" },
      { name: "Neos Brilhante, o Herói do Elemento", qty: 1, role: "Extra" }
    ]
  },
  {
    id: "all-fast-combo",
    name: "Tudo Combo Rápido (Engine Máxima)",
    tag: "Tudo Combo Rápido",
    note: "Versão agressiva empilhando motores de compra, recarga e fusão para máxima pressão inicial.",
    cards: [
      { name: "Stratos, o Herói do Elemento", qty: 3, role: "Core" },
      { name: "Soldado Líquido, o Herói do Elemento", qty: 2, role: "Core" },
      { name: "EN - Engajar Neo Espaço", qty: 3, role: "Core" },
      { name: "Contato Instantâneo", qty: 2, role: "Combo" },
      { name: "Fusão Miraculosa", qty: 2, role: "Combo" },
      { name: "Recuperação de Fusão", qty: 2, role: "Recarga" },
      { name: "Dododocomprar", qty: 2, role: "Compra" },
      { name: "Força da União", qty: 2, role: "OTK" },
      { name: "Grande Tornado, o Herói do Elemento", qty: 1, role: "Extra" },
      { name: "Mago Quinteto", qty: 1, role: "Extra" }
    ]
  },
  {
    id: "all-meta",
    name: "Tudo Meta (Staples & Consistência)",
    tag: "Tudo Meta",
    note: "Base competitiva priorizando interações, remoção de backrow, proteção e peças de alto impacto.",
    cards: [
      { name: "Livro da Lua", qty: 3, role: "Staple" },
      { name: "Tufão Espacial Místico", qty: 3, role: "Staple" },
      { name: "Força do Espelho", qty: 2, role: "Defesa" },
      { name: "Círculo Mágico Negro", qty: 2, role: "Engine" },
      { name: "Navegação do Mago", qty: 2, role: "Engine" },
      { name: "A Pedra Negra das Lendas", qty: 2, role: "Engine" },
      { name: "Espírito de Olhos Vermelhos", qty: 2, role: "Engine" },
      { name: "Número 39: Utopia", qty: 1, role: "Extra" },
      { name: "Número C39: Raio Utopia", qty: 1, role: "Extra" },
      { name: "Mago de Ébano da Ilusão", qty: 1, role: "Extra" }
    ]
  },
  {
    id: "blue-eyes",
    name: "Olhos Azuis (Dragões / Beatdown)",
    tag: "Clássico",
    note: "Pressão com monstros de 3000 ATK, acesso rápido ao cemitério e fusões de alto impacto.",
    cards: [
      { name: "Dragão Branco de Olhos Azuis", qty: 3, role: "Core" },
      { name: "Dragão Sólido de Olhos Azuis", qty: 2, role: "Core" },
      { name: "Sábio com Azul nos Olhos", qty: 2, role: "Busca" },
      { name: "Mestre com Azul nos Olhos", qty: 2, role: "Recarga" },
      { name: "Fusão Definitiva", qty: 2, role: "Core" },
      { name: "Livro da Lua", qty: 2, role: "Staple" },
      { name: "Tufão Espacial Místico", qty: 2, role: "Staple" }
    ]
  }
];

const cardList = document.getElementById("cardList");
const cardCount = document.getElementById("cardCount");
const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const coreFilter = document.getElementById("coreFilter");
const banFilter = document.getElementById("banFilter");

const mainDeckGrid = document.getElementById("mainDeckGrid");
const extraDeckGrid = document.getElementById("extraDeckGrid");
const banlistAlert = document.getElementById("banlistAlert");
const deckNameInput = document.getElementById("deckNameInput");

const modal = document.getElementById("cardModal");
const modalBackdrop = document.getElementById("modalBackdrop");
const closeModal = document.getElementById("closeModal");
const modalAddBtn = document.getElementById("modalAddBtn");
const toastEl = document.getElementById("toast");

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
  });
});

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toastEl.classList.add("hidden"), 2200);
}

function isExtraDeckCard(card) {
  const t = (card.type || "").toLowerCase();
  return t.includes("fusão") || t.includes("fusion") || t.includes("sincro") || t.includes("synchro") || t.includes("xyz") || t.includes("link");
}

function saveDeckState() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      name: deckNameInput.value,
      main: mainDeck,
      extra: extraDeck
    })
  );
}

function loadDeckState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    deckNameInput.value = saved.name || "Meu Deck Principal";
    mainDeck = Array.isArray(saved.main) ? saved.main : [];
    extraDeck = Array.isArray(saved.extra) ? saved.extra : [];
  } catch (e) {}
}

async function loadCards() {
  try {
    const res = await fetch("cards.json");
    allCards = await res.json();
    loadDeckState();
    renderCatalog(allCards);
    renderDeck();
    renderGuides();
    updateCalculator();
  } catch (err) {
    cardList.innerHTML = "<p>Erro ao carregar cards.json.</p>";
  }
}

function normalizeName(str) {
  return (str || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

function findCatalogCardByName(name) {
  const target = normalizeName(name);
  return allCards.find((c) => normalizeName(c.name_pt) === target || normalizeName(c.name_pt).includes(target));
}

function renderCatalog(cards) {
  cardList.innerHTML = "";
  cardCount.textContent = `${cards.length} carta(s) encontrada(s)`;

  cards.forEach((card) => {
    const coreLabel = card.is_core ? "CORE" : "Suporte";
    const coreClass = card.is_core ? "core-yes" : "core-no";

    const row = document.createElement("article");
    row.className = "card-row";
    row.innerHTML = `
      <img class="card-thumb" src="${card.image}" alt="${card.name_pt}" loading="lazy" />
      <div class="card-summary">
        <h3>${card.name_pt}</h3>
        <p class="card-meta">${card.type} • ${card.stats}</p>
        <div class="badges">
          <span class="badge ${coreClass}">${coreLabel}</span>
          <span class="badge ban-badge">${card.banlist}</span>
        </div>
        <p class="card-effect-short">${card.effect}</p>
        <div class="card-actions">
          <button class="btn-primary btn-small btn-add">+ Add ao Deck</button>
          <button class="btn-secondary btn-small btn-zoom">Zoom</button>
        </div>
      </div>
    `;

    row.querySelector(".card-thumb").addEventListener("click", () => openModal(card));
    row.querySelector(".btn-zoom").addEventListener("click", () => openModal(card));
    row.querySelector(".btn-add").addEventListener("click", () => addToDeck(card));
    cardList.appendChild(row);
  });
}

function filterCards() {
  const query = searchInput.value.toLowerCase();
  const type = typeFilter.value;
  const core = coreFilter.value;
  const ban = banFilter.value;

  const filtered = allCards.filter((c) => {
    const matchName =
      c.name_pt.toLowerCase().includes(query) ||
      c.name_en.toLowerCase().includes(query);
    const matchType = type === "all" || (c.type || "").includes(type);
    const matchCore = core === "all" || String(c.is_core) === core;
    const matchBan = ban === "all" || c.banlist === ban;
    return matchName && matchType && matchCore && matchBan;
  });

  renderCatalog(filtered);
}

function addToDeck(card, silent = false) {
  const target = isExtraDeckCard(card) ? extraDeck : mainDeck;
  const limit = isExtraDeckCard(card) ? 8 : 30;
  const label = isExtraDeckCard(card) ? "Extra Deck" : "Main Deck";

  if (target.length >= limit) {
    if (!silent) showToast(`${label} cheio (${limit} cartas)!`);
    return false;
  }

  const copies = target.filter((c) => c.id === card.id).length;
  if (copies >= 3) {
    if (!silent) showToast("Máximo de 3 cópias por carta!");
    return false;
  }

  target.push(card);
  saveDeckState();
  renderDeck();
  if (!silent) showToast(`+1 ${card.name_pt} no ${label}`);
  return true;
}

function removeOneFromDeck(cardId, isExtra) {
  const target = isExtra ? extraDeck : mainDeck;
  const idx = target.findIndex((c) => c.id === cardId);
  if (idx !== -1) {
    const removed = target.splice(idx, 1)[0];
    saveDeckState();
    renderDeck();
    showToast(`-1 ${removed.name_pt}`);
  }
}

function groupById(list) {
  const map = new Map();
  list.forEach((c) => {
    if (!map.has(c.id)) map.set(c.id, { card: c, qty: 0 });
    map.get(c.id).qty++;
  });
  return Array.from(map.values());
}

function renderDeckGrid(container, list, isExtra) {
  container.innerHTML = "";
  if (list.length === 0) {
    container.innerHTML = `<p class="empty-msg">Nenhuma carta no ${isExtra ? "Extra" : "Main"} Deck ainda.</p>`;
    return;
  }

  groupById(list).forEach(({ card, qty }) => {
    const el = document.createElement("div");
    el.className = "deck-card";
    el.title = "Toque para remover 1 cópia";
    el.innerHTML = `
      <img src="${card.image}" alt="${card.name_pt}" />
      <span class="qty-badge">x${qty}</span>
    `;
    el.addEventListener("click", () => removeOneFromDeck(card.id, isExtra));
    container.appendChild(el);
  });
}

function renderDeck() {
  renderDeckGrid(mainDeckGrid, mainDeck, false);
  renderDeckGrid(extraDeckGrid, extraDeck, true);

  const monsterCount = mainDeck.filter((c) => (c.type || "").includes("Monstro")).length;
  const spellCount = mainDeck.filter((c) => (c.type || "").includes("Magia")).length;
  const trapCount = mainDeck.filter((c) => (c.type || "").includes("Armadilha")).length;

  document.getElementById("statMain").textContent = mainDeck.length;
  document.getElementById("statExtra").textContent = extraDeck.length;
  document.getElementById("statMonster").textContent = monsterCount;
  document.getElementById("statSpell").textContent = spellCount;
  document.getElementById("statTrap").textContent = trapCount;

  document.getElementById("miniMainCount").textContent = `Main: ${mainDeck.length}/30`;
  document.getElementById("miniExtraCount").textContent = `Extra: ${extraDeck.length}/8`;
  document.getElementById("tabDeckCount").textContent = mainDeck.length + extraDeck.length;

  if (mainDeck.length >= 20 && mainDeck.length <= 30) {
    document.getElementById("calcDeckSize").value = mainDeck.length;
    updateCalculator();
  }

  const combined = [...mainDeck, ...extraDeck];
  const ban1 = combined.filter((c) => c.banlist === "Limitada (1)").length;
  const ban2 = combined.filter((c) => c.banlist === "Semi-Limitada (2)").length;
  const ban0 = combined.filter((c) => c.banlist === "Proibida (0)").length;

  const warnings = [];
  if (ban0 > 0) warnings.push(`${ban0} carta(s) Proibida(s)`);
  if (ban1 > 1) warnings.push(`Excesso de Limitada (1): ${ban1}/1`);
  if (ban2 > 2) warnings.push(`Excesso de Semi-Limitada (2): ${ban2}/2`);

  if (warnings.length > 0) {
    banlistAlert.textContent = "Atenção (Banlist Duel Links): " + warnings.join(" • ");
    banlistAlert.classList.remove("hidden");
  } else {
    banlistAlert.classList.add("hidden");
  }
}

function renderGuides() {
  const pillsEl = document.getElementById("guidePills");
  pillsEl.innerHTML = "";

  DECK_GUIDES.forEach((guide) => {
    const btn = document.createElement("button");
    btn.className = `guide-pill ${guide.id === selectedGuideId ? "active" : ""}`;
    btn.textContent = `${guide.name} • ${guide.tag}`;
    btn.addEventListener("click", () => {
      selectedGuideId = guide.id;
      renderGuides();
    });
    pillsEl.appendChild(btn);
  });

  const current = DECK_GUIDES.find((g) => g.id === selectedGuideId) || DECK_GUIDES[0];
  document.getElementById("guideStrategyNote").textContent = current.note;

  const ownedEl = document.getElementById("guideOwnedList");
  const missingEl = document.getElementById("guideMissingList");
  ownedEl.innerHTML = "";
  missingEl.innerHTML = "";

  let totalNeeded = 0;
  let totalOwned = 0;

  current.cards.forEach((item) => {
    totalNeeded += item.qty;
    const found = findCatalogCardByName(item.name);
    const ownedQty = found ? item.qty : 0;
    totalOwned += ownedQty;

    const row = document.createElement("div");
    row.className = `guide-item ${found ? "owned" : "missing"}`;
    row.innerHTML = `
      <div>
        <strong>${item.qty}x ${item.name}</strong>
        <small>${item.role} • ${found ? "Disponível no catálogo" : "Falta no catálogo"}</small>
      </div>
      <span class="guide-status">${found ? "TENHO" : "FALTA"}</span>
    `;

    if (found) {
      row.addEventListener("click", () => openModal(found));
      ownedEl.appendChild(row);
    } else {
      missingEl.appendChild(row);
    }
  });

  if (!ownedEl.children.length) ownedEl.innerHTML = `<p class="empty-msg">Nenhuma carta deste guia encontrada no catálogo atual.</p>`;
  if (!missingEl.children.length) missingEl.innerHTML = `<p class="empty-msg">Você já tem todas as cartas deste guia!</p>`;

  const missingQty = Math.max(0, totalNeeded - totalOwned);
  const pct = totalNeeded > 0 ? Math.round((totalOwned / totalNeeded) * 100) : 0;

  document.getElementById("guidePercent").textContent = `${pct}%`;
  document.getElementById("guideOwnedCount").textContent = `${totalOwned}/${totalNeeded}`;
  document.getElementById("guideMissingCount").textContent = `${missingQty}`;
  document.getElementById("guideProgressBar").style.width = `${pct}%`;
}

document.getElementById("btnLoadGuideToDeck").addEventListener("click", () => {
  const current = DECK_GUIDES.find((g) => g.id === selectedGuideId) || DECK_GUIDES[0];
  let added = 0;
  current.cards.forEach((item) => {
    const found = findCatalogCardByName(item.name);
    if (found) {
      for (let i = 0; i < item.qty; i++) {
        if (addToDeck(found, true)) added++;
      }
    }
  });
  deckNameInput.value = current.name;
  saveDeckState();
  showToast(`${added} carta(s) disponíveis carregadas em "${current.name}"!`);
});

function combinations(n, k) {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - i + 1)) / i;
  }
  return res;
}

function updateCalculator() {
  const N = Math.max(1, parseInt(document.getElementById("calcDeckSize").value, 10) || 20);
  const K = Math.min(N, Math.max(0, parseInt(document.getElementById("calcCopies").value, 10) || 1));
  const n = parseInt(document.getElementById("calcDrawCount").value, 10) || 4;

  const total = combinations(N, n);
  const miss = combinations(N - K, n);
  const prob = total > 0 ? ((1 - miss / total) * 100) : 0;
  document.getElementById("calcProbability").textContent = `${prob.toFixed(2)}%`;
}

function drawTestHand(count) {
  const grid = document.getElementById("testHandGrid");
  const info = document.getElementById("handInfo");
  grid.innerHTML = "";

  if (mainDeck.length < count) {
    info.textContent = `Adicione pelo menos ${count} cartas ao Main Deck para simular a mão inicial.`;
    return;
  }

  const shuffled = [...mainDeck].sort(() => Math.random() - 0.5);
  const hand = shuffled.slice(0, count);
  info.textContent = `Mão sorteada (${count} cartas de ${mainDeck.length}):`;

  hand.forEach((card) => {
    const el = document.createElement("div");
    el.className = "deck-card";
    el.innerHTML = `<img src="${card.image}" alt="${card.name_pt}" />`;
    el.addEventListener("click", () => openModal(card));
    grid.appendChild(el);
  });
}

document.getElementById("btnExportDeck").addEventListener("click", () => {
  const title = deckNameInput.value || "Meu Deck";
  const mainLines = groupById(mainDeck).map((g) => `${g.qty}x ${g.card.name_pt}`);
  const extraLines = groupById(extraDeck).map((g) => `${g.qty}x ${g.card.name_pt}`);
  const text = `${title}\n\nMain Deck (${mainDeck.length}):\n${mainLines.join("\n")}\n\nExtra Deck (${extraDeck.length}):\n${extraLines.join("\n")}`;

  navigator.clipboard.writeText(text).then(() => {
    showToast("Lista do deck copiada!");
  }).catch(() => {
    showToast("Não foi possível copiar.");
  });
});

document.getElementById("btnClearDeck").addEventListener("click", () => {
  if (confirm("Limpar todo o deck atual?")) {
    mainDeck = [];
    extraDeck = [];
    saveDeckState();
    renderDeck();
    showToast("Deck limpo.");
  }
});

function openModal(card) {
  activeModalCard = card;
  document.getElementById("modalImage").src = card.image;
  document.getElementById("modalTitle").textContent = card.name_pt;
  document.getElementById("modalEnName").textContent = card.name_en;

  const modalCore = document.getElementById("modalCore");
  modalCore.textContent = card.is_core ? "CORE DO DECK" : "Suporte";
  modalCore.className = `badge ${card.is_core ? "core-yes" : "core-no"}`;

  document.getElementById("modalType").textContent = card.type;
  document.getElementById("modalBan").textContent = `Banlist: ${card.banlist}`;
  document.getElementById("modalDeck").textContent = `Deck: ${card.deck}`;
  document.getElementById("modalStats").textContent = card.stats;
  document.getElementById("modalEffect").textContent = card.effect;

  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
}

function hideModal() {
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
  activeModalCard = null;
}

modalAddBtn.addEventListener("click", () => {
  if (activeModalCard) addToDeck(activeModalCard);
});

searchInput.addEventListener("input", filterCards);
typeFilter.addEventListener("change", filterCards);
coreFilter.addEventListener("change", filterCards);
banFilter.addEventListener("change", filterCards);
deckNameInput.addEventListener("input", saveDeckState);

document.getElementById("calcDeckSize").addEventListener("input", updateCalculator);
document.getElementById("calcCopies").addEventListener("input", updateCalculator);
document.getElementById("calcDrawCount").addEventListener("change", updateCalculator);
document.getElementById("btnDraw4").addEventListener("click", () => drawTestHand(4));
document.getElementById("btnDraw5").addEventListener("click", () => drawTestHand(5));

closeModal.addEventListener("click", hideModal);
modalBackdrop.addEventListener("click", hideModal);

loadCards();
