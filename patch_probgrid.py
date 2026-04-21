#!/usr/bin/env python3
"""
patch_probgrid.py — Patches a saved ProbGrid .maxpat/.amxd file with
parameter attributes, presentation layout, and label objects.

Run this AFTER probgrid_builder.js has created the patch and you've saved it.

Usage:
    python3 patch_probgrid.py <path_to_maxpat_file>

Example:
    python3 patch_probgrid.py ~/Desktop/ProbGrid.amxd
"""

import json
import sys
import os
import shutil

# =========================================================================
#  Parameter definitions: varname → attributes
# =========================================================================
PARAMS = {
    "play_toggle": {
        "shortname": "Play", "longname": "Play Toggle", "type": 2, "initial": 0
    },
    "root_note": {
        "shortname": "Root", "longname": "Root Note", "type": 2,
        "enums": ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"]
    },
    "scale_type": {
        "shortname": "Scale", "longname": "Scale Type", "type": 2,
        "enums": ["Major","Nat Minor","Harm Minor","Mel Minor","Dorian",
                  "Phrygian","Lydian","Mixolydian","Locrian",
                  "Pent Maj","Pent Min","Blues","Whole Tone","Chromatic"]
    },
    "octave": {
        "shortname": "Oct", "longname": "Octave", "type": 1,
        "mmin": 0, "mmax": 8, "initial": 3, "unitstyle": 0
    },
    "midi_channel": {
        "shortname": "Ch", "longname": "MIDI Channel", "type": 1,
        "mmin": 1, "mmax": 16, "initial": 1, "unitstyle": 0
    },
    "prob_timing": {
        "shortname": "Timing", "longname": "Prob Timing", "type": 1,
        "mmin": 0, "mmax": 100, "initial": 0, "unitstyle": 5
    },
    "prob_note": {
        "shortname": "Prob", "longname": "Note Var Prob", "type": 1,
        "mmin": 0, "mmax": 100, "initial": 0, "unitstyle": 5
    },
    "prob_incidental": {
        "shortname": "Prob", "longname": "Incidental Prob", "type": 1,
        "mmin": 0, "mmax": 25, "initial": 0, "unitstyle": 5
    },
    "chromatic_toggle": {
        "shortname": "Chr", "longname": "Chromatic Toggle", "type": 2, "initial": 0
    },
    "prob_chromatic": {
        "shortname": "Chroma", "longname": "Prob Chromatic", "type": 1,
        "mmin": 0, "mmax": 100, "initial": 0, "unitstyle": 5
    },
    "note_min_range": {
        "shortname": "Min", "longname": "Note Min Range", "type": 1,
        "mmin": 0, "mmax": 16, "initial": 0, "unitstyle": 0
    },
    "note_var_range": {
        "shortname": "Max", "longname": "Note Max Range", "type": 1,
        "mmin": 1, "mmax": 16, "initial": 16, "unitstyle": 0
    },
    "inc_var_range": {
        "shortname": "Max", "longname": "Inc Max Range", "type": 1,
        "mmin": 1, "mmax": 16, "initial": 16, "unitstyle": 0
    },
    "inc_note_var": {
        "shortname": "Note", "longname": "Inc Note Var", "type": 1,
        "mmin": 0, "mmax": 12, "initial": 0, "unitstyle": 0
    },
    "velocity": {
        "shortname": "Vel", "longname": "Velocity", "type": 1,
        "mmin": 1, "mmax": 127, "initial": 100, "unitstyle": 0
    },
    "note_length": {
        "shortname": "Length", "longname": "Note Length", "type": 0,
        "mmin": 10, "mmax": 2000, "initial": 250, "unitstyle": 2, "force_type": True
    },
    "inc_length": {
        "shortname": "Inc Len", "longname": "Incidental Length", "type": 0,
        "mmin": 10, "mmax": 2000, "initial": 120, "unitstyle": 2, "force_type": True
    },
    "length_sync": {
        "shortname": "Sync", "longname": "Length Sync", "type": 2, "initial": 1
    },
    "direction": {
        "shortname": "Dir", "longname": "Direction", "type": 2, "initial": 0
    },
    "bounce_toggle": {
        "shortname": "Bnc", "longname": "Bounce Mode", "type": 2, "initial": 0
    },
    "clear_btn": {
        "shortname": "Clear", "longname": "Clear Grid", "type": 2, "initial": 0
    },
    "sim_mode": {
        "shortname": "Sim", "longname": "Sim Mode", "type": 2, "initial": 1
    },
    "extended_toggle": {
        "shortname": "Ext", "longname": "Extended Mode", "type": 2, "initial": 0
    },
    # --- Swing ---
    "swing": {
        "shortname": "Swing", "longname": "Swing", "type": 1,
        "mmin": 0, "mmax": 100, "initial": 0, "unitstyle": 5
    },
    # --- Drift ---
    "drift_toggle": {
        "shortname": "Drift", "longname": "Drift On/Off", "type": 2, "initial": 0
    },
    "drift_rate": {
        "shortname": "Rate", "longname": "Drift Rate", "type": 1,
        "mmin": 1, "mmax": 100, "initial": 10, "unitstyle": 5
    },
    # --- Scenes ---
    "scene_select": {
        "shortname": "Scene", "longname": "Scene Select", "type": 1,
        "mmin": 0, "mmax": 7, "initial": 0, "unitstyle": 0
    },
    "scene_save_btn": {
        "shortname": "Save", "longname": "Scene Save", "type": 2, "initial": 0
    },
    "scene_load_btn": {
        "shortname": "Load", "longname": "Scene Load", "type": 2, "initial": 0
    },
    # --- MIDI CC ---
    "cc_toggle": {
        "shortname": "CC", "longname": "CC On/Off", "type": 2, "initial": 0
    },
    "cc_number": {
        "shortname": "CC#", "longname": "CC Number", "type": 1,
        "mmin": 0, "mmax": 127, "initial": 1, "unitstyle": 0
    },
    "cc_source": {
        "shortname": "Source", "longname": "CC Source", "type": 2,
        "enums": ["Activity", "Prob Mix", "Phase"]
    },
    # --- Plasma / Burst ---
    "burst_toggle": {
        "shortname": "Burst", "longname": "Burst On/Off", "type": 2, "initial": 0
    },
    "burst_amount": {
        "shortname": "Amount", "longname": "Burst Amount", "type": 1,
        "mmin": 0, "mmax": 100, "initial": 0, "unitstyle": 5
    },
    "burst_chord": {
        "shortname": "Chord", "longname": "Burst Chord", "type": 2,
        "enums": ["Off", "3rds", "5ths", "Triad", "7th", "Add9", "Sus4", "Power"]
    },
    "vel_spread": {
        "shortname": "Spread", "longname": "Vel Spread", "type": 1,
        "mmin": 0, "mmax": 64, "initial": 0, "unitstyle": 0
    },
    "purge_btn": {
        "shortname": "Purge", "longname": "Purge", "type": 2, "initial": 0
    },
    "clock_div": {
        "shortname": "Clock", "longname": "Clock Division", "type": 2,
        "enums": ["1/32", "1/16", "1/8", "1/4", "1/2", "1 bar"]
    },
    # --- Distribution Presets ---
    "dist_preset": {
        "shortname": "Dist", "longname": "Distribution Preset", "type": 2,
        "enums": [
            "Manual",
            "Std Normal", "Central Limit", "Maxwell-Boltz", "Thermal Noise", "Error Func",
            "Radioactive", "Geiger Count", "Shot Noise", "Cosmic Ray", "Pois Clumping",
            "Superposn", "Tunneling", "Double Slit", "Entangled", "Uncertainty",
            "Diffusion", "Levy Flight", "Osmosis", "Langevin", "Percolation",
            "Tokamak", "Solar Flare", "Stellarator", "Plasma Pinch", "Ignition"
        ]
    },
    "dist_chromatic": {
        "shortname": "Chr", "longname": "Chromatic Preset", "type": 2, "initial": 0
    },
    # --- Incidental range controls ---
    "inc_min_range": {
        "shortname": "Min", "longname": "Inc Min Range", "type": 1,
        "mmin": 0, "mmax": 16, "initial": 0, "unitstyle": 0
    },
    "inc_range_prob": {
        "shortname": "Prob", "longname": "Inc Range Prob", "type": 1,
        "mmin": 0, "mmax": 100, "initial": 100, "unitstyle": 5
    },
}

