/* =====================================================================
 * js/battle.js — Turn-Based Battle Engine for PemudahcaraMon: MHS KK5
 * Supports:
 * - 7-type advantage cycle (1.75x Super Effective / 0.6x Not Very Effective)
 * - Executive neutral type (MT & Final Boss Aizat Amdan)
 * - 4 themed moves per Biro (Attack, Debuff/Delay, Heal/Snack, Ultimate)
 * - Koyak (faint), party switching, bag items, XP/leveling
 * - Optional Ahli recruitment (1 ally per Biro, max active party 6)
 * - Multi-phase Final Boss showdown (Aizat Amdan Phase 1 → Phase 2)
 * ===================================================================== */

window.PM_BATTLE = (() => {
  const $ = (id) => document.getElementById(id);
  const wait = (ms) => new Promise(r => setTimeout(r, ms));

  let active = null;
  let onEndCallback = null;
  let getSaveRef = null;
  let saveFn = null;

  function makeUnitStats(pm, level) {
    const isBoss = pm.role === "Final Boss";
    const isMt = pm.biro === "MT";
    const isLeader = pm.role === "Ketua Unit";
    const mult = isBoss ? 1.55 : isMt ? 1.3 : isLeader ? 1.15 : 1.0;
    const maxHp = Math.round((46 + level * 9) * mult);
    const atk = Math.round((14 + level * 3.1) * (isBoss ? 1.25 : isMt ? 1.15 : isLeader ? 1.08 : 1.0));
    const def = Math.round((10 + level * 2.3) * (isBoss ? 1.15 : isMt ? 1.08 : 1.0));
    return {
      maxHp,
      hp: maxHp,
      atk,
      def,
      level
    };
  }

  function createPlayerUnit(name, biro, level, opts = {}) {
    const pm = {
      name,
      biro,
      role: opts.role || "Starter",
      likes: opts.likes || "",
      dislikes: opts.dislikes || "",
      personality: opts.personality || "",
      others: opts.others || "",
      moves: opts.moves || []
    };
    const st = makeUnitStats(pm, level);
    return {
      id: opts.id || `unit_${window.PM_DATA.getPmId(pm)}`,
      name,
      biro,
      role: pm.role,
      level,
      maxHp: st.maxHp,
      hp: st.maxHp,
      atk: st.atk,
      def: st.def,
      xp: 0,
      nextXp: 35 + level * 16,
      moves: window.PM_DATA.getMovesForPm(pm),
      appearance: opts.appearance || window.PM_SPRITES.getPmAppearance(pm)
    };
  }

  function stageMult(stage) {
    if (stage >= 2) return 1.45;
    if (stage === 1) return 1.22;
    if (stage === -1) return 0.78;
    if (stage <= -2) return 0.62;
    return 1.0;
  }

  function applyAdvisorBuffs(unit, save) {
    const hpBoost = save.buffs?.kakLin ? 1.1 : 1.0;
    const atkBoost = save.buffs?.master ? 1.15 : 1.0;
    return {
      maxHp: Math.round(unit.maxHp * hpBoost),
      atk: Math.round(unit.atk * atkBoost),
      def: unit.def
    };
  }

  function setBusy(b) {
    if (active) active.busy = b;
    document.querySelectorAll("#battle-ui button").forEach(btn => {
      btn.disabled = b;
    });
  }

  function setLog(txt) {
    $("battle-log").textContent = txt;
  }

  async function flashBanner(txt, ms = 1100) {
    const b = $("battle-banner");
    b.textContent = txt;
    b.classList.remove("hidden");
    await wait(ms);
    b.classList.add("hidden");
  }

  function triggerShake() {
    const field = $("battle-field");
    field.classList.remove("shake");
    void field.offsetWidth;
    field.classList.add("shake");
  }

  function renderSprites(enemyFlash = false, playerFlash = false) {
    if (!active) return;
    window.PM_SPRITES.drawBattlePortrait($("battle-enemy-canvas"), active.enemy.appearance, {
      back: false,
      hitFlash: enemyFlash,
      isBossPhase2: active.isFinalBoss && active.bossPhase === 2,
      scale: active.isFinalBoss ? 5.8 : 5.1
    });
    window.PM_SPRITES.drawBattlePortrait($("battle-player-canvas"), active.player.appearance, {
      back: true,
      hitFlash: playerFlash,
      scale: 5.0
    });
  }

  function hpColor(pct) {
    return pct > 50 ? "#22c55e" : pct > 22 ? "#f59e0b" : "#ef4444";
  }

  function renderHud() {
    if (!active) return;
    const e = active.enemy;
    const p = active.player;
    const save = getSaveRef();
    const pStats = applyAdvisorBuffs(p, save);

    $("enemy-name").textContent = e.name;
    $("enemy-lv").textContent = `Lv.${e.level}`;
    const eType = window.PM_DATA.getCombatType(e.biro);
    $("enemy-type").textContent = e.biro === "MT" ? "MT" : eType;
    $("enemy-type").style.background = (window.PM_DATA.BIRO_INFO[eType] || {}).color || "#0f172a";
    $("enemy-role").textContent = active.isFinalBoss && active.bossPhase === 2 ? "PHASE 2" : e.role;
    const eTags = [];
    if (e.atkStage < 0) eTags.push("ATK↓");
    if (e.defStage < 0) eTags.push("DEF↓");
    if (e.delayed) eTags.push("DELAY");
    $("enemy-status").textContent = eTags.join(" ");
    const ePct = Math.max(0, Math.min(100, (e.hp / e.maxHp) * 100));
    $("enemy-hp-fill").style.width = `${ePct}%`;
    $("enemy-hp-fill").style.background = hpColor(ePct);
    $("enemy-hp-num").textContent = `${Math.max(0, e.hp)}/${e.maxHp}`;

    $("player-unit-name").textContent = p.name;
    $("player-unit-lv").textContent = `Lv.${p.level}`;
    const pType = window.PM_DATA.getCombatType(p.biro);
    $("player-unit-type").textContent = pType;
    $("player-unit-type").style.background = (window.PM_DATA.BIRO_INFO[pType] || {}).color || "#0f172a";
    const pTags = [];
    if (p.atkStage > 0) pTags.push("ATK↑");
    if (p.atkStage < 0) pTags.push("ATK↓");
    if (p.defStage < 0) pTags.push("DEF↓");
    if (p.delayed) pTags.push("DELAY");
    $("player-unit-status").textContent = pTags.join(" ");
    const pPct = Math.max(0, Math.min(100, (p.hp / pStats.maxHp) * 100));
    $("player-hp-fill").style.width = `${pPct}%`;
    $("player-hp-fill").style.background = hpColor(pPct);
    $("player-hp-num").textContent = `${Math.max(0, p.hp)}/${pStats.maxHp}`;
    $("player-xp-fill").style.width = `${Math.min(100, (p.xp / p.nextXp) * 100)}%`;

    $("b-run").disabled = active.lockedRun || active.busy;
  }

  function showMenu(which) {
    $("battle-root-menu").classList.toggle("hidden", which !== "root");
    $("battle-moves-menu").classList.toggle("hidden", which !== "moves");
    $("battle-sub-menu").classList.toggle("hidden", which !== "sub");
  }

  function openMoves() {
    if (!active || active.busy) return;
    const grid = $("battle-moves-menu");
    grid.innerHTML = "";
    active.player.moves.forEach((mv, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "b-btn";
      const tag = mv.kind === "heal" ? "HEAL" : mv.kind === "debuff" ? "DEBUFF" : mv.kind === "ultimate" ? "ULT" : "ATK";
      btn.innerHTML = `${mv.name}<small>${tag} • PP ${mv.curPp}/${mv.maxPp}</small>`;
      btn.disabled = mv.curPp <= 0;
      btn.addEventListener("click", () => runPlayerTurn({ type: "move", idx }));
      grid.appendChild(btn);
    });
    const back = document.createElement("button");
    back.type = "button";
    back.className = "b-btn muted";
    back.style.gridColumn = "1 / -1";
    back.textContent = "Back";
    back.addEventListener("click", () => showMenu("root"));
    grid.appendChild(back);
    showMenu("moves");
  }

  function openBag() {
    if (!active || active.busy) return;
    const save = getSaveRef();
    const box = $("battle-sub-menu");
    box.innerHTML = "";
    const entries = Object.entries(save.bag || {}).filter(([, q]) => q > 0);
    if (entries.length === 0) {
      const empty = document.createElement("p");
      empty.style.cssText = "margin:4px;font-size:11px;font-weight:700;";
      empty.textContent = "Bag kosong! Jumpa Kak Kirah di Block F untuk item.";
      box.appendChild(empty);
    } else {
      entries.forEach(([id, qty]) => {
        const it = window.PM_DATA.ITEMS[id];
        if (!it) return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "b-btn";
        btn.innerHTML = `${it.name} (×${qty})<small>${it.desc}</small>`;
        btn.addEventListener("click", () => runPlayerTurn({ type: "item", itemId: id }));
        box.appendChild(btn);
      });
    }
    const back = document.createElement("button");
    back.type = "button";
    back.className = "b-btn muted";
    back.textContent = "Back";
    back.addEventListener("click", () => showMenu("root"));
    box.appendChild(back);
    showMenu("sub");
  }

  function openParty(forceSwitch = false) {
    if (!active || (active.busy && !forceSwitch)) return;
    const save = getSaveRef();
    const box = $("battle-sub-menu");
    box.innerHTML = "";
    save.party.forEach((u, idx) => {
      const st = applyAdvisorBuffs(u, save);
      const isActive = idx === active.partyIdx;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "b-btn";
      btn.disabled = isActive || u.hp <= 0;
      btn.innerHTML = `${u.name} (${u.biro}) Lv.${u.level}<small>${u.hp <= 0 ? "KOYAK" : `Tenaga ${u.hp}/${st.maxHp}`}${isActive ? " • ACTIVE" : ""}</small>`;
      btn.addEventListener("click", () => {
        if (forceSwitch) {
          switchUnit(idx);
          setBusy(false);
          showMenu("root");
        } else {
          runPlayerTurn({ type: "switch", idx });
        }
      });
      box.appendChild(btn);
    });
    if (!forceSwitch) {
      const back = document.createElement("button");
      back.type = "button";
      back.className = "b-btn muted";
      back.textContent = "Back";
      back.addEventListener("click", () => showMenu("root"));
      box.appendChild(back);
    }
    showMenu("sub");
  }

  function switchUnit(idx) {
    const save = getSaveRef();
    active.partyIdx = idx;
    const u = save.party[idx];
    u.atkStage = 0;
    u.defStage = 0;
    u.delayed = false;
    active.player = u;
    renderSprites();
    renderHud();
  }

  function calcDamage(attacker, defender, atkStats, defStats, move, isPlayerAttacker) {
    const mult = window.PM_DATA.getTypeMultiplier(attacker.biro, defender.biro);
    const critChance = (move.critBonus || 0) + 0.08;
    const isCrit = Math.random() < critChance;
    const atkVal = atkStats.atk * stageMult(attacker.atkStage || 0);
    const defVal = Math.max(8, defStats.def * stageMult(defender.defStage || 0));
    const rand = 0.9 + Math.random() * 0.2;
    const raw = (((attacker.level * 0.6 + 6) * move.power * (atkVal / defVal)) / 18 + 6) * mult * (isCrit ? 1.4 : 1.0) * rand;
    return {
      dmg: Math.max(isPlayerAttacker ? 6 : 4, Math.round(raw)),
      mult,
      isCrit
    };
  }

  async function executeMove(side, move) {
    const save = getSaveRef();
    const isP = side === "player";
    const atkUnit = isP ? active.player : active.enemy;
    const defUnit = isP ? active.enemy : active.player;
    const atkStats = isP ? applyAdvisorBuffs(atkUnit, save) : atkUnit;
    const defStats = isP ? defUnit : applyAdvisorBuffs(defUnit, save);

    if (atkUnit.delayed) {
      atkUnit.delayed = false;
      setLog(`${atkUnit.name} terlewat giliran sebab kena delay!`);
      renderHud();
      await wait(900);
      return;
    }

    if (move.curPp > 0) move.curPp -= 1;

    if (move.kind === "heal") {
      const maxH = atkStats.maxHp;
      const healAmt = Math.max(10, Math.round(maxH * (move.healPct || 0.34)));
      atkUnit.hp = Math.min(maxH, atkUnit.hp + healAmt);
      window.PM_AUDIO.sfx.heal();
      setLog(`${atkUnit.name} guna ${move.name}! +${healAmt} Tenaga!`);
      renderHud();
      await wait(900);
      return;
    }

    setLog(`${atkUnit.name} guna ${move.name}!`);
    await wait(550);

    const { dmg, mult, isCrit } = calcDamage(atkUnit, defUnit, atkStats, defStats, move, isP);
    defUnit.hp = Math.max(0, defUnit.hp - dmg);

    if (mult > 1.2) {
      window.PM_AUDIO.sfx.superHit();
      triggerShake();
    } else if (mult < 0.8) {
      window.PM_AUDIO.sfx.weakHit();
    } else {
      window.PM_AUDIO.sfx.hit();
      if (move.kind === "ultimate" || isCrit) triggerShake();
    }

    renderSprites(!isP, isP);
    await wait(160);
    renderSprites(false, false);
    renderHud();

    let note = `${move.desc || ""} (-${dmg} Tenaga)`;
    if (mult > 1.2) note = `SUPER EFFECTIVE! (1.75×) ${note}`;
    else if (mult < 0.8) note = `Not very effective... (0.6×) ${note}`;
    if (isCrit) note = `CRIT! ${note}`;

    if (move.effect === "atkDown" && defUnit.hp > 0) {
      defUnit.atkStage = Math.max(-2, (defUnit.atkStage || 0) - 1);
      window.PM_AUDIO.sfx.debuff();
    } else if (move.effect === "defDown" && defUnit.hp > 0) {
      defUnit.defStage = Math.max(-2, (defUnit.defStage || 0) - 1);
      window.PM_AUDIO.sfx.debuff();
    } else if (move.effect === "selfAtkUp") {
      atkUnit.atkStage = Math.min(2, (atkUnit.atkStage || 0) + 1);
    }

    if (move.delayChance && defUnit.hp > 0 && Math.random() < move.delayChance) {
      defUnit.delayed = true;
      note += ` ${defUnit.name} terlewat!`;
    }

    if (move.selfHealPct && atkUnit.hp > 0) {
      const sh = Math.round(atkStats.maxHp * move.selfHealPct);
      atkUnit.hp = Math.min(atkStats.maxHp, atkUnit.hp + sh);
    }

    setLog(note);
    renderHud();
    await wait(1050);
  }

  function pickEnemyMove() {
    const e = active.enemy;
    const avail = e.moves.filter(m => m.curPp > 0);
    if (avail.length === 0) return e.moves[0];
    const hpPct = e.hp / e.maxHp;
    const heal = avail.find(m => m.kind === "heal");
    if (heal && hpPct < 0.42 && Math.random() < 0.55) return heal;
    const ult = avail.find(m => m.kind === "ultimate");
    if (ult && Math.random() < (active.isFinalBoss ? 0.35 : 0.24)) return ult;
    const debuff = avail.find(m => m.kind === "debuff");
    if (debuff && (active.player.atkStage >= 0) && Math.random() < 0.28) return debuff;
    return avail[Math.floor(Math.random() * avail.length)];
  }

  async function maybeTriggerBossPhase2() {
    if (!active.isFinalBoss || active.bossPhase !== 1) return false;
    if (active.enemy.hp <= Math.round(active.enemy.maxHp * 0.5) && active.enemy.hp > 0) {
      active.bossPhase = 2;
      window.PM_AUDIO.sfx.bossPhase();
      window.PM_AUDIO.playMusic("boss2");
      triggerShake();
      await flashBanner("PHASE 2: FULL PROTOCOL OVERDRIVE!", 1500);
      active.enemy.moves = window.PM_DATA.getMovesForPm(active.rawPm, true);
      active.enemy.atkStage = 1;
      active.enemy.hp = Math.min(active.enemy.maxHp, active.enemy.hp + Math.round(active.enemy.maxHp * 0.28));
      renderSprites();
      renderHud();
      setLog(`Aizat Amdan: "Cukup warm up! Sekarang masa untuk REAL MHS KK5!"`);
      await wait(1600);
      return true;
    }
    return false;
  }

  async function awardXpAndFinish(won) {
    const save = getSaveRef();
    const e = active.enemy;
    if (won) {
      save.totalTurns = (save.totalTurns || 0) + active.turns;
      const baseXp = 28 + e.level * 12 + (active.rawPm.role === "Ketua Unit" ? 35 : 0) + (active.isMt ? 55 : 0);
      let levelMsg = "";
      save.party.forEach((u, idx) => {
        const gain = idx === active.partyIdx ? baseXp : Math.round(baseXp * 0.5);
        u.xp += gain;
        while (u.xp >= u.nextXp && u.level < 40) {
          u.xp -= u.nextXp;
          u.level += 1;
          u.nextXp = 35 + u.level * 16;
          const newSt = makeUnitStats(u, u.level);
          const diff = newSt.maxHp - u.maxHp;
          u.maxHp = newSt.maxHp;
          u.hp = Math.min(applyAdvisorBuffs(u, save).maxHp, u.hp + diff + 4);
          u.atk = newSt.atk;
          u.def = newSt.def;
          if (idx === active.partyIdx) levelMsg = ` ${u.name} naik ke Lv.${u.level}!`;
        }
      });
      window.PM_AUDIO.sfx.victory();
      setLog(`${e.name} KOYAK! +${baseXp} XP!${levelMsg}`);
      await wait(1350);
    } else {
      window.PM_AUDIO.sfx.koyak();
      setLog("Semua ahli skuad KOYAK! Kau berehat di Kafe Griyasari...");
      await wait(1400);
    }

    const result = {
      won,
      ran: false,
      turns: active.turns,
      pm: active.rawPm,
      enemyLevel: active.enemy.level,
      enemyAppearance: active.enemy.appearance,
      isFinalBoss: active.isFinalBoss,
      isMt: active.isMt
    };
    active = null;
    $("battle-screen").classList.add("hidden");
    saveFn();
    if (onEndCallback) onEndCallback(result);
  }

  async function runPlayerTurn(action) {
    if (!active || active.busy) return;
    const save = getSaveRef();
    setBusy(true);
    showMenu("root");
    active.turns += 1;

    if (action.type === "move") {
      await executeMove("player", active.player.moves[action.idx]);
    } else if (action.type === "item") {
      const it = window.PM_DATA.ITEMS[action.itemId];
      if (save.bag[action.itemId] > 0 && it) {
        save.bag[action.itemId] -= 1;
        const pStats = applyAdvisorBuffs(active.player, save);
        const heal = Math.round(pStats.maxHp * it.healPct);
        active.player.hp = Math.min(pStats.maxHp, active.player.hp + heal);
        if (it.clearDebuff) {
          active.player.atkStage = Math.max(0, active.player.atkStage || 0);
          active.player.defStage = Math.max(0, active.player.defStage || 0);
          active.player.delayed = false;
        }
        if (it.buff === "atkUp") active.player.atkStage = Math.min(2, (active.player.atkStage || 0) + 1);
        window.PM_AUDIO.sfx.heal();
        setLog(`Guna ${it.name}! +${heal} Tenaga!`);
        renderHud();
        await wait(950);
      }
    } else if (action.type === "switch") {
      switchUnit(action.idx);
      window.PM_AUDIO.sfx.select();
      setLog(`Tukar ke ${active.player.name}!`);
      await wait(700);
    }

    if (active.enemy.hp <= 0) {
      await awardXpAndFinish(true);
      return;
    }

    await maybeTriggerBossPhase2();

    // Enemy turn
    await executeMove("enemy", pickEnemyMove());

    if (active.player.hp <= 0) {
      window.PM_AUDIO.sfx.koyak();
      setLog(`${active.player.name} KOYAK!`);
      await wait(900);
      const aliveIdx = save.party.findIndex(u => u.hp > 0);
      if (aliveIdx === -1) {
        await awardXpAndFinish(false);
        return;
      }
      setLog("Pilih rakan skuad seterusnya!");
      openParty(true);
      return;
    }

    setBusy(false);
    showMenu("root");
    setLog(`Apa tindakan ${active.player.name}?`);
  }

  function start(opts) {
    // opts: { pm, level, lockedRun, isMt, isFinalBoss, save, saveFn, onEnd }
    getSaveRef = opts.getSave;
    saveFn = opts.saveFn;
    onEndCallback = opts.onEnd;
    const save = getSaveRef();

    let startIdx = save.party.findIndex(u => u.hp > 0);
    if (startIdx < 0) startIdx = 0;

    const eStats = makeUnitStats(opts.pm, opts.level);
    const playerUnit = save.party[startIdx];
    playerUnit.atkStage = 0;
    playerUnit.defStage = 0;
    playerUnit.delayed = false;

    active = {
      rawPm: opts.pm,
      player: playerUnit,
      partyIdx: startIdx,
      enemy: {
        name: opts.pm.name,
        biro: opts.pm.biro,
        role: opts.pm.role,
        level: opts.level,
        maxHp: eStats.maxHp,
        hp: eStats.maxHp,
        atk: eStats.atk,
        def: eStats.def,
        atkStage: 0,
        defStage: 0,
        delayed: false,
        moves: window.PM_DATA.getMovesForPm(opts.pm, false),
        appearance: window.PM_SPRITES.getPmAppearance(opts.pm)
      },
      turns: 0,
      busy: false,
      lockedRun: Boolean(opts.lockedRun),
      isMt: Boolean(opts.isMt),
      isFinalBoss: Boolean(opts.isFinalBoss),
      bossPhase: 1
    };

    const field = $("battle-field");
    field.classList.toggle("mt-bg", Boolean(opts.isMt));
    field.classList.toggle("boss-bg", Boolean(opts.isFinalBoss));

    if (opts.isFinalBoss) window.PM_AUDIO.playMusic("boss");
    else if (opts.isMt) window.PM_AUDIO.playMusic("mt");
    else window.PM_AUDIO.playMusic("battle");

    $("battle-screen").classList.remove("hidden");
    showMenu("root");
    renderSprites();
    renderHud();
    setBusy(false);

    const introLine = opts.pm.personality
      ? `${opts.pm.name}: "${opts.pm.personality}"`
      : opts.isFinalBoss
        ? `Aizat Amdan melangkah ke pentas Dataran Dayasari!`
        : `${opts.pm.name} (${opts.pm.biro} • ${opts.pm.role}) mencabar kau!`;
    setLog(introLine);
  }

  // Bind battle buttons once DOM ready
  function bindUi() {
    $("b-fight").addEventListener("click", openMoves);
    $("b-bag").addEventListener("click", openBag);
    $("b-party").addEventListener("click", () => openParty(false));
    $("b-run").addEventListener("click", () => {
      if (!active || active.busy || active.lockedRun) return;
      window.PM_AUDIO.sfx.back();
      active = null;
      $("battle-screen").classList.add("hidden");
      if (onEndCallback) onEndCallback({ won: false, ran: true });
    });
  }

  return {
    bindUi,
    start,
    createPlayerUnit,
    applyAdvisorBuffs,
    isActive: () => Boolean(active)
  };
})();