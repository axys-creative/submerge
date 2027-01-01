export const PX_PER_M = 10;
/** Visible world area; the camera zooms so every screen shape sees about this much. */
export const VIEW_AREA = 1280 * 720;
export const SUB_RADIUS = 28;
/** Where the sub hangs from the ship's crane, relative to the ship's center. */
export const SUB_DOCK_OFFSET = -215;
/** How far either side of the crane the sub can be to dock, in px. */
export const DOCK_RANGE = 25;
/** How far the hammerhead's night vision reaches, in px. */
export const SHARK_SONAR_RANGE = 1500;
export const GAME_VERSION = '1 · Early beta';
export const SAVE_KEY = 'submerge.save.v1';
/** Seconds the spotlight stutters after a bump. */
export const FLICKER_TIME = 0.5;
/** Seconds a speech bubble stays over the sub. */
export const SPEECH_TIME = 4;
/** Extra seconds a speech bubble stays when its text wraps onto a new line. */
export const SPEECH_WRAP_EXTRA = 2;
/** Dimmest the cockpit and viewport lights get when the battery is dead. */
export const COCKPIT_MIN = 0.12;
/** Seconds the sub can hold its breath after the air runs out. */
export const BREATH_TIME = 5;
/** Fraction of the air tank at or below which surfacing gets a deep breath. */
export const LOW_AIR = 0.2;
/** Fraction of the oxygen tank left when an oxygen candle lights itself at CANDLE_MIN_DEPTH or deeper. */
export const CANDLE_AIR = 0.15;
/** Same, shallower than CANDLE_MIN_DEPTH, so the player gets more chance to surface first. */
export const CANDLE_AIR_SHALLOW = 0.1;
/** Depth in meters where a candle switches from the shallow to the deep trigger. */
export const CANDLE_MIN_DEPTH = 100;
/** Rays a sonar ping casts to find terrain. */
export const SONAR_RAYS = 180;
/** Treasure worth at least this much sets off the ship's detector when the ship passes within the range (px) of it. */
export const VALUABLE_TREASURE = 200;
export const TREASURE_DETECT_RANGE = 150;
/** How fast a sonar ring expands, as a multiple of the sonar's range per second. */
export const SONAR_RING_SPEED = 1.8;
/** The game draws at most this many frames per second, which saves heat and battery on fast displays. */
export const MAX_FPS = 60;
/** The canvas is drawn with at most this many pixels, so very large or high-density screens do not overload the GPU. */
export const MAX_CANVAS_PIXELS = 2_800_000;
/** Depth in meters below which the spotlight and the sonar switch on, by day and at night (or on a moon). A few meters of slack stop them flickering at the edge. */
export const LAMP_ON_DEPTH_DAY = 50;
export const LAMP_ON_DEPTH_NIGHT = 25;
export const SONAR_ON_DEPTH_DAY = 100;
export const SONAR_ON_DEPTH_NIGHT = 100;
/** By day in open water, outside the caves, they switch on deeper. */
export const LAMP_ON_DEPTH_OPEN = 150;
export const SONAR_ON_DEPTH_OPEN = 250;
export const SWITCH_SLACK = 7;

/** How far around the sub (or ship) the minimap is revealed, in px. */
export const MAP_REVEAL_RADIUS = 450;
/** Fraction of a zone's dim-to-full darkness range at which the map stops revealing without a light (about 5% of daylight left). */
export const MAP_BLIND_DEPTH = 0.95;

/** Seconds the sub takes to crumple before the flash, and until the wreck message appears. */
export const IMPLODE_COLLAPSE = 0.05;
export const IMPLODE_MESSAGE = 1;

/** Minimap px below the surface over which the unexplored shadow fades in from clear. */
export const MAP_SURFACE_FADE = 70;

/** Widest stretch of world the minimap squeezes into its frame; a longer zone keeps this scale and the map scrolls sideways. */
export const MAP_MAX_WIDTH = 11340;

/** A suffocated sub sinks at SINK_SLOW px/s near the surface and speeds up to SINK_FAST by SINK_RAMP_M meters down. */
export const SINK_SLOW = 25;
export const SINK_FAST = 100;
export const SINK_RAMP_M = 150;

/** Meters above the depth rating that show yellow on the depth meter, and how far the red crush zone below it is drawn. */
export const DEPTH_WARN_RANGE = 40;
export const CRUSH_DEPTH_SHOWN = 6000;

/** How far outside the screen, in px, a dropped weight can still be heard hitting the bottom (100 m). */
export const WEIGHT_HEARING_MARGIN = 1000;

