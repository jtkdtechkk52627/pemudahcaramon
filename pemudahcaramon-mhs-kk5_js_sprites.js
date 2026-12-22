/* =====================================================================
 * js/sprites.js — GBA FireRed-style Procedural Pixel Art Generator
 * Renders crisp 16x16 tiles (drawn at 32px), 4-dir overworld characters,
 * battle portraits, advisor NPCs, and Final Boss Aizat Amdan.
 * ===================================================================== */

window.PM_SPRITES = (() => {
  const TS = 32; // logical tile size in px

  // Deterministic pseudo-random helper for tile texture variety
  const hash = (a, b) => {
    let x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
    return x - Math.floor(x);
  };

  // Draw crisp pixel rectangle on a 16x16 logical grid scaled to TS=32
  function pRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * 2, y * 2, w * 2, h * 2);
  }

  // Tile renderer (t = tile ID, tx/ty = grid coordinates, tick = anim time in sec)
  function drawTile(ctx, t, tx, ty, sx, sy, tick) {
    const h = hash(tx, ty);
    ctx.save();
    ctx.translate(sx, sy);

    switch (t) {
      case 0: // GRASS
        pRect(ctx, 0, 0, 16, 16, (tx + ty) % 2 === 0 ? "#5aa84f" : "#56a34b");
        if (h > 0.72) {
          pRect(ctx, 3, 5, 2, 1, "#4a8e41");
          pRect(ctx, 10, 11, 2, 1, "#6ec060");
        } else if (h < 0.22) {
          pRect(ctx, 11, 4, 1, 2, "#4a8e41");
          pRect(ctx, 4, 12, 2, 1, "#6ec060");
        }
        break;

      case 1: // PATH (tiled concrete walkway)
        pRect(ctx, 0, 0, 16, 16, "#dfd3b8");
        pRect(ctx, 0, 15, 16, 1, "#c2b393");
        pRect(ctx, 15, 0, 1, 16, "#c2b393");
        pRect(ctx, 1, 1, 13, 1, "#ede4cf");
        if (h > 0.78) pRect(ctx, 6, 8, 2, 1, "#c7b897");
        break;

      case 2: // ROAD (dark asphalt)
        pRect(ctx, 0, 0, 16, 16, "#374151");
        if (h > 0.65) pRect(ctx, 4, 4, 1, 1, "#4b5563");
        if (h < 0.3) pRect(ctx, 11, 12, 1, 1, "#27303d");
        break;

      case 3: // ROAD_DASH_H (horizontal dashed center line)
        pRect(ctx, 0, 0, 16, 16, "#374151");
        pRect(ctx, 2, 7, 12, 2, "#f8fafc");
        break;

      case 4: // ROAD_DASH_V (vertical dashed center line)
        pRect(ctx, 0, 0, 16, 16, "#374151");
        pRect(ctx, 7, 2, 2, 12, "#f8fafc");
        break;

      case 5: // SIDEWALK / CURB
        pRect(ctx, 0, 0, 16, 16, "#9ca3af");
        pRect(ctx, 0, 0, 16, 1, "#cbd5e1");
        pRect(ctx, 0, 15, 16, 1, "#6b7280");
        pRect(ctx, 7, 0, 1, 16, "#858d9a");
        break;

      case 6: // TREE (solid lush tropical tree)
        pRect(ctx, 0, 0, 16, 16, "#4e9644");
        pRect(ctx, 2, 12, 12, 3, "rgba(0,0,0,0.22)");
        pRect(ctx, 6, 10, 4, 5, "#6b4423");
        pRect(ctx, 7, 10, 1, 5, "#8a5a32");
        pRect(ctx, 2, 2, 12, 9, "#1f6e33");
        pRect(ctx, 1, 4, 14, 6, "#28843f");
        pRect(ctx, 3, 1, 10, 4, "#3ca353");
        pRect(ctx, 4, 2, 4, 2, "#5ec46a");
        pRect(ctx, 9, 5, 3, 2, "#3ea855");
        break;

      case 7: // FLOWER (bougainvillea grass)
        pRect(ctx, 0, 0, 16, 16, "#5aa84f");
        const sway = Math.sin(tick * 2.5 + tx * 0.8) > 0.35 ? 1 : 0;
        const fcol = (tx + ty) % 3 === 0 ? "#ec4899" : (tx + ty) % 3 === 1 ? "#facc15" : "#fb7185";
        pRect(ctx, 3 + sway, 4, 2, 2, fcol);
        pRect(ctx, 4 + sway, 4, 1, 1, "#fff");
        pRect(ctx, 10 - sway, 10, 2, 2, fcol);
        pRect(ctx, 10 - sway, 11, 1, 1, "#fff");
        pRect(ctx, 5, 11, 1, 2, "#387532");
        break;

      case 8: // HEDGE (solid green hedge)
        pRect(ctx, 0, 0, 16, 16, "#24592c");
        pRect(ctx, 1, 1, 14, 11, "#337c3b");
        pRect(ctx, 2, 2, 12, 4, "#4aa350");
        pRect(ctx, 0, 13, 16, 3, "#193e1f");
        break;

      case 9: // ROOF_RED (dorm blocks A-F & Rumah Pengetua)
        pRect(ctx, 0, 0, 16, 16, "#b43f35");
        for (let r = 0; r < 16; r += 4) {
          pRect(ctx, 0, r, 16, 1, "#8d2f27");
          pRect(ctx, 0, r + 1, 16, 1, "#cf5246");
        }
        pRect(ctx, 4, 0, 1, 16, "#9e352d");
        pRect(ctx, 12, 0, 1, 16, "#9e352d");
        break;

      case 10: // WALL_CREAM (dorm building front wall w/ window)
        pRect(ctx, 0, 0, 16, 16, "#efe5cf");
        pRect(ctx, 0, 13, 16, 3, "#c4b698");
        pRect(ctx, 0, 0, 16, 2, "#d8cbb0");
        // Retro window
        if ((tx + ty) % 2 === 0) {
          pRect(ctx, 4, 4, 8, 7, "#334155");
          pRect(ctx, 5, 5, 6, 5, "#60a5fa");
          pRect(ctx, 5, 5, 2, 2, "#bae6fd");
          pRect(ctx, 7, 5, 1, 5, "#334155");
          pRect(ctx, 3, 11, 10, 1, "#94a3b8");
        } else {
          pRect(ctx, 5, 5, 6, 5, "#dfd1b5");
        }
        break;

      case 11: // DOOR (open doorway entrance)
        pRect(ctx, 0, 0, 16, 16, "#efe5cf");
        pRect(ctx, 3, 2, 10, 14, "#4b2e19");
        pRect(ctx, 4, 3, 8, 12, "#784824");
        pRect(ctx, 10, 9, 1, 2, "#fbbf24");
        pRect(ctx, 2, 15, 12, 1, "#c4b698");
        break;

      case 12: // DATARAN_TILE (warm patterned plaza)
        pRect(ctx, 0, 0, 16, 16, (tx + ty) % 2 === 0 ? "#e6c79c" : "#d9b382");
        pRect(ctx, 0, 15, 16, 1, "#b8905d");
        pRect(ctx, 15, 0, 1, 16, "#b8905d");
        break;

      case 13: // PLAZA_EMBLEM (center star mosaic in Dataran Dayasari)
        pRect(ctx, 0, 0, 16, 16, "#14213d");
        pRect(ctx, 1, 1, 14, 14, "#f59e0b");
        pRect(ctx, 3, 3, 10, 10, "#1d3557");
        pRect(ctx, 5, 5, 6, 6, "#ffd166");
        break;

      case 14: // WATER (Taman fountain pond)
        const wave = Math.floor(tick * 3 + tx + ty) % 3;
        pRect(ctx, 0, 0, 16, 16, "#2589bd");
        pRect(ctx, 2 + wave, 4, 5, 1, "#7dd3fc");
        pRect(ctx, 8 - wave, 11, 5, 1, "#bae6fd");
        break;

      case 15: // SAND_COURT (Volleyball court)
        pRect(ctx, 0, 0, 16, 16, (tx + ty) % 2 === 0 ? "#edd08c" : "#e6c77f");
        if (h > 0.72) pRect(ctx, 6, 9, 2, 1, "#cfa95c");
        break;

      case 16: // VOLLEY_NET
        pRect(ctx, 0, 0, 16, 16, "#edd08c");
        pRect(ctx, 0, 6, 16, 4, "#e2e8f0");
        pRect(ctx, 0, 7, 16, 1, "#334155");
        pRect(ctx, 0, 9, 16, 1, "#334155");
        for (let x = 2; x < 16; x += 3) pRect(ctx, x, 6, 1, 4, "#475569");
        break;

      case 17: // PADANG_GRASS (football field stripes)
        pRect(ctx, 0, 0, 16, 16, tx % 2 === 0 ? "#38a34b" : "#319442");
        break;

      case 18: // PADANG_LINE (white field line)
        pRect(ctx, 0, 0, 16, 16, tx % 2 === 0 ? "#38a34b" : "#319442");
        pRect(ctx, 0, 7, 16, 2, "#f8fafc");
        break;

      case 19: // PADANG_LINE_V
        pRect(ctx, 0, 0, 16, 16, tx % 2 === 0 ? "#38a34b" : "#319442");
        pRect(ctx, 7, 0, 2, 16, "#f8fafc");
        break;

      case 20: // TENNIS_COURT (teal-blue hard court)
        pRect(ctx, 0, 0, 16, 16, "#1f7a8c");
        if (h > 0.8) pRect(ctx, 3, 10, 1, 1, "#2a90a3");
        break;

      case 21: // TENNIS_LINE_H
        pRect(ctx, 0, 0, 16, 16, "#1f7a8c");
        pRect(ctx, 0, 7, 16, 2, "#f8fafc");
        break;

      case 22: // TENNIS_NET
        pRect(ctx, 0, 0, 16, 16, "#1f7a8c");
        pRect(ctx, 7, 0, 2, 16, "#0f172a");
        pRect(ctx, 7, 2, 2, 2, "#f8fafc");
        pRect(ctx, 7, 7, 2, 2, "#f8fafc");
        pRect(ctx, 7, 12, 2, 2, "#f8fafc");
        break;

      case 23: // ASSEMBLY_COURT (Tempat Berkumpul Semasa Kebakaran)
        pRect(ctx, 0, 0, 16, 16, (tx + ty) % 2 === 0 ? "#cbd5e1" : "#c1ccd9");
        if (tx % 3 === 0 || ty % 3 === 0) {
          pRect(ctx, 0, 0, 16, 1, "#eab308");
        }
        break;

      case 24: // ANGLED_COURT (Lower-left Gelanggang Permainan - coral/slate sports surface)
        pRect(ctx, 0, 0, 16, 16, "#64748b");
        pRect(ctx, 0, 0, 16, 16, (tx + ty) % 2 === 0 ? "#c96f4a" : "#bd6541");
        // Angled stripe detail
        for (let i = 0; i < 16; i += 4) pRect(ctx, i, 15 - i, 3, 1, "rgba(255,255,255,0.45)");
        break;

      case 25: // SURAU_WALL (clean white islamic arch wall)
        pRect(ctx, 0, 0, 16, 16, "#f8fafc");
        pRect(ctx, 0, 13, 16, 3, "#cbd5e1");
        pRect(ctx, 4, 4, 8, 9, "#0f766e");
        pRect(ctx, 5, 3, 6, 10, "#14b8a6");
        pRect(ctx, 6, 2, 4, 1, "#14b8a6");
        pRect(ctx, 7, 6, 2, 2, "#fef08a");
        break;

      case 26: // SURAU_DOME (golden dome roof)
        pRect(ctx, 0, 0, 16, 16, "#0f766e");
        pRect(ctx, 3, 3, 10, 10, "#eab308");
        pRect(ctx, 5, 1, 6, 14, "#facc15");
        pRect(ctx, 2, 5, 12, 6, "#facc15");
        pRect(ctx, 5, 3, 3, 3, "#fef9c3");
        pRect(ctx, 7, 0, 2, 2, "#fef08a");
        break;

      case 27: // CAFE_AWNING (Kafe Griyasari striped red/cream awning)
        pRect(ctx, 0, 0, 16, 16, "#e63946");
        pRect(ctx, 4, 0, 4, 16, "#f8fafc");
        pRect(ctx, 12, 0, 4, 16, "#f8fafc");
        pRect(ctx, 0, 13, 16, 3, "#991b1b");
        break;

      case 28: // CAFE_TABLE (patio umbrella / dining table)
        pRect(ctx, 0, 0, 16, 16, "#e5d7bf");
        pRect(ctx, 2, 3, 12, 10, "rgba(0,0,0,0.18)");
        pRect(ctx, 3, 2, 10, 10, "#b45309");
        pRect(ctx, 4, 3, 8, 8, "#d97706");
        pRect(ctx, 5, 4, 2, 2, "#fef3c7");
        pRect(ctx, 9, 6, 2, 2, "#f8fafc");
        break;

      case 29: // ASTAKA_STAGE (grandstand stage red/gold floor)
        pRect(ctx, 0, 0, 16, 16, "#7f1d1d");
        pRect(ctx, 0, 0, 16, 1, "#fbbf24");
        pRect(ctx, 0, 15, 16, 1, "#fbbf24");
        pRect(ctx, 1, 2, 14, 12, "#991b1b");
        break;

      case 30: // PARKING (asphalt stall)
        pRect(ctx, 0, 0, 16, 16, "#475569");
        pRect(ctx, 0, 0, 1, 16, "#f8fafc");
        pRect(ctx, 0, 0, 16, 1, "#cbd5e1");
        break;

      case 31: // CAR (retro parked car!)
        pRect(ctx, 0, 0, 16, 16, "#475569");
        const carCol = (tx + ty) % 3 === 0 ? "#dc2626" : (tx + ty) % 3 === 1 ? "#2563eb" : "#facc15";
        pRect(ctx, 2, 3, 12, 10, "rgba(0,0,0,0.28)");
        pRect(ctx, 2, 2, 12, 9, carCol);
        pRect(ctx, 4, 3, 8, 4, "#bae6fd");
        pRect(ctx, 3, 11, 3, 2, "#0f172a");
        pRect(ctx, 10, 11, 3, 2, "#0f172a");
        break;

      case 32: // FENCE (chainlink/metal campus fence)
        pRect(ctx, 0, 0, 16, 16, "#5aa84f");
        pRect(ctx, 0, 5, 16, 2, "#94a3b8");
        pRect(ctx, 0, 11, 16, 2, "#64748b");
        pRect(ctx, 3, 2, 2, 13, "#475569");
        pRect(ctx, 11, 2, 2, 13, "#475569");
        break;

      case 33: // HEAL_MAT (glowing green/gold recovery mat)
        const pulse = 0.5 + 0.5 * Math.sin(tick * 5);
        pRect(ctx, 0, 0, 16, 16, "#dcfce7");
        pRect(ctx, 1, 1, 14, 14, pulse > 0.5 ? "#22c55e" : "#16a34a");
        pRect(ctx, 3, 3, 10, 10, "#f0fdf4");
        pRect(ctx, 7, 4, 2, 8, "#ef4444");
        pRect(ctx, 4, 7, 8, 2, "#ef4444");
        break;

      case 34: // SIGN (wooden KK5 signpost)
        pRect(ctx, 0, 0, 16, 16, "#5aa84f");
        pRect(ctx, 3, 12, 10, 2, "rgba(0,0,0,0.22)");
        pRect(ctx, 7, 9, 2, 5, "#5c3a21");
        pRect(ctx, 2, 3, 12, 7, "#854d0e");
        pRect(ctx, 3, 4, 10, 5, "#fef3c7");
        pRect(ctx, 4, 5, 8, 1, "#78350f");
        pRect(ctx, 4, 7, 6, 1, "#78350f");
        break;

      case 35: // REGISTRATION_BOOTH (PTTK table w/ papers)
        pRect(ctx, 0, 0, 16, 16, "#e6c79c");
        pRect(ctx, 1, 4, 14, 9, "#1d4ed8");
        pRect(ctx, 1, 3, 14, 4, "#f8fafc");
        pRect(ctx, 3, 4, 4, 2, "#ef4444");
        pRect(ctx, 9, 4, 4, 2, "#93c5fd");
        break;

      case 36: // GUARDHOUSE_WALL (Pondok Pengawal Keselamatan)
        pRect(ctx, 0, 0, 16, 16, "#f1f5f9");
        pRect(ctx, 0, 0, 16, 3, "#1e3a8a");
        pRect(ctx, 3, 5, 10, 6, "#38bdf8");
        pRect(ctx, 0, 13, 16, 3, "#1e3a8a");
        break;

      case 37: // BOOM_GATE (red/white security barrier)
        pRect(ctx, 0, 0, 16, 16, "#374151");
        pRect(ctx, 0, 6, 16, 3, "#ef4444");
        pRect(ctx, 3, 6, 3, 3, "#f8fafc");
        pRect(ctx, 9, 6, 3, 3, "#f8fafc");
        break;

      case 38: // LAUNDRY_WALL (Dobi building)
        pRect(ctx, 0, 0, 16, 16, "#e0f2fe");
        pRect(ctx, 0, 13, 16, 3, "#7dd3fc");
        pRect(ctx, 3, 4, 10, 9, "#f8fafc");
        pRect(ctx, 5, 6, 6, 6, "#334155");
        pRect(ctx, 6, 7, 4, 4, "#38bdf8");
        break;

      case 39: // PENGETUA_ROOF (fancy terracotta/gold bungalow roof)
        pRect(ctx, 0, 0, 16, 16, "#7c2d12");
        for (let r = 0; r < 16; r += 4) pRect(ctx, 0, r, 16, 1, "#ea580c");
        pRect(ctx, 0, 14, 16, 2, "#fbbf24");
        break;

      case 40: // BENCH (wooden park bench)
        pRect(ctx, 0, 0, 16, 16, "#5aa84f");
        pRect(ctx, 2, 10, 12, 3, "rgba(0,0,0,0.22)");
        pRect(ctx, 2, 5, 12, 5, "#92400e");
        pRect(ctx, 2, 6, 12, 1, "#d97706");
        pRect(ctx, 3, 10, 2, 3, "#451a03");
        pRect(ctx, 11, 10, 2, 3, "#451a03");
        break;

      case 41: // ASTAKA_ROOF (royal blue/gold canopy)
        pRect(ctx, 0, 0, 16, 16, "#1e3a8a");
        pRect(ctx, 0, 6, 16, 2, "#fbbf24");
        pRect(ctx, 0, 14, 16, 2, "#f59e0b");
        break;

      case 42: // ROAD_CROSSWALK
        pRect(ctx, 0, 0, 16, 16, "#374151");
        for (let x = 1; x < 15; x += 4) pRect(ctx, x, 1, 2, 14, "#f8fafc");
        break;

      case 43: // COURT_BORDER (subtle concrete around courts)
        pRect(ctx, 0, 0, 16, 16, "#64748b");
        pRect(ctx, 1, 1, 14, 14, "#94a3b8");
        break;

      default:
        pRect(ctx, 0, 0, 16, 16, "#5aa84f");
    }

    ctx.restore();
  }

  /* Crisp 16x20 character sprite drawn at pixel scale */
  function drawCharacter(ctx, opts, cx, cy, scale = 2) {
    // opts: { dir: "down"|"up"|"left"|"right", step: 0|1|2, skin, hair, shirt, pants, accent, hijab, cap, specs, pony, crown, halo }
    const dir = opts.dir || "down";
    const step = opts.step || 0;
    const skin = opts.skin || "#e8b48a";
    const hair = opts.hair || "#2b1d14";
    const shirt = opts.shirt || "#ef4444";
    const pants = opts.pants || "#1e293b";
    const accent = opts.accent || "#fbbf24";

    const bob = step === 0 ? 0 : -1;
    const lLeg = step === 1 ? -1 : step === 2 ? 1 : 0;
    const rLeg = step === 1 ? 1 : step === 2 ? -1 : 0;

    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    const px = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x * scale), Math.round(y * scale), Math.round(w * scale), Math.round(h * scale));
    };

    // Ground shadow
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(0, 1 * scale, 5.5 * scale, 2.2 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shoes & legs
    px(-4, -3 + lLeg, 3, 3, pants);
    px(1, -3 + rLeg, 3, 3, pants);
    px(-4, -1 + lLeg, 3, 1, "#0f172a");
    px(1, -1 + rLeg, 3, 1, "#0f172a");

    // Torso (shirt / baju korporat MHS)
    px(-4, -9 + bob, 8, 6, shirt);
    px(-5, -8 + bob, 1, 4, shirt);
    px(4, -8 + bob, 1, 4, shirt);
    px(-5, -4 + bob, 1, 1, skin);
    px(4, -4 + bob, 1, 1, skin);

    // Lanyard / sash accent
    if (dir !== "up") {
      px(-1, -9 + bob, 2, 4, accent);
      px(-1, -5 + bob, 2, 1, "#f8fafc");
    } else {
      px(-2, -8 + bob, 4, 3, "#334155"); // backpack on back
    }

    // Head
    px(-4, -16 + bob, 8, 7, skin);
    if (opts.hijab) {
      // Neat hijab framing face
      px(-5, -17 + bob, 10, 9, accent);
      if (dir !== "up") {
        px(-3, -15 + bob, 6, 6, skin);
      }
      px(-4, -18 + bob, 8, 1, accent);
    } else {
      // Hair
      px(-5, -17 + bob, 10, 3, hair);
      px(-4, -18 + bob, 8, 1, hair);
      if (dir === "up") {
        px(-4, -15 + bob, 8, 6, hair);
      } else if (dir === "left") {
        px(1, -15 + bob, 3, 5, hair);
      } else if (dir === "right") {
        px(-4, -15 + bob, 3, 5, hair);
      } else {
        px(-4, -15 + bob, 1, 3, hair);
        px(3, -15 + bob, 1, 3, hair);
      }
      if (opts.pony && dir !== "down") {
        px(dir === "left" ? 4 : -6, -15 + bob, 2, 4, hair);
      } else if (opts.pony) {
        px(4, -16 + bob, 2, 4, hair);
      }
      if (opts.cap) {
        px(-5, -18 + bob, 10, 3, accent);
        if (dir === "down") px(-5, -15 + bob, 10, 1, "#0f172a");
        if (dir === "left") px(-7, -15 + bob, 3, 1, accent);
        if (dir === "right") px(4, -15 + bob, 3, 1, accent);
      }
    }

    // Eyes & glasses
    if (dir !== "up") {
      if (dir === "down") {
        px(-2, -13 + bob, 1, 2, "#0f172a");
        px(1, -13 + bob, 1, 2, "#0f172a");
        if (opts.specs) {
          px(-3, -13 + bob, 6, 1, "#334155");
          px(-3, -12 + bob, 2, 1, "#38bdf8");
          px(1, -12 + bob, 2, 1, "#38bdf8");
        }
      } else if (dir === "left") {
        px(-3, -13 + bob, 1, 2, "#0f172a");
        if (opts.specs) px(-4, -13 + bob, 3, 1, "#334155");
      } else if (dir === "right") {
        px(2, -13 + bob, 1, 2, "#0f172a");
        if (opts.specs) px(1, -13 + bob, 3, 1, "#334155");
      }
    }

    // Leader / Boss crown
    if (opts.crown) {
      px(-3, -21 + bob, 6, 2, "#fbbf24");
      px(-3, -22 + bob, 1, 1, "#fef08a");
      px(0, -23 + bob, 1, 2, "#fef08a");
      px(2, -22 + bob, 1, 1, "#fef08a");
    }

    ctx.restore();
  }

  // Generate consistent appearance from PM name & Biro
  function getPmAppearance(pm) {
    const info = window.PM_DATA.BIRO_INFO[window.PM_DATA.getCombatType(pm.biro)] || window.PM_DATA.BIRO_INFO.Executive;
    const h = [...pm.name].reduce((s, ch) => s + ch.charCodeAt(0), 0);
    const skins = ["#f1c7a4", "#e5b085", "#d49a6a", "#f5d3b4"];
    const hairs = ["#1f1815", "#2d1d14", "#3b2314", "#171717", "#422719"];
    const femaleHints = ["fatin", "aoni", "aleeya", "arissa", "iman", "uhlisya", "deea", "cahzi", "sharifah", "ratu", "husna", "hushasna", "lulu", "daal", "kak"];
    const lower = pm.name.toLowerCase();
    const isFemale = femaleHints.some(w => lower.includes(w));
    const isLeader = pm.role === "Ketua Unit" || pm.biro === "MT" || pm.role === "Final Boss";
    const isBoss = pm.name === "Aizat Amdan";

    return {
      skin: skins[h % skins.length],
      hair: hairs[(h >> 2) % hairs.length],
      shirt: isBoss ? "#0f172a" : (pm.biro === "MT" ? "#1e293b" : info.color),
      pants: isBoss ? "#7f1d1d" : "#1e293b",
      accent: isBoss ? "#fbbf24" : (isLeader ? "#fef08a" : info.accent),
      hijab: isFemale && (h % 2 === 0),
      pony: isFemale && (h % 2 === 1),
      cap: !isFemale && (h % 3 === 0) && !isBoss,
      specs: (h % 4 === 1) && !isBoss,
      crown: isLeader || isBoss
    };
  }

  // Draw crisp larger battle portrait sprite on battle canvas
  function drawBattlePortrait(canvas, opts, options = {}) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;

    const bobY = options.bob || 0;
    if (options.isBossPhase2) {
      // Dramatic golden/crimson aura behind Aizat Amdan Phase 2
      const grad = ctx.createRadialGradient(w / 2, h * 0.55, 8, w / 2, h * 0.55, w * 0.48);
      grad.addColorStop(0, "rgba(251, 191, 36, 0.72)");
      grad.addColorStop(0.55, "rgba(239, 68, 68, 0.35)");
      grad.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    drawCharacter(ctx, { ...opts, dir: options.back ? "up" : "down", step: 0 }, w / 2, h - 18 + bobY, options.scale || 5.2);

    if (options.hitFlash) {
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
    }
  }

  return {
    TS,
    drawTile,
    drawCharacter,
    getPmAppearance,
    drawBattlePortrait
  };
})();
