# Nan Bobbin

[![make.fun: best-horror-game-20261220-1600](https://make.fun/badge/best-horror-game-20261220-1600.svg)](https://make.fun/bounty/best-horror-game-20261220-1600)
[![rank](https://make.fun/badge/best-horror-game-20261220-1600/kailorks/the-apprentice-house/rank.svg)](https://make.fun/bounty/best-horror-game-20261220-1600/leaderboard)
[![reward](https://make.fun/badge/best-horror-game-20261220-1600/kailorks/the-apprentice-house/reward.svg)](https://make.fun/bounty/best-horror-game-20261220-1600)

**She can only walk where your thread lies.**

A horror game in a dressmakers' boarding house. You tie a red thread to the front door and pay it out behind you as you look for the names of the girls who were unpicked from the register. Something takes up the other end. She is blind, and your thread is the only floor she has, so the way you walk is the way she comes.

![One step from sewing her in](screenshots/1-one-step-from-sewing-her-in.jpg)

## Play

```sh
node serve.ts      # then open http://localhost:8080 in desktop Chrome
```

| Key | Does |
| --- | --- |
| WASD, Shift | walk, run |
| Mouse | aim the torch; hold a button to burn her with it |
| E | search a drawer, unpick a black thread |
| Space | pluck the line: it shows red, and so does she |
| F | stand a pin in the floor |
| Q | cut the thread, or tie it on again |
| V | see from above, or through Ida's eyes |
| T, P, M | torch, pause, sound |

## The rule everything comes from

- **She walks only on the thread.** Her place in the house is one number: metres from the front door.
- **Cross your own line behind her and she is sewn into the loop.** It holds her longer the longer it is, and it costs every metre of it.
- **The thread stays taut.** It hugs corners, so only going round a wall, a table or a pin makes a loop.
- **She feels you through it.** Run and she runs; stand still and she slows.
- **Cut it and she is loose.** You get away, but nothing tells you where she is.
- **Every trick is a stitch in what she has learned.** Three stitches and it hardly slows her.

## What is in the house

48 floors, 6 tempers, 288 nights, 12 of them a story; 14 kinds of room; 36 names; 12 notions to carry; one shared house a day.

## Check it

```sh
node tools/walk-every-night.mjs         # a bot has to walk out of all 288 nights
node tools/walk-every-night.mjs story   # and the 12 of the story
node tools/play-with-real-keys.mjs      # 19 checks in headless Chrome with real keys
node tools/photograph.mjs               # retakes screenshots/ from the running game
```

The rules (`game/src/thread`, `nan`, `house`, `night`, `play`) know nothing about pictures or sound, so the bot plays exactly what you play. Everything you see and hear is made in code. Vendored: three.js (MIT) and the Barlow typeface (OFL), both under `game/vendor`.

MIT licence.
