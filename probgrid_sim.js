/*
    ProbGrid Sim — jsui virtual Monome grid for testing without hardware.
    Embedded in the Max for Live device presentation view.

    Receives LED brightness updates from the engine (setcell / level_map).
    Sends key presses to the engine on mouse click.
    Renders a 16×8 grid with variable brightness (0–15 → grayscale/amber).

    Usage in Max patch:
      [jsui @filename probgrid_sim.js @size 322 162 @presentation 1]
      - Inlet 0: LED update messages
      - Outlet 0: key x y state  (grid press events)
*/

// ---------------------------------------------------------------------------
//  Config
// ---------------------------------------------------------------------------
autowatch = 1;
inlets  = 1;
outlets = 1;

mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

var COLS = 16;
var ROWS = 8;
var PAD  = 2;       // px between cells
var CELL = 10;      // px cell size (small to fit 8 rows in ~100px)
var BORDER = 2;     // px outer border

// Total size: BORDER + COLS*(CELL+PAD) - PAD + BORDER
//           = 2 + 16*12 - 2 + 2 = 194  → width
//           = 2 + 8*12  - 2 + 2 = 98   → height

// LED state: 16×8 brightness values (0–15)
// Must be initialized immediately — paint() fires before loadbang()
var ledState = [];
var quadrantsReceived = 0;  // track quadrant updates to batch redraws
(function() {
    for (var x = 0; x < COLS; x++) {
        ledState[x] = [];
        for (var y = 0; y < ROWS; y++) {
            ledState[x][y] = 0;
        }
    }
})();

// ---------------------------------------------------------------------------
//  Init
// ---------------------------------------------------------------------------
function loadbang() {
    mgraphics.redraw();
}

function initGrid() {
    for (var x = 0; x < COLS; x++) {
        if (!ledState[x]) ledState[x] = [];
        for (var y = 0; y < ROWS; y++) {
            ledState[x][y] = 0;
        }
    }
}

// ---------------------------------------------------------------------------
//  Inlet messages — LED updates from the engine
// ---------------------------------------------------------------------------
function anything() {
    var msg  = messagename;
    var args = arrayfromargs(arguments);

    if (msg === "setcell") {
        // setcell col row brightness
        if (args.length >= 3) {
            var cx = Math.floor(args[0]);
            var cy = Math.floor(args[1]);
            var bv = Math.floor(args[2]);
            if (cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS) {
                ledState[cx][cy] = bv;
            }
        }
        mgraphics.redraw();
    }
    else if (msg === "level_map") {
        // level_map xOffset yOffset v0 v1 v2 … v63
        if (args.length >= 66) {
            var xOff = Math.floor(args[0]);
            var yOff = Math.floor(args[1]);
            var idx = 2;
            for (var row = 0; row < 8; row++) {
                for (var col = 0; col < 8; col++) {
                    var gx = xOff + col;
                    var gy = yOff + row;
                    if (gx < COLS && gy < ROWS && idx < args.length) {
                        ledState[gx][gy] = Math.floor(args[idx]);
                    }
                    idx++;
                }
            }
            // Engine sends two quadrants per frame (0,0 then 8,0).
            // Only redraw after the second quadrant to avoid partial frames.
            quadrantsReceived++;
            if (quadrantsReceived >= 2 || xOff >= 8) {
                quadrantsReceived = 0;
                mgraphics.redraw();
            }
        }
    }
    else if (msg === "clear") {
        initGrid();
        mgraphics.redraw();
    }
}

// Also handle level_map when it arrives as a list (Max may flatten)
function list() {
    var args = arrayfromargs(arguments);
    // Try to detect level_map format: first two ints are offsets, then 64 values
    if (args.length >= 66) {
        var xOff = Math.floor(args[0]);
        var yOff = Math.floor(args[1]);
        var idx = 2;
        for (var row = 0; row < 8; row++) {
            for (var col = 0; col < 8; col++) {
                var gx = xOff + col;
                var gy = yOff + row;
                if (gx < COLS && gy < ROWS && idx < args.length) {
                    ledState[gx][gy] = Math.floor(args[idx]);
                }
                idx++;
            }
        }
        mgraphics.redraw();
    }
}

