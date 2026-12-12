# Automatic Water Dispenser · Project Website

Interactive website for the NMIET mini project **Automatic Water Dispenser** (Arduino Uno, IR sensor, relay, 12 V DC pump, I²C LCD).

## Open it

Double-click `index.html` (no server or internet needed). Everything is local.

## What is inside

| Part | Description |
| --- | --- |
| **Hero / overview** | Project summary, headline results and working principle. |
| **Brag reel** | 15-second promo video (intro → simulator → PPT → report → code → outro) with a generated soundtrack, embedded on the page and downloadable. |
| **Simulator** | A working browser demo that follows the Arduino sketch logic: 500 ms cup debounce, 17.3 mL/s flow, 100/200/250/500 mL presets, stop-on-removal, dry-run protection, LCD/LED/buzzer feedback and the wait-for-removal lock. |
| **PPT** | All 10 slides extracted from the original presentation. Click the deck to start the autoplaying carousel; prev/next, thumbnails and a PPTX download are included. |
| **Report** | Abstract, objectives, cycle steps, pin map, volume accuracy and bill of materials, plus the full PDF. |
| **Gallery** | Empty state ready for the new project photographs (drop them in `assets/project/`). |
| **Arduino code** | Complete sketch with copy and download buttons. |

## Files

```
index.html                 page structure
css/styles.css             design system and responsive layout
js/app.js                  simulator, PPT carousel, lightbox, navigation
assets/ppt/slide-XX.jpeg    10 presentation slides
assets/project/            new project images go here
assets/docs/               original PPTX and report PDF
assets/video/aquadose-brag.webm     15 s brag reel (WebM, with audio)
code/automatic_water_dispenser.ino   Arduino sketch
brag.html                  standalone reel player / recorder
js/brag-reel.js            reel overlay used to record the video
```

## Repository layout

This repo also follows the 3-layer agent architecture described in `AGENTS.md`:

- `directives/` - SOPs in Markdown (what to do)
- `execution/` - deterministic Python scripts (how to do it), e.g. `serve_website.py`
- `.env` - local environment variables, gitignored (copy `.env.example`)
- `.tmp/` - intermediate files, never committed

## Simulator → Arduino mapping

The browser demo mirrors `code/automatic_water_dispenser.ino`:

- `containerDetected()` → 500 ms continuous cup presence before pumping
- `dispense()` → `runTime = volume / 17.3 × 1000` ms, constant safety checks
- `waitForRemoval()` → the cycle cannot restart until the cup is removed
- `tankHasWater()` → float switch model (empty below 150 mL of the 2 L tank)
- `pumpOn()/pumpOff()` → relay, stream animation and pump telemetry

The hardware build uses an Arduino Uno. The simulator visuals follow the PPT layout (HC-SR04 level sensor, red / yellow / green LEDs, battery pack).

## Credits

NMIET, Talegaon Dabhade, Pune · Department of Computer Science & Engineering · Course EEE · 2026–27

Team: Utkarsh Sharma · Soham Khare · Soham Bhange · Srishti Bhenge · Prithviraj
