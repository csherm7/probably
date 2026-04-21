/*
    ProbGrid Engine — Probabilistic Monome Grid Sequencer
    Max for Live Device (js object)

    Flin-inspired: each column = a scale degree, row position = note speed.
    Three probability layers shape the MIDI output:
      1. Timing   — chance a note is skipped on its scheduled beat
      2. Note var — chance a different *selected* note plays instead
      3. Incidental — chance an *unselected* note fires spontaneously
    Plus a chromatic mode with its own toggle and probability dial.

    Animation model:
      Note fires at the START of each cycle. A bright "slug" (1+ LEDs)
      then cascades through the column. The slug length = note duration,
      the slug speed = repeat interval. Two direction modes:
        Down (Flin)  — slug enters at top, exits at bottom
        Up (Reverse) — slug enters at bottom, exits at top

    Outlets
      0  MIDI  (note velocity channel duration)
      1  LED   (level_map or x y brightness)
      2  OSC   (serialosc messages)
      3  Info  (status strings)
*/

// ---------------------------------------------------------------------------
//  Max JS boilerplate
// ---------------------------------------------------------------------------
autowatch = 1;
inlets  = 1;
outlets = 4;

var MIDI_OUT   = 0;
var LED_OUT    = 1;
var OSC_OUT    = 2;
var INFO_OUT   = 3;

// ---------------------------------------------------------------------------
//  Constants
// ---------------------------------------------------------------------------
var GRID_COLS = 16;
var GRID_ROWS = 8;

// Row-to-tick mapping (ticks are 1/32-note pulses from the transport metro)
// Row 0 = fastest (every tick = 1/32), Row 7 = slowest (every 128 ticks = 4 bars)
var ROW_TICKS = [1, 2, 4, 8, 16, 32, 64, 128];

// Clock division: scales the base tick rate
// 0=1/32, 1=1/16, 2=1/8, 3=1/4, 4=1/2, 5=1 bar
var clockDiv = 0;
var CLOCK_DIV_MULT = [1, 2, 4, 8, 16, 32];

// Extended grid mode: 0 = normal 8 rows, 1 = virtual 16 rows
// In extended mode the animation traverses 16 virtual rows but the physical
// grid only shows the top 8.  The slug "runs off" the bottom and there is a
// rest period before the cycle repeats, effectively halving the note rate.
var extendedMode = 0;
var VIRTUAL_ROWS = 16;  // total rows in extended mode

// Scale definitions (semitones from root)
var SCALES = {
    "major":            [0, 2, 4, 5, 7, 9, 11],
    "natural_minor":    [0, 2, 3, 5, 7, 8, 10],
    "harmonic_minor":   [0, 2, 3, 5, 7, 8, 11],
    "melodic_minor":    [0, 2, 3, 5, 7, 9, 11],
    "dorian":           [0, 2, 3, 5, 7, 9, 10],
    "phrygian":         [0, 1, 3, 5, 7, 8, 10],
    "lydian":           [0, 2, 4, 6, 7, 9, 11],
    "mixolydian":       [0, 2, 4, 5, 7, 9, 10],
    "locrian":          [0, 1, 3, 5, 6, 8, 10],
    "pentatonic_major": [0, 2, 4, 7, 9],
    "pentatonic_minor": [0, 3, 5, 7, 10],
    "blues":            [0, 3, 5, 6, 7, 10],
    "whole_tone":       [0, 2, 4, 6, 8, 10],
    "chromatic":        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
};

var SCALE_NAMES = [
    "major", "natural_minor", "harmonic_minor", "melodic_minor",
    "dorian", "phrygian", "lydian", "mixolydian", "locrian",
    "pentatonic_major", "pentatonic_minor", "blues",
    "whole_tone", "chromatic"
];

var NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

// ---------------------------------------------------------------------------
//  State
// ---------------------------------------------------------------------------

// -- Scale / Key --
var root       = 0;   // 0=C … 11=B
var scaleIdx   = 0;   // index into SCALE_NAMES
var baseOctave = 3;   // MIDI octave offset

// -- Probability dials (0–100) --
var probTiming     = 0;
var probNote       = 0;
var probIncidental = 0;
var probChromatic  = 0;
var chromaticOn    = 0;

// -- Note variation range (0–16 columns) --
// Min: minimum column distance for a substitute note.
// Max: maximum column distance for a substitute note.
var noteMinRange = 0;
var noteVarRange = 16;

// -- Incidental variation range (1–16 columns) --
// Controls how far from the nearest active column an incidental can fire.
// 1 = only columns immediately adjacent to active ones, 16 = any column.
var incVarRange = 16;

// -- Incidental note variation range (0–12 scale degrees) --
// Controls how many scale degrees an incidental note can drift from its column's note.
// 0 = exact note (no variation), 12 = up to an octave away within the scale.
var incNoteVarRange = 0;

// -- Incidental minimum range (0–16 columns) --
// Minimum column distance from an active note for an incidental to fire.
// 0 = incidentals can fire on columns right next to active ones.
// Higher values push incidentals further away from the played pattern.
var incMinRange = 0;

// -- Incidental range probability (0–100%) --
// Probability that a note inside the incidental range actually plays.
// 100 = always play if selected, lower = sparser incidentals within range.
var incRangeProb = 100;

// -- Performance --
var baseVelocity = 100;
var noteDuration = 250;        // ms — main note length
var incidentalDuration = 120;  // ms — incidental note length
var lengthSync = 1;            // 1 = incidental length follows main length, 0 = independent
var midiChannel  = 1;

// -- Direction: 0 = down (Flin), 1 = up (reverse) --
var fallDirection = 0;

// -- Bounce mode: note travels down then back up (plays twice per cycle) --
var bounceMode = 0;        // 0 = off (normal one-shot), 1 = bounce
var bounceDir = new Array(16);  // per-column: 1 = going down, -1 = going up

// -- Swing (0–100%): offsets every other 1/16 note for shuffle feel --
var swingAmount = 0;   // 0 = straight, 50 = max shuffle
var swingState  = 0;   // internal: toggles every 2 ticks (1/16)

// -- Drift: pattern slowly mutates over time --
var driftOn    = 0;    // toggle on/off
var driftRate  = 10;   // 1–100: probability per cycle that a column shifts
var driftTimer = 0;    // tick accumulator for drift evaluation

// -- Scene/pattern recall: 8 storable grid snapshots --
var NUM_SCENES = 8;
var scenes = new Array(NUM_SCENES);  // each: array of 16 columnState values, or null
var currentScene = -1;               // -1 = no scene loaded

// -- MIDI CC output --
var ccEnabled   = 0;   // toggle on/off
var ccNumber    = 1;   // CC number to send (1=mod wheel default)
var ccSource    = 0;   // 0=grid activity, 1=probability mix, 2=tick phase

// -- Tempo (received from transport object in the patch) --
var bpm = 120;

// -- Grid state --
var columnState   = new Array(GRID_COLS);  // active row per column (-1 = off)
var columnHome    = new Array(GRID_COLS);  // home row — where user originally placed the note
var columnCounter = new Array(GRID_COLS);  // tick accumulator
var columnFired   = new Array(GRID_COLS);  // true on the tick the note fired
var columnLength  = new Array(GRID_COLS);  // per-column note duration in ms (-1 = use global)
var heldKeys      = new Array(GRID_COLS);  // currently held row per column (-1 = none)

// -- LED buffers --
var ledBuffer   = new Array(GRID_COLS);    // 16×8 current frame
var flashBuffer = new Array(GRID_COLS);    // transient flash overlay

// -- Transport --
var tickCount = 0;
var isPlaying = 0;

// -- Serialosc --
var devicePort   = 0;
var devicePrefix = "/probably";
var deviceReady  = false;

// ---------------------------------------------------------------------------
//  Initialization
// ---------------------------------------------------------------------------
function loadbang() { init(); }

function init() {
    var i, j;
    for (i = 0; i < GRID_COLS; i++) {
        columnState[i]   = -1;
        columnHome[i]    = -1;
        bounceDir[i]     = 1;   // start going down
        columnCounter[i] = 0;
        columnFired[i]   = false;
        columnLength[i]  = -1;   // -1 = use global noteDuration
        heldKeys[i]      = -1;   // no key held
        ledBuffer[i]   = new Array(GRID_ROWS);
        flashBuffer[i] = new Array(GRID_ROWS);
        for (j = 0; j < GRID_ROWS; j++) {
            ledBuffer[i][j]   = 0;
            flashBuffer[i][j] = 0;
        }
    }
    tickCount = 0;
    swingState = 0;
    driftTimer = 0;
    for (i = 0; i < NUM_SCENES; i++) {
        if (!scenes[i]) scenes[i] = null;  // preserve loaded scenes on re-init
    }
    status("ProbGrid initialized — connect grid or enable Sim");
    renderLEDs();
}