// ---------------------------------------------------------------------------
//  Drawing
// ---------------------------------------------------------------------------
function paint() {
    var width  = mgraphics.size[0];
    var height = mgraphics.size[1];

    // Background — #030814 (codysherman.net --bg)
    mgraphics.set_source_rgba(0.012, 0.031, 0.078, 1.0);
    mgraphics.rectangle(0, 0, width, height);
    mgraphics.fill();

    // Draw cells
    for (var x = 0; x < COLS; x++) {
        for (var y = 0; y < ROWS; y++) {
            var cx = BORDER + x * (CELL + PAD);
            var cy = BORDER + y * (CELL + PAD);
            var bv = ledState[x][y];

            // Map brightness 0–15 to cyan glow (#00cfff)
            // matching codysherman.net palette
            var r, g, b;
            if (bv === 0) {
                r = 0.027; g = 0.063; b = 0.122;  // dark navy off-state (#07101f)
            } else {
                var t = bv / 15.0;
                // Cyan glow: #00cfff at full, white-hot at peak
                r = 0.0 + t * 0.05;               // stays near 0
                g = 0.06 + t * 0.75;              // 0.06 → 0.81
                b = 0.12 + t * 0.88;              // 0.12 → 1.0
                // High brightness pushes toward white
                if (t > 0.8) {
                    var w = (t - 0.8) / 0.2;
                    r += w * 0.6;
                    g += w * 0.19;
                }
            }

            // Rounded rectangle for each cell
            mgraphics.set_source_rgba(r, g, b, 1.0);
            roundedRect(cx, cy, CELL, CELL, 3);
            mgraphics.fill();
        }
    }
}

function roundedRect(x, y, w, h, radius) {
    mgraphics.move_to(x + radius, y);
    mgraphics.line_to(x + w - radius, y);
    mgraphics.arc(x + w - radius, y + radius, radius, -Math.PI / 2, 0);
    mgraphics.line_to(x + w, y + h - radius);
    mgraphics.arc(x + w - radius, y + h - radius, radius, 0, Math.PI / 2);
    mgraphics.line_to(x + radius, y + h);
    mgraphics.arc(x + radius, y + h - radius, radius, Math.PI / 2, Math.PI);
    mgraphics.line_to(x, y + radius);
    mgraphics.arc(x + radius, y + radius, radius, Math.PI, 3 * Math.PI / 2);
    mgraphics.close_path();
}

// ---------------------------------------------------------------------------
//  Mouse interaction — grid press
//
//  Two-button press: hold one cell, click another in the same column.
//  The distance between them sets the note length for that column.
//  Single click: activate/deactivate as before.
// ---------------------------------------------------------------------------
var lastPressCol = -1;
var lastPressRow = -1;

function onclick(x, y, button, mod1, shift, caps, opt, ctrl) {
    var col = Math.floor((x - BORDER) / (CELL + PAD));
    var row = Math.floor((y - BORDER) / (CELL + PAD));

    if (col >= 0 && col < COLS && row >= 0 && row < ROWS) {
        // Send key-down
        outlet(0, "key", col, row, 1);
        lastPressCol = col;
        lastPressRow = row;
    }
}

function onidleclick(x, y, button, mod1, shift, caps, opt, ctrl) {
    // Mouse released — send key-up for last pressed cell
    if (lastPressCol >= 0 && lastPressRow >= 0) {
        outlet(0, "key", lastPressCol, lastPressRow, 0);
        lastPressCol = -1;
        lastPressRow = -1;
    }
}

// Ensure mouse clicks are captured
function onidle(x, y, button, mod) { }

onclick.local = 1;  // capture clicks
