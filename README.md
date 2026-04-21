# Probably

A Max for Live MIDI device inspired by [monome-community/flin](https://github.com/monome-community/flin). Each column of a 16×8 grid represents a scale degree, and the row position determines how fast and frequently that note repeats. Three probability layers — timing, note variation, and incidentals — shape the output into evolving, generative patterns. A plasma burst system and purge mechanic add controlled chaos on top.

Built for monome grid hardware via serialosc, but includes a built-in simulation grid so you can use it without any hardware at all.

![Probably device](https://img.shields.io/badge/Max_for_Live-MIDI_Device-00cfff?style=flat-square)

---

## Installation

**The device is frozen** — all JavaScript files and dependencies are bundled inside `Probably.amxd`. That single file is all you need.

1. Download `Probably.amxd`
2. Drag it onto any MIDI track in Ableton Live
3. Route the track's MIDI output to a synth (software instrument or external hardware)
4. Press the **Play** toggle and click the grid to place notes

If you have a monome grid connected via serialosc, the device will detect it automatically through the dropdown in the top-right corner. If you don't have hardware, enable the **Sim** toggle — an on-screen grid appears in the device that you can click to place and trigger notes.

---

## How It Works

Each column maps to a note in the selected scale. Clicking a cell activates that column — a bright "slug" animates through the column at a speed determined by the row:

- **Row 0** (top) = fastest repeat
- **Row 7** (bottom) = slowest repeat

Notes fire at the start of each cycle. The three probability layers then decide what actually comes out:

1. **Timing probability** — chance that a note is skipped on its scheduled beat
2. **Note variation** — chance that a different active note plays instead (within a configurable column distance)
3. **Incidental probability** — chance that an extra note fires on an inactive column near the active pattern

---

## Parameters

### Key & Scale

| Control | Description |
|---------|-------------|
| **Root** | Root note (C through B) |
| **Scale** | Scale type — Major, Natural Minor, Harmonic Minor, Melodic Minor, Dorian, Phrygian, Lydian, Mixolydian, Locrian, Pentatonic Major/Minor, Blues, Whole Tone, Chromatic |
| **Octave** | Base octave for MIDI output (0–8) |
| **MIDI Ch** | Output channel (1–16) |

### Top Bar

| Control | Description |
|---------|-------------|
| **Play** | Start/stop the sequencer |
| **Up** | Toggle note travel direction (down = Flin style, up = reverse) |
| **Bnc** | Bounce mode — notes travel down then back up, firing twice per cycle |
| **Sim** | Enable the on-screen simulation grid |
| **Ext** | Extended mode — 16 virtual rows (notes take longer to cycle, effectively halving the repeat rate) |
| **Clear** | Clear all active notes from the grid |
| **Distribution** | Preset dropdown — 25 named probability distributions inspired by physics (Gaussian, Poisson, Quantum, Brownian, Plasma) |
| **Chr** | When enabled, distribution presets also activate chromatic mode |

### Timing

| Control | Description |
|---------|-------------|
| **Timing** | Probability of skipping a note on its scheduled beat (0–100%) |

### Note Variation

| Control | Description |
|---------|-------------|
| **Prob** | Probability of substituting a different active note (0–100%) |
| **Min** | Minimum column distance for substitution (0–16) |
| **Max** | Maximum column distance for substitution (1–16) |

### Incidental

| Control | Description |
|---------|-------------|
| **Prob** | Probability of firing extra notes on inactive columns (0–25%) |
| **Min** | Minimum column distance from active notes for incidentals (0–16) |
| **Max** | Maximum column distance from active notes (1–16) |
| **Note** | Scale-degree variation for incidental pitch (0–12) |
| **Prob** (range) | Probability that a note inside the valid range actually plays (0–100%) |

### Chromatic

| Control | Description |
|---------|-------------|
| **Toggle** | Enable chromatic probability for incidental notes |
| **Chroma** | Probability of incidentals using pitches outside the current scale (0–100%) |

### Performance

| Control | Description |
|---------|-------------|
| **Vel** | Base MIDI velocity (1–127) |
| **Length** | Note duration in milliseconds |
| **Sync** | Sync incidental note length to main note length |
| **Inc Len** | Independent incidental note duration (when Sync is off) |

### Groove

| Control | Description |
|---------|-------------|
| **Swing** | Shuffle feel — offsets every other 1/16 note (0–100%) |
| **Drift** | Toggle — active notes slowly wander to nearby rows over time |
| **Rate** | How frequently drift occurs (0–100%) |

### MIDI CC

| Control | Description |
|---------|-------------|
| **CC** | Enable MIDI CC output alongside notes |
| **CC#** | CC number to send (0–127) |
| **Source** | CC value source: Activity (grid density), Prob Mix (combined probability), or Phase (tick cycle) |

### Clock

| Control | Description |
|---------|-------------|
| **Clock** | Base tick rate — 1/32 (default/fastest), 1/16, 1/8, 1/4, 1/2, or 1 bar. Scales all row speeds proportionally. |

### Plasma

The plasma system adds cascading energy — when a note fires, it temporarily boosts the probability of incidentals nearby, creating bursts of activity that decay over time.

| Control | Description |
|---------|-------------|
| **Burst** | Toggle burst mode on/off |
| **Amount** | How much incidental probability is boosted when a note fires (0–100%) |
| **Chord** | Lock burst incidentals to chord tones — Off, 3rds, 5ths, Triad, 7th, Add9, Sus4, Power |
| **Spread** | Random velocity variation applied to each note (0–64) |
| **Purge** | Fire all potential incidentals in sequence from range edges inward, then silence incidentals for 5 seconds |

### Scene

| Control | Description |
|---------|-------------|
| **Scene** | Select a scene slot (0–7) |
| **Save** | Save the current grid pattern to the selected slot |
| **Load** | Load a grid pattern from the selected slot |

---

## Distribution Presets

25 named presets organized into five families, each setting a unique combination of timing, note variation, incidental, and chromatic probabilities:

| Family | Presets | Character |
|--------|---------|-----------|
| **Gaussian** | Std Normal, Central Limit, Maxwell-Boltzmann, Thermal Noise, Error Function | Bell-curve distributions — activity concentrated in the center |
| **Poisson** | Radioactive, Geiger Counter, Shot Noise, Cosmic Ray, Poisson Clumping | Rare-event clustering — sparse bursts of activity |
| **Quantum** | Superposition, Tunneling, Double Slit, Entangled, Uncertainty | Interference patterns — high variation and chromatic probability |
| **Brownian** | Diffusion, Lévy Flight, Osmosis, Langevin, Percolation | Random walks — gradual drift with occasional jumps |
| **Plasma** | Tokamak, Solar Flare, Stellarator, Plasma Pinch, Ignition | High-energy bursts — activates plasma system with chord voicings |

---

## Using Without Hardware

The **Sim** toggle enables a virtual 16×8 grid rendered directly in the device. Click cells to place notes, and the grid displays the same LED animation you'd see on a monome. This makes the device fully usable without any hardware — just drag the .amxd onto a track and start clicking.

The sim grid receives the same brightness data (0–15 per cell) as a real monome, so what you see on screen matches what the hardware would display.

---

## Two-Button Note Length

Hold one cell in a column, then click a second cell in the same column. The distance between the two cells sets a custom note duration for that column — closer together = shorter, further apart = longer. This overrides the global note length for that column only.

---

## Development

The frozen .amxd is all you need as a user. If you want to modify the device:

- `probgrid_engine.js` — Core sequencer logic, MIDI output, LED rendering, state persistence
- `probgrid_sim.js` — jsui virtual grid (receives LED updates, sends key presses)
- `patch_probgrid.py` — Python script that patches the .amxd JSON with parameters, layout, wiring, and colors

To rebuild after changes:

```bash
python3 patch_probgrid.py Probably.amxd
```

Then reopen the device in Ableton.

---

## License

MIT

---

*Lambda Zulu*
