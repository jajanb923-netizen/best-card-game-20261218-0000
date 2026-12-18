// TIDEBAZAAR — boot and frame loop: canvas scaling, screen routing,
// reveal timing, damage floaters and confetti. Game rules live in
// engine.js, painting in render.js/screens.js, controls in input.js.

import { VIEW_W, VIEW_H } from './config.js';
import { newCampaign, finishReveal } from './engine.js';
import { drawDuelTable, laneRects } from './render.js';
import { drawTitleScreen, drawDraftScreen, drawVictoryScreen, drawDefeatScreen, drawHelpOverlay } from './screens.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { sounds } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

const app = {
  state: shot ? stageShot(shot, seed) : newCampaign(seed),
  picked: shot === 'draft' ? { card: 1, relic: 0 } : { card: -1, relic: -1 },
  help: false,
  particles: [],
  revealAt: 0,
  spawnEventParticles() {
    const lanes = laneRects();
    for (const event of app.state.events.splice(0)) {
      const lane = lanes[event.lane ?? 1];
      const y = event.side === 'rival' ? 210 : 520;
      app.particles.push({
        text: event.kind === 'burn' ? `BURN -${event.amount}` : `-${event.amount}`,
        x: lane.cx, y, size: 40, life: 1,
        color: event.side === 'rival' ? '#ffd166' : '#ff8fa3',
        vx: 0, vy: -46,
      });
      for (let i = 0; i < 22; i++) {
        app.particles.push({
          x: lane.cx, y: 380, size: 2 + Math.random() * 4, life: 1,
          color: ['#ffd166', '#9ff5ea', '#ff8fa3', '#ecd6ff'][i % 4],
          vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 220,
        });
      }
      if (event.side === 'rival') sounds.hit(); else sounds.hurt();
    }
    if (app.state.combo.chain >= 2) sounds.combo(app.state.combo.chain);
  },
};

attachInput(canvas, app);

function confetti() {
  for (let i = 0; i < 3; i++) {
    app.particles.push({
      x: Math.random() * VIEW_W, y: -10, size: 3 + Math.random() * 4, life: 1.6,
      color: ['#ffd166', '#2fd4c4', '#ff8fa3', '#c77dff'][Math.floor(Math.random() * 4)],
      vx: (Math.random() - 0.5) * 60, vy: 90 + Math.random() * 90,
    });
  }
}

let last = performance.now();
let lastScreen = app.state.screen;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const state = app.state;
  if (!shot) state.time += dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.2);

  if (!shot && state.screen === 'duel' && state.phase === 'reveal' && now - app.revealAt > 1700) {
    finishReveal(state);
    if (state.screen === 'draft') sounds.draft();
    if (state.screen === 'victory') sounds.victory();
    if (state.screen === 'defeat') sounds.defeat();
  }
  if (state.screen !== lastScreen) { lastScreen = state.screen; }
  if (!shot && (state.screen === 'victory' || state.screen === 'draft')) confetti();

  for (const p of app.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (!p.text) p.vy += 300 * dt;
    p.life -= dt * 0.75;
  }
  app.particles = app.particles.filter(p => p.life > 0 && p.y < VIEW_H + 30);

  if (state.screen === 'title') drawTitleScreen(ctx, state);
  else if (state.screen === 'duel') drawDuelTable(ctx, state, app.particles);
  else if (state.screen === 'draft') drawDraftScreen(ctx, state, app.picked);
  else if (state.screen === 'victory') drawVictoryScreen(ctx, state, app.particles);
  else if (state.screen === 'defeat') drawDefeatScreen(ctx, state);
  if (app.help) drawHelpOverlay(ctx);

  const status = document.getElementById('status');
  if (status && state.screen === 'duel') {
    status.textContent = `Pier ${state.pier + 1}, round ${state.round}. Your life ${state.player.life}, rival life ${state.rival.life}.`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
