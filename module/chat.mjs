import { UndergroundCharacterSheet } from "./actor-sheet.mjs";
import { UndergroundRolls } from "./rolls.mjs";
import { UndergroundGrid } from "./grid.mjs";

export class UndergroundChatLog extends foundry.applications.sidebar.tabs.ChatLog {

  static DEFAULT_OPTIONS = {
    classes: ["underground", "chat"],
    actions: {
      roll: UndergroundRolls.rollHandler,
      rollDifficulty: UndergroundChatLog.onRollDifficulty,
      result: UndergroundChatLog.handleResult,
      addStress: UndergroundCharacterSheet.addStressHandler,
      recoil: UndergroundChatLog.handleRecoil,
      blast: UndergroundChatLog.handleBlast,
      effect: UndergroundChatLog.handleEffect,
    },
  };

  static async onRollDifficulty(event, target) {
    event.stopPropagation();
    
    const user = target.dataset.userId ? game.users.get(target.dataset.userId) : null;
    const rollDifficulty = target.dataset.difficulty;
    const difficultyLabel = target.dataset.difficultyLabel;
    const modifiers = target.dataset.modifiers ? CONFIG.UNDERGROUND[target.dataset.modifiers] : [];
    const difficultyType = target.dataset.difficultyType;
    const difficultySubtype = target.dataset.difficultySubtype;
    const actorId = target.dataset.actorId || "";
    const tokenId = target.dataset.tokenId || "";
    const actor = tokenId ? canvas.tokens.get(tokenId)?.actor : game.actors.get(actorId);
    const itemId = target.dataset.itemId || "";
    const item = actor && itemId ? actor.items.get(itemId) : null;
    const secondaryId = parseInt(target.dataset.secondaryId);
    const skill = target.dataset.skill || "";

    let title = "";
    let template = "";
    let targetToken = user.targets.size ? [...user.targets][0] : null;
    let selectedToken = canvas.tokens.controlled.length ? canvas.tokens.controlled[0] : null;
    let selected = targetToken?.actor || selectedToken?.actor;
    let chosenToken = targetToken || selectedToken;
    let ratings = {};
    let ratingsDisplay = {};
    let difficultyOptions = {};
    let damage = target.dataset.damage;
    let penetrationTooltip = target.dataset.penetrationTooltip;

    let painDampener = false;
    for (const item of actor?.items) {
      if (item.type !== "enhancement") continue;
      if (item.system.painDampener) painDampener = true;
    }

    let allModifiers = [];
    if (actor?.system.difficulty) {
      const plus = UndergroundChatLog.getPlus(actor.system.difficulty);
      allModifiers.push({
        modifier: `${plus}${actor.system.difficulty}`,
        description: `${actor.name} has a penalty to their difficulty`,
        selected: difficultyType !== "penetration"
      });
    }
    if (actor?.system.woundLevel === "lw" && !painDampener) {
      allModifiers.push({
        modifier: "+1",
        description: `${actor.name} has a light wound`,
        selected: difficultyType !== "penetration"
      });
    } else if (actor?.system.woundLevel === "mw") {
      const modifier = painDampener ? "+1" : "+2";
      allModifiers.push({
        modifier,
        description: `${actor.name} has a medium wound`,
        selected: difficultyType !== "penetration"
      });
    } else if (actor?.system.woundLevel === "hw") {
      const modifier = painDampener ? "+2" : "+3";
      allModifiers.push({
        modifier,
        description: `${actor.name} has a heavy wound`,
        selected: difficultyType !== "penetration"
      });
    } else if (actor?.system.woundLevel === "in" && painDampener) {
      allModifiers.push({
        modifier: "+3",
        description: `${actor.name} is incapacitated`,
        selected: difficultyType !== "penetration"
      });
    }
    if (difficultyType === "ranged" && actor?.system.combat.recoil) {
      allModifiers.push({
        modifier: `+${actor.system.combat.recoil}`,
        description: "Recoil (attacker fired last turn)",
        selected: target.dataset.modifiers === "toHitMods"
      });
    }
    if (selected?.system.combat.evasion) {
      allModifiers.push({
        modifier: `+${selected.system.combat.evasion}`,
        description: `${selected.name} is evading`,
        selected: target.dataset.modifiers === "toHitMods"
      });
    }
    if (selected?.system.combat.visibility) {
      allModifiers.push({
        modifier: `+${selected.system.combat.visibility}`,
        description: `${selected.name} is hard to see`,
        selected: target.dataset.modifiers === "toHitMods"
      });
    }

    if (actor?.statuses.has("poisoned")) {
      allModifiers.push({
        modifier: "+1",
        description: `${actor.name} is poisoned`,
        selected: true
      });
    }
    if (difficultyType === "ranged" || difficultyType === "penetration") {
      let shotsPerTurn = UndergroundChatLog.getShotsPerTurn(item?.system.rate);
      if (secondaryId >= 0) {
        const secondary = item?.system.secondary;
        shotsPerTurn = UndergroundChatLog.getShotsPerTurn(secondary[secondaryId].rate);
      }
      if (shotsPerTurn > 1) {
        allModifiers.push({
          modifier: "+0",
          description: "Shots fired",
          range: Object.fromEntries([...Array(shotsPerTurn).keys()].map(k => [-k, k+1])),
          shots: difficultyType === "ranged",
        });
        if (difficultyType === "ranged") {
          allModifiers.push({
            modifier: "+0",
            description: "Number of targets",
            range: Object.fromEntries([...Array(shotsPerTurn).keys()].map(k => [k*3, k+1])),
          });
        }
      } else if (shotsPerTurn === 1) {
        allModifiers.push({
          modifier: "+0",
          description: "Shots fired: 1",
          range: Object.fromEntries([...Array(shotsPerTurn).keys()].map(k => [-k, k+1])),
          shots: difficultyType === "ranged",
          hidden: true,
        });
      }
    }
    
    for (const item of actor?.items) {
      if (item.type !== "enhancement") continue;
      for (const modifier of item.system.modifiers) {
        if (modifier.difficultyType === "penetration") continue;
        let totalMod = modifier.modifier;
        if (modifier.useRating) {
          totalMod += modifier.reverse ? 
            item.system.rating.total :
            -item.system.rating.total;
        }
        const plus = UndergroundChatLog.getPlus(totalMod);
        let selected = difficultyType && modifier.difficultyType === difficultyType;
        if (skill && modifier.target === skill) selected = true;
        allModifiers.push({
          modifier: `${plus}${totalMod}`,
          description: `${modifier.name}`,
          selected
        });
      }
    }

    if (selected) {
      for (const item of selected.items) {
        if (item.type !== "enhancement") continue;
        for (const modifier of item.system.modifiers) {

          if (!UndergroundChatLog.isResistance(difficultyType, modifier)) continue;

          let totalMod = modifier.modifier;
          if (modifier.useRating) {
            totalMod += modifier.reverse ? 
              -item.system.rating.total :
              item.system.rating.total;
          }
          const plus = UndergroundChatLog.getPlus(totalMod);
          allModifiers.push({
            modifier: `${plus}${totalMod}`,
            description: `${modifier.name}`,
            selected: false
          });
        }
      }
    }

    let optionSelected = "";

    if (rollDifficulty) {
      difficultyOptions[rollDifficulty] = difficultyLabel;
      title = `${difficultyLabel} Difficulty Rating`;
      optionSelected = rollDifficulty;
    
    } else if (selected) {
      let allowed = [];

      if (difficultyType === "ranged") {
        allowed = ["dexterity","dodge"];

        const shortRange = target.dataset.shortRange;
        const shortRangeLabel = CONFIG.UNDERGROUND.benchmarks[shortRange]?.distance;
        const mediumRange = target.dataset.mediumRange;
        const mediumRangeLabel = CONFIG.UNDERGROUND.benchmarks[mediumRange]?.distance;
        const longRange = target.dataset.longRange;
        const longRangeLabel = CONFIG.UNDERGROUND.benchmarks[longRange]?.distance;

        if (selectedToken && targetToken) {
          const waypoints = [
            { x: selectedToken.x, y: selectedToken.y },
            { x: targetToken.x, y: targetToken.y }
          ];
          const pathResult = canvas.grid.measurePath(waypoints);
          if (pathResult.distance >= UndergroundGrid.unitsToDistance(longRange)) {
            ui.notifications.warn("UNDERGROUND.Validation.BeyondRange", {localize: true,});
            return false;
          } else if (pathResult.distance >= UndergroundGrid.unitsToDistance(mediumRange)) {
            allModifiers.push({
              modifier: "+6",
              description: `Target is within long range (${longRangeLabel})`,
              selected: target.dataset.modifiers === "toHitMods"
            });
            if (target.dataset.longDamage) {
              damage = target.dataset.longDamage;
              penetrationTooltip = target.dataset.penetrationTooltipLong;
            }
          } else if (pathResult.distance >= UndergroundGrid.unitsToDistance(shortRange)) {
            allModifiers.push({
              modifier: "+3",
              description: `Target is within medium range (${mediumRangeLabel})`,
              selected: target.dataset.modifiers === "toHitMods"
            });
          }
        }

      } else if (difficultyType === "melee") {
        allowed = ["dexterity","blade","blunt"];
      } else if (difficultyType === "handToHand") {
        allowed = ["dexterity","martial arts","blade","blunt"];
      } else if (difficultySubtype) {
        allowed = [difficultySubtype];
      } else if (difficultyType === "penetration") {
        allowed = ["resilience", "armor"];
      }

      for (const [key, attribute] of Object.entries(selected.system.attributes)) {
        const realKey = key.toLowerCase();
        if (allowed.length > 0 && !allowed.includes(realKey)) continue;
        ratings[realKey] = attribute.total;
        ratingsDisplay[realKey] = `${game.i18n.localize(CONFIG.UNDERGROUND.attributes[key])} (${attribute.total})`;
      }
      if (allowed.includes("armor")) {
        ratings["armor"] = selected.system.attributes.resilience.armor;
        ratingsDisplay["armor"] = `${game.i18n.localize("Armor")} (${selected.system.attributes.resilience.armor})`;
      }
      for (const item of selected.items) {
        if (item.type === "skill") {
          for (const specialty of item.system.specialties) {
            const realKey = specialty.name.toLowerCase();
            if (allowed.length > 0 && !allowed.includes(realKey)) continue;
            if (specialty.active) {
              ratings[realKey] = specialty.rating;
              ratingsDisplay[realKey] = `${specialty.name} (${specialty.rating})`;
            }
          }
        } else if (item.type === "enhancement" && item.system.difficulty) {
          if (allowed.length > 0 && !allowed.includes(item.name)) continue;
          ratings[item.name] = item.system.rating.total;
          ratingsDisplay[item.name] = `${item.name} (${item.system.rating.total})`;
        }
      }

      if (allowed.length > 0) {
        const numberRegex = /(\d+)/;
        ratingsDisplay = Object.fromEntries(Object.entries(ratingsDisplay).sort((a, b) => {
          const numA = parseInt(a.toString().match(numberRegex)[1], 10);
          const numB = parseInt(b.toString().match(numberRegex)[1], 10);
          return (numA < numB) ? 1 : ((numB < numA) ? -1 : 0);
        }));
      }
      
      title = `${selected.name} Rating`;
    
    } else {
      Object.keys(CONFIG.UNDERGROUND.difficulty).map((k, v) => {
        const diff = CONFIG.UNDERGROUND.difficulty[k];
        difficultyOptions[diff] = `${k} (${diff})`;
      })
      title = "Difficulty Rating";
      optionSelected = 0;
    }

    allModifiers = allModifiers.concat(modifiers);

    template = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/choose_difficulty.hbs", {
      config: CONFIG.UNDERGROUND,
      actor: selected && !rollDifficulty ? selected : null,
      token: selected && !rollDifficulty ? chosenToken : null,
      options: selected && !rollDifficulty ? ratingsDisplay : difficultyOptions,
      selected: optionSelected,
      modifiers: allModifiers
    });

    const method = await foundry.applications.api.DialogV2.wait({
      window: { title: title },
      classes: ["underground", "dialog"],
      position: {
        width: 500,
        height: "auto",
      },
      content: template,
      buttons: [{
        action: "roll",
        label: "Roll",
        default: true,
        callback: (event, button, dialog) => button.form
      }],
      render: (event, dialog) => {
        const html = dialog.element;
        const modRanges = html.querySelectorAll(".mod-range");
        for (const modRange of modRanges) {
          modRange.addEventListener("change", (e) => {
            const newMod = e.target.value;
            const plus = UndergroundChatLog.getPlus(newMod);
            const modElement = modRange.parentElement.querySelector(".modifier");
            modElement.innerHTML = `${plus}${newMod}`;
          });
        }
      },
      submit: async form => {
        const difficulty = form.elements.difficulty.value;
        let modifier = parseInt(form.elements.modifier.value) || 0;
        let total = selected && !rollDifficulty ? ratings[difficulty] : parseInt(difficulty) || 0;
        let label = selected && !rollDifficulty ? 
          `${selected.name} ${ratingsDisplay[difficulty]} Difficulty` :
          `${CONFIG.UNDERGROUND.difficultyReverse[difficulty]} (${difficulty}) Difficulty`;
        let details = [];
        let damageTarget = chosenToken && !rollDifficulty ? chosenToken : null;
        for (const k in allModifiers) {
          if (form.elements[`modifier.${k}`].checked) {
            modifier += parseInt(allModifiers[k]?.modifier) || 0;
            details.push(allModifiers[k]);
          } else if (parseInt(form.elements[`modifier.${k}`].value)) {
            const value = parseInt(form.elements[`modifier.${k}`].value) || 0;
            modifier += value;
            let mod = allModifiers[k];
            mod.modifier = value;
            mod.description += `: ${mod.range[value]}`;
            details.push(mod);
          }

          if (allModifiers[k]?.shots) {
            const shotsFired = allModifiers[k].range[parseInt(form.elements[`modifier.${k}`].value)];
            if (item?.type === "weapon" && item.system.ammo.value >= shotsFired && isNaN(secondaryId)) {
              await item.update({
                "system.ammo.value": item.system.ammo.value - shotsFired
              });
            } else if (item?.type === "weapon" && !isNaN(secondaryId) && item.system.secondary[secondaryId]?.ammo.value >= shotsFired) {
              const secondary = item.system.secondary;
              secondary[secondaryId].ammo.value += -shotsFired;
              await item.update({
                "system.secondary": secondary
              })
            }
          }
        }
        if (modifier) {
          total += modifier;
          label += ` ${modifier >= 0 ? "+" : ""}${modifier}`;
        }
        UndergroundChatLog.doDifficultyRoll(total, target, label, details, damage, damageTarget, penetrationTooltip);
      }
    });
  }

  static getPlus(value) {
    return Math.sign(value) === -1 ? "" : "+";
  }

  static isResistance(difficultyType, modifier) {
    return (difficultyType === "penetration" && modifier.difficultyType === difficultyType) || modifier.difficultyType === "difficulty";
  }

  static async doDifficultyRoll(choice, target, label, details, damage, damageTarget, penetrationTooltip) {
    const messageId = target.closest("[data-message-id]")?.dataset.messageId;

    if (!messageId) return;

    const itemId = target.dataset.itemId || "";
    const actorId = target.dataset.actorId || "";
    const secondaryId = parseInt(target.dataset.secondaryId);
    let update = target.dataset.update || "";
    const failUpdate = target.dataset.failUpdate || "";
    const result = target.dataset.result;
    const rollType = target.dataset.type;
    const penetration = target.dataset.penetration;
    const penetrationLabel = target.dataset.penetrationLabel;
    const difficultyType = target.dataset.difficultyType;

    const oldMessage = game.messages.get(messageId);
    const div = document.createElement("div");
    div.innerHTML = oldMessage.content;
    const newContent = div.firstChild;
    const swap = newContent.querySelector(".swap-out");
    
    let rolls = await UndergroundRolls.doChallengeRoll();
    let total = parseInt(choice) || 0;
    let tooltip = "";
    for (const roll of rolls) {
      total += roll.total;
      tooltip += await roll.getTooltip();
    }
    const isPassing = result > total;
    const letterGrade = rollType == "standard" ? UndergroundChatLog.getGrade(result - total) : "";
    if (difficultyType == "penetration" && letterGrade != "F") {
      update = "system.woundLevel";
    }
    const damageTargetId = damageTarget?.id || null;
    let diffTemp = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/difficulty.hbs", {
      itemId,
      secondaryId,
      actorId,
      update,
      failUpdate,
      flavor: label,
      details,
      formula: `2d10 ${choice >= 0 ? "+" : ""}${choice}`,
      total,
      tooltip,
      pass: isPassing,
      grade: letterGrade,
      penetration,
      penetrationLabel,
      penetrationTooltip,
      damage,
      damageTarget: damageTargetId,
    });

    swap.innerHTML = diffTemp;
    await oldMessage.update({ content: newContent.outerHTML });

    setTimeout(() => {
      const chatMessage = document.querySelector(`[data-message-id="${messageId}"]`);
      const expander = chatMessage.querySelector(".inner-expander");
      expander.classList.remove("expanded");

      UndergroundChatLog.updateChatTargets();
    }, 250);
  }

  static async handleResult(event, target) {
    const messageId = target.closest("[data-message-id]")?.dataset.messageId;

    if (!messageId) return;

    const oldMessage = game.messages.get(messageId);
    const div = document.createElement("div");
    div.innerHTML = oldMessage.content;
    const newContent = div.firstChild;
    const swap = newContent.querySelector(".swap-out-inner");

    const selectedToken = canvas.tokens.controlled.length ? canvas.tokens.controlled[0] : null;
    const selected = selectedToken?.actor || null;
    
    const grade = target.dataset.grade || "";
    const actorId = target.dataset.actorId || "";
    const itemId = target.dataset.itemId || "";
    const update = target.dataset.update || "";
    const actor = await game.actors.get(actorId);
    if (!actor) return;
    let speaker = actor;
    const item = actor.items.get(itemId);

    swap.remove();
    await oldMessage.update({ content: newContent.outerHTML });

    let chatContent = "";

    if (update === "system.rating.surgery") {
      const result = CONFIG.UNDERGROUND.surgery[grade];
      item.update({"system.rating.surgery": grade});
      chatContent = `${item.name} surgery result updated to ${grade.toUpperCase()} (${result}).`;

    } else if (update === "system.stress.reconditioning") {
      const result = CONFIG.UNDERGROUND.reconditioning[grade];
      item.update({"system.stress.reconditioning": grade});
      chatContent = `${item.name} reconditioning result updated to ${grade.toUpperCase()} (${result}).`;
    
    } else if (update === "system.resources.stress.value") {
      const result = CONFIG.UNDERGROUND.stressRecovery[grade];
      const newStress = Math.max(0, actor.system.resources.stress.value - result);
      actor.update({"system.resources.stress.value": newStress});
      chatContent = `${actor.name} recovers ${result} stress and now has ${newStress}.`;
    
    } else if (update === "system.resources.stress.medication") {
      const result = CONFIG.UNDERGROUND.medicationEffect[grade];
      await actor.update({"system.resources.stress.medication": result});
      const tolerance = actor.system.resources.stress.max;
      chatContent = `${actor.name}'s Tolerance increases to ${tolerance} (+${result}) for the day.`;
    
    } else if (update === "system.woundLevel") {
      const damage = target.dataset.damage || "";
      const damageTarget = await game.canvas.tokens.get(target.dataset.damageTarget) || selectedToken;
      speaker = damageTarget?.actor;
      chatContent = await UndergroundChatLog.applyDamage(damageTarget, damage);
    
    } else if (update === "stunned") {
      const damageTarget = await game.canvas.tokens.get(target.dataset.damageTarget)?.actor || selected;
      damageTarget.toggleStatusEffect("stunned", {active: true});
      chatContent = `${actor.name} is stunned!`;
    
    } else if (update === "unconscious") {
      const damageTarget = await game.canvas.tokens.get(target.dataset.damageTarget)?.actor || selected;
      damageTarget.toggleStatusEffect("unconscious", {active: true});
      chatContent = `${damageTarget.name} is unconscious!`;
    
    } else if (update === "recover") {
      const result = CONFIG.UNDERGROUND.recoverWoundLevel[actor.system.woundLevel];
      const oldWoundLabel = game.i18n.localize(CONFIG.UNDERGROUND.woundLevels[actor.system.woundLevel]);
      const newWound = game.i18n.localize(CONFIG.UNDERGROUND.woundLevels[result]);
      await actor.update({"system.woundLevel": result});
      chatContent = `${actor.name}'s Wound Level decreased from ${oldWoundLabel} to ${newWound}.`;
    }

    if (chatContent != "") {
      const chatData = {
        speaker: ChatMessage.getSpeaker({ actor: speaker }),
        content: chatContent,
      };
      const message = await ChatMessage.create(chatData);
    }
  }

  static async handleBlast(event, target) {
    const blast = target.dataset.blast;
    console.log(blast);
    UndergroundGrid.placeTemplate(blast);
  }
  
  static async handleEffect(event, target) {
    const actorId = target.dataset.actorId || "";
    const actor = await game.actors.get(actorId);
    if (!actor) return;

    const item = actor.items.get(target.dataset.parentId);
    const effect = item && target.dataset.effectId
      ? item.effects.get(target.dataset.effectId)
      : null;
    if (!effect) return;
    let effectData = effect.toObject(false);
    effectData.disabled = false;
    effectData.origin = actor.uuid;
    
    const user = game.user;
    let targetToken = user.targets.size ? [...user.targets][0] : null;
    let selectedToken = canvas.tokens.controlled.length ? canvas.tokens.controlled[0] : null;
    let chosenToken = targetToken || selectedToken;
    if (!chosenToken) return;

    const existingEffect = chosenToken.actor.effects.find((i) => i.name === effectData.name);

    if (!existingEffect) {
      chosenToken.actor.createEmbeddedDocuments("ActiveEffect", [effectData]);
    }
  }

  static async handleRecoil(event, target) {
    const messageId = target.closest("[data-message-id]")?.dataset.messageId;

    if (!messageId) return;

    const oldMessage = game.messages.get(messageId);
    const div = document.createElement("div");
    div.innerHTML = oldMessage.content;
    const newContent = div.firstChild;
    const swap = newContent.querySelector(".recoil");

    const actorId = target.dataset.actorId || "";
    const actor = await game.actors.get(actorId);
    const tokenId = target.dataset.tokenId || "";
    const tokenActor = await game.canvas.tokens.get(tokenId)?.actor;
    const targetActor = tokenActor || actor;
    if (!targetActor) return;

    swap.remove();
    await oldMessage.update({ content: newContent.outerHTML });

    const effectName = CONFIG.statusEffects.find((i) => i.id === "recoil").name;
    targetActor.toggleStatusEffect("recoil", {active: true});

    const chatData = {
      speaker: ChatMessage.getSpeaker({ actor: targetActor }),
      content: `${targetActor.name} suffers ${game.i18n.localize(effectName)}.`,
    };
    const message = await ChatMessage.create(chatData);
  }

  static getGrade(value) {
    if (value < 1) return "F";
    if (value < 4) return "D";
    if (value < 8) return "C";
    if (value < 11) return "B";
    return "A";
  }

  static getShotsPerTurn(rate) {
    if (!rate) return 0;
    return rate && rate.includes("1/") ? parseInt(rate.replace("1/","")) : 1;
  }
  
  static async applyDamage(token, damage) {
    const actor = token.actor;
    if (damage in CONFIG.UNDERGROUND.woundLevels) {
      const oldWoundLabel = CONFIG.UNDERGROUND.woundLevels[actor.system.woundLevel];
      const newWound = CONFIG.UNDERGROUND.woundLevelAdded[actor.system.woundLevel][damage];
      const newWoundLabel = CONFIG.UNDERGROUND.woundLevels[newWound];
      const stun = ["lw", "mw", "hw"].includes(damage);
      await actor.update({"system.woundLevel": newWound});

      return await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/wound.hbs", {
        actor,
        token,
        oldWound: oldWoundLabel,
        newWound: newWoundLabel,
        stun
      });
    
    } else if (["stn", "ko"].includes(damage)) {
      const effect = damage === "stn" ? "stunned" : "unconscious";
      const effectLabel = damage === "stn" ? 
        game.i18n.localize("UNDERGROUND.WoundLevel.STN.long") : 
        game.i18n.localize("UNDERGROUND.WoundLevel.KO.long");
      const effectDifficulty = damage === "stn" ? 0 : 3;

      const target = {
        dataset: {
          roll: actor.system.attributes.resilience.total,
          label: `${actor.name} ${effectLabel} ${game.i18n.localize("Challenge")}`,
          difficulty: effectDifficulty,
          difficultyLabel: `${CONFIG.UNDERGROUND.difficultyReverse[effectDifficulty]} (${effectDifficulty})`,
          failUpdate: effect,
          actorId: actor._id,
          tooltip: `${game.i18n.localize("Resist")} ${effectLabel} (${actor.system.attributes.resilience.total})`
        }
      }
      await UndergroundRolls.rollHandler(null, target);

      return "";
    }

    return;
  }

  static async updateChatTargets(active = false) {
    let template = await UndergroundRolls.getTargetTemplate(active);

    const tags = document.querySelectorAll(".chosenWrapper");
    for (const tag of tags) {
      tag.innerHTML = template;
    }
  }
}

