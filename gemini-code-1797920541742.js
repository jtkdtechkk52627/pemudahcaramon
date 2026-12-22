/* =====================================================================
 * js/map.js — Kolej Kediaman 5 (KK5) Rotated 90° Clockwise
 * Tile size: 32px. Map grid: 56 × 42 tiles.
 * Exact bands (West → East):
 *  - Top: Episcia (E), Inner Parking, Dobi, Block Pentadbiran (F), Bola Tampar
 *  - Upper-mid: Dahlia (D), Camelia (C), Dataran Dayasari, Azalea (A), Rumah Pengetua
 *  - Mid (North of Road): Surau, Taman, Bougainvilla (B), Padang Bola Sepak
 *  - Main Road: East → West, curving South to Bottom-Left Gate
 *  - Bottom (South of Road): Outer Parking & Pondok Pengawal (BL),
 *    Angled Gelanggang Permainan (LL), Tempat Berkumpul / Assembly Court (BC),
 *    Astaka & Kafe Griyasari (East just south of road), Gelanggang Tenis (BR).
 * ===================================================================== */

window.PM_MAP = (() => {
  const W = 56;
  const H = 42;
  const grid = Array.from({ length: H }, () => new Uint8Array(W));

  const SOLID = new Set([6, 8, 9, 10, 14, 16, 22, 25, 26, 27, 28, 31, 32, 34, 35, 36, 37, 38, 39, 40, 41]);

  function fill(x0, y0, x1, y1, tile) {
    for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) {
      for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) {
        grid[y][x] = tile;
      }
    }
  }

  function addDorm(x0, y0, w, h, doorX, roofTile = 9, wallTile = 10) {
    fill(x0, y0, x0 + w - 1, y0 + h - 3, roofTile);
    fill(x0, y0 + h - 2, x0 + w - 1, y0 + h - 1, wallTile);
    grid[y0 + h - 1][doorX] = 11; // Doorway
  }

  // Base lush grass & perimeter tree ring
  fill(0, 0, W - 1, H - 1, 0);
  fill(0, 0, W - 1, 1, 6);
  fill(0, H - 2, W - 1, H - 1, 6);
  fill(0, 0, 1, H - 1, 6);
  fill(W - 2, 0, W - 1, H - 1, 6);

  // Main connecting pedestrian walkways
  fill(2, 9, 53, 10, 1);
  fill(2, 17, 53, 18, 1);
  fill(2, 2, 53, 8, 0);
  fill(2, 11, 53, 16, 0);
  fill(2, 19, 53, 24, 0);

  // Vertical connectors between bands
  fill(11, 2, 11, 24, 1);
  fill(19, 2, 21, 10, 1);
  fill(21, 11, 21, 24, 1);
  fill(35, 11, 35, 24, 1);
  fill(45, 9, 45, 24, 1);
  fill(51, 19, 53, 24, 1);

  /* --- TOP EDGE (West → East) --- */
  // Episcia (Block E)
  addDorm(2, 2, 9, 6, 6, 9, 10);
  fill(2, 8, 10, 8, 1);

  // Inner Tempat Letak Kereta
  fill(12, 2, 18, 7, 30);
  grid[3][13] = 31; grid[3][16] = 31; grid[6][13] = 31;
  fill(12, 8, 18, 8, 1);

  // Dobi
  addDorm(20, 2, 7, 5, 23, 9, 38);
  fill(20, 7, 26, 8, 1);

  // Block Pentadbiran (Block F)
  addDorm(28, 2, 11, 6, 33, 9, 10);
  fill(28, 8, 38, 8, 1);

  // Gelanggang Bola Tampar
  fill(40, 2, 51, 8, 32); // perimeter fence
  fill(41, 3, 50, 7, 15); // sand court
  fill(42, 5, 49, 5, 16); // center net (sides x=41 & x=50 open!)
  fill(44, 8, 47, 8, 1);  // entrance gap

  /* --- UPPER-MIDDLE BAND (West → East) --- */
  // Dahlia (Block D)
  addDorm(2, 11, 9, 5, 6, 9, 10);
  fill(2, 16, 10, 16, 1);

  // Camelia (Block C)
  addDorm(12, 11, 9, 5, 16, 9, 10);
  fill(12, 16, 20, 16, 1);

  // Dataran Dayasari (grand central plaza)
  fill(22, 11, 34, 17, 12);
  grid[14][28] = 13; // mosaic emblem
  fill(24, 12, 26, 12, 35); // PTTK Registration Booth

  // Azalea (Block A)
  addDorm(36, 11, 9, 5, 40, 9, 10);
  fill(36, 16, 44, 16, 1);

  // Rumah Pengetua (far East, upper half)
  fill(46, 11, 53, 16, 8); // garden hedge border
  fill(47, 11, 52, 16, 7); // flower lawn
  addDorm(47, 11, 6, 5, 49, 39, 10);
  fill(48, 16, 51, 16, 1); // porch entrance

  /* --- MID STRIP NORTH OF MAIN ROAD (West → East) --- */
  // Surau (calm rest / Heal Spot)
  fill(2, 19, 11, 24, 1);
  fill(4, 19, 9, 21, 26); // golden dome roof
  fill(4, 22, 9, 22, 25); // islamic arch wall
  grid[22][6] = 11;       // doorway
  grid[23][6] = 33;       // HEAL MAT

  // Taman (lush garden & fountain pond — MulPub Gym)
  fill(13, 19, 24, 24, 7);
  fill(13, 22, 24, 22, 1);
  fill(17, 19, 20, 24, 1);
  fill(18, 21, 19, 21, 14); // fountain pond
  grid[20][15] = 40;
  grid[20][22] = 40;

  // Bougainvilla (Block B)
  addDorm(26, 19, 11, 5, 31, 9, 10);
  fill(26, 24, 36, 24, 7);
  fill(30, 24, 32, 24, 1);

  // Padang Bola Sepak
  fill(38, 19, 50, 24, 17);
  fill(38, 19, 50, 19, 18);
  fill(38, 24, 50, 24, 18);
  fill(44, 19, 44, 24, 19);

  /* --- MAIN ROAD (East → West, curving South to Bottom-Left Gate) --- */
  fill(9, 25, 53, 25, 5);   // north sidewalk
  fill(9, 26, 53, 26, 3);   // dashed center lane
  fill(9, 27, 53, 27, 2);   // south asphalt lane
  fill(9, 28, 53, 28, 5);   // south sidewalk

  // Crosswalks
  [18, 30, 43].forEach(cx => {
    fill(cx, 25, cx + 1, 25, 1);
    fill(cx, 26, cx + 1, 27, 42);
    fill(cx, 28, cx + 1, 28, 1);
  });

  // Curving vertical exit road at Bottom-Left past Pondok Pengawal
  fill(4, 25, 8, 41, 2);
  fill(6, 27, 6, 40, 4);    // vertical dashes
  fill(4, 41, 8, 41, 37);   // boom gate at exit boundary
  fill(3, 25, 3, 39, 5);
  fill(9, 29, 9, 39, 5);

  /* --- BOTTOM BAND (South of Main Road, West → East) --- */
  // Pondok Pengawal Keselamatan & Outer Parking (Bottom-Left)
  fill(10, 29, 15, 33, 1);
  fill(10, 30, 12, 31, 36);
  grid[31][11] = 11;
  fill(9, 34, 14, 38, 30);
  grid[35][10] = 31; grid[35][13] = 31; grid[37][10] = 31;
  fill(9, 39, 15, 39, 1);

  // Lower-Left Angled Gelanggang Permainan
  fill(15, 29, 23, 39, 1);
  fill(16, 30, 22, 38, 24);

  // Bottom-Center Tempat Berkumpul Semasa Kebakaran / Assembly Court (PNP Gym)
  fill(24, 29, 37, 39, 23);
  grid[29][24] = 34; // assembly signboard

  // Walkable lane separating PNP court & Astaka
  fill(38, 29, 38, 39, 1);

  // Astaka (East, just south of main road — TechLog & Endgame Stage)
  fill(39, 29, 44, 31, 29);
  fill(39, 32, 44, 32, 41); // Astaka blue/gold canopy roof
  fill(39, 33, 44, 34, 1);

  // Kafe Griyasari (Far East, just south of main road — KDM Gym & Heal Spot)
  fill(46, 29, 53, 34, 1);
  fill(47, 29, 52, 29, 27); // striped cafe awning
  grid[30][49] = 33;        // HEAL MAT (Free Meal!)
  grid[32][47] = 28;        // patio umbrella table
  grid[32][51] = 28;        // patio umbrella table

  // Bottom-Right Gelanggang Tenis
  fill(40, 35, 53, 40, 32); // perimeter fence
  fill(41, 36, 52, 39, 20); // teal court
  fill(41, 36, 52, 36, 21);
  fill(41, 39, 52, 39, 21);
  fill(46, 36, 46, 38, 22); // net (y=39 open!)
  fill(45, 35, 47, 35, 1);  // north court entrance

  // Signposts
  grid[17][28] = 34; // Dataran directory sign
  grid[24][25] = 34; // Taman / Main Road sign
  grid[29][46] = 34; // Kafe Griyasari sign

  /* --- Named KK5 Zones (for subtle entry popups) --- */
  const ZONES = [
    { name: "Episcia (Block E)", x: 2, y: 2, w: 9, h: 7 },
    { name: "Tempat Letak Kereta", x: 12, y: 2, w: 7, h: 7 },
    { name: "Dobi", x: 20, y: 2, w: 7, h: 7 },
    { name: "Block Pentadbiran (F)", x: 28, y: 2, w: 11, h: 9 },
    { name: "Gelanggang Bola Tampar", x: 40, y: 2, w: 12, h: 7 },
    { name: "Dahlia (Block D)", x: 2, y: 11, w: 9, h: 6 },
    { name: "Camelia (Block C)", x: 12, y: 11, w: 9, h: 6 },
    { name: "Dataran Dayasari", x: 22, y: 11, w: 13, h: 7 },
    { name: "Azalea (Block A)", x: 36, y: 11, w: 9, h: 6 },
    { name: "Rumah Pengetua", x: 46, y: 11, w: 8, h: 6 },
    { name: "Surau KK5", x: 2, y: 19, w: 10, h: 6 },
    { name: "Taman", x: 13, y: 19, w: 12, h: 6 },
    { name: "Bougainvilla (Block B)", x: 26, y: 19, w: 11, h: 6 },
    { name: "Padang Bola Sepak", x: 38, y: 19, w: 13, h: 6 },
    { name: "Jalan Utama KK5", x: 4, y: 25, w: 50, h: 4 },
    { name: "Pondok Pengawal Keselamatan", x: 9, y: 29, w: 6, h: 5 },
    { name: "Tempat Letak Kereta (Luar)", x: 9, y: 34, w: 6, h: 6 },
    { name: "Gelanggang Permainan", x: 15, y: 29, w: 8, h: 11 },
    { name: "Tempat Berkumpul Semasa Kebakaran", x: 24, y: 29, w: 14, h: 11 },
    { name: "Astaka KK5", x: 39, y: 29, w: 6, h: 6 },
    { name: "Kafe Griyasari", x: 46, y: 29, w: 8, h: 6 },
    { name: "Gelanggang Tenis", x: 40, y: 35, w: 14, h: 6 }
  ];

  const SIGNS = {
    "28,17": "DATARAN DAYASARI: Utara = Block F (Kak Lin & Kak Kirah) | Barat = Surau & Taman | Timur = Azalea & Rumah Pengetua | Selatan = Jalan Utama.",
    "25,24": "TAMAN KK5: Kawasan Biro MulPub. Hati-hati lampu flash!",
    "46,29": "KAFE GRIYASARI: Makan free untuk pulihkan Tenaga! Ketua KDM (Tesek) di patio.",
    "24,29": "TEMPAT BERKUMPUL SEMASA KEBAKARAN (A,B,C,D,E,F,H) — Kawasan Biro PNP."
  };

  /* Healing / Rest Mats */
  const HEAL_SPOTS = [
    { x: 6, y: 23, name: "Surau KK5", msg: "Tenang & damai di Surau... Tenaga seluruh skuad pulih sepenuhnya!" },
    { x: 49, y: 30, name: "Kafe Griyasari", msg: "Makan nasi goreng + teh ais free kat Kafe Griyasari! Tenaga seluruh skuad pulih 100%!" }
  ];

  /* Exact NPC Positions (3 Advisors + 36 Biro PMs + 4 MT + Final Boss Trigger) */
  const ADVISOR_NPCS = [
    { id: "kak_lin", x: 31, y: 9, dir: "down", skin: "#e8b48a", hair: "#2b1d14", shirt: "#0f766e", accent: "#fef08a", hijab: true },
    { id: "kak_kirah", x: 35, y: 9, dir: "down", skin: "#f0c39d", hair: "#2b1d14", shirt: "#b45309", accent: "#fde68a", hijab: true },
    { id: "master", x: 49, y: 16, dir: "down", skin: "#d99f72", hair: "#e2e8f0", shirt: "#1e293b", accent: "#fbbf24", specs: true, crown: true }
  ];

  // Trainers keyed by exact roster name (36 Biro PMs on map)
  const PM_POSITIONS = {
    // DNK Gym (Pondok Pengawal Keselamatan — Recommended #1)
    "Goon": { x: 11, y: 29, dir: "left", level: 7 },
    "MimiMamu": { x: 10, y: 33, dir: "left", level: 4 },
    "MarWished": { x: 14, y: 31, dir: "up", level: 5 },
    "Fatin": { x: 7, y: 32, dir: "right", level: 4 },
    "Aoni": { x: 7, y: 36, dir: "up", level: 5 },

    // PTTK Gym (Block F / Dataran Dayasari — #2)
    "Damwep": { x: 25, y: 13, dir: "down", level: 9 },
    "Naib Johan": { x: 23, y: 14, dir: "right", level: 6 },
    "Shalom": { x: 27, y: 13, dir: "down", level: 6 },
    "BSJ": { x: 30, y: 12, dir: "down", level: 7 },
    "HusHasNa": { x: 22, y: 16, dir: "right", level: 7 },

    // KDM Gym (Kafe Griyasari patio — #3)
    "Tesek": { x: 49, y: 33, dir: "up", level: 11 },
    "Syadidi": { x: 46, y: 31, dir: "right", level: 8 },
    "Daddy AR": { x: 48, y: 31, dir: "down", level: 8 },
    "Epoool": { x: 52, y: 31, dir: "left", level: 9 },
    "Uhlisya": { x: 53, y: 33, dir: "left", level: 9 },

    // TechLog Gym (Astaka / Padang edge — #4)
    "Fao Tei": { x: 41, y: 29, dir: "up", level: 13 },
    "Jeruk": { x: 39, y: 30, dir: "right", level: 10 },
    "Lulu": { x: 44, y: 30, dir: "left", level: 10 },
    "SmallPah": { x: 38, y: 24, dir: "down", level: 11 },
    "TallPah": { x: 49, y: 24, dir: "down", level: 11 },

    // MulPub Gym (Taman — #5)
    "Qismis": { x: 18, y: 23, dir: "down", level: 15 },
    "Majang": { x: 14, y: 22, dir: "right", level: 12 },
    "Adam Haikal": { x: 16, y: 21, dir: "down", level: 12 },
    "Daal": { x: 21, y: 22, dir: "left", level: 13 },
    "Dani Bah": { x: 23, y: 20, dir: "down", level: 13 },

    // PNP Gym (Tempat Berkumpul Semasa Kebakaran — #6)
    "High": { x: 30, y: 34, dir: "up", level: 18 },
    "Kandaq": { x: 26, y: 31, dir: "down", level: 14 },
    "Izzuh": { x: 34, y: 31, dir: "down", level: 15 },
    "Sharifah Nadia": { x: 26, y: 36, dir: "right", level: 15 },
    "Qiqeel": { x: 34, y: 36, dir: "left", level: 16 },
    "Ratu Carut": { x: 30, y: 38, dir: "up", level: 16 },

    // Suksen Gym (Bola Tampar / Padang / Tenis — #7)
    "Yayer": { x: 49, y: 37, dir: "left", level: 20 },
    "Aleeya": { x: 45, y: 7, dir: "down", level: 17 },
    "Izman": { x: 41, y: 21, dir: "down", level: 17 },
    "Iman": { x: 47, y: 22, dir: "left", level: 18 },
    "Arissa": { x: 43, y: 37, dir: "right", level: 18 }
  };

  // MT Elite Four & Final Boss stand at Dataran Dayasari / Astaka Stage once Master unlocks endgame
  const MT_ORDER = [
    { name: "Cahzi", level: 22, x: 28, y: 15 },
    { name: "Deea", level: 23, x: 28, y: 15 },
    { name: "Tg. Malim", level: 24, x: 28, y: 15 },
    { name: "Deli", level: 25, x: 28, y: 15 }
  ];

  function isWalkable(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= W || ty >= H) return false;
    return !SOLID.has(grid[ty][tx]);
  }

  function getZoneAt(tx, ty) {
    for (const z of ZONES) {
      if (tx >= z.x && tx < z.x + z.w && ty >= z.y && ty < z.y + z.h) return z.name;
    }
    return "Kolej Kediaman 5";
  }

  function getHealAt(tx, ty) {
    return HEAL_SPOTS.find(h => h.x === tx && h.y === ty) || null;
  }

  return {
    W,
    H,
    grid,
    SPAWN: { x: 28, y: 15, dir: "up" },
    ENDGAME_STAGE: { x: 41, y: 30 }, // Astaka stage trigger (also mirrored at Dataran center)
    DATARAN_STAGE: { x: 28, y: 13 },
    ZONES,
    SIGNS,
    HEAL_SPOTS,
    ADVISOR_NPCS,
    PM_POSITIONS,
    MT_ORDER,
    isWalkable,
    getZoneAt,
    getHealAt
  };
})();