// ---------------------------------------------------------------------------
//  Message routing (everything comes in inlet 0)
// ---------------------------------------------------------------------------
function anything() {
    var msg  = messagename;
    var args = arrayfromargs(arguments);

    switch (msg) {
        // -- Grid key (from serialosc OR sim jsui) --
        case "key":
            if (args.length >= 3) gridKey(args[0], args[1], args[2]);
            break;

        // -- Transport --
        case "tick":      transportTick(); break;
        case "playing":
            isPlaying = args[0] ? 1 : 0;
            if (!isPlaying) { allNotesOff(); renderLEDs(); }
            break;
        case "tempo":
            bpm = Math.max(20, args[0]);
            break;

        // -- Scale / Key --
        case "root":
            root = clamp(Math.floor(args[0]), 0, 11);
            rebuildScaleDisplay(); break;
        case "scale":
            scaleIdx = clamp(Math.floor(args[0]), 0, SCALE_NAMES.length - 1);
            rebuildScaleDisplay(); break;
        case "octave":
            baseOctave = clamp(Math.floor(args[0]), 0, 8); break;

        // -- Probability --
        case "prob_timing":     probTiming     = clamp(args[0], 0, 100); break;
        case "prob_note":       probNote       = clamp(args[0], 0, 100); break;
        case "prob_incidental": probIncidental = clamp(args[0], 0, 100); break;
        case "prob_chromatic":  probChromatic  = clamp(args[0], 0, 100); break;
        case "chromatic_toggle": chromaticOn   = args[0] ? 1 : 0; break;
        case "note_min_range":  noteMinRange   = clamp(Math.floor(args[0]), 0, 16); break;
        case "note_var_range":  noteVarRange   = clamp(Math.floor(args[0]), 1, 16); break;
        case "inc_var_range":   incVarRange    = clamp(Math.floor(args[0]), 1, 16); break;
        case "inc_note_var":    incNoteVarRange = clamp(Math.floor(args[0]), 0, 12); break;
        case "inc_min_range":   incMinRange = clamp(Math.floor(args[0]), 0, 16); break;
        case "inc_range_prob":  incRangeProb = clamp(Math.floor(args[0]), 0, 100); break;

        // -- Performance --
        case "velocity":    baseVelocity = clamp(args[0], 1, 127); break;
        case "note_length":
            noteDuration = Math.max(10, args[0]);
            if (lengthSync) incidentalDuration = noteDuration;
            break;
        case "inc_length":
            incidentalDuration = Math.max(10, args[0]);
            break;
        case "length_sync":
            lengthSync = args[0] ? 1 : 0;
            if (lengthSync) incidentalDuration = noteDuration;
            break;
        case "channel":     midiChannel  = clamp(args[0], 1, 16); break;
        case "clock_div":
            clockDiv = clamp(Math.floor(args[0]), 0, 5);
            var divNames = ["1/32","1/16","1/8","1/4","1/2","1 bar"];
            status("Clock: " + divNames[clockDiv]);
            break;

        // -- Direction --
        case "direction":
            fallDirection = args[0] ? 1 : 0;
            renderLEDs(); break;
        case "bounce_toggle":
            bounceMode = args[0] ? 1 : 0;
            // Reset all bounce directions when toggling
            for (var bi = 0; bi < GRID_COLS; bi++) bounceDir[bi] = 1;
            status(bounceMode ? "Bounce ON" : "Bounce OFF");
            break;

        // -- Extended grid mode (virtual 16x16) --
        case "extended":
            extendedMode = args[0] ? 1 : 0;
            status(extendedMode ? "Extended mode: 16 virtual rows" : "Standard mode: 8 rows");
            renderLEDs(); break;

        // -- Serialosc --
        case "device_port":
            connectToDevice(args[0]); break;
        case "device_prefix":
            devicePrefix = args[0]; break;
        case "serialosc_device":
            if (args.length >= 3) {
                status("Found grid: " + args[0] + " on port " + args[2]);
                connectToDevice(args[2]);
            }
            break;

        // -- Swing --
        case "swing":
            swingAmount = clamp(Math.floor(args[0]), 0, 100); break;

        // -- Drift --
        case "drift_toggle":
            driftOn = args[0] ? 1 : 0;
            status(driftOn ? "Drift ON" : "Drift OFF");
            break;
        case "drift_rate":
            driftRate = clamp(Math.floor(args[0]), 1, 100); break;

        // -- Scene recall --
        case "scene_save":
            saveScene(clamp(Math.floor(args[0]), 0, NUM_SCENES - 1)); break;
        case "scene_load":
            loadScene(clamp(Math.floor(args[0]), 0, NUM_SCENES - 1)); break;

        // -- MIDI CC --
        case "cc_toggle":
            ccEnabled = args[0] ? 1 : 0; break;
        case "cc_number":
            ccNumber = clamp(Math.floor(args[0]), 0, 127); break;
        case "cc_source":
            ccSource = clamp(Math.floor(args[0]), 0, 2); break;

        // -- Plasma / Burst --
        case "burst_toggle":
            burstDecay = args[0] ? 1 : 0;
            if (!burstDecay) burstLevel = 0;  // reset energy when disabled
            break;
        case "burst_amount":
            burstAmount = clamp(Math.floor(args[0]), 0, 100); break;
        case "vel_spread":
            velSpread = clamp(Math.floor(args[0]), 0, 64); break;
        case "burst_chord":
            burstChord = clamp(Math.floor(args[0]), 0, 7); break;
        case "purge":
            triggerPurge(); break;

        // -- Distribution presets --
        case "dist_preset":
            applyDistPreset(Math.floor(args[0])); break;
        case "dist_chromatic":
            distChromatic = args[0] ? 1 : 0;
            // Immediately update chromaticOn + UI to match
            if (distChromatic) {
                chromaticOn = 1;
                if (probChromatic <= 0) probChromatic = 50;  // sensible default
            } else {
                chromaticOn = 0;
                probChromatic = 0;
            }
            setUIValue("chromatic_toggle", chromaticOn);
            setUIValue("prob_chromatic", probChromatic);
            break;

        // -- Utility --
        case "clear": clearGrid(); break;
        case "panic": allNotesOff(); break;
    }
}

// ---------------------------------------------------------------------------
//  Serialosc
// ---------------------------------------------------------------------------
function discover() {
    outlet(OSC_OUT, "/serialosc/list", "localhost", 0);
    status("Discovering grids…");
}

function connectToDevice(port) {
    devicePort = port;
    outlet(OSC_OUT, "connect", port);
    outlet(OSC_OUT, "prefix", devicePrefix);
    outlet(OSC_OUT, "info", port);
    deviceReady = true;
    status("Connected to grid on port " + port);
    renderLEDs();
}

// ---------------------------------------------------------------------------
//  Grid key handler
//
//  Single press: activate column at that row (speed), or toggle off if same.
//  Two-button press (hold one, press another in same column):
//    - Top row (smaller number) = speed row
//    - Distance between rows = note length for that column
//      distance 1 = shortest, distance 7 = longest
//    - The global Length dial sets the max duration; distance scales within it.
//  Key-up: release held key tracking.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
//  Extended mode helpers
// ---------------------------------------------------------------------------
function getEffectiveTickInterval(row) {
    // In extended mode the cycle covers 16 virtual rows instead of 8,
    // so the tick interval is doubled — notes repeat half as often.
    // Clock division scales the entire tick rate (1/32 base → 1/16, 1/8, etc.)
    var base = ROW_TICKS[row] * CLOCK_DIV_MULT[clockDiv];
    return extendedMode ? base * 2 : base;
}

function getAnimRows() {
    // How many virtual rows the animation traverses
    return extendedMode ? VIRTUAL_ROWS : GRID_ROWS;
}

// Min/max note durations for two-button length mapping
var TWO_BTN_MIN_MS = 20;
var TWO_BTN_MAX_MS = 2000;

function gridKey(x, y, state) {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x < 0 || x >= GRID_COLS || y < 0 || y >= GRID_ROWS) return;

    if (state === 0) {
        // Key-up: clear held key for this column
        if (heldKeys[x] === y) {
            heldKeys[x] = -1;
        }
        return;
    }

    // --- Key-down ---

    // Check if another key is already held in this column
    if (heldKeys[x] >= 0 && heldKeys[x] !== y) {
        // Two-button press detected!
        var row1 = heldKeys[x];
        var row2 = y;
        var topRow = Math.min(row1, row2);      // speed row (faster = higher)
        var distance = Math.abs(row2 - row1);   // 1–7

        // Map distance to note duration (1=shortest, 7=longest)
        var t = (distance - 1) / (GRID_ROWS - 2);  // 0.0 → 1.0
        columnLength[x] = Math.round(TWO_BTN_MIN_MS + t * (TWO_BTN_MAX_MS - TWO_BTN_MIN_MS));

        // Activate column at the top (fastest) row
        columnState[x]   = topRow;
        columnHome[x]    = topRow;
        columnCounter[x] = 0;
        columnFired[x]   = false;

        // Update held to the new key
        heldKeys[x] = y;

        renderLEDs();
        updateInfoStatus();
        return;
    }

    // Single press logic
    if (columnState[x] === y) {
        // Same button — toggle off (Flin-style)
        columnState[x]   = -1;
        columnHome[x]    = -1;
        columnCounter[x] = 0;
        columnFired[x]   = false;
        columnLength[x]  = -1;  // reset per-column length
    } else {
        // Activate column at this row (sets speed), keep existing columnLength
        columnState[x]   = y;
        columnHome[x]    = y;
        columnCounter[x] = 0;
        columnFired[x]   = false;
        // Single press uses global noteDuration (reset per-column override)
        columnLength[x]  = -1;
    }

    // Track this key as held
    heldKeys[x] = y;

    renderLEDs();
    updateInfoStatus();
}