export class UndergroundChatMessage extends ChatMessage {

  async renderHTML(options={}) {
    const html = await super.renderHTML(options);

    const actor = this.getAssociatedActor();

    let img;
    let nameText;
    if ( this.isContentVisible ) {
      img = actor?.img ?? this.author.avatar;
      nameText = this.alias;
    } else {
      img = this.author.avatar;
      nameText = this.author.name;
    }

    const avatar = document.createElement("a");
    avatar.classList.add("avatar");
    if ( actor ) avatar.dataset.uuid = actor.uuid;
    const avatarImg = document.createElement("img");
    Object.assign(avatarImg, { src: img, alt: nameText });
    avatar.append(avatarImg);

    const name = document.createElement("span");
    name.classList.add("name-stacked");
    const title = document.createElement("span");
    title.classList.add("title");
    title.append(nameText);
    name.append(title);

    const subtitle = document.createElement("span");
    subtitle.classList.add("subtitle");
    if ( this.whisper.length ) subtitle.innerText = html.querySelector(".whisper-to")?.innerText ?? "";
    if ( (nameText !== this.author?.name) && !subtitle.innerText.length ) subtitle.innerText = this.author?.name ?? "";

    name.appendChild(subtitle);

    const sender = html.querySelector(".message-sender");
    sender?.replaceChildren(avatar, name);
    html.querySelector(".whisper-to")?.remove();

    return html;
  }

  getAssociatedActor() {
    if ( this.speaker.scene && this.speaker.token ) {
      const scene = game.scenes.get(this.speaker.scene);
      const token = scene?.tokens.get(this.speaker.token);
      if ( token ) return token.actor;
    }
    return game.actors.get(this.speaker.actor);
  }
}
