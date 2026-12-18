// TIDEBAZAAR — keyboard and mouse: click a card then a pier, or drive the
// whole duel with number keys, arrows and Enter. Draft picks, help and
// mute live here too; main.js owns the state these handlers mutate.

import { VIEW_W, VIEW_H } from './config.js';
import { playerHandRects, laneRects, LAYOUT } from './render.js';
import { BUTTONS, draftRects } from './screens.js';
import { playCard, passTurn, canAfford, takeDraft, startPier, newCampaign } from './engine.js';
import { sounds, setMuted, isMuted } from './audio.js';

function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function attachInput(canvas, app) {
  function toGameCoords(event) {
    const box = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - box.left) * (VIEW_W / box.width),
      y: (event.clientY - box.top) * (VIEW_H / box.height),
    };
  }

  function startCampaign() {
    const seed = app.state.seed;
    app.state = newCampaign(seed);
    startPier(app.state);
    app.picked = { card: -1, relic: -1 };
    sounds.draft();
  }

  function tryPlay(handIndex, lane) {
    const state = app.state;
    if (state.screen !== 'duel' || state.phase !== 'choose') return;
    if (playCard(state, handIndex, lane)) {
      app.revealAt = performance.now();
      sounds.play();
      app.spawnEventParticles();
    }
  }

  canvas.addEventListener('pointerdown', event => {
    const { x, y } = toGameCoords(event);
    const state = app.state;
    if (app.help) { app.help = false; return; }
    if (state.screen === 'title' && inside(x, y, BUTTONS.start)) return startCampaign();
    if ((state.screen === 'victory' || state.screen === 'defeat') && inside(x, y, BUTTONS.retry)) {
      return startCampaign();
    }
    if (state.screen === 'draft') {
      const rects = draftRects(state);
      rects.cards.forEach((rect, i) => { if (inside(x, y, rect)) { app.picked.card = i; sounds.select(); } });
      rects.relics.forEach((rect, i) => { if (inside(x, y, rect)) { app.picked.relic = i; sounds.coin(); } });
      if (app.picked.card >= 0 && app.picked.relic >= 0 && inside(x, y, BUTTONS.draftConfirm)) {
        takeDraft(state, app.picked.card, app.picked.relic);
        app.picked = { card: -1, relic: -1 };
        sounds.draft();
      }
      return;
    }
    if (state.screen !== 'duel' || state.phase !== 'choose') return;
    if (inside(x, y, LAYOUT.passBtn)) {
      if (passTurn(state)) { app.revealAt = performance.now(); sounds.coin(); app.spawnEventParticles(); }
      return;
    }
    const handRects = playerHandRects(state);
    for (let i = 0; i < handRects.length; i++) {
      if (inside(x, y, handRects[i])) {
        if (canAfford(state.player, handRects[i].card)) {
          state.selected = state.selected === i ? -1 : i;
          sounds.select();
        }
        return;
      }
    }
    const lanes = laneRects();
    for (let i = 0; i < lanes.length; i++) {
      if (inside(x, y, lanes[i])) {
        state.lane = i;
        if (state.selected >= 0) tryPlay(state.selected, i);
        return;
      }
    }
  });

  window.addEventListener('keydown', event => {
    const state = app.state;
    const key = event.key.toLowerCase();
    if (key === 'h') { app.help = !app.help; return; }
    if (key === 'm') { setMuted(!isMuted()); return; }
    if (app.help) { app.help = false; return; }
    if (state.screen === 'title' && (key === 'enter' || key === ' ')) return startCampaign();
    if ((state.screen === 'victory' || state.screen === 'defeat') && key === 'enter') return startCampaign();
    if (state.screen === 'draft') {
      if (['1', '2', '3'].includes(key)) app.picked.card = Number(key) - 1;
      if (key === 'q') app.picked.relic = 0;
      if (key === 'w') app.picked.relic = 1;
      if (key === 'enter' && app.picked.card >= 0 && app.picked.relic >= 0) {
        takeDraft(state, app.picked.card, app.picked.relic);
        app.picked = { card: -1, relic: -1 };
        sounds.draft();
      }
      return;
    }
    if (state.screen !== 'duel' || state.phase !== 'choose') return;
    if (/^[1-7]$/.test(key)) {
      const i = Number(key) - 1;
      if (state.player.hand[i] && canAfford(state.player, state.player.hand[i])) {
        state.selected = i; sounds.select();
      }
    } else if (key === 'arrowleft') { state.lane = Math.max(0, state.lane - 1); event.preventDefault(); }
    else if (key === 'arrowright') { state.lane = Math.min(2, state.lane + 1); event.preventDefault(); }
    else if (key === 'enter' && state.selected >= 0) tryPlay(state.selected, state.lane);
    else if (key === ' ') {
      event.preventDefault();
      if (passTurn(state)) { app.revealAt = performance.now(); sounds.coin(); app.spawnEventParticles(); }
    }
  });
}