// ---------------------------------------------------------------------------
//  Transport tick (called every 1/32 note)
//
//  Animation: note fires at the START of each cycle (counter = 0).
//  A bright slug then cascades through the column over tickInterval ticks.
//  Slug length is proportional to noteDuration relative to cycle time.
// ---------------------------------------------------------------------------
function transportTick() {
    if (!isPlaying) return;
    tickCount++;

    // -- Swing: skip this tick if we're in the "delayed" phase --
    // Swing works on 1/16 note pairs (every 2 ticks of 1/32).
    // On the "off" tick of each pair, delay by swingAmount%.
    // At 0% = straight, at 50% = dotted feel, at 100% = full triplet.
    if (swingAmount > 0) {
        var posIn16 = tickCount % 2;  // 0 = on-beat, 1 = off-beat of 1/16
        if (posIn16 === 1) {
            // This is the off-beat tick. Skip it with probability = swingAmount%
            // to create the shuffle feel (the note effectively arrives late)
            swingState = !swingState;
            if (swingState && Math.random() * 100 < swingAmount) {
                renderLEDs();
                return;  // skip this tick — creates the swing delay
            }
        }
    }

    // -- Drift evaluation --
    processDrift();

    var col, row, tickInterval;
    var selectedCols  = [];
    var unselectedCols = [];

    for (col = 0; col < GRID_COLS; col++) {
        if (columnState[col] >= 0) selectedCols.push(col);
        else unselectedCols.push(col);
    }

    // -- Process active columns --
    for (var i = 0; i < selectedCols.length; i++) {
        col = selectedCols[i];
        row = columnState[col];
        tickInterval = getEffectiveTickInterval(row);
        columnFired[col] = false;

        // --- Note fires at the START of the cycle (counter = 0) ---
        if (columnCounter[col] === 0) {

            // Probability layer 1: Timing — chance to skip
            if (probTiming > 0 && Math.random() * 100 < probTiming) {
                // Skip: no note, dim flash at the launch row
                var launchRow = (fallDirection === 0) ? 0 : GRID_ROWS - 1;
                flashLED(col, launchRow, 4);
            } else {
                // Probability layer 2: Note variation
                // noteVarRange limits how many columns away the substitute can be
                var noteCol = col;
                if (probNote > 0 && selectedCols.length > 1 && Math.random() * 100 < probNote) {
                    var candidates = [];
                    for (var j = 0; j < selectedCols.length; j++) {
                        var dist = Math.abs(selectedCols[j] - col);
                        if (selectedCols[j] !== col && dist >= noteMinRange && dist <= noteVarRange) {
                            candidates.push(selectedCols[j]);
                        }
                    }
                    // If no candidates within range, fall back to original note
                    if (candidates.length > 0) {
                        noteCol = candidates[Math.floor(Math.random() * candidates.length)];
                    }
                }

                fireNote(columnToMIDI(noteCol), humanizeVelocity(getSpreadVelocity()), col);
                triggerBurst();  // plasma/fusion: energy release cascade
                columnFired[col] = true;

                // Bright flash at launch point
                var lRow = (fallDirection === 0) ? 0 : GRID_ROWS - 1;
                flashLED(col, lRow, 15);
            }
        }

        // Advance counter
        if (bounceMode) {
            // Bounce: count up to tickInterval, then back down to 0
            columnCounter[col] += bounceDir[col];
            if (columnCounter[col] >= tickInterval) {
                // Reached bottom — reverse direction (start coming back up)
                columnCounter[col] = tickInterval - 1;
                bounceDir[col] = -1;
            } else if (columnCounter[col] <= 0) {
                // Reached top again — fires on next tick (counter=0), reverse
                columnCounter[col] = 0;
                bounceDir[col] = 1;
            }
        } else {
            // Normal: count up, reset at interval
            columnCounter[col]++;
            if (columnCounter[col] >= tickInterval) {
                columnCounter[col] = 0;
            }
        }
    }

    // -- Burst decay (plasma/fusion presets) --
    processBurst();

    // -- Purge sequence (fires queued notes, then silence) --
    processPurge();

    // -- Probability layer 3: Incidental notes --
    // Suppressed during purge (active purge or cooldown silence)
    if (isPurgeSilence()) {
        // Skip incidentals — purge is running or in silence period
        processMidiCC();
        renderLEDs();
        return;
    }
    var effIncidental = getEffectiveIncidental();
    if (effIncidental > 0 && unselectedCols.length > 0) {
        if (Math.random() * 100 < effIncidental) {
            // Filter unselected columns by incidental range (min and max)
            var incCandidates = [];
            for (var ui = 0; ui < unselectedCols.length; ui++) {
                var uc = unselectedCols[ui];
                for (var si = 0; si < selectedCols.length; si++) {
                    var colDist = Math.abs(uc - selectedCols[si]);
                    if (colDist <= incVarRange && colDist >= incMinRange) {
                        incCandidates.push(uc);
                        break;
                    }
                }
            }
            if (incCandidates.length === 0) incCandidates = unselectedCols; // fallback

            // Apply in-range probability gate
            if (incRangeProb < 100 && Math.random() * 100 >= incRangeProb) {
                // Rolled outside range probability — skip this incidental
            } else {

            var incCol = incCandidates[Math.floor(Math.random() * incCandidates.length)];
            var incNote;

            // Burst chord mode: lock incidentals to chord tones of nearest active note
            if (burstDecay && burstChord > 0 && burstLevel > 0 && selectedCols.length > 0) {
                // Find the nearest active column to this incidental
                var nearestActive = selectedCols[0];
                var nearestDist = Math.abs(incCol - nearestActive);
                for (var ni = 1; ni < selectedCols.length; ni++) {
                    var nd = Math.abs(incCol - selectedCols[ni]);
                    if (nd < nearestDist) { nearestDist = nd; nearestActive = selectedCols[ni]; }
                }
                incNote = getChordTone(nearestActive);
            } else if (chromaticOn && probChromatic > 0 && Math.random() * 100 < probChromatic) {
                incNote = chromaticIncidental(incCol);
            } else {
                incNote = columnToMIDI(incCol);
                // Apply incidental note variation: drift by random scale degrees
                if (incNoteVarRange > 0) {
                    var drift = Math.floor(Math.random() * (incNoteVarRange + 1));
                    if (Math.random() < 0.5) drift = -drift;
                    // Walk scale degrees up or down
                    var scale = SCALES[scaleIdx];
                    var baseIdx = incCol;
                    if (extendedMode) baseIdx = incCol % scale.length;
                    var scalePos = baseIdx % scale.length;
                    var octShift = 0;
                    for (var di = 0; di < Math.abs(drift); di++) {
                        if (drift > 0) {
                            scalePos++;
                            if (scalePos >= scale.length) { scalePos = 0; octShift++; }
                        } else {
                            scalePos--;
                            if (scalePos < 0) { scalePos = scale.length - 1; octShift--; }
                        }
                    }
                    incNote = root + (baseOctave + octShift) * 12 + scale[scalePos];
                    incNote = clamp(incNote, 0, 127);
                }
            }

            var isChrom = (chromaticOn && probChromatic > 0 && incNote !== columnToMIDI(incCol));
            fireNote(incNote, humanizeVelocity(Math.floor(getSpreadVelocity() * 0.7)), incCol, incidentalDuration);
            flashColumnDim(incCol, isChrom);

            } // end incRangeProb gate
        }
    }

    // -- MIDI CC output --
    processMidiCC();

    renderLEDs();
}

// ---------------------------------------------------------------------------
//  Trail length calculation
// ---------------------------------------------------------------------------
function getColumnDuration(col) {
    // Per-column duration (from two-button press) or global fallback
    if (col >= 0 && col < GRID_COLS && columnLength[col] > 0) {
        return columnLength[col];
    }
    return noteDuration;
}

