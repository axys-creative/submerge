# Submerge

Canvas 2D submarine game (Vite + TypeScript). Zone data is in `src/data/zones.ts`, upgrades in `src/data/upgrades.ts`. Shop descriptions for upgrades are built from the numbers in `STATS` there, so change a number once and the shop updates.

## Shop stock

Each upgrade has `stock` slots in `src/data/upgrades.ts`, one per purchasable level. A slot names the shop that holds it (it can name two, which then share the one unit of stock; none do now), so every shop sells at most one level of an upgrade and at most 3 kinds. Buying any level uses up the first unused slot that matches the shop, so the player can take the first level from a late shop and the last from an early one. Shops hide upgrades they have no slot for, and gray out ones that are sold out or maxed. Players are expected to sail back to earlier zones to shop.

| Zone | Shop | Sells |
|---|---|---|
| 1 Sunny Shallows | Coral Cove | Plating, Tank |
| 1 Sunny Shallows | Gull Rock | Battery, Propeller, Bumpers |
| 2 Coral Gardens | Pearl Atoll | Battery, Cargo Hold, Spotlight |
| 3 Kelp Canyons | Driftwood Dock | Plating, Sonar, CO₂ Scrubbers |
| 3 Kelp Canyons | Lantern Isle | Tank, Bumpers, Spotlight |
| 4 Midnight Trench | Last Light Atoll | Tank, Spotlight, Sonar, Propeller |
| 5 Abyssal Plains | Palm Atoll | Battery, Sonar, Electrolysis Unit |
| 5 Abyssal Plains | Trench Pier | Plating, Bumpers, dive weights |

Abyssal Plains is 54,300 px wide (the minimap scrolls), the last 10,200 being bare plateau east of the rig (`layoutWidth` keeps loot, scenery, trash and animals spread over the first 44,100, so use it for any later extension): a 1500 m mountain with a peak about 100 m down under Palm Atoll and a lower one about 180 m down between the two islands and the Trench Pocket cave on its east side, a wide flat plain about 3800 m deep with the Titanic wreck (`titanic`, x 20000), then two bumpy trenches in the east (about 4400 m and 4900 m), the portal stone on the floor of the deeper one, then a steep rise to a flat plateau 2320 m down (`ABYSSAL_PLATEAU`) at the far east end. The floor is `ABYSSAL_FLOOR` in `src/data/zones.ts`.

A floating oil rig (`rig` in `src/data/zones.ts`, drawn by `drawRig` in `src/art/rig.ts`) floats over the plateau at the far east end, x 42600. The platform is laid out in the units of a flat-art reference picture, 4.4 world px each (`S`), about 2300 px wide and 1760 px tall: three lattice legs the ship sails under, a red hull with white braces, a process level and a window block, then a flare tower, a lattice crane, scrubber towers, silos, tanks and pipework on top. The dusk shading mutes it at night, so `drawRigGlow` redraws the flare, windows, beacons and work lights over it. Underwater the legs go down to a pontoon about 25 m deep, with mooring lines to anchors on the plateau and a riser column to a wellhead. The riser has a rectangular guard frame down its first 500 m and a lamp every 50 m down to 750 m (`RIG_LAMPS`, which also light the dark water). It is scenery only, with no collision. The sonar outlines its underwater structure (`strokeRigOutline`, drawn in `SonarOutline`), and one of the zone's bigfin squid always spawns 25 to 70 m to one side of the riser.

