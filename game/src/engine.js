// TIDEBAZAAR — the duel engine: campaign state, round flow, lane
// resolution, the counter wheel, weather, combo chains and drafting.
// Pure logic, no drawing: render.js reads this state, input.js calls it.

import { SUITS, WEATHERS, RIVALS, RELICS, START_LIFE, HAND_SIZE, MAX_HAND,
         COINS_PER_ROUND, MAX_COINS, COUNTER_BONUS, WEATHER_BONUS,
         counterRelation } from './config.js';
import { CARD_POOL, buildDeck } from './deck.js';
import { chooseRivalIntent } from './ai.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return { next() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; } };
}

function makeSide(life, deck) {
  return { life, maxLife: life, coins: 3, hand: [], deck, discard: [],
           ward: 0, burn: 0, played: null, playedLane: -1 };
}

export function newCampaign(seed = 7) {
  const rng = makeRng(seed);
  return {
    screen: 'title', seed, rng, pier: 0, round: 0, weather: WEATHERS[0],
    player: null, rival: null, rivalInfo: RIVALS[0], intent: null,
    phase: 'choose', selected: -1, lane: 1, combo: freshCombo(),
    relics: [], drafted: [], log: [], events: [], stats: { wins: 0, bestChain: 0, damage: 0 },
    draftCards: [], draftRelics: [], lastResult: null, shake: 0, time: 0,
  };
}

function freshCombo() { return { chain: 0, lastSuit: null, lastValue: 0, suits: [] }; }
export function hasRelic(state, id) { return state.relics.some(r => r.id === id); }

export function startPier(state) {
  const info = RIVALS[state.pier];
  state.rivalInfo = info;
  state.player = makeSide(START_LIFE, buildDeck(state.rng, state.drafted));
  state.rival = makeSide(info.life, buildDeck(state.rng));
  state.round = 0;
  state.combo = freshCombo();
  state.log = [`${info.name}: “${info.taunt}”`];
  drawUp(state, state.player, HAND_SIZE);
  drawUp(state, state.rival, HAND_SIZE);
  state.screen = 'duel';
  startRound(state);
}

export function drawUp(state, side, target) {
  while (side.hand.length < Math.min(target, MAX_HAND)) {
    if (!side.deck.length) { side.deck = side.discard.splice(0); }
    if (!side.deck.length) break;
    side.hand.push(side.deck.pop());
  }
}
function drawCards(state, side, n) { drawUp(state, side, side.hand.length + n); }

export function startRound(state) {
  state.round++;
  state.phase = 'choose';
  state.selected = -1;
  state.player.played = null; state.rival.played = null;
  state.weather = WEATHERS[Math.floor(state.rng.next() * WEATHERS.length)];
  for (const side of [state.player, state.rival]) {
    side.coins = Math.min(MAX_COINS, side.coins + COINS_PER_ROUND);
    if (side.burn > 0) {
      side.life -= side.burn;
      state.events.push({ kind: 'burn', side: side === state.player ? 'player' : 'rival', amount: side.burn });
      side.burn = 0;
    }
  }
  if (state.weather.id === 'shower') { state.player.coins++; state.rival.coins++; }
  if (hasRelic(state, 'compass')) state.player.coins = Math.min(MAX_COINS, state.player.coins + 1);
  if (hasRelic(state, 'pearl')) state.player.life = Math.min(state.player.maxLife, state.player.life + 3);
  if (hasRelic(state, 'kettle')) state.player.ward += 4;
  if (state.rivalInfo.name === 'Captain Ledger') state.rival.coins = Math.min(MAX_COINS, state.rival.coins + 1);
  drawUp(state, state.player, HAND_SIZE + (hasRelic(state, 'oar') ? 1 : 0));
  drawUp(state, state.rival, HAND_SIZE);
  state.intent = chooseRivalIntent(state);
  pushLog(state, `Round ${state.round} — ${state.weather.name}. ${state.rivalInfo.name} readies a ${intentLabel(state)} card at the ${['West Pier', 'Moon Gate', 'East Pier'][state.intent.lane]}.`);
}

