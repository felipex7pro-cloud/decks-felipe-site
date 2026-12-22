&lt;div align=&quot;center&quot;&gt;

# 🃏 Decks Felipe — Duel Links Deck Builder

**Portal web estático para consultar cartas, explorar guias de decks e simular mãos iniciais no Yu-Gi-Oh! Duel Links.**

[GitHub Pages](https://www.google.com/search?q=https%3A%2F%2Ffelipex7pro-cloud.github.io%2Fdecks-felipe-site%2F)
[Cartas Catalogadas](https://www.google.com/search?q=https%3A%2F%2Ffelipex7pro-cloud.github.io%2Fdecks-felipe-site%2F)
[Banlist](https://www.google.com/search?q=https%3A%2F%2Fwww.duellinksmeta.com%2F)
[](#%EF%B8%8F-tecnologias-e-fontes-de-dados)

[Acessar o site →](https://www.google.com/search?q=https%3A%2F%2Ffelipex7pro-cloud.github.io%2Fdecks-felipe-site%2F) · [Ver código](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Ffelipex7pro-cloud%2Fdecks-felipe-site)

&lt;/div&gt;

---

## ✨ Funcionalidades

- **Catálogo interativo** com todas as **260 entradas** da coleção pessoal (138 monstros e 122 magias/armadilhas), incluindo cópias repetidas.
- **Busca e filtros em tempo real** por nome, tipo de carta, cartas-chave (*core*) e status na banlist.
- **Modal de detalhes** ao clicar em qualquer carta: imagem oficial em alta resolução, atributo, nível/rank, ATK/DEF, banlist e efeito completo.
- **Guia de Decks prontos** com listas organizadas para *Mago Negro*, *Olhos Azuis*, *Combo Rápido* e versões *Meta*.
- **Montador de Deck** com contagem automática, agrupamento de cópias e checagem de limites da banlist do Duel Links.
- **Simulador de mão inicial** baseado em probabilidade hipergeométrica para testar consistência antes de duelar.

---

## 📊 Resumo do Catálogo

| Métrica | Quantidade |
| :--- | ---: |
| Total de entradas no `cards.json` | **260** |
| Cartas únicas (IDs distintos) | **255** |
| Cópias repetidas mantidas | **5** |
| Cartas-chave (*core*) sinalizadas | **41** |

> **Cópias repetidas incluídas:** *2× Dragão Branco de Olhos Azuis*, *2× Dragão Negro de Olhos Vermelhos*, *3× Mago Negro* e *2× Paladino Negro*.

### Status na Banlist (Speed Duel)

| Status | Cartas |
| :--- | ---: |
| 🟢 Livre | 247 |
| 🔴 Limitada (1) | 6 |
| 🟠 Semi-Limitada (2) | 4 |
| 🟡 Limitada (3) | 3 |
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
- **Hospedagem:** [GitHub Pages](https://www.google.com/search?q=https%3A%2F%2Fpages.github.com%2F) (deploy automático a partir da branch `main`).
- **Dados e artes das cartas:** [YGOProDeck API](https://www.google.com/search?q=https%3A%2F%2Fygoprodeck.com%2Fapi-guide%2F) (IDs oficiais de 8 dígitos, imagens, atributos e efeitos).
- **Banlist do Duel Links:** [Duel Links Meta](https://www.google.com/search?q=https%3A%2F%2Fwww.duellinksmeta.com%2F).

---

## 🚀 Como Atualizar o Catálogo

1. Edite ou substitua o arquivo **`cards.json`** na raiz da branch `main` mantendo o schema padrão de cada carta (`id`, `deck`, `is_core`, `name_pt`, `name_en`, `type`, `stats`, `banlist`, `image`, `effect`).
2. Faça o commit das alterações no GitHub.
3. O **GitHub Pages** republica o site automaticamente em cerca de 1 minuto.

---

&lt;div align=&quot;center&quot;&gt;

Feito para organizar e testar decks de **Yu-Gi-Oh! Duel Links** · Projeto pessoal sem fins lucrativos.

*Yu-Gi-Oh! e todos os materiais relacionados são marcas registradas da Konami Digital Entertainment.*

&lt;/div&gt;
