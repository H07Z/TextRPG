/**
 * Battle-scene backdrops for auto-hunt and auto-descend view.
 * Uses low-contrast, monochromatic ASCII environment landscapes + region color palettes.
 */

export interface SceneTheme {
  /** Vertical sky gradient (top → horizon). */
  sky: string;
  /** Ground plane wash, layered over the bottom of the scene. */
  ground: string;
  /** Thin horizon rule colour. */
  horizon: string;
  /** Ambient particles (stars, embers, snow, spores…). */
  particle: string;
  /** How visible the particle layer is, 0–1. */
  particleOpacity: number;
  /** Short caption shown on the scene. */
  label: string;
  /** Low-contrast ASCII environment backdrop lines. */
  asciiBg: string[];
}

const DEFAULT_SCENE: SceneTheme = {
  sky: "linear-gradient(180deg, #080b14 0%, #0e1424 40%, #151c30 70%, #1a2238 100%)",
  ground: "linear-gradient(180deg, transparent, rgba(217,164,65,0.05) 40%, rgba(217,164,65,0.09))",
  horizon: "rgba(217,164,65,0.10)",
  particle: "#ffffff",
  particleOpacity: 0.25,
  label: "The Verge",
  asciiBg: [
    ` .========================================================================. `,
    ` | ::  /\\                            /\\                            /\\  :: | `,
    ` | :: /  \\                          /  \\                          /  \\ :: | `,
    ` | :: |  |                          |  |                          |  | :: | `,
    ` |_|_|__|___________________________|__|__________________________|_|_|_| `,
    `[========================================================================]`,
    ` |  _  _   _  _   _  _   _  _   _  _   _  _   _  _   _  _   _  _   _  _   | `,
    ` |_|_||_|_|_||_|_|_||_|_|_||_|_|_||_|_|_||_|_|_||_|_|_||_|_|_||_|_|_||_|_| `,
  ],
};

/** Dedicated 8-bit pixel-art style Dungeon / Cavern ASCII backdrop for Everdark Rift & Dungeons */
export const RIFT_SCENE: SceneTheme = {
  sky: "linear-gradient(180deg, #04030a 0%, #0a0818 45%, #120e28 75%, #1a1638 100%)",
  ground: "linear-gradient(180deg, transparent, rgba(140,110,255,0.06) 40%, rgba(120,90,230,0.12))",
  horizon: "rgba(160,130,255,0.20)",
  particle: "#c8b8ff",
  particleOpacity: 0.35,
  label: "The Everdark Rift (Dungeon)",
  asciiBg: [
    ` .========================================================================. `,
    ` | ::  /\\                            /\\                            /\\  :: | `,
    ` | :: /  \\                          /  \\                          /  \\ :: | `,
    ` | :: |  |                          |  |                          |  | :: | `,
    ` | :: |  |~~~~~~~~~~~~~~~)(~~~~~~~~~|  |~~~~~~~~~~~~~~~)(~~~~~~~~~|  | :: | `,
    ` | :: |  |               ||         |  |               ||         |  | :: | `,
    ` |_|_|__|________________||_________|__|_______________||_________|__|_|_| `,
    `[========================================================================]`,
    ` |  _  _   _  _   _  _   _  _   _  _   _  _   _  _   _  _   _  _   _  _   | `,
    ` | | || | | || | | || | | || | | || | | || | | || | | || | | || | | || | | `,
    ` |_|_||_|_|_||_|_|_||_|_|_||_|_|_||_|_|_||_|_|_||_|_|_||_|_|_||_|_|_||_|_| `,
    `/========================================================================\\`,
  ],
};

