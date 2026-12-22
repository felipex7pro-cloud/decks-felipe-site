let allCards = [];
let mainDeck = [];
let extraDeck = [];
let activeModalCard = null;

const THEME_KEY = "decks_felipe_theme_v1";
const QTY_STORAGE_KEY = "decks_felipe_qty_v1";
let ownedQtyOverrides = {};

function loadOwnedQtyOverrides() {
  try {
    const raw = localStorage.getItem(QTY_STORAGE_KEY);
    ownedQtyOverrides = raw ? JSON.parse(raw) : {};
  } catch (e) {
    ownedQtyOverrides = {};
  }
}

function getOwnedQty(card) {
  if (!card || !card.id) return 0;
  if (Object.prototype.hasOwnProperty.call(ownedQtyOverrides, card.id)) {
    return Math.max(0, parseInt(ownedQtyOverrides[card.id], 10) || 0);
  }
  return Math.max(0, parseInt(card.owned_qty, 10) || 1);
}

function setOwnedQty(card, newQty) {
  if (!card || !card.id) return;
  const val = Math.max(0, Math.min(99, parseInt(newQty, 10) || 0));
  ownedQtyOverrides[card.id] = val;
  try {
    localStorage.setItem(QTY_STORAGE_KEY, JSON.stringify(ownedQtyOverrides));
  } catch (e) {}
  filterCards();
  renderGuides();
  if (activeModalCard && activeModalCard.id === card.id) {
    document.getElementById("modalQtyValue").textContent = String(val);
    modalAddBtn.textContent = val > 0 ? "+ Adicionar ao Deck" : "0 cópias marcadas (ajuste acima)";
    modalAddBtn.disabled = val <= 0;
  }
}

function getCategoryMeta(card) {
  const cat = card.category || (isExtraDeckCard(card) ? "extra" : ((card.type || "").toLowerCase().includes("magia") ? "spell" : ((card.type || "").toLowerCase().includes("armadilha") ? "trap" : "monster")));
  const map = {
    monster: { label: "MAIN", cls: "cat-badge-monster" },
    extra:   { label: "EXTRA", cls: "cat-badge-extra" },
    spell:   { label: "MAGIA", cls: "cat-badge-spell" },
    trap:    { label: "ARMADILHA", cls: "cat-badge-trap" },
  };
  return { cat, ...(map[cat] || map.monster) };
}

function applyTheme(theme) {
  const t = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", t);
  const icon = document.getElementById("themeIcon");
  if (icon) icon.textContent = t === "dark" ? "🌙" : "☀️";
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch (e) {}
}

function initTheme() {
  let saved = "light";
  try {
    saved = localStorage.getItem(THEME_KEY) || "light";
  } catch (e) {}
  applyTheme(saved);
  const btn = document.getElementById("themeToggle");
  if (btn) {
    btn.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(cur === "dark" ? "light" : "dark");
    });
  }
}

let selectedGuideId = "dm-fast-combo";

const STORAGE_KEY = "decks_felipe_saved_v1";

const DL_GUIDE_CARD_INFO = {
  "Dark Magician": {
    "id": "46986414",
    "name_pt": "Mago Negro",
    "name_en": "Dark Magician",
    "type": "Monstro / Mago",
    "stats": "Nível 7 | TREVAS | ATK 2500 / DEF 2100",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/46986414.jpg",
    "effect": "O mago definitivo em termos de ataque e defesa.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [],
      "other": [
        "Campanhas Especiais",
        "Packs Especiais de Evento"
      ],
      "fastest_tip": "Você já tem 3x no catálogo. Também sai em campanhas especiais e pacotes de evento no jogo."
    }
  },
  "Dark Magician Girl": {
    "id": "38033121",
    "name_pt": "Pequena Maga Negra",
    "name_en": "Dark Magician Girl",
    "type": "Monstro / Mago",
    "stats": "Nível 6 | TREVAS | ATK 2000 / DEF 1700",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/38033121.jpg",
    "effect": "Ganha 300 de ATK para cada \"Mago Negro\" ou \"Mago do Caos das Trevas\" nos Cemitérios.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [
        "Main Box: Sevens New Road"
      ],
      "other": [],
      "fastest_tip": "Main Box \"Sevens New Road\" (também disponível em campanhas/tickets clássicos de evento no jogo)."
    }
  },
  "Timaeus the United Dragon": {
    "id": "3078380",
    "name_pt": "Timaeus, o Dragão Unido",
    "name_en": "Timaeus the United Dragon",
    "type": "Monstro / Dragão",
    "stats": "Nível 8 | LUZ | ATK 2800 / DEF 1800",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/3078380.jpg",
    "effect": "Você pode enviar para o Cemitério 1 monstro Mago ou 1 Magia/Armadilha que mencione \"Mago Negro\", da sua mão ou do campo com a face para cima; Invoque este card por Invocação-Especial da sua mão. Durante sua Fase Principal: você pode Invocar por Invocação-Fusão 1 Monstro de Fusão do seu Deck Adicional, usando monstros da sua mão ou do campo como matéria, incluindo um monstro Mago. Você só pode usar cada efeito de \"Timaeus, o Dragão Unido\" uma vez por turno.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [
        "Main Box: Zodiac Destiny"
      ],
      "other": [],
      "fastest_tip": "Abra a Main Box \"Zodiac Destiny\" — também traz o Mago Negro, o Cavaleiro Dragão na mesma box!"
    }
  },
  "Magician's Rod": {
    "id": "7084129",
    "name_pt": "Bastão do Mago",
    "name_en": "Magician's Rod",
    "type": "Monstro / Mago",
    "stats": "Nível 3 | TREVAS | ATK 1600 / DEF 100",
    "banlist": "Livre",
    "rarity": "SR",
    "image": "https://images.ygoprodeck.com/images/cards/7084129.jpg",
    "effect": "Quando este card for Invocado por Invocação-Normal: você pode adicionar 1 Magia/Armadilha do seu Deck à sua mão, que mencione \"Mago Negro\". Durante o turno do seu oponente, se você ativar um Card de Magia/Armadilha ou seus efeitos enquanto este card estiver no seu Cemitério (exceto durante a Etapa de Dano): você pode oferecer como Tributo 1 monstro Mago; adicione este card à sua mão. Você só pode usar cada efeito de \"Bastão do Mago\" uma vez por turno.",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Soul Servant"
      ],
      "boxes": [],
      "other": [
        "Arkana",
        "Comerciante de Cards (Card Trader)",
        "Evento de Missões Bingo",
        "Acquirable with Tickets",
        "Yami Yugi"
      ],
      "fastest_tip": "Grátis! Suba o nível do personagem Arkana ou pegue no Comerciante de Cards (Card Trader) sem gastar gemas."
    }
  },
  "Magicians' Souls": {
    "id": "97631303",
    "name_pt": "Almas dos Magos",
    "name_en": "Magicians' Souls",
    "type": "Monstro / Mago",
    "stats": "Nível 1 | TREVAS | ATK 0 / DEF 0",
    "banlist": "Livre",
    "rarity": "SR",
    "image": "https://images.ygoprodeck.com/images/cards/97631303.jpg",
    "effect": "Você pode enviar até 2 Magias/Armadilhas da sua mão e/ou do campo para o Cemitério; compre esse número de cards. Se este card estiver na sua mão: você pode enviar 1 monstro Mago de Nível 6 ou mais do seu Deck para o Cemitério e, depois, ative 1 desses efeitos; ●Invoque este card por Invocação-Especial. ●Envie este card para o Cemitério e, depois, você pode Invocar por Invocação-Especial 1 \"Mago Negro\" ou 1 \"Pequena Maga Negra\" do seu Cemitério. Você só pode usar cada efeito de \"Almas dos Magos\" uma vez por turno.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [
        "Main Box: The Ultimate Chaos",
        "Main Box: Anniversary Box Vol. 04"
      ],
      "other": [],
      "fastest_tip": "Abra a Main Box \"The Ultimate Chaos\" (ou \"Anniversary Box Vol. 04\" se disponível). Excelente porque é SR e vem junto com Ilusão do Caos!"
    }
  },
  "Illusion of Chaos": {
    "id": "12266229",
    "name_pt": "Ilusão do Caos",
    "name_en": "Illusion of Chaos",
    "type": "Monstro / Ritual / Mago",
    "stats": "Nível 7 | TREVAS | ATK 2100 / DEF 2500",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/12266229.jpg",
    "effect": "Você pode Invocar este card por Invocação-Ritual com \"Forma do Caos\". Você pode revelar este card na sua mão; adicione 1 \"Mago Negro\" ou 1 monstro que não seja de Ritual que o mencione, do seu Deck à sua mão e, depois, coloque 1 card da sua mão no topo do Deck. Quando seu oponente ativar um efeito de monstro (Efeito Rápido): você pode devolver este card para a mão e, se isso acontecer, Invoque por Invocação-Especial 1 \"Mago Negro\" do seu Cemitério e, se isso acontecer, negue esse efeito ativado. Você só pode usar cada efeito de \"Ilusão do Caos\" uma vez por turno.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [
        "Main Box: The Ultimate Chaos",
        "Main Box: Anniversary Box Vol. 04"
      ],
      "other": [],
      "fastest_tip": "Abra a Main Box \"The Ultimate Chaos\" (ou \"Anniversary Box Vol. 04\"). Monte junto com Almas dos Magos para economizar gemas."
    }
  },
  "Apprentice Illusion Magician": {
    "id": "30603688",
    "name_pt": "Maga da Ilusão Aprendiz",
    "name_en": "Apprentice Illusion Magician",
    "type": "Monstro / Mago",
    "stats": "Nível 6 | TREVAS | ATK 2000 / DEF 1700",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/30603688.jpg",
    "effect": "Você pode Invocar este card por Invocação-Especial (da sua mão) ao descartar 1 card. Se este card for Invocado por Invocação-Normal ou Especial: você pode adicionar 1 \"Mago Negro\" do seu Deck à sua mão. Durante o cálculo de dano, se outro monstro Mago de TREVAS seu batalhar um monstro do oponente (Efeito Rápido): você pode enviar este card da sua mão ou do campo com a face para cima para o Cemitério; esse monstro que você controla ganha 2000 de ATK/DEF apenas durante esse cálculo de dano.",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Magician's Chronicle",
        "Structure Deck EX: Soul Servant"
      ],
      "boxes": [
        "Selection Box: Selection Box Vol.05",
        "Main Box: Link Revolution"
      ],
      "other": [
        "Yami Yugi",
        "Troca de Orbe de Respeito de Deck"
      ],
      "fastest_tip": "Mais rápido no Structure Deck EX \"Soul Servant\" ou \"Magician's Chronicle\"."
    }
  },
  "Magician of Dark Illusion": {
    "id": "35191415",
    "name_pt": "Mago da Ilusão Negra",
    "name_en": "Magician of Dark Illusion",
    "type": "Monstro / Mago",
    "stats": "Nível 7 | TREVAS | ATK 2100 / DEF 2500",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/35191415.jpg",
    "effect": "O nome deste card se torna \"Mago Negro\" enquanto estiver no campo. Você só pode usar cada um desses efeitos de \"Mago da Ilusão Negra\" uma vez por turno. ●Durante o turno do seu oponente, se você ativar um Card de Magia/Armadilha ou seus efeitos (exceto durante a Etapa de Dano): você pode Invocar este card por Invocação-Especial da sua mão. ●Se você ativar um Card de Magia/Armadilha ou seus efeitos enquanto este card estiver com a face para cima no seu campo (exceto durante a Etapa de Dano): você pode escolher 1 \"Mago Negro\" no seu Cemitério; Invoque-o por Invocação-Especial. Este efeito só pode ser usado uma vez enquanto este card estiver com a face para cima no campo.",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Soul Servant"
      ],
      "boxes": [],
      "other": [
        "Battle City Event",
        "Joey Wheeler (DSOD) Event",
        "Epic Yugi Event",
        "Tickets UR",
        "Acquirable with Tickets",
        "Yami Yugi",
        "Troca de Orbe de Respeito de Deck"
      ],
      "fastest_tip": "Grátis via Tickets UR ou eventos clássicos (Battle City, Joey DSOD, Epic Yugi)."
    }
  },
  "Dark Magical Circle": {
    "id": "47222536",
    "name_pt": "Círculo Mágico Negro",
    "name_en": "Dark Magical Circle",
    "type": "Magia / Contínua",
    "stats": "Carta de Magia",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/47222536.jpg",
    "effect": "Quando este card for ativado: olhe os 3 cards do topo do seu Deck e, depois, você pode revelar 1 deles que seja \"Mago Negro\" ou uma Magia/Armadilha que mencione \"Mago Negro\" e adicioná-lo à sua mão e, além disso, coloque os cards restantes no topo do seu Deck em qualquer ordem. Se \"Mago Negro\" for Invocado por Invocação-Normal ou Especial no seu campo (exceto durante a Etapa de Dano): você pode escolher 1 card que seu oponente controla; bana-o. Você só pode usar cada efeito de \"Círculo Mágico Negro\" uma vez por turno.",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Secret of Magicians",
        "Structure Deck EX: Soul Servant"
      ],
      "boxes": [
        "Main Box: Future Horizon",
        "Selection Box: Selection Box Vol.05"
      ],
      "other": [
        "Yami Yugi"
      ],
      "fastest_tip": "Mais rápido no Structure Deck EX \"Soul Servant\" ou \"Secret of Magicians\" (evita depender de resetar a Main Box Future Horizon)."
    }
  },
  "Soul Servant": {
    "id": "23020408",
    "name_pt": "Servo da Alma",
    "name_en": "Soul Servant",
    "type": "Magia / Rápida",
    "stats": "Carta de Magia",
    "banlist": "Semi-Limitada (2)",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/23020408.jpg",
    "effect": "Coloque 1 card da sua mão, do Deck ou do Cemitério no topo do Deck, que seja \"Mago Negro\" ou que mencione \"Mago Negro\" ou \"Pequena Maga Negra\", exceto \"Servo da Alma\". Durante sua Fase Principal: você pode banir este card do seu Cemitério; compre cards igual ao número de monstros \"Paládio\", \"Mago Negro\" e/ou \"Pequena Maga Negra\" com nomes diferentes no campo e nos Cemitérios. Você só pode usar este efeito de \"Servo da Alma\" uma vez por turno.",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Soul Servant"
      ],
      "boxes": [],
      "other": [],
      "fastest_tip": "Caminho mais rápido: Structure Deck EX \"Soul Servant\" (também traz Círculo Mágico Negro, Alma Eterna, Maga da Ilusão Aprendiz e Navegação do Mago)."
    }
  },
  "Secrets of Dark Magic": {
    "id": "59514116",
    "name_pt": "Segredos da Magia Negra",
    "name_en": "Secrets of Dark Magic",
    "type": "Magia / Rápida",
    "stats": "Carta de Magia",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/59514116.jpg",
    "effect": "Ative 1 dos seguintes efeitos. ●Invoque por Invocação-Fusão 1 Monstro de Fusão do seu Deck Adicional, usando monstros da sua mão ou do campo, incluindo \"Mago Negro\" ou \"Pequena Maga Negra\", como Matérias de Fusão. ●Invoque por Invocação-Ritual 1 Monstro de Ritual da sua mão, ao oferecer como Tributo monstros da sua mão ou do campo, incluindo \"Mago Negro\" ou \"Pequena Maga Negra\", cuja soma dos Níveis seja igual ou exceda o Nível do Monstro de Ritual.",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Secret of Magicians"
      ],
      "boxes": [],
      "other": [],
      "fastest_tip": "Caminho mais rápido: Structure Deck EX \"Secret of Magicians\" (também traz Círculo Mágico Negro, Véu do Mago Negro e Os Magos Negros)."
    }
  },
  "Dark Magic Attack": {
    "id": "2314238",
    "name_pt": "Ataque da Magia Negra",
    "name_en": "Dark Magic Attack",
    "type": "Magia / Normal",
    "stats": "Carta de Magia",
    "banlist": "Semi-Limitada (2)",
    "rarity": "R",
    "image": "https://images.ygoprodeck.com/images/cards/2314238.jpg",
    "effect": "Se você controlar \"Mago Negro\": destrua todas as Magias e Armadilhas que seu oponente controla.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [
        "Main Box: Sevens New Road"
      ],
      "other": [],
      "fastest_tip": "Main Box \"Sevens New Road\" (também recompensa clássica de Yami Yugi/eventos). Atenção: Limitada (2) em 08/01/2027."
    }
  },
  "Dark Magic Expanded": {
    "id": "111280",
    "name_pt": "Magia Negra Expandida",
    "name_en": "Dark Magic Expanded",
    "type": "Magia / Rápida",
    "stats": "Carta de Magia",
    "banlist": "Livre",
    "rarity": "SR",
    "image": "https://images.ygoprodeck.com/images/cards/111280.jpg",
    "effect": "Aplique esses efeitos em sequência, de acordo com o número de \"Mago Negro\" e/ou \"Pequena Maga Negra\" no campo e nos Cemitérios. ●1+: 1 monstro Mago de TREVAS no campo ganha 1000 de ATK até o final deste turno. ●2+: Neste turno, seu oponente não pode ativar cards e efeitos em resposta à ativação dos seus Cards ou efeitos de Magia/Armadilha e, além disso, Magias/Armadilhas que você controla não podem ser destruídas pelos efeitos de card do seu oponente. ●3+: Até o final deste turno, monstros Mago de TREVAS que você controla atualmente não são afetados pelos efeitos de card do seu oponente.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [],
      "other": [
        "Comerciante de Cards (Card Trader)",
        "Battle City Event",
        "Joey Wheeler (DSOD) Event",
        "Epic Yugi Event",
        "Duelist Challenges Event",
        "Acquirable with Tickets",
        "Yami Yugi",
        "Troca de Orbe de Respeito de Deck"
      ],
      "fastest_tip": "Grátis! Pegue no Comerciante de Cards (Card Trader) ou em tickets/eventos (Battle City, Joey DSOD, Epic Yugi)."
    }
  },
  "Dark Magic Veil": {
    "id": "82404868",
    "name_pt": "Véu do Mago Negro",
    "name_en": "Dark Magic Veil",
    "type": "Magia / Normal",
    "stats": "Carta de Magia",
    "banlist": "Livre",
    "rarity": "R",
    "image": "https://images.ygoprodeck.com/images/cards/82404868.jpg",
    "effect": "Pague 1000 PV; Invoque por Invocação-Especial 1 monstro de TREVAS do Tipo Mago da sua mão ou Cemitério.",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Secret of Magicians",
        "Structure Deck EX: Dark Magician the Magician of Black Magic"
      ],
      "boxes": [
        "Main Box: Dark Dimension",
        "Selection Box: Selection Box Vol.05"
      ],
      "other": [],
      "fastest_tip": "Mais rápido nos Structure Decks EX \"Secret of Magicians\" ou \"Dark Magician the Magician of Black Magic\"."
    }
  },
  "The Gaze of Timaeus": {
    "id": "22283204",
    "name_pt": "O Olhar de Timaeus",
    "name_en": "The Gaze of Timaeus",
    "type": "Magia / Rápida",
    "stats": "Carta de Magia",
    "banlist": "Limitada (3)",
    "rarity": "SR",
    "image": "https://images.ygoprodeck.com/images/cards/22283204.jpg",
    "effect": "Target 1 \"Dark Magician\" or \"Dark Magician Girl\" in your field or GY; Fusion Summon 1 Fusion Monster from your Extra Deck that mentions that monster as material, by shuffling it into the Deck as material (this is treated as a Fusion Summon with \"The Eye of Timaeus\"), but banish it during the End Phase of the next turn. You can only activate 1 \"The Gaze of Timaeus\" per turn.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [
        "Main Box: Destruction Geas"
      ],
      "other": [],
      "fastest_tip": "Abra a Main Box \"Destruction Geas\". Como é SR, costuma sair rápido. Atenção: Limitada (3)."
    }
  },
  "Magician Navigation": {
    "id": "7922915",
    "name_pt": "Navegação do Mago",
    "name_en": "Magician Navigation",
    "type": "Armadilha / Normal",
    "stats": "Carta de Armadilha",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/7922915.jpg",
    "effect": "Invoque por Invocação-Especial 1 \"Mago Negro\" da sua mão e, depois, Invoque por Invocação-Especial 1 monstro Mago de TREVAS de Nível 7 ou menos do seu Deck. Se você controlar \"Mago Negro\", exceto no turno em que este card foi enviado para o Cemitério: você pode banir este card do seu Cemitério e, depois, escolha 1 Magia/Armadilha com a face para cima que seu oponente controla; negue seus efeitos até o final deste turno.",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Sword of Paladin",
        "Structure Deck EX: Soul Servant"
      ],
      "boxes": [
        "Selection Box: Selection Box Vol.03",
        "Mini Box: Guardians of Rock"
      ],
      "other": [
        "Yami Yugi"
      ],
      "fastest_tip": "Mais rápido no Structure Deck EX \"Soul Servant\" ou \"Sword of Paladin\" (ou Mini Box Guardians of Rock)."
    }
  },
  "Eternal Soul": {
    "id": "48680970",
    "name_pt": "Alma Eterna",
    "name_en": "Eternal Soul",
    "type": "Armadilha / Contínua",
    "stats": "Carta de Armadilha",
    "banlist": "Livre",
    "rarity": "SR",
    "image": "https://images.ygoprodeck.com/images/cards/48680970.jpg",
    "effect": "Cada \"Mago Negro\" na sua Zona de Monstros não é afetado pelos efeitos de card do seu oponente. Se este card com a face para cima deixar o campo: destrua todos os monstros que você controla. Você só pode usar o seguinte efeito de \"Alma Eterna\" uma vez por turno. Você pode ativar 1 destes efeitos; ●Invoque por Invocação-Especial 1 \"Mago Negro\" da sua mão ou do Cemitério. ●Adicione 1 \"Ataque da Magia Negra\" ou \"Mil Facas\" do seu Deck à sua mão.",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Soul Servant"
      ],
      "boxes": [
        "Main Box: Link Revolution"
      ],
      "other": [],
      "fastest_tip": "Mais rápido no Structure Deck EX \"Soul Servant\" (evita abrir a Main Box Link Revolution)."
    }
  },
  "Preparation of Rites": {
    "id": "96729612",
    "name_pt": "Preparação de Ritos",
    "name_en": "Preparation of Rites",
    "type": "Magia / Normal",
    "stats": "Carta de Magia",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/96729612.jpg",
    "effect": "Adicione 1 Monstro de Ritual de Nível 7 ou menos do seu Deck à sua mão e, depois, você pode adicionar 1 Magia de Ritual do seu Cemitério à sua mão.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [
        "Main Box: Zillion Thunder",
        "Deck Build Box: Ritual Territory"
      ],
      "other": [],
      "fastest_tip": "Mais rápido na Deck Build Box \"Ritual Territory\" (box menor) ou Main Box \"Zillion Thunder\"."
    }
  },
  "Magician's Salvation": {
    "id": "95477924",
    "name_pt": "Salvação do Mago",
    "name_en": "Magician's Salvation",
    "type": "Magia / Campo",
    "stats": "Carta de Magia",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/95477924.jpg",
    "effect": "Quando este card for ativado: você pode Baixar 1 \"Alma Eterna\" diretamente do seu Deck. Se você Invocar por Invocação-Normal ou Especial \"Mago Negro\" ou \"Pequena Maga Negra\" (exceto durante a Etapa de Dano): você pode escolher 1 desses monstros; Invoque por Invocação-Especial 1 \"Mago Negro\" ou \"Pequena Maga Negra\" do seu Cemitério, com um nome diferente que o desse monstro. Você só pode usar este efeito de \"Salvação do Mago\" uma vez por turno. Você só pode ativar 1 \"Salvação do Mago\" por turno.",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Soul Servant"
      ],
      "boxes": [],
      "other": [],
      "fastest_tip": "Exclusiva do Structure Deck EX \"Soul Servant\" — pegue lá junto com Servo da Alma."
    }
  },
  "Dark Magician of Destruction": {
    "id": "59400890",
    "name_pt": "Mago Negro da Destruição",
    "name_en": "Dark Magician of Destruction",
    "type": "Monstro / Fusão / Mago",
    "stats": "Nível 8 | TREVAS | ATK 2800 / DEF 2600",
    "banlist": "Limitada (3)",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/59400890.jpg",
    "effect": "\"Dark Magician\" + 1 LIGHT or DARK monster Must be either Fusion Summoned, or Special Summoned (from your Extra Deck) during the turn a Spell Card or effect is activated, by banishing 1 Level 6 or higher DARK Spellcaster monster you control as material. You can only Special Summon \"Dark Magician of Destruction\" once per turn this way, no matter which method you use. This card's name becomes \"Dark Magician\" while on the field or in the GY. If this card is Special Summoned: You can add 1 \"Dark Magician\" or 1 card that mentions it from your Deck to your hand.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [],
      "other": [
        "10th Anniversary DM, GX & 5D's Event Rush Campaign"
      ],
      "fastest_tip": "Obtida na campanha \"10th Anniversary DM, GX & 5D's Event Rush Campaign\". Atenção: Limitada (3) junto com Dragoon e O Olhar de Timaeus."
    }
  },
  "Red-Eyes Dark Dragoon": {
    "id": "37818794",
    "name_pt": "Dragoon Negro de Olhos Vermelhos",
    "name_en": "Red-Eyes Dark Dragoon",
    "type": "Monstro / Fusão / Mago",
    "stats": "Nível 8 | TREVAS | ATK 3000 / DEF 2500",
    "banlist": "Limitada (3)",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/37818794.jpg",
    "effect": "\"Mago Negro\" + \"Dragão Negro de Olhos Vermelhos\" ou 1 Monstro de Efeito Dragão Não pode ser destruído por efeitos de card. Nenhum duelista pode escolher este card como alvo de efeitos de card. Durante sua Fase Principal: você pode destruir 1 monstro que seu oponente controla e, se isso acontecer, cause dano ao seu oponente igual ao ATK original desse monstro. Você pode usar este efeito um número de vezes por turno até o número de Monstros Normais usados como Matéria de Fusão para este card. Uma vez por turno, quando um card ou efeito for ativado (Efeito Rápido): você pode descartar 1 card; negue a ativação e, se isso acontecer, destrua esse card e, se isso acontecer, este card ganha 1000 de ATK.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [
        "Selection Box Mini: Selection Box Mini Vol. 8"
      ],
      "other": [
        "Campanhas Especiais"
      ],
      "fastest_tip": "Mais rápido via \"Selection Box Mini Vol. 8\" (ou Campanhas Especiais quando disponíveis). Atenção: Limitada (3)."
    }
  },
  "Dark Magician the Dragon Knight": {
    "id": "41721210",
    "name_pt": "Mago Negro, o Cavaleiro Dragão",
    "name_en": "Dark Magician the Dragon Knight",
    "type": "Monstro / Fusão / Dragão",
    "stats": "Nível 8 | TREVAS | ATK 3000 / DEF 2500",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/41721210.jpg",
    "effect": "\"Mago Negro\" + 1 monstro Dragão O nome deste card se torna \"Mago Negro\" enquanto ele estiver no campo ou no Cemitério. Seu oponente não pode escolher Magias/Armadilhas que você controla como alvo de efeitos de card e, além disso, elas não podem ser destruídas pelos efeitos de card do seu oponente.",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Dark Magician the Magician of Black Magic"
      ],
      "boxes": [
        "Main Box: Zodiac Destiny"
      ],
      "other": [],
      "fastest_tip": "Mais rápido no Structure Deck EX \"Dark Magician the Magician of Black Magic\" (ou Main Box \"Zodiac Destiny\" junto com Timaeus)."
    }
  },
  "Dark Magician the Magician of Black Magic": {
    "id": "342673",
    "name_pt": "Mago Negro, o Mago da Magia Negra",
    "name_en": "Dark Magician the Magician of Black Magic",
    "type": "Monstro / Mago",
    "stats": "Nível 7 | TREVAS | ATK 2500 / DEF 2100",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/342673.jpg",
    "effect": "This card's name becomes \"Dark Magician\" while on the field. You can only use each of the following effects of \"Dark Magician the Magician of Black Magic\" once per turn. If \"Shining Sarcophagus\" is on the field: You can Special Summon this card from your hand. If this card is destroyed by card effect and a Level 5 or higher monster is on the field: You can Special Summon this card, then you can Set 1 Spell/Trap from your Deck that mentions \"Dark Magician\".",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Dark Magician the Magician of Black Magic"
      ],
      "boxes": [],
      "other": [],
      "fastest_tip": "Caminho mais rápido: Structure Deck EX \"Dark Magician the Magician of Black Magic\" (também traz Cavalaria Negra, Cavaleiro Dragão e Mago Quinteto)."
    }
  },
  "The Dark Magicians": {
    "id": "50237654",
    "name_pt": "Os Magos Negros",
    "name_en": "The Dark Magicians",
    "type": "Monstro / Fusão / Mago",
    "stats": "Nível 8 | TREVAS | ATK 2800 / DEF 2300",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/50237654.jpg",
    "effect": "\"Mago Negro\" ou \"Pequena Maga Negra\" + 1 monstro Mago Uma vez por turno, se um Card de Magia/Armadilha ou seus efeitos forem ativados (exceto durante a Etapa de Dano): você pode comprar 1 card e, depois, se era uma Magia/Armadilha, você pode Baixá-la e, se era uma Armadilha ou Magia Rápida, você pode ativá-la neste turno. Se este card for destruído: você pode Invocar por Invocação-Especial tanto 1 \"Mago Negro\" quanto 1 \"Pequena Maga Negra\" da sua mão, do Deck e/ou do Cemitério.",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Secret of Magicians",
        "Structure Deck EX: Dark Magician the Magician of Black Magic"
      ],
      "boxes": [],
      "other": [
        "Troca de Orbe de Respeito de Deck"
      ],
      "fastest_tip": "Mais rápido nos Structure Decks EX \"Secret of Magicians\" ou \"Dark Magician the Magician of Black Magic\"."
    }
  },
  "Dark Paladin": {
    "id": "98502113",
    "name_pt": "Paladino Negro",
    "name_en": "Dark Paladin",
    "type": "Monstro / Fusão / Mago",
    "stats": "Nível 8 | TREVAS | ATK 2900 / DEF 2400",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/98502113.jpg",
    "effect": "\"Mago Negro\" + \"Blader Notável\" Deve ser Invocado por Invocação-Fusão. Quando um Card de Magia for ativado (Efeito Rápido): você pode descartar 1 card; negue a ativação e, se isso acontecer, destrua-o. Este card deve estar com a face para cima no campo para ativar e resolver este efeito. Ganha 500 de ATK para cada monstro Dragão no campo e no Cemitério.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [
        "Main Box: Crimson Kingdom"
      ],
      "other": [
        "Troca de Orbe de Respeito de Deck"
      ],
      "fastest_tip": "Main Box \"Crimson Kingdom\" ou Troca de Orbe de Respeito de Deck (mais barato se tiver o item)."
    }
  },
  "Dark Cavalry": {
    "id": "73452089",
    "name_pt": "Cavalaria Negra",
    "name_en": "Dark Cavalry",
    "type": "Monstro / Fusão / Mago",
    "stats": "Nível 8 | TREVAS | ATK 2800 / DEF 2300",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/73452089.jpg",
    "effect": "\"Mago Negro\" + 1 monstro Guerreiro Ganha 100 de ATK para cada Magia/Armadilha no campo e nos Cemitérios. Se este card atacar um monstro em Posição de Defesa, cause dano de batalha perfurante. Quando um card ou efeito for ativado que escolha um card no campo como alvo (Efeito Rápido): você pode descartar 1 card; negue a ativação e, se isso acontecer, destrua-o.",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Masters of Chaos",
        "Structure Deck EX: Dark Magician the Magician of Black Magic"
      ],
      "boxes": [],
      "other": [],
      "fastest_tip": "Mais rápido nos Structure Decks EX \"Masters of Chaos\" ou \"Dark Magician the Magician of Black Magic\"."
    }
  },
  "Ebon Illusion Magician": {
    "id": "96471335",
    "name_pt": "Mago de Ébano da Ilusão",
    "name_en": "Ebon Illusion Magician",
    "type": "Monstro / Xyz / Mago",
    "stats": "Rank 7 | TREVAS | ATK 2500 / DEF 2100",
    "banlist": "Livre",
    "rarity": "SR",
    "image": "https://images.ygoprodeck.com/images/cards/96471335.jpg",
    "effect": "2 monstros de Nível 7 Você também pode Invocar este card por Invocação-Xyz ao usar um Monstro Xyz Mago de Classe 6 que você controla como matéria. (Transfira as matérias dele para este card.) Uma vez por turno: você pode desassociar 1 matéria deste card; Invoque por Invocação-Especial 1 Monstro Normal Mago da sua mão ou do Deck. Quando um Monstro Normal Mago declarar um ataque: você pode escolher 1 card que seu oponente controla; bana-o. Você só pode usar este efeito de \"Mago de Ébano da Ilusão\" uma vez por turno.",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Magician's Chronicle",
        "Structure Deck EX: Soul Servant"
      ],
      "boxes": [
        "Main Box: Pendulum Genesis"
      ],
      "other": [
        "Yami Yugi",
        "Joey Wheeler"
      ],
      "fastest_tip": "Mais rápido no Structure Deck EX \"Soul Servant\" ou \"Magician's Chronicle\" (também em Pendulum Genesis)."
    }
  },
  "Quintet Magician": {
    "id": "84433295",
    "name_pt": "Mago Quinteto",
    "name_en": "Quintet Magician",
    "type": "Monstro / Fusão / Mago",
    "stats": "Nível 12 | TREVAS | ATK 4500 / DEF 4500",
    "banlist": "Livre",
    "rarity": "SR",
    "image": "https://images.ygoprodeck.com/images/cards/84433295.jpg",
    "effect": "5 monstros Mago Deve ser Invocado por Invocação-Fusão. Se este card for Invocado por Invocação-Fusão usando 5 monstros Mago com nomes diferentes: você pode destruir todos os cards que seu oponente controla. Este card com a face para cima no campo não pode ser oferecido como Tributo, nem usado como Matéria de Fusão e, além disso, ele não pode ser destruído por efeitos de card.",
    "obtain_dl": {
      "structure_decks": [
        "Structure Deck EX: Dark Magician the Magician of Black Magic"
      ],
      "boxes": [
        "Main Box: Dark Dimension",
        "Main Box: Anniversary Box Vol. 01"
      ],
      "other": [],
      "fastest_tip": "Mais rápido no Structure Deck EX \"Dark Magician the Magician of Black Magic\" (ou Main Box \"Dark Dimension\" / Anniversary Box Vol. 01)."
    }
  },
  "Timaeus the United Magical Dragon": {
    "id": "85899505",
    "name_pt": "Timaeus the United Magical Dragon",
    "name_en": "Timaeus the United Magical Dragon",
    "type": "Monstro / Fusão / Dragão",
    "stats": "Nível 10 | LUZ | ATK 2800 / DEF 1800",
    "banlist": "Livre",
    "rarity": "",
    "image": "https://images.ygoprodeck.com/images/cards/85899505.jpg",
    "effect": "\"Dark Magician\" or \"Dark Magician Girl\" + 1 Dragon or Spellcaster monster After this card is Special Summoned, it is unaffected by other cards' effects until the end of your next turn. You can only use each of the following effects of \"Timaeus the United Magical Dragon\" once per turn. If this card battles, during damage calculation: You can make this card gain 100 ATK for each Spell in the GYs and banishment. During your opponent's turn (Quick Effect): You can target 1 Spell/Trap on the field; destroy it.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [],
      "other": [],
      "fastest_tip": "Consulte a aba 'Como obter' no catálogo interno do Duel Links."
    }
  },
  "Droll & Lock Bird": {
    "id": "94145021",
    "name_pt": "Pássaro Ogro & Cadeado",
    "name_en": "Droll & Lock Bird",
    "type": "Monstro / Mago",
    "stats": "Nível 1 | VENTO | ATK 0 / DEF 0",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/94145021.jpg",
    "effect": "Se um ou mais cards forem adicionados do Deck Principal à mão do seu oponente, exceto durante a Fase de Compra (Efeito Rápido): você pode enviar este card da sua mão para o Cemitério; pelo resto deste turno, cards não podem ser adicionados do Deck Principal de qualquer duelista à mão.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [
        "Main Box: Future Circuit",
        "Main Box: Anniversary Box Vol. 03",
        "Selection Box: Selection Box Vol.09"
      ],
      "other": [],
      "fastest_tip": "Abra \"Anniversary Box Vol. 03\" (melhor custo-benefício quando ativa), \"Future Circuit\" ou \"Selection Box Vol. 09\"."
    }
  },
  "Forbidden Droplet": {
    "id": "24299458",
    "name_pt": "Gotículas Proibidas",
    "name_en": "Forbidden Droplet",
    "type": "Magia / Rápida",
    "stats": "Carta de Magia",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/24299458.jpg",
    "effect": "Envie qualquer número de outros cards da sua mão e/ou do campo para o Cemitério; selecione esse número de Monstros de Efeito que seu oponente controla e, até o final deste turno, o ATK deles é diminuído pela metade e, além disso, seus efeitos são negados. Em resposta à ativação deste card, seu oponente não pode ativar cards, ou os efeitos de cards, com o mesmo tipo original (Monstro/Magia/Armadilha) que o dos cards enviados para o Cemitério para ativar este card. Você só pode ativar 1 \"Gota Proibida\" por turno.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [
        "Main Box: Rainbow Overdrive",
        "Selection Box: Selection Box Vol.07",
        "Main Box: Anniversary Box: WCS 2026"
      ],
      "other": [],
      "fastest_tip": "Abra \"Anniversary Box: WCS 2026\" (quando ativa), Main Box \"Rainbow Overdrive\" ou \"Selection Box Vol. 07\"."
    }
  },
  "Infinite Impermanence": {
    "id": "10045474",
    "name_pt": "Impermanência Infinita",
    "name_en": "Infinite Impermanence",
    "type": "Armadilha / Normal",
    "stats": "Carta de Armadilha",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/10045474.jpg",
    "effect": "Escolha 1 monstro com a face para cima que seu oponente controla; negue seus efeitos (até o final deste turno) e, depois, se este card estava Baixado antes da ativação e estiver no campo na resolução, pelo resto deste turno, todos os outros efeitos de Magia/Armadilha nesta coluna são negados. Se você não controlar nenhum card, você pode ativar este card da sua mão.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [
        "Selection Box Mini: Selection Box Mini Vol.07"
      ],
      "other": [],
      "fastest_tip": "Disponível em \"Selection Box Mini Vol. 07\" (box de alta demanda para competitivo)."
    }
  },
  "Book of Moon": {
    "id": "14087893",
    "name_pt": "Livro da Lua",
    "name_en": "Book of Moon",
    "type": "Magia / Rápida",
    "stats": "Carta de Magia",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/14087893.jpg",
    "effect": "Escolha 1 monstro com a face para cima no campo; coloque o alvo com a face para baixo em Posição de Defesa.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [
        "Selection Box: Selection Box Vol.04",
        "Main Box: Chaotic Soldiers",
        "Main Box: Anniversary Box Vol. 01",
        "Main Box: Anniversary Box Vol. 02"
      ],
      "other": [
        "Jaden Yuki",
        "Yusei Fudo",
        "Jack Atlas",
        "Reginald \"Shark\" Kastle",
        "Crow Hogan",
        "Kite Tenjo",
        "Yami Bakura",
        "Aster Phoenix"
      ],
      "fastest_tip": "Mais fácil em \"Anniversary Box Vol. 01 / Vol. 02\" ou Main Box \"Chaotic Soldiers\" / \"Selection Box Vol. 04\"."
    }
  },
  "Mystical Space Typhoon": {
    "id": "5318639",
    "name_pt": "Tufão Espacial Místico",
    "name_en": "Mystical Space Typhoon",
    "type": "Magia / Rápida",
    "stats": "Carta de Magia",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/5318639.jpg",
    "effect": "Escolha 1 Magia/Armadilha no campo; destrua o alvo.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [
        "Main Box: Antinomic Theory",
        "Selection Box Mini: Selection Box Mini Vol.03",
        "Main Box: Anniversary Box Vol. 02"
      ],
      "other": [
        "Yami Yugi / Joey Wheeler (Recompensa)"
      ],
      "fastest_tip": "Abra \"Anniversary Box Vol. 02\", Main Box \"Antinomic Theory\" ou \"Selection Box Mini Vol. 03\"."
    }
  },
  "Effect Veiler": {
    "id": "97268402",
    "name_pt": "Ocultador de Efeitos",
    "name_en": "Effect Veiler",
    "type": "Monstro / Mago",
    "stats": "Nível 1 | LUZ | ATK 0 / DEF 0",
    "banlist": "Livre",
    "rarity": "UR",
    "image": "https://images.ygoprodeck.com/images/cards/97268402.jpg",
    "effect": "Durante a Fase Principal do seu oponente (Efeito Rápido): você pode enviar este card da sua mão para o Cemitério e, depois, escolha 1 Monstro de Efeito que seu oponente controla; até o final deste turno, negue os efeitos desse monstro com a face para cima que seu oponente controla.",
    "obtain_dl": {
      "structure_decks": [],
      "boxes": [
        "Main Box: Deep Emotion",
        "Selection Box Mini: Selection Box Mini: Vol. 06",
        "Main Box: Anniversary Box Vol. 02"
      ],
      "other": [
        "Troca de Orbe de Respeito de Deck"
      ],
      "fastest_tip": "Abra \"Anniversary Box Vol. 02\", Main Box \"Deep Emotion\" ou \"Selection Box Mini Vol. 06\"."
    }
  }
};