function getTrailLength(tickInterval, col) {
    /*  How many rows the bright slug occupies, based on note duration
        relative to cycle time. At 120 BPM a 1/32 tick = 62.5ms.
        In extended mode the animation spans VIRTUAL_ROWS (16), so the
        slug can be longer but still clamped to the total row count.
        Minimum 1 row, maximum animRows.
    */
    var animRows = getAnimRows();
    var dur = getColumnDuration(col);
    var msPerTick = 60000.0 / (bpm * 8.0);  // ms per 1/32 note
    var cycleDurationMs = tickInterval * msPerTick;
    if (cycleDurationMs <= 0) return 1;
    var rows = Math.round((dur / cycleDurationMs) * animRows);
    return clamp(rows, 1, animRows);
}

// ---------------------------------------------------------------------------
//  Scale / Note conversion
// ---------------------------------------------------------------------------
function getScaleIntervals() {
    return SCALES[SCALE_NAMES[scaleIdx]];
}

function columnToMIDI(col) {
    var intervals = getScaleIntervals();
    var degreeCount = intervals.length;
    var degree = col % degreeCount;
    var octaveOffset = Math.floor(col / degreeCount);
    return clamp((baseOctave * 12) + root + intervals[degree] + (octaveOffset * 12), 0, 127);
}

function chromaticIncidental(col) {
    var base = columnToMIDI(col);
    var intervals = getScaleIntervals();
    var candidates = [];
    var n;

    n = ((base + 1 - root) % 12 + 12) % 12;
    if (intervals.indexOf(n) === -1) candidates.push(base + 1);
    n = ((base - 1 - root) % 12 + 12) % 12;
    if (intervals.indexOf(n) === -1) candidates.push(base - 1);

    if (candidates.length === 0) return clamp(base + 1, 0, 127);
    return clamp(candidates[Math.floor(Math.random() * candidates.length)], 0, 127);
}

// Get a chord tone relative to a reference column
// Returns a MIDI note at one of the chord's scale degree offsets from refCol's note
function getChordTone(refCol) {
    var degrees = CHORD_DEGREES[burstChord];
    if (!degrees || degrees.length === 0) return columnToMIDI(refCol);

    var intervals = getScaleIntervals();
    var degreeCount = intervals.length;

    // Find which scale degree refCol maps to
    var refDegree = refCol % degreeCount;
    var refOctOffset = Math.floor(refCol / degreeCount);

    // Pick a random chord interval
    var chordOffset = degrees[Math.floor(Math.random() * degrees.length)];

    // Walk up by chordOffset scale degrees from the reference
    var targetDegree = refDegree + chordOffset;
    var extraOct = Math.floor(targetDegree / degreeCount);
    targetDegree = targetDegree % degreeCount;

    var note = root + (baseOctave + refOctOffset + extraOct) * 12 + intervals[targetDegree];
    return clamp(note, 0, 127);
}

// ---------------------------------------------------------------------------
//  MIDI output
// ---------------------------------------------------------------------------
function fireNote(note, velocity, col, durOverride) {
    var dur;
    if (durOverride !== undefined && durOverride > 0) {
        dur = durOverride;
    } else if (col !== undefined && col >= 0) {
        dur = getColumnDuration(col);
    } else {
        dur = noteDuration;
    }
    outlet(MIDI_OUT, note, velocity, midiChannel, dur);
}

function allNotesOff() {
    outlet(MIDI_OUT, "cc", 123, 0, midiChannel);
}

function humanizeVelocity(base) {
    return clamp(base + Math.floor(Math.random() * 17) - 8, 1, 127);
}

// ---------------------------------------------------------------------------
//  LED Rendering
//
//  Brightness hierarchy:
//    15 = slug body / trigger flash
//    10 = slug leading edge glow
//     8 = incidental pulse (diatonic)
//     5 = incidental pulse (chromatic)
//     4 = active-row speed marker
//     3 = slug fading tail
//     0 = off
// ---------------------------------------------------------------------------

function renderLEDs() {
    // Guard: don't render before init() has built the buffers
    if (!flashBuffer[0]) return;

    var x, y, activeRow, tickInterval, trailLen;
    var progress, slugTop, slugBot;
    var animRows = getAnimRows();   // 8 normal, 16 extended

    for (x = 0; x < GRID_COLS; x++) {
        activeRow = columnState[x];

        for (y = 0; y < GRID_ROWS; y++) {
            var br = 0;  // base brightness

            if (activeRow >= 0) {
                tickInterval = getEffectiveTickInterval(activeRow);
                trailLen = getTrailLength(tickInterval, x);

                // Progress: 0.0 (just fired) → 1.0 (about to fire again)
                progress = columnCounter[x] / tickInterval;

                // --- Compute slug position in virtual row space ---
                // In extended mode the slug traverses 16 virtual rows but
                // the physical grid only shows rows 0–7.  When the slug is
                // in virtual rows 8–15 it is "off screen" (dark).
                if (fallDirection === 0) {
                    // DOWN mode: slug top moves from 0 → (animRows - 1)
                    slugTop = Math.floor(progress * animRows);
                    if (slugTop >= animRows) slugTop = animRows - 1;
                    slugBot = Math.min(slugTop + trailLen - 1, animRows - 1);

                    // Only light this physical row if the slug overlaps it
                    if (y >= slugTop && y <= slugBot) {
                        br = 15;
                    }
                    // Leading edge glow (one row ahead of slug bottom)
                    if (y === slugBot + 1 && y < GRID_ROWS) {
                        br = Math.max(br, 6);
                    }
                    // Fading tail (one row behind slug top)
                    if (y === slugTop - 1 && y >= 0) {
                        br = Math.max(br, 3);
                    }
                    // Dim glow when slug is about to re-enter from top
                    // (slug is off-screen in extended mode, approaching wrap)
                    if (extendedMode && slugTop >= GRID_ROWS && y === 0) {
                        // Proximity to wrap: closer = brighter
                        var distToWrap = animRows - slugTop;
                        if (distToWrap <= 3) {
                            br = Math.max(br, 2 + (3 - distToWrap));
                        }
                    }
                } else {
                    // UP mode: slug bottom moves from (animRows-1) → 0
                    slugBot = animRows - 1 - Math.floor(progress * animRows);
                    if (slugBot < 0) slugBot = 0;
                    slugTop = Math.max(slugBot - trailLen + 1, 0);

                    // Only light physical rows the slug overlaps
                    if (y >= slugTop && y <= slugBot) {
                        br = 15;
                    }
                    // Leading edge glow
                    if (y === slugTop - 1 && y >= 0) {
                        br = Math.max(br, 6);
                    }
                    // Fading tail
                    if (y === slugBot + 1 && y < GRID_ROWS) {
                        br = Math.max(br, 3);
                    }
                    // Dim glow when slug is about to re-enter from bottom
                    if (extendedMode && slugBot >= GRID_ROWS && y === GRID_ROWS - 1) {
                        var distToBottom = slugBot - GRID_ROWS + 1;
                        if (distToBottom <= 3) {
                            br = Math.max(br, 2 + (3 - distToBottom));
                        }
                    }
                }

                // Active-row speed marker (always visible as dim reference)
                if (y === activeRow && br < 4) {
                    br = 4;
                }
            }

            // --- Flash overlay (trigger flashes, incidental pulses) ---
            if (flashBuffer[x][y] > 0) {
                br = Math.max(br, flashBuffer[x][y]);
                flashBuffer[x][y] = Math.max(0, flashBuffer[x][y] - 2);
            }

            ledBuffer[x][y] = br;
        }
    }

    sendAllLEDs();
}

function flashLED(x, y, brightness) {
    if (x >= 0 && x < GRID_COLS && y >= 0 && y < GRID_ROWS) {
        flashBuffer[x][y] = brightness;
    }
}

function flashColumnDim(col, isChromatic) {
    var brightness = isChromatic ? 5 : 8;
    for (var row = 0; row < GRID_ROWS; row++) {
        flashBuffer[col][row] = Math.max(flashBuffer[col][row], brightness);
    }
}

function sendAllLEDs() {
    sendLEDQuadrant(0, 0);
    sendLEDQuadrant(8, 0);
}

function sendLEDQuadrant(xOff, yOff) {
    var levels = [];
    for (var y = yOff; y < yOff + 8 && y < GRID_ROWS; y++) {
        for (var x = xOff; x < xOff + 8 && x < GRID_COLS; x++) {
            levels.push(ledBuffer[x][y]);
        }
    }
    while (levels.length < 64) levels.push(0);
    outlet(LED_OUT, "level_map", xOff, yOff, levels);
}

// ---------------------------------------------------------------------------
//  Info / Status
// ---------------------------------------------------------------------------
function status(msg) {
    outlet(INFO_OUT, "status", msg);
    post("ProbGrid: " + msg + "\n");
}