# =========================================================================
#  Presentation layout: varname → [x, y, w, h]
# =========================================================================
LAYOUT = {
    # ── TOP BAR (y=4) ─────────────────────────────────────────────
    "play_toggle":       [6, 4, 22, 22],
    "direction":         [118, 6, 16, 16],
    "bounce_toggle":     [148, 6, 16, 16],
    "sim_mode":          [196, 6, 16, 16],
    "extended_toggle":   [240, 6, 16, 16],
    "clear_btn":         [284, 6, 38, 15],

    # ── DISTRIBUTION PRESET (top bar right) ─────────────────────────
    "dist_preset":       [340, 6, 78, 15],
    "dist_chromatic":    [422, 6, 16, 16],

    # ── KEY (y=42, row 1 left) ────────────────────────────────────
    "root_note":         [6, 42, 50, 15],
    "scale_type":        [60, 42, 78, 15],
    "octave":            [142, 42, 34, 15],
    "midi_channel":      [180, 42, 34, 15],

    # ── ROW 1: TIMING (x=222) ───────────────────────────────────
    "prob_timing":       [222, 38, 38, 48],

    # ── ROW 1: NOTE VAR (x=266) — prob + min/max range ─────────
    "prob_note":         [266, 38, 38, 48],
    "note_min_range":    [306, 38, 38, 48],
    "note_var_range":    [346, 38, 38, 48],

    # ── ROW 1: INCIDENTAL (x=392) — prob + min/max/note/prob ───
    "prob_incidental":   [392, 38, 38, 48],
    "inc_min_range":     [432, 38, 38, 48],
    "inc_var_range":     [472, 38, 38, 48],
    "inc_note_var":      [512, 38, 38, 48],
    "inc_range_prob":    [552, 38, 38, 48],

    # ── ROW 1: CHROMATIC (x=598) ────────────────────────────────
    "chromatic_toggle":  [598, 56, 12, 12],
    "prob_chromatic":    [614, 38, 38, 48],

    # ── RIGHT OF GRID, ROW A: PERFORMANCE + GROOVE + MIDI CC ───
    "velocity":          [214, 92, 38, 48],
    "note_length":       [254, 92, 38, 48],
    "length_sync":       [295, 110, 12, 12],
    "inc_length":        [310, 92, 38, 48],

    "swing":             [356, 92, 38, 48],
    "drift_toggle":      [397, 110, 12, 12],
    "drift_rate":        [412, 92, 38, 48],

    "cc_toggle":         [458, 110, 12, 12],
    "cc_number":         [474, 92, 38, 48],
    "cc_source":         [516, 96, 68, 15],

    # ── ROW A: CLOCK ──────────────────────────────────────────
    "clock_div":         [590, 96, 56, 15],

    # ── RIGHT OF GRID, ROW B: PLASMA / BURST ──────────────────
    "burst_toggle":      [496, 140, 12, 12],
    "burst_amount":      [512, 122, 38, 48],
    "burst_chord":       [554, 130, 60, 15],
    "vel_spread":        [618, 122, 38, 48],
    "purge_btn":         [565, 148, 38, 15],

    # ── RIGHT OF GRID, ROW B: SCENE ────────────────────────────
    "scene_select":      [214, 148, 36, 15],
    "scene_save_btn":    [254, 148, 36, 15],
    "scene_load_btn":    [294, 148, 36, 15],
}

