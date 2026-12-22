<div align="center">

# 🃏 Decks Felipe — Duel Links Deck Builder

**Portal web estático para consultar cartas, explorar guias de decks e simular mãos iniciais no Yu-Gi-Oh! Duel Links.**

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Live-2ea44f?style=for-the-badge&logo=githubpages&logoColor=white)](https://felipex7pro-cloud.github.io/decks-felipe-site/)
[![Cartas Catalogadas](https://img.shields.io/badge/Cartas-344%20cartas%20%C3%BAnicas%20(371%20c%C3%B3pias)-3b82f6?style=for-the-badge)](https://felipex7pro-cloud.github.io/decks-felipe-site/)
[![Banlist](https://img.shields.io/badge/Formato-Speed%20Duel%20(Duel%20Links)-8b5cf6?style=for-the-badge)](https://www.duellinksmeta.com/)
[![Stack](https://img.shields.io/badge/Stack-HTML%20%7C%20CSS%20%7C%20JS-0f172a?style=for-the-badge)](#%EF%B8%8F-tecnologias-e-fontes-de-dados)

[**Acessar o site →**](https://felipex7pro-cloud.github.io/decks-felipe-site/) · [**Ver código**](https://github.com/felipex7pro-cloud/decks-felipe-site)

</div>

---

## ✨ Funcionalidades

- **Catálogo interativo** com todas as **344 cartas únicas (371 cópias)** da coleção pessoal organizadas em Monstros (Main Deck), Extra Deck, Magias e Armadilhas.
- **Busca e filtros em tempo real** por nome, tipo de carta, cartas-chave (*core*) e status na banlist.
- **Modal de detalhes** ao clicar em qualquer carta: imagem oficial em alta resolução, atributo, nível/rank, ATK/DEF, banlist e efeito completo.
- **Guia de Decks prontos** com listas organizadas para *Mago Negro*, *Olhos Azuis*, *Combo Rápido* e versões *Meta*.
- **Montador de Deck** com contagem automática, agrupamento de cópias e checagem de limites da banlist do Duel Links.
- **Simulador de mão inicial** baseado em probabilidade hipergeométrica para testar consistência antes de duelar.

---

## 📊 Resumo do Catálogo

| Métrica | Quantidade |
| :--- | ---: |
| Total de cartas únicas no `cards.json` | **344** |
| Total de cópias catalogadas | **371** |
| Monstros (Main Deck) | **183** (209 cópias) |
| Extra Deck (Fusão/Sincro/Xyz/Link) | **39** (40 cópias) |

> **Cópias repetidas incluídas:** *2× Dragão Branco de Olhos Azuis*, *2× Dragão Negro de Olhos Vermelhos*, *3× Mago Negro* e *2× Paladino Negro*.

### Status na Banlist (Speed Duel)

| Status | Cartas |
| :--- | ---: |
| 🟢 Livre | 329 |
| 🔴 Limitada (1) | 7 |
| 🟠 Semi-Limitada (2) | 4 |
| 🟡 Limitada (3) | 4 |
| ⛔ Proibida (0) | 0 |

---

## 🗂️ Estrutura do Projeto

```text
decks-felipe-site/
├── index.html   # Estrutura da interface, abas, filtros e modais
├── style.css    # Estilos responsivos (desktop e mobile) e Guia de Decks
├── script.js    # Lógica do catálogo, montador, guias e simulador hipergeométrico
├── cards.json   # Base de dados estática com as 260 entradas validadas
└── README.md    # Documentação do repositório
```

---

## 🛠️ Tecnologias e Fontes de Dados

- **Frontend:** HTML5, CSS3 e JavaScript puro (ES6+), sem dependências de build ou frameworks pesados.
- **Hospedagem:** [GitHub Pages](https://pages.github.com/) (deploy automático a partir da branch `main`).
- **Dados e artes das cartas:** [YGOProDeck API](https://ygoprodeck.com/api-guide/) (IDs oficiais de 8 dígitos, imagens, atributos e efeitos).
- **Banlist do Duel Links:** [Duel Links Meta](https://www.duellinksmeta.com/).

---

## 🚀 Como Atualizar o Catálogo

1. Edite ou substitua o arquivo **`cards.json`** na raiz da branch `main` mantendo o schema padrão de cada carta (`id`, `deck`, `is_core`, `name_pt`, `name_en`, `type`, `stats`, `banlist`, `image`, `effect`).
2. Faça o commit das alterações no GitHub.
3. O **GitHub Pages** republica o site automaticamente em cerca de 1 minuto.

---

<div align="center">

Feito para organizar e testar decks de **Yu-Gi-Oh! Duel Links** · Projeto pessoal sem fins lucrativos.

*Yu-Gi-Oh! e todos os materiais relacionados são marcas registradas da Konami Digital Entertainment.*

</div>