function updateInfoStatus() {
    var active = 0;
    for (var i = 0; i < GRID_COLS; i++) {
        if (columnState[i] >= 0) active++;
    }
    var scaleName = SCALE_NAMES[scaleIdx].replace(/_/g, " ");
    var dir = fallDirection === 0 ? "Down" : "Up";
    outlet(INFO_OUT, "info",
        NOTE_NAMES[root] + " " + scaleName +
        " | " + active + "/16 | Oct " + baseOctave +
        " | " + dir
    );
}

function rebuildScaleDisplay() {
    var scaleName = SCALE_NAMES[scaleIdx].replace(/_/g, " ");
    status(NOTE_NAMES[root] + " " + scaleName);
    updateInfoStatus();
    renderLEDs();
}

function clearGrid() {
    for (var i = 0; i < GRID_COLS; i++) {
        columnState[i]   = -1;
        columnHome[i]    = -1;
        bounceDir[i]     = 1;
        columnCounter[i] = 0;
        columnFired[i]   = false;
        columnLength[i]  = -1;
        heldKeys[i]      = -1;
    }
    clearFlashBuffer();
    renderLEDs();
    status("Grid cleared");
}

function clearFlashBuffer() {
    for (var x = 0; x < GRID_COLS; x++) {
        for (var y = 0; y < GRID_ROWS; y++) {
            flashBuffer[x][y] = 0;
        }
    }
}

// ---------------------------------------------------------------------------
//  Utility
// ---------------------------------------------------------------------------
function clamp(val, lo, hi) {
    return Math.max(lo, Math.min(hi, val));
}

// ---------------------------------------------------------------------------
//  Getters for Max UI
// ---------------------------------------------------------------------------
function get_scale_names() {
    for (var i = 0; i < SCALE_NAMES.length; i++) {
        outlet(INFO_OUT, "scale_name", i, SCALE_NAMES[i].replace(/_/g, " "));
    }
}
function get_note_names() {
    for (var i = 0; i < NOTE_NAMES.length; i++) {
        outlet(INFO_OUT, "note_name", i, NOTE_NAMES[i]);
    }
}

// ---------------------------------------------------------------------------
//  Scene save/load — store and recall grid patterns
// ---------------------------------------------------------------------------
function saveScene(idx) {
    var snapshot = new Array(GRID_COLS);
    for (var i = 0; i < GRID_COLS; i++) {
        snapshot[i] = columnState[i];
    }
    scenes[idx] = snapshot;
    currentScene = idx;
    status("Scene " + (idx + 1) + " saved");
}

function loadScene(idx) {
    if (!scenes[idx]) {
        status("Scene " + (idx + 1) + " is empty");
        return;
    }
    for (var i = 0; i < GRID_COLS; i++) {
        columnState[i] = scenes[idx][i];
        columnHome[i] = scenes[idx][i];  // treat loaded position as home
        bounceDir[i] = 1;
        columnCounter[i] = 0;
        columnFired[i] = false;
    }
    currentScene = idx;
    renderLEDs();
    updateInfoStatus();
    status("Scene " + (idx + 1) + " loaded");
}

// ---------------------------------------------------------------------------
//  Drift — slowly mutate active pattern over time
// ---------------------------------------------------------------------------
function processDrift() {
    if (!driftOn) return;
    // Evaluate drift every 64 ticks (~2 bars) — slow, organic mutation
    driftTimer++;
    if (driftTimer < 64) return;
    driftTimer = 0;

    for (var col = 0; col < GRID_COLS; col++) {
        if (columnState[col] < 0) continue;  // skip inactive columns
        if (Math.random() * 100 >= driftRate) continue;  // probability check

        var current = columnState[col];
        var home = columnHome[col];

        // Bias direction toward home row:
        // The farther from home, the stronger the pull back.
        // At home: 50/50 chance either direction.
        // 1 step away: ~70% chance to return, 30% to drift further.
        // 2+ steps away: ~85% chance to return.
        var distFromHome = current - home;  // positive = below home, negative = above
        var returnChance = 0.5;
        if (distFromHome !== 0) {
            var absDist = Math.abs(distFromHome);
            returnChance = 0.5 + Math.min(absDist * 0.175, 0.4);  // caps at 90%
        }

        var shift;
        if (distFromHome > 0) {
            // Currently below home (slower) — bias upward (toward home)
            shift = (Math.random() < returnChance) ? -1 : 1;
        } else if (distFromHome < 0) {
            // Currently above home (faster) — bias downward (toward home)
            shift = (Math.random() < returnChance) ? 1 : -1;
        } else {
            // At home — equal chance either way
            shift = (Math.random() < 0.5) ? -1 : 1;
        }

        var newRow = current + shift;

        // Clamp to grid bounds — bounce off edges
        if (newRow < 0) newRow = 0;
        if (newRow >= GRID_ROWS) newRow = GRID_ROWS - 1;

        if (newRow !== current) {
            columnState[col] = newRow;
            // Don't reset columnCounter — let timing cycle finish naturally
        }
    }
}

// ---------------------------------------------------------------------------
//  MIDI CC output — send CC based on grid activity
// ---------------------------------------------------------------------------
function processMidiCC() {
    if (!ccEnabled) return;

    var ccValue = 0;

    if (ccSource === 0) {
        // Grid activity: CC value = proportion of active columns (0–127)
        var activeCount = 0;
        for (var i = 0; i < GRID_COLS; i++) {
            if (columnState[i] >= 0) activeCount++;
        }
        ccValue = Math.round((activeCount / GRID_COLS) * 127);
    } else if (ccSource === 1) {
        // Probability mix: average of all probability dials mapped to 0–127
        var avg = (probTiming + probNote + probIncidental + probChromatic) / 4.0;
        ccValue = Math.round((avg / 100.0) * 127);
    } else if (ccSource === 2) {
        // Tick phase: cycles 0–127 over 32 ticks (1 bar)
        ccValue = Math.round(((tickCount % 32) / 31.0) * 127);
    }

    ccValue = clamp(ccValue, 0, 127);
    outlet(MIDI_OUT, "cc", ccNumber, ccValue, midiChannel);
}

// ---------------------------------------------------------------------------
//  Distribution presets — probability settings inspired by physics
// ---------------------------------------------------------------------------
var distChromatic = 0;  // when on, presets enable chromatic mode

// New features for plasma/fusion presets:
// burstDecay: after a note fires, temporarily boost incidental probability
//   then decay it back. Simulates energy release cascades.
var burstDecay   = 0;    // 0=off, 1=on
var burstLevel   = 0;    // current burst energy (0–100), decays each tick
var burstAmount  = 0;    // how much incidental prob is boosted during burst

// burstChord: constrain burst incidentals to chord tones
// 0=Off, 1=3rds, 2=5ths, 3=Triad, 4=7th, 5=Add9, 6=Sus4, 7=Power
var burstChord = 0;

// Chord degree offsets (scale degrees above the reference note)
var CHORD_DEGREES = [
    [],           // 0: Off — no constraint
    [2],          // 1: 3rds
    [4],          // 2: 5ths
    [2, 4],       // 3: Triad (3rd + 5th)
    [2, 4, 6],    // 4: 7th (3rd + 5th + 7th)
    [2, 4, 6, 8], // 5: Add9 (3rd + 5th + 7th + 9th)
    [3, 4],       // 6: Sus4 (4th + 5th)
    [4, 7]        // 7: Power (5th + octave)
];

// velocitySpread: randomize velocity around baseVelocity by ± this amount
var velSpread = 0;       // 0 = fixed velocity, higher = more variation

// Each preset: { name, probTiming, probNote, probIncidental, noteVarRange,
//   incVarRange, incNoteVarRange, swingAmount, driftOn, driftRate, bounceMode,
//   burstDecay, burstAmount, velSpread }
// Preset 0 = Manual (no change)

