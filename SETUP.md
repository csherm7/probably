# ProbGrid — Setup Guide

## Files

- **ProbGrid.maxpat** — Max patch (open in Max → Save As `.amxd` for Live)
- **probgrid_engine.js** — JavaScript engine (must be next to the patch)
- **probgrid_sim.js** — Virtual grid simulation (must be next to the patch)

All three files must live in the same folder.

## Prerequisites

1. **Ableton Live** with Max for Live
2. **Max 8.6+** (comes with Live Suite, or add M4L to Standard)
3. **serialosc** if using a hardware grid — [monome.org/docs/serialosc](https://monome.org/docs/serialosc/setup/)

## Quick start (no hardware)

1. Copy all three files into the same folder.
2. Open `ProbGrid.maxpat` in Max, save as `ProbGrid.amxd`.
3. In Live, drag `ProbGrid.amxd` onto a MIDI track with an instrument.
4. Make sure **Sim grid** is toggled on (it's on by default).
5. Hit the **Play** toggle in the device, then click cells on the virtual grid.
6. Each column is a note. The row you click sets the speed.

## Controls

### Key & Scale (top row)
- **Root** — C through B
- **Scale** — Major, Minor, Dorian, Pentatonic, Blues, etc.
- **Oct** — Base octave for column 0
- **Ch** — MIDI output channel (1–16)

### Direction toggle
- **Off (default)** = Down mode (Flin-style): note fires at top, slug cascades down
- **On** = Up mode: note fires at bottom, slug cascades up

### Grid behavior
- Click/press a cell: activates that column at the selected row's speed
- Click the same cell again: deactivates (Flin-style toggle)
- Click a different row in an active column: changes the speed
- **Row 0** (top) = fastest (1/32 note), **Row 7** (bottom) = slowest (4 bars)

### Visual animation
When a note fires, a bright "slug" of LEDs appears at the launch end and cascades through the column. The slug's **length** is proportional to the note duration (longer note = more bright LEDs in a row), and its **speed** matches the repeat interval. The active row glows dimly as a speed marker.

### Probability dials
- **Timing** (0–100%) — Chance the note is skipped on its beat
- **NoteVar** (0–100%) — Chance an active column borrows another active column's note
- **Incidentl** (0–100%) — Chance an inactive column fires a spontaneous note
- **Chr** toggle + **Chroma** dial — When enabled, sets the chance incidentals are chromatic

### Performance
- **Vel** — Base velocity (humanized ±8)
- **Length** — Note duration in ms (also affects slug trail length on grid)
- **Clear** — Deactivate all columns

### Simulation mode
- **Sim grid** toggle — Enables the virtual clickable grid in the device UI
- The sim grid shows LED brightness as amber intensity (dark → bright)
- Clicking cells sends the same key events as a hardware Monome
- The sim grid and hardware grid can both be active simultaneously

## Routing

ProbGrid generates MIDI. Place it on a MIDI track with an instrument after it, or route the track's MIDI output to another track with your synth.

## Tempo sync

The sequencer derives its tempo from Live's transport. Row speeds are musical subdivisions of the current BPM. The note-duration trail length also adapts to tempo changes.

## Troubleshooting

- **No sound**: Check Play is on, at least one column is active, and the track has an instrument.
- **Grid not found**: Verify serialosc is running. Check Max Console for discovery messages.
- **Sim grid not showing**: Make sure `probgrid_sim.js` is in the same folder as the patch.
- **UDP conflict**: Default port is 13999. Change in the `udpreceive` object if needed.
