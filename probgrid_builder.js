// probgrid_builder.js
// One-time builder: creates the ProbGrid device inside a blank M4L patcher
//
// HOW TO USE:
// 1. In Live, create a blank "Max MIDI Effect" on a MIDI track
// 2. Open it in Max (wrench icon)
// 3. Press N, type: js probgrid_builder.js
// 4. Press N, type: button
// 5. Connect the button outlet to the js inlet
// 6. Lock the patcher (Cmd+E)
// 7. Click the button
// 8. After "Build complete!" appears in console, delete the button and this js object
// 9. Save (Cmd+S)
// 10. Run: python3 patch_probgrid.py ProbGrid.amxd
// 11. Close and reopen the device

inlets = 1;
outlets = 0;

function bang() {
	var p = this.patcher;
	post("\n=== Building ProbGrid ===\n");

	// =============================================
	// SECTION 1: Core engine & timing
	// =============================================

	try {  // outer try — catches any unhandled errors in the build
	var engine = p.newdefault(300, 420, "js", "probgrid_engine.js");
	post("Created engine\n");

	var transport = p.newdefault(160, 185, "transport");
	// metro 32n syncs to Ableton's transport at 1/32-note resolution
	var metro = p.newdefault(300, 295, "metro", "32n");

	var msg_tick = p.newdefault(300, 340, "message");
	msg_tick.message("set", "tick");

	var prep_playing = p.newdefault(370, 340, "prepend", "playing");
	var prep_tempo = p.newdefault(160, 265, "prepend", "tempo");

	// =============================================
	// SECTION 2: Transport sync (auto play/stop with Ableton)
	// =============================================

	var lb_sync = p.newdefault(400, 145, "loadbang");
	var msg_path_set = p.newdefault(400, 175, "message");
	msg_path_set.message("set", "path", "live_set");
	var live_path = p.newdefault(400, 210, "live.path");
	var live_obs = p.newdefault(400, 245, "live.observer");
	try { live_obs.setattr("property", "is_playing"); } catch(e) {}

	// Play toggle (driven by transport state)
	var play = p.newdefault(300, 150, "live.toggle");
	play.varname = "play_toggle";

	// =============================================
	// SECTION 3: Note parameter controls
	// =============================================

	var root = p.newdefault(30, 100, "live.menu");
	root.varname = "root_note";
	var prep_root = p.newdefault(30, 135, "prepend", "root");

	var scale = p.newdefault(130, 100, "live.menu");
	scale.varname = "scale_type";
	var prep_scale = p.newdefault(130, 135, "prepend", "scale");

	var octave = p.newdefault(260, 100, "live.numbox");
	octave.varname = "octave";
	var prep_oct = p.newdefault(260, 135, "prepend", "octave");

	var channel = p.newdefault(330, 100, "live.numbox");
	channel.varname = "midi_channel";
	var prep_ch = p.newdefault(330, 135, "prepend", "channel");

	// =============================================
	// SECTION 4: Probability dials
	// =============================================

	var d_timing = p.newdefault(30, 180, "live.dial");
	d_timing.varname = "prob_timing";
	var prep_pt = p.newdefault(30, 245, "prepend", "prob_timing");

	var d_note = p.newdefault(100, 180, "live.dial");
	d_note.varname = "prob_note";
	var prep_pn = p.newdefault(100, 245, "prepend", "prob_note");

	var d_incdntl = p.newdefault(170, 180, "live.dial");
	d_incdntl.varname = "prob_incidental";
	var prep_pi = p.newdefault(170, 245, "prepend", "prob_incidental");

	var chr_toggle = p.newdefault(240, 200, "live.toggle");
	chr_toggle.varname = "chromatic_toggle";
	var prep_ct = p.newdefault(240, 230, "prepend", "chromatic_toggle");

	var d_chroma = p.newdefault(270, 180, "live.dial");
	d_chroma.varname = "prob_chromatic";
	var prep_pc = p.newdefault(270, 245, "prepend", "prob_chromatic");

	var d_var_range = p.newdefault(340, 180, "live.dial");
	d_var_range.varname = "note_var_range";
	var prep_nvr = p.newdefault(340, 245, "prepend", "note_var_range");

	try {
	var d_inc_var = p.newdefault(410, 310, "live.dial");
	d_inc_var.varname = "inc_var_range";
	var prep_ivr = p.newdefault(410, 375, "prepend", "inc_var_range");
	post("Created inc_var_range\n");
	} catch(e) { post("ERROR creating inc_var_range: " + e + "\n"); }

	// =============================================
	// SECTION 5: Performance dials
	// =============================================

	var d_vel = p.newdefault(480, 180, "live.dial");
	d_vel.varname = "velocity";
	var prep_vel = p.newdefault(480, 245, "prepend", "velocity");

	var d_len = p.newdefault(550, 180, "live.dial");
	d_len.varname = "note_length";
	var prep_nl = p.newdefault(550, 245, "prepend", "note_length");

	var d_inc_len = p.newdefault(620, 180, "live.dial");
	d_inc_len.varname = "inc_length";
	var prep_il = p.newdefault(620, 245, "prepend", "inc_length");

	var len_sync = p.newdefault(690, 200, "live.toggle");
	len_sync.varname = "length_sync";
	var prep_ls = p.newdefault(690, 230, "prepend", "length_sync");

	// =============================================
	// SECTION 6: Direction & Clear
	// =============================================

	var dir = p.newdefault(550, 100, "live.toggle");
	dir.varname = "direction";
	var prep_dir = p.newdefault(550, 135, "prepend", "direction");

	var clear_btn = p.newdefault(620, 100, "live.text");
	clear_btn.varname = "clear_btn";
	var msg_clear = p.newdefault(620, 135, "message");
	msg_clear.message("set", "clear");

	// =============================================
	// SECTION 7: Sim mode & virtual grid
	// =============================================

	var sim_toggle = p.newdefault(700, 100, "live.toggle");
	sim_toggle.varname = "sim_mode";

	var gate_sim = p.newdefault(700, 380, "gate", 1, 1);

	// =============================================
	// SECTION 7b: Extended grid mode toggle
	// =============================================

	var ext_toggle = p.newdefault(770, 100, "live.toggle");
	ext_toggle.varname = "extended_toggle";
	var prep_ext = p.newdefault(770, 135, "prepend", "extended");

	// =============================================
	// SECTION 7c: Swing dial
	// =============================================

	post("Creating swing...\n");
	try {
	var d_swing = p.newdefault(900, 180, "live.dial");
	d_swing.varname = "swing";
	post("  swing created OK\n");
	} catch(e) { post("ERROR swing: " + e + "\n"); }
	var prep_sw = p.newdefault(900, 245, "prepend", "swing");

	// =============================================
	// SECTION 7d: Drift controls
	// =============================================

	post("Creating drift...\n");
	try {
	var drift_toggle = p.newdefault(970, 100, "live.toggle");
	drift_toggle.varname = "drift_toggle";
	post("  drift_toggle created OK\n");
	} catch(e) { post("ERROR drift_toggle: " + e + "\n"); }
	var prep_dt = p.newdefault(970, 135, "prepend", "drift_toggle");

	try {
	var d_drift_rate = p.newdefault(970, 180, "live.dial");
	d_drift_rate.varname = "drift_rate";
	post("  drift_rate created OK\n");
	} catch(e) { post("ERROR drift_rate: " + e + "\n"); }
	var prep_dr = p.newdefault(970, 245, "prepend", "drift_rate");

	// =============================================
	// SECTION 7e: Scene save/load (8 scenes via numbox)
	// =============================================

	post("Creating scenes...\n");
	try {
	var scene_num = p.newdefault(1040, 100, "live.numbox");
	scene_num.varname = "scene_select";
	post("  scene_select created OK\n");
	} catch(e) { post("ERROR scene_select: " + e + "\n"); }

	try {
	var btn_scene_save = p.newdefault(1040, 140, "live.text");
	btn_scene_save.varname = "scene_save_btn";
	post("  scene_save_btn created OK\n");
	} catch(e) { post("ERROR scene_save_btn: " + e + "\n"); }
	var int_save = p.newdefault(1040, 175, "int");
	var prep_scene_save = p.newdefault(1040, 210, "prepend", "scene_save");

	try {
	var btn_scene_load = p.newdefault(1110, 140, "live.text");
	btn_scene_load.varname = "scene_load_btn";
	post("  scene_load_btn created OK\n");
	} catch(e) { post("ERROR scene_load_btn: " + e + "\n"); }
	var int_load = p.newdefault(1110, 175, "int");
	var prep_scene_load = p.newdefault(1110, 210, "prepend", "scene_load");

	// =============================================
	// SECTION 7f: MIDI CC controls
	// =============================================

	post("Creating MIDI CC...\n");
	try {
	var cc_toggle = p.newdefault(1180, 100, "live.toggle");
	cc_toggle.varname = "cc_toggle";
	post("  cc_toggle created OK\n");
	} catch(e) { post("ERROR cc_toggle: " + e + "\n"); }
	var prep_cct = p.newdefault(1180, 135, "prepend", "cc_toggle");

	try {
	var d_cc_num = p.newdefault(1180, 180, "live.dial");
	d_cc_num.varname = "cc_number";
	post("  cc_number created OK\n");
	} catch(e) { post("ERROR cc_number: " + e + "\n"); }
	var prep_ccn = p.newdefault(1180, 245, "prepend", "cc_number");

	try {
	var cc_src = p.newdefault(1250, 100, "live.menu");
	cc_src.varname = "cc_source";
	post("  cc_source created OK\n");
	} catch(e) { post("ERROR cc_source: " + e + "\n"); }
	var prep_ccs = p.newdefault(1250, 135, "prepend", "cc_source");

	var sim_grid = p.newdefault(750, 420, "jsui");
	try {
		sim_grid.setattr("filename", "probgrid_sim.js");
	} catch(e) {
		post("Note: set jsui filename manually to probgrid_sim.js\n");
	}

	// =============================================
	// SECTION 8: MIDI output chain
	// =============================================

	var unpack_midi = p.newdefault(300, 500, "unpack", "i", "i", "i", "i");
	var makenote = p.newdefault(300, 545, "makenote", 100, 250);
	var noteout_obj = p.newdefault(300, 590, "noteout");

	// =============================================
	// SECTION 9: LED routing (to hardware + sim)
	// =============================================

	var route_led = p.newdefault(540, 460, "route", "level_map");
	var prep_level_map = p.newdefault(540, 495, "prepend", "level_map");
	var prep_osc_map = p.newdefault(540, 530, "prepend", "/probably/grid/led/level/map");
	var prep_osc_set = p.newdefault(670, 530, "prepend", "/probably/grid/led/level/set");

	// =============================================
	// SECTION 10: serialosc.maxpat (monome grid connector)
	// Uses the standard monome serialosc bpatcher abstraction.
	// Args: "/probably" = OSC prefix, 1 = device index
	// Inlet 0: OSC messages to send TO the grid (LEDs)
	// Inlet 1: reload/device commands
	// Outlet 0: OSC messages FROM grid (keys etc)
	// Outlet 1: device port
	// Outlet 2: device info
	// =============================================

	post("Creating serialosc bpatcher...\n");
	var serialosc_bp = p.newdefault(900, 340, "bpatcher");
	try {
		serialosc_bp.setattr("name", "serialosc.maxpat");
		serialosc_bp.setattr("args", ["/probably", 1]);
		serialosc_bp.setattr("presentation", 1);
		serialosc_bp.setattr("presentation_rect", [6, 4, 210, 22]);
		post("  serialosc bpatcher configured OK\n");
	} catch(e) {
		post("  WARNING: could not set bpatcher attrs: " + e + "\n");
		post("  You may need to set name=serialosc.maxpat manually\n");
	}

	// Route grid key messages from serialosc
	var route_osc = p.newdefault(900, 400, "route", "/probably/grid/key");
	var prep_key = p.newdefault(900, 440, "prepend", "key");

	// Init: send reload on device load
	var thisdevice = p.newdefault(1100, 250, "live.thisdevice");
	var delay_init = p.newdefault(1100, 290, "delay", 500);
	var msg_reload = p.newdefault(1100, 325, "message");
	msg_reload.message("set", "reload");

	// =============================================
	// SECTION 12: Status display
	// =============================================

	var route_status = p.newdefault(300, 640, "route", "status", "info");
	var prep_status = p.newdefault(300, 675, "prepend", "set");
	var status_display = p.newdefault(300, 710, "comment");

	post("All objects created. Connecting...\n");
	} catch(buildErr) {
		post("\n!!! BUILD ERROR: " + buildErr + " !!!\n");
		post("Some objects may not have been created.\n");
		return;
	}

	// ======================================================
	// CONNECTIONS
	// ======================================================
	try {

	// --- Init: thisdevice → delay → reload msg → serialosc inlet 1 ---
	p.connect(thisdevice, 0, delay_init, 0);
	p.connect(delay_init, 0, msg_reload, 0);
	p.connect(msg_reload, 0, serialosc_bp, 1);

	// --- Transport → tempo ---
	p.connect(transport, 0, prep_tempo, 0);
	p.connect(prep_tempo, 0, engine, 0);

	// --- Transport sync: observe is_playing → drive play toggle ---
	p.connect(lb_sync, 0, msg_path_set, 0);
	p.connect(msg_path_set, 0, live_path, 0);
	p.connect(live_path, 1, live_obs, 0);
	p.connect(live_obs, 1, play, 0);

	// --- Play toggle → metro + playing ---
	p.connect(play, 0, metro, 0);
	p.connect(play, 0, prep_playing, 0);
	p.connect(prep_playing, 0, engine, 0);

	// --- Metro → tick → engine ---
	p.connect(metro, 0, msg_tick, 0);
	p.connect(msg_tick, 0, engine, 0);

	// --- Note params → engine ---
	p.connect(root, 0, prep_root, 0);
	p.connect(prep_root, 0, engine, 0);
	p.connect(scale, 0, prep_scale, 0);
	p.connect(prep_scale, 0, engine, 0);
	p.connect(octave, 0, prep_oct, 0);
	p.connect(prep_oct, 0, engine, 0);
	p.connect(channel, 0, prep_ch, 0);
	p.connect(prep_ch, 0, engine, 0);

	// --- Probability dials → engine ---
	p.connect(d_timing, 0, prep_pt, 0);
	p.connect(prep_pt, 0, engine, 0);
	p.connect(d_note, 0, prep_pn, 0);
	p.connect(prep_pn, 0, engine, 0);
	p.connect(d_incdntl, 0, prep_pi, 0);
	p.connect(prep_pi, 0, engine, 0);
	p.connect(chr_toggle, 0, prep_ct, 0);
	p.connect(prep_ct, 0, engine, 0);
	p.connect(d_chroma, 0, prep_pc, 0);
	p.connect(prep_pc, 0, engine, 0);
	p.connect(d_var_range, 0, prep_nvr, 0);
	p.connect(prep_nvr, 0, engine, 0);
	p.connect(d_inc_var, 0, prep_ivr, 0);
	p.connect(prep_ivr, 0, engine, 0);

	// --- Performance → engine ---
	p.connect(d_vel, 0, prep_vel, 0);
	p.connect(prep_vel, 0, engine, 0);
	p.connect(d_len, 0, prep_nl, 0);
	p.connect(prep_nl, 0, engine, 0);
	p.connect(d_inc_len, 0, prep_il, 0);
	p.connect(prep_il, 0, engine, 0);
	p.connect(len_sync, 0, prep_ls, 0);
	p.connect(prep_ls, 0, engine, 0);

	// --- Direction → engine ---
	p.connect(dir, 0, prep_dir, 0);
	p.connect(prep_dir, 0, engine, 0);

	// --- Clear → engine ---
	p.connect(clear_btn, 0, msg_clear, 0);
	p.connect(msg_clear, 0, engine, 0);

	// --- Swing → engine ---
	p.connect(d_swing, 0, prep_sw, 0);
	p.connect(prep_sw, 0, engine, 0);

	// --- Drift → engine ---
	p.connect(drift_toggle, 0, prep_dt, 0);
	p.connect(prep_dt, 0, engine, 0);
	p.connect(d_drift_rate, 0, prep_dr, 0);
	p.connect(prep_dr, 0, engine, 0);

	// --- Scene save/load → engine ---
	// scene_num sets the value in both int objects (right inlet = store)
	// button bang triggers left inlet of int → outputs stored value → prepend → engine
	p.connect(scene_num, 0, int_save, 1);            // store scene number
	p.connect(scene_num, 0, int_load, 1);
	p.connect(btn_scene_save, 0, int_save, 0);       // bang triggers output
	p.connect(int_save, 0, prep_scene_save, 0);
	p.connect(prep_scene_save, 0, engine, 0);
	p.connect(btn_scene_load, 0, int_load, 0);
	p.connect(int_load, 0, prep_scene_load, 0);
	p.connect(prep_scene_load, 0, engine, 0);

	// --- MIDI CC → engine ---
	p.connect(cc_toggle, 0, prep_cct, 0);
	p.connect(prep_cct, 0, engine, 0);
	p.connect(d_cc_num, 0, prep_ccn, 0);
	p.connect(prep_ccn, 0, engine, 0);
	p.connect(cc_src, 0, prep_ccs, 0);
	p.connect(prep_ccs, 0, engine, 0);

	// --- Engine outlet 0 → MIDI output ---
	p.connect(engine, 0, unpack_midi, 0);
	p.connect(unpack_midi, 0, makenote, 0);
	p.connect(unpack_midi, 1, makenote, 1);
	p.connect(unpack_midi, 2, noteout_obj, 2);
	p.connect(unpack_midi, 3, makenote, 2);
	p.connect(makenote, 0, noteout_obj, 0);
	p.connect(makenote, 1, noteout_obj, 1);

	// --- Engine outlet 1 → LED routing ---
	p.connect(engine, 1, route_led, 0);
	p.connect(route_led, 0, prep_osc_map, 0);
	p.connect(route_led, 0, prep_level_map, 0);
	p.connect(route_led, 1, prep_osc_set, 0);
	// LED data → serialosc bpatcher inlet 0 (sends to grid)
	p.connect(prep_osc_map, 0, serialosc_bp, 0);
	p.connect(prep_osc_set, 0, serialosc_bp, 0);
	// LED data → sim grid
	p.connect(prep_level_map, 0, sim_grid, 0);

	// --- Engine outlet 2 → serialosc (direct OSC) ---
	p.connect(engine, 2, serialosc_bp, 0);

	// --- Engine outlet 3 → Status ---
	p.connect(engine, 3, route_status, 0);
	p.connect(route_status, 0, prep_status, 0);
	p.connect(route_status, 1, prep_status, 0);
	p.connect(prep_status, 0, status_display, 0);

	// --- serialosc receive → engine ---
	// serialosc outlet 0 → route grid keys → prepend "key" → engine
	p.connect(serialosc_bp, 0, route_osc, 0);
	p.connect(route_osc, 0, prep_key, 0);
	p.connect(prep_key, 0, engine, 0);

	// --- Sim grid → gate → engine ---
	p.connect(sim_toggle, 0, gate_sim, 0);
	p.connect(sim_grid, 0, gate_sim, 1);
	p.connect(gate_sim, 0, engine, 0);

	// --- Extended mode → engine ---
	p.connect(ext_toggle, 0, prep_ext, 0);
	p.connect(prep_ext, 0, engine, 0);

	} catch(connErr) {
		post("\n!!! CONNECTION ERROR: " + connErr + " !!!\n");
	}

	post("\n=== Build complete! ===\n");
	post("Next: delete button + this js, SAVE (Cmd+S), then run:\n");
	post("  python3 patch_probgrid.py ProbGrid.amxd\n");
	post("Then close and reopen the device.\n");
}
