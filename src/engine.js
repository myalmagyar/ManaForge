import { deckArchetypes } from "./data/decks.js";

const COLORS = ["W", "U", "B", "R", "G"];

const BASIC_LANDS = new Set(["plains", "island", "swamp", "mountain", "forest", "wastes"]);
const LOW_SIGNAL_TAGS = new Set(["spell", "land"]);

const TAG_RULES = [
  { tag: "ramp", match: ["sol ring", "signet", "talisman", "cultivate", "kodama", "llanowar", "mystic", "treasure", "sakura-tribe elder"] },
  { tag: "draw", match: ["study", "consider", "ponder", "preordain", "rites", "dispute", "skullclamp", "project", "deluge"] },
  { tag: "interaction", match: ["counterspell", "push", "bolt", "plowshares", "deluge", "within", "farewell", "thoughtseize"] },
  { tag: "tokens", match: ["parallel lives", "epicure", "reinforcements", "pyromancer", "cadira", "procession"] },
  { tag: "graveyard", match: ["animate dead", "victimize", "meren", "gitrog", "loam", "witness"] },
  { tag: "sacrifice", match: ["blood artist", "mayhem devil", "rites", "dispute", "bombardment", "tower"] },
  { tag: "lifegain", match: ["soul warden", "ajani", "cliffhaven", "authority"] },
  { tag: "control", match: ["counterspell", "verdict", "shark typhoon", "memory deluge", "thoughtseize"] },
  { tag: "spells", match: ["ponder", "preordain", "consider", "counterspell", "bolt", "iteration"] },
  { tag: "big-creatures", match: ["ghalta", "goreclaw", "wildspeaker", "expertise"] },
  { tag: "vehicles", match: ["chariot", "skysovereign"] }
];

