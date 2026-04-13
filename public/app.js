const form = document.getElementById("analyze-form");
const statusLabel = document.getElementById("status");
const resultsEl = document.getElementById("results");
const summaryEl = document.getElementById("summary");
const fileInput = document.getElementById("collection-file");
const textInput = document.getElementById("collection-input");
const carouselShell = document.getElementById("carousel-shell");
const resultsCountEl = document.getElementById("results-count");
const prevDeckButton = document.getElementById("prev-deck");
const nextDeckButton = document.getElementById("next-deck");
const saveCollectionButton = document.getElementById("save-collection");
const mergeCollectionButton = document.getElementById("merge-collection");
const loadCollectionButton = document.getElementById("load-collection");
const savedSummaryEl = document.getElementById("saved-summary");
const savedListEl = document.getElementById("saved-list");
const savedCardQtyInput = document.getElementById("saved-card-qty");
const savedCardNameInput = document.getElementById("saved-card-name");
const addSavedCardButton = document.getElementById("add-saved-card");
const clearSavedButton = document.getElementById("clear-saved");

const STORAGE_KEY = "mana-forge-saved-collection";

let currentDecks = [];
let currentDeckIndex = 0;
let savedCollection = [];

function normalizeCardName(name = "") {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

function parseCollectionInput(rawText) {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return [];
  }

  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    const parsed = JSON.parse(trimmed);
    const list = Array.isArray(parsed) ? parsed : parsed.cards ?? [];
    return list
      .map((item) => ({
        name: String(item.name ?? "").trim(),
        quantity: Number(item.quantity ?? item.count ?? 1) || 1
      }))
      .filter((item) => item.name);
  }

  const lines = trimmed.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (!lines.length) {
    return [];
  }

  const lowerFirst = lines[0].toLowerCase();
  if (lowerFirst.includes("name") && (lowerFirst.includes("quantity") || lowerFirst.includes("count"))) {
    const headers = lines[0].split(",").map((part) => part.trim().toLowerCase());
    const nameIndex = headers.indexOf("name");
    const quantityIndex = headers.indexOf("quantity") === -1 ? headers.indexOf("count") : headers.indexOf("quantity");

    return lines.slice(1).map((line) => {
      const parts = line.split(",").map((part) => part.trim().replace(/^"|"$/g, ""));
      return {
        name: parts[nameIndex] ?? "",
        quantity: Number(parts[quantityIndex] ?? 1) || 1
      };
    }).filter((item) => item.name);
  }

  return lines.map((line) => {
    const csvMatch = line.match(/^(\d+)\s*,\s*([^,]+).*$/);
    if (csvMatch) {
      return {
        quantity: Number(csvMatch[1]) || 1,
        name: csvMatch[2].trim()
      };
    }

    const quantityMatch = line.match(/^(\d+)\s+(.+)$/);
    if (quantityMatch) {
      return {
        quantity: Number(quantityMatch[1]) || 1,
        name: quantityMatch[2].trim()
      };
    }

    return {
      quantity: 1,
      name: line
    };
  }).filter((item) => item.name);
}

function consolidateCollection(items) {
  const map = new Map();

  items.forEach((item) => {
    const normalized = normalizeCardName(item.name);
    if (!normalized) {
      return;
    }

    const existing = map.get(normalized) ?? { name: item.name.trim(), quantity: 0 };
    existing.quantity += Number(item.quantity) || 0;
    if (!existing.name || existing.name === normalized) {
      existing.name = item.name.trim();
    }
    map.set(normalized, existing);
  });

  return [...map.values()]
    .filter((item) => item.quantity > 0)
    .sort((left, right) => left.name.localeCompare(right.name));
}

function savedCollectionToText(items) {
  return items.map((item) => `${item.quantity} ${item.name}`).join("\n");
}

function persistSavedCollection() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ cards: savedCollection }));
}

