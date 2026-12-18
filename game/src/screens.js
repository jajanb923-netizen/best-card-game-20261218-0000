// TIDEBAZAAR — title, pier-victory draft, final victory, defeat and help
// screens. The draft screen is the win screen between piers: it celebrates
// the cleared pier and offers one of three cards plus one of two relics.

import { VIEW_W, VIEW_H, SUITS, SUIT_ORDER, RIVALS } from './config.js';
import { CARD_POOL } from './deck.js';
import { drawBackdrop, drawCard, drawSuitGlyph, roundRect, wrapText } from './art.js';
import { drawCounterWheel, drawParticles } from './render.js';

export const BUTTONS = {
  start: { x: 490, y: 648, w: 300, h: 62 },
  retry: { x: 490, y: 620, w: 300, h: 60 },
  draftConfirm: { x: 520, y: 700, w: 240, h: 54 },
};

function bigButton(ctx, rect, label, time) {
  const pulse = 0.5 + Math.sin(time * 3) * 0.5;
  ctx.save();
  ctx.shadowColor = '#ffc93c'; ctx.shadowBlur = 14 + pulse * 14;
  const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  grad.addColorStop(0, '#ffd166'); grad.addColorStop(1, '#e08a1e');
  ctx.fillStyle = grad;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#4a2c04'; ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.restore();
}

function banner(ctx, text, y, color, size = 74) {
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.shadowColor = color; ctx.shadowBlur = 30;
  ctx.fillStyle = '#fff7e0';
  ctx.fillText(text, VIEW_W / 2, y);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = color; ctx.lineWidth = 1.6;
  ctx.strokeText(text, VIEW_W / 2, y);
  ctx.restore();
}

