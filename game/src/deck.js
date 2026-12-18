// TIDEBAZAAR — the card pool: 40 illustrated guild cards, ten per suit,
// each with a mooncoin cost, a power value, a one-line ability and a
// procedural-art motif the renderer paints (boat, jar, kite, vault...).

// ability kinds: ward (shield), mend (heal), draw, burn (damage next round),
// purse (gain coins), chain (advance combo), pierce (ignore ward)
const C = (suit, name, cost, power, ability, amount, motif, flavour) =>
  ({ suit, name, cost, power, ability, amount, motif, flavour });

export const CARD_POOL = [
  // ---- Wave guild: river boats, tides, nets ----
  C('wave', 'Minnow Skiff', 1, 3, 'draw', 1, 'skiff', 'First to market, first to gossip.'),
  C('wave', 'Net-Mender', 2, 4, 'mend', 4, 'net', 'She patches hulls and grudges.'),
  C('wave', 'Tide Runner', 2, 5, null, 0, 'runner', 'Rides the moon-pull home.'),
  C('wave', 'Eel Lantern Boat', 3, 6, 'chain', 1, 'eelboat', 'Its light never blinks.'),
  C('wave', 'Harbour Bell', 3, 5, 'ward', 6, 'bell', 'Rung once for fog, twice for war.'),
  C('wave', 'Mooncurrent', 4, 8, null, 0, 'current', 'The river leans toward the moon.'),
  C('wave', 'Pearl Diver', 4, 7, 'purse', 2, 'diver', 'Down with a knife, up with rent.'),
  C('wave', 'Storm Ferry', 5, 9, 'pierce', 0, 'ferry', 'No ward stops the crossing.'),
  C('wave', 'River Leviathan', 7, 12, 'ward', 5, 'leviathan', 'The bazaar floats on its patience.'),
  C('wave', 'Queen of Tides', 8, 13, 'mend', 6, 'tidequeen', 'She signs treaties in foam.'),
  // ---- Spice guild: fire, jars, pepper storms ----
  C('spice', 'Pepper Imp', 1, 3, 'burn', 2, 'imp', 'Sneezes sparks.'),
  C('spice', 'Saffron Jar', 2, 4, 'purse', 2, 'jar', 'Worth more than the boat.'),
  C('spice', 'Chili Kite', 2, 5, 'chain', 1, 'kite', 'Flown only downwind of enemies.'),
  C('spice', 'Ember Cook', 3, 6, 'mend', 3, 'cook', 'Soup first. Duel second.'),
  C('spice', 'Cinnamon Barge', 3, 7, null, 0, 'barge', 'Smells like a festival, hits like one.'),
  C('spice', 'Dragon Pepper', 4, 8, 'burn', 3, 'pepper', 'Handle with tongs and apologies.'),
  C('spice', 'Firework Cart', 5, 9, 'draw', 1, 'firework', 'Every sale ends with a bang.'),
  C('spice', 'Volcano Sauce', 5, 10, 'pierce', 0, 'volcano', 'The label is just a warning skull.'),
  C('spice', 'Phoenix Roaster', 7, 12, 'burn', 4, 'phoenix', 'It seasons itself.'),
  C('spice', 'Sultan of Smoke', 8, 13, 'chain', 2, 'sultan', 'His beard is a weather system.'),
  // ---- Silk guild: ribbons, moths, woven spells ----
  C('silk', 'Moth Courier', 1, 3, 'draw', 1, 'moth', 'Delivers secrets by moonlight.'),
  C('silk', 'Ribbon Dancer', 2, 4, 'chain', 1, 'dancer', 'Twelve ribbons, zero mercy.'),
  C('silk', 'Silkworm Choir', 2, 5, 'mend', 4, 'worms', 'They hum the hulls watertight.'),
  C('silk', 'Violet Umbrella', 3, 6, 'ward', 7, 'umbrella', 'Rain respects it. Rivals learn.'),
  C('silk', 'Thread Serpent', 3, 7, null, 0, 'serpent', 'One thread, a thousand knots.'),
  C('silk', 'Dream Loom', 4, 8, 'draw', 2, 'loom', 'Weaves tomorrow before breakfast.'),
  C('silk', 'Moon Moth Matriarch', 5, 9, 'mend', 5, 'matriarch', 'Her wings carry whole letters.'),
  C('silk', 'Invisible Thread', 5, 10, 'pierce', 0, 'thread', 'You felt it. That was the point.'),
  C('silk', 'Aurora Veil', 7, 12, 'ward', 8, 'veil', 'The sky, tailored.'),
  C('silk', 'Empress of Looms', 8, 13, 'chain', 2, 'empress', 'Every banner here is her handwriting.'),
  // ---- Coin guild: vaults, scales, golden bargains ----
  C('coin', 'Copper Sparrow', 1, 3, 'purse', 1, 'sparrow', 'Tips are its love language.'),
  C('coin', 'Scale Keeper', 2, 4, 'ward', 5, 'scales', 'Honest weight, heavy hand.'),
  C('coin', 'Golden Carp', 2, 5, 'mend', 3, 'carp', 'Swims upstream through budgets.'),
  C('coin', 'Toll Bridge Troll', 3, 6, 'purse', 2, 'troll', 'Exact change or exact consequences.'),
  C('coin', 'Vault Turtle', 3, 7, 'ward', 6, 'turtle', 'Slow, rich, unbothered.'),
  C('coin', 'Auctioneer Fox', 4, 8, 'draw', 1, 'fox', 'Sold! To the rival in tears.'),
  C('coin', 'Sunken Treasury', 5, 9, 'purse', 3, 'treasury', 'The river keeps the receipts.'),
  C('coin', 'Gilded Cannon', 5, 10, 'pierce', 0, 'cannon', 'Fires negotiable instruments.'),
  C('coin', 'Golden Galleon', 7, 12, 'chain', 1, 'galleon', 'Its wake is legal tender.'),
  C('coin', 'King of Ledgers', 8, 13, 'purse', 4, 'ledgerking', 'He foreclosed on the tide once.'),
];

export function cardsOfSuit(suit) { return CARD_POOL.filter(c => c.suit === suit); }

// A 40-card deck: the whole pool once. Drafted cards are added on top.
export function buildDeck(rng, drafted = []) {
  const deck = [...CARD_POOL, ...drafted].map(c => ({ ...c, uid: rng.next() }));
  return shuffle(deck, rng);
}

export function shuffle(deck, rng) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function abilityText(card) {
  if (!card.ability) return 'No trick — pure power.';
  const a = card.amount;
  return {
    ward: `Ward ${a}: block ${a} damage`,
    mend: `Mend ${a}: heal ${a} life`,
    draw: `Draw ${a} card${a > 1 ? 's' : ''}`,
    burn: `Burn ${a}: rival takes ${a} next round`,
    purse: `Purse: gain ${a} mooncoins`,
    chain: `Chain +${a}: grow your combo`,
    pierce: 'Pierce: ignores ward',
  }[card.ability];
}