# =========================================================================
#  Label definitions
# =========================================================================
LABELS = [
    # ── Color palette from codysherman.net ──
    # --cyan:    #00cfff → [0.0, 0.81, 1.0, α]
    # --muted:   #4a7a96 → [0.29, 0.478, 0.588, α]
    # --text:    #c8e4f0 → [0.784, 0.894, 0.941, α]

    # ── Title & top bar labels ──
    {"id": "obj-900", "varname": "label_title", "text": "Probably",
     "rect": [32, 5, 90, 20], "fontsize": 13, "fontface": 1,
     "textcolor": [0.784, 0.894, 0.941, 1.0]},
    {"id": "obj-901", "varname": "label_dir", "text": "Up",
     "rect": [135, 7, 20, 14], "fontsize": 9, "fontface": 0,
     "textcolor": [0.29, 0.478, 0.588, 1.0]},
    {"id": "obj-950", "varname": "label_bnc", "text": "Bnc",
     "rect": [165, 7, 25, 14], "fontsize": 9, "fontface": 0,
     "textcolor": [0.29, 0.478, 0.588, 1.0]},
    {"id": "obj-902", "varname": "label_sim", "text": "Sim",
     "rect": [213, 7, 25, 14], "fontsize": 9, "fontface": 0,
     "textcolor": [0.29, 0.478, 0.588, 1.0]},
    {"id": "obj-903", "varname": "label_ext", "text": "Ext",
     "rect": [257, 7, 25, 14], "fontsize": 9, "fontface": 0,
     "textcolor": [0.29, 0.478, 0.588, 1.0]},

    {"id": "obj-970", "varname": "label_chr", "text": "Chr",
     "rect": [439, 7, 25, 14], "fontsize": 9, "fontface": 0,
     "textcolor": [0.29, 0.478, 0.588, 1.0]},

    # ── Status line ──
    {"id": "obj-906", "varname": "label_status", "text": "",
     "rect": [6, 26, 200, 14], "fontsize": 9, "fontface": 0,
     "textcolor": [0.0, 0.81, 1.0, 0.45]},

    # ── Row 1 section headers — cyan at low opacity ──
    {"id": "obj-904", "varname": "label_timing", "text": "TIMING",
     "rect": [222, 28, 40, 10], "fontsize": 7, "fontface": 0,
     "textcolor": [0.0, 0.81, 1.0, 0.4]},
    {"id": "obj-910", "varname": "label_note_var", "text": "NOTE VAR",
     "rect": [266, 28, 120, 10], "fontsize": 7, "fontface": 0,
     "textcolor": [0.0, 0.81, 1.0, 0.4]},
    {"id": "obj-911b", "varname": "label_inc", "text": "INCIDENTAL",
     "rect": [392, 28, 160, 10], "fontsize": 7, "fontface": 0,
     "textcolor": [0.0, 0.81, 1.0, 0.4]},

    # ── Right-of-grid row A headers ──
    {"id": "obj-905", "varname": "label_perf", "text": "PERFORMANCE",
     "rect": [214, 82, 100, 10], "fontsize": 7, "fontface": 0,
     "textcolor": [0.0, 0.81, 1.0, 0.4]},
    {"id": "obj-907", "varname": "label_groove", "text": "GROOVE",
     "rect": [356, 82, 60, 10], "fontsize": 7, "fontface": 0,
     "textcolor": [0.0, 0.81, 1.0, 0.4]},
    {"id": "obj-909", "varname": "label_cc", "text": "MIDI CC",
     "rect": [458, 82, 60, 10], "fontsize": 7, "fontface": 0,
     "textcolor": [0.0, 0.81, 1.0, 0.4]},
    {"id": "obj-913", "varname": "label_clock", "text": "CLOCK",
     "rect": [590, 82, 50, 14], "fontsize": 7, "fontface": 0,
     "textcolor": [0.0, 0.81, 1.0, 0.4]},
    {"id": "obj-912", "varname": "label_plasma", "text": "PLASMA",
     "rect": [516, 113, 60, 14], "fontsize": 7, "fontface": 0,
     "textcolor": [0.0, 0.81, 1.0, 0.4]},

    # ── Right-of-grid row B headers ──
    {"id": "obj-908", "varname": "label_scene", "text": "SCENE",
     "rect": [214, 138, 55, 10], "fontsize": 7, "fontface": 0,
     "textcolor": [0.0, 0.81, 1.0, 0.4]},
]

# ── Annotations for Live's info panel (hover descriptions) ──────────
ANNOTATIONS = {
    # Top bar
    "play_toggle":       "Start/stop the sequencer. When off, no notes are sent.",
    "direction":         "Toggle note travel direction: down (off) or up (on).",
    "bounce_toggle":     "Bounce mode: notes travel down then back up, firing twice per cycle.",
    "clear_btn":         "Clear all active notes from the grid.",
    "sim_mode":          "Enable the on-screen simulation grid for use without hardware.",
    "extended_toggle":   "Extended mode: maps all 16 columns across multiple octaves of the scale.",
    "dist_preset":       "Probability distribution preset: sets all probability knobs to values inspired by Gaussian, Poisson, Quantum, or Brownian physics.",
    "dist_chromatic":    "When enabled, distribution presets also activate chromatic mode for out-of-scale notes.",

    # Key section
    "root_note":         "Root note of the scale (C through B). All grid columns are mapped relative to this.",
    "scale_type":        "Scale type used to map grid columns to MIDI notes.",
    "octave":            "Base octave for MIDI output (0–8). Column notes start from this octave.",
    "midi_channel":      "MIDI channel for note output (1–16).",

    # Probability section
    "prob_timing":       "Probability of shifting note timing earlier or later on each tick (0–100%).",
    "prob_note":         "Probability of varying the pitch of active notes by scale degrees (0–100%).",
    "prob_incidental":   "Probability of firing extra incidental notes on inactive columns (0–100%).",
    "prob_chromatic":    "Probability of incidental notes using chromatic pitches outside the scale (0–100%).",
    "chromatic_toggle":  "Enable chromatic probability for incidental notes.",

    # Note section
    "note_min_range":    "Minimum column distance for note variation — notes closer than this won't be substituted (0–16).",
    "note_var_range":    "Maximum column distance for note variation — notes farther than this won't be substituted (1–16).",
    "velocity":          "Base MIDI velocity for all notes (1–127).",
    "note_length":       "Duration of each note in milliseconds.",
    "length_sync":       "Sync note length to row position — higher rows play shorter notes.",

    # Incidental section
    "inc_length":        "Duration of incidental notes in milliseconds.",
    "inc_var_range":     "Maximum velocity variation for incidental notes (0–127).",
    "inc_note_var":      "Maximum scale-degree variation for incidental note pitch (0–12).",

    "inc_min_range":     "Minimum column distance (semitones) from active notes for incidental notes to fire (0–16).",
    "inc_range_prob":    "Probability that an incidental note inside the valid range actually plays (0–100%).",

    # Groove section
    "swing":             "Swing amount — offsets every other tick for a shuffle feel (0–100%).",
    "drift_toggle":      "Enable drift: active notes slowly wander to nearby rows over time.",
    "drift_rate":        "How often drift occurs — higher values mean more frequent movement (0–100%).",

    # Scene section
    "scene_select":      "Select a scene slot (1–8) to save or load a grid pattern.",
    "scene_save_btn":    "Save the current grid pattern to the selected scene slot.",
    "scene_load_btn":    "Load a grid pattern from the selected scene slot.",

    # MIDI CC section
    "cc_toggle":         "Enable MIDI CC output alongside note data.",
    "cc_number":         "MIDI CC number to send (0–127).",
    "cc_source":         "Source for CC values: column position, row position, velocity, or probability.",

    # Plasma / Burst section
    "burst_toggle":      "Enable burst mode: firing a note temporarily boosts incidental probability, creating cascading energy.",
    "burst_amount":      "How much incidental probability is boosted when a note fires during burst mode (0–100%).",
    "burst_chord":       "Lock burst incidentals to chord tones: Off, 3rds, 5ths, Triad, 7th, Add9, Sus4, or Power chords.",
    "vel_spread":        "Random velocity variation applied to each note — 0 = fixed, higher = more dynamic range (0–64).",
    "purge_btn":         "Purge: fires potential incidentals in sequence from range edges inward, then silences all incidentals for 5 seconds.",
    "clock_div":         "Clock division: sets the base tick rate. 1/32 = fastest (default), 1/16, 1/8, 1/4, 1/2, or 1 bar = slowest.",
}


def build_valueof(cfg):
    """Build the saved_attribute_attributes.valueof dict for a parameter."""
    v = {
        "parameter_shortname": cfg["shortname"],
        "parameter_longname": cfg["longname"],
        "parameter_type": cfg["type"],
    }
    if "mmin" in cfg:
        v["parameter_mmin"] = float(cfg["mmin"])
    if "mmax" in cfg:
        v["parameter_mmax"] = float(cfg["mmax"])
    if "initial" in cfg:
        v["parameter_initial"] = [cfg["initial"]]
        v["parameter_initial_enable"] = 1
    if "unitstyle" in cfg:
        v["parameter_unitstyle"] = cfg["unitstyle"]
    if "enums" in cfg:
        v["parameter_enum"] = cfg["enums"]
    if "steps" in cfg:
        v["parameter_steps"] = cfg["steps"]
    return v


def make_label_box(label, idx):
    """Create a comment box dict for a label."""
    return {
        "box": {
            "maxclass": "comment",
            "id": label["id"],
            "varname": label["varname"],
            "text": label["text"],
            "numinlets": 1,
            "numoutlets": 0,
            "patching_rect": [30.0 + idx * 100, 700.0, float(label["rect"][2]), float(label["rect"][3])],
            "presentation": 1,
            "presentation_rect": [float(x) for x in label["rect"]],
            "fontsize": label["fontsize"],
            "fontface": label["fontface"],
            "textcolor": label["textcolor"],
        }
    }