/** In the Crimson Sea's deep cave: the depth in meters that wakes the monster, the pause before it rises, and its chase speeds in px/s. */
export const MONSTER_DEPTH = 2400;
export const MONSTER_WAIT = 2;
export const MONSTER_SPEED = 287.5;
export const MONSTER_SURGE = 387.5;
/** After the sub docks, the leviathan lurks this many meters under the ship. */
export const MONSTER_WATCH_DEPTH = 100;

/** How much bigger the monster is drawn and collides than its base design, and how many head positions its body follows (16 px apart). */
export const MONSTER_SCALE = 1.7;
export const MONSTER_TRAIL = 150;

/** Once the leviathan takes the sub: seconds it is pulled into the open mouth, then seconds the jaws take to shut. */
export const SWALLOW_CLOSE = 1.4;
export const SWALLOW_SHUT = 0.6;

/** The Crimson Sea's instruments glitch for this many seconds, then again after a random wait between the two lengths. */
export const GLITCH_TIME = 3;
export const GLITCH_GAP: [number, number] = [20, 20];
/** Seconds after the wreck message appears before the instruments glitch. */
export const DEATH_GLITCH_DELAY = 1;
/** Seconds the front glass takes to crack after a fatal hit, before the wreck message. */
export const CRACK_TIME = 0.9;

/** The zoom while the test panel's fast mode is on, wider than any zone's own. */
export const DEBUG_ZOOM = 0.3;

/** Holding the boost key while sailing: how many times faster the ship goes, and how far the camera zooms out at full boost. */
export const BOOST_SPEED = 3;
export const BOOST_ZOOM = 0.62;
/** The submarine's boost: how many times faster it goes while boosting. */
export const SUB_BOOST_SPEED = 1.5;

/** Seconds the crane hook takes to reel all the way up or down. */
export const HOOK_TIME = 1;
/** Depth in meters past which the crane hook reels up; above it the hook stays down for docking. */
export const HOOK_RETRACT_DEPTH = 35;
/** Once reeled up, the hook only drops again when the sub rises above this depth in meters. */
export const HOOK_DROP_DEPTH = 30;
/** How far below the mounting spot the idle hook hangs, in px. */
export const HOOK_DROP = 30;
/** How high the crane lifts the docked sub above the waterline, in px. */
export const HOIST_HEIGHT = 36;
/** Seconds the crane takes to lower the sub after dive is pressed, and to hoist it back up. */
export const HOIST_LOWER_TIME = 1;
export const HOIST_RAISE_TIME = 1.2;
/** The sub is released into the water once it is this far down (0 is the waterline, 1 fully hoisted). */
export const HOIST_RELEASE = 0.25;

/** Spotlight aim: degrees below the heading after a tap of down, seconds of holding down before it points straight below, total sway in degrees when idle and when steering, and how quickly it tilts. */
export const LAMP_PITCH_DOWN = 70;
export const LAMP_PITCH_FORWARD = 12;
export const LAMP_HOLD_TIME = 0.35;
export const LAMP_SWAY_IDLE = 7.5;
export const LAMP_SWAY_STEER = 1.5;
export const LAMP_TILT_RATE = 1.5;
/** How quickly the beam moves between aims (down vs forward); lower is slower. */
export const LAMP_AIM_RATE = 0.7;

/** Battery spent per second while the sub holds its depth. */
export const DEPTH_HOLD_DRAIN = 5;
export const HOLD_COAST_M = 10;
/** Propeller sound level while the sub holds its depth, as a fraction of its driving volume. */
export const HOLD_MOTOR_VOLUME = 0.5;
/** Extra engine volume at full boost, as a fraction of the normal level (ship and sub). */
export const BOOST_ENGINE_VOLUME = 0.8;
/** Extra engine pitch at full boost, as a fraction of normal playback speed (ship and sub). */
export const BOOST_ENGINE_PITCH = 0.15;

/** How many times wider than the original design the islands are, above and below the waterline. */
export const ISLAND_WIDTH = 2;

/** Fraction of the listed kelp, rocks, bones and cave stones that actually get placed. */
export const SCENERY_DENSITY = 0.3;

/** How close the ship may sail to either end of a zone; enough that the sub's mount, SUB_DOCK_OFFSET behind it, is still inside the sub's reach. */
export const SHIP_MARGIN = 300;



/** A provoked orca chases at this speed (px/s) until the sub is this far away (about five screens) or docks. */
export const ORCA_CHASE_SPEED = 250;
export const ORCA_LOSE_RANGE = 3500;

/** Seconds into the radio call when the static moves from the sub over to the ship's side. */
export const RADIO_FX_SWITCH = 4.4;

/** How far the sub's arm reaches, and where it mounts on the sub. */
export const CLAW_REACH = 50;
export const CLAW_MOUNT = { x: 2, y: 24 };
