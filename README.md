# Fathomfall

Fathomfall is a single-player browser shooting roguelike set in a bioluminescent cavern. Clear six chambers across three biomes, mine crystal veins, and assemble a relic circuit before facing the last guardian. Daily dives share a seed. Best scores and settings are saved in the current browser.

## Play

| Action | Desktop | Touch |
| --- | --- | --- |
| Move | WASD or arrow keys | Left stick |
| Aim and fire | Mouse, hold left click | Automatic |
| Dash | Shift or Space | Right button |
| Toggle auto-fire | F | Always on |
| Take the lift | E or the lift button | Lift button |
| Pause | Esc or P | Pause button |

Pick a weapon at the start. Collect mint charge to draft relics and break crystal veins to get amber ore. Between chambers, spend ore at the forge and choose a route. Relics from the same school gain bonuses when their sides touch. Three specific pairs unlock stronger effects. Use the Field Guide to look them up.

## Run locally

```sh
npm run dev
npm test
```

The local game opens at http://localhost:3000. Node.js 20 or later is required. The game is static, with no runtime dependencies. Vercel serves the `public` directory.

## Design references

- The relic circuit and branching top-down descent draw on [Sephiria](https://store.steampowered.com/app/2436940/).
- Harvesting ore for the forge and exploring increasingly hazardous biomes draw on [Terraria](https://terraria.wiki.gg/wiki/Guide:Getting_started).
- Three starting weapons, projectile transformations, and stacking combat upgrades draw on [Nova Drift](https://store.steampowered.com/app/858210/).

The world, artwork, sprites, sound and music were made for Fathomfall. Font licenses are in `public/fonts/licenses/`.
