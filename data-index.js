// Kinds of entries, how many of each are in the atlas, and the fields each can be grouped by
const EDU_TYPES = {
  grass: { n: "Grass Pokémon cards", count: 2419, min: 0, person: 0, f: ["Set", "Rarity", "Illustrator", "Stage", "Pokémon", "Card type", "Attacks", "Weakness", "Type"] },
  fire: { n: "Fire Pokémon cards", count: 1594, min: 0, person: 0, f: ["Set", "Rarity", "Illustrator", "Stage", "Pokémon", "Card type", "Attacks", "Weakness", "Type"] },
  water: { n: "Water Pokémon cards", count: 2454, min: 0, person: 0, f: ["Set", "Rarity", "Illustrator", "Stage", "Pokémon", "Card type", "Attacks", "Weakness", "Type"] },
  lightning: { n: "Lightning Pokémon cards", count: 1586, min: 0, person: 0, f: ["Set", "Rarity", "Illustrator", "Stage", "Pokémon", "Card type", "Attacks", "Weakness", "Type"] },
  psychic: { n: "Psychic Pokémon cards", count: 2376, min: 0, person: 0, f: ["Set", "Rarity", "Illustrator", "Stage", "Pokémon", "Card type", "Attacks", "Weakness", "Type"] },
  fighting: { n: "Fighting Pokémon cards", count: 1898, min: 0, person: 0, f: ["Set", "Rarity", "Illustrator", "Stage", "Pokémon", "Card type", "Attacks", "Weakness", "Type"] },
  darkness: { n: "Darkness Pokémon cards", count: 1289, min: 0, person: 0, f: ["Set", "Rarity", "Illustrator", "Stage", "Pokémon", "Card type", "Attacks", "Weakness", "Type"] },
  metal: { n: "Metal Pokémon cards", count: 938, min: 0, person: 0, f: ["Set", "Rarity", "Illustrator", "Stage", "Pokémon", "Card type", "Attacks", "Weakness", "Type"] },
  dragon: { n: "Dragon Pokémon cards", count: 542, min: 0, person: 0, f: ["Set", "Rarity", "Illustrator", "Stage", "Pokémon", "Card type", "Attacks", "Weakness", "Type"] },
  fairy: { n: "Fairy Pokémon cards", count: 238, min: 0, person: 0, f: ["Set", "Rarity", "Illustrator", "Stage", "Pokémon", "Card type", "Attacks", "Weakness", "Type"] },
  colorless: { n: "Colorless Pokémon cards", count: 2209, min: 0, person: 0, f: ["Set", "Rarity", "Illustrator", "Stage", "Pokémon", "Card type", "Attacks", "Weakness", "Type"] },
  trainer: { n: "Trainer cards", count: 2836, min: 0, person: 0, f: ["Set", "Rarity", "Illustrator", "Card number", "Series"] },
  energy: { n: "Energy cards", count: 397, min: 0, person: 0, f: ["Set", "Rarity", "Illustrator", "Card number", "Series"] },
  set: { n: "Sets and expansions", count: 177, min: 0, person: 0, f: ["Series", "Online code", "Released"] },
  species: { n: "The Pokémon", count: 1025, min: 0, person: 0, f: ["Type", "Pokédex number", "Drawn by"] },
  artist: { n: "Card artists", count: 408, min: 0, person: 0, f: ["Series", "Pokémon drawn", "Card types"] }
};