export const SCENE_THEMES: Record<string, SceneTheme> = {
  // Lantern-lit river village — warm amber glow over dark blue dusk.
  eldermere: {
    sky: "linear-gradient(180deg, #070a12 0%, #101827 45%, #1b2334 75%, #241f1a 100%)",
    ground: "linear-gradient(180deg, transparent, rgba(230,170,80,0.07) 40%, rgba(230,170,80,0.13))",
    horizon: "rgba(230,170,80,0.16)",
    particle: "#ffd9a0",
    particleOpacity: 0.32,
    label: "Lantern-lit fields",
    asciiBg: [
      `       ___|___                                ___|___       `,
      `       \\  |  /                                \\  |  /       `,
      `        \\ | /                                  \\ | /        `,
      `  =======|o|=======                      =======|o|=======  `,
      `        / | \\                                  / | \\        `,
      `       /  |  \\                                /  |  \\       `,
      `      |=======|                              |=======|      `,
      `  .---'-------'---.                      .---'-------'---.  `,
      `  |               |                      |               |  `,
      `  |  o     o     o|                      |  o     o     o|  `,
      `==|===============|======================|===============|==`,
    ],
  },
  // Ancient tally-forest — deep green canopy dark.
  whisperbark: {
    sky: "linear-gradient(180deg, #050a08 0%, #0b1710 45%, #10241a 75%, #16301f 100%)",
    ground: "linear-gradient(180deg, transparent, rgba(90,190,120,0.06) 40%, rgba(60,150,90,0.12))",
    horizon: "rgba(110,200,140,0.14)",
    particle: "#9fe8b8",
    particleOpacity: 0.22,
    label: "Under the tally-trees",
    asciiBg: [
      `    ,@@@@@,             ,@@@@@@@@,            ,@@@@@,       `,
      `  ,@@@@@@@@@,         ,@@@@@@@@@@@@,        ,@@@@@@@@@,     `,
      ` @@@@@@@@@@@@@       @@@@@@@@@@@@@@@@      @@@@@@@@@@@@@    `,
      `  @@@  |||  @@@       @@@@  ||||  @@@@      @@@  |||  @@@   `,
      `   @@\\ ||| /@@         @@\\  ||||  /@@        @@\\ ||| /@@    `,
      `    ===\\|/===           ===\\||||/===          ===\\|/===     `,
      `       |||                 ||||                  |||        `,
      `       |||                 ||||                  |||        `,
      `_______|||_________________||||__________________|||________`,
    ],
  },
  // Frost-bitten barrow moor — pale, cold, bleached.
  cairnfall: {
    sky: "linear-gradient(180deg, #080c14 0%, #131b28 45%, #1d2836 75%, #26313f 100%)",
    ground: "linear-gradient(180deg, transparent, rgba(180,205,235,0.07) 40%, rgba(180,205,235,0.13))",
    horizon: "rgba(190,215,240,0.18)",
    particle: "#dceaff",
    particleOpacity: 0.42,
    label: "Frost-bitten moor",
    asciiBg: [
      `      .=======.                                .=======.    `,
      `     /  _____  \\                              /  _____  \\   `,
      `    |  /     \\  |                            |  /     \\  |  `,
      `    | |  o o  | |                            | |  o o  | |  `,
      `    |_|_______|_|                            |_|_______|_|  `,
      `   [===========]                            [===========]   `,
      `   /  _  _   _  \\                          /  _  _   _  \\  `,
      `  |  | || | | |  |                        |  | || | | |  |  `,
      `__|_ |_||_|_|_|__|_______________________|_|_||_|_|_|__|_|__`,
    ],
  },
  // Permanent thunderhead — violet storm light.
  skyfang: {
    sky: "linear-gradient(180deg, #06070f 0%, #131033 45%, #1d1a44 75%, #2a2450 100%)",
    ground: "linear-gradient(180deg, transparent, rgba(150,140,255,0.07) 40%, rgba(130,120,240,0.13))",
    horizon: "rgba(165,155,255,0.20)",
    particle: "#cbc4ff",
    particleOpacity: 0.30,
    label: "Beneath the thunderhead",
    asciiBg: [
      `       /\\                                          /\\       `,
      `      /  \\        /\\                            /  \\        `,
      `     /    \\      /  \\     /\\                   /    \\       `,
      `    /      \\    /    \\   /  \\                 /      \\      `,
      `   /        \\  /      \\ /    \\               /        \\     `,
      `  /==========\\/========\\======\\             /==========\\    `,
      ` /            \\        /       \\           /            \\   `,
      `/______________\\______/_________\\_________/______________\\  `,
    ],
  },
  // Glass desert — hot amber haze.
  sunsear: {
    sky: "linear-gradient(180deg, #140b05 0%, #2a1608 45%, #3d240c 75%, #4d3211 100%)",
    ground: "linear-gradient(180deg, transparent, rgba(255,190,90,0.09) 40%, rgba(255,170,60,0.16))",
    horizon: "rgba(255,200,110,0.22)",
    particle: "#ffe0a8",
    particleOpacity: 0.28,
    label: "Fused glass flats",
    asciiBg: [
      `       /\\                                          /\\       `,
      `      /  \\                                        /  \\      `,
      `     | || |                                      | || |     `,
      `     | || |        .----------------.            | || |     `,
      `     | || |       /                  \\           | || |     `,
      `   ._|_||_|_     /                    \\        ._|_||_|_    `,
      `  /=========\\===/======================\\======/=========\\   `,
      ` /           \\ /                        \\    /           \\  `,
    ],
  },
  // Black water and flowering rot — sickly green swamp.
  mirebloom: {
    sky: "linear-gradient(180deg, #040a08 0%, #0a1712 45%, #102019 75%, #16291f 100%)",
    ground: "linear-gradient(180deg, transparent, rgba(120,210,140,0.07) 40%, rgba(90,180,110,0.14))",
    horizon: "rgba(130,220,150,0.16)",
    particle: "#b6f5c8",
    particleOpacity: 0.35,
    label: "Black water, no horizon",
    asciiBg: [
      `      /\\                                            /\\      `,
      `     /  \\       ,~~~~~.                            /  \\     `,
      `    /    \\     (       )                          /    \\    `,
      `   |  ||  |     ~-...-~                          |  ||  |   `,
      `   |  ||  |   ~~~~~~~~~~~~~~~~~                  |  ||  |   `,
      `  /|__||__|\\=/=================\\================/|__||__|\\  `,
      ` /          /                   \\              /          \\ `,
    ],
  },
  // Unburied war under grey light — desaturated ash.
  rendfields: {
    sky: "linear-gradient(180deg, #0a0a0c 0%, #16171a 45%, #1f2024 75%, #292a2e 100%)",
    ground: "linear-gradient(180deg, transparent, rgba(200,200,205,0.05) 40%, rgba(170,170,180,0.11))",
    horizon: "rgba(200,200,210,0.14)",
    particle: "#d8d8de",
    particleOpacity: 0.24,
    label: "Grey light, unburied",
    asciiBg: [
      `     /|                                            /|       `,
      `    / |                                           / |       `,
      `   /__|=====.                                    /__|=====. `,
      `      |                                             |       `,
      `      |            \\===/           \\===/            |       `,
      `   .=='==.        [=====]         [=====]        .=='==.    `,
      `  /=======\\======/=======\\=======/=======\\======/=======\\   `,
    ],
  },
  // Machine-cut caverns — near-black with forge red.
  deepworks: {
    sky: "linear-gradient(180deg, #060406 0%, #120a0a 45%, #1a0e0d 75%, #241310 100%)",
    ground: "linear-gradient(180deg, transparent, rgba(255,110,60,0.07) 40%, rgba(230,90,45,0.14))",
    horizon: "rgba(255,120,70,0.20)",
    particle: "#ffb08a",
    particleOpacity: 0.30,
    label: "Past where light is legal",
    asciiBg: [
      `   |======|                                    |======|     `,
      `   | (o)  |                                    | (o)  |     `,
      `   |  ||  |          .--------------.          |  ||  |     `,
      `   |  ||  |         /                \\         |  ||  |     `,
      `  /|__||__|\\=======/==================\\=======/|__||__|\\    `,
      ` /          \\     /                    \\     /          \\   `,
    ],
  },
  // Basalt under a burning sky — deep red.
  cinderclaw: {
    sky: "linear-gradient(180deg, #100305 0%, #2a0709 45%, #3d0d0d 75%, #4d1512 100%)",
    ground: "linear-gradient(180deg, transparent, rgba(255,90,60,0.10) 40%, rgba(230,60,40,0.18))",
    horizon: "rgba(255,110,80,0.26)",
    particle: "#ff9e7a",
    particleOpacity: 0.40,
    label: "Under a burning sky",
    asciiBg: [
      `   /\\/\\/\\/\\                                    /\\/\\/\\/\\     `,
      `   ||||||||                                    ||||||||     `,
      `   ||||||||          ,============,            ||||||||     `,
      `   ||||||||         /  /\\      /\\  \\           ||||||||     `,
      `  /========\\=======/==/  \\====/  \\==\\=========/========\\    `,
      ` /          \\     /    \\    /    \\  \\        /          \\   `,
    ],
  },
  // Where the world stops being specific — void violet.
  nullspire: {
    sky: "linear-gradient(180deg, #05040a 0%, #0d0a1c 45%, #150f2b 75%, #1e163a 100%)",
    ground: "linear-gradient(180deg, transparent, rgba(190,150,255,0.07) 40%, rgba(160,120,240,0.14))",
    horizon: "rgba(200,165,255,0.22)",
    particle: "#e0ccff",
    particleOpacity: 0.34,
    label: "Where the map ends",
    asciiBg: [
      `     .==.                   ✦                    .==.       `,
      `    /    \\        ✦                             /    \\      `,
      `   |  ||  |                 .--------.         |  ||  |     `,
      `   |  ||  |                /          \\        |  ||  |     `,
      `  /|__||__|\\==============/============\\======/|__||__|\\    `,
    ],
  },
};

export function sceneFor(regionId: string, isRiftOrDungeon = false): SceneTheme {
  if (isRiftOrDungeon) return RIFT_SCENE;
  return SCENE_THEMES[regionId] ?? DEFAULT_SCENE;
}