function normalizeCardName(name = "") {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

function splitCsvLine(line) {
  const values = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];

    if (char === "\"") {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      values.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  values.push(current.trim());
  return values;
}

function parseColorString(colorText) {
  return colorText
    .split(/[|/ ]/)
    .map((token) => token.trim().toUpperCase())
    .filter((token) => COLORS.includes(token));
}

function inferColors(name = "") {
  const normalized = normalizeCardName(name);
  const colors = [];
  if (["plains", "swords to plowshares", "smothering tithe", "soul warden", "ajani's pridemate"].some((term) => normalized.includes(term))) colors.push("W");
  if (["island", "counterspell", "ponder", "preordain", "consider", "rhystic study"].some((term) => normalized.includes(term))) colors.push("U");
  if (["swamp", "animate dead", "victimize", "blood artist", "thoughtseize", "fatal push"].some((term) => normalized.includes(term))) colors.push("B");
  if (["mountain", "lightning bolt", "mayhem devil", "voldaren epicure", "gleeful demolition"].some((term) => normalized.includes(term))) colors.push("R");
  if (["forest", "cultivate", "kodama", "llanowar", "elvish mystic", "eternal witness"].some((term) => normalized.includes(term))) colors.push("G");
  return colors;
}

function inferTags(name = "", category = "", typeLine = "") {
  const normalized = normalizeCardName(name);
  const tags = new Set();

  if (category) {
    tags.add(category);
  }

  if (BASIC_LANDS.has(normalized) || typeLine.toLowerCase().includes("land")) {
    tags.add("land");
  }

  for (const rule of TAG_RULES) {
    if (rule.match.some((needle) => normalized.includes(needle))) {
      tags.add(rule.tag);
    }
  }

  return [...tags];
}

function inferCategory(name, typeLine) {
  const normalizedName = normalizeCardName(name);
  const normalizedTypeLine = typeLine.toLowerCase();

  if (BASIC_LANDS.has(normalizedName) || normalizedTypeLine.includes("land")) {
    return "land";
  }

  if (inferTags(name, "", typeLine).includes("ramp")) {
    return "ramp";
  }

  if (inferTags(name, "", typeLine).includes("interaction")) {
    return "interaction";
  }

  if (inferTags(name, "", typeLine).includes("draw")) {
    return "draw";
  }

  return "spell";
}

function parseBudget(budgetText = "") {
  const normalized = String(budgetText).trim().toLowerCase();
  if (!normalized || normalized === "budgetless" || normalized === "no limit" || normalized === "unlimited") {
    return Number.POSITIVE_INFINITY;
  }

  const match = normalized.match(/(\d+(\.\d+)?)/);
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
}

function powerBandRank(powerBand = "") {
  const order = ["Kitchen Table", "Focused Casual", "Mid Power", "Competitive Shell"];
  const index = order.indexOf(powerBand);
  return index === -1 ? 0 : index;
}

export function parseCollectionText(rawText) {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return [];
  }

  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    const data = JSON.parse(trimmed);
    const list = Array.isArray(data) ? data : data.cards ?? [];
    return list
      .map((item) => normalizeCollectionItem(item))
      .filter((item) => item.name);
  }

  const lines = trimmed.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (!lines.length) {
    return [];
  }

  const firstColumns = splitCsvLine(lines[0]).map((value) => value.toLowerCase());
  const isHeaderCsv = firstColumns.includes("name") && (firstColumns.includes("quantity") || firstColumns.includes("count"));

  if (isHeaderCsv) {
    const headerMap = new Map(firstColumns.map((column, index) => [column, index]));
    return lines.slice(1).map((line) => {
      const row = splitCsvLine(line);
      return normalizeCollectionItem({
        name: row[headerMap.get("name")] ?? "",
        quantity: row[headerMap.get("quantity")] ?? row[headerMap.get("count")] ?? 1,
        category: row[headerMap.get("category")] ?? "",
        colors: parseColorString(row[headerMap.get("colors")] ?? ""),
        typeLine: row[headerMap.get("typeline")] ?? row[headerMap.get("type")] ?? "",
        tags: (row[headerMap.get("tags")] ?? "").split(/[|/]/).map((tag) => tag.trim()).filter(Boolean)
      });
    }).filter((item) => item.name);
  }

  return lines.map((line) => {
    const csvParts = splitCsvLine(line);
    if (csvParts.length >= 2 && /^\d+$/.test(csvParts[0])) {
      return normalizeCollectionItem({
        quantity: csvParts[0],
        name: csvParts[1],
        category: csvParts[2] ?? "",
        colors: parseColorString(csvParts[3] ?? ""),
        typeLine: csvParts[4] ?? ""
      });
    }

    const quantityMatch = line.match(/^(\d+)\s+(.+)$/);
    if (quantityMatch) {
      return normalizeCollectionItem({
        quantity: quantityMatch[1],
        name: quantityMatch[2]
      });
    }

    return normalizeCollectionItem({ quantity: 1, name: line });
  }).filter((item) => item.name);
}

function normalizeCollectionItem(item) {
  const name = String(item.name ?? "").trim();
  const typeLine = String(item.typeLine ?? "");
  const category = String(item.category ?? "").trim() || inferCategory(name, typeLine);
  const colors = Array.isArray(item.colors) && item.colors.length ? item.colors : inferColors(name);
  const tags = Array.isArray(item.tags) && item.tags.length ? item.tags : inferTags(name, category, typeLine);

  return {
    name,
    normalized: normalizeCardName(name),
    quantity: Number(item.quantity ?? item.count ?? 1) || 1,
    category,
    colors,
    typeLine,
    tags
  };
}

function cardMapFromCollection(collection) {
  const map = new Map();

  for (const item of collection) {
    if (!item.normalized) {
      continue;
    }

    const existing = map.get(item.normalized) ?? {
      ...item,
      quantity: 0,
      tags: []
    };

    existing.quantity += Number(item.quantity) || 0;
    existing.tags = [...new Set([...(existing.tags ?? []), ...(item.tags ?? [])])];
    if (!existing.colors?.length && item.colors?.length) {
      existing.colors = item.colors;
    }
    map.set(item.normalized, existing);
  }

  return map;
}

function importanceWeight(importance) {
  if (importance === "high") return 1.5;
  if (importance === "medium") return 1;
  return 0.65;
}

