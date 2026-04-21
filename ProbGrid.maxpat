{
	"patcher" : 	{
		"fileversion" : 1,
		"appversion" : 		{
			"major" : 9,
			"minor" : 0,
			"revision" : 0,
			"architecture" : "x64",
			"modernui" : 1
		},
		"classnamespace" : "box",
		"rect" : [ 100.0, 100.0, 1200.0, 850.0 ],
		"bglocked" : 0,
		"openinpresentation" : 1,
		"default_fontsize" : 12.0,
		"default_fontface" : 0,
		"default_fontname" : "Arial",
		"gridonopen" : 1,
		"gridsize" : [ 15.0, 15.0 ],
		"gridsnaponopen" : 1,
		"objectsnaponopen" : 1,
		"statusbarvisible" : 2,
		"toolbarvisible" : 1,
		"lefttoolbarpinned" : 0,
		"toptoolbarpinned" : 0,
		"righttoolbarpinned" : 0,
		"bottomtoolbarpinned" : 0,
		"toolbars_unpinned_last_save" : 0,
		"tallnewobj" : 0,
		"boxanimatetime" : 200,
		"enablehscroll" : 1,
		"enablevscroll" : 1,
		"devicewidth" : 530,
		"description" : "Probabilistic Monome Grid Sequencer",
		"digest" : "",
		"tags" : "MIDI, Monome, Grid, Sequencer, Probability",
		"style" : "",
		"subpatcher_template" : "",
		"assistshowspatchername" : 0,
		"boxes" : [ 			{
				"box" : 				{
					"id" : "obj-101",
					"maxclass" : "live.thisdevice",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 30.0, 15.0, 100.0, 22.0 ]
				}
			}, 			{
				"box" : 				{
					"id" : "obj-102",
					"maxclass" : "js",
					"numinlets" : 1,
					"numoutlets" : 4,
					"outlettype" : [ "", "", "", "" ],
					"patching_rect" : [ 300.0, 420.0, 220.0, 22.0 ],
					"filename" : "probgrid_engine.js",
					"saved_object_attributes" : 					{
						"filename" : "probgrid_engine.js",
						"parameter_enable" : 0
					}
				}
			}, 			{
				"box" : 				{
					"id" : "obj-103",
					"maxclass" : "comment",
					"numinlets" : 1,
					"numoutlets" : 0,
					"patching_rect" : [ 30.0, 50.0, 80.0, 20.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 30.0, 5.0, 80.0, 20.0 ],
					"text" : "ProbGrid",
					"fontsize" : 13.0,
					"fontface" : 1,
					"textcolor" : [ 1.0, 1.0, 1.0, 1.0 ]
				}
			}, 			{
				"box" : 				{
					"id" : "obj-104",
					"maxclass" : "live.toggle",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 300.0, 185.0, 24.0, 24.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 5.0, 3.0, 22.0, 22.0 ],
					"parameter_enable" : 1,
					"saved_attribute_attributes" : 					{
						"valueof" : 						{
							"parameter_shortname" : "Play",
							"parameter_longname" : "Play",
							"parameter_type" : 2,
							"parameter_mmax" : 1.0
						}
					},
					"varname" : "play_toggle"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-105",
					"maxclass" : "newobj",
					"numinlets" : 2,
					"numoutlets" : 5,
					"outlettype" : [ "", "", "", "", "" ],
					"patching_rect" : [ 160.0, 185.0, 100.0, 22.0 ],
					"text" : "transport"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-106",
					"maxclass" : "newobj",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "float" ],
					"patching_rect" : [ 160.0, 225.0, 105.0, 22.0 ],
					"text" : "expr 60000./($f1*8.)"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-107",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 160.0, 260.0, 65.0, 22.0 ],
					"text" : "tempo $1"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-108",
					"maxclass" : "newobj",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "bang" ],
					"patching_rect" : [ 300.0, 295.0, 80.0, 22.0 ],
					"text" : "metro 125"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-109",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 300.0, 335.0, 40.0, 22.0 ],
					"text" : "tick"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-110",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 370.0, 335.0, 70.0, 22.0 ],
					"text" : "playing $1"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-111",
					"maxclass" : "live.menu",
					"numinlets" : 1,
					"numoutlets" : 3,
					"outlettype" : [ "", "", "float" ],
					"patching_rect" : [ 30.0, 100.0, 70.0, 15.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 5.0, 40.0, 55.0, 15.0 ],
					"parameter_enable" : 1,
					"saved_attribute_attributes" : 					{
						"valueof" : 						{
							"parameter_shortname" : "Root",
							"parameter_longname" : "Root Note",
							"parameter_type" : 2,
							"parameter_enum" : [ "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B" ]
						}
					},
					"varname" : "root_note"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-112",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 30.0, 130.0, 60.0, 22.0 ],
					"text" : "root $1"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-113",
					"maxclass" : "live.menu",
					"numinlets" : 1,
					"numoutlets" : 3,
					"outlettype" : [ "", "", "float" ],
					"patching_rect" : [ 130.0, 100.0, 100.0, 15.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 65.0, 40.0, 80.0, 15.0 ],
					"parameter_enable" : 1,
					"saved_attribute_attributes" : 					{
						"valueof" : 						{
							"parameter_shortname" : "Scale",
							"parameter_longname" : "Scale Type",
							"parameter_type" : 2,
							"parameter_enum" : [ "Major", "Natural Minor", "Harmonic Minor", "Melodic Minor", "Dorian", "Phrygian", "Lydian", "Mixolydian", "Locrian", "Pent Major", "Pent Minor", "Blues", "Whole Tone", "Chromatic" ]
						}
					},
					"varname" : "scale_type"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-114",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 130.0, 130.0, 60.0, 22.0 ],
					"text" : "scale $1"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-115",
					"maxclass" : "live.numbox",
					"numinlets" : 1,
					"numoutlets" : 2,
					"outlettype" : [ "", "float" ],
					"patching_rect" : [ 260.0, 100.0, 36.0, 15.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 150.0, 40.0, 36.0, 15.0 ],
					"parameter_enable" : 1,
					"saved_attribute_attributes" : 					{
						"valueof" : 						{
							"parameter_shortname" : "Oct",
							"parameter_longname" : "Octave",
							"parameter_type" : 1,
							"parameter_mmin" : 0.0,
							"parameter_mmax" : 8.0,
							"parameter_initial" : [ 3 ],
							"parameter_unitstyle" : 0
						}
					},
					"varname" : "octave"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-116",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 260.0, 130.0, 70.0, 22.0 ],
					"text" : "octave $1"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-117",
					"maxclass" : "live.numbox",
					"numinlets" : 1,
					"numoutlets" : 2,
					"outlettype" : [ "", "float" ],
					"patching_rect" : [ 330.0, 100.0, 36.0, 15.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 190.0, 40.0, 36.0, 15.0 ],
					"parameter_enable" : 1,
					"saved_attribute_attributes" : 					{
						"valueof" : 						{
							"parameter_shortname" : "Ch",
							"parameter_longname" : "MIDI Channel",
							"parameter_type" : 1,
							"parameter_mmin" : 1.0,
							"parameter_mmax" : 16.0,
							"parameter_initial" : [ 1 ],
							"parameter_unitstyle" : 0
						}
					},
					"varname" : "midi_channel"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-118",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 330.0, 130.0, 70.0, 22.0 ],
					"text" : "channel $1"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-119",
					"maxclass" : "live.dial",
					"numinlets" : 1,
					"numoutlets" : 2,
					"outlettype" : [ "", "float" ],
					"patching_rect" : [ 30.0, 180.0, 44.0, 48.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 240.0, 25.0, 41.0, 36.0 ],
					"parameter_enable" : 1,
					"saved_attribute_attributes" : 					{
						"valueof" : 						{
							"parameter_shortname" : "Timing",
							"parameter_longname" : "Prob Timing",
							"parameter_type" : 1,
							"parameter_mmin" : 0.0,
							"parameter_mmax" : 100.0,
							"parameter_initial" : [ 0 ],
							"parameter_unitstyle" : 5
						}
					},
					"varname" : "prob_timing"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-120",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 30.0, 240.0, 90.0, 22.0 ],
					"text" : "prob_timing $1"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-121",
					"maxclass" : "live.dial",
					"numinlets" : 1,
					"numoutlets" : 2,
					"outlettype" : [ "", "float" ],
					"patching_rect" : [ 90.0, 180.0, 44.0, 48.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 282.0, 25.0, 41.0, 36.0 ],
					"parameter_enable" : 1,
					"saved_attribute_attributes" : 					{
						"valueof" : 						{
							"parameter_shortname" : "NoteVar",
							"parameter_longname" : "Prob Note Var",
							"parameter_type" : 1,
							"parameter_mmin" : 0.0,
							"parameter_mmax" : 100.0,
							"parameter_initial" : [ 0 ],
							"parameter_unitstyle" : 5
						}
					},
					"varname" : "prob_note"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-122",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 90.0, 240.0, 80.0, 22.0 ],
					"text" : "prob_note $1"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-123",
					"maxclass" : "live.dial",
					"numinlets" : 1,
					"numoutlets" : 2,
					"outlettype" : [ "", "float" ],
					"patching_rect" : [ 150.0, 180.0, 44.0, 48.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 324.0, 25.0, 41.0, 36.0 ],
					"parameter_enable" : 1,
					"saved_attribute_attributes" : 					{
						"valueof" : 						{
							"parameter_shortname" : "Incdntl",
							"parameter_longname" : "Prob Incidental",
							"parameter_type" : 1,
							"parameter_mmin" : 0.0,
							"parameter_mmax" : 100.0,
							"parameter_initial" : [ 0 ],
							"parameter_unitstyle" : 5
						}
					},
					"varname" : "prob_incidental"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-124",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 150.0, 240.0, 105.0, 22.0 ],
					"text" : "prob_incidental $1"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-125",
					"maxclass" : "live.toggle",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 210.0, 195.0, 15.0, 15.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 368.0, 44.0, 12.0, 12.0 ],
					"parameter_enable" : 1,
					"saved_attribute_attributes" : 					{
						"valueof" : 						{
							"parameter_shortname" : "Chr",
							"parameter_longname" : "Chromatic Toggle",
							"parameter_type" : 2,
							"parameter_mmax" : 1.0
						}
					},
					"varname" : "chromatic_toggle"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-126",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 210.0, 225.0, 115.0, 22.0 ],
					"text" : "chromatic_toggle $1"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-127",
					"maxclass" : "live.dial",
					"numinlets" : 1,
					"numoutlets" : 2,
					"outlettype" : [ "", "float" ],
					"patching_rect" : [ 240.0, 180.0, 44.0, 48.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 382.0, 25.0, 41.0, 36.0 ],
					"parameter_enable" : 1,
					"saved_attribute_attributes" : 					{
						"valueof" : 						{
							"parameter_shortname" : "Chroma",
							"parameter_longname" : "Prob Chromatic",
							"parameter_type" : 1,
							"parameter_mmin" : 0.0,
							"parameter_mmax" : 100.0,
							"parameter_initial" : [ 0 ],
							"parameter_unitstyle" : 5
						}
					},
					"varname" : "prob_chromatic"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-128",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 240.0, 240.0, 100.0, 22.0 ],
					"text" : "prob_chromatic $1"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-129",
					"maxclass" : "live.dial",
					"numinlets" : 1,
					"numoutlets" : 2,
					"outlettype" : [ "", "float" ],
					"patching_rect" : [ 410.0, 180.0, 44.0, 48.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 435.0, 25.0, 41.0, 36.0 ],
					"parameter_enable" : 1,
					"saved_attribute_attributes" : 					{
						"valueof" : 						{
							"parameter_shortname" : "Vel",
							"parameter_longname" : "Velocity",
							"parameter_type" : 1,
							"parameter_mmin" : 1.0,
							"parameter_mmax" : 127.0,
							"parameter_initial" : [ 100 ],
							"parameter_unitstyle" : 0
						}
					},
					"varname" : "velocity"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-130",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 410.0, 240.0, 75.0, 22.0 ],
					"text" : "velocity $1"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-131",
					"maxclass" : "live.dial",
					"numinlets" : 1,
					"numoutlets" : 2,
					"outlettype" : [ "", "float" ],
					"patching_rect" : [ 470.0, 180.0, 44.0, 48.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 477.0, 25.0, 41.0, 36.0 ],
					"parameter_enable" : 1,
					"saved_attribute_attributes" : 					{
						"valueof" : 						{
							"parameter_shortname" : "Length",
							"parameter_longname" : "Note Length",
							"parameter_type" : 1,
							"parameter_mmin" : 10.0,
							"parameter_mmax" : 2000.0,
							"parameter_initial" : [ 250 ],
							"parameter_unitstyle" : 2
						}
					},
					"varname" : "note_length"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-132",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 470.0, 240.0, 90.0, 22.0 ],
					"text" : "note_length $1"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-133",
					"maxclass" : "live.toggle",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 550.0, 100.0, 24.0, 24.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 120.0, 5.0, 16.0, 16.0 ],
					"parameter_enable" : 1,
					"saved_attribute_attributes" : 					{
						"valueof" : 						{
							"parameter_shortname" : "Dir",
							"parameter_longname" : "Direction",
							"parameter_type" : 2,
							"parameter_mmax" : 1.0
						}
					},
					"varname" : "direction"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-134",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 550.0, 130.0, 80.0, 22.0 ],
					"text" : "direction $1"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-135",
					"maxclass" : "comment",
					"numinlets" : 1,
					"numoutlets" : 0,
					"patching_rect" : [ 576.0, 105.0, 20.0, 20.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 137.0, 6.0, 20.0, 14.0 ],
					"text" : "Up",
					"fontsize" : 9.0,
					"textcolor" : [ 0.6, 0.6, 0.6, 1.0 ]
				}
			}, 			{
				"box" : 				{
					"id" : "obj-136",
					"maxclass" : "live.text",
					"numinlets" : 1,
					"numoutlets" : 2,
					"outlettype" : [ "", "" ],
					"patching_rect" : [ 650.0, 100.0, 44.0, 15.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 160.0, 5.0, 36.0, 15.0 ],
					"parameter_enable" : 1,
					"saved_attribute_attributes" : 					{
						"valueof" : 						{
							"parameter_shortname" : "Clear",
							"parameter_longname" : "Clear Grid",
							"parameter_type" : 2,
							"parameter_mmax" : 1.0
						}
					},
					"varname" : "clear_btn",
					"text" : "Clear",
					"texton" : "Clear",
					"mode" : 0
				}
			}, 			{
				"box" : 				{
					"id" : "obj-137",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 650.0, 130.0, 40.0, 22.0 ],
					"text" : "clear"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-138",
					"maxclass" : "live.toggle",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 750.0, 100.0, 24.0, 24.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 200.0, 5.0, 16.0, 16.0 ],
					"parameter_enable" : 1,
					"saved_attribute_attributes" : 					{
						"valueof" : 						{
							"parameter_shortname" : "Sim",
							"parameter_longname" : "Sim Mode",
							"parameter_type" : 2,
							"parameter_mmax" : 1.0,
							"parameter_initial" : [ 1 ]
						}
					},
					"varname" : "sim_mode"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-139",
					"maxclass" : "comment",
					"numinlets" : 1,
					"numoutlets" : 0,
					"patching_rect" : [ 776.0, 105.0, 25.0, 20.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 217.0, 6.0, 25.0, 14.0 ],
					"text" : "Sim",
					"fontsize" : 9.0,
					"textcolor" : [ 0.6, 0.6, 0.6, 1.0 ]
				}
			}, 			{
				"box" : 				{
					"id" : "obj-140",
					"maxclass" : "newobj",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 750.0, 380.0, 55.0, 22.0 ],
					"text" : "gate 1 1"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-141",
					"maxclass" : "jsui",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 780.0, 420.0, 324.0, 164.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 5.0, 65.0, 520.0, 100.0 ],
					"filename" : "probgrid_sim.js",
					"jsarguments" : [  ]
				}
			}, 			{
				"box" : 				{
					"id" : "obj-142",
					"maxclass" : "newobj",
					"numinlets" : 1,
					"numoutlets" : 2,
					"outlettype" : [ "", "" ],
					"patching_rect" : [ 540.0, 460.0, 120.0, 22.0 ],
					"text" : "route level_map"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-143",
					"maxclass" : "newobj",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 540.0, 495.0, 110.0, 22.0 ],
					"text" : "prepend level_map"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-144",
					"maxclass" : "newobj",
					"numinlets" : 1,
					"numoutlets" : 4,
					"outlettype" : [ "int", "int", "int", "int" ],
					"patching_rect" : [ 300.0, 500.0, 180.0, 22.0 ],
					"text" : "unpack i i i i"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-145",
					"maxclass" : "newobj",
					"numinlets" : 3,
					"numoutlets" : 2,
					"outlettype" : [ "int", "int" ],
					"patching_rect" : [ 300.0, 540.0, 100.0, 22.0 ],
					"text" : "makenote 100 250"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-146",
					"maxclass" : "newobj",
					"numinlets" : 3,
					"numoutlets" : 0,
					"patching_rect" : [ 300.0, 580.0, 100.0, 22.0 ],
					"text" : "noteout"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-147",
					"maxclass" : "newobj",
					"numinlets" : 1,
					"numoutlets" : 0,
					"patching_rect" : [ 540.0, 560.0, 160.0, 22.0 ],
					"text" : "udpsend localhost 12002"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-148",
					"maxclass" : "newobj",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 900.0, 340.0, 120.0, 22.0 ],
					"text" : "udpreceive 13999"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-149",
					"maxclass" : "newobj",
					"numinlets" : 1,
					"numoutlets" : 3,
					"outlettype" : [ "", "", "" ],
					"patching_rect" : [ 900.0, 370.0, 240.0, 22.0 ],
					"text" : "route /probgrid/grid/key /serialosc/device"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-150",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 900.0, 400.0, 80.0, 22.0 ],
					"text" : "key $1 $2 $3"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-151",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 1020.0, 400.0, 150.0, 22.0 ],
					"text" : "serialosc_device $1 $2 $3"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-152",
					"maxclass" : "newobj",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 660.0, 530.0, 160.0, 22.0 ],
					"text" : "prepend /probgrid/grid/led/level/set"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-153",
					"maxclass" : "newobj",
					"numinlets" : 1,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 540.0, 530.0, 110.0, 22.0 ],
					"text" : "prepend /probgrid/grid/led/level/map"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-154",
					"maxclass" : "newobj",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "bang" ],
					"patching_rect" : [ 900.0, 285.0, 80.0, 22.0 ],
					"text" : "delay 1000"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-155",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 900.0, 310.0, 165.0, 22.0 ],
					"text" : "/serialosc/list localhost 13999"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-156",
					"maxclass" : "newobj",
					"numinlets" : 1,
					"numoutlets" : 3,
					"outlettype" : [ "", "", "" ],
					"patching_rect" : [ 300.0, 640.0, 160.0, 22.0 ],
					"text" : "route status info"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-157",
					"maxclass" : "message",
					"numinlets" : 2,
					"numoutlets" : 1,
					"outlettype" : [ "" ],
					"patching_rect" : [ 300.0, 670.0, 200.0, 22.0 ],
					"text" : "set $1 $2 $3 $4 $5 $6 $7 $8 $9"
				}
			}, 			{
				"box" : 				{
					"id" : "obj-158",
					"maxclass" : "comment",
					"numinlets" : 1,
					"numoutlets" : 0,
					"patching_rect" : [ 300.0, 700.0, 400.0, 20.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 5.0, 28.0, 230.0, 14.0 ],
					"text" : "",
					"fontsize" : 9.0,
					"textcolor" : [ 0.5, 0.5, 0.5, 1.0 ]
				}
			}, 			{
				"box" : 				{
					"id" : "obj-159",
					"maxclass" : "comment",
					"numinlets" : 1,
					"numoutlets" : 0,
					"patching_rect" : [ 30.0, 85.0, 90.0, 20.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 240.0, 15.0, 90.0, 12.0 ],
					"text" : "PROBABILITY",
					"fontsize" : 8.0,
					"textcolor" : [ 0.45, 0.45, 0.45, 1.0 ]
				}
			}, 			{
				"box" : 				{
					"id" : "obj-160",
					"maxclass" : "comment",
					"numinlets" : 1,
					"numoutlets" : 0,
					"patching_rect" : [ 130.0, 85.0, 90.0, 20.0 ],
					"presentation" : 1,
					"presentation_rect" : [ 435.0, 15.0, 90.0, 12.0 ],
					"text" : "PERFORMANCE",
					"fontsize" : 8.0,
					"textcolor" : [ 0.45, 0.45, 0.45, 1.0 ]
				}
			}
		],
		"lines" : [ 			{
				"patchline" : 				{
					"destination" : [ "obj-154", 0 ],
					"source" : [ "obj-101", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-155", 0 ],
					"source" : [ "obj-154", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-147", 0 ],
					"source" : [ "obj-155", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-108", 0 ],
					"source" : [ "obj-104", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-110", 0 ],
					"source" : [ "obj-104", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-110", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-106", 0 ],
					"source" : [ "obj-105", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-107", 0 ],
					"source" : [ "obj-105", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-108", 1 ],
					"source" : [ "obj-106", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-107", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-109", 0 ],
					"source" : [ "obj-108", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-109", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-112", 0 ],
					"source" : [ "obj-111", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-112", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-114", 0 ],
					"source" : [ "obj-113", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-114", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-116", 0 ],
					"source" : [ "obj-115", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-116", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-118", 0 ],
					"source" : [ "obj-117", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-118", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-120", 0 ],
					"source" : [ "obj-119", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-120", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-122", 0 ],
					"source" : [ "obj-121", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-122", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-124", 0 ],
					"source" : [ "obj-123", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-124", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-126", 0 ],
					"source" : [ "obj-125", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-126", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-128", 0 ],
					"source" : [ "obj-127", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-128", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-130", 0 ],
					"source" : [ "obj-129", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-130", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-132", 0 ],
					"source" : [ "obj-131", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-132", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-134", 0 ],
					"source" : [ "obj-133", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-134", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-137", 0 ],
					"source" : [ "obj-136", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-137", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-144", 0 ],
					"source" : [ "obj-102", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-145", 0 ],
					"source" : [ "obj-144", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-145", 1 ],
					"source" : [ "obj-144", 1 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-146", 2 ],
					"source" : [ "obj-144", 2 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-145", 2 ],
					"source" : [ "obj-144", 3 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-146", 0 ],
					"source" : [ "obj-145", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-146", 1 ],
					"source" : [ "obj-145", 1 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-142", 0 ],
					"source" : [ "obj-102", 1 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-153", 0 ],
					"source" : [ "obj-142", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-143", 0 ],
					"source" : [ "obj-142", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-152", 0 ],
					"source" : [ "obj-142", 1 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-147", 0 ],
					"source" : [ "obj-153", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-147", 0 ],
					"source" : [ "obj-152", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-141", 0 ],
					"source" : [ "obj-143", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-147", 0 ],
					"source" : [ "obj-102", 2 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-156", 0 ],
					"source" : [ "obj-102", 3 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-157", 0 ],
					"source" : [ "obj-156", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-157", 0 ],
					"source" : [ "obj-156", 1 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-158", 0 ],
					"source" : [ "obj-157", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-149", 0 ],
					"source" : [ "obj-148", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-150", 0 ],
					"source" : [ "obj-149", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-151", 0 ],
					"source" : [ "obj-149", 1 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-150", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-151", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-140", 0 ],
					"source" : [ "obj-138", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-140", 1 ],
					"source" : [ "obj-141", 0 ]
				}
			}, 			{
				"patchline" : 				{
					"destination" : [ "obj-102", 0 ],
					"source" : [ "obj-140", 0 ]
				}
			}
		],
		"dependency_cache" : [ 			{
				"name" : "probgrid_engine.js",
				"bootpath" : ".",
				"type" : "TEXT",
				"implicit" : 1
			}, 			{
				"name" : "probgrid_sim.js",
				"bootpath" : ".",
				"type" : "TEXT",
				"implicit" : 1
			}
		],
		"autosave" : 0
	}
}
