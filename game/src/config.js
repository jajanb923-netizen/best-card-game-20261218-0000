// TIDEBAZAAR — shared constants: the four guild suits and their counter
// wheel, the night-market weather, the five rival guildmasters of the
// campaign piers, and the relics drafted between piers.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const START_LIFE = 40;
export const BOSS_LIFE = 78;
export const HAND_SIZE = 5;
export const MAX_HAND = 7;
export const COINS_PER_ROUND = 3;
export const MAX_COINS = 10;
export const COUNTER_BONUS = 4;
export const WEATHER_BONUS = 3;

// Counter wheel, read clockwise: Wave douses Spice, Spice stains Silk,
// Silk wraps Coin, Coin pays the tide-toll and beats Wave. Opposite suits
// (Wave/Silk, Spice/Coin) are neutral. Shape + colour both tell suits apart.
export const SUITS = {
  wave:  { name: 'Wave',  beats: 'spice', color: '#2fd4c4', deep: '#0b5e63', glow: '#9ff5ea', shape: 'wave' },
  spice: { name: 'Spice', beats: 'silk',  color: '#ff7a3c', deep: '#8a2c10', glow: '#ffd2a8', shape: 'flame' },
  silk:  { name: 'Silk',  beats: 'coin',  color: '#c77dff', deep: '#4b1d7a', glow: '#ecd6ff', shape: 'ribbon' },
  coin:  { name: 'Coin',  beats: 'wave',  color: '#ffc93c', deep: '#8a5a08', glow: '#fff0b8', shape: 'coin' },
};
export const SUIT_ORDER = ['wave', 'spice', 'silk', 'coin'];

export function suitBeats(a, b) { return SUITS[a].beats === b; }
export function counterRelation(a, b) {
  if (suitBeats(a, b)) return 1;
  if (suitBeats(b, a)) return -1;
  return 0;
}

export const LANES = [
  { name: 'West Pier', x: 0.345 },
  { name: 'Moon Gate', x: 0.525 },
  { name: 'East Pier', x: 0.705 },
];

// One weather rolls over the floating market each round.
export const WEATHERS = [
  { id: 'tide',    name: 'Moon Tide',   suit: 'wave',  text: 'Wave cards +3 power' },
  { id: 'wind',    name: 'Spice Wind',  suit: 'spice', text: 'Spice cards +3 power' },
  { id: 'rain',    name: 'Silk Rain',   suit: 'silk',  text: 'Silk cards +3 power' },
  { id: 'shower',  name: 'Coin Shower', suit: 'coin',  text: 'Coin cards +3, both gain 1 coin' },
  { id: 'fog',     name: 'River Fog',   suit: null,    text: 'Rival intent suit is hidden' },
  { id: 'fest',    name: 'Festival Night', suit: null, text: 'All cards +1, combo damage doubled' },
];

export const RIVALS = [
  { name: 'Pippa the Net-Mender', guild: 'wave',  life: 46, skill: 0.35, hue: '#2fd4c4',
    taunt: 'Mind the nets, moonchild.', trait: 'Plays cheap, heals often' },
  { name: 'Old Saffron', guild: 'spice', life: 54, skill: 0.55, hue: '#ff7a3c',
    taunt: 'Taste the fire first, bargain after.', trait: 'Burns you over time' },
  { name: 'Madame Vela', guild: 'silk', life: 60, skill: 0.7, hue: '#c77dff',
    taunt: 'Every thread I pull was yours.', trait: 'Counters your last suit' },
  { name: 'Captain Ledger', guild: 'coin', life: 66, skill: 0.85, hue: '#ffc93c',
    taunt: 'Your defeat is already invoiced.', trait: 'Rich: +1 coin every round' },
  { name: 'THE MOONBROKER', guild: 'wave', life: BOSS_LIFE, skill: 1.0, hue: '#e8f6ff',
    taunt: 'The whole river owes me a favour.', trait: 'Reads your favourite suit' },
];

export const RELICS = [
  { id: 'compass', name: 'Brass Compass', icon: 'compass', text: '+1 mooncoin every round' },
  { id: 'sail',    name: 'Painted Sail',  icon: 'sail',    text: 'Weather bonus +2 for your cards' },
  { id: 'abacus',  name: 'Jade Abacus',   icon: 'abacus',  text: 'Combo damage +2 per chain' },
  { id: 'kettle',  name: 'Storm Kettle',  icon: 'kettle',  text: 'Gain a 4-point ward each round' },
  { id: 'pearl',   name: 'Moon Pearl',    icon: 'pearl',   text: 'Heal 3 life every round' },
  { id: 'oar',     name: 'Twin Oar',      icon: 'oar',     text: 'Draw an extra card each round' },
];
