/* =====================================================================
 * data/roster.js — PemudahcaraMon: MHS KK5
 *
 * Easily edit any PM's traits, likes, dislikes, personality, notes,
 * or custom moves right here! Empty strings ("") safely fall back to
 * lively default MHS dialogue. Empty moves: [] inherits the Biro's
 * 4 themed moves (Attack, Debuff/Delay, Heal/Snack Break, Ultimate).
 *
 * Custom move format (if overriding a PM's moves array):
 * { name: "Move Name", kind: "attack"|"debuff"|"heal"|"ultimate",
 *   power: 28, pp: 10, effect: "atkDown"|"defDown"|"delay"|"selfAtkUp"|"heal",
 *   desc: "Short battle message" }
 * ===================================================================== */

window.PM_DATA = {
  BIRO_ORDER: ["DNK", "PTTK", "KDM", "TechLog", "MulPub", "PNP", "Suksen"],

  /* 7-Type Advantage Cycle:
   * DNK > Suksen > KDM > TechLog > MulPub > PNP > PTTK > DNK
   * Super Effective = 1.75x damage | Not Very Effective = 0.6x | Neutral = 1.0x
   * Executive (MT & Final Boss) = neutral against all biros (no weakness). */
  BIRO_INFO: {
    DNK: {
      code: "DNK",
      fullName: "Disiplin dan Keselamatan",
      stampName: "Cop DNK",
      leader: "Goon",
      gymZone: "Pondok Pengawal Keselamatan",
      color: "#ef4444",
      accent: "#fca5a5",
      beats: "Suksen",
      weakTo: "PTTK",
      badgeSymbol: "W",
      desc: "Penjaga keselamatan gate & disiplin MHS."
    },
    PTTK: {
      code: "PTTK",
      fullName: "Pendaftaran dan Tugas-Tugas Khas",
      stampName: "Cop PTTK",
      leader: "Damwep",
      gymZone: "Block Pentadbiran (F) / Dataran Dayasari",
      color: "#3b82f6",
      accent: "#93c5fd",
      beats: "DNK",
      weakTo: "PNP",
      badgeSymbol: "P",
      desc: "Urus pendaftaran laju & fail keramat kolej."
    },
    KDM: {
      code: "KDM",
      fullName: "Kebajikan dan Makanan",
      stampName: "Cop KDM",
      leader: "Tesek",
      gymZone: "Kafe Griyasari",
      color: "#f59e0b",
      accent: "#fde68a",
      beats: "TechLog",
      weakTo: "Suksen",
      badgeSymbol: "M",
      desc: "Tulang belakang tapau, kebajikan & air sejuk."
    },
    TechLog: {
      code: "TechLog",
      fullName: "Logistik dan Teknikal",
      stampName: "Cop TechLog",
      leader: "Fao Tei",
      gymZone: "Astaka / Padang Bola Sepak",
      color: "#06b6d4",
      accent: "#a5f3fc",
      beats: "MulPub",
      weakTo: "KDM",
      badgeSymbol: "T",
      desc: "Hero kabel PA, mic, kerusi & pentas."
    },
    MulPub: {
      code: "MulPub",
      fullName: "Multimedia dan Publisiti",
      stampName: "Cop MulPub",
      leader: "Qismis",
      gymZone: "Taman",
      color: "#a855f7",
      accent: "#d8b4fe",
      beats: "PNP",
      weakTo: "TechLog",
      badgeSymbol: "C",
      desc: "Angle on point, reels padu & poster cantik."
    },
    PNP: {
      code: "PNP",
      fullName: "Program dan Protokol",
      stampName: "Cop PNP",
      leader: "High",
      gymZone: "Tempat Berkumpul Semasa Kebakaran",
      color: "#ec4899",
      accent: "#f9a8d4",
      beats: "PTTK",
      weakTo: "MulPub",
      badgeSymbol: "R",
      desc: "Master tentatif, skrip emcee & upacara rasmi."
    },
    Suksen: {
      code: "Suksen",
      fullName: "Sukan dan Seni",
      stampName: "Cop Suksen",
      leader: "Yayer",
      gymZone: "Gelanggang Bola Tampar / Padang / Tenis",
      color: "#22c55e",
      accent: "#86efac",
      beats: "KDM",
      weakTo: "DNK",
      badgeSymbol: "S",
      desc: "Tenaga padang, sorakan & persembahan kolej."
    },
    Executive: {
      code: "Executive",
      fullName: "Majlis Tertinggi / Boss",
      stampName: "MHS Legend",
      leader: "Aizat Amdan",
      gymZone: "Dataran Dayasari / Astaka",
      color: "#fbbf24",
      accent: "#fef08a",
      beats: null,
      weakTo: null,
      badgeSymbol: "★",
      desc: "Neutral type — tiada kelemahan biro!"
    }
  },

  /* 4 themed moves per Biro: Attack, Debuff/Delay, Heal/Snack Break, Ultimate */
  BIRO_MOVES: {
    DNK: [
      { name: "Tiup Wisel", kind: "attack", power: 26, pp: 20, acc: 96, desc: "Bising wisel menusuk gegendang!" },
      { name: "Tahan Kat Gate", kind: "debuff", power: 10, pp: 8, acc: 92, effect: "atkDown", delayChance: 0.35, desc: "Kad matrik mana? ATK turun & terlewat!" },
      { name: "Ronda Minum Air", kind: "heal", healPct: 0.34, pp: 5, acc: 100, desc: "Teguk air kosong sambil ronda malam." },
      { name: "Spotcheck Subuh", kind: "ultimate", power: 46, pp: 2, acc: 90, critBonus: 0.2, desc: "Lampu suluh tepat ke muka!" }
    ],
    PTTK: [
      { name: "Cop Borang Laju", kind: "attack", power: 25, pp: 20, acc: 96, desc: "Dush! Cop rasmi tepat di borang!" },
      { name: "Baris Semula!", kind: "debuff", power: 10, pp: 8, acc: 92, effect: "defDown", delayChance: 0.35, desc: "Kena beratur ikut abjad — DEF turun!" },
      { name: "Rehat Kaunter", kind: "heal", healPct: 0.34, pp: 5, acc: 100, desc: "Rehat 2 minit kat meja pendaftaran." },
      { name: "Deadline 11:59", kind: "ultimate", power: 45, pp: 2, acc: 92, critBonus: 0.18, desc: "Google Form nak tutup lagi seminit!" }
    ],
    KDM: [
      { name: "Agih Tapau", kind: "attack", power: 24, pp: 20, acc: 97, desc: "Bekas nasi terbang dengan penuh kasih!" },
      { name: "Beratur Panjang", kind: "debuff", power: 10, pp: 8, acc: 92, effect: "atkDown", delayChance: 0.38, desc: "Perut lapar fokus hilang — ATK turun!" },
      { name: "Teh Ais Ikatan", kind: "heal", healPct: 0.44, pp: 5, acc: 100, desc: "Manis sejuk — Tenaga naik laju!" },
      { name: "Buffet Malam Gala", kind: "ultimate", power: 42, pp: 2, acc: 94, selfHealPct: 0.12, desc: "Serangan kenyang + bonus tenaga!" }
    ],
    TechLog: [
      { name: "Tarik Kabel PA", kind: "attack", power: 27, pp: 20, acc: 95, desc: "Sentakan kabel XLR 20 meter!" },
      { name: "Mic Feedback!", kind: "debuff", power: 11, pp: 8, acc: 90, effect: "defDown", delayChance: 0.4, desc: "NNGGGIIII—DEF turun & terkedu!" },
      { name: "Tukar Bateri Baru", kind: "heal", healPct: 0.34, pp: 5, acc: 100, desc: "Bateri mic fresh — tenaga pulih!" },
      { name: "Blackout Sistem", kind: "ultimate", power: 47, pp: 2, acc: 90, critBonus: 0.2, desc: "Lampu padam 3 saat penuh drama!" }
    ],
    MulPub: [
      { name: "Flash Kamera", kind: "attack", power: 25, pp: 20, acc: 96, desc: "Kilat DSLR terus ke mata!" },
      { name: "Angle Tak On!", kind: "debuff", power: 10, pp: 8, acc: 92, effect: "atkDown", delayChance: 0.35, desc: "Take semula 5 kali — mood ATK turun!" },
      { name: "Edit Sambil Ngopi", kind: "heal", healPct: 0.34, pp: 5, acc: 100, desc: "CapCut render + iced latte break." },
      { name: "Post Viral FYP", kind: "ultimate", power: 45, pp: 2, acc: 92, critBonus: 0.2, desc: "100k views dalam sejam!" }
    ],
    PNP: [
      { name: "Skrip Emcee Padu", kind: "attack", power: 26, pp: 20, acc: 96, desc: "Hadirin sekalian, terimalah hentaman!" },
      { name: "Ikut Tentatif!", kind: "debuff", power: 10, pp: 8, acc: 92, effect: "defDown", delayChance: 0.38, desc: "Cue ketat tanpa belas — DEF turun!" },
      { name: "Break 5 Minit", kind: "heal", healPct: 0.34, pp: 5, acc: 100, desc: "Tarik nafas sebelum segmen VIP." },
      { name: "Upacara Perasmian", kind: "ultimate", power: 44, pp: 2, acc: 92, effect: "selfAtkUp", desc: "Lagu gemuruh + naikkan ATK!" }
    ],
    Suksen: [
      { name: "Smash Padu", kind: "attack", power: 28, pp: 20, acc: 94, desc: "Rejaman padu melantun kat gelanggang!" },
      { name: "Senamrobik Pagi", kind: "debuff", power: 11, pp: 8, acc: 92, effect: "atkDown", delayChance: 0.32, desc: "Satu, dua, tiga — lutut goyang!" },
      { name: "Teguk 100Plus", kind: "heal", healPct: 0.36, pp: 5, acc: 100, desc: "Elektrolit penuh untuk pusingan set!" },
      { name: "Sorakan Gemuruh", kind: "ultimate", power: 46, pp: 2, acc: 90, critBonus: 0.2, desc: "Aura seluruh KK5 menggegarkan court!" }
    ],
    Executive: [
      { name: "Arahan Rasmi", kind: "attack", power: 28, pp: 25, acc: 96, desc: "Surat arahan keluar serta-merta!" },
      { name: "Mesyuarat Tergempar", kind: "debuff", power: 12, pp: 10, acc: 92, effect: "atkDown", delayChance: 0.3, desc: "Meeting 10 malam — stamina turun!" },
      { name: "Kopi Eksekutif", kind: "heal", healPct: 0.26, pp: 4, acc: 100, desc: "Espresso pekat mengembalikan fokus." },
      { name: "Keputusan Muktamad", kind: "ultimate", power: 40, pp: 3, acc: 92, desc: "Tiada rayuan lagi — muktamad!" }
    ],
    AizatPhase2: [
      { name: "Plot Twist Jadual", kind: "debuff", power: 22, pp: 10, acc: 95, effect: "defDown", delayChance: 0.3, desc: "Jadual tukar 15 minit sebelum mula!" },
      { name: "Tugasan Last Minute", kind: "attack", power: 33, pp: 20, acc: 95, desc: "Boleh buat slide ni sekarang tak?" },
      { name: "Aura Tenang Boss", kind: "heal", healPct: 0.2, pp: 3, acc: 100, desc: "Tersenyum tenang penuh keyakinan." },
      { name: "Aura Ketua Utama", kind: "ultimate", power: 46, pp: 4, acc: 92, critBonus: 0.18, desc: "Gelombang MHS KK5 menggegarkan Dataran!" }
    ]
  },

  ITEMS: {
    kopi_ikat_tepi: {
      id: "kopi_ikat_tepi",
      name: "Kopi Ikat Tepi",
      healPct: 0.45,
      buff: null,
      clearDebuff: false,
      desc: "Pulihkan 45% Tenaga serta-merta."
    },
    kupon_makanan: {
      id: "kupon_makanan",
      name: "Kupon Makanan",
      healPct: 0.75,
      buff: null,
      clearDebuff: true,
      desc: "Pulihkan 75% Tenaga & buang debuff."
    },
    air_100plus: {
      id: "air_100plus",
      name: "Air 100Plus",
      healPct: 0.35,
      buff: "atkUp",
      clearDebuff: false,
      desc: "Pulihkan 35% Tenaga & ATK naik!"
    },
    panadol_active: {
      id: "panadol_active",
      name: "Panadol Active",
      healPct: 1.0,
      buff: null,
      clearDebuff: true,
      desc: "Pulihkan 100% Tenaga & buang Koyak!"
    }
  },

  AVATARS: [
    { id: "bro_cap", label: "Bro Topi", gender: "Male", hair: "#2b1d14", skin: "#e8b48a", accent: "#ef4444", hijab: false, cap: true, specs: false, pony: false },
    { id: "sis_hijab", label: "Sis Tudung", gender: "Female", hair: "#2b1d14", skin: "#e8b48a", accent: "#f472b6", hijab: true, cap: false, specs: false, pony: false },
    { id: "bro_specs", label: "Bro Spec", gender: "Male", hair: "#1f1b24", skin: "#d99f72", accent: "#3b82f6", hijab: false, cap: false, specs: true, pony: false },
    { id: "sis_pony", label: "Sis Ponytail", gender: "Female", hair: "#3b2314", skin: "#f0c39d", accent: "#f59e0b", hijab: false, cap: false, specs: false, pony: true }
  ],

  /* Non-combat College Management Advisors (DO NOT fight the player) */
  ADVISORS: [
    {
      id: "kak_lin",
      name: "Kak Lin",
      role: "SU Kolej",
      zone: "Block Pentadbiran (F)",
      likes: "",
      dislikes: "",
      personality: "",
      others: "",
      buffName: "Buku Log MHS (+10% Max Tenaga)"
    },
    {
      id: "kak_kirah",
      name: "Kak Kirah",
      role: "Bendahari Kolej",
      zone: "Block Pentadbiran (F)",
      likes: "",
      dislikes: "",
      personality: "",
      others: "",
      buffName: "Pek Bajet MHS (3× Kopi, 2× Kupon)"
    },
    {
      id: "master",
      name: "Master",
      role: "Pengetua Kolej",
      zone: "Rumah Pengetua",
      likes: "",
      dislikes: "",
      personality: "",
      others: "",
      buffName: "Amanat Pengetua (+15% Kuasa Serangan)"
    }
  ],

  /* ===================================================================
   * COMPLETE 40-PM ROSTER (Exact names & counts)
   * MT (4) + MulPub (5) + PTTK (5) + TechLog (5) + KDM (5) + Suksen (5)
   * + DNK (5) + PNP (6) = 40 PMs
   * =================================================================== */
  ROSTER: [
    // --- MT (Majlis Tertinggi) — 4 Elite Four Bosses ---
    { name: "Deli", biro: "MT", role: "Ketua Pemudahcara Mahasiswa", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Tg. Malim", biro: "MT", role: "Timbalan Ketua Pemudahcara Mahasiswa", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Deea", biro: "MT", role: "Setiausaha", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Cahzi", biro: "MT", role: "Bendahari", likes: "", dislikes: "", personality: "", others: "", moves: [] },

    // --- MulPub (Multimedia dan Publisiti) — 5 PMs ---
    { name: "Qismis", biro: "MulPub", role: "Ketua Unit", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Majang", biro: "MulPub", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Adam Haikal", biro: "MulPub", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Daal", biro: "MulPub", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Dani Bah", biro: "MulPub", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },

    // --- PTTK (Pendaftaran dan Tugas-Tugas Khas) — 5 PMs ---
    { name: "Damwep", biro: "PTTK", role: "Ketua Unit", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Naib Johan", biro: "PTTK", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Shalom", biro: "PTTK", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "BSJ", biro: "PTTK", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "HusHasNa", biro: "PTTK", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },

    // --- TechLog (Logistik dan Teknikal) — 5 PMs ---
    { name: "Fao Tei", biro: "TechLog", role: "Ketua Unit", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Jeruk", biro: "TechLog", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Lulu", biro: "TechLog", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "SmallPah", biro: "TechLog", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "TallPah", biro: "TechLog", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },

    // --- KDM (Kebajikan dan Makanan) — 5 PMs ---
    { name: "Tesek", biro: "KDM", role: "Ketua Unit", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Syadidi", biro: "KDM", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Daddy AR", biro: "KDM", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Epoool", biro: "KDM", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Uhlisya", biro: "KDM", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },

    // --- Suksen (Sukan dan Seni) — 5 PMs ---
    { name: "Yayer", biro: "Suksen", role: "Ketua Unit", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Izman", biro: "Suksen", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Iman", biro: "Suksen", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Aleeya", biro: "Suksen", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Arissa", biro: "Suksen", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },

    // --- DNK (Disiplin dan Keselamatan) — 5 PMs ---
    { name: "Goon", biro: "DNK", role: "Ketua Unit", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "MimiMamu", biro: "DNK", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "MarWished", biro: "DNK", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Fatin", biro: "DNK", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Aoni", biro: "DNK", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },

    // --- PNP (Program dan Protokol) — 6 PMs ---
    { name: "High", biro: "PNP", role: "Ketua Unit", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Kandaq", biro: "PNP", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Izzuh", biro: "PNP", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Sharifah Nadia", biro: "PNP", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Qiqeel", biro: "PNP", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] },
    { name: "Ratu Carut", biro: "PNP", role: "Ahli", likes: "", dislikes: "", personality: "", others: "", moves: [] }
  ],

  /* Final Boss — Multi-phase showdown at Dataran Dayasari / Astaka main stage */
  FINAL_BOSS: {
    name: "Aizat Amdan",
    biro: "Executive",
    role: "Final Boss",
    likes: "",
    dislikes: "",
    personality: "",
    others: "",
    moves: []
  },

  /* Helper: returns stable string ID for any PM entry */
  getPmId(pm) {
    return `${pm.biro}_${pm.name}`.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  },

  /* Helper: effective type (MT maps to Executive neutral type) */
  getCombatType(biro) {
    if (biro === "MT" || biro === "Executive" || biro === "Boss") return "Executive";
    return this.BIRO_INFO[biro] ? biro : "Executive";
  },

  /* Helper: type multiplier (Super Effective 1.75x, Not Very Effective 0.6x, Neutral 1.0x) */
  getTypeMultiplier(atkBiro, defBiro) {
    const a = this.getCombatType(atkBiro);
    const d = this.getCombatType(defBiro);
    if (a === "Executive" || d === "Executive") return 1.0;
    const info = this.BIRO_INFO[a];
    if (!info) return 1.0;
    if (info.beats === d) return 1.75;
    if (info.weakTo === d) return 0.6;
    return 1.0;
  },

  /* Helper: returns active moves array (cloned with current PP) */
  getMovesForPm(pm, phase2 = false) {
    if (pm.moves && pm.moves.length > 0) {
      return pm.moves.map(m => ({ ...m, maxPp: m.pp || 10, curPp: m.pp || 10 }));
    }
    const key = phase2 ? "AizatPhase2" : this.getCombatType(pm.biro);
    const base = this.BIRO_MOVES[key] || this.BIRO_MOVES.Executive;
    return base.map(m => ({ ...m, maxPp: m.pp || 10, curPp: m.pp || 10 }));
  }
};
