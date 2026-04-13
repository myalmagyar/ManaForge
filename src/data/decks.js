export const deckArchetypes = [
  {
    id: "azorius-control-commander",
    name: "Azorius Control",
    format: "Commander",
    colors: ["W", "U"],
    powerBand: "Mid Power",
    themes: ["control", "draw", "blink", "staples"],
    plan:
      "Trade cards efficiently, reset crowded boards, and win once your card advantage engines take over.",
    commanders: [
      { name: "Shorikai, Genesis Engine", role: "draw-engine", importance: "high", budget: 1 },
      { name: "Brago, King Eternal", role: "blink-engine", importance: "medium", budget: 3 },
      { name: "Grand Arbiter Augustin IV", role: "tax-control", importance: "medium", budget: 8 }
    ],
    requiredCards: [
      { name: "Sol Ring", quantity: 1, role: "ramp", importance: "high" },
      { name: "Arcane Signet", quantity: 1, role: "ramp", importance: "high" },
      { name: "Command Tower", quantity: 1, role: "land", importance: "high" },
      { name: "Swords to Plowshares", quantity: 1, role: "interaction", importance: "high" },
      { name: "Counterspell", quantity: 1, role: "interaction", importance: "high" },
      { name: "Supreme Verdict", quantity: 1, role: "sweeper", importance: "medium" },
      { name: "Rhystic Study", quantity: 1, role: "draw", importance: "medium" },
      { name: "Smothering Tithe", quantity: 1, role: "ramp", importance: "medium" },
      { name: "Hallowed Fountain", quantity: 1, role: "land", importance: "medium" }
    ],
    recommendedAdds: [
      { name: "Farewell", reason: "Flexible sweeper that patches creature and graveyard tables.", priority: "high", price: 10 },
      { name: "Sea of Clouds", reason: "Smooths early untapped mana in multiplayer.", priority: "medium", price: 12 },
      { name: "Teferi's Protection", reason: "High-impact protection for long games.", priority: "high", price: 35 }
    ]
  },
  {
    id: "golgari-graveyard-commander",
    name: "Golgari Graveyard Value",
    format: "Commander",
    colors: ["B", "G"],
    powerBand: "Mid Power",
    themes: ["graveyard", "recursion", "sacrifice", "ramp"],
    plan:
      "Stock the graveyard, recur cheap engines, and grind opponents down with repeatable value.",
    commanders: [
      { name: "Meren of Clan Nel Toth", role: "recursion-engine", importance: "high", budget: 7 },
      { name: "The Gitrog Monster", role: "graveyard-engine", importance: "medium", budget: 14 },
      { name: "Izoni, Thousand-Eyed", role: "token-value", importance: "low", budget: 1 }
    ],
    requiredCards: [
      { name: "Sol Ring", quantity: 1, role: "ramp", importance: "high" },
      { name: "Arcane Signet", quantity: 1, role: "ramp", importance: "high" },
      { name: "Animate Dead", quantity: 1, role: "recursion", importance: "high" },
      { name: "Victimize", quantity: 1, role: "recursion", importance: "medium" },
      { name: "Eternal Witness", quantity: 1, role: "value", importance: "medium" },
      { name: "Sakura-Tribe Elder", quantity: 1, role: "ramp", importance: "medium" },
      { name: "Overgrown Tomb", quantity: 1, role: "land", importance: "medium" }
    ],
    recommendedAdds: [
      { name: "Life from the Loam", reason: "Turns self-mill and fetches into steady card advantage.", priority: "high", price: 11 },
      { name: "Toxic Deluge", reason: "Cheap reset that keeps creature decks honest.", priority: "high", price: 28 },
      { name: "Boseiju, Who Endures", reason: "Useful interaction in a land slot.", priority: "medium", price: 22 }
    ]
  },
  {
    id: "izzet-spells-commander",
    name: "Izzet Spellslinger",
    format: "Commander",
    colors: ["U", "R"],
    powerBand: "Focused Casual",
    themes: ["spells", "draw", "tempo", "tokens"],
    plan:
      "Chain cheap cantrips and interaction, then cash in payoffs that reward spell density.",
    commanders: [
      { name: "Veyran, Voice of Duality", role: "spell-payoff", importance: "high", budget: 3 },
      { name: "Mizzix of the Izmagnus", role: "cost-reduction", importance: "medium", budget: 1 },
      { name: "Balmor, Battlemage Captain", role: "tempo-finisher", importance: "low", budget: 1 }
    ],
    requiredCards: [
      { name: "Ponder", quantity: 1, role: "selection", importance: "high" },
      { name: "Preordain", quantity: 1, role: "selection", importance: "high" },
      { name: "Arcane Signet", quantity: 1, role: "ramp", importance: "medium" },
      { name: "Counterspell", quantity: 1, role: "interaction", importance: "medium" },
      { name: "Young Pyromancer", quantity: 1, role: "payoff", importance: "medium" },
      { name: "Storm-Kiln Artist", quantity: 1, role: "payoff", importance: "medium" },
      { name: "Steam Vents", quantity: 1, role: "land", importance: "medium" }
    ],
    recommendedAdds: [
      { name: "Jeska's Will", reason: "Huge mana burst plus card access in one slot.", priority: "high", price: 20 },
      { name: "Training Center", reason: "Cleaner untapped mana for two-color spell turns.", priority: "medium", price: 10 },
      { name: "Archmage Emeritus", reason: "Adds a simple draw payoff for long chains.", priority: "low", price: 3 }
    ]
  },
  {
    id: "selesnya-tokens-commander",
    name: "Selesnya Tokens",
    format: "Commander",
    colors: ["G", "W"],
    powerBand: "Focused Casual",
    themes: ["tokens", "go-wide", "ramp", "anthem"],
    plan:
      "Build a broad board, multiply token output, and close games with anthem or overrun effects.",
    commanders: [
      { name: "Cadira, Caller of the Small", role: "token-engine", importance: "medium", budget: 2 },
      { name: "Trostani, Selesnya's Voice", role: "lifegain-tokens", importance: "low", budget: 1 },
      { name: "Jetmir, Nexus of Revels", role: "finisher", importance: "high", budget: 8 }
    ],
    requiredCards: [
      { name: "Cultivate", quantity: 1, role: "ramp", importance: "high" },
      { name: "Kodama's Reach", quantity: 1, role: "ramp", importance: "medium" },
      { name: "Skullclamp", quantity: 1, role: "draw", importance: "high" },
      { name: "Parallel Lives", quantity: 1, role: "payoff", importance: "medium" },
      { name: "Swords to Plowshares", quantity: 1, role: "interaction", importance: "medium" },
      { name: "Heroic Intervention", quantity: 1, role: "protection", importance: "medium" },
      { name: "Temple Garden", quantity: 1, role: "land", importance: "medium" }
    ],
    recommendedAdds: [
      { name: "Mondrak, Glory Dominus", reason: "One of the strongest token doubling effects available.", priority: "high", price: 30 },
      { name: "Anointed Procession", reason: "Reliable token scaling with immediate payoff.", priority: "high", price: 38 },
      { name: "Castle Ardenvale", reason: "Turns spare mana into bodies from the mana base.", priority: "low", price: 4 }
    ]
  },
  {
    id: "rakdos-sacrifice-commander",
    name: "Rakdos Sacrifice",
    format: "Commander",
    colors: ["B", "R"],
    powerBand: "Focused Casual",
    themes: ["sacrifice", "aristocrats", "treasures", "draw"],
    plan:
      "Sacrifice expendable creatures and artifacts to convert every resource into damage and cards.",
    commanders: [
      { name: "Judith, Carnage Connoisseur", role: "value-engine", importance: "medium", budget: 2 },
      { name: "Mahadi, Emporium Master", role: "treasure-engine", importance: "low", budget: 1 },
      { name: "Korvold, Fae-Cursed King", role: "draw-engine", importance: "high", budget: 12 }
    ],
    requiredCards: [
      { name: "Mayhem Devil", quantity: 1, role: "engine", importance: "high" },
      { name: "Blood Artist", quantity: 1, role: "payoff", importance: "high" },
      { name: "Deadly Dispute", quantity: 1, role: "draw", importance: "medium" },
      { name: "Village Rites", quantity: 1, role: "draw", importance: "medium" },
      { name: "Goblin Bombardment", quantity: 1, role: "engine", importance: "medium" },
      { name: "Arcane Signet", quantity: 1, role: "ramp", importance: "medium" }
    ],
    recommendedAdds: [
      { name: "Pitiless Plunderer", reason: "Turns sacrifice loops into mana and combo pressure.", priority: "high", price: 12 },
      { name: "Phyrexian Tower", reason: "Excellent utility land for sacrifice decks.", priority: "medium", price: 17 },
      { name: "Oni-Cult Anvil", reason: "Cheap engine if you are staying on a budget.", priority: "low", price: 1 }
    ]
  },
  {
    id: "mono-green-stompy-commander",
    name: "Mono-Green Stompy",
    format: "Commander",
    colors: ["G"],
    powerBand: "Focused Casual",
    themes: ["ramp", "big-creatures", "card-draw", "combat"],
    plan:
      "Accelerate hard, play oversized threats, and use creature-based draw to keep the pressure on.",
    commanders: [
      { name: "Ghalta, Primal Hunger", role: "discount-finisher", importance: "medium", budget: 5 },
      { name: "Goreclaw, Terror of Qal Sisma", role: "ramp-engine", importance: "high", budget: 1 },
      { name: "Selvala, Heart of the Wilds", role: "premium-ramp", importance: "high", budget: 28 }
    ],
    requiredCards: [
      { name: "Llanowar Elves", quantity: 1, role: "ramp", importance: "high" },
      { name: "Elvish Mystic", quantity: 1, role: "ramp", importance: "high" },
      { name: "Cultivate", quantity: 1, role: "ramp", importance: "medium" },
      { name: "Beast Within", quantity: 1, role: "interaction", importance: "medium" },
      { name: "Return of the Wildspeaker", quantity: 1, role: "draw", importance: "medium" }
    ],
    recommendedAdds: [
      { name: "Guardian Project", reason: "Steady draw engine for creature-heavy shells.", priority: "high", price: 10 },
      { name: "Boseiju, Who Endures", reason: "Premium interaction if the budget can handle it.", priority: "medium", price: 22 },
      { name: "Rishkar's Expertise", reason: "Simple payoff for large-board green decks.", priority: "low", price: 4 }
    ]
  },
  {
    id: "boros-aggro-pioneer",
    name: "Boros Convoke",
    format: "Pioneer",
    colors: ["R", "W"],
    powerBand: "Competitive Shell",
    themes: ["aggro", "tokens", "go-wide", "tempo"],
    plan:
      "Flood the battlefield early and convert cheap creatures into oversized convoke threats.",
    requiredCards: [
      { name: "Voldaren Epicure", quantity: 4, role: "one-drop", importance: "high" },
      { name: "Knight-Errant of Eos", quantity: 4, role: "payoff", importance: "high" },
      { name: "Resolute Reinforcements", quantity: 4, role: "token-maker", importance: "medium" },
      { name: "Gleeful Demolition", quantity: 4, role: "payoff", importance: "high" },
      { name: "Battlefield Forge", quantity: 4, role: "land", importance: "medium" }
    ],
    recommendedAdds: [
      { name: "Needleverge Pathway", reason: "A clean untapped dual option for Pioneer mana bases.", priority: "medium", price: 7 },
      { name: "Invasion of Gobakhan", reason: "Protects the board while adding pressure.", priority: "high", price: 9 },
      { name: "Case of the Gateway Express", reason: "Budget-friendly card selection and pressure.", priority: "low", price: 1 }
    ]
  },
  {
    id: "dimir-control-pioneer",
    name: "Dimir Control",
    format: "Pioneer",
    colors: ["U", "B"],
    powerBand: "Competitive Shell",
    themes: ["control", "draw", "removal", "graveyard"],
    plan:
      "One-for-one the early turns, then pull ahead with planeswalkers and premium card selection.",
    requiredCards: [
      { name: "Fatal Push", quantity: 4, role: "interaction", importance: "high" },
      { name: "Consider", quantity: 4, role: "selection", importance: "medium" },
      { name: "Thoughtseize", quantity: 4, role: "interaction", importance: "high" },
      { name: "Darkslick Shores", quantity: 4, role: "land", importance: "medium" },
      { name: "Shark Typhoon", quantity: 2, role: "finisher", importance: "medium" }
    ],
    recommendedAdds: [
      { name: "Watery Grave", reason: "Improves sequencing and late-game mana consistency.", priority: "high", price: 12 },
      { name: "Sheoldred, the Apocalypse", reason: "Fast closer that punishes opposing card draw.", priority: "high", price: 55 },
      { name: "Memory Deluge", reason: "A strong upgrade if you need more end-game card flow.", priority: "medium", price: 2 }
    ]
  },
  {
    id: "gruul-vehicles-pioneer",
    name: "Gruul Vehicles",
    format: "Pioneer",
    colors: ["R", "G"],
    powerBand: "Competitive Shell",
    themes: ["aggro", "vehicles", "midrange", "combat"],
    plan:
      "Curve efficient creatures into vehicles and attack from multiple angles before control decks stabilize.",
    requiredCards: [
      { name: "Esika's Chariot", quantity: 4, role: "vehicle", importance: "high" },
      { name: "Llanowar Elves", quantity: 4, role: "ramp", importance: "medium" },
      { name: "Reckless Stormseeker", quantity: 4, role: "haste-payoff", importance: "medium" },
      { name: "Copperline Gorge", quantity: 4, role: "land", importance: "medium" },
      { name: "Skysovereign, Consul Flagship", quantity: 2, role: "finisher", importance: "medium" }
    ],
    recommendedAdds: [
      { name: "The Akroan War", reason: "Useful midrange swing card that fits combat-heavy games.", priority: "medium", price: 2 },
      { name: "Boseiju, Who Endures", reason: "Free interaction from a land slot.", priority: "high", price: 22 },
      { name: "Karplusan Forest", reason: "Budget-friendly untapped dual for early pressure.", priority: "low", price: 4 }
    ]
  },
  {
    id: "orzhov-lifegain-casual",
    name: "Orzhov Lifegain",
    format: "Casual 60",
    colors: ["W", "B"],
    powerBand: "Kitchen Table",
    themes: ["lifegain", "tokens", "removal", "drain"],
    plan:
      "Stack repeatable lifegain triggers, generate board presence, and drain the opponent out over time.",
    requiredCards: [
      { name: "Soul Warden", quantity: 4, role: "engine", importance: "high" },
      { name: "Ajani's Pridemate", quantity: 4, role: "payoff", importance: "high" },
      { name: "Swords to Plowshares", quantity: 4, role: "interaction", importance: "medium" },
      { name: "Cliffhaven Vampire", quantity: 2, role: "finisher", importance: "medium" },
      { name: "Scoured Barrens", quantity: 4, role: "land", importance: "low" }
    ],
    recommendedAdds: [
      { name: "Voice of the Blessed", reason: "Premium payoff that scales quickly with repeated life triggers.", priority: "medium", price: 5 },
      { name: "Concealed Courtyard", reason: "Improves the speed of the mana base.", priority: "medium", price: 7 },
      { name: "Authority of the Consuls", reason: "Cheap support piece that buys time and gains life.", priority: "low", price: 3 }
    ]
  }
];
