# The Clockwork Conservatory

[![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/qiu1213888/clockwork-conservatory/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/qiu1213888/clockwork-conservatory/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A one-room escape game in a single frame. Locked in a glass conservatory at
midnight, you face three locks in a chain — and every clue is hiding in
plain sight:

- **Lock I, the desk drawer** — a brass key glints in the fern's soil.
- **Lock II, the keypad safe** — four gilded book spines and the stopped
  clock agree on the code.
- **Lock III, the symbol dials** — fit the crank from the drawer, set the
  dials as the stained-glass window shows (Moon · Leaf · Star), and turn
  the iron key from the safe.

Everything you find lives in the inventory tray at the bottom. There is a
progressive hint system, a timer, pause/mute/restart, WebAudio sound
synthesised in code, and full keyboard play (Tab + Enter to explore, digits
on the keypad, Q/W/E to turn the dials).

## Play

```sh
node serve.ts
# then open http://localhost:8080/
```

Static files only, no build step, no network requests. Add
`?shot=cover|keypad|dial|escape` to stage the screenshot scenes.

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `src/*.js`)
- `main.ts` — the hand-in program; `serve.ts` — local static server
- `screenshots/` — four real renders of play; `shots.json` — their staging
- `vendor/makefun-game.ts` — the competition kit's dossier builder, verbatim

MIT licensed; see `LICENSE`.