function renderSavedCollection() {
  if (!savedCollection.length) {
    savedSummaryEl.classList.add("empty-state");
    savedSummaryEl.textContent = "No saved collection yet. Use `Replace saved` or `Merge into saved`.";
    savedListEl.innerHTML = "";
    return;
  }

  const totalCards = savedCollection.reduce((sum, item) => sum + item.quantity, 0);
  savedSummaryEl.classList.remove("empty-state");
  savedSummaryEl.innerHTML = `
    <p class="meta">Single collection</p>
    <h3>${savedCollection.length} unique cards, ${totalCards} total cards</h3>
    <p>New pack additions merge into this one saved collection. Deck recommendations are generated from the same pool.</p>
  `;

  savedListEl.innerHTML = savedCollection
    .map(
      (item, index) => `
        <div class="saved-item">
          <input class="saved-qty" data-index="${index}" type="number" min="1" value="${item.quantity}" />
          <input class="saved-name" data-index="${index}" type="text" value="${item.name}" />
          <button type="button" class="secondary-button saved-update" data-index="${index}">Update</button>
          <button type="button" class="secondary-button saved-remove" data-index="${index}">Remove</button>
        </div>
      `
    )
    .join("");

  savedListEl.querySelectorAll(".saved-update").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.index);
      const quantity = Number(savedListEl.querySelector(`.saved-qty[data-index="${index}"]`).value) || 1;
      const name = savedListEl.querySelector(`.saved-name[data-index="${index}"]`).value.trim();
      if (!name) {
        return;
      }

      savedCollection[index] = { name, quantity };
      savedCollection = consolidateCollection(savedCollection);
      persistSavedCollection();
      renderSavedCollection();
      statusLabel.textContent = "Saved collection updated.";
    });
  });

  savedListEl.querySelectorAll(".saved-remove").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.index);
      savedCollection.splice(index, 1);
      savedCollection = consolidateCollection(savedCollection);
      persistSavedCollection();
      renderSavedCollection();
      statusLabel.textContent = "Card removed from saved collection.";
    });
  });
}

function buildCardLinks(cardName) {
  const encoded = encodeURIComponent(cardName);
  return {
    scryfall: `https://scryfall.com/search?q=${encoded}`,
    tcgplayer: `https://www.tcgplayer.com/search/all/product?q=${encoded}`,
    cardKingdom: `https://www.cardkingdom.com/catalog/search?search=header&filter%5Bname%5D=${encoded}`
  };
}

function renderUpgradeItem(card) {
  const links = buildCardLinks(card.name);
  return `
    <li class="upgrade-item">
      <div class="upgrade-copy">
        <span>${card.name} • ${card.priority} • ${card.estimatedPrice} • ${card.reason}</span>
      </div>
      <div class="upgrade-links">
        <a href="${links.scryfall}" target="_blank" rel="noreferrer">View card</a>
        <a href="${links.tcgplayer}" target="_blank" rel="noreferrer">Buy on TCGplayer</a>
        <a href="${links.cardKingdom}" target="_blank" rel="noreferrer">Card Kingdom</a>
      </div>
    </li>
  `;
}

function getPreferences() {
  const colors = Array.from(document.querySelectorAll('input[name="colors"]:checked')).map(
    (input) => input.value
  );

  return {
    colors,
    format: document.getElementById("format").value,
    budget: document.getElementById("budget").value.trim(),
    powerBand: document.getElementById("power-band").value,
    commanderFirst: document.getElementById("commander-first").checked
  };
}

function downloadTextFile(filename, content, mimeType = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function buildSkeletonText(deck) {
  return deck.skeleton
    .map((item) => `${item.quantity} ${item.name} [${item.section}] - ${item.status}`)
    .join("\n");
}

function buildSkeletonCsv(deck) {
  return [
    "quantity,name,section,status",
    ...deck.skeleton.map((item) => `${item.quantity},"${item.name.replaceAll("\"", "\"\"")}",${item.section},${item.status}`)
  ].join("\n");
}

function exportDeckSkeleton(format) {
  if (!currentDecks.length) {
    return;
  }

  const deck = currentDecks[currentDeckIndex];
  const slug = deck.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  if (format === "json") {
    downloadTextFile(`${slug}-skeleton.json`, JSON.stringify(deck.skeleton, null, 2), "application/json;charset=utf-8");
    return;
  }

  if (format === "csv") {
    downloadTextFile(`${slug}-skeleton.csv`, buildSkeletonCsv(deck), "text/csv;charset=utf-8");
    return;
  }

  downloadTextFile(`${slug}-skeleton.txt`, buildSkeletonText(deck));
}

function saveCollectionLocally() {
  savedCollection = consolidateCollection(parseCollectionInput(textInput.value));
  persistSavedCollection();
  renderSavedCollection();
  statusLabel.textContent = "Saved collection replaced.";
}

function mergeCollectionLocally() {
  const merged = consolidateCollection([
    ...savedCollection,
    ...parseCollectionInput(textInput.value)
  ]);
  savedCollection = merged;
  persistSavedCollection();
  renderSavedCollection();
  statusLabel.textContent = "Current cards merged into the one saved collection.";
}

function loadCollectionLocally(showStatus = true) {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    if (showStatus) {
      statusLabel.textContent = "No saved collection found.";
    }
    return;
  }

  const payload = JSON.parse(saved);
  savedCollection = consolidateCollection(payload.cards ?? []);
  textInput.value = savedCollectionToText(savedCollection);
  renderSavedCollection();
  if (showStatus) {
    statusLabel.textContent = "Saved collection loaded.";
  }
}

