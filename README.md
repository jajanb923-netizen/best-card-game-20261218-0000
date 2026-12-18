[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/jajanb923-netizen/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/jajanb923-netizen/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

# Tidebazaar — Duel of the Floating Night Market

An original card-duel game that runs in desktop Chrome from static files,
fully offline. Five rival guildmasters hold the piers of a floating night
market. Each round the rival telegraphs their intent — suit, pier and
strength — and you answer with one card: contest their pier to block and
counter, or strike an open pier and trade blows.

Bounty: https://make.fun/bounty/best-card-game-20261218-0000

## Rules

- **Four suits, one counter wheel:** Wave douses Spice, Spice stains Silk,
  Silk wraps Coin, Coin pays the tide-toll over Wave. Countering adds +4
  power; suits are told apart by colour and shape.
- **Three piers:** win a contested clash to deal the power difference +3;
  lose and take the difference +5. An open-pier strike deals half power
  but the rival's card still hits your stalls.
- **Combo chains:** chain the same suit, run card values up or down, or
  play all four suits in a row for the Rainbow Bazaar +6.
- **Weather:** Moon Tide, Spice Wind, Silk Rain, Coin Shower, River Fog
  (intent suit hidden) and Festival Night roll over the market each round.
- **Mooncoins** pay card costs (+3 per round, pass to bank +2 and draw).
  Abilities: Ward, Mend, Draw, Burn, Purse, Chain and Pierce.
- **Campaign:** clear 5 piers, drafting one of three cards and one of two
  relics between duels, up to THE MOONBROKER, who hunts your favourite suit.

## Play

Open `game/index.html` in desktop Chrome, or run `node serve.ts` and open
http://localhost:8080. Click a card then a pier, or use keys **1-7** to
select, **←/→** for the pier, **Enter** to play, **Space** to pass,
**H** for help, **M** to mute. No network requests; all art and sound are
procedural (canvas + WebAudio, no asset files).

## Structure

- `game/src/config.js` — suits, counter wheel, weather, rivals, relics
- `game/src/deck.js` — the 40 illustrated guild cards and abilities
- `game/src/engine.js` — duel state machine, lane resolution, combos, draft
- `game/src/ai.js` — rival guildmasters and telegraphed intent
- `game/src/art.js` — procedural card illustrations and market backdrop
- `game/src/render.js` — the duel table, hands, piles, combo meter
- `game/src/screens.js` — title, pier-victory draft, victory, defeat, help
- `game/src/input.js` — keyboard and mouse controls
- `game/src/audio.js` — procedural WebAudio plucks, splashes and chimes
- `game/src/shots.js` — deterministic screenshot staging (`?shot=duel`)
- `main.ts` — hands `game/` and `screenshots/` in with the kit dossier
