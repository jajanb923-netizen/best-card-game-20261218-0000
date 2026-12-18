// TIDEBAZAAR — rival guildmasters. At the start of each round the rival
// commits to a card and a pier; the suit, lane and strength band are
// telegraphed on the table so the player can read and counter the intent.
// Stronger rivals counter your last suit, heal when hurt, take lethal
// lines, and the Moonbroker hunts your favourite suit of the whole duel.

import { counterRelation } from './config.js';

export function favouriteSuit(state) {
  const counts = {};
  for (const s of state.combo.suits) counts[s] = (counts[s] || 0) + 1;
  let best = null, n = 0;
  for (const [suit, c] of Object.entries(counts)) if (c > n) { best = suit; n = c; }
  return best;
}

function scoreCard(state, card) {
  const rival = state.rival, player = state.player;
  const skill = state.rivalInfo.skill;
  let score = card.power + state.rng.next() * (10 - skill * 8);
  // Counter the suit the player just played (Madame Vela always does).
  const target = state.rivalInfo.name === 'THE MOONBROKER'
    ? favouriteSuit(state) : state.combo.lastSuit;
  if (target && counterRelation(card.suit, target) > 0) score += 3 + skill * 4;
  if (state.weather.suit === card.suit) score += 3;
  if (rival.life < rival.maxLife * 0.45 && card.ability === 'mend') score += 6;
  if (rival.life < rival.maxLife * 0.45 && card.ability === 'ward') score += 3;
  if (player.life <= card.power && card.power >= 7) score += 8; // lethal line
  if (card.cost > rival.coins) score -= 100;
  if (card.cost >= 7 && rival.coins < 8) score -= 2; // save for a finisher
  return score;
}

export function chooseRivalIntent(state) {
  const rival = state.rival;
  let best = null, bestScore = -Infinity;
  for (const card of rival.hand) {
    const s = scoreCard(state, card);
    if (s > bestScore) { bestScore = s; best = card; }
  }
  if (!best) best = rival.hand[0];
  // Lane: stronger rivals favour the Moon Gate and repeat pressure on the
  // pier the player contested last round; weaker ones wander.
  let lane = Math.floor(state.rng.next() * 3);
  if (state.rng.next() < state.rivalInfo.skill * 0.55) lane = 1;
  if (state.player.playedLane >= 0 && state.rng.next() < state.rivalInfo.skill * 0.4) {
    lane = state.player.playedLane;
  }
  const band = best.power <= 5 ? 'modest' : best.power <= 8 ? 'strong' : 'fearsome';
  return { card: best, lane, band };
}
