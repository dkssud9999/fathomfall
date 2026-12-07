# Fathomfall

[Play on Vercel](https://fathomfall.vercel.app/) · [한국어로 플레이](https://fathomfall.vercel.app/?lang=ko)

A single-player arcade roguelike set in an abandoned mine. Crack marked seams, recover their fuses, and reach the lift under fire. Deeper routes ask you to activate relays or fight through crossing enemy crews. Three guardians block the way down.

| Action | Desktop | Touch |
| --- | --- | --- |
| Move | WASD or arrow keys | Left stick |
| Aim and fire | Mouse, hold left click | Auto-fire, tap to aim |
| Dash | Shift or Space | Right button |
| Toggle auto-fire | F | Always on |
| Pause | Esc or P | Pause button |

Break a vein to hurt nearby creatures and clear their shots. Charge from defeated enemies earns relic picks at the lift. Place relics side by side to form links, and choose one forge service at each stop. The Flarebell reloads when you dash. The Aftercoil rewards lining up targets. Select **Equipment** on the title screen to change weapon or enter a seed.

Language, audio, reduced effects, and records save in the current browser. The new encounter and scoring rules have their own records. Shared seeds still open the equipment screen.

## Run locally

```sh
npm run dev
npm test
```

Open http://localhost:3000 with Node.js 20 or later. The game is static and Vercel serves `public/`. The title and arena art are drawn with Canvas, and Web Audio generates the score and effects. Font licenses are in `public/fonts/licenses/`.

## Design references

- **Sephiria** informed the spatial relic circuit. Named pairs can link across schools, and a new relic lets the player pick its socket. [Sephiria](https://store.steampowered.com/app/2436940/)
- **Terraria** informed how landmarks and ore change the path through a chamber. A vein can break a line of fire, so harvesting matters while the chamber is active. [Terraria's Cavern layer](https://terraria.wiki.gg/wiki/Cavern)
- **Nova Drift** informed build-defining upgrades and warning patterns tied to specific attacks. The Flarebell rewards crossing fire, while the Aftercoil rewards keeping a lane open. [Nova Drift's wave rework](https://blog.novadrift.io/wave-rework/)
- Directional weapon sprites, distinct pickup silhouettes, and attack-specific cues make outcomes easier to read during play. [Designing Game Feel](https://researcher.itu.dk/p/en/research-outputs/designing-game-feel-a-survey) · [How does Juicy Game Feedback Motivate?](https://nickballou.com/publication/2024-kao-et-al-juicy/)

## Browser playtests

The comparison used local Chromium runs with keyboard and pointer events and read-only game telemetry. In the earlier `bb1f75b` build, the GROVE6 run opened twelve relic drafts during combat and ended with 83 unused ore. The new draft flow stays at the lifts. Side footage shows Flarebell breaking out of the Faultline, Aftercoil activating both relays, and the Switchyard crossfire.

The Aftercoil run on MOSS23 fitted Prism Lens beside Forked Arc, cleared all six chambers, and recorded 14,035 points. The Flarebell run on GROVE6 caught six enemy rounds with its dashes and reached the last guardian. [Watch the gameplay](https://fathomfall.vercel.app/playtest.html)