function summarizeCollection(collectionMap) {
  const totals = {
    cards: 0,
    uniqueCards: collectionMap.size,
    lands: 0,
    ramp: 0,
    interaction: 0,
    draw: 0,
    byColor: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 },
    tags: {}
  };

  for (const entry of collectionMap.values()) {
    const quantity = Number(entry.quantity) || 0;
    totals.cards += quantity;

    if (entry.category === "land" || entry.tags.includes("land")) totals.lands += quantity;
    if (entry.category === "ramp" || entry.tags.includes("ramp")) totals.ramp += quantity;
    if (entry.category === "interaction" || entry.tags.includes("interaction")) totals.interaction += quantity;
    if (entry.category === "draw" || entry.tags.includes("draw")) totals.draw += quantity;

    const colors = entry.colors?.length ? entry.colors : ["C"];
    for (const color of colors) {
      if (totals.byColor[color] !== undefined) totals.byColor[color] += quantity;
    }

    for (const tag of entry.tags ?? []) {
      totals.tags[tag] = (totals.tags[tag] ?? 0) + quantity;
    }
  }

  return totals;
}

function strongestMeaningfulThemes(summary) {
  return Object.entries(summary.tags)
    .filter(([tag]) => !LOW_SIGNAL_TAGS.has(tag))
    .sort((left, right) => right[1] - left[1])
    .slice(0, 4)
    .map(([tag]) => tag);
}

function findMissingCards(deck, collectionMap) {
  return deck.requiredCards
    .map((card) => {
      const owned = collectionMap.get(normalizeCardName(card.name))?.quantity ?? 0;
      const missing = Math.max(card.quantity - owned, 0);
      return missing > 0 ? { ...card, missing, owned } : null;
    })
    .filter(Boolean);
}

function scoreCardOwnership(deck, collectionMap) {
  let totalWeight = 0;
  let ownedWeight = 0;

  for (const card of deck.requiredCards) {
    const weight = importanceWeight(card.importance) * card.quantity;
    totalWeight += weight;
    const owned = collectionMap.get(normalizeCardName(card.name))?.quantity ?? 0;
    ownedWeight += Math.min(owned, card.quantity) * importanceWeight(card.importance);
  }

  return totalWeight ? ownedWeight / totalWeight : 0;
}

function scoreColorFit(deck, summary) {
  const relevant = deck.colors.map((color) => summary.byColor[color] ?? 0);
  const total = relevant.reduce((sum, value) => sum + value, 0);
  const target = deck.format === "Commander" ? deck.colors.length * 7 : deck.colors.length * 14;
  return Math.min(total / Math.max(target, 1), 1);
}

function scoreInfrastructure(deck, summary) {
  if (deck.format === "Commander") {
    const landScore = Math.min(summary.lands / 34, 1);
    const rampScore = Math.min(summary.ramp / 8, 1);
    const interactionScore = Math.min(summary.interaction / 8, 1);
    const drawScore = Math.min(summary.draw / 7, 1);
    return (landScore + rampScore + interactionScore + drawScore) / 4;
  }

  const landScore = Math.min(summary.lands / 22, 1);
  const interactionScore = Math.min(summary.interaction / 8, 1);
  const drawScore = Math.min(summary.draw / 5, 1);
  return (landScore + interactionScore + drawScore) / 3;
}

function scoreThemeFit(deck, summary) {
  if (!deck.themes?.length) {
    return 0.5;
  }

  const themeTotal = deck.themes.reduce((sum, theme) => sum + Math.min((summary.tags[theme] ?? 0) / 4, 1), 0);
  return themeTotal / deck.themes.length;
}

function chooseCommander(deck, collectionMap, budgetCap) {
  if (!deck.commanders?.length) {
    return null;
  }

  const ranked = deck.commanders
    .map((candidate) => {
      const owned = collectionMap.get(normalizeCardName(candidate.name))?.quantity ?? 0;
      const affordable = budgetCap === Number.POSITIVE_INFINITY || candidate.budget <= budgetCap;
      const score = (owned ? 2 : 0) + importanceWeight(candidate.importance) + (affordable ? 0.4 : -0.4);
      return {
        ...candidate,
        owned: Boolean(owned),
        affordable,
        score
      };
    })
    .sort((left, right) => right.score - left.score);

  return ranked[0];
}

