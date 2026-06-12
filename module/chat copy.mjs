import { UndergroundCharacterSheet } from "./actor-sheet.mjs";
import { UndergroundRolls } from "./rolls.mjs";
import { UndergroundGrid } from "./grid.mjs";
import { getNumberSign } from "./utils.mjs";

export class UndergroundChatLog extends foundry.applications.sidebar.tabs.ChatLog {

  static DEFAULT_OPTIONS = {
    classes: ["underground", "chat"],
    actions: {
      roll: UndergroundRolls.rollHandler,
      rollDifficulty: UndergroundChatLog.onRollDifficulty,
      result: UndergroundChatLog.handleResult,
      addStress: UndergroundCharacterSheet.addStressHandler,
      blast: UndergroundChatLog.handleBlast,
      effect: UndergroundChatLog.handleEffect,
    },
  };

  static async onRollDifficulty(event, target) {
    event.stopPropagation();
    
    const user = target.dataset.userId ? game.users.get(target.dataset.userId) : null;

    const { 
      difficulty, difficultyLabel, difficultyType, difficultySubtype, shotsFired, modifiers
    } = target.dataset;

    const rollDifficulty = target.dataset.difficulty;
    const manualModifier = parseInt(target.dataset.modifier) || 0;
    const actorId = target.dataset.actorId || "";
    const tokenId = target.dataset.tokenId || "";
    const actor = tokenId ? canvas.tokens.get(tokenId)?.actor : game.actors.get(actorId);
    const itemId = target.dataset.itemId || "";
    const item = actor && itemId ? actor.items.get(itemId) : null;
    const secondaryId = parseInt(target.dataset.secondaryId);
    const skill = target.dataset.skill || "";

    const modifiersSelected = target.dataset.modifiersSelected ?
      JSON.parse(target.dataset.modifiersSelected) :
      {};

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

    let optionSelected = "";
    let range = "short";

    if (rollDifficulty) {
      difficultyOptions[rollDifficulty] = difficultyLabel;
      title = `${difficultyLabel} Difficulty Rating`;
      optionSelected = rollDifficulty;
    
    } else if (selected) {
      let allowed = [];

      if (difficultyType === "ranged") {
        allowed = ["dexterity","dodge"];

        const shortRange = target.dataset.shortRange;
        const mediumRange = target.dataset.mediumRange;
        const longRange = target.dataset.longRange || shortRange;

        if (selectedToken && targetToken && shortRange) {
          const waypoints = [
            { x: selectedToken.x, y: selectedToken.y },
            { x: targetToken.x, y: targetToken.y }
          ];
          const pathResult = canvas.grid.measurePath(waypoints);
          if (pathResult.distance >= UndergroundGrid.unitsToDistance(longRange)) {
            range = "beyond";
            ui.notifications.warn("UNDERGROUND.Validation.BeyondRange", {localize: true,});
            return false;
          } else if (mediumRange && pathResult.distance >= UndergroundGrid.unitsToDistance(mediumRange)) {
            range = "long";
            if (target.dataset.longDamage) {
              damage = target.dataset.longDamage;
              penetrationTooltip = target.dataset.penetrationTooltipLong;
            }
          } else if (mediumRange && pathResult.distance >= UndergroundGrid.unitsToDistance(shortRange)) {
            range = "medium";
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

    const modifierOptions = {
      target, actor, difficultyType, selected, item, secondaryId, 
      shotsFired, modifiers, range, modifiersSelected, skill
    };
    const allModifiers = UndergroundRolls.getAllModifiers(modifierOptions);

    template = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/difficulty_dialog.hbs", {
      config: CONFIG.UNDERGROUND,
      actor: selected && !rollDifficulty ? selected : null,
      token: selected && !rollDifficulty ? chosenToken : null,
      options: selected && !rollDifficulty ? ratingsDisplay : difficultyOptions,
      selected: optionSelected,
      modifiers: allModifiers,
      manualModifier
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
            const plus = getNumberSign(newMod);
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
        let shotsFired = 1;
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
            shotsFired = allModifiers[k].range[parseInt(form.elements[`modifier.${k}`].value)];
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
        const options = {
          choice: total,
          selected, target, label, details, damage, damageTarget, penetrationTooltip, shotsFired
        };
        UndergroundChatLog.doDifficultyRoll(options);
      }
    });
  }

  static applyRecoil(actor) {
    console.log(actor);
    const effectName = CONFIG.statusEffects.find((i) => i.id === "recoil").name;
    actor.toggleStatusEffect("recoil", {active: true});
  }

  static async doDifficultyRoll(options) {
    const {
      choice, selected, target, label, details, damage, damageTarget, penetrationTooltip, shotsFired
    } = options;

    const messageId = target.closest("[data-message-id]")?.dataset.messageId;

    if (!messageId) return;

    const {
      result, penetration, penetrationLabel, difficultyType, recoil
    } = target.dataset;
    const rollType = target.dataset.type;

    const itemId = target.dataset.itemId || "";
    const actorId = target.dataset.actorId || "";
    const actor = await game.actors.get(actorId);
    const secondaryId = parseInt(target.dataset.secondaryId);
    let update = target.dataset.update || "";
    const failUpdate = target.dataset.failUpdate || "";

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
      itemId, secondaryId, actorId, update, failUpdate, shotsFired, details,
      total, tooltip, penetration, penetrationLabel, penetrationTooltip,
      damage,
      formula: `2d10 ${choice >= 0 ? "+" : ""}${choice}`,
      flavor: label,
      pass: isPassing,
      grade: letterGrade,
      damageTarget: damageTargetId,
    });

    swap.innerHTML = diffTemp;
    await oldMessage.update({ content: newContent.outerHTML });

    // apply recoil?
    if (actor && recoil) {
      UndergroundChatLog.applyRecoil(actor);
    }

    setTimeout(() => {
      const chatMessage = document.querySelector(`[data-message-id="${messageId}"]`);
      const expander = chatMessage.querySelector(".inner-expander");
      expander.classList.remove("expanded");

      UndergroundRolls.updateChatTargets();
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

  static getGrade(value) {
    if (value < 1) return "F";
    if (value < 4) return "D";
    if (value < 8) return "C";
    if (value < 11) return "B";
    return "A";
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
}

export class UndergroundChatMessage extends ChatMessage {

  async renderHTML(options={}) {
    const html = await super.renderHTML(options);

    const actor = this.getAssociatedActor();

    let img;
    let nameText;
    if ( this.isContentVisible ) {
      img = actor?.token?.texture?.src ?? actor?.img ?? this.author.avatar;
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
