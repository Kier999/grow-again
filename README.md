# Grow Again

**ITE 18 · Individual 3D game project · Kier Villacura**  
Grove edition · v10.0

[Play Grow Again](https://kier999.github.io/grow-again/) · [Player guide](README.txt)

Restore a floating island by growing its central tree. The trick is knowing when to break the balance between sunlight and water. Balanced supplies help the tree grow, but two crystal trials require deliberately favoring one resource.

![Night view of Amber Dunes and the ring of floating trees](docs/night.jpg)

## First five minutes

1. Press **1** and **2** to collect supplies. **Space** feeds the tree. A small gap gives faster growth.
2. Build the well and sail with **B**. At 36 growth add the garden for automatic feeding.
3. Follow the compass at 90, 180 and 270 growth. Use **E** near the gold crystal. Rain needs extra water, Dawn needs extra sun and Mirror needs a gap of two or less.
4. Build the arch and reach 360 growth. Keep at least 18 of each supply within five of each other for four cycles, then release seeds.

![Overhead view showing the bridge and mature trees beyond the playable island](docs/day.jpg)

## Version 10

Twelve mature trees stand on separate floating islets around the main island. The central tree grows new blossom clusters, hanging lights and drifting petals. The guardian eases into turns, blinks and swings a scarf with each step. The fantasy HUD shows resource gains, quest rewards and upgrade effects. On narrow screens, tap Show quests to expand the sidebar. A keyboard and mouse are still recommended.

Runs 1–4 retain their previous costs. Starting on Run 5, crystal offerings cost one extra unit per run up to four extra, with the same overall cap of 45. The v9 backup format remains compatible.

## Progression and pets

- Open **J → Mastery** to claim three permanent rewards. Visit all three spirits, hold balanced reserves through eight bad-weather cycles, and use each matching event.
- Press **M** to inspect pickup, production and growth calculations. The game pauses while the panel is open.
- Equip **Fern** on Run 4 for ×1.5 water and sun yields or **Nova** on Run 5 for ×3 growth during events.
- Watch for a resting rabbit, a perched bird and a hovering butterfly. Other wildlife chooses random routes. Unequipped cats wander and pause.
- Use **Settings → Export save** to download a JSON backup. Choose **Import save** on another browser or device to replace its progress after confirmation.
- Finish the tenth Rebirth to see the ending and unlock endless play.

## Play offline

1. Download the repository ZIP and extract it, or clone the repository.
2. Open the folder containing this README and double-click **index.html**. Use a desktop browser with WebGL, a keyboard and a mouse. All dependencies are included.
3. Choose **Begin journey** or **Continue**. Press **G** for the in-game guide.

For an existing Live Server save, reopen the game on the same host and port in the same browser profile. Progress is stored locally. Downloading the repository does not transfer a player's save.

## Controls

| Key | Action |
| --- | --- |
| J / M | Open quests / view active bonuses |
| C | Cycle overhead, third-person and first-person cameras |
| WASD | Walk in all views. The overhead camera stays fixed |
| Mouse drag or arrows | Rotate the camera |
| Scroll wheel | Zoom overhead |
| 1 / 2 | Gather water / sunlight |
| Shift + 1 / 2 | Discard three water / sunlight |
| F | Equalize supplies at a 2:1 exchange rate |
| 3 | Change production priority |
| Space | Feed the tree |
| B or U | Open buildings. Select with arrows, then press U to inspect and U again to purchase |
| E | Talk to Tala, light a lantern or offer supplies at a crystal |
| P | Equip a cat or change the island appearance after full growth |
| G / Esc | Open the guide / pause or go back |

## A first playthrough

Build the Dew well and Sun sail. At 36 growth, unlock the Root garden. Every three seconds it can spend three water and three sunlight to feed the tree. Higher levels give more growth for the same cost. Pause it to save supplies.

At each quarter of the growth target, follow the compass to the gold crystal. Rain needs extra water, Dawn needs extra sunlight and Mirror needs nearly equal supplies. Complete all three, meet the building requirements and construct the Seed arch. At full growth, maintain balanced reserves to charge the arch. Release seeds and choose a permanent gift for the next run.

For an optional quest, press E near Tala at the starting point. Four once-per-save quests grant permanent blessings that stack with other bonuses and carry across Rebirths. Press J for the rewards and progress.

### Balance and permanent blessings

Feeding costs 3 water and 3 sun regardless of balance. Each feed starts with 4 growth if the gap is within the current tolerance, 2 if it is within tolerance + 6, or 1 otherwise. Roots gifts improve balanced base growth, and automatic feeds scale with the garden level. The HUD previews the current yield after bonuses and caps. F exchanges 2 of the excess supply for 1 of the lower supply until the gap is at most 2. Rain and Dawn trials still require imbalance.

| Quest | Permanent reward |
| --- | --- |
| Tala · Light three lanterns | ×1.25 growth |
| Tala · Deliver 15 water | ×1.5 water yield |
| Lumi · Level 2 Dew well | ×1.5 sun yield |
| Sol · Deliver 24 sun | ×1.25 balanced growth |

Blessings multiply with pets and events; the game rounds total gain to a whole number. Pip's flat contribution is unchanged. Older saves import completed quests from the current run only, since earlier run quest history was not tracked. See [the player guide](README.txt) for details.

## Development record

These milestones summarize earlier builds. This package contains version 10.0.

| Build | Change |
| --- | --- |
| Island Demo | Floating island, two cameras, growth, construction and local saving |
| 2.0 | Rebirth gifts, weather and crystal trials |
| 2.1 | Fixed first-person construction and added the Buildings menu |
| 3.0 | Added five rotating island themes, day and night, production priorities and a larger guide |
| 4.0 | Removed gathering charges and added keyboard upgrades, third-person movement, Pip, Tala and two quests |
| 5.0 | Overhead movement, wildlife, bridge quests, settings, music, achievements and a ten-Rebirth campaign |
| 6.0 | Last-facing movement, collapsible HUD, centered progress, roaming cat pets, island styles, interaction rings and timed multipliers |
| 7.0 | Animated title, guardian selection, 3D pet previews, architectural details, five island tracks and a Rebirth sequence |
| 8.0 | Permanent quest blessings, three balance tiers, yield preview and lossy equalization |
| 9.0 | Mastery challenges, two cats, bonus panel, randomized wildlife, save transfers and campaign epilogue |
| 10.0 | Fantasy HUD, blossoming tree, guardian animation, visual feedback and later trial adjustments |

## How the game works
 
Press **J** to track quests and upgrade Pip. Menu includes Settings, Records and Credits. See the player guide for details.


| File | Responsibility |
| --- | --- |
| bloom.js | Instanced blossoms, petal motion and reward effects |
| fantasy.css | HUD, menus and narrow-screen layout |
| mastery.js | Mastery conditions, claims and yield breakdown |
| backups.js | JSON export and import validation |
| index.html | Canvas, interface and script loading |
| island.js | Geometry, materials, lighting and growth stages |
| sky.js | Time of day and environment colors |
| rules.js | Resources, building costs, trial requirements and save data |
| controls.js | Input, camera switching, menus and the animation loop |
| friends.js | Character animation, companion movement, camera obstruction checks and quests |
| journey.js | Tutorial, settings, music, journal, achievements and campaign ending |
| wild.js | Bridge gardens, spirits, animals and random event effects |
| pets.js | Cat animation, collection menu, interaction highlighting and multipliers |
| polish.js | Guardian outfits, building details, model previews, soundtrack selection and Rebirth camera |

## Testing and credits

The student playtested two runs before the v3 update. Automated Chromium checks on v4 used a simulated Run 3 save to exercise keyboard construction, upgrades, camera switching, quest completion and persistence. The tests positioned the player at quest targets programmatically. Version 8 automated Chromium checks exercised all three balance tiers, feeding costs, equalization, stacked bonuses, all four quest dialogues and rewards, save reload, migration from v7, Rebirth-style reset, and full reset. Chromium tests for v9 covered mastery claims, pet bonuses, wildlife movement, save transfers and a simulated transition from Run 10 to endless play. Version 10 checks included the narrow-screen sidebar, turning, upgrade effects and the outer grove. Full campaign timing still needs a player test.

Kier Villacura directed the design, chose features and playtested successive builds. ChatGPT generated code, documentation and automated tests with that feedback. The project uses [Three.js](https://threejs.org/) r160 under its [MIT license](THREE-LICENSE.txt). The models are built from geometric shapes and the sound effects use Web Audio.

The included instrumental loops were generated with OpenAI Sound. Playtime counts active play since v5. The same browser save is used across versions. Avoid opening multiple versions together.