var DIST_PRESETS = [
    // ═══════════════════════════════════════════════════════════════
    //  0: Manual — no-op
    // ═══════════════════════════════════════════════════════════════
    null,

    // ═══════════════════════════════════════════════════════════════
    //  GAUSSIAN family (1–5): Bell curve distributions
    //  Most values cluster near the mean, rare extremes
    // ═══════════════════════════════════════════════════════════════

    // 1: Standard Normal — the classic bell curve, gentle and musical
    { name: "Std Normal",
      probTiming: 12, probNote: 20, probIncidental: 10, probChromatic: 15,
      noteMinRange: 0, noteVarRange: 2, incMinRange: 0, incVarRange: 3, incNoteVarRange: 1,
      swingAmount: 5, driftOn: 1, driftRate: 6, bounceMode: 0,
      burstDecay: 0, burstAmount: 0, velSpread: 8 },

    // 2: Central Limit — many small independent effects sum to smooth avg
    { name: "Central Limit",
      probTiming: 18, probNote: 30, probIncidental: 15, probChromatic: 25,
      noteMinRange: 0, noteVarRange: 4, incMinRange: 0, incVarRange: 5, incNoteVarRange: 3,
      swingAmount: 10, driftOn: 1, driftRate: 12, bounceMode: 0,
      burstDecay: 0, burstAmount: 0, velSpread: 15 },

    // 3: Maxwell-Boltzmann — speed distribution of gas molecules at temp
    //    Higher energy = faster notes, velocity varies with "temperature"
    { name: "Maxwell-Boltz",
      probTiming: 8, probNote: 25, probIncidental: 20, probChromatic: 35,
      noteMinRange: 1, noteVarRange: 5, incMinRange: 0, incVarRange: 6, incNoteVarRange: 2,
      swingAmount: 0, driftOn: 1, driftRate: 15, bounceMode: 0,
      burstDecay: 0, burstAmount: 0, velSpread: 35 },

    // 4: Thermal Noise — Johnson-Nyquist noise, subtle random floor
    { name: "Thermal Noise",
      probTiming: 22, probNote: 15, probIncidental: 25, probChromatic: 20,
      noteMinRange: 0, noteVarRange: 2, incMinRange: 1, incVarRange: 8, incNoteVarRange: 1,
      swingAmount: 12, driftOn: 0, driftRate: 5, bounceMode: 0,
      burstDecay: 0, burstAmount: 0, velSpread: 20 },

    // 5: Error Function — erf(x), sigmoid-like transition zone
    //    Notes are mostly stable but occasionally break through a threshold
    { name: "Error Func",
      probTiming: 5, probNote: 40, probIncidental: 8, probChromatic: 10,
      noteMinRange: 2, noteVarRange: 6, incMinRange: 0, incVarRange: 3, incNoteVarRange: 4,
      swingAmount: 0, driftOn: 1, driftRate: 10, bounceMode: 0,
      burstDecay: 0, burstAmount: 0, velSpread: 5 },

    // ═══════════════════════════════════════════════════════════════
    //  POISSON family (6–10): Rare event distributions
    //  Long quiet periods punctuated by sudden clusters
    // ═══════════════════════════════════════════════════════════════

    // 6: Radioactive Decay — random emission events, exponential spacing
    { name: "Radioactive",
      probTiming: 50, probNote: 8, probIncidental: 45, probChromatic: 5,
      noteMinRange: 0, noteVarRange: 1, incMinRange: 3, incVarRange: 14, incNoteVarRange: 3,
      swingAmount: 0, driftOn: 0, driftRate: 5, bounceMode: 0,
      burstDecay: 0, burstAmount: 0, velSpread: 10 },

    // 7: Geiger Counter — sharp clicks with silence between
    { name: "Geiger Count",
      probTiming: 60, probNote: 5, probIncidental: 65, probChromatic: 8,
      noteMinRange: 0, noteVarRange: 1, incMinRange: 2, incVarRange: 16, incNoteVarRange: 1,
      swingAmount: 0, driftOn: 0, driftRate: 3, bounceMode: 0,
      burstDecay: 1, burstAmount: 30, velSpread: 40 },

    // 8: Shot Noise — discrete charge carriers (electrons), bursty current
    { name: "Shot Noise",
      probTiming: 40, probNote: 15, probIncidental: 50, probChromatic: 18,
      noteMinRange: 0, noteVarRange: 3, incMinRange: 1, incVarRange: 10, incNoteVarRange: 4,
      swingAmount: 5, driftOn: 0, driftRate: 8, bounceMode: 0,
      burstDecay: 1, burstAmount: 20, velSpread: 25 },

    // 9: Cosmic Ray — extremely rare but high-energy events
    { name: "Cosmic Ray",
      probTiming: 70, probNote: 5, probIncidental: 30, probChromatic: 40,
      noteMinRange: 0, noteVarRange: 1, incMinRange: 4, incVarRange: 16, incNoteVarRange: 8,
      swingAmount: 0, driftOn: 0, driftRate: 2, bounceMode: 0,
      burstDecay: 1, burstAmount: 60, velSpread: 50 },

    // 10: Poisson Clumping — events cluster in time (compound Poisson)
    { name: "Pois Clumping",
      probTiming: 35, probNote: 12, probIncidental: 55, probChromatic: 12,
      noteMinRange: 0, noteVarRange: 2, incMinRange: 0, incVarRange: 8, incNoteVarRange: 5,
      swingAmount: 8, driftOn: 1, driftRate: 15, bounceMode: 0,
      burstDecay: 1, burstAmount: 40, velSpread: 15 },

    // ═══════════════════════════════════════════════════════════════
    //  QUANTUM family (11–15): Quantum mechanics phenomena
    //  Superposition, entanglement, tunneling, interference
    // ═══════════════════════════════════════════════════════════════

    // 11: Superposition — notes exist in multiple states simultaneously
    { name: "Superposn",
      probTiming: 30, probNote: 55, probIncidental: 35, probChromatic: 45,
      noteMinRange: 2, noteVarRange: 8, incMinRange: 0, incVarRange: 16, incNoteVarRange: 6,
      swingAmount: 15, driftOn: 1, driftRate: 25, bounceMode: 1,
      burstDecay: 0, burstAmount: 0, velSpread: 30 },

    // 12: Tunneling — notes occasionally jump past barriers (large leaps)
    { name: "Tunneling",
      probTiming: 15, probNote: 70, probIncidental: 20, probChromatic: 55,
      noteMinRange: 4, noteVarRange: 12, incMinRange: 0, incVarRange: 4, incNoteVarRange: 10,
      swingAmount: 0, driftOn: 0, driftRate: 5, bounceMode: 0,
      burstDecay: 0, burstAmount: 0, velSpread: 15 },

    // 13: Double Slit — interference pattern, bounce creates standing waves
    { name: "Double Slit",
      probTiming: 25, probNote: 45, probIncidental: 45, probChromatic: 30,
      noteMinRange: 1, noteVarRange: 6, incMinRange: 2, incVarRange: 12, incNoteVarRange: 6,
      swingAmount: 25, driftOn: 1, driftRate: 20, bounceMode: 1,
      burstDecay: 0, burstAmount: 0, velSpread: 20 },

    // 14: Entanglement — low variation but high incidental (ghost notes mirror active)
    { name: "Entangled",
      probTiming: 10, probNote: 15, probIncidental: 60, probChromatic: 8,
      noteMinRange: 0, noteVarRange: 1, incMinRange: 0, incVarRange: 2, incNoteVarRange: 0,
      swingAmount: 0, driftOn: 1, driftRate: 35, bounceMode: 0,
      burstDecay: 0, burstAmount: 0, velSpread: 5 },

    // 15: Uncertainty — Heisenberg: precise timing = wild pitch, or vice versa
    { name: "Uncertainty",
      probTiming: 8, probNote: 80, probIncidental: 30, probChromatic: 60,
      noteMinRange: 3, noteVarRange: 10, incMinRange: 0, incVarRange: 10, incNoteVarRange: 8,
      swingAmount: 30, driftOn: 1, driftRate: 40, bounceMode: 0,
      burstDecay: 0, burstAmount: 0, velSpread: 40 },

    // ═══════════════════════════════════════════════════════════════
    //  BROWNIAN family (16–20): Random walks and diffusion
    //  Gradual wandering, organic evolution
    // ═══════════════════════════════════════════════════════════════

    // 16: Diffusion — slow spread from a source, gentle expansion
    { name: "Diffusion",
      probTiming: 15, probNote: 30, probIncidental: 18, probChromatic: 20,
      noteMinRange: 0, noteVarRange: 3, incMinRange: 0, incVarRange: 5, incNoteVarRange: 3,
      swingAmount: 10, driftOn: 1, driftRate: 40, bounceMode: 0,
      burstDecay: 0, burstAmount: 0, velSpread: 12 },

    // 17: Lévy Flight — mostly small steps, occasional giant leap
    { name: "Levy Flight",
      probTiming: 20, probNote: 35, probIncidental: 15, probChromatic: 28,
      noteMinRange: 0, noteVarRange: 10, incMinRange: 0, incVarRange: 4, incNoteVarRange: 8,
      swingAmount: 5, driftOn: 1, driftRate: 55, bounceMode: 0,
      burstDecay: 0, burstAmount: 0, velSpread: 30 },

    // 18: Osmosis — gradual pressure equalization, converging to center
    { name: "Osmosis",
      probTiming: 10, probNote: 25, probIncidental: 22, probChromatic: 12,
      noteMinRange: 0, noteVarRange: 2, incMinRange: 0, incVarRange: 6, incNoteVarRange: 2,
      swingAmount: 18, driftOn: 1, driftRate: 60, bounceMode: 0,
      burstDecay: 0, burstAmount: 0, velSpread: 8 },

    // 19: Langevin — Brownian + friction, overdamped random motion
    { name: "Langevin",
      probTiming: 25, probNote: 40, probIncidental: 25, probChromatic: 32,
      noteMinRange: 1, noteVarRange: 5, incMinRange: 1, incVarRange: 7, incNoteVarRange: 4,
      swingAmount: 20, driftOn: 1, driftRate: 70, bounceMode: 1,
      burstDecay: 0, burstAmount: 0, velSpread: 18 },

    // 20: Percolation — fluid finding paths through porous material
    { name: "Percolation",
      probTiming: 30, probNote: 20, probIncidental: 35, probChromatic: 22,
      noteMinRange: 0, noteVarRange: 3, incMinRange: 2, incVarRange: 10, incNoteVarRange: 5,
      swingAmount: 12, driftOn: 1, driftRate: 45, bounceMode: 0,
      burstDecay: 0, burstAmount: 0, velSpread: 22 },

    // ═══════════════════════════════════════════════════════════════
    //  PLASMA & FUSION family (21–25): High-energy plasma physics
    //  Bursts, cascades, confinement, instabilities
    //  These use burstDecay + velSpread for energy-release dynamics
    // ═══════════════════════════════════════════════════════════════

    // 21: Tokamak — magnetically confined plasma, mostly stable with edge
    //     instabilities. Tight center, occasional edge-localized modes (ELMs)
    //     Chord: Triad — confined harmonic structure
    { name: "Tokamak",
      probTiming: 10, probNote: 20, probIncidental: 15, probChromatic: 18,
      noteMinRange: 0, noteVarRange: 2, incMinRange: 0, incVarRange: 4, incNoteVarRange: 2,
      swingAmount: 5, driftOn: 1, driftRate: 12, bounceMode: 1,
      burstDecay: 1, burstAmount: 50, burstChord: 3, velSpread: 20 },

    // 22: Solar Flare — sudden magnetic reconnection, massive energy dump
    //     Long quiet then explosive burst of incidentals + velocity
    //     Chord: Add9 — wide harmonic explosion
    { name: "Solar Flare",
      probTiming: 55, probNote: 10, probIncidental: 25, probChromatic: 50,
      noteMinRange: 0, noteVarRange: 3, incMinRange: 5, incVarRange: 16, incNoteVarRange: 7,
      swingAmount: 0, driftOn: 0, driftRate: 5, bounceMode: 0,
      burstDecay: 1, burstAmount: 70, burstChord: 5, velSpread: 55 },

    // 23: Stellarator — twisted magnetic confinement, complex but steady
    //     Drift + bounce create spiraling patterns, moderate variation
    //     Chord: 7th — rich but controlled harmony
    { name: "Stellarator",
      probTiming: 18, probNote: 35, probIncidental: 28, probChromatic: 25,
      noteMinRange: 1, noteVarRange: 5, incMinRange: 1, incVarRange: 7, incNoteVarRange: 4,
      swingAmount: 22, driftOn: 1, driftRate: 35, bounceMode: 1,
      burstDecay: 1, burstAmount: 25, burstChord: 4, velSpread: 25 },

    // 24: Plasma Pinch — Z-pinch compression, intensifying then releasing
    //     Notes get denser and louder then burst apart
    //     Chord: Power — dense, aggressive compression
    { name: "Plasma Pinch",
      probTiming: 5, probNote: 50, probIncidental: 40, probChromatic: 38,
      noteMinRange: 0, noteVarRange: 4, incMinRange: 0, incVarRange: 3, incNoteVarRange: 3,
      swingAmount: 8, driftOn: 1, driftRate: 25, bounceMode: 0,
      burstDecay: 1, burstAmount: 55, burstChord: 7, velSpread: 45 },

    // 25: Ignition — fusion threshold crossed, self-sustaining reaction
    //     Everything maxed: high activity, high variation, high energy
    //     Burst cascade feeds itself, velocity swings wildly
    //     Chord: 5ths — open harmonic resonance at max energy
    { name: "Ignition",
      probTiming: 15, probNote: 65, probIncidental: 60, probChromatic: 70,
      noteMinRange: 2, noteVarRange: 8, incMinRange: 3, incVarRange: 14, incNoteVarRange: 7,
      swingAmount: 15, driftOn: 1, driftRate: 50, bounceMode: 1,
      burstDecay: 1, burstAmount: 80, burstChord: 2, velSpread: 60 }
];