While the docked ship is within `rig.near` px of it (`Game.rigNear`, with 200 px of give), the camera eases out to `rig.zoom` (further on very wide screens, so the flame stays in view) and lowers the waterline to fit the whole platform (`rigZoom` and `updateCamera` in `src/game/game.ts`). Pulling back in mirrors the pull-out (it eases the view's size, not the zoom factor). Anywhere in that zone the docked waterline never rises above its normal-zoom height, so boosting doesn't shift the view down into the water before the pull-out. Diving zoom is unchanged. In that zone the sky gradient, sun and clouds keep a fixed size above the horizon at any zoom, and 12 higher clouds are always there to be revealed; nothing in the sky moves up or stretches with the zoom. Stars, rain and snow repeat to fill whatever is in view in every zone. Its sounds (`rigSounds` in `src/game/game.ts`, `rigTick` in `src/game/audio.ts`): `sound-oil-rig-reveal` plays once each time the ship enters that area, rising over 2 s, at full level at the default sound effects volume and scaling with that slider from there (silent at 0); it plays through unless the sub goes under or the ship gets far from the rig. `sound-oil-rig` loops under it from 5 s later and fades out when the sub goes under or the ship leaves the area. Underwater, `sound-oil-rig-drilling-hum-pipe` loops from 410 m (`RIG_HUM_EARSHOT`) sideways of the riser, and `sound-oil-rig-drilling-hum-end` from the same distance around the wellhead on the floor; as that one rises, the pipe hum drops to half (`RIG_PIPE_AT_BIT`). While the sub is near, the wellhead throws up grit (`drillDust`). The zone music turns down from 1200 m to 1000 m west of the rig (`RIG_MUSIC_SILENT`, `RIG_MUSIC_FADE`), and from there to the east end of the zone is silent at the surface and at 30% underwater (`RIG_MUSIC_DIVE_GAIN`). Everything else about the rig works the same approached from either side. The ocean waves, ship motor (boosting too), boost splashes and surface rain there are at 50% (`RIG_DIM_GAIN`).

Air gear is set by `gear` on the island in `src/data/zones.ts`, and the dive weights by `weights`.

## Fusion Core battery

The fifth battery level is not sold: Battery has 3 shop slots (Gull Rock, Pearl Atoll, Palm Atoll) for levels 1 to 3, and Fusion Core (level 4, `found` in `src/data/upgrades.ts`, shown in place of the Buy button) is given by docking on the research vessel in Frozen Expanse. The vessel (`polar.vessel` in `src/data/zones.ts`, `drawVessel` in `src/art/vessel.ts`) is moored east of the ice shelf's far wall, so the player has to dive under the shelf to reach it. Floating up to its crane runs a short hook-and-hoist stop (`checkVessel` and `tickVessel` in `src/game/game.ts`) that recharges the sub and sets `save.upgrades.battery` to 4 whatever the player owned before; later stops only recharge. The sub never enters docked mode there, and the player's own ship stays west of the shelf.

The vessel starts frozen in: `VESSEL_ICE` (`src/data/zones.ts`) are chunks around its hull that the claw breaks loose (`updateClaw`, `freeIce`); freed ones are in `save.vesselIce`, and with all of them gone the vessel thanks the player and the hook-and-hoist docking works, with a "NEW BATTERY UNLOCKED" card on the first one. Before that the vessel calls "Help, we're stuck!" every 3.5 s while on screen. While the ship sails across the zone (`tickDistress`) it remarks on the ice, then once near the shelf gets a distress call from the right edge of the screen with radio static, answered by the player, every 16 s while docked until the vessel is freed. Bubbles from other speakers use `from` on `Game.speech`. After the rescue there are no calls; the vessel just greets the sub ("Ahoy there!") on each approach and stays as a recharge stop.

## Catalog zone

The last zone, Catalog, is a test zone reached with the zone stepper in the test panel (hidden from the route map). It is always daytime with no creature movement. Next to the ship it lays out every plant, rock, bone, item and wreck on a shallow floor, then every animal in open water, each with a name tag. The layout is in `src/data/catalog.ts`; new creatures, items and scenery kinds should be added there so they show up.

## Creature catalog

The Catalog section of the pause menu holds the Upgrades list and a Creatures list. `BESTIARY` in `src/data/bestiary.ts` is every animal that spawns in a zone's `creatures` (the leviathan, Moby Dick and the orca calf are left out: Moby Dick is a lone Easter egg in Abyssal Plains), in order of first appearance, so new spawns are tracked automatically. `save.seen` records them. In `renderScene` (`src/render/scene.ts`) an animal counts as seen once it is on screen and either in water still bright from the sun or inside the sub's own lights (the spotlight, not the sonar); `noteSeen` in `src/game/game.ts` toasts and awards Marine Biologist (`'bestiary'` in `save.achievements`, not required for the portal stone) when all are seen. The Catalog test zone never records sightings. Unseen entries show as "?".

## Dive camera zoom

Zones 3 to 5 and Frozen Expanse have a slight `baseZoom` (0.95, 0.92, 0.9, 0.9) that multiplies the rest; the others have none. Diving is at that zoom until the sonar is on (auto, on, or any mode that has it running), then it eases out to `STATS.sonarZoom` for the sonar level, and switching it off zooms back in. The lit spotlight zooms out a little too (`STATS.lampZoom`); it doesn't stack, the wider of the two wins. Inside a headland cave while zoomed out, it comes `STATS.caveZoomPull` of the way back toward 1 (`diveZoomBase` in `src/game/game.ts`). The Abyss cavern, boost and fast-test zooms still override.

## Design guidelines

- Caves should feel open, big and majestic, never confined. Follow Echo Caverns in Sunny Shallows (`cave` in `src/data/zones.ts`): tunnels around 190 px in radius as listed (drawn at that size; `TUNNEL_WIDEN` in `src/game/world.ts` scales them, 1.5 before they were trimmed by a third), some side tunnels half that at 95 px, chambers 250 px or more, no tight squeezes.
- The exception is a few thin side tunnels (listed radius around 105 px) kept as deliberate tight squeezes, like the one running west from Echo Caverns.
- Cave bends alternate between diagonal cuts and smooth curves, and walls waver. This is automatic in `buildCave` (`src/game/world.ts`).
- Keep the headland above a cave tall enough that wide tunnels do not break through the sea floor.
- Items are sparse: each zone has about half the items it once did. Most rest on the floor; only bottles float, sometimes.

## Ideas / to-do

Planned, not built yet. Details are open for discussion.

### Submarine skins

Built so far: `SkinId` in `src/data/skins.ts`, `save.skin`, a Skin row in the test panel, and five skins, all in `drawSub` (`src/art/sub.ts`). Skins are cosmetic only and never change what the upgrades do.

- Standard: the original sub.
- Expedition Capsule (`capsule`): a white tube with a metal dome nose, a top fairing and a side thruster. It drops the tower, antenna and tank but keeps the battery pod, and still shows the other upgrades' looks.
- OceanGate (`oceangate`): a plain white rectangle with a swept tail, a brass dome nose and black landing gear. It ignores the upgrades' looks entirely.
- Deepsea Challenger (`challenger`): the tall green research sub from the Mariana Trench dive, drawn from a reference image in `src/art/challenger.ts` (a window onto its batteries, flood lights and a sampling arm on the front side, two stabilizing fins on the back, a camera dome with antenna rods). Cosmetic except for depth: while worn its safe depth is `CHALLENGER_DEPTH_RATING` (11,050 m, from its 16,500 psi hull: the 11,000 m Challenger Deep plus 50 m) instead of the plating's. It lies on its side while hooked to the ship and rights itself slowly once the tether has gone back up after launch (`subPose` in `src/game/game.ts`, 0 lying to 1 upright), then lies down again as soon as the tether drops near the surface on the way back. The sprite is mirrored for the water (utility arm leads) but not on the ship (fins down), so it launches facing opposite the ship, which keeps what's on screen the same, and turns when the player steers. The spotlight sits on its flood lights (`lampFor`) and the crane hooks onto its upward side (`anchorFor`). Its collision is the same as the other skins' and ignores its height. It unlocks with the Fully Loaded achievement (every upgrade maxed and all gear owned, set in `persist` in `src/game/game.ts`), which also counts toward the portal stone's achievements.
- SM-13 (`sm13`): the lost submarine from the Crimson Sea abyss, upright and without its bite marks, shrunk to the sub's size (`src/art/lostSub.ts`). It ignores the upgrades' looks. Unlocks the first time the sub arrives in the Crimson Sea through the portal (`updateTravel` in `src/game/game.ts`); the "unlocked" toast waits until 5 seconds into the next dive.
- Ulysses (`ulysses`): the long dark ribbed submarine from Atlantis, with a swept tail and an orange caged glass dome nose (`src/art/ulysses.ts`). It is drawn four times the usual size (`ULYSSES_SCALE`, with its own hit box in `ULYSSES_REACH`), and while it is worn the dive camera zooms out to at most `ULYSSES_DIVE_ZOOM` (0.5) in every zone. While worn it has every upgrade at max level and all the air gear (candles, scrubbers, electrolysis, dive weights) in effect, through `Game.up` and `Game.gear` (what was actually bought stays in `save.upgrades` and `Game.owned`, which the shop uses, so unequipping goes back to it). Its safe depth is `ULYSSES_DEPTH_RATING` (11,050 m), and creature hits only knock it back and never cost hull or sink it (pressure, suffocation and the Crimson Sea leviathan's swallow still can). It ignores the upgrades' looks and keeps the standard ship. Unlocks on arriving in Abyssal Plains (`ULYSSES_ZONE`) with `save.stats.deaths` at 0 (`updateTravel` in `src/game/game.ts`), so any wreck rules it out until a new game.

Unlocking: the first time the sub implodes from pressure (`wreck('pressure')` in `src/game/game.ts`), OceanGate is added to `save.skins` and the death screen shows an "unlocked" note. Skins are picked in the Skins section of the pause menu (settings), where locked ones show as "Locked". The Skin row in the test panel bypasses all of this. Once the dev testing tools are removed for the real game, that is the only way to get and change skins. The Expedition Capsule unlocks after the sub is wrecked 3 times in one game (`save.stats.deaths`, `CAPSULE_DEATHS` in `src/data/skins.ts`), for any cause; the count resets on a new game.

### Craftable mechanical arm

- The claw stops being a default part of the sub and becomes an upgrade.
- Crafting needs two kinds of parts: one found out in the ocean, one bought with money from selling hauls.
- Uses: reach treasure that is stuck or hard to reach, and clear moss-covered caves that block the way.
- Moss-covered cave routes would gate parts of the cave systems (see Echo Caverns in Sunny Shallows) until the arm is built.

### Fishing net

- A net the sub can deploy to catch fish, which can then be sold.
- Drawbacks: while the net is out, bumping into anything (sea floor, walls, not just creatures) breaks it. It also drags below the sub.
- Keeps the net a deliberate, risky choice rather than something left out all the time.
