/* =====================================================================
 * js/game.js — Core Engine for PemudahcaraMon: MHS KK5
 * Zoomed-in Pokémon camera (~10x11 tiles mobile portrait), grid movement,
 * mobile D-pad + A/B/Menu, Advisors, Heal Spots, MT gauntlet, Final Boss,
 * Hall of Fame, and localStorage auto-save.
 * ===================================================================== */

(() => {
  const SAVE_KEY = "pemudahcaramon_mhs_kk5_v1";
  const $ = (id) => document.getElementById(id);

  let save = null;
  let mode = "title"; // title | setup | howto | world | dialog | battle | menu | hof
  let playerAnim = { moving: false, fromX: 0, fromY: 0, toX: 0, toY: 0, t: 0, stepAlt: 1 };
  let holdDir = null;
  let dialogQueue = [];
  let dialogCb = null;
  let zoneToastTimer = null;
  let lastZone = "";
  let mtChainIdx = -1;
  let currentTab = "stamps";
  let selectedAvatar = "bro_cap";
  let selectedBiro = "DNK";
  let compassVisible = true;
  let timeSec = 0;
  let lastTs = 0;

  const canvas = $("world-canvas");
  const ctx = canvas.getContext("2d");

  /* --- Save / Load --- */
  function readSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      return p && p.name && Array.isArray(p.party) && p.party.length > 0 ? p : null;
    } catch {
      return null;
    }
  }

  function writeSave() {
    if (!save) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch {
      // Storage full or restricted
    }
    updateTopBar();
  }

  function createFreshSave(name, avatarId, biro) {
    const av = window.PM_DATA.AVATARS.find(a => a.id === avatarId) || window.PM_DATA.AVATARS[0];
    const starterAppearance = {
      skin: av.skin,
      hair: av.hair,
      shirt: window.PM_DATA.BIRO_INFO[biro].color,
      pants: "#1e293b",
      accent: av.accent,
      hijab: av.hijab,
      cap: av.cap,
      specs: av.specs,
      pony: av.pony
    };
    const starter = window.PM_BATTLE.createPlayerUnit(name, biro, 5, {
      id: "starter_player",
      role: "PM Rookie",
      appearance: starterAppearance
    });
    return {
      version: 1,
      name,
      avatarId,
      starterBiro: biro,
      party: [starter],
      reserve: [],
      recruitedByBiro: {},
      defeated: {},
      stamps: {},
      mtDefeated: {},
      finalBossCleared: false,
      masterBlessed: false,
      buffs: { kakLin: false, kakKirah: false, master: false },
      kirahLastStampCount: 0,
      bag: { kopi_ikat_tepi: 2, kupon_makanan: 1, air_100plus: 1, panadol_active: 0 },
      pos: { ...window.PM_MAP.SPAWN },
      totalTurns: 0
    };
  }

  function updateTopBar() {
    const count = save ? Object.keys(save.stamps || {}).length : 0;
    $("stamp-pill").innerHTML = `Cop <strong>${count}</strong>/7`;
    const m = window.PM_AUDIO.isMuted();
    $("btn-mute").textContent = m ? "MUTE" : "SFX";
    $("btn-mute").classList.toggle("muted-off", m);
  }

  function showZoneToast(name) {
    if (!name || name === lastZone) return;
    lastZone = name;
    const el = $("zone-toast");
    el.textContent = name;
    el.classList.remove("hidden");
    clearTimeout(zoneToastTimer);
    zoneToastTimer = setTimeout(() => el.classList.add("hidden"), 2100);
    if (save && mode === "world") writeSave();
  }

  function fullHealParty() {
    if (!save) return;
    save.party.forEach(u => {
      const st = window.PM_BATTLE.applyAdvisorBuffs(u, save);
      u.hp = st.maxHp;
      u.moves.forEach(m => { m.curPp = m.maxPp; });
      u.atkStage = 0;
      u.defStage = 0;
      u.delayed = false;
    });
    save.reserve.forEach(u => {
      const st = window.PM_BATTLE.applyAdvisorBuffs(u, save);
      u.hp = st.maxHp;
      u.moves.forEach(m => { m.curPp = m.maxPp; });
    });
  }

  /* --- Dialogue System --- */
  function openDialog(lines, onDone = null) {
    dialogQueue = lines.map(l => typeof l === "string" ? { text: l } : l);
    dialogCb = onDone;
    mode = "dialog";
    renderNextDialog();
  }

  function renderNextDialog() {
    if (dialogQueue.length === 0) {
      $("dialog-box").classList.add("hidden");
      $("dialog-choices").classList.add("hidden");
      mode = "world";
      const cb = dialogCb;
      dialogCb = null;
      if (cb) cb();
      return;
    }
    const item = dialogQueue[0];
    $("dialog-box").classList.remove("hidden");
    if (item.speaker) {
      $("dialog-speaker").textContent = item.speaker;
      $("dialog-speaker").classList.remove("hidden");
    } else {
      $("dialog-speaker").classList.add("hidden");
    }
    $("dialog-text").textContent = item.text;

    const chBox = $("dialog-choices");
    chBox.innerHTML = "";
    if (item.choices && item.choices.length > 0) {
      chBox.classList.remove("hidden");
      $("dialog-next").classList.add("hidden");
      item.choices.forEach(ch => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `b-btn ${ch.primary ? "primary" : ""}`;
        b.textContent = ch.label;
        b.addEventListener("click", () => {
          window.PM_AUDIO.sfx.select();
          dialogQueue.shift();
          if (ch.onPick) ch.onPick();
          if (dialogQueue.length === 0 && !$("battle-screen").classList.contains("hidden")) return;
          renderNextDialog();
        });
        chBox.appendChild(b);
      });
    } else {
      chBox.classList.add("hidden");
      $("dialog-next").classList.remove("hidden");
    }
  }

  function advanceDialog() {
    if (mode !== "dialog") return;
    if (dialogQueue[0]?.choices?.length) return;
    window.PM_AUDIO.sfx.cursor();
    dialogQueue.shift();
    renderNextDialog();
  }

  /* --- Roster Helpers --- */
  function getBiroPms(biro) {
    return window.PM_DATA.ROSTER.filter(pm => pm.biro === biro);
  }

  function getRemainingAhli(biro) {
    return getBiroPms(biro).filter(pm =>
      pm.role !== "Ketua Unit" && !save.defeated[window.PM_DATA.getPmId(pm)]
    );
  }

  function getObjectiveTarget() {
    if (!save) return null;
    const stamps = Object.keys(save.stamps).length;
    if (!save.buffs.kakLin) {
      return { label: "Kak Lin (F)", x: 31, y: 9 };
    }
    if (!save.buffs.kakKirah) {
      return { label: "Kak Kirah (F)", x: 35, y: 9 };
    }
    if (stamps < 7) {
      for (const biro of window.PM_DATA.BIRO_ORDER) {
        if (!save.stamps[biro]) {
          const rem = getRemainingAhli(biro);
          if (rem.length > 0) {
            const p = window.PM_MAP.PM_POSITIONS[rem[0].name];
            if (p) return { label: `${biro}: ${rem[0].name}`, x: p.x, y: p.y };
          }
          const leader = window.PM_DATA.BIRO_INFO[biro].leader;
          const lp = window.PM_MAP.PM_POSITIONS[leader];
          if (lp) return { label: `${biro} Boss: ${leader}`, x: lp.x, y: lp.y };
        }
      }
    }
    if (!save.masterBlessed) {
      return { label: "Master (Rumah Pengetua)", x: 49, y: 16 };
    }
    if (!save.finalBossCleared) {
      return { label: "MT & Aizat (Astaka/Dataran)", x: 41, y: 30 };
    }
    return { label: "MHS Complete!", x: 28, y: 14 };
  }

  function updateCompass() {
    const pill = $("compass-pill");
    if (!save || mode !== "world" || !compassVisible) {
      pill.classList.add("hidden");
      return;
    }
    const tgt = getObjectiveTarget();
    if (!tgt) {
      pill.classList.add("hidden");
      return;
    }
    const dx = tgt.x - save.pos.x;
    const dy = tgt.y - save.pos.y;
    const dist = Math.round(Math.hypot(dx, dy));
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    $("compass-arrow").style.transform = `rotate(${deg}deg)`;
    $("compass-text").textContent = dist <= 1 ? tgt.label : `${tgt.label} (${dist})`;
    pill.classList.remove("hidden");
  }

  /* --- NPC Interactions --- */
  function interactAdvisor(advId) {
    const adv = window.PM_DATA.ADVISORS.find(a => a.id === advId);
    if (!adv) return;

    if (advId === "kak_lin") {
      const remBiros = window.PM_DATA.BIRO_ORDER.filter(b => !save.stamps[b]);
      const lines = [];
      if (!save.buffs.kakLin) {
        save.buffs.kakLin = true;
        lines.push({ speaker: "Kak Lin (SU Kolej)", text: `Selamat datang ke MHS KK5, ${save.name}! Kumpul kesemua 7 Cop Biro, jumpa Master di Rumah Pengetua, lepas tu cabar MT & Aizat Amdan!` });
        lines.push({ speaker: "Kak Lin (SU Kolej)", text: `Ambil Buku Log MHS ni! Seluruh skuad dapat +10% Max Tenaga!` });
        fullHealParty();
        writeSave();
      } else if (remBiros.length > 0) {
        lines.push({ speaker: "Kak Lin (SU Kolej)", text: `Baki Cop Biro: ${remBiros.join(", ")} (${7 - remBiros.length}/7 selesai). Teruskan meronda KK5!` });
      } else if (!save.masterBlessed) {
        lines.push({ speaker: "Kak Lin (SU Kolej)", text: `Tahniah! Semua 7 Cop Biro lengkap! Sekarang pergi ke Rumah Pengetua (Timur atas) untuk jumpa Master.` });
      } else {
        lines.push({ speaker: "Kak Lin (SU Kolej)", text: `Amanat Master dah diterima! Pentas MT & Aizat Amdan dah sedia di Astaka / Dataran Dayasari!` });
      }
      openDialog(lines);
      return;
    }

    if (advId === "kak_kirah") {
      const stampCount = Object.keys(save.stamps).length;
      const lines = [];
      if (!save.buffs.kakKirah) {
        save.buffs.kakKirah = true;
        save.kirahLastStampCount = stampCount;
        save.bag.kopi_ikat_tepi = (save.bag.kopi_ikat_tepi || 0) + 3;
        save.bag.kupon_makanan = (save.bag.kupon_makanan || 0) + 2;
        window.PM_AUDIO.sfx.heal();
        lines.push({ speaker: "Kak Kirah (Bendahari)", text: `Bajet MHS dah lulus! Nah Pek Bajet: +3 Kopi Ikat Tepi & +2 Kupon Makanan.` });
        lines.push({ speaker: "Kak Kirah (Bendahari)", text: `Tip: Guna Kafe Griyasari atau Surau untuk rehat free! Bila dah tambah 2 Cop Biro, datang balik ambil stok kopi.` });
        writeSave();
      } else if (stampCount >= save.kirahLastStampCount + 2) {
        save.kirahLastStampCount = stampCount;
        save.bag.kopi_ikat_tepi = (save.bag.kopi_ikat_tepi || 0) + 2;
        save.bag.air_100plus = (save.bag.air_100plus || 0) + 1;
        window.PM_AUDIO.sfx.heal();
        lines.push({ speaker: "Kak Kirah (Bendahari)", text: `Wah rajin! Ini tuntutan bajet tambahan: +2 Kopi Ikat Tepi & +1 Air 100Plus.` });
        writeSave();
      } else {
        lines.push({ speaker: "Kak Kirah (Bendahari)", text: `Simpan kupon & kopi tu untuk lawan Ketua Unit, MT & Aizat Amdan nanti ya! (Tip cycle: DNK>Suksen>KDM>TechLog>MulPub>PNP>PTTK>DNK)` });
      }
      openDialog(lines);
      return;
    }

    if (advId === "master") {
      const stampCount = Object.keys(save.stamps).length;
      if (stampCount < 7) {
        openDialog([
          { speaker: "Master (Pengetua)", text: `Bagus usaha kamu, ${save.name}. Pastikan semua 7 Biro di KK5 kenal semangat kamu dulu.` },
          { speaker: "Master (Pengetua)", text: `Kumpul lagi ${7 - stampCount} Cop Biro, kemudian datang jumpa saya semula untuk Amanat Pengetua!` }
        ]);
      } else if (!save.masterBlessed) {
        save.masterBlessed = true;
        save.buffs.master = true;
        save.bag.panadol_active = (save.bag.panadol_active || 0) + 2;
        save.bag.kupon_makanan = (save.bag.kupon_makanan || 0) + 2;
        fullHealParty();
        window.PM_AUDIO.sfx.stamp();
        writeSave();
        openDialog([
          { speaker: "Master (Pengetua)", text: `Syabas, ${save.name}! Kamu telah membuktikan diri dengan kesemua 7 Cop Biro KK5!` },
          { speaker: "Master (Pengetua)", text: `Saya kurniakan AMANAT PENGETUA (+15% kuasa serangan skuad!), +2 Panadol Active & +2 Kupon Makanan.` },
          { speaker: "Master (Pengetua)", text: `Sekarang mara ke pentas Astaka atau Dataran Dayasari — Majlis Tertinggi (MT) & Aizat Amdan sedang menunggu!` }
        ]);
      } else {
        openDialog([{ speaker: "Master (Pengetua)", text: `Majlis Tertinggi (MT) & Aizat Amdan menanti di Astaka KK5 / Dataran Dayasari. Semoga berjaya!` }]);
      }
    }
  }

  function startPmEncounter(pm) {
    const pos = window.PM_MAP.PM_POSITIONS[pm.name];
    const id = window.PM_DATA.getPmId(pm);
    const isLeader = pm.role === "Ketua Unit";

    if (save.defeated[id]) {
      openDialog([{ speaker: `${pm.name} (${pm.biro})`, text: isLeader ? `Cop ${pm.biro} memang layak di tangan kau!` : `Mantap bro! Semoga berjaya masa MHS nanti.` }]);
      return;
    }

    if (isLeader) {
      const rem = getRemainingAhli(pm.biro);
      if (rem.length > 0) {
        openDialog([{
          speaker: `${pm.name} (Ketua ${pm.biro})`,
          text: `Belum lagi! Kalahkan dulu semua Ahli ${pm.biro} (${rem.map(r => r.name).join(", ")}) baru cabar aku untuk ${window.PM_DATA.BIRO_INFO[pm.biro].stampName}!`
        }]);
        return;
      }
    }

    const alertEl = $("alert-pop");
    alertEl.classList.remove("hidden");
    window.PM_AUDIO.sfx.alert();
    setTimeout(() => {
      alertEl.classList.add("hidden");
      mode = "battle";
      window.PM_BATTLE.start({
        pm,
        level: pos ? pos.level : 6,
        lockedRun: isLeader,
        isMt: false,
        isFinalBoss: false,
        getSave: () => save,
        saveFn: writeSave,
        onEnd: handleBattleResult
      });
    }, 450);
  }

  function startMtGauntlet() {
    if (!save.masterBlessed) {
      openDialog([{ text: `Pentas ini dikunci! Kumpul semua 7 Cop Biro dan dapatkan Amanat Pengetua daripada Master di Rumah Pengetua.` }]);
      return;
    }
    if (save.finalBossCleared) {
      openDialog([
        {
          speaker: "Pentas Utama",
          text: "Mahu mengulangi perlawanan akhir menentang Aizat Amdan?",
          choices: [
            { label: "Ya, Cabar Semula!", primary: true, onPick: () => launchFinalBoss() },
            { label: "Nanti dulu" }
          ]
        }
      ]);
      return;
    }
    mtChainIdx = 0;
    openDialog([
      { speaker: "Majlis Tertinggi (MT)", text: "Selamat datang ke pusingan akhir MHS KK5! 4 perlawanan berturut-turut menentang MT, diikuti Aizat Amdan!" },
      {
        speaker: "Sedia?",
        text: "Pastikan Tenaga & item cukup. Mulakan Elite Four sekarang?",
        choices: [
          { label: "MULA!", primary: true, onPick: () => launchNextMtBattle() },
          { label: "Persiapan dulu" }
        ]
      }
    ]);
  }

  function launchNextMtBattle() {
    if (mtChainIdx >= window.PM_MAP.MT_ORDER.length) {
      launchFinalBoss();
      return;
    }
    const entry = window.PM_MAP.MT_ORDER[mtChainIdx];
    const pm = window.PM_DATA.ROSTER.find(r => r.name === entry.name);
    mode = "battle";
    window.PM_BATTLE.start({
      pm,
      level: entry.level,
      lockedRun: true,
      isMt: true,
      isFinalBoss: false,
      getSave: () => save,
      saveFn: writeSave,
      onEnd: handleBattleResult
    });
  }

  function launchFinalBoss() {
    mode = "battle";
    window.PM_BATTLE.start({
      pm: window.PM_DATA.FINAL_BOSS,
      level: 27,
      lockedRun: true,
      isMt: false,
      isFinalBoss: true,
      getSave: () => save,
      saveFn: writeSave,
      onEnd: handleBattleResult
    });
  }

  function offerRecruit(pm, enemyLevel, enemyAppearance) {
    if (pm.role === "Ketua Unit" || pm.biro === "MT") return null;
    const already = save.recruitedByBiro[pm.biro];
    const recruitLv = Math.max(5, Math.min(enemyLevel, save.party[0].level));
    const unit = window.PM_BATTLE.createPlayerUnit(pm.name, pm.biro, recruitLv, {
      role: "Ahli",
      likes: pm.likes,
      dislikes: pm.dislikes,
      personality: pm.personality,
      others: pm.others,
      moves: pm.moves,
      appearance: enemyAppearance
    });

    const addRecruit = () => {
      // Remove previous ally from same biro if replacing
      if (already) {
        save.party = save.party.filter(u => u.id !== already);
        save.reserve = save.reserve.filter(u => u.id !== already);
      }
      save.recruitedByBiro[pm.biro] = unit.id;
      if (save.party.length < 6) {
        save.party.push(unit);
      } else {
        save.reserve.push(unit);
      }
      window.PM_AUDIO.sfx.stamp();
      writeSave();
    };

    const promptText = already
      ? `Rekrut ${pm.name} untuk ganti ahli ${pm.biro} sedia ada?`
      : save.party.length < 6
        ? `${pm.name} kagum dengan kau! Ajak ${pm.name} masuk skuad (${save.party.length}/6)?`
        : `${pm.name} nak join! Masuk simpanan (Reserve Bench) dan boleh swap di Menu?`;

    return {
      speaker: "Rekrut Skuad!",
      text: promptText,
      choices: [
        { label: "Ajak Join!", primary: true, onPick: () => addRecruit() },
        { label: "Takpe, terima kasih" }
      ]
    };
  }

  function handleBattleResult(res) {
    window.PM_AUDIO.playMusic("overworld");
    if (res.ran) {
      mode = "world";
      writeSave();
      return;
    }

    if (!res.won) {
      // Koyak -> respawn at Kafe Griyasari with full Tenaga
      save.pos = { x: 49, y: 31, dir: "up" };
      fullHealParty();
      mtChainIdx = -1;
      writeSave();
      showZoneToast("Kafe Griyasari");
      openDialog([{ speaker: "Kafe Griyasari", text: "Kau pengsan kepenatan, tapi kawan-kawan bawa rehat & belanja teh ais! Tenaga skuad pulih sepenuhnya." }]);
      return;
    }

    if (res.isFinalBoss) {
      save.finalBossCleared = true;
      fullHealParty();
      writeSave();
      window.PM_AUDIO.playMusic("victory");
      openHallOfFame();
      return;
    }

    if (res.isMt) {
      save.mtDefeated[window.PM_DATA.getPmId(res.pm)] = true;
      // Small breather heal between sequential MT fights
      save.party.forEach(u => {
        if (u.hp > 0) {
          const maxH = window.PM_BATTLE.applyAdvisorBuffs(u, save).maxHp;
          u.hp = Math.min(maxH, u.hp + Math.round(maxH * 0.3));
        }
      });
      mtChainIdx += 1;
      writeSave();
      if (mtChainIdx < window.PM_MAP.MT_ORDER.length) {
        const nextName = window.PM_MAP.MT_ORDER[mtChainIdx].name;
        openDialog([
          { speaker: `${res.pm.name} (MT)`, text: `Hebat! Bersedia untuk pusingan ${mtChainIdx + 1}/4 menentang ${nextName}!` },
          {
            speaker: "MT Gauntlet",
            text: `Teruskan lawan ${nextName}?`,
            choices: [
              { label: "Lawan!", primary: true, onPick: () => launchNextMtBattle() },
              { label: "Balik rehat dulu", onPick: () => { mtChainIdx = -1; } }
            ]
          }
        ]);
      } else {
        openDialog([
          { speaker: "Deli (Ketua PM)", text: "Tahniah... keempat-empat MT telah kamu tewaskan. Kini tiba masa berhadapan Boss Akhir: AIZAT AMDAN!" },
          {
            speaker: "FINAL SHOWDOWN",
            text: "Langkah ke pentas utama untuk menentang Aizat Amdan?",
            choices: [
              { label: "CABAR AIZAT AMDAN!", primary: true, onPick: () => launchFinalBoss() }
            ]
          }
        ]);
      }
      return;
    }

    // Regular Ahli PM or Ketua Unit
    const id = window.PM_DATA.getPmId(res.pm);
    save.defeated[id] = true;
    if (res.pm.role === "Ketua Unit") {
      save.stamps[res.pm.biro] = true;
      save.bag.air_100plus = (save.bag.air_100plus || 0) + 1;
      window.PM_AUDIO.sfx.stamp();
      writeSave();
      const sCount = Object.keys(save.stamps).length;
      const lines = [
        { speaker: `${res.pm.name} (Ketua ${res.pm.biro})`, text: `Power lah ${save.name}! Nah ${window.PM_DATA.BIRO_INFO[res.pm.biro].stampName} + 1 Air 100Plus!` }
      ];
      if (sCount === 7) {
        lines.push({ speaker: "Pengumuman KK5", text: "Semua 7 Cop Biro dah dikumpul! Jumpa Master di Rumah Pengetua (Timur atas) untuk Amanat Pengetua!" });
      }
      openDialog(lines);
    } else {
      writeSave();
      const rec = offerRecruit(res.pm, res.enemyLevel, res.enemyAppearance);
      if (rec) openDialog([rec]);
      else mode = "world";
    }
  }

  /* --- Overworld Interact / Movement --- */
  function facingTile() {
    const dx = save.pos.dir === "right" ? 1 : save.pos.dir === "left" ? -1 : 0;
    const dy = save.pos.dir === "down" ? 1 : save.pos.dir === "up" ? -1 : 0;
    return { x: save.pos.x + dx, y: save.pos.y + dy };
  }

  function findNpcAt(tx, ty) {
    const adv = window.PM_MAP.ADVISOR_NPCS.find(a => a.x === tx && a.y === ty);
    if (adv) return { kind: "advisor", data: adv };
    for (const pm of window.PM_DATA.ROSTER) {
      if (pm.biro === "MT") continue;
      const p = window.PM_MAP.PM_POSITIONS[pm.name];
      if (p && p.x === tx && p.y === ty) return { kind: "pm", data: pm };
    }
    if (save.masterBlessed && ((tx === window.PM_MAP.ENDGAME_STAGE.x && ty === window.PM_MAP.ENDGAME_STAGE.y) || (tx === window.PM_MAP.DATARAN_STAGE.x && ty === window.PM_MAP.DATARAN_STAGE.y))) {
      return { kind: "mtStage" };
    }
    return null;
  }

  function isTileBlocked(tx, ty) {
    if (!window.PM_MAP.isWalkable(tx, ty)) return true;
    const npc = findNpcAt(tx, ty);
    if (npc) return true;
    return false;
  }

  function handleActionA() {
    window.PM_AUDIO.unlock();
    if (mode === "dialog") {
      advanceDialog();
      return;
    }
    if (mode !== "world") return;

    const ft = facingTile();
    const npc = findNpcAt(ft.x, ft.y);
    if (npc) {
      if (npc.kind === "advisor") interactAdvisor(npc.data.id);
      else if (npc.kind === "pm") startPmEncounter(npc.data);
      else if (npc.kind === "mtStage") startMtGauntlet();
      return;
    }

    const sign = window.PM_MAP.SIGNS[`${ft.x},${ft.y}`];
    if (sign) {
      window.PM_AUDIO.sfx.select();
      openDialog([{ speaker: "Papan Tanda KK5", text: sign }]);
      return;
    }

    const heal = window.PM_MAP.getHealAt(save.pos.x, save.pos.y) || window.PM_MAP.getHealAt(ft.x, ft.y);
    if (heal) {
      fullHealParty();
      window.PM_AUDIO.sfx.cafeHeal();
      writeSave();
      openDialog([{ speaker: heal.name, text: heal.msg }]);
      return;
    }

    // Also allow pressing A on Astaka / Dataran stage pad
    if ((save.pos.x === 41 && save.pos.y === 30) || (save.pos.x === 28 && save.pos.y === 14)) {
      if (save.masterBlessed) startMtGauntlet();
    }
  }

  function tryStep(dir) {
    if (mode !== "world" || playerAnim.moving || !save) return;
    save.pos.dir = dir;
    const dx = dir === "right" ? 1 : dir === "left" ? -1 : 0;
    const dy = dir === "down" ? 1 : dir === "up" ? -1 : 0;
    const nx = save.pos.x + dx;
    const ny = save.pos.y + dy;
    if (isTileBlocked(nx, ny)) {
      window.PM_AUDIO.sfx.bump();
      return;
    }
    playerAnim = {
      moving: true,
      fromX: save.pos.x,
      fromY: save.pos.y,
      toX: nx,
      toY: ny,
      t: 0,
      stepAlt: playerAnim.stepAlt === 1 ? 2 : 1
    };
    window.PM_AUDIO.sfx.step();
  }

  /* --- Menu Drawer --- */
  function openMenu(tab = "stamps") {
    if (mode !== "world") return;
    window.PM_AUDIO.sfx.select();
    mode = "menu";
    currentTab = tab;
    $("menu-screen").classList.remove("hidden");
    renderMenuTab();
  }

  function closeMenu() {
    $("menu-screen").classList.add("hidden");
    if (mode === "menu") mode = "world";
  }

  function renderMenuTab() {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === currentTab));
    const body = $("menu-body");
    body.innerHTML = "";

    if (currentTab === "stamps") {
      const grid = document.createElement("div");
      grid.className = "stamp-grid";
      window.PM_DATA.BIRO_ORDER.forEach(code => {
        const info = window.PM_DATA.BIRO_INFO[code];
        const earned = Boolean(save.stamps[code]);
        const t = document.createElement("div");
        t.className = `stamp-tile ${earned ? "earned" : ""}`;
        t.innerHTML = `<div class="stamp-circle" style="${earned ? `background:${info.color};color:#fff;` : ""}">${info.badgeSymbol}</div><strong>${info.stampName}</strong><br/><span style="color:#94a3b8">${earned ? "DONE" : info.leader}</span>`;
        grid.appendChild(t);
      });
      body.appendChild(grid);
      const tgt = getObjectiveTarget();
      const note = document.createElement("div");
      note.className = "list-card";
      note.style.marginTop = "8px";
      note.innerHTML = `<strong>Next Objective:</strong> ${tgt ? tgt.label : "-"}<br/><strong>Total Turns:</strong> ${save.totalTurns || 0} • <strong>PM Defeated:</strong> ${Object.keys(save.defeated).length}/36`;
      body.appendChild(note);
    } else if (currentTab === "squad") {
      save.party.forEach((u, idx) => {
        const st = window.PM_BATTLE.applyAdvisorBuffs(u, save);
        const card = document.createElement("div");
        card.className = "list-card";
        card.innerHTML = `<strong>${u.name}</strong> (${u.biro}) Lv.${u.level} — Tenaga ${u.hp}/${st.maxHp} ${idx === 0 ? "★ LEAD" : ""}`;
        if (idx > 0) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "hud-pill hud-btn";
          btn.style.marginLeft = "6px";
          btn.textContent = "Set Lead";
          btn.addEventListener("click", () => {
            [save.party[0], save.party[idx]] = [save.party[idx], save.party[0]];
            writeSave();
            renderMenuTab();
          });
          card.appendChild(btn);
        }
        body.appendChild(card);
      });
      if (save.reserve.length > 0) {
        const h = document.createElement("div");
        h.style.cssText = "font-size:11px;font-weight:800;color:#ffd166;margin:6px 0 4px;";
        h.textContent = "Reserve Bench (Swap into Party)";
        body.appendChild(h);
        save.reserve.forEach((u, rIdx) => {
          const card = document.createElement("div");
          card.className = "list-card";
          card.textContent = `${u.name} (${u.biro}) Lv.${u.level} `;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "hud-pill hud-btn";
          btn.textContent = "Swap #6";
          btn.addEventListener("click", () => {
            const out = save.party.pop();
            save.party.push(u);
            save.reserve.splice(rIdx, 1, out);
            writeSave();
            renderMenuTab();
          });
          card.appendChild(btn);
          body.appendChild(card);
        });
      }
    } else if (currentTab === "bag") {
      const entries = Object.entries(save.bag || {}).filter(([, q]) => q > 0);
      if (entries.length === 0) {
        body.innerHTML = `<div class="list-card">Bag kosong.</div>`;
      } else {
        entries.forEach(([id, qty]) => {
          const it = window.PM_DATA.ITEMS[id];
          if (!it) return;
          const card = document.createElement("div");
          card.className = "list-card";
          card.innerHTML = `<strong>${it.name}</strong> ×${qty}<br/><span style="color:#94a3b8">${it.desc}</span>`;
          body.appendChild(card);
        });
      }
    } else if (currentTab === "info") {
      body.innerHTML = `
        <div class="list-card"><strong>Type Cycle (1.75× / 0.6×)</strong><br/>DNK &gt; Suksen &gt; KDM &gt; TechLog &gt; MulPub &gt; PNP &gt; PTTK &gt; DNK<br/><span style="color:#fde68a">MT &amp; Aizat Amdan: Neutral Boss Type</span></div>
        <div class="list-card"><strong>Heal Spots (Free!)</strong><br/>• Kafe Griyasari (East, south of road)<br/>• Surau KK5 (West, north of road)</div>
        <div class="list-card"><strong>Save &amp; Progress</strong><br/>Auto-saved in browser localStorage.</div>
      `;
      const rst = document.createElement("button");
      rst.type = "button";
      rst.className = "rpg-btn full";
      rst.style.background = "#991b1b";
      rst.textContent = "Delete Save & Return to Title";
      rst.addEventListener("click", () => {
        if (!confirm("Reset semua progress PemudahcaraMon: MHS KK5?")) return;
        localStorage.removeItem(SAVE_KEY);
        save = null;
        closeMenu();
        showTitle();
      });
      body.appendChild(rst);
    }
  }

  /* --- Hall of Fame --- */
  function openHallOfFame() {
    mode = "hof";
    $("hof-summary").innerHTML = `
      <p style="margin:4px 0;font-size:12px;"><strong>${save.name}</strong> • Starter Biro: <strong>${save.starterBiro}</strong></p>
      <p style="margin:4px 0;font-size:11px;color:#cbd5e1;">Cop Biro: <strong>7/7</strong> • Total Turns: <strong>${save.totalTurns}</strong> • PM Tewas: <strong>${Object.keys(save.defeated).length}/36 + 4 MT + Aizat Amdan</strong></p>
    `;
    const grid = $("hof-squad");
    grid.innerHTML = "";
    save.party.forEach(u => {
      const card = document.createElement("div");
      card.className = "hof-member";
      card.innerHTML = `<strong>${u.name}</strong><br/>${u.biro}<br/>Lv.${u.level}`;
      grid.appendChild(card);
    });
    $("hof-screen").classList.remove("hidden");
  }

  /* --- Setup Screens --- */
  function showTitle() {
    mode = "title";
    window.PM_AUDIO.playMusic("title");
    $("title-screen").classList.remove("hidden");
    $("setup-screen").classList.add("hidden");
    $("howto-screen").classList.add("hidden");
    $("hof-screen").classList.add("hidden");
    $("btn-continue").disabled = !readSave();
  }

  function renderSetupOptions() {
    const avGrid = $("avatar-grid");
    avGrid.innerHTML = "";
    window.PM_DATA.AVATARS.forEach(av => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pick-btn ${selectedAvatar === av.id ? "selected" : ""}`;
      btn.textContent = `${av.label} (${av.gender})`;
      btn.addEventListener("click", () => {
        selectedAvatar = av.id;
        window.PM_AUDIO.sfx.cursor();
        renderSetupOptions();
      });
      avGrid.appendChild(btn);
    });

    const bGrid = $("biro-grid");
    bGrid.innerHTML = "";
    window.PM_DATA.BIRO_ORDER.forEach(code => {
      const info = window.PM_DATA.BIRO_INFO[code];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pick-btn ${selectedBiro === code ? "selected" : ""}`;
      btn.innerHTML = `<span style="color:${info.accent}">${code}</span>`;
      btn.addEventListener("click", () => {
        selectedBiro = code;
        window.PM_AUDIO.sfx.cursor();
        renderSetupOptions();
      });
      bGrid.appendChild(btn);
    });
    const cur = window.PM_DATA.BIRO_INFO[selectedBiro];
    $("biro-desc").textContent = `${cur.fullName} — Beats ${cur.beats} (1.75×), weak to ${cur.weakTo} (0.6×).`;
  }

  function enterWorld() {
    $("title-screen").classList.add("hidden");
    $("setup-screen").classList.add("hidden");
    $("howto-screen").classList.add("hidden");
    $("hof-screen").classList.add("hidden");
    mode = "world";
    window.PM_AUDIO.playMusic("overworld");
    updateTopBar();
    showZoneToast(window.PM_MAP.getZoneAt(save.pos.x, save.pos.y));
    updateCompass();
  }

  /* --- Render Loop (Zoomed-in Camera!) --- */
  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resize);

  function update(dt) {
    timeSec += dt;
    if (!save || mode !== "world") return;

    if (playerAnim.moving) {
      playerAnim.t += dt * 5.8; // brisk FireRed walking pace
      if (playerAnim.t >= 1) {
        save.pos.x = playerAnim.toX;
        save.pos.y = playerAnim.toY;
        playerAnim.moving = false;
        playerAnim.t = 0;

        // Zone popup check
        showZoneToast(window.PM_MAP.getZoneAt(save.pos.x, save.pos.y));

        // Stepping on heal mat auto-triggers healing
        const heal = window.PM_MAP.getHealAt(save.pos.x, save.pos.y);
        if (heal) {
          fullHealParty();
          window.PM_AUDIO.sfx.cafeHeal();
          writeSave();
          openDialog([{ speaker: heal.name, text: heal.msg }]);
          return;
        }
        // Stepping onto Astaka Stage after Master blessing prompts endgame
        if (save.masterBlessed && !save.finalBossCleared && save.pos.x === 41 && save.pos.y === 30) {
          startMtGauntlet();
        }
      }
    } else if (holdDir) {
      tryStep(holdDir);
    }
    updateCompass();
  }

  function render() {
    const rect = canvas.getBoundingClientRect();
    const vw = rect.width;
    const vh = rect.height;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#162f18";
    ctx.fillRect(0, 0, vw, vh);

    if (!save) return;

    const TS = window.PM_SPRITES.TS;
    // Zoomed-in GBA Pokémon camera: ~10x11 tiles on mobile, ~14x10 on desktop
    const targetTilesX = vw < 520 ? 10.2 : vw < 760 ? 12.5 : 14.5;
    const scale = vw / (targetTilesX * TS);
    const viewW = vw / scale;
    const viewH = vh / scale;

    const pxTile = playerAnim.moving
      ? playerAnim.fromX + (playerAnim.toX - playerAnim.fromX) * playerAnim.t
      : save.pos.x;
    const pyTile = playerAnim.moving
      ? playerAnim.fromY + (playerAnim.toY - playerAnim.fromY) * playerAnim.t
      : save.pos.y;

    const worldW = window.PM_MAP.W * TS;
    const worldH = window.PM_MAP.H * TS;
    let camX = (pxTile + 0.5) * TS - viewW / 2;
    let camY = (pyTile + 0.5) * TS - viewH / 2;
    camX = Math.max(0, Math.min(Math.max(0, worldW - viewW), camX));
    camY = Math.max(0, Math.min(Math.max(0, worldH - viewH), camY));

    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(-Math.round(camX), -Math.round(camY));

    const startX = Math.max(0, Math.floor(camX / TS) - 1);
    const endX = Math.min(window.PM_MAP.W - 1, Math.ceil((camX + viewW) / TS) + 1);
    const startY = Math.max(0, Math.floor(camY / TS) - 1);
    const endY = Math.min(window.PM_MAP.H - 1, Math.ceil((camY + viewH) / TS) + 1);

    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        window.PM_SPRITES.drawTile(ctx, window.PM_MAP.grid[y][x], x, y, x * TS, y * TS, timeSec);
      }
    }

    // Collect drawable entities sorted by Y for crisp overlap depth
    const drawables = [];

    // Advisors
    window.PM_MAP.ADVISOR_NPCS.forEach(a => {
      drawables.push({
        y: a.y,
        fn: () => {
          window.PM_SPRITES.drawCharacter(ctx, a, a.x * TS + TS / 2, a.y * TS + TS - 3, 1.85);
          ctx.fillStyle = "#fde047";
          ctx.font = "bold 10px monospace";
          ctx.textAlign = "center";
          ctx.fillText("?", a.x * TS + TS / 2, a.y * TS - 9 + Math.sin(timeSec * 4) * 2);
        }
      });
    });

    // Biro PM Trainers
    window.PM_DATA.ROSTER.forEach(pm => {
      if (pm.biro === "MT") return;
      const p = window.PM_MAP.PM_POSITIONS[pm.name];
      if (!p) return;
      const id = window.PM_DATA.getPmId(pm);
      const defeated = Boolean(save.defeated[id]);
      const isLeader = pm.role === "Ketua Unit";
      drawables.push({
        y: p.y,
        fn: () => {
          ctx.save();
          if (defeated) ctx.globalAlpha = 0.72;
          window.PM_SPRITES.drawCharacter(ctx, { ...window.PM_SPRITES.getPmAppearance(pm), dir: p.dir }, p.x * TS + TS / 2, p.y * TS + TS - 3, 1.85);
          ctx.restore();
          if (!defeated) {
            ctx.fillStyle = isLeader ? "#ffd166" : "#fff";
            ctx.font = "bold 9px monospace";
            ctx.textAlign = "center";
            ctx.fillText(isLeader ? "★" : "•", p.x * TS + TS / 2, p.y * TS - 9 + Math.sin(timeSec * 4 + p.x) * 1.5);
          }
        }
      });
    });

    // Endgame Boss Indicator at Astaka & Dataran when Master blessed
    if (save.masterBlessed && !save.finalBossCleared) {
      [window.PM_MAP.ENDGAME_STAGE, window.PM_MAP.DATARAN_STAGE].forEach(st => {
        drawables.push({
          y: st.y,
          fn: () => {
            window.PM_SPRITES.drawCharacter(ctx, {
              ...window.PM_SPRITES.getPmAppearance(window.PM_DATA.FINAL_BOSS),
              dir: "down"
            }, st.x * TS + TS / 2, st.y * TS + TS - 3, 2.0);
            ctx.fillStyle = "#ef4444";
            ctx.font = "bold 9px monospace";
            ctx.textAlign = "center";
            ctx.fillText("MT/BOSS", st.x * TS + TS / 2, st.y * TS - 13);
          }
        });
      });
    }

    // Player
    const step = playerAnim.moving ? (playerAnim.t < 0.5 ? playerAnim.stepAlt : 0) : 0;
    drawables.push({
      y: pyTile + 0.01,
      fn: () => {
        window.PM_SPRITES.drawCharacter(ctx, { ...save.party[0].appearance, dir: save.pos.dir, step }, pxTile * TS + TS / 2, pyTile * TS + TS - 3, 1.9);
      }
    });

    drawables.sort((a, b) => a.y - b.y).forEach(d => d.fn());

    // Subtle atmosphere tint as player approaches finale
    const stampCount = Object.keys(save.stamps).length;
    if (save.masterBlessed && !save.finalBossCleared) {
      ctx.fillStyle = "rgba(88, 28, 135, 0.14)";
      ctx.fillRect(camX, camY, viewW, viewH);
    } else if (stampCount >= 5) {
      ctx.fillStyle = "rgba(245, 158, 11, 0.09)";
      ctx.fillRect(camX, camY, viewW, viewH);
    }

    ctx.restore();
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  /* --- Bindings --- */
  function bindControls() {
    window.PM_BATTLE.bindUi();

    $("btn-mute").addEventListener("click", () => {
      window.PM_AUDIO.toggleMute();
      updateTopBar();
    });

    $("btn-continue").addEventListener("click", () => {
      window.PM_AUDIO.unlock();
      const loaded = readSave();
      if (!loaded) return;
      save = loaded;
      window.PM_AUDIO.sfx.select();
      enterWorld();
    });

    $("btn-new-game").addEventListener("click", () => {
      window.PM_AUDIO.unlock();
      window.PM_AUDIO.sfx.select();
      $("title-screen").classList.add("hidden");
      $("setup-screen").classList.remove("hidden");
      mode = "setup";
      renderSetupOptions();
    });

    $("btn-setup-back").addEventListener("click", showTitle);
    $("btn-setup-next").addEventListener("click", () => {
      const name = ($("player-name-input").value || "").trim() || "Freshman";
      save = createFreshSave(name, selectedAvatar, selectedBiro);
      writeSave();
      window.PM_AUDIO.sfx.select();
      $("setup-screen").classList.add("hidden");
      $("howto-screen").classList.remove("hidden");
      mode = "howto";
    });

    $("btn-start-journey").addEventListener("click", () => {
      window.PM_AUDIO.sfx.select();
      enterWorld();
      openDialog([
        { speaker: "MHS KK5", text: `Selamat datang ke Kolej Kediaman 5, ${save.name}! Jumpa Kak Lin & Kak Kirah di Block Pentadbiran (F) betul-betul di utara.` }
      ]);
    });

    $("dialog-box").addEventListener("click", (e) => {
      if (e.target.tagName !== "BUTTON") advanceDialog();
    });

    // Touch D-Pad with thumb sliding
    const dpad = $("dpad");
    let pid = null;
    const setDirFromPt = (x, y) => {
      const el = document.elementFromPoint(x, y);
      const d = el?.dataset?.dir || null;
      holdDir = d;
      document.querySelectorAll(".dp-btn").forEach(b => b.classList.toggle("active", b.dataset.dir === d));
      if (d) tryStep(d);
    };
    dpad.addEventListener("pointerdown", e => {
      window.PM_AUDIO.unlock();
      pid = e.pointerId;
      dpad.setPointerCapture(e.pointerId);
      setDirFromPt(e.clientX, e.clientY);
    });
    dpad.addEventListener("pointermove", e => {
      if (e.pointerId === pid) setDirFromPt(e.clientX, e.clientY);
    });
    const endPad = e => {
      if (e.pointerId === pid) {
        pid = null;
        holdDir = null;
        document.querySelectorAll(".dp-btn").forEach(b => b.classList.remove("active"));
      }
    };
    dpad.addEventListener("pointerup", endPad);
    dpad.addEventListener("pointercancel", endPad);

    $("btn-a").addEventListener("click", handleActionA);
    $("btn-b").addEventListener("click", () => {
      if (mode === "menu") closeMenu();
      else if (mode === "dialog") advanceDialog();
    });
    $("btn-menu").addEventListener("click", () => mode === "menu" ? closeMenu() : openMenu("stamps"));
    $("btn-menu-close").addEventListener("click", closeMenu);
    $("btn-compass-toggle").addEventListener("click", () => {
      compassVisible = !compassVisible;
      updateCompass();
    });
    $("compass-pill").addEventListener("click", () => {
      compassVisible = false;
      updateCompass();
    });

    document.querySelectorAll(".tab-btn").forEach(b => {
      b.addEventListener("click", () => {
        currentTab = b.dataset.tab;
        window.PM_AUDIO.sfx.cursor();
        renderMenuTab();
      });
    });

    $("btn-hof-explore").addEventListener("click", enterWorld);
    $("btn-hof-restart").addEventListener("click", () => {
      if (!confirm("Mulakan New Game? Save lama akan diganti.")) return;
      localStorage.removeItem(SAVE_KEY);
      save = null;
      showTitle();
    });

    // Keyboard controls
    const keyMap = {
      arrowup: "up", w: "up",
      arrowdown: "down", s: "down",
      arrowleft: "left", a: "left",
      arrowright: "right", d: "right"
    };
    window.addEventListener("keydown", e => {
      const k = e.key.toLowerCase();
      if (keyMap[k]) {
        if (mode === "world") {
          e.preventDefault();
          holdDir = keyMap[k];
          tryStep(holdDir);
        }
      } else if (k === "z" || k === "enter" || k === " ") {
        if (mode === "world" || mode === "dialog") {
          e.preventDefault();
          handleActionA();
        }
      } else if (k === "x" || k === "escape") {
        if (mode === "menu") closeMenu();
      } else if (k === "m" || k === "tab") {
        if (mode === "world" || mode === "menu") {
          e.preventDefault();
          mode === "menu" ? closeMenu() : openMenu("stamps");
        }
      }
    });
    window.addEventListener("keyup", e => {
      const k = e.key.toLowerCase();
      if (keyMap[k] && holdDir === keyMap[k]) holdDir = null;
    });
  }

  resize();
  bindControls();
  showTitle();
  requestAnimationFrame(loop);
})();