function addSavedCard() {
  const quantity = Number(savedCardQtyInput.value) || 1;
  const name = savedCardNameInput.value.trim();
  if (!name) {
    statusLabel.textContent = "Enter a card name first.";
    return;
  }

  savedCollection = consolidateCollection([...savedCollection, { name, quantity }]);
  persistSavedCollection();
  renderSavedCollection();
  savedCardQtyInput.value = "1";
  savedCardNameInput.value = "";
  statusLabel.textContent = "Card added to saved collection.";
}

function clearSavedCollection() {
  savedCollection = [];
  persistSavedCollection();
  renderSavedCollection();
  statusLabel.textContent = "Saved collection cleared.";
}

function renderSummary(analysis, parsedCards) {
  const { summary, budgetCap, topThemes } = analysis;

  summaryEl.classList.remove("empty-state");
  summaryEl.innerHTML = `
    <p class="meta">Collection overview</p>
    <h3>${parsedCards} parsed entries, ${summary.cards} total cards, ${summary.uniqueCards} unique</h3>
    <p>
      Lands: ${summary.lands} • Ramp: ${summary.ramp} • Interaction: ${summary.interaction} • Draw: ${summary.draw}
    </p>
    <p>
      Color spread: W ${summary.byColor.W}, U ${summary.byColor.U}, B ${summary.byColor.B}, R ${summary.byColor.R}, G ${summary.byColor.G}
    </p>
    <p>
      Strongest themes: ${(topThemes ?? []).join(", ") || "general staples"} • Budget cap: ${budgetCap === null ? "none" : `$${budgetCap}`}
    </p>
  `;
}

function updateCarouselControls() {
  const total = currentDecks.length;
  if (total === 0) {
    resultsCountEl.textContent = "0 suggestions";
    prevDeckButton.disabled = true;
    nextDeckButton.disabled = true;
    carouselShell.classList.add("is-hidden");
    return;
  }

  carouselShell.classList.remove("is-hidden");
  resultsCountEl.textContent = `Suggestion ${currentDeckIndex + 1} of ${total}`;
  const disableNav = total <= 1;
  prevDeckButton.disabled = disableNav;
  nextDeckButton.disabled = disableNav;
}