export function intentLabel(state) {
  if (state.weather.id === 'fog') return 'hidden-suit';
  return SUITS[state.intent.card.suit].name;
}

// Power of a card in context: base + counter wheel + weather + festival.
export function effectivePower(state, card, foeCard, isPlayer) {
  let power = card.power;
  const notes = [];
  if (foeCard) {
    const rel = counterRelation(card.suit, foeCard.suit);
    if (rel > 0) { power += COUNTER_BONUS; notes.push(`counter +${COUNTER_BONUS}`); }
  }
  if (state.weather.suit === card.suit) {
    const bonus = WEATHER_BONUS + (isPlayer && hasRelic(state, 'sail') ? 2 : 0);
    power += bonus; notes.push(`weather +${bonus}`);
  }
  if (state.weather.id === 'fest') { power += 1; notes.push('festival +1'); }
  return { power, notes };
}

// Combo damage added when the player wins a lane clash or strikes open:
// suit chain, value run, and the four-suit Rainbow Bazaar.
export function comboBonus(state, card) {
  const c = state.combo;
  let bonus = 0; const tags = [];
  if (c.chain >= 2) { bonus += (c.chain - 1) * 2 + (hasRelic(state, 'abacus') ? 2 : 0); tags.push(`chain x${c.chain}`); }
  if (c.lastValue && Math.abs(card.power - c.lastValue) === 1) { bonus += 3; tags.push('value run +3'); }
  const recent = [...c.suits.slice(-3), card.suit];
  if (new Set(recent).size === 4) { bonus += 6; tags.push('RAINBOW BAZAAR +6'); }
  if (state.weather.id === 'fest') bonus *= 2;
  return { bonus, tags };
}

function advanceCombo(state, card) {
  const c = state.combo;
  c.chain = (c.lastSuit === card.suit) ? c.chain + 1 : 1;
  if (card.ability === 'chain') c.chain += card.amount;
  c.lastSuit = card.suit; c.lastValue = card.power;
  c.suits.push(card.suit);
  state.stats.bestChain = Math.max(state.stats.bestChain, c.chain);
}

export function canAfford(side, card) { return side.coins >= card.cost; }

export function playCard(state, handIndex, lane) {
  if (state.phase !== 'choose') return false;
  const card = state.player.hand[handIndex];
  if (!card || !canAfford(state.player, card)) return false;
  state.player.hand.splice(handIndex, 1);
  state.player.coins -= card.cost;
  state.player.played = card; state.player.playedLane = lane;
  commitRival(state);
  resolveRound(state);
  return true;
}

export function passTurn(state) {
  if (state.phase !== 'choose') return false;
  state.player.coins = Math.min(MAX_COINS, state.player.coins + 2);
  drawCards(state, state.player, 1);
  state.combo.chain = 0; state.combo.lastSuit = null;
  state.player.played = null; state.player.playedLane = -1;
  commitRival(state);
  resolveRound(state);
  return true;
}

function commitRival(state) {
  const intent = state.intent;
  const idx = state.rival.hand.indexOf(intent.card);
  if (idx >= 0) state.rival.hand.splice(idx, 1);
  state.rival.coins = Math.max(0, state.rival.coins - intent.card.cost);
  state.rival.played = intent.card;
  state.rival.playedLane = intent.lane;
}

function dealDamage(state, target, amount, pierce = false) {
  let dealt = amount;
  if (!pierce && target.ward > 0) {
    const blocked = Math.min(target.ward, dealt);
    target.ward -= blocked; dealt -= blocked;
  }
  target.life -= dealt;
  return dealt;
}

function applyAbility(state, side, foe, card) {
  if (!card.ability) return;
  const a = card.amount;
  if (card.ability === 'ward') side.ward += a;
  if (card.ability === 'mend') side.life = Math.min(side.maxLife, side.life + a);
  if (card.ability === 'draw') drawCards(state, side, a);
  if (card.ability === 'burn') foe.burn += a;
  if (card.ability === 'purse') side.coins = Math.min(MAX_COINS, side.coins + a);
}