const DECK_GUIDES = [
  {
    id: "dm-fast-combo",
    name: "Mago Negro — Combo Rápido (Fusão / OTK)",
    tag: "Meta Rápido",
    skill: "The Eye of the United Dragon (Yami Yugi — Trader de Habilidades)",
    banNote: "Banlist 08/01/2027: Servo da Alma e Ataque da Magia Negra em Limitada (2) — 1x cada. Trava Limitada (3): Mago Negro da Destruição + Dragoon + O Olhar de Timaeus.",
    note: "21 Main + 8 Extra. Versão rápida e agressiva focada em fusões de alto impacto e OTK sem handtraps defensivas.",
    combo: "Combo base: Ative a Skill 'The Eye of the United Dragon' → busque Mago Negro + peça de suporte → faça Fusão (Mago Negro da Destruição / Dragoon / Os Magos Negros) com Segredos da Magia Negra ou O Olhar de Timaeus → limpe o campo com Círculo Mágico Negro / Ataque da Magia Negra.",
    cards: [
      { name: "Mago Negro", en: "Dark Magician", qty: 3, role: "Core • Main" },
      { name: "Pequena Maga Negra", en: "Dark Magician Girl", qty: 1, role: "Core • Main" },
      { name: "Bastão do Mago", en: "Magician's Rod", qty: 2, role: "Busca • Main" },
      { name: "Maga da Ilusão Aprendiz", en: "Apprentice Illusion Magician", qty: 2, role: "Core • Main" },
      { name: "Almas dos Magos", en: "Magicians' Souls", qty: 2, role: "Engine • Main" },
      { name: "Ilusão do Caos", en: "Illusion of Chaos", qty: 2, role: "Busca • Main" },
      { name: "Timaeus, o Dragão Unido", en: "Timaeus the United Dragon", qty: 1, role: "Combo • Main" },
      { name: "Círculo Mágico Negro", en: "Dark Magical Circle", qty: 2, role: "Core • Main" },
      { name: "Servo da Alma", en: "Soul Servant", qty: 1, role: "Compra (Lim. 2) • Main" },
      { name: "Ataque da Magia Negra", en: "Dark Magic Attack", qty: 1, role: "Remoção (Lim. 2) • Main" },
      { name: "Segredos da Magia Negra", en: "Secrets of Dark Magic", qty: 1, role: "Fusão • Main" },
      { name: "Magia Negra Expandida", en: "Dark Magic Expanded", qty: 1, role: "OTK • Main" },
      { name: "O Olhar de Timaeus", en: "The Gaze of Timaeus", qty: 1, role: "Fusão (Lim. 3) • Main" },
      { name: "Alma Eterna", en: "Eternal Soul", qty: 1, role: "Proteção • Main" },
      { name: "Mago Negro da Destruição", en: "Dark Magician of Destruction", qty: 1, role: "Extra (Lim. 3)" },
      { name: "Dragoon Negro de Olhos Vermelhos", en: "Red-Eyes Dark Dragoon", qty: 1, role: "Extra (Lim. 3)" },
      { name: "Mago Negro, o Cavaleiro Dragão", en: "Dark Magician the Dragon Knight", qty: 1, role: "Extra" },
      { name: "Mago Negro, o Mago da Magia Negra", en: "Dark Magician the Magician of Black Magic", qty: 1, role: "Extra" },
      { name: "Os Magos Negros", en: "The Dark Magicians", qty: 1, role: "Extra" },
      { name: "Paladino Negro", en: "Dark Paladin", qty: 1, role: "Extra" },
      { name: "Cavalaria Negra", en: "Dark Cavalry", qty: 1, role: "Extra" },
      { name: "Mago Quinteto", en: "Quintet Magician", qty: 1, role: "Extra" }
    ]
  },
  {
    id: "dm-full-meta",
    name: "Mago Negro — Full Meta JxJ (Ranqueada)",
    tag: "Meta JxJ",
    skill: "The Eye of the United Dragon (Yami Yugi — Trader de Habilidades)",
    banNote: "Banlist 08/01/2027: Servo da Alma (1x) + Ataque da Magia Negra (1x) em Limitada (2). Trava Limitada (3): Destruição + Dragoon + Olhar de Timaeus.",
    note: "30 Main + 8 Extra. Versão competitiva para Ranqueada com handtraps e interações de alto impacto.",
    combo: "Combo base: Segure o turno do oponente com Pássaro Ogro & Cadeado, Gotículas Proibidas ou Impermanência Infinita, depois feche a mesa com Dragoon + Círculo Mágico Negro + Alma Eterna.",
    cards: [
      { name: "Mago Negro", en: "Dark Magician", qty: 3, role: "Core • Main" },
      { name: "Pequena Maga Negra", en: "Dark Magician Girl", qty: 1, role: "Core • Main" },
      { name: "Bastão do Mago", en: "Magician's Rod", qty: 3, role: "Busca • Main" },
      { name: "Maga da Ilusão Aprendiz", en: "Apprentice Illusion Magician", qty: 2, role: "Core • Main" },
      { name: "Almas dos Magos", en: "Magicians' Souls", qty: 2, role: "Engine • Main" },
      { name: "Ilusão do Caos", en: "Illusion of Chaos", qty: 2, role: "Busca • Main" },
      { name: "Timaeus, o Dragão Unido", en: "Timaeus the United Dragon", qty: 1, role: "Combo • Main" },
      { name: "Círculo Mágico Negro", en: "Dark Magical Circle", qty: 2, role: "Core • Main" },
      { name: "Servo da Alma", en: "Soul Servant", qty: 1, role: "Compra (Lim. 2) • Main" },
      { name: "Ataque da Magia Negra", en: "Dark Magic Attack", qty: 1, role: "Remoção (Lim. 2) • Main" },
      { name: "Segredos da Magia Negra", en: "Secrets of Dark Magic", qty: 1, role: "Fusão • Main" },
      { name: "O Olhar de Timaeus", en: "The Gaze of Timaeus", qty: 1, role: "Fusão (Lim. 3) • Main" },
      { name: "Alma Eterna", en: "Eternal Soul", qty: 1, role: "Proteção • Main" },
      { name: "Pássaro Ogro & Cadeado", en: "Droll & Lock Bird", qty: 3, role: "Staple JxJ • Main" },
      { name: "Gotículas Proibidas", en: "Forbidden Droplet", qty: 3, role: "Staple JxJ • Main" },
      { name: "Impermanência Infinita", en: "Infinite Impermanence", qty: 3, role: "Staple JxJ • Main" },
      { name: "Mago Negro da Destruição", en: "Dark Magician of Destruction", qty: 1, role: "Extra (Lim. 3)" },
      { name: "Dragoon Negro de Olhos Vermelhos", en: "Red-Eyes Dark Dragoon", qty: 1, role: "Extra (Lim. 3)" },
      { name: "Mago Negro, o Cavaleiro Dragão", en: "Dark Magician the Dragon Knight", qty: 1, role: "Extra" },
      { name: "Mago Negro, o Mago da Magia Negra", en: "Dark Magician the Magician of Black Magic", qty: 1, role: "Extra" },
      { name: "Os Magos Negros", en: "The Dark Magicians", qty: 1, role: "Extra" },
      { name: "Paladino Negro", en: "Dark Paladin", qty: 1, role: "Extra" },
      { name: "Cavalaria Negra", en: "Dark Cavalry", qty: 1, role: "Extra" },
      { name: "Mago Quinteto", en: "Quintet Magician", qty: 1, role: "Extra" }
    ]
  },
  {
    id: "dark-magician",
    name: "Mago Negro (Clássico / Controle)",
    tag: "Clássico",
    skill: "The Eye of the United Dragon (ou Navegação do Mago)",
    note: "Foco em invocar Mago Negro rápido, ativar Círculo Mágico Negro e proteger com Alma Eterna / Navegação do Mago.",
    cards: [
      { name: "Mago Negro", en: "Dark Magician", qty: 3, role: "Core" },
      { name: "Maga da Ilusão Aprendiz", en: "Apprentice Illusion Magician", qty: 2, role: "Core" },
      { name: "Mago da Ilusão Negra", en: "Magician of Dark Illusion", qty: 2, role: "Core" },
      { name: "Círculo Mágico Negro", en: "Dark Magical Circle", qty: 3, role: "Core" },
      { name: "Navegação do Mago", en: "Magician Navigation", qty: 2, role: "Core" },
      { name: "Alma Eterna", en: "Eternal Soul", qty: 2, role: "Core" },
      { name: "Segredos da Magia Negra", en: "Secrets of Dark Magic", qty: 2, role: "Suporte" },
      { name: "Véu do Mago Negro", en: "Dark Magic Veil", qty: 1, role: "Suporte" },
      { name: "Tufão Espacial Místico", en: "Mystical Space Typhoon", qty: 2, role: "Staple" },
      { name: "Livro da Lua", en: "Book of Moon", qty: 2, role: "Staple" }
    ]
  },
  {
    id: "fast-combo",
    name: "HERO Combo Rápido (Explosão / OTK)",
    tag: "HERO",
    note: "Busca peças de fusão, busca de campo e compra extra para abrir jogadas em 1 turno.",
    cards: [
      { name: "Stratos, o Herói do Elemento", qty: 2, role: "Core" },
      { name: "EN - Engajar Neo Espaço", qty: 2, role: "Core" },
      { name: "Fusão Neos", qty: 2, role: "Core" },
      { name: "Polimerização", qty: 2, role: "Core" },
      { name: "Arte do Invocador", qty: 2, role: "Consistência" },
      { name: "Mudar a Máscara", qty: 2, role: "Combo" },
      { name: "Tufão Espacial Místico", en: "Mystical Space Typhoon", qty: 2, role: "Staple" },
      { name: "Livro da Lua", en: "Book of Moon", qty: 2, role: "Staple" },
      { name: "Mestre Nova, o Herói do Elemento", qty: 1, role: "Extra" },
      { name: "Neos Brilhante, o Herói do Elemento", qty: 1, role: "Extra" }
    ]
  },
  {
    id: "blue-eyes",
    name: "Olhos Azuis (Dragões / Beatdown)",
    tag: "Dragões",
    note: "Pressão com monstros de 3000 ATK, acesso rápido ao cemitério e fusões de alto impacto.",
    cards: [
      { name: "Dragão Branco de Olhos Azuis", qty: 3, role: "Core" },
      { name: "Dragão Sólido de Olhos Azuis", qty: 2, role: "Core" },
      { name: "Sábio com Azul nos Olhos", qty: 2, role: "Busca" },
      { name: "Mestre com Azul nos Olhos", qty: 2, role: "Recarga" },
      { name: "Fusão Definitiva", qty: 2, role: "Core" },
      { name: "Livro da Lua", en: "Book of Moon", qty: 2, role: "Staple" },
      { name: "Tufão Espacial Místico", en: "Mystical Space Typhoon", qty: 2, role: "Staple" }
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
    loadOwnedQtyOverrides();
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

function findCatalogMatches(item) {
  const nameEn = item.en ? normalizeName(item.en) : "";
  const target = normalizeName(item.name);
  return allCards.filter((c) => {
    if (nameEn && c.name_en && normalizeName(c.name_en) === nameEn) return true;
    const ptNorm = normalizeName(c.name_pt);
    return ptNorm === target || (target.length >= 6 && ptNorm.includes(target));
  });
}

function findCatalogCardByName(name) {
  return findCatalogMatches({ name })[0] || null;
}

function buildFallbackCardFromGuide(item) {
  const info = item.en ? DL_GUIDE_CARD_INFO[item.en] : null;
  if (info) {
    return {
      ...info,
      deck: "Guia Duel Links",
      is_core: true
    };
  }
  return {
    id: "",
    name_pt: item.name,
    name_en: item.en || "",
    type: item.role || "Carta",
    stats: "Consulte dentro do Yu-Gi-Oh! Duel Links",
    banlist: "Livre",
    deck: "Guia Duel Links",
    is_core: false,
    image: "",
    effect: "Carta ainda não catalogada no seu inventário. Confira no catálogo interno do Duel Links (botão 'Como obter').",
    obtain_dl: {
      structure_decks: [],
      boxes: [],
      other: ["Consulte a aba 'Como obter' dentro do Yu-Gi-Oh! Duel Links"],
      fastest_tip: "Pesquise o nome da carta no Catálogo de Cards do Duel Links e toque em 'Como obter'."
    }
  };
}

function renderCatalog(cards) {
  cardList.innerHTML = "";
  const totalCopies = cards.reduce((sum, c) => sum + getOwnedQty(c), 0);
  cardCount.textContent = `${cards.length} carta(s) única(s) • ${totalCopies} cópia(s) no total`;

  cards.forEach((card) => {
    const coreLabel = card.is_core ? "CORE" : "Suporte";
    const coreClass = card.is_core ? "core-yes" : "core-no";
    const catMeta = getCategoryMeta(card);
    const qty = getOwnedQty(card);

    const row = document.createElement("article");
    row.className = "card-row";
    row.innerHTML = `
      <img class="card-thumb" src="${card.image}" alt="${card.name_pt}" loading="lazy" />
      <div class="card-summary">
        <h3>${card.name_pt}</h3>
        <p class="card-meta">${card.type} • ${card.stats}</p>
        <div class="badges">
          <span class="badge ${catMeta.cls}">${catMeta.label}</span>
          <span class="badge ${coreClass}">${coreLabel}</span>
          <span class="badge ban-badge">${card.banlist}</span>
        </div>
        <p class="card-effect-short">${card.effect}</p>
        <div class="card-actions">
          <div class="qty-stepper" title="Ajustar quantas cópias você possui">
            <button type="button" class="qty-btn btn-qty-minus" aria-label="Diminuir cópias">−</button>
            <span class="qty-val">${qty}x</span>
            <button type="button" class="qty-btn btn-qty-plus" aria-label="Aumentar cópias">+</button>
          </div>
          <button class="btn-primary btn-small btn-add" ${qty <= 0 ? "disabled" : ""}>+ Deck</button>
          <button class="btn-secondary btn-small btn-zoom">Detalhes</button>
        </div>
      </div>
    `;

    row.querySelector(".card-thumb").addEventListener("click", () => openModal(card));
    row.querySelector(".btn-zoom").addEventListener("click", () => openModal(card));
    row.querySelector(".btn-add").addEventListener("click", () => addToDeck(card));
    row.querySelector(".btn-qty-minus").addEventListener("click", (e) => {
      e.stopPropagation();
      setOwnedQty(card, getOwnedQty(card) - 1);
      showToast(`${card.name_pt}: ${getOwnedQty(card)}x`);
    });
    row.querySelector(".btn-qty-plus").addEventListener("click", (e) => {
      e.stopPropagation();
      setOwnedQty(card, getOwnedQty(card) + 1);
      showToast(`${card.name_pt}: ${getOwnedQty(card)}x`);
    });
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
    const matchType =
      type === "all" ||
      (type.startsWith("cat:") ? getCategoryMeta(c).cat === type.slice(4) : (c.type || "").includes(type));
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

  const skillBanner = document.getElementById("guideSkillBanner");
  if (current.skill || current.banNote) {
    let html = "";
    if (current.skill) html += `<div><strong>Skill recomendada:</strong> ${current.skill}</div>`;
    if (current.banNote) html += `<div style="margin-top:0.25rem;color:#fcd34d;"><strong>Banlist:</strong> ${current.banNote}</div>`;
    skillBanner.innerHTML = html;
    skillBanner.classList.remove("hidden");
  } else {
    skillBanner.classList.add("hidden");
  }

  document.getElementById("guideStrategyNote").textContent = current.note;

  const comboEl = document.getElementById("guideComboNote");
  if (current.combo) {
    comboEl.textContent = current.combo;
    comboEl.classList.remove("hidden");
  } else {
    comboEl.classList.add("hidden");
  }

  const ownedEl = document.getElementById("guideOwnedList");
  const missingEl = document.getElementById("guideMissingList");
  ownedEl.innerHTML = "";
  missingEl.innerHTML = "";

  let totalNeeded = 0;
  let totalOwned = 0;

  current.cards.forEach((item) => {
    totalNeeded += item.qty;
    const matches = findCatalogMatches(item);
    const actualOwned = matches.reduce((sum, c) => sum + getOwnedQty(c), 0);
    const countedOwned = Math.min(actualOwned, item.qty);
    const missingQty = item.qty - countedOwned;
    totalOwned += countedOwned;

    const modalCard = matches[0] || buildFallbackCardFromGuide(item);
    const obtainInfo = (item.en && DL_GUIDE_CARD_INFO[item.en]?.obtain_dl) || modalCard.obtain_dl;
    const obtainHint = obtainInfo?.structure_decks?.[0] || obtainInfo?.boxes?.[0] || obtainInfo?.other?.[0] || "";

    if (countedOwned > 0) {
      const isComplete = missingQty === 0;
      const row = document.createElement("div");
      row.className = `guide-item ${isComplete ? "owned" : "partial"}`;
      row.innerHTML = `
        <div>
          <strong>${countedOwned}/${item.qty}x ${item.name}</strong>
          <small>${item.role} • ${isComplete ? "Completo no catálogo" : `Falta ${missingQty} cópia(s)`}</small>
          <span class="guide-hint">Toque para ver efeito e onde conseguir no jogo</span>
        </div>
        <span class="guide-status">${isComplete ? "TENHO" : "PARCIAL"}</span>
      `;
      row.addEventListener("click", () => openModal(modalCard, { isOwnedInCatalog: true, ownedCount: actualOwned, neededCount: item.qty }));
      ownedEl.appendChild(row);
    }

    if (missingQty > 0) {
      const row = document.createElement("div");
      row.className = `guide-item ${countedOwned > 0 ? "partial" : "missing"}`;
      row.innerHTML = `
        <div>
          <strong>${missingQty}x ${item.name}</strong>
          <small>${item.role} • ${countedOwned > 0 ? `Você já tem ${countedOwned}/${item.qty}` : "Ainda não está no catálogo"}</small>
          <span class="guide-hint">${obtainHint ? `📦 ${obtainHint} — toque p/ detalhes` : "Toque para ver como conseguir no Duel Links"}</span>
        </div>
        <span class="guide-status">${countedOwned > 0 ? "FALTA " + missingQty : "FALTA"}</span>
      `;
      row.addEventListener("click", () => openModal(modalCard, { isOwnedInCatalog: countedOwned > 0, ownedCount: actualOwned, neededCount: item.qty }));
      missingEl.appendChild(row);
    }
  });

  if (!ownedEl.children.length) ownedEl.innerHTML = `<p class="empty-msg">Nenhuma carta deste guia encontrada no catálogo atual.</p>`;
  if (!missingEl.children.length) missingEl.innerHTML = `<p class="empty-msg">Você já tem todas as cartas deste guia!</p>`;

  const totalMissing = Math.max(0, totalNeeded - totalOwned);
  const pct = totalNeeded > 0 ? Math.round((totalOwned / totalNeeded) * 100) : 0;

  document.getElementById("guidePercent").textContent = `${pct}%`;
  document.getElementById("guideOwnedCount").textContent = `${totalOwned}/${totalNeeded}`;
  document.getElementById("guideMissingCount").textContent = `${totalMissing}`;
  document.getElementById("guideProgressBar").style.width = `${pct}%`;
}

document.getElementById("btnLoadGuideToDeck").addEventListener("click", () => {
  const current = DECK_GUIDES.find((g) => g.id === selectedGuideId) || DECK_GUIDES[0];
  let added = 0;
  current.cards.forEach((item) => {
    const matches = findCatalogMatches(item);
    const toAdd = Math.min(matches.reduce((sum, c) => sum + getOwnedQty(c), 0), item.qty);
    if (toAdd > 0) {
      for (let i = 0; i < toAdd; i++) {
        if (addToDeck(matches[0], true)) added++;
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

function openModal(card, opts = {}) {
  activeModalCard = card;
  const imgEl = document.getElementById("modalImage");
  imgEl.src = card.image || "";
  imgEl.alt = card.name_pt || "";
  imgEl.style.display = card.image ? "block" : "none";

  document.getElementById("modalTitle").textContent = card.name_pt;
  document.getElementById("modalEnName").textContent = card.name_en || "";

  const modalCore = document.getElementById("modalCore");
  modalCore.textContent = card.is_core ? "CORE DO DECK" : "Suporte";
  modalCore.className = `badge ${card.is_core ? "core-yes" : "core-no"}`;

  document.getElementById("modalType").textContent = card.type || "";
  document.getElementById("modalBan").textContent = `Banlist: ${card.banlist || "Livre"}`;
  const deckText = opts.neededCount
    ? `No seu catálogo: ${opts.ownedCount}/${opts.neededCount} cópia(s) para este deck`
    : `Deck: ${card.deck || "Catálogo"}`;
  document.getElementById("modalDeck").textContent = deckText;
  document.getElementById("modalStats").textContent = card.stats || "";
  document.getElementById("modalEffect").textContent = card.effect || "";

  const modalQtyBox = document.getElementById("modalQtyBox");
  const modalQtyVal = document.getElementById("modalQtyValue");
  if (card.id && allCards.some((c) => c.id === card.id)) {
    modalQtyBox.style.display = "flex";
    modalQtyVal.textContent = String(getOwnedQty(card));
  } else {
    modalQtyBox.style.display = "none";
  }

  // Populate Duel Links obtainment box (Structure Decks, Boxes, Card Trader/Events)
  const dlMeta = (card.name_en && DL_GUIDE_CARD_INFO[card.name_en]) || null;
  const obtain = card.obtain_dl || dlMeta?.obtain_dl || null;
  const rarity = card.rarity || dlMeta?.rarity || "";
  const obtainBox = document.getElementById("modalObtainBox");
  const rarityEl = document.getElementById("modalRarity");
  const obtainContent = document.getElementById("modalObtainContent");

  if (obtain && (obtain.structure_decks?.length || obtain.boxes?.length || obtain.other?.length || obtain.fastest_tip)) {
    let html = "";
    if (obtain.structure_decks?.length) {
      html += `<div class="obtain-row"><strong>Deck Estrutural:</strong><ul class="obtain-list">${obtain.structure_decks.map((s) => `<li>${s}</li>`).join("")}</ul></div>`;
    }
    if (obtain.boxes?.length) {
      html += `<div class="obtain-row"><strong>Boxes / Packs:</strong><ul class="obtain-list">${obtain.boxes.map((b) => `<li>${b}</li>`).join("")}</ul></div>`;
    }
    if (obtain.other?.length) {
      html += `<div class="obtain-row"><strong>Outras formas (jogo):</strong><ul class="obtain-list">${obtain.other.map((o) => `<li>${o}</li>`).join("")}</ul></div>`;
    }
    if (obtain.fastest_tip) {
      html += `<div class="obtain-tip"><strong>⚡ Mais rápido no Duel Links:</strong> ${obtain.fastest_tip}</div>`;
    }
    obtainContent.innerHTML = html;
    rarityEl.textContent = rarity || "DL";
    rarityEl.style.display = "inline-flex";
    obtainBox.classList.remove("hidden");
  } else {
    obtainBox.classList.add("hidden");
  }

  if (opts.isOwnedInCatalog === false) {
    modalAddBtn.textContent = "Falta no seu catálogo (obtenha no jogo)";
    modalAddBtn.disabled = true;
  } else {
    modalAddBtn.textContent = "+ Adicionar ao Deck";
    modalAddBtn.disabled = false;
  }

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

document.getElementById("modalQtyMinus").addEventListener("click", () => {
  if (activeModalCard) {
    setOwnedQty(activeModalCard, getOwnedQty(activeModalCard) - 1);
    showToast(`${activeModalCard.name_pt}: ${getOwnedQty(activeModalCard)}x`);
  }
});
document.getElementById("modalQtyPlus").addEventListener("click", () => {
  if (activeModalCard) {
    setOwnedQty(activeModalCard, getOwnedQty(activeModalCard) + 1);
    showToast(`${activeModalCard.name_pt}: ${getOwnedQty(activeModalCard)}x`);
  }
});

initTheme();
loadCards();