export function drawTitleScreen(ctx, state) {
  const time = state.time;
  drawBackdrop(ctx, VIEW_W, VIEW_H, time, 'duel');
  // fanned hero cards, one royal per suit
  const royals = ['Queen of Tides', 'Sultan of Smoke', 'Empress of Looms', 'King of Ledgers']
    .map(name => CARD_POOL.find(c => c.name === name));
  royals.forEach((card, i) => {
    ctx.save();
    ctx.translate(640 + (i - 1.5) * 168, 452 + Math.abs(i - 1.5) * 16 + Math.sin(time * 1.6 + i) * 5);
    ctx.rotate((i - 1.5) * 0.09);
    drawCard(ctx, card, -82, -115, 164, 230, time, { glow: true });
    ctx.restore();
  });
  ctx.fillStyle = 'rgba(8,13,34,0.72)';
  roundRect(ctx, 196, 146, 888, 182, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(47,212,196,0.55)'; ctx.lineWidth = 1.8; ctx.stroke();
  banner(ctx, 'TIDEBAZAAR', 104, '#2fd4c4', 88);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'italic bold 24px Georgia, serif';
  ctx.fillText('Duel of the Floating Night Market', 640, 174);
  ctx.fillStyle = '#dfe6ff'; ctx.font = '17.5px Georgia, serif';
  wrapText(ctx, 'Five rival guildmasters hold the piers. Read their telegraphed intent, counter their suit on the wheel, chain combos, draft cards and relics, and take the river back — one moonlit hand at a time.',
    640, 202, 840, 23);
  // suit legend with counter arrows
  SUIT_ORDER.forEach((suit, i) => {
    const x = 400 + i * 160;
    drawSuitGlyph(ctx, suit, x, 262, 22, SUITS[suit].color);
    ctx.fillStyle = SUITS[suit].glow; ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(SUITS[suit].name.toUpperCase(), x, 292);
    if (i < 3) { ctx.fillStyle = '#ffd166'; ctx.font = 'bold 20px Georgia, serif'; ctx.fillText('beats ›', x + 80, 264); }
  });
  ctx.fillStyle = '#8b96bd'; ctx.font = '14.5px Georgia, serif';
  ctx.fillText('Wave douses Spice · Spice stains Silk · Silk wraps Coin · Coin pays the tide-toll over Wave', 640, 316);
  bigButton(ctx, BUTTONS.start, '⚓  SET SAIL — PLAY', time);
  ctx.fillStyle = '#b9c4e8'; ctx.font = '15px Georgia, serif';
  ctx.fillText('Mouse or keys 1-7 + ←→ + Enter · Space pass · H help · M mute · fully offline', 640, 738);
  drawCounterWheel(ctx, 1128, 118, 58, time);
}

export function draftRects(state) {
  return {
    cards: state.draftCards.map((card, i) => ({ card, x: 252 + i * 272, y: 238, w: 208, h: 292 })),
    relics: state.draftRelics.map((relic, i) => ({ relic, x: 396 + i * 264, y: 566, w: 240, h: 104 })),
  };
}

export function drawDraftScreen(ctx, state, picked) {
  const time = state.time;
  drawBackdrop(ctx, VIEW_W, VIEW_H, time, 'victory');
  ctx.fillStyle = 'rgba(8,13,34,0.72)';
  roundRect(ctx, 216, 104, 848, 84, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,201,60,0.55)'; ctx.lineWidth = 1.8; ctx.stroke();
  banner(ctx, 'PIER CLEARED!', 66, '#ffc93c', 60);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(`${state.rivalInfo.name} yields the pier. Draft one card and one relic for the next duel.`, 640, 132);
  ctx.fillStyle = '#dfe6ff'; ctx.font = '16px Georgia, serif';
  const next = RIVALS[state.pier + 1];
  ctx.fillText(next ? `Next: ${next.name} (${next.life} life) — ${next.trait}. Your life refills; your deck keeps what you draft.` : '', 640, 162);
  ctx.fillStyle = '#9ff5ea'; ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('— CHOOSE A CARD FOR YOUR DECK —', 640, 204);
  const rects = draftRects(state);
  rects.cards.forEach((rect, i) => {
    drawCard(ctx, rect.card, rect.x, rect.y - (picked.card === i ? 14 : 0), rect.w, rect.h, time,
      { glow: picked.card === i, selected: picked.card === i, dim: picked.card >= 0 && picked.card !== i });
  });
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('— CHOOSE A RELIC —', 640, 546);
  rects.relics.forEach((rect, i) => {
    const chosen = picked.relic === i;
    ctx.fillStyle = chosen ? 'rgba(90,64,8,0.95)' : 'rgba(10,16,38,0.9)';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14); ctx.fill();
    ctx.strokeStyle = chosen ? '#ffffff' : '#ffc93c'; ctx.lineWidth = chosen ? 3.4 : 2; ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(`◆ ${rect.relic.name}`, rect.x + rect.w / 2, rect.y + 30);
    ctx.fillStyle = '#e8ecff'; ctx.font = '15.5px Georgia, serif';
    wrapText(ctx, rect.relic.text, rect.x + rect.w / 2, rect.y + 60, rect.w - 28, 19);
  });
  if (picked.card >= 0 && picked.relic >= 0) bigButton(ctx, BUTTONS.draftConfirm, 'SAIL ON ›', time);
  else {
    ctx.fillStyle = '#8b96bd'; ctx.font = '15px Georgia, serif';
    ctx.fillText('Click a card and a relic (keys 1-3 and Q/W), then sail on.', 640, 716);
  }
}