// ---------------------------------------------------------------------------
//  Apply a distribution preset — sets internal state AND updates UI knobs
// ---------------------------------------------------------------------------
function applyDistPreset(idx) {
    if (idx < 0 || idx >= DIST_PRESETS.length) return;
    if (idx === 0) {
        // Manual: reset all probability knobs to defaults
        probTiming = 0; probNote = 0; probIncidental = 0;
        probChromatic = 0; chromaticOn = 0;
        noteMinRange = 0; noteVarRange = 16; incVarRange = 16; incNoteVarRange = 0;
        incMinRange = 0; incRangeProb = 100;
        swingAmount = 0; driftOn = 0; driftRate = 10;
        bounceMode = 0; burstDecay = 0; burstAmount = 0;
        burstLevel = 0; burstChord = 0; velSpread = 0;
        setUIValue("burst_toggle", 0);
        setUIValue("burst_amount", 0);
        setUIValue("burst_chord", 0);
        setUIValue("vel_spread", 0);
        for (var ri = 0; ri < GRID_COLS; ri++) bounceDir[ri] = 1;

        setUIValue("prob_timing", 0);
        setUIValue("prob_note", 0);
        setUIValue("prob_incidental", 0);
        setUIValue("prob_chromatic", 0);
        setUIValue("chromatic_toggle", 0);
        setUIValue("note_min_range", 0);
        setUIValue("note_var_range", 16);
        setUIValue("inc_min_range", 0);
        setUIValue("inc_var_range", 16);
        setUIValue("inc_note_var", 0);
        setUIValue("inc_range_prob", 100);
        setUIValue("swing", 0);
        setUIValue("drift_toggle", 0);
        setUIValue("drift_rate", 10);
        setUIValue("bounce_toggle", 0);

        status("Manual — defaults");
        renderLEDs();
        return;
    }

    var p = DIST_PRESETS[idx];
    if (!p) return;

    // Apply all defined parameters
    probTiming      = p.probTiming;
    probNote        = p.probNote;
    probIncidental  = p.probIncidental;
    noteMinRange    = p.noteMinRange   || 0;
    noteVarRange    = p.noteVarRange;
    incMinRange     = p.incMinRange    || 0;
    incVarRange     = p.incVarRange;
    incNoteVarRange = p.incNoteVarRange;
    incRangeProb    = (p.incRangeProb !== undefined) ? p.incRangeProb : 100;
    swingAmount     = p.swingAmount;
    driftOn         = p.driftOn;
    driftRate       = p.driftRate;
    bounceMode      = p.bounceMode;

    // Plasma/fusion features
    burstDecay  = p.burstDecay  || 0;
    burstAmount = p.burstAmount || 0;
    burstChord  = p.burstChord  || 0;
    velSpread   = p.velSpread   || 0;
    burstLevel  = 0;  // reset current burst energy

    // Chromatic: if checkbox is on, enable chromatic mode + use preset's unique %
    if (distChromatic) {
        chromaticOn = 1;
        probChromatic = p.probChromatic || 30;
    } else {
        chromaticOn = 0;
        probChromatic = 0;
    }

    // Reset bounce directions
    for (var i = 0; i < GRID_COLS; i++) bounceDir[i] = 1;

    // ── Push values back to UI knobs via this.patcher ──
    setUIValue("prob_timing",     probTiming);
    setUIValue("prob_note",       probNote);
    setUIValue("prob_incidental", probIncidental);
    setUIValue("prob_chromatic",  probChromatic);
    setUIValue("chromatic_toggle", chromaticOn);
    setUIValue("note_min_range",  noteMinRange);
    setUIValue("note_var_range",  noteVarRange);
    setUIValue("inc_min_range",   incMinRange);
    setUIValue("inc_var_range",   incVarRange);
    setUIValue("inc_note_var",    incNoteVarRange);
    setUIValue("inc_range_prob",  incRangeProb);
    setUIValue("swing",           swingAmount);
    setUIValue("drift_toggle",    driftOn);
    setUIValue("drift_rate",      driftRate);
    setUIValue("bounce_toggle",   bounceMode);
    setUIValue("burst_toggle",    burstDecay);
    setUIValue("burst_amount",    burstAmount);
    setUIValue("burst_chord",     burstChord);
    setUIValue("vel_spread",      velSpread);

    status(p.name + (distChromatic ? " [chr]" : ""));
    renderLEDs();
}

// Helper: set a UI control's value by varname without triggering output
function setUIValue(varname, value) {
    try {
        var obj = this.patcher.getnamed(varname);
        if (obj) {
            obj.message("set", value);  // "set" updates display without triggering output
        }
    } catch(e) {
        // Object may not exist in the patcher — ignore silently
    }
}