function renderCurrentDeck() {
  if (currentDecks.length === 0) {
    resultsEl.innerHTML = "";
    updateCarouselControls();
    return;
  }

  const deck = currentDecks[currentDeckIndex];
  resultsEl.innerHTML = `
    <article class="deck-card">
      <div class="deck-head">
        <div>
          <p class="meta">${deck.format}</p>
          <h3>${deck.name}</h3>
        </div>
        <div class="score-pill">${deck.readinessScore}%</div>
      </div>
      <div class="tag-row">
        <span class="tag">${deck.colors.join("/")}</span>
        <span class="tag">${deck.powerBand}</span>
        <span class="tag">${deck.confidence}</span>
        <span class="tag">${deck.themes.join(", ")}</span>
      </div>
      <p>${deck.plan}</p>
      ${
        deck.commanderSuggestion
          ? `<div class="list-block">
              <h4>Commander suggestion</h4>
              <p><span class="inline-emphasis">${deck.commanderSuggestion.name}</span> • ${
                deck.commanderSuggestion.owned ? "already owned" : "not currently in collection"
              } • ${
                deck.commanderSuggestion.affordable ? "fits stated budget" : "outside stated budget"
              }</p>
            </div>`
          : ""
      }
      <div class="list-block">
        <h4>Why it fits</h4>
        <ul>${deck.reasons.map((reason) => `<li>${reason}</li>`).join("")}</ul>
      </div>
      <div class="list-block">
        <h4>Score breakdown</h4>
        <p>${deck.rankingExplanation}</p>
        <div class="tag-row">
          <span class="tag">Ownership ${deck.scoreBreakdown.ownership}%</span>
          <span class="tag">Colors ${deck.scoreBreakdown.colors}%</span>
          <span class="tag">Infrastructure ${deck.scoreBreakdown.infrastructure}%</span>
          <span class="tag">Themes ${deck.scoreBreakdown.themes}%</span>
          ${
            deck.commanderSuggestion
              ? `<span class="tag">Commander ${deck.scoreBreakdown.commander}%</span>`
              : ""
          }
        </div>
      </div>
      <div class="list-block">
        <h4>Missing core pieces</h4>
        <ul>
          ${
            deck.missingCards.length
              ? deck.missingCards
                  .map(
                    (card) =>
                      `<li>${card.name} • missing ${card.missing} • ${card.role} • ${card.importance}</li>`
                  )
                  .join("")
              : "<li>No core gaps detected in the starter shell.</li>"
          }
        </ul>
      </div>
      <div class="list-block">
        <h4>Recommended buys</h4>
        <ul>
          ${deck.upgrades
            .map((card) => renderUpgradeItem(card))
            .join("")}
        </ul>
        <p>Estimated added spend: ${deck.upgradeEstimate ? `$${deck.upgradeEstimate}` : "$0"}</p>
      </div>
      <div class="list-block">
        <h4>Deck skeleton export</h4>
        <p>Owned cards and missing core slots are included in the exported shell.</p>
        <div class="upgrade-links">
          <button type="button" class="link-button" data-export="txt">Download TXT</button>
          <button type="button" class="link-button" data-export="csv">Download CSV</button>
          <button type="button" class="link-button" data-export="json">Download JSON</button>
        </div>
      </div>
    </article>
  `;
  updateCarouselControls();

  resultsEl.querySelectorAll("[data-export]").forEach((button) => {
    button.addEventListener("click", () => exportDeckSkeleton(button.dataset.export));
  });
}

function renderDecks(decks) {
  currentDecks = decks;
  currentDeckIndex = 0;
  renderCurrentDeck();
}

function showPreviousDeck() {
  if (currentDecks.length <= 1) {
    return;
  }

  currentDeckIndex = (currentDeckIndex - 1 + currentDecks.length) % currentDecks.length;
  renderCurrentDeck();
}

function showNextDeck() {
  if (currentDecks.length <= 1) {
    return;
  }

  currentDeckIndex = (currentDeckIndex + 1) % currentDecks.length;
  renderCurrentDeck();
}

async function analyzeCollection(event) {
  event.preventDefault();
  const collectionText = textInput.value;

  statusLabel.textContent = "Analyzing collection...";
  currentDecks = [];
  currentDeckIndex = 0;
  resultsEl.innerHTML = "";
  updateCarouselControls();

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        collectionText,
        preferences: getPreferences()
      })
    });

    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error ?? "Analysis failed.");
    }

    renderSummary(payload.analysis, payload.parsedCards);
    renderDecks(payload.analysis.decks);
    statusLabel.textContent = "Analysis complete.";
  } catch (error) {
    statusLabel.textContent = error.message;
    summaryEl.classList.add("empty-state");
    summaryEl.textContent = error.message;
    currentDecks = [];
    currentDeckIndex = 0;
    resultsEl.innerHTML = "";
    updateCarouselControls();
  }
}

async function importCollectionFile() {
  const [file] = fileInput.files;
  if (!file) {
    return;
  }

  const content = await file.text();
  textInput.value = content;
  statusLabel.textContent = `Loaded ${file.name}.`;
}

fileInput.addEventListener("change", importCollectionFile);
prevDeckButton.addEventListener("click", showPreviousDeck);
nextDeckButton.addEventListener("click", showNextDeck);
saveCollectionButton.addEventListener("click", saveCollectionLocally);
mergeCollectionButton.addEventListener("click", mergeCollectionLocally);
loadCollectionButton.addEventListener("click", loadCollectionLocally);
addSavedCardButton.addEventListener("click", addSavedCard);
clearSavedButton.addEventListener("click", clearSavedCollection);
form.addEventListener("submit", analyzeCollection);
loadCollectionLocally(false);
renderSavedCollection();
updateCarouselControls();