function estimateReadiness(deck, collectionMap, summary, commanderSuggestion, preferences = {}) {
  const ownedRatio = scoreCardOwnership(deck, collectionMap);
  const colorFit = scoreColorFit(deck, summary);
  const infrastructure = scoreInfrastructure(deck, summary);
  const themeFit = scoreThemeFit(deck, summary);
  const commanderFit = commanderSuggestion
    ? commanderSuggestion.owned
      ? 1
      : commanderSuggestion.affordable
        ? 0.6
        : 0.25
    : 0.5;

  const weights = preferences.commanderFirst && deck.format === "Commander"
    ? { ownership: 0.32, colors: 0.2, infrastructure: 0.16, themes: 0.12, commander: 0.2 }
    : { ownership: 0.42, colors: 0.22, infrastructure: 0.18, themes: 0.18, commander: 0 };

  const score =
    (ownedRatio * weights.ownership) +
    (colorFit * weights.colors) +
    (infrastructure * weights.infrastructure) +
    (themeFit * weights.themes) +
    (commanderFit * weights.commander);

  return {
    score: Math.round(score * 100),
    breakdown: {
      ownership: Math.round(ownedRatio * 100),
      colors: Math.round(colorFit * 100),
      infrastructure: Math.round(infrastructure * 100),
      themes: Math.round(themeFit * 100),
      commander: Math.round(commanderFit * 100)
    }
  };
}

function confidenceLabel(score) {
  if (score >= 82) return "Strong fit";
  if (score >= 66) return "Close build";
  if (score >= 48) return "Needs targeted pickups";
  return "Longer rebuild";
}

function buildReasons(deck, score, summary, commanderSuggestion, missingCards) {
  const reasons = [];
  const strongestThemes = strongestMeaningfulThemes(summary).slice(0, 3);

  reasons.push(`Your collection leans toward ${strongestThemes.join(", ") || "general staples"}, which overlaps this shell well.`);

  if (commanderSuggestion) {
    reasons.push(
      commanderSuggestion.owned
        ? `You already own ${commanderSuggestion.name}, a natural commander for this plan.`
        : `${commanderSuggestion.name} is the cleanest commander entry point for this shell.`
    );
  }

  if (missingCards.length === 0) {
    reasons.push("You already own the core package for the recommended version.");
  } else {
    reasons.push(`You are only missing a few structural pieces, starting with ${missingCards[0].name}.`);
  }

  reasons.push(
    score >= 70
      ? "The mana and support counts are solid enough to start tuning games immediately."
      : "The shell is visible, but it still benefits from a few role-player upgrades."
  );

  return reasons;
}

function buildUpgradePlan(deck, missingCards, collectionMap, budgetCap) {
  const targetedFixes = missingCards
    .sort((left, right) => importanceWeight(right.importance) - importanceWeight(left.importance))
    .slice(0, 3)
    .map((card) => ({
      name: card.name,
      reason: `You are short ${card.missing} copy/copies of a core ${card.role} slot.`,
      priority: card.importance,
      price: 0,
      estimatedPrice: "Already core to the shell"
    }));

  const recommendedAdds = deck.recommendedAdds
    .filter((card) => !collectionMap.has(normalizeCardName(card.name)))
    .filter((card) => budgetCap === Number.POSITIVE_INFINITY || card.price <= budgetCap)
    .sort((left, right) => left.price - right.price);

  const plan = [...targetedFixes];
  let runningCost = 0;

  for (const card of recommendedAdds) {
    if (budgetCap !== Number.POSITIVE_INFINITY && runningCost + card.price > budgetCap && plan.length > 0) {
      continue;
    }

    runningCost += card.price;
    plan.push({
      ...card,
      estimatedPrice: `$${card.price}`
    });

    if (plan.length >= 5) {
      break;
    }
  }

  return {
    cards: plan.slice(0, 5),
    estimatedTotal: runningCost
  };
}