// ---------------------------------------------------------------------------
//  Purge: sweep incidentals from range edges inward, then silence for 5s
// ---------------------------------------------------------------------------
var purgeQueue = [];       // array of MIDI notes to fire in sequence
var purgeIndex = 0;        // current position in queue
var purgeCooldown = 0;     // ticks remaining in silence period (no incidentals)
var PURGE_SILENCE_TICKS = 160;  // ~5s at 120bpm (32 ticks/beat × 5s ≈ 160)

function triggerPurge() {
    if (purgeQueue.length > 0) return;  // already purging

    // Collect active columns
    var active = [];
    for (var i = 0; i < GRID_COLS; i++) {
        if (columnState[i] >= 0) active.push(i);
    }
    if (active.length === 0) { status("Purge — no active notes"); return; }

    // Find incidental candidates at both edges of the acceptable range
    var intervals = getScaleIntervals();
    var outerCols = [];  // columns at the far edges
    var innerCols = [];  // columns close to active notes

    for (var c = 0; c < GRID_COLS; c++) {
        if (columnState[c] >= 0) continue;  // skip active columns
        for (var a = 0; a < active.length; a++) {
            var dist = Math.abs(c - active[a]);
            if (dist >= incMinRange && dist <= incVarRange) {
                outerCols.push({ col: c, dist: dist, ref: active[a] });
                break;
            }
        }
    }

    if (outerCols.length === 0) { status("Purge — no incidentals in range"); return; }

    // Sort by distance descending (fire from edges inward)
    outerCols.sort(function(a, b) { return b.dist - a.dist; });

    // Build the note queue: convert columns to MIDI notes
    // Use chord tones if burstChord is active, otherwise column notes
    purgeQueue = [];
    for (var qi = 0; qi < outerCols.length; qi++) {
        var pc = outerCols[qi];
        var note;
        if (burstChord > 0) {
            note = getChordTone(pc.ref);
        } else {
            note = columnToMIDI(pc.col);
        }
        purgeQueue.push({ note: note, col: pc.col });
    }

    purgeIndex = 0;
    status("Purge — " + purgeQueue.length + " notes");
    renderLEDs();
}

function processPurge() {
    // Handle cooldown (silence period)
    if (purgeCooldown > 0) {
        purgeCooldown--;
        return;
    }

    // Fire next note in purge queue
    if (purgeQueue.length > 0 && purgeIndex < purgeQueue.length) {
        var pn = purgeQueue[purgeIndex];
        fireNote(pn.note, humanizeVelocity(Math.floor(baseVelocity * 0.6)), pn.col, incidentalDuration);
        flashLED(pn.col, 0, 12);
        flashLED(pn.col, GRID_ROWS - 1, 12);
        purgeIndex++;

        if (purgeIndex >= purgeQueue.length) {
            // Purge complete — enter silence period
            purgeQueue = [];
            purgeIndex = 0;
            purgeCooldown = PURGE_SILENCE_TICKS;
            burstLevel = 0;  // drain all burst energy
            status("Purge — silence");
        }
    }
}

function isPurgeSilence() {
    return purgeCooldown > 0 || purgeQueue.length > 0;
}

// ---------------------------------------------------------------------------
//  Burst decay processing — called from transportTick
// ---------------------------------------------------------------------------
function processBurst() {
    if (!burstDecay) return;
    // Decay burst energy toward 0
    if (burstLevel > 0) {
        burstLevel = Math.max(0, burstLevel - 2);  // decay 2% per tick
    }
}

// Trigger a burst (called when a note fires)
function triggerBurst() {
    if (!burstDecay) return;
    burstLevel = clamp(burstLevel + burstAmount, 0, 100);
}

// Get current effective incidental probability (base + burst boost)
function getEffectiveIncidental() {
    if (!burstDecay) return probIncidental;
    return clamp(probIncidental + burstLevel, 0, 100);
}

// Get velocity with spread applied
function getSpreadVelocity() {
    if (velSpread <= 0) return baseVelocity;
    var spread = Math.floor(Math.random() * (velSpread * 2 + 1)) - velSpread;
    return clamp(baseVelocity + spread, 1, 127);
}

// ---------------------------------------------------------------------------
//  State save/restore for Live presets
// ---------------------------------------------------------------------------
function getvalueof() {
    // First 16 values: settings. Next 16 values: grid pattern (columnState).
    // Indices 0–16: settings, 17–22: new features, 23–38: grid, 39–166: scenes
    var state = [
        root, scaleIdx, baseOctave,                                     // 0-2
        probTiming, probNote, probIncidental, probChromatic, chromaticOn, // 3-7
        baseVelocity, noteDuration, midiChannel, fallDirection,          // 8-11
        extendedMode, noteVarRange, incidentalDuration, lengthSync,      // 12-15
        incVarRange, incNoteVarRange,                                     // 16-17
        swingAmount, driftOn, driftRate, ccEnabled, ccNumber, ccSource,  // 18-23
        bounceMode                                                       // 24
    ];
    // Indices 25–40: grid pattern
    for (var i = 0; i < GRID_COLS; i++) {
        state.push(columnState[i]);
    }
    // Indices 41–168: 8 scenes × 16 columns (use -99 as "empty scene" marker)
    for (var s = 0; s < NUM_SCENES; s++) {
        for (var c = 0; c < GRID_COLS; c++) {
            state.push(scenes[s] ? scenes[s][c] : -99);
        }
    }
    // Indices 169–173: new extended params (appended for backward compat)
    state.push(incMinRange);     // 169
    state.push(incRangeProb);    // 170
    state.push(burstDecay);      // 171
    state.push(burstAmount);     // 172
    state.push(velSpread);       // 173
    state.push(noteMinRange);    // 174
    state.push(burstChord);      // 175
    state.push(clockDiv);        // 176
    return state;
}

function setvalueof(v) {
    if (v.length >= 12) {
        root           = v[0];
        scaleIdx       = v[1];
        baseOctave     = v[2];
        probTiming     = v[3];
        probNote       = v[4];
        probIncidental = v[5];
        probChromatic  = v[6];
        chromaticOn    = v[7];
        baseVelocity   = v[8];
        noteDuration   = v[9];
        midiChannel    = v[10];
        fallDirection  = v[11];
        if (v.length >= 13) extendedMode = v[12] ? 1 : 0;
        if (v.length >= 14) noteVarRange = clamp(v[13], 1, 16);
        if (v.length >= 16) {
            incidentalDuration = Math.max(10, v[14]);
            lengthSync = v[15] ? 1 : 0;
        }
        if (v.length >= 17) incVarRange = clamp(Math.floor(v[16]), 1, 16);
        if (v.length >= 18) incNoteVarRange = clamp(Math.floor(v[17]), 0, 12);

        // New features (indices 18–24)
        if (v.length >= 24) {
            swingAmount = clamp(Math.floor(v[18]), 0, 100);
            driftOn     = v[19] ? 1 : 0;
            driftRate   = clamp(Math.floor(v[20]), 1, 100);
            ccEnabled   = v[21] ? 1 : 0;
            ccNumber    = clamp(Math.floor(v[22]), 0, 127);
            ccSource    = clamp(Math.floor(v[23]), 0, 2);
        }
        if (v.length >= 25) bounceMode = v[24] ? 1 : 0;

        // Restore grid pattern (indices 25–40)
        if (v.length >= 41) {
            for (var i = 0; i < GRID_COLS; i++) {
                columnState[i] = Math.floor(v[25 + i]);
                columnHome[i] = columnState[i];  // restored position becomes home
            }
        }

        // Restore scenes (indices 41–168)
        if (v.length >= 169) {
            for (var s = 0; s < NUM_SCENES; s++) {
                var baseIdx = 41 + s * GRID_COLS;
                if (v[baseIdx] === -99) {
                    scenes[s] = null;
                } else {
                    scenes[s] = new Array(GRID_COLS);
                    for (var c = 0; c < GRID_COLS; c++) {
                        scenes[s][c] = Math.floor(v[baseIdx + c]);
                    }
                }
            }
        }

        // Restore extended params (indices 169–174)
        if (v.length >= 174) {
            incMinRange  = clamp(Math.floor(v[169]), 0, 16);
            incRangeProb = clamp(Math.floor(v[170]), 0, 100);
            burstDecay   = clamp(Math.floor(v[171]), 0, 100);
            burstAmount  = clamp(Math.floor(v[172]), 0, 100);
            velSpread    = clamp(Math.floor(v[173]), 0, 64);
        }
        if (v.length >= 175) {
            noteMinRange = clamp(Math.floor(v[174]), 0, 16);
        }
        if (v.length >= 176) {
            burstChord = clamp(Math.floor(v[175]), 0, 7);
        }
        if (v.length >= 177) {
            clockDiv = clamp(Math.floor(v[176]), 0, 5);
        }

        rebuildScaleDisplay();
    }
}
