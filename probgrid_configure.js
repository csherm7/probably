// probgrid_configure.js
// Post-processing: patches the saved .maxpat/.amxd JSON with parameter
// attributes, presentation layout, and label objects.
//
// STEPS:
// 1. Run probgrid_builder.js first (creates objects + connections)
// 2. Delete builder js + button
// 3. SAVE THE PATCH (Cmd+S) — critical! The file must exist on disk.
// 4. Press N, type: js probgrid_configure.js
// 5. Press N, type: button
// 6. Connect button to js, lock (Cmd+E), click the button
// 7. When you see "Patching complete", CLOSE the device and REOPEN it
// 8. Delete this js + button, save again (Cmd+S)

inlets = 1;
outlets = 0;

// =========================================================================
//  Parameter definitions: varname → { ...attributes }
// =========================================================================
var PARAMS = {
	"play_toggle": {
		shortname: "Play", longname: "Play Toggle", type: 2, initial: 0
	},
	"root_note": {
		shortname: "Root", longname: "Root Note", type: 2,
		enums: ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"]
	},
	"scale_type": {
		shortname: "Scale", longname: "Scale Type", type: 2,
		enums: ["Major","Nat Minor","Harm Minor","Mel Minor","Dorian",
				"Phrygian","Lydian","Mixolydian","Locrian",
				"Pent Maj","Pent Min","Blues","Whole Tone","Chromatic"]
	},
	"octave": {
		shortname: "Oct", longname: "Octave", type: 1,
		mmin: 0, mmax: 8, initial: 3, unitstyle: 0
	},
	"midi_channel": {
		shortname: "Ch", longname: "MIDI Channel", type: 1,
		mmin: 1, mmax: 16, initial: 1, unitstyle: 0
	},
	"prob_timing": {
		shortname: "Timing", longname: "Prob Timing", type: 1,
		mmin: 0, mmax: 100, initial: 0, unitstyle: 5
	},
	"prob_note": {
		shortname: "NoteVar", longname: "Prob Note Var", type: 1,
		mmin: 0, mmax: 100, initial: 0, unitstyle: 5
	},
	"prob_incidental": {
		shortname: "Incdntl", longname: "Prob Incidental", type: 1,
		mmin: 0, mmax: 25, initial: 0, unitstyle: 5
	},
	"chromatic_toggle": {
		shortname: "Chr", longname: "Chromatic Toggle", type: 2, initial: 0
	},
	"prob_chromatic": {
		shortname: "Chroma", longname: "Prob Chromatic", type: 1,
		mmin: 0, mmax: 100, initial: 0, unitstyle: 5
	},
	"note_var_range": {
		shortname: "Range", longname: "Var Range", type: 1,
		mmin: 1, mmax: 16, initial: 16, unitstyle: 0
	},
	"velocity": {
		shortname: "Vel", longname: "Velocity", type: 1,
		mmin: 1, mmax: 127, initial: 100, unitstyle: 0
	},
	"note_length": {
		shortname: "Length", longname: "Note Length", type: 1,
		mmin: 10, mmax: 2000, initial: 250, unitstyle: 2, steps: 199
	},
	"inc_length": {
		shortname: "Inc Len", longname: "Incidental Length", type: 1,
		mmin: 10, mmax: 2000, initial: 120, unitstyle: 2, steps: 199
	},
	"length_sync": {
		shortname: "Sync", longname: "Length Sync", type: 2, initial: 1
	},
	"direction": {
		shortname: "Dir", longname: "Direction", type: 2, initial: 0
	},
	"clear_btn": {
		shortname: "Clear", longname: "Clear Grid", type: 2, initial: 0
	},
	"sim_mode": {
		shortname: "Sim", longname: "Sim Mode", type: 2, initial: 1
	},
	"extended_toggle": {
		shortname: "Ext", longname: "Extended Mode", type: 2, initial: 0
	}
};

// =========================================================================
//  Presentation layout: varname → [x, y, w, h]
// =========================================================================
var LAYOUT = {
	"play_toggle":       [5, 3, 22, 22],
	"direction":         [120, 5, 16, 16],
	"clear_btn":         [160, 5, 36, 15],
	"sim_mode":          [200, 5, 16, 16],
	"extended_toggle":   [245, 5, 16, 16],
	"root_note":         [5, 40, 55, 15],
	"scale_type":        [65, 40, 80, 15],
	"octave":            [150, 40, 36, 15],
	"midi_channel":      [190, 40, 36, 15],
	"prob_timing":       [240, 25, 41, 36],
	"prob_note":         [282, 25, 41, 36],
	"prob_incidental":   [324, 25, 41, 36],
	"chromatic_toggle":  [368, 44, 12, 12],
	"prob_chromatic":    [382, 25, 41, 36],
	"note_var_range":    [424, 25, 41, 36],
	"velocity":          [470, 25, 41, 36],
	"note_length":       [512, 25, 41, 36],
	"length_sync":       [555, 44, 12, 12],
	"inc_length":        [569, 25, 41, 36]
};

