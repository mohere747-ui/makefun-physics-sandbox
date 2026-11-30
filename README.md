[![make.fun bounty](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/mohere747-ui/makefun-physics-sandbox/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/mohere747-ui/makefun-physics-sandbox/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)

# SKYLINE BREAKER

A night-time physics sandbox about stacking a tower and seeing how long it survives. Pick one of seven parts, click the platform to drop it, and build as high as you can. Hit RUN to unleash a wrecking ball and watch your design twist, crack and scatter. The HUD tracks height, structural integrity, impact force and part count so every rebuild is a little smarter than the last.

## Play locally

Serve the repository with the bundled static server:

```
node serve.ts
```

Then open the local address it prints in desktop Chrome. No network access is needed — Matter.js ships in `game/vendor/` and everything else is plain canvas and CSS.

## Controls

- `1`–`7` or the BUILD PARTS buttons: choose a part
- Click on the platform: place the chosen part
- `R`: rotate the next part
- `Delete` / `Backspace`: remove the last placed part
- `RUN`: start the simulation
- `RESET`: clear and start over

Append `?shot=build|collapse|launch|result` to the URL for fixed, deterministic demo scenes.
