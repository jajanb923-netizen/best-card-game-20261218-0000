// TIDEBAZAAR — deterministic screenshot staging. ?shot=duel|title|draft|
// defeat&seed=7 builds a rich, honest mid-game state from the real engine
// (curated hands, combo chain, weather, relics, discard piles) so the
// maker's screenshots show the game at its most complete.

import { WEATHERS, RELICS } from './config.js';
import { CARD_POOL } from './deck.js';
import { newCampaign, startPier } from './engine.js';

function cardNamed(name) { return { ...CARD_POOL.find(c => c.name === name) }; }
function handOf(names) { return names.map(cardNamed); }

export function stageShot(shot, seed = 7) {
  const state = newCampaign(seed);
  state.time = 2.4;
  if (shot === 'title') return state;

  if (shot === 'duel') {
    state.pier = 2; // Madame Vela, silk guild
    state.relics = [RELICS[2], RELICS[0]]; // Jade Abacus, Brass Compass
    state.drafted = [cardNamed('Storm Ferry')];
    startPier(state);
    state.round = 6;
    state.weather = WEATHERS[0]; // Moon Tide: Wave +3
    state.player.life = 27; state.player.coins = 9; state.player.ward = 6;
    state.rival.life = 19; state.rival.coins = 5; state.rival.burn = 3;
    state.player.hand = handOf(['Queen of Tides', 'Storm Ferry', 'Dragon Pepper', 'Aurora Veil', 'Golden Galleon']);
    state.rival.hand = handOf(['Empress of Looms', 'Thread Serpent', 'Moon Moth Matriarch', 'Invisible Thread', 'Violet Umbrella']);
    state.player.discard = handOf(['Minnow Skiff', 'Tide Runner', 'Eel Lantern Boat', 'Mooncurrent']);
    state.rival.discard = handOf(['Moth Courier', 'Ribbon Dancer', 'Silkworm Choir', 'Dream Loom']);
    state.combo = { chain: 3, lastSuit: 'wave', lastValue: 8, suits: ['spice', 'wave', 'wave', 'wave'] };
    state.intent = { card: state.rival.hand[1], lane: 1, band: 'strong' };
    state.selected = 0; state.lane = 1;
    state.stats = { wins: 2, bestChain: 3, damage: 41 };
    state.log = ['Round 6 — Moon Tide. Madame Vela readies a Silk card at the Moon Gate.'];
    return state;
  }

  if (shot === 'draft') {
    state.pier = 1;
    state.relics = [RELICS[0]];
    startPier(state);
    state.screen = 'draft';
    state.stats = { wins: 2, bestChain: 4, damage: 58 };
    state.draftCards = handOf(['River Leviathan', 'Phoenix Roaster', 'King of Ledgers']);
    state.draftRelics = [RELICS[2], RELICS[4]]; // Jade Abacus, Moon Pearl
    return state;
  }

  if (shot === 'defeat') {
    state.pier = 4; // THE MOONBROKER
    state.relics = [RELICS[0], RELICS[2], RELICS[4]];
    startPier(state);
    state.screen = 'defeat';
    state.round = 11;
    state.player.life = 0; state.rival.life = 14;
    state.rival.hand = handOf(['Queen of Tides', 'Sultan of Smoke', 'Empress of Looms', 'King of Ledgers']);
    state.stats = { wins: 4, bestChain: 5, damage: 96 };
    return state;
  }

  if (shot === 'victory') {
    state.pier = 4;
    state.relics = [RELICS[0], RELICS[2], RELICS[4]];
    startPier(state);
    state.screen = 'victory';
    state.stats = { wins: 5, bestChain: 6, damage: 141 };
    return state;
  }

  return state;
}