def patch_file(filepath):
    import struct

    # Backup
    backup = filepath + ".backup"
    shutil.copy2(filepath, backup)
    print(f"  Backup saved to: {backup}")

    # Read raw bytes
    with open(filepath, "rb") as f:
        raw = f.read()

    # Detect format: .amxd has binary "ampf" header, .maxpat is plain JSON
    is_amxd = raw[:4] == b"ampf"
    header = b""
    json_str = ""

    if is_amxd:
        # Find "ptch" marker
        ptch_idx = raw.find(b"ptch")
        if ptch_idx < 0:
            print("ERROR: Could not find 'ptch' marker in .amxd file.")
            return
        json_len = struct.unpack_from("<I", raw, ptch_idx + 4)[0]
        json_start = ptch_idx + 8
        header = raw[:json_start]  # everything before the JSON
        json_str = raw[json_start:json_start + json_len].decode("utf-8").rstrip("\x00")
        print(f"  .amxd format: {len(header)}-byte header + {json_len}-byte JSON")
    else:
        json_str = raw.decode("utf-8")
        print(f"  .maxpat format: plain JSON ({len(json_str)} bytes)")

    patch = json.loads(json_str)

    boxes = patch["patcher"]["boxes"]
    lines = patch["patcher"].setdefault("lines", [])
    print(f"  Found {len(boxes)} objects")

    # ── Device background color — #030814 (codysherman.net --bg) ──
    dark_bg = [0.012, 0.031, 0.078, 1.0]
    patch["patcher"]["locked_bgcolor"] = dark_bg
    patch["patcher"]["editing_bgcolor"] = dark_bg
    print("  Set device background to #030814")

    # ── Fix duplicate IDs ──────────────────────────────────────────
    from collections import Counter
    all_ids = [e.get("box", {}).get("id", "") for e in boxes if e.get("box", {}).get("id", "")]
    id_counts = Counter(all_ids)
    dupes = {k for k, v in id_counts.items() if v > 1}
    if dupes:
        max_id = 0
        for entry in boxes:
            bid = entry.get("box", {}).get("id", "")
            if bid.startswith("obj-"):
                try:
                    max_id = max(max_id, int(bid.split("-")[1]))
                except ValueError:
                    pass
        next_fix_id = max_id + 1

        for dup_id in dupes:
            seen_first = False
            for entry in boxes:
                box = entry.get("box", {})
                if box.get("id") == dup_id:
                    if not seen_first:
                        seen_first = True
                        continue
                    new_id = f"obj-{next_fix_id}"
                    box["id"] = new_id
                    # Don't update connections — rewiring/wiring code finds
                    # objects by varname/maxclass and creates correct connections
                    print(f"  Fixed duplicate ID: {dup_id} -> {new_id} ({box.get('varname', box.get('name', ''))})")
                    next_fix_id += 1

    # Expected maxclass for each varname — fix if builder created wrong type
    EXPECTED_CLASS = {
        "root_note": "live.menu", "scale_type": "live.menu",
        "octave": "live.numbox", "midi_channel": "live.numbox",
        "prob_timing": "live.dial", "prob_note": "live.dial",
        "prob_incidental": "live.dial", "prob_chromatic": "live.dial",
        "note_min_range": "live.dial", "note_var_range": "live.dial",
        "inc_var_range": "live.dial", "inc_note_var": "live.dial", "velocity": "live.dial",
        "note_length": "live.dial", "inc_length": "live.dial",
        "play_toggle": "live.toggle", "direction": "live.toggle", "bounce_toggle": "live.toggle",
        "chromatic_toggle": "live.toggle", "sim_mode": "live.toggle",
        "extended_toggle": "live.toggle", "length_sync": "live.toggle",
        "clear_btn": "live.text",
        "swing": "live.dial", "drift_toggle": "live.toggle", "drift_rate": "live.dial",
        "scene_select": "live.numbox", "scene_save_btn": "live.text", "scene_load_btn": "live.text",
        "cc_toggle": "live.toggle", "cc_number": "live.dial", "cc_source": "live.menu",
        "burst_toggle": "live.toggle", "burst_amount": "live.dial",
        "burst_chord": "live.menu", "vel_spread": "live.dial", "purge_btn": "live.text",
        "clock_div": "live.menu",
        "dist_preset": "live.menu", "dist_chromatic": "live.toggle",
        "inc_min_range": "live.dial", "inc_range_prob": "live.dial",
    }
    OUTLET_INFO = {
        "live.menu":    {"numinlets": 1, "numoutlets": 3, "outlettype": ["", "", "float"]},
        "live.dial":    {"numinlets": 1, "numoutlets": 2, "outlettype": ["", "float"]},
        "live.numbox":  {"numinlets": 1, "numoutlets": 2, "outlettype": ["", "float"]},
        "live.toggle":  {"numinlets": 1, "numoutlets": 1, "outlettype": [""]},
        "live.text":    {"numinlets": 1, "numoutlets": 3, "outlettype": ["", "", ""]},
    }

    for entry in boxes:
        box = entry.get("box", {})
        vn = box.get("varname", "")
        if vn in EXPECTED_CLASS and box.get("maxclass") != EXPECTED_CLASS[vn]:
            old = box["maxclass"]
            new = EXPECTED_CLASS[vn]
            box["maxclass"] = new
            box.update(OUTLET_INFO.get(new, {}))
            print(f"  Fixed {vn}: {old} -> {new}")

    # ── CREATE missing objects directly in the JSON ──────────────────
    existing_varnames = {entry.get("box", {}).get("varname", "") for entry in boxes}
    # Find max existing obj ID to avoid collisions
    max_existing_id = 0
    for entry in boxes:
        bid = entry.get("box", {}).get("id", "")
        if bid.startswith("obj-"):
            try:
                n = int(bid.split("-")[1])
                if n > max_existing_id:
                    max_existing_id = n
            except ValueError:
                pass
    obj_counter = max(max_existing_id + 1, 800)
    created = 0

    # Patching coordinates for new objects (just need to be somewhere in the patcher)
    create_y = 700  # put them all at the bottom of the patcher
    create_x = 50

    for vn, expected_class in EXPECTED_CLASS.items():
        if vn not in existing_varnames and vn in PARAMS:
            outlet_info = OUTLET_INFO.get(expected_class, {})
            new_box = {
                "box": {
                    "maxclass": expected_class,
                    "varname": vn,
                    "id": f"obj-{obj_counter}",
                    "numinlets": outlet_info.get("numinlets", 1),
                    "numoutlets": outlet_info.get("numoutlets", 1),
                    "outlettype": outlet_info.get("outlettype", [""]),
                    "patching_rect": [float(create_x), float(create_y), 50.0, 20.0],
                    "parameter_enable": 1,
                }
            }
            boxes.append(new_box)
            obj_counter += 1
            create_x += 80
            if create_x > 1200:
                create_x = 50
                create_y += 60
            created += 1
            print(f"  Created missing object: {vn} ({expected_class})")

    if created:
        print(f"  Created {created} missing objects")

    # ── Ensure serialosc.maxpat bpatcher exists ──────────────────────
    has_serialosc = False
    for entry in boxes:
        box = entry.get("box", {})
        if box.get("maxclass") == "bpatcher" and box.get("name") == "serialosc.maxpat":
            has_serialosc = True
            # Ensure presentation settings are correct
            box["presentation"] = 1
            box["presentation_rect"] = [470.0, 4.0, 210.0, 22.0]
            box["args"] = ["/probably", 1]
            print("  serialosc.maxpat bpatcher found — updated presentation")
            break

    if not has_serialosc:
        serialosc_box = {
            "box": {
                "maxclass": "bpatcher",
                "name": "serialosc.maxpat",
                "args": ["/probably", 1],
                "id": f"obj-{obj_counter}",
                "varname": "serialosc_bp",
                "numinlets": 2,
                "numoutlets": 4,
                "outlettype": ["", "int", "", ""],
                "patching_rect": [900.0, 340.0, 216.0, 32.0],
                "presentation": 1,
                "presentation_rect": [470.0, 4.0, 210.0, 22.0],
                "bgmode": 0,
                "border": 0,
                "clickthrough": 0,
                "enablehscroll": 0,
                "enablevscroll": 0,
                "lockeddragscroll": 0,
                "offset": [0.0, 0.0],
                "viewvisibility": 1,
            }
        }
        boxes.append(serialosc_box)
        obj_counter += 1
        print("  Created serialosc.maxpat bpatcher")

    # ── Rewire connections for serialosc bpatcher ───────────────────
    # Find IDs of key objects
    id_map = {}  # varname/role -> id
    udp_send_id = None
    udp_recv_id = None
    route_key_id = None
    serialosc_id = None
    engine_id = None

    for entry in boxes:
        box = entry.get("box", {})
        bid = box.get("id", "")
        mc = box.get("maxclass", "")
        text = str(box.get("text", ""))
        vn = box.get("varname", "")
        name = box.get("name", "")

        if mc == "bpatcher" and name == "serialosc.maxpat":
            serialosc_id = bid
        if "udpsend" in text:
            udp_send_id = bid
        if "udpreceive" in text:
            udp_recv_id = bid
        if "route" in text and "grid/key" in text:
            route_key_id = bid
        if "probgrid_engine" in text:
            engine_id = bid

    print(f"  IDs: serialosc={serialosc_id}, udpsend={udp_send_id}, "
          f"udprecv={udp_recv_id}, route={route_key_id}, engine={engine_id}")

    if serialosc_id:
        lines = patch["patcher"].get("lines", [])

        # Rewire: any connection TO udpsend → redirect to serialosc inlet 0
        if udp_send_id:
            for line in lines:
                pl = line.get("patchline", {})
                dst = pl.get("destination", [])
                if dst and dst[0] == udp_send_id:
                    dst[0] = serialosc_id
                    dst[1] = 0  # inlet 0

        # Rewire: any connection FROM udpreceive → redirect from serialosc outlet 0
        if udp_recv_id:
            for line in lines:
                pl = line.get("patchline", {})
                src = pl.get("source", [])
                if src and src[0] == udp_recv_id:
                    src[0] = serialosc_id
                    src[1] = 0  # outlet 0

        # Update the route object: remove /serialosc/device (bpatcher handles it)
        for entry in boxes:
            box = entry.get("box", {})
            if box.get("id") == route_key_id:
                box["text"] = "route /probably/grid/key"
                # Remove the second outlet connection (was for /serialosc/device)
                break

        # Update ALL object text fields: /probgrid → /probably (handles LED prepends etc.)
        for entry in boxes:
            box = entry.get("box", {})
            text = str(box.get("text", ""))
            if "/probgrid" in text:
                box["text"] = text.replace("/probgrid", "/probably")
                print(f"    Updated text: {text} -> {box['text']}")

        # Remove connections that referenced the /serialosc/device outlet (outlet 1 of route)
        lines[:] = [
            line for line in lines
            if not (line.get("patchline", {}).get("source", [None, None])[0] == route_key_id
                    and line.get("patchline", {}).get("source", [None, None])[1] == 1)
        ]

        # Remove old UDP objects from boxes
        boxes[:] = [
            entry for entry in boxes
            if entry.get("box", {}).get("id") not in (udp_send_id, udp_recv_id)
        ]
        # Also remove the old serialosc list message and related init objects
        boxes[:] = [
            entry for entry in boxes
            if not any(kw in str(entry.get("box", {}).get("text", ""))
                       for kw in ["/serialosc/list", "prepend serialosc_device"])
        ]

        # Clean up orphaned connections (referencing removed objects)
        remaining_ids = {entry.get("box", {}).get("id") for entry in boxes}
        lines[:] = [
            line for line in lines
            if (line.get("patchline", {}).get("source", [None])[0] in remaining_ids
                and line.get("patchline", {}).get("destination", [None])[0] in remaining_ids)
        ]

        print("  Rewired connections: UDP → serialosc bpatcher")

    # ── Create prepend objects + connections for new controls ──────────
    # These controls were added by the Python patcher but have no routing
    # to the engine. We need: UI → prepend <msg> → engine (inlet 0)
    lines = patch["patcher"].get("lines", [])

    # Find the highest existing obj ID to avoid collisions
    max_obj_id = 0
    for entry in boxes:
        bid = entry.get("box", {}).get("id", "")
        if bid.startswith("obj-"):
            try:
                n = int(bid.split("-")[1])
                if n > max_obj_id:
                    max_obj_id = n
            except ValueError:
                pass
    next_id = max(max_obj_id + 1, 920)

    # Re-find engine_id in case it wasn't found earlier
    if not engine_id:
        for entry in boxes:
            box = entry.get("box", {})
            if "probgrid_engine" in str(box.get("text", "")):
                engine_id = box.get("id")
                break

    if engine_id:
        # Check which prepend messages already exist
        existing_prepends = {}  # message_name -> obj_id
        for entry in boxes:
            box = entry.get("box", {})
            t = str(box.get("text", ""))
            if t.startswith("prepend "):
                msg = t[len("prepend "):]
                existing_prepends[msg] = box.get("id")

        # Build varname→id map for UI objects
        ui_id_map = {}
        for entry in boxes:
            box = entry.get("box", {})
            vn = box.get("varname", "")
            if vn:
                ui_id_map[vn] = box.get("id")

        # Simple controls: UI outlet 0 → prepend <msg> → engine inlet 0
        SIMPLE_WIRING = {
            # varname: engine_message_name
            "inc_var_range": "inc_var_range",
            "inc_note_var": "inc_note_var",
            "bounce_toggle": "bounce_toggle",
            "swing": "swing",
            "drift_toggle": "drift_toggle",
            "drift_rate": "drift_rate",
            "cc_toggle": "cc_toggle",
            "cc_number": "cc_number",
            "cc_source": "cc_source",
            "burst_toggle": "burst_toggle",
            "burst_amount": "burst_amount",
            "burst_chord": "burst_chord",
            "vel_spread": "vel_spread",
            "dist_preset": "dist_preset",
            "dist_chromatic": "dist_chromatic",
            "note_min_range": "note_min_range",
            "inc_min_range": "inc_min_range",
            "inc_range_prob": "inc_range_prob",
            "clock_div": "clock_div",
        }

        prep_x = 50
        prep_y = 800
        new_connections = []

        for varname, msg_name in SIMPLE_WIRING.items():
            ui_obj_id = ui_id_map.get(varname)
            if not ui_obj_id:
                print(f"  WARNING: UI object {varname} not found, skipping wiring")
                continue

            if msg_name in existing_prepends:
                # Prepend exists, just ensure connections exist
                prep_id = existing_prepends[msg_name]
            else:
                # Create prepend object
                prep_id = f"obj-{next_id}"
                boxes.append({
                    "box": {
                        "maxclass": "newobj",
                        "text": f"prepend {msg_name}",
                        "id": prep_id,
                        "numinlets": 1,
                        "numoutlets": 1,
                        "outlettype": [""],
                        "patching_rect": [float(prep_x), float(prep_y), 120.0, 22.0],
                    }
                })
                next_id += 1
                prep_x += 140
                if prep_x > 1200:
                    prep_x = 50
                    prep_y += 40
                print(f"  Created prepend {msg_name} ({prep_id})")

            # Connection: UI → prepend
            new_connections.append({
                "patchline": {
                    "source": [ui_obj_id, 0],
                    "destination": [prep_id, 0],
                }
            })
            # Connection: prepend → engine
            new_connections.append({
                "patchline": {
                    "source": [prep_id, 0],
                    "destination": [engine_id, 0],
                }
            })

        # Scene routing: scene_save_btn/scene_load_btn need int objects
        # so bang from button triggers output of stored scene number
        # scene_select → int (inlet 1, stores value)
        # button bang → int (inlet 0, triggers) → prepend scene_save/load → engine
        scene_sel_id = ui_id_map.get("scene_select")
        save_btn_id = ui_id_map.get("scene_save_btn")
        load_btn_id = ui_id_map.get("scene_load_btn")

        if scene_sel_id and save_btn_id and load_btn_id:
            # Find existing int objects wired for scene routing, or create them
            # Look for i objects connected to scene_select on inlet 1
            int_save_id = None
            int_load_id = None
            i_obj_ids = [e.get("box", {}).get("id") for e in boxes
                         if e.get("box", {}).get("text") == "i"
                         and e.get("box", {}).get("maxclass") == "newobj"]
            for line in lines:
                pl = line.get("patchline", {})
                src = pl.get("source", [])
                dst = pl.get("destination", [])
                if src and dst and src[0] == scene_sel_id and dst[1] == 1 and dst[0] in i_obj_ids:
                    # This i object receives scene_select — check if it's wired to save or load prepend
                    for line2 in lines:
                        pl2 = line2.get("patchline", {})
                        s2 = pl2.get("source", [])
                        d2 = pl2.get("destination", [])
                        if s2 and s2[0] == dst[0]:
                            # Check what it connects to
                            for e2 in boxes:
                                b2 = e2.get("box", {})
                                if b2.get("id") == d2[0]:
                                    if "scene_save" in str(b2.get("text", "")):
                                        int_save_id = dst[0]
                                    elif "scene_load" in str(b2.get("text", "")):
                                        int_load_id = dst[0]

            if not int_save_id:
                int_save_id = f"obj-{next_id}"
                boxes.append({
                    "box": {
                        "maxclass": "newobj",
                        "text": "i",
                        "id": int_save_id,
                        "numinlets": 2,
                        "numoutlets": 1,
                        "outlettype": ["int"],
                        "patching_rect": [float(prep_x), float(prep_y), 30.0, 22.0],
                    }
                })
                next_id += 1
                prep_x += 50
                print(f"  Created int object for scene save ({int_save_id})")
            else:
                print(f"  Found existing int object for scene save ({int_save_id})")

            if not int_load_id:
                int_load_id = f"obj-{next_id}"
                boxes.append({
                    "box": {
                        "maxclass": "newobj",
                        "text": "i",
                        "id": int_load_id,
                        "numinlets": 2,
                        "numoutlets": 1,
                        "outlettype": ["int"],
                        "patching_rect": [float(prep_x), float(prep_y), 30.0, 22.0],
                    }
                })
                next_id += 1
                prep_x += 50
                print(f"  Created int object for scene load ({int_load_id})")
            else:
                print(f"  Found existing int object for scene load ({int_load_id})")

            # Create prepend objects for scene_save and scene_load
            prep_save_id = f"obj-{next_id}"
            if "scene_save" not in existing_prepends:
                boxes.append({
                    "box": {
                        "maxclass": "newobj",
                        "text": "prepend scene_save",
                        "id": prep_save_id,
                        "numinlets": 1,
                        "numoutlets": 1,
                        "outlettype": [""],
                        "patching_rect": [float(prep_x), float(prep_y), 120.0, 22.0],
                    }
                })
                next_id += 1
                prep_x += 140
                print(f"  Created prepend scene_save ({prep_save_id})")
            else:
                prep_save_id = existing_prepends["scene_save"]

            prep_load_id = f"obj-{next_id}"
            if "scene_load" not in existing_prepends:
                boxes.append({
                    "box": {
                        "maxclass": "newobj",
                        "text": "prepend scene_load",
                        "id": prep_load_id,
                        "numinlets": 1,
                        "numoutlets": 1,
                        "outlettype": [""],
                        "patching_rect": [float(prep_x), float(prep_y), 120.0, 22.0],
                    }
                })
                next_id += 1
                print(f"  Created prepend scene_load ({prep_load_id})")
            else:
                prep_load_id = existing_prepends["scene_load"]

            # Create or find sel 1 objects to convert button press (1) to bang
            # live.text sends 1/0 — i object would overwrite stored value with 1
            # sel 1 converts the 1 into a bang, so i outputs its stored scene number
            sel_save_id = None
            sel_load_id = None
            for line in lines:
                pl = line.get("patchline", {})
                src = pl.get("source", [])
                dst = pl.get("destination", [])
                if src and dst and src[0] == save_btn_id:
                    for e2 in boxes:
                        if e2.get("box", {}).get("id") == dst[0] and e2.get("box", {}).get("text") == "sel 1":
                            sel_save_id = dst[0]
                if src and dst and src[0] == load_btn_id:
                    for e2 in boxes:
                        if e2.get("box", {}).get("id") == dst[0] and e2.get("box", {}).get("text") == "sel 1":
                            sel_load_id = dst[0]

            if not sel_save_id:
                sel_save_id = f"obj-{next_id}"
                boxes.append({"box": {
                    "maxclass": "newobj", "text": "sel 1", "id": sel_save_id,
                    "numinlets": 2, "numoutlets": 2, "outlettype": ["bang", ""],
                    "patching_rect": [float(prep_x), float(prep_y), 40.0, 22.0],
                }})
                next_id += 1
                prep_x += 60
                print(f"  Created sel 1 for scene save ({sel_save_id})")

            if not sel_load_id:
                sel_load_id = f"obj-{next_id}"
                boxes.append({"box": {
                    "maxclass": "newobj", "text": "sel 1", "id": sel_load_id,
                    "numinlets": 2, "numoutlets": 2, "outlettype": ["bang", ""],
                    "patching_rect": [float(prep_x), float(prep_y), 40.0, 22.0],
                }})
                next_id += 1
                print(f"  Created sel 1 for scene load ({sel_load_id})")

            # Wire: scene_select → int_save (inlet 1) and int_load (inlet 1)
            new_connections.append({"patchline": {"source": [scene_sel_id, 0], "destination": [int_save_id, 1]}})
            new_connections.append({"patchline": {"source": [scene_sel_id, 0], "destination": [int_load_id, 1]}})
            # Wire: save_btn → sel 1 → int_save (inlet 0)
            new_connections.append({"patchline": {"source": [save_btn_id, 0], "destination": [sel_save_id, 0]}})
            new_connections.append({"patchline": {"source": [sel_save_id, 0], "destination": [int_save_id, 0]}})
            # Wire: load_btn → sel 1 → int_load (inlet 0)
            new_connections.append({"patchline": {"source": [load_btn_id, 0], "destination": [sel_load_id, 0]}})
            new_connections.append({"patchline": {"source": [sel_load_id, 0], "destination": [int_load_id, 0]}})
            # Wire: int_save → prepend scene_save → engine
            new_connections.append({"patchline": {"source": [int_save_id, 0], "destination": [prep_save_id, 0]}})
            new_connections.append({"patchline": {"source": [prep_save_id, 0], "destination": [engine_id, 0]}})
            # Wire: int_load → prepend scene_load → engine
            new_connections.append({"patchline": {"source": [int_load_id, 0], "destination": [prep_load_id, 0]}})
            new_connections.append({"patchline": {"source": [prep_load_id, 0], "destination": [engine_id, 0]}})
            print("  Wired scene save/load routing")
        else:
            print("  WARNING: Scene objects not found, skipping scene wiring")

        # Purge button routing: purge_btn → sel 1 → prepend purge → engine
        purge_btn_id = ui_id_map.get("purge_btn")
        if purge_btn_id:
            # Find or create sel 1 for purge
            sel_purge_id = None
            for line in lines:
                pl = line.get("patchline", {})
                src = pl.get("source", [])
                dst = pl.get("destination", [])
                if src and dst and src[0] == purge_btn_id:
                    for e2 in boxes:
                        if e2.get("box", {}).get("id") == dst[0] and e2.get("box", {}).get("text") == "sel 1":
                            sel_purge_id = dst[0]

            if not sel_purge_id:
                sel_purge_id = f"obj-{next_id}"
                boxes.append({"box": {
                    "maxclass": "newobj", "text": "sel 1", "id": sel_purge_id,
                    "numinlets": 2, "numoutlets": 2, "outlettype": ["bang", ""],
                    "patching_rect": [float(prep_x), float(prep_y), 40.0, 22.0],
                }})
                next_id += 1
                prep_x += 60
                print(f"  Created sel 1 for purge ({sel_purge_id})")

            # Create prepend purge
            prep_purge_id = f"obj-{next_id}"
            if "purge" not in existing_prepends:
                boxes.append({
                    "box": {
                        "maxclass": "newobj",
                        "text": "prepend purge",
                        "id": prep_purge_id,
                        "numinlets": 1,
                        "numoutlets": 1,
                        "outlettype": [""],
                        "patching_rect": [float(prep_x), float(prep_y), 90.0, 22.0],
                    }
                })
                next_id += 1
                prep_x += 110
                print(f"  Created prepend purge ({prep_purge_id})")
            else:
                prep_purge_id = existing_prepends["purge"]

            # Wire: purge_btn → sel 1 → prepend purge → engine
            new_connections.append({"patchline": {"source": [purge_btn_id, 0], "destination": [sel_purge_id, 0]}})
            new_connections.append({"patchline": {"source": [sel_purge_id, 0], "destination": [prep_purge_id, 0]}})
            new_connections.append({"patchline": {"source": [prep_purge_id, 0], "destination": [engine_id, 0]}})
            print("  Wired purge button routing")
        else:
            print("  WARNING: purge_btn not found, skipping purge wiring")

        # Deduplicate: don't add connections that already exist
        existing_conn_set = set()
        for line in lines:
            pl = line.get("patchline", {})
            s = tuple(pl.get("source", []))
            d = tuple(pl.get("destination", []))
            existing_conn_set.add((s, d))

        added = 0
        for conn in new_connections:
            pl = conn["patchline"]
            key = (tuple(pl["source"]), tuple(pl["destination"]))
            if key not in existing_conn_set:
                lines.append(conn)
                existing_conn_set.add(key)
                added += 1

        print(f"  Added {added} new connections (skipped {len(new_connections) - added} duplicates)")
    else:
        print("  WARNING: Engine not found — cannot wire new controls")

    # Patch existing boxes — MERGE with existing saved_attribute_attributes
    patched = 0
    for entry in boxes:
        box = entry.get("box", {})
        vn = box.get("varname", "")

        # Momentary buttons: disable parameter_enable so they don't retain state
        MOMENTARY_BUTTONS = {"clear_btn", "scene_save_btn", "scene_load_btn", "purge_btn"}
        if vn in MOMENTARY_BUTTONS:
            box["parameter_enable"] = 0
            box.pop("saved_attribute_attributes", None)

        # Patch parameters
        if vn in PARAMS and vn not in MOMENTARY_BUTTONS:
            cfg = PARAMS[vn]
            box["parameter_enable"] = 1

            # Merge: start from existing valueof, then overlay our config
            existing_saa = box.get("saved_attribute_attributes", {})
            valueof = existing_saa.get("valueof", {})

            new_vals = build_valueof(cfg)
            # Preserve original parameter_type for dials (Float=0) unless
            # we're setting enums (type=2 for menus/toggles) or force_type is set
            if "parameter_type" in valueof and cfg["type"] != 2 and not cfg.get("force_type"):
                new_vals.pop("parameter_type", None)

            # For forced Float dials, remove steps — Float uses mmin/mmax directly
            if cfg.get("force_type") and cfg["type"] == 0:
                new_vals.pop("parameter_steps", None)
                valueof.pop("parameter_steps", None)

            valueof.update(new_vals)
            box["saved_attribute_attributes"] = {"valueof": valueof}
            patched += 1

        # Patch presentation layout
        if vn in LAYOUT:
            rect = LAYOUT[vn]
            box["presentation"] = 1
            box["presentation_rect"] = [float(x) for x in rect]

        # ── Color styling — codysherman.net palette ──────────────────
        mc = box.get("maxclass", "")
        # Cyan accent: #00cfff, muted: #4a7a96, text: #c8e4f0, bg: #030814
        cyan   = [0.0, 0.81, 1.0, 1.0]
        muted  = [0.29, 0.478, 0.588, 1.0]
        text   = [0.784, 0.894, 0.941, 1.0]
        dim_bg = [0.027, 0.063, 0.122, 1.0]  # #07101f

        if mc == "live.dial":
            box["activedialcolor"] = cyan
            box["activefgdialcolor"] = [0.0, 0.81, 1.0, 0.6]
            box["textcolor"] = text
            box["focusbordercolor"] = cyan
        elif mc == "live.toggle":
            box["activebgcolor"] = cyan
            box["bordercolor"] = muted
        elif mc == "live.menu":
            box["textcolor"] = text
            box["activebgcolor"] = dim_bg
            box["fontface"] = 0
        elif mc == "live.text":
            box["textcolor"] = text
            box["activetextcolor"] = cyan
            box["bordercolor"] = muted
            box["activebgcolor"] = dim_bg
            box["bgcolor"] = dim_bg
        elif mc == "live.numbox":
            box["textcolor"] = text
            box["focusbordercolor"] = cyan

        # Special: jsui sim grid (194×98 actual grid size + small margin)
        if box.get("maxclass") == "jsui":
            box["presentation"] = 1
            box["presentation_rect"] = [6.0, 76.0, 200.0, 100.0]
            box["filename"] = "probgrid_sim.js"
            if "patching_rect" in box:
                box["patching_rect"][2] = 200.0
                box["patching_rect"][3] = 100.0

        # Special: button labels
        if vn == "clear_btn":
            box["mode"] = 1
            box["text"] = "Clear"
            box["texton"] = "Clear"
        if vn == "scene_save_btn":
            box["mode"] = 1
            box["text"] = "Save"
            box["texton"] = "Save"
        if vn == "scene_load_btn":
            box["mode"] = 1
            box["text"] = "Load"
            box["texton"] = "Load"
        if vn == "purge_btn":
            box["mode"] = 1
            box["text"] = "Purge"
            box["texton"] = "Purge"

        # Apply info panel annotation (hover description in Live)
        if vn in ANNOTATIONS:
            box["annotation"] = ANNOTATIONS[vn]

    print(f"  Patched {patched} parameters")

    # Remove any existing labels from previous runs (including renamed/obsolete ones)
    existing_label_varnames = {lb["varname"] for lb in LABELS}
    obsolete_labels = {"label_range", "label_prob", "label_note_rng", "label_inc_rng"}  # renamed in layout reorganization
    remove_labels = existing_label_varnames | obsolete_labels
    boxes[:] = [
        entry for entry in boxes
        if entry.get("box", {}).get("varname", "") not in remove_labels
    ]

    # Add label objects
    for idx, label in enumerate(LABELS):
        boxes.append(make_label_box(label, idx))
    print(f"  Added {len(LABELS)} labels")

    # Enable presentation mode and set device dimensions
    patch["patcher"]["openinpresentation"] = 1
    patch["patcher"]["openrect"] = [0.0, 0.0, 694.0, 184.0]

    # Write back
    new_json = json.dumps(patch, indent="\t")
    new_json_bytes = new_json.encode("utf-8")

    if is_amxd:
        # Rebuild .amxd: update the length field in the header
        ptch_idx = header.find(b"ptch")
        new_header = bytearray(header)
        struct.pack_into("<I", new_header, ptch_idx + 4, len(new_json_bytes))
        with open(filepath, "wb") as f:
            f.write(bytes(new_header))
            f.write(new_json_bytes)
    else:
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(new_json)

    filesize = os.path.getsize(filepath)
    print(f"  Wrote {filesize} bytes")
    print(f"\n=== Patching complete! ===")
    print(f"Reopen the device in Max/Live to see the changes.")


def main():
    if len(sys.argv) < 2:
        # Try to find the file in the current directory
        candidates = [f for f in os.listdir(".") if f.endswith((".maxpat", ".amxd"))]
        if len(candidates) == 1:
            filepath = candidates[0]
            print(f"Found: {filepath}")
        elif len(candidates) > 1:
            print("Multiple .maxpat/.amxd files found. Please specify which one:")
            for c in candidates:
                print(f"  python3 patch_probgrid.py \"{c}\"")
            sys.exit(1)
        else:
            print("Usage: python3 patch_probgrid.py <path_to_maxpat_file>")
            sys.exit(1)
    else:
        filepath = sys.argv[1]

    filepath = os.path.expanduser(filepath)

    if not os.path.isfile(filepath):
        print(f"ERROR: File not found: {filepath}")
        sys.exit(1)

    print(f"\n=== Patching ProbGrid ===")
    print(f"  File: {filepath}")
    patch_file(filepath)


if __name__ == "__main__":
    main()