export function drawVictoryScreen(ctx, state, particles) {
  const time = state.time;
  drawBackdrop(ctx, VIEW_W, VIEW_H, time, 'victory');
  banner(ctx, 'THE RIVER IS YOURS!', 150, '#ffc93c', 72);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('The Moonbroker bows. Every stall on the floating market flies your colours.', 640, 222);
  const royals = ['Queen of Tides', 'King of Ledgers'].map(n => CARD_POOL.find(c => c.name === n));
  royals.forEach((card, i) => {
    ctx.save();
    ctx.translate(520 + i * 240, 400 + Math.sin(time * 2 + i * 2) * 6);
    ctx.rotate((i - 0.5) * 0.12);
    drawCard(ctx, card, -88, -124, 176, 248, time, { glow: true });
    ctx.restore();
  });
  ctx.fillStyle = '#f4f6ff'; ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(`Piers cleared ${state.stats.wins}/5 · Best combo chain x${Math.max(1, state.stats.bestChain)} · Total damage ${state.stats.damage}`, 640, 572);
  if (state.relics.length) {
    ctx.fillStyle = '#ffe9a8'; ctx.font = '17px Georgia, serif';
    ctx.fillText('Relics: ' + state.relics.map(r => r.name).join(' · '), 640, 604);
  }
  bigButton(ctx, BUTTONS.retry, 'PLAY AGAIN', time);
  drawParticles(ctx, particles);
}

export function drawDefeatScreen(ctx, state) {
  const time = state.time;
  drawBackdrop(ctx, VIEW_W, VIEW_H, time, 'defeat');
  ctx.fillStyle = 'rgba(16,8,26,0.74)';
  roundRect(ctx, 206, 192, 868, 104, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,107,107,0.55)'; ctx.lineWidth = 1.8; ctx.stroke();
  banner(ctx, 'SUNK AT THE PIER', 140, '#ff6b6b', 70);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffb3b3'; ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText(`${state.rivalInfo.name} keeps the pier — this time.`, 640, 220);
  ctx.fillStyle = '#dfe6ff'; ctx.font = '18px Georgia, serif';
  wrapText(ctx, `“${state.rivalInfo.taunt}”  Read the intent glyph, counter the suit on the wheel, and do not let a combo chain die for nothing.`,
    640, 262, 820, 25);
  // the rival's winning hand, face-up
  state.rival.hand.slice(0, 4).forEach((card, i) => {
    ctx.save();
    ctx.translate(640 + (i - 1.5) * 176, 428);
    ctx.rotate((i - 1.5) * 0.07);
    drawCard(ctx, card, -80, -112, 160, 224, time, { glow: true });
    ctx.restore();
  });
  ctx.fillStyle = '#f4f6ff'; ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`Reached pier ${state.pier + 1}/5 · Rounds fought ${state.round} · Best chain x${Math.max(1, state.stats.bestChain)} · Damage dealt ${state.stats.damage}`, 640, 580);
  bigButton(ctx, BUTTONS.retry, 'TRY AGAIN', time);
}

export function drawHelpOverlay(ctx) {
  ctx.fillStyle = 'rgba(4,6,18,0.88)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(12,20,48,0.98)';
  roundRect(ctx, 290, 84, 700, 632, 20); ctx.fill();
  ctx.strokeStyle = '#2fd4c4'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('HOW TO DUEL', 640, 128);
  const lines = [
    'Each round the rival telegraphs intent: suit, pier, strength.',
    'Pick a card (click or 1-7), then a pier (click or ←→ + Enter).',
    '',
    'Contest the rival pier: win the clash to deal the difference',
    '+3; lose and take the difference +5. Countering adds +4 power.',
    'Strike an open pier instead: deal half power, but take their hit.',
    '',
    'Combo: chain the same suit, run values up/down, or play all',
    'four suits in a row for the Rainbow Bazaar +6.',
    'Weather favours one suit each round (+3). Fog hides intent.',
    'Mooncoins pay card costs (+3/round). Pass to bank +2 and draw.',
    '',
    'Clear 5 piers. Between duels, draft a card and a relic.',
    'Ward blocks damage · Mend heals · Burn ticks next round ·',
    'Pierce ignores ward · Purse gains coins · Chain grows combo.',
    '',
    'Press H or click to close.',
  ];
  ctx.fillStyle = '#e8ecff'; ctx.font = '17.5px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, 640, 178 + i * 27));
}
