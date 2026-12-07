# Fathomfall

Fathomfall is a single-player browser shooting roguelike set in a bioluminescent cavern. Clear six chambers across three biomes, mine crystal veins, and assemble a relic circuit before facing the last guardian. Daily dives share a seed. Best scores and settings are saved in the current browser. The gear button opens language and audio settings.

## Play

| Action | Desktop | Touch |
| --- | --- | --- |
| Move | WASD or arrow keys | Left stick |
| Aim and fire | Mouse, hold left click | Automatic |
| Dash | Shift or Space | Right button |
| Toggle auto-fire | F | Always on |
| Take the lift | E or the lift button | Lift button |
| Pause | Esc or P | Pause button |

Pick a weapon at the start. Put rock cover between you and enemy fire, and look for supply caches along the old rail lines. Collect mint charge to draft relics and break crystal veins to get amber ore. Between chambers, spend ore at the forge and choose a route. Relics from the same school gain bonuses when their sides touch. Three specific pairs unlock stronger effects. Use the Field Guide to look them up.

## Run locally

```sh
npm run dev
npm test
```

The local game opens at http://localhost:3000. Node.js 20 or later is required. The game is static, with no runtime dependencies. Vercel serves the `public` directory.

## Design references

- Draft cards preview which circuit socket they will occupy and which links they can activate. That draws on the inventory placement and artifact interactions in [Sephiria](https://store.steampowered.com/app/2436940/).
- Tracks, supply caches, ore pockets, and cover give chambers different landmarks and lines of movement. That draws on the mix of structures and resources in [Terraria’s Cavern layer](https://terraria.wiki.gg/wiki/Cavern).
- Flanking attackers and ranged support enter in groups. A seer holds its firing line briefly before committing to the shot. The aim was to give enemies a role and make danger visible early, as discussed in [Nova Drift’s wave rework](https://blog.novadrift.io/wave-rework/).
- The opening mine scene and arena sprites share a limited palette and sharp silhouettes, following the pixel art principles in [Derek Yu’s tutorial](https://www.derekyu.com/makegames/pixelart.html).

The artwork is drawn with Canvas and pixel sprites stored in the game source. Font licenses are in `public/fonts/licenses/`.