// =========================================================================
//  Label definitions: [id_suffix, text, x, y, w, h, fontsize, bold, r,g,b,a]
// =========================================================================
var LABELS = [
	["title",   "Probably",    30, 5,   80, 20, 13, 1, 1.0, 1.0, 1.0, 1.0],
	["dir",     "Up",         137, 6,   20, 14,  9, 0, 0.6, 0.6, 0.6, 1.0],
	["sim",     "Sim",        217, 6,   25, 14,  9, 0, 0.6, 0.6, 0.6, 1.0],
	["ext",     "Ext",        262, 6,   25, 14,  9, 0, 0.6, 0.6, 0.6, 1.0],
	["prob",    "PROBABILITY",240, 15, 190, 12,  8, 0, 0.45,0.45,0.45,1.0],
	["perf",    "PERFORMANCE",470, 15, 145, 12,  8, 0, 0.45,0.45,0.45,1.0],
	["status",  "",             5, 28, 230, 14,  9, 0, 0.5, 0.5, 0.5, 1.0]
];

// =========================================================================
//  Main
// =========================================================================
function bang() {
	var filepath = this.patcher.filepath;

	if (!filepath || filepath.length < 1) {
		post("\n*** ERROR: No file on disk. Save the patch first (Cmd+S), then click again. ***\n");
		return;
	}

	post("\n=== Patching Probably file ===\n");
	post("  File: " + filepath + "\n");

	// --- Read file ---
	var f = new File(filepath, "read", "TEXT");
	if (!f.isopen) {
		post("ERROR: Cannot open file for reading.\n");
		return;
	}
	var content = f.readstring(10000000);
	f.close();

	if (!content || content.length < 50) {
		post("ERROR: File appears empty or unreadable (got " + (content ? content.length : 0) + " chars).\n");
		return;
	}
	post("  Read " + content.length + " characters.\n");

	// --- Parse JSON ---
	var patch;
	try {
		patch = JSON.parse(content);
	} catch(e) {
		post("ERROR: JSON parse failed: " + e + "\n");
		return;
	}

	var boxes = patch.patcher.boxes;
	if (!boxes) {
		post("ERROR: No boxes array found in patcher.\n");
		return;
	}
	post("  Found " + boxes.length + " objects.\n");

	// --- Patch parameters + presentation on existing boxes ---
	var patched = 0;
	for (var i = 0; i < boxes.length; i++) {
		var box = boxes[i].box;
		if (!box || !box.varname) continue;
		var vn = box.varname;

		// Patch parameters
		if (PARAMS[vn]) {
			var cfg = PARAMS[vn];
			box.parameter_enable = 1;

			var valueof = {};
			valueof.parameter_shortname = cfg.shortname;
			valueof.parameter_longname = cfg.longname;
			valueof.parameter_type = cfg.type;
			if (cfg.mmin !== undefined) valueof.parameter_mmin = cfg.mmin;
			if (cfg.mmax !== undefined) valueof.parameter_mmax = cfg.mmax;
			if (cfg.initial !== undefined) {
				valueof.parameter_initial = [cfg.initial];
				valueof.parameter_initial_enable = 1;
			}
			if (cfg.unitstyle !== undefined) valueof.parameter_unitstyle = cfg.unitstyle;
			if (cfg.enums) valueof.parameter_enum = cfg.enums;
			if (cfg.steps !== undefined) valueof.parameter_steps = cfg.steps;

			box.saved_attribute_attributes = { "valueof": valueof };
			patched++;
		}

		// Patch presentation layout
		if (LAYOUT[vn]) {
			var rect = LAYOUT[vn];
			box.presentation = 1;
			box.presentation_rect = [rect[0], rect[1], rect[2], rect[3]];
		}

		// Special: jsui sim grid
		if (box.maxclass === "jsui") {
			box.presentation = 1;
			box.presentation_rect = [5, 65, 570, 100];
			box.filename = "probgrid_sim.js";
			// Also resize the patching rect
			if (box.patching_rect) {
				box.patching_rect[2] = 324;
				box.patching_rect[3] = 164;
			}
		}

		// Special: clear button mode
		if (vn === "clear_btn") {
			box.mode = 1;
			box.text = "Clear";
			box.texton = "Clear";
		}
	}
	post("  Patched " + patched + " parameters.\n");

	// --- Add label objects ---
	var nextId = 900;
	for (var j = 0; j < LABELS.length; j++) {
		var lb = LABELS[j];
		var labelBox = {
			"box": {
				"maxclass": "comment",
				"id": "obj-" + (nextId++),
				"varname": "label_" + lb[0],
				"text": lb[1],
				"numinlets": 1,
				"numoutlets": 0,
				"patching_rect": [30 + j * 100, 700, lb[4], lb[5]],
				"presentation": 1,
				"presentation_rect": [lb[2], lb[3], lb[4], lb[5]],
				"fontsize": lb[6],
				"fontface": lb[7] ? 1 : 0,
				"textcolor": [lb[8], lb[9], lb[10], lb[11]]
			}
		};
		boxes.push(labelBox);
	}
	post("  Added " + LABELS.length + " labels.\n");

	// --- Set patcher-level presentation mode ---
	patch.patcher.openinpresentation = 1;

	// --- Write file back ---
	var outStr = JSON.stringify(patch, null, "\t");
	var fw = new File(filepath, "write", "TEXT");
	if (!fw.isopen) {
		post("ERROR: Cannot open file for writing.\n");
		return;
	}
	fw.writestring(outStr);
	fw.close();

	post("  Wrote " + outStr.length + " characters.\n");
	post("\n=== Patching complete! ===\n");
	post("NOW: Close the device window and reopen it (click wrench icon again).\n");
	post("The parameters and layout will be applied.\n");
	post("Then delete this js + button and save (Cmd+S).\n");
}
