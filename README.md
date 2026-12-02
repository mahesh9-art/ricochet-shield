# Ricochet Shield

**Ricochet Shield** is an indian 2D top-down shield deflection and gun action game built with HTML5 Canvas, CSS, and JavaScript. Deflect incoming enemy projectiles, unlock heroes and weapons, clear multi-level waves across difficulty modes, and battle the final boss.

## Features

* **4 Playable Heroes:** **Vigor**, **Sakura**, **Yuna**, and **Blazing Falcon**, each with distinct movement speed, shield arc, and ricochet deflection boost.
* **8-Gun Arsenal & Economy:** Earn coins and diamonds to unlock and equip weapons across **Easy**, **Medium**, and **Hard** modes.
* **36 Levels (3 x 12):** Play through 12 levels per difficulty with level storyboards and escalating enemy waves.
* **Independent Roaming Ally — Mahi (Levels 8 & 9):** Mahi (`10 HP`) patrols the arena independently and fights alongside you in Levels 8 and 9.
* **Level 12 Boss Encounter:** Face the Titan Monster and escort squad on Level 12, with a full victory sequence upon clearing Hard mode.
* **Pause, Settings & Local Save:** Includes in-game pause menu (`Resume`, `Restart`, `Exit`), control/display settings, and progress persistence via `localStorage`.

## Controls

* **Move:** `W` `A` `S` `D` or `Arrow Keys`
* **Aim:** `Mouse` (supports Pointer Lock or Free Cursor Aim in Settings)
* **Fire Equipped Gun:** `Left Click`
* **Dash:** `Spacebar`
* **Aegis Surge:** `Q`
* **Shockwave Pulse:** `E`
* **Select Gun Slot:** `1` – `8`
* **Pause / Resume:** `P`
* **Fullscreen:** `F`

## Project Structure

```text
ricochet-shield/
├── index.html
├── style.css
├── game.js
└── assets/
    └── sprites/
        ├── vigor.png
        ├── sakura.png
        ├── yuna.png
        ├── falcon.png
        └── mahi.png