export function resolveRound(state) {
  state.phase = 'reveal';
  const p = state.player, r = state.rival;
  const pc = p.played, rc = r.played;
  let headline = '';
  if (pc) advanceCombo(state, pc);
  applyAbility(state, r, p, rc);
  if (pc) applyAbility(state, p, r, pc);

  if (pc && p.playedLane === r.playedLane) {
    const pp = effectivePower(state, pc, rc, true);
    const rp = effectivePower(state, rc, pc, false);
    const combo = comboBonus(state, pc);
    if (pp.power >= rp.power) {
      const dmg = pp.power - rp.power + 3 + combo.bonus;
      const dealt = dealDamage(state, r, dmg, pc.ability === 'pierce');
      state.stats.damage += dealt;
      headline = `${pc.name} ${pp.power} beats ${rc.name} ${rp.power} — ${dealt} damage! ${combo.tags.join(' · ')}`;
      state.events.push({ kind: 'hit', side: 'rival', amount: dealt, lane: p.playedLane });
    } else {
      const dmg = rp.power - pp.power + 5;
      const dealt = dealDamage(state, p, dmg, rc.ability === 'pierce');
      state.combo.chain = 0; state.combo.lastSuit = null;
      headline = `${rc.name} ${rp.power} overwhelms ${pc.name} ${pp.power} — you take ${dealt}.`;
      state.events.push({ kind: 'hit', side: 'player', amount: dealt, lane: p.playedLane });
    }
  } else {
    if (pc) {
      const pp = effectivePower(state, pc, null, true);
      const combo = comboBonus(state, pc);
      const dmg = Math.ceil(pp.power / 2) + combo.bonus;
      const dealt = dealDamage(state, r, dmg, pc.ability === 'pierce');
      state.stats.damage += dealt;
      headline = `${pc.name} strikes the open pier for ${dealt}. ${combo.tags.join(' · ')}`;
      state.events.push({ kind: 'hit', side: 'rival', amount: dealt, lane: p.playedLane });
    }
    const rp = effectivePower(state, rc, null, false);
    const dealt = dealDamage(state, p, Math.ceil(rp.power * 0.75), rc.ability === 'pierce');
    headline += ` ${rc.name} hits your stalls for ${dealt}.`;
    state.events.push({ kind: 'hit', side: 'player', amount: dealt, lane: r.playedLane });
    if (!pc) headline = `You bank coins and draw. ${rc.name} hits your stalls for ${dealt}.`;
  }
  if (pc) p.discard.push(pc);
  r.discard.push(rc);
  state.lastResult = headline;
  pushLog(state, headline);
  state.shake = 1;
}

export function finishReveal(state) {
  if (state.rival.life <= 0) return pierWon(state);
  if (state.player.life <= 0) { state.screen = 'defeat'; return; }
  startRound(state);
}

function pierWon(state) {
  state.stats.wins++;
  if (state.pier >= RIVALS.length - 1) { state.screen = 'victory'; return; }
  // Draft: one of three cards for your deck, one of two relics.
  const pool = [...CARD_POOL];
  state.draftCards = [];
  for (let i = 0; i < 3; i++) state.draftCards.push(pool.splice(Math.floor(state.rng.next() * pool.length), 1)[0]);
  const relicPool = RELICS.filter(r => !hasRelic(state, r.id));
  state.draftRelics = [];
  for (let i = 0; i < 2 && relicPool.length; i++) {
    state.draftRelics.push(relicPool.splice(Math.floor(state.rng.next() * relicPool.length), 1)[0]);
  }
  state.screen = 'draft';
}

export function takeDraft(state, cardIndex, relicIndex) {
  if (state.draftCards[cardIndex]) state.drafted.push(state.draftCards[cardIndex]);
  if (state.draftRelics[relicIndex]) state.relics.push(state.draftRelics[relicIndex]);
  state.pier++;
  startPier(state);
}

function pushLog(state, line) {
  state.log.push(line);
  if (state.log.length > 6) state.log.shift();
}
