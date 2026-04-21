#!/bin/bash
# ProbGrid Installer - copies device + JS files to Ableton's User Library
# so it appears in Live's browser and can be dragged onto tracks

DEST="$HOME/Music/Ableton/User Library/Presets/MIDI Effects/Max MIDI Effect/ProbGrid"
SRC="$(dirname "$0")"

echo "Installing ProbGrid to Ableton User Library..."

# Create destination folder
mkdir -p "$DEST"

# Copy device and JS files
cp "$SRC/ProbGrid.amxd" "$DEST/ProbGrid.amxd"
cp "$SRC/probgrid_engine.js" "$DEST/probgrid_engine.js"
cp "$SRC/probgrid_sim.js" "$DEST/probgrid_sim.js"

echo ""
echo "Installed to: $DEST"
echo ""
echo "Now in Ableton Live:"
echo "  1. Open Live's browser (left sidebar)"
echo "  2. Go to: User Library > Presets > MIDI Effects > Max MIDI Effect > ProbGrid"
echo "  3. Drag 'ProbGrid.amxd' onto a MIDI track"
echo ""
echo "Done!"