function buildDeckSkeleton(deck, commanderSuggestion, collectionMap) {
  const skeleton = [];

  if (deck.format === "Commander" && commanderSuggestion) {
    skeleton.push({
      section: "Commander",
      quantity: 1,
      name: commanderSuggestion.name,
      status: commanderSuggestion.owned ? "owned" : "missing"
    });
  }

  for (const card of deck.requiredCards) {
    const owned = collectionMap.get(normalizeCardName(card.name))?.quantity ?? 0;
    skeleton.push({
      section: "Core",
      quantity: card.quantity,
      name: card.name,
      status: owned >= card.quantity ? "owned" : "missing"
    });
  }

  const placeholderSections = deck.format === "Commander"
    ? [
        { section: "Foundation", quantity: 37, name: "Lands and fixing slots", status: "placeholder" },
        { section: "Foundation", quantity: 8, name: "Ramp support slots", status: "placeholder" },
        { section: "Foundation", quantity: 8, name: "Interaction slots", status: "placeholder" },
        { section: "Foundation", quantity: 7, name: "Card draw slots", status: "placeholder" },
        { section: "Synergy", quantity: 38, name: `${deck.name} synergy cards`, status: "placeholder" }
      ]
    : [
        { section: "Foundation", quantity: 22, name: "Mana base slots", status: "placeholder" },
        { section: "Foundation", quantity: 14, name: "Core engine slots", status: "placeholder" },
        { section: "Support", quantity: 24, name: `${deck.name} support slots`, status: "placeholder" }
      ];

  skeleton.push(...placeholderSections);
  return skeleton;
}

function buildRankingExplanation(deck, breakdown, commanderSuggestion) {
  const ordered = Object.entries(breakdown)
    .filter(([key, value]) => key !== "commander" || commanderSuggestion)
    .sort((left, right) => right[1] - left[1])
    .map(([key, value]) => `${key} ${value}%`);

  return `This deck ranked well because of ${ordered.slice(0, 3).join(", ")}.`;
}

function filterDecksForPreferences(decks, preferences) {
  const desiredColors = Array.isArray(preferences.colors) ? preferences.colors : [];
  const desiredFormat = preferences.format || "Any";
  const desiredPower = preferences.powerBand || "Any";

  return decks.filter((deck) => {
    const formatMatch = desiredFormat === "Any" || deck.format === desiredFormat;
    const colorMatch = desiredColors.length === 0 || desiredColors.every((color) => deck.colors.includes(color));
    const powerMatch =
      desiredPower === "Any" || powerBandRank(deck.powerBand) >= powerBandRank(desiredPower);
    return formatMatch && colorMatch && powerMatch;
  });
}

export function analyzeCollection(collectionInput, preferences = {}) {
  const collectionMap = cardMapFromCollection(collectionInput);
  const summary = summarizeCollection(collectionMap);
  const budgetCap = parseBudget(preferences.budget);

  const decks = filterDecksForPreferences(deckArchetypes, preferences)
    .map((deck) => {
      const missingCards = findMissingCards(deck, collectionMap);
      const commanderSuggestion = chooseCommander(deck, collectionMap, budgetCap);
      const readiness = estimateReadiness(deck, collectionMap, summary, commanderSuggestion, preferences);
      const upgradePlan = buildUpgradePlan(deck, missingCards, collectionMap, budgetCap);
      const skeleton = buildDeckSkeleton(deck, commanderSuggestion, collectionMap);

      return {
        id: deck.id,
        name: deck.name,
        format: deck.format,
        colors: deck.colors,
        powerBand: deck.powerBand,
        readinessScore: readiness.score,
        confidence: confidenceLabel(readiness.score),
        plan: deck.plan,
        themes: deck.themes ?? [],
        commanderSuggestion,
        missingCards,
        reasons: buildReasons(deck, readiness.score, summary, commanderSuggestion, missingCards),
        scoreBreakdown: readiness.breakdown,
        rankingExplanation: buildRankingExplanation(deck, readiness.breakdown, commanderSuggestion),
        upgrades: upgradePlan.cards,
        upgradeEstimate: upgradePlan.estimatedTotal,
        skeleton
      };
    })
    .sort((left, right) => right.readinessScore - left.readinessScore)
    .slice(0, 5);

  return {
    summary,
    decks,
    budgetCap: Number.isFinite(budgetCap) ? budgetCap : null,
    topThemes: strongestMeaningfulThemes(summary)
  };
}
