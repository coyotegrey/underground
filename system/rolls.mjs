import { UndergroundGrid } from "./grid.mjs";
import {
  getNumberSign, getGrade, getDamageLineFromRating, getDamageLineHtmlFromRating
} from "./utils.mjs";

class UndergroundRolls {

  static ROLL_TYPES = Object.freeze({
    /**
     * Standard roll that receives letter grade result from A to F
     */
    STANDARD: "standard",

    /**
     * Pass/fail roll that either succeeds or fails
     */
    PASS_FAIL: "pf"
  });

  static DIFFICULTY_TYPES = Object.freeze({
    PASS_FAIL: "pf",
    STANDARD: "standard",
    RANGED: "ranged",
    MELEE: "melee",
    HAND_TO_HAND: "handToHand",
    PENETRATION: "penetration",
    DIFFICULTY: "difficulty",
  });

  static WOUND_TYPES = Object.freeze({
    LIGHT: "lw",
    MEDIUM: "mw",
    HEAVY: "hw",
    INCAPACITATED: "in",
    STUNNED: "stn",
    KO: "ko",
  });

  static UPDATE_TYPES = Object.freeze({
    SURGERY: "system.rating.surgery",
    RECONDITIONING: "system.stress.reconditioning",
    STRESS: "system.resources.stress.value",
    MEDICATION: "system.resources.stress.medication",
    WOUND_LEVEL: "system.woundLevel",
    STUNNED: "stunned",
    UNCONSCIOUS: "unconscious",
    RECOVER: "recover"  
  });

  static RANGES = Object.freeze({
    SHORT: "short",
    MEDIUM: "medium",
    LONG: "long",
    BEYOND: "beyond",
  });

  /**
   * 
   * @param {PointerEvent} event - originating event
   * @param {HTMLElement} target - the html element that captured the data-action
   * @param {string} target.dataset.actorUuid - passed actor to use
   * @param {string} target.dataset.roll - the number to roll (i.e. skill value, pen value, etc.)
   * @param {string} target.dataset.itemId - the id of the item the roll was made for (if any)
   * @param {string} target.dataset.secondaryId - the id of the secondary item the roll was made with (if any)
   * @param {string} target.dataset.type - roll type; defaults to PASS_FAIL
   * @param {string} target.dataset.label - the text to use in titles (ex: "Strength Challenge")
   * @param {string} target.dataset.skill - skill used in the roll, if any
   * @param {string} target.dataset.difficulty - difficulty of roll
   * @param {string} target.dataset.difficultyLabel - label of the difficulty
   * @param {string} target.dataset.difficultyType - type of challenge (if special)
   * @param {string} target.dataset.difficultySubtype - subtype of challenge (skill/attribute)
   * @param {string} target.dataset.penetration - penetration value of attack (to pass to penetration challenge)
   * @param {string} target.dataset.penetrationLabel - penetration label for attack (to pass to penetration challenge)
   * @param {string} target.dataset.penetrationTooltip - penetration tooltip for attack (to pass to penetration challenge)
   * @param {string} target.dataset.penetrationTooltipLong - penetration tooltip at long range (to pass to penetration challenge)
   * @param {string} target.dataset.thrown - unit limit to a thrown attack
   * @param {string} target.dataset.damage - damage of attack
   * @param {string} target.dataset.damageLong - damage at long range
   * @param {string} target.dataset.modifiers - the type of modifiers used (must be in CONFIG.UNDERGROUND)
   * @param {string} target.dataset.update - action to perform on success (for PASS_FAIL challenges)
   * @param {string} target.dataset.failUpdate - action to perform on fail (for PASS_FAIL challenges)
   * @param {string} target.dataset.shortRange - limit of short range (for weapons and ranged enhancements)
   * @param {string} target.dataset.mediumRange - limit of medium range (for weapons)
   * @param {string} target.dataset.longRange - limit of long range (for weapons)
   * @param {string} target.dataset.shotsFired - number of shots fired (if this is a penetration challenge)
   */
  static async rollHandler(event, target) {
    event.stopPropagation();

    const actor = target.dataset.actorUuid ? fromUuidSync(target.dataset.actorUuid) : this.actor;
    if (!actor) return;

    const {
      roll, type, label, skill, difficulty, difficultyLabel, difficultyType, 
      difficultySubtype, penetration, penetrationLabel, penetrationTooltip, 
      penetrationTooltipLong, thrown, damage, damageLong, modifiers, update, 
      failUpdate, itemId, secondaryId, shortRange, mediumRange, shotsFired,
      fumble
    } = target.dataset;
    if (!roll && roll !== 0) return;

    const longRange = target.dataset.longRange || shortRange;

    const actorToken = canvas.tokens.controlled.length ? canvas.tokens.controlled[0] : null;
    const token = await UndergroundRolls.getTokenImage(actor);
    const item = itemId ? actor.items.get(itemId) : null;

    const title = `${actor.name}: ${label}`;
    let options = {
      actor, actorToken, item, secondaryId, token, roll, type, label, skill, difficulty, 
      difficultyLabel, difficultyType, difficultySubtype, penetration, penetrationLabel, 
      penetrationTooltip, penetrationTooltipLong, damage, damageLong, modifiers, 
      update, failUpdate, shortRange, mediumRange, longRange, shotsFired,
      fumble
    };

    const modifierOptions = UndergroundRolls.getModifierOptions({
      actor, actorToken, item, secondaryId, skill, difficultyType, difficultySubtype,
      shortRange, mediumRange, longRange, shotsFired,
      type: modifiers,
    });

    const unitsLabel = game.i18n.localize("units");
    const objectUnits = !thrown ? null : Object.fromEntries(
      Object.entries(CONFIG.UNDERGROUND.benchmarks).filter(
        ([k, v]) => parseInt(k) <= parseInt(thrown)
      ).map(
        ([k, v]) => [`${k} `, `${k} ${unitsLabel}: ${v.weight}`]
      ).sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
    );

    const template = await foundry.applications.handlebars
      .renderTemplate("systems/underground/templates/chat/roll_dialog.hbs", {
        config: CONFIG.UNDERGROUND,
        token, modifierOptions, objectUnits,
        modes: UndergroundRolls.getRollModes(),
    });

    const method = await foundry.applications.api.DialogV2.wait({
      window: { title },
      classes: ["underground", "dialog"],
      position: {
        width: 500,
        height: "auto",
      },
      content: template,
      buttons: [{
        action: "roll",
        label: "UNDERGROUND.UI.Roll",
        default: true,
        callback: (event, button, dialog) => button.form,
      }],
      render: (event, dialog) => {
        const modRanges = dialog.element.querySelectorAll(".mod-range");
        for (const modRange of modRanges) {
          modRange.addEventListener("change", (e) => {
            const newMod = e.target.value;
            const modElement = modRange.parentElement.querySelector(".modifier");
            modElement.innerHTML = `${getNumberSign(newMod)}${newMod}`;
          });
        }
      },
      submit: async form => {
        options.manualModifier = parseInt(form.elements.manualModifier.value) || 0;
        options.mode = form.elements.mode.value || "public";
        if (thrown) {
          const objectThrown = parseInt(form.elements.objectThrown.value) || 0;
          options.penetration = objectThrown;
          options.damage = getDamageLineFromRating(objectThrown);
          options.penetrationTooltip = getDamageLineHtmlFromRating(objectThrown);
          options.shortRange = (parseInt(thrown) || 0) - objectThrown;
        }

        let modifiersSelected = {};
        for (const i in modifierOptions) {
          if (form.elements[`modifier.${i}`].checked) {
            modifiersSelected[modifierOptions[i].description] = true;
          } else if (parseInt(form.elements[`modifier.${i}`].value)) {
            const value = parseInt(form.elements[`modifier.${i}`].value) || 0;
            modifiersSelected[modifierOptions[i].description] = value;
          }
        }
        options.modifiersSelected = modifiersSelected;
        
        UndergroundRolls.rollDialogHandler(options);
      },
    });
  }

  /**
   * 
   * @param {object} options
   * @param {Actor} options.actor - the actor who rolled
   * @param {Token} options.actorToken - the actor token that rolled (if any)
   * @param {Item} options.item - the item roll was made for (if any)
   * @param {string} options.secondaryId - the id of the secondary item the roll was made with (if any)
   * @param {string} options.token - token image of the actor who rolled
   * @param {string} options.roll - the number to roll (i.e. skill value, pen value, etc.)
   * @param {string} options.type - roll type; defaults to PASS_FAIL
   * @param {string} options.label - the text to use in titles (ex: "Strength Challenge")
   * @param {string} options.skill - skill used in the roll, if any
   * @param {string} options.difficulty - difficulty of roll
   * @param {string} options.difficultyLabel - label of the difficulty
   * @param {string} options.difficultyType - type of challenge (if special)
   * @param {string} options.difficultySubtype - subtype of challenge (skill/attribute)
   * @param {string} options.penetration - penetration value of attack (to pass to penetration challenge)
   * @param {string} options.penetrationLabel - penetration label for attack (to pass to penetration challenge)
   * @param {string} options.penetrationTooltip - penetration tooltip for attack (to pass to penetration challenge)
   * @param {string} options.penetrationTooltipLong - penetration tooltip at long range (to pass to penetration challenge)
   * @param {string} options.damage - damage of attack
   * @param {string} options.damageLong - damage at long range
   * @param {string} options.modifiers - the type of modifiers used (must be in CONFIG.UNDERGROUND)
   * @param {string} options.update - action to perform on success (for PASS_FAIL challenges)
   * @param {string} options.failUpdate - action to perform on fail (for PASS_FAIL challenges)
   * @param {string} options.shortRange - limit of short range (for weapons and ranged enhancements)
   * @param {string} options.mediumRange - limit of medium range (for weapons)
   * @param {string} options.longRange - limit of long range (for weapons)
   * @param {string} options.shotsFired - number of shots fired (if this is a penetration challenge)
   * @param {number} options.manualModifier - total modifier to add to the difficulty
   * @param {string} options.mode - speech mode for chat
   * @param {object} options.modifiersSelected - list of any modifiers selected by the challenger
   */
  static async rollDialogHandler(options) {
    const {
      actor, actorToken, item, secondaryId, token, label, skill, difficulty, difficultyLabel, 
      difficultyType, difficultySubtype, penetration, penetrationLabel, penetrationTooltip, 
      penetrationTooltipLong, damage, damageLong, modifiers, update, 
      failUpdate, shortRange, mediumRange, longRange, shotsFired, manualModifier, mode, 
      modifiersSelected
    } = options;
    const roll = parseInt(options.roll) || 0;
    const type = options.type || this.ROLL_TYPES.PASS_FAIL;

    // check if item has an effect that can be applied (such as sleep induction)
    let effect = null;
    if (item?.system.effect) {
      const effectFound = item.effects.find((i) => i._id === item.system.effect);
      if (effectFound) {
        effect = effectFound;
      }
    }

    const rolls = await UndergroundRolls.challengeRoll();
    let total = 0;
    let tooltip = "";
    let fumble = false;
    for (const r of rolls) {
      if (r.total === 2) fumble = true;
      total += r.total;
      tooltip += await r.getTooltip();
    }
    const fumbleLabel = fumble ? options.fumble : "";
    const karma = total >= 24;
    total += roll;

    const formula = `2d10 ${getNumberSign(roll)}${roll}`;

    const template = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/roll.hbs", {
      actor, actorToken, item, secondaryId, type, total, tooltip, karma, formula, manualModifier, 
      modifiersSelected, skill, difficulty, difficultyLabel, difficultyType, difficultySubtype, 
      penetration, penetrationLabel, penetrationTooltip, penetrationTooltipLong, damage, damageLong,
      modifiers, update, failUpdate, shortRange, mediumRange, longRange, shotsFired, effect,
      flavor: label,
      fumble: fumbleLabel,
    });

    let chatData = {
      speaker: ChatMessage.getSpeaker({ actor }),
      content: template,
    };
    chatData = ChatMessage.applyMode(chatData, mode);
    const message = await ChatMessage.create(chatData);

    if (karma) {
      await actor.update({"system.karma": actor.system.karma + 1});
    }

    // wait and then update with current target (avoiding hard coding the user specfic target)
    setTimeout(() => {
      UndergroundRolls.updateChatTargets();
    }, 250);
  }

  /**
   * Roll a difficulty vs a challenger.
   * The difficulty is set by the opponent or the challenge (easy/avergae/tricky/etc.).
   * 
   * @param {PointerEvent} event - originating event
   * @param {HTMLElement} target - the html element that captured the data-action
   * @param {string} target.dataset.actorUuid - ID of the actor who rolled the challenge
   * @param {string} target.dataset.tokenId - ID of the token who rolled the challenge (if any)
   * @param {string} target.dataset.itemId - the id of the item the roll was made for (if any)
   * @param {string} target.dataset.secondaryId - the id of the secondary item the roll was made with (if any)
   * @param {string} target.dataset.type - roll type
   * @param {string} target.dataset.skill - skill used in the roll, if any
   * @param {string} target.dataset.difficulty - difficulty of roll
   * @param {string} target.dataset.difficultyLabel - label of the difficulty
   * @param {string} target.dataset.difficultyType - type of challenge (if special)
   * @param {string} target.dataset.difficultySubtype - subtype of challenge (skill/attribute)
   * @param {string} target.dataset.penetration - penetration value of attack (to pass to penetration challenge)
   * @param {string} target.dataset.penetrationLabel - penetration label for attack (to pass to penetration challenge)
   * @param {string} target.dataset.penetrationTooltip - penetration tooltip for attack (to pass to penetration challenge)
   * @param {string} target.dataset.penetrationTooltipLong - penetration tooltip at long range (to pass to penetration challenge)
   * @param {string} target.dataset.damage - damage of attack
   * @param {string} target.dataset.damageLong - damage at long range
   * @param {string} target.dataset.modifiers - the type of modifiers used (must be in CONFIG.UNDERGROUND)
   * @param {string} target.dataset.update - action to perform on success (for PASS_FAIL challenges)
   * @param {string} target.dataset.failUpdate - action to perform on fail (for PASS_FAIL challenges)
   * @param {string} target.dataset.shortRange - limit of short range (for weapons and ranged enhancements)
   * @param {string} target.dataset.mediumRange - limit of medium range (for weapons)
   * @param {string} target.dataset.longRange - limit of long range (for weapons)
   * @param {string} target.dataset.shotsFired - number of shots fired (if this is a penetration challenge)
   * @param {string} target.dataset.challenge - the roll total of the challenger
   * @param {string} target.dataset.manualModifier - a manual modifier to difficulty
   */
  static async difficultyHandler(event, target) {
    event.stopPropagation();

    const {
      actorUuid, tokenId, itemId, secondaryId, type, skill, difficultyLabel, difficultyType, 
      difficultySubtype, penetration, penetrationLabel, penetrationTooltip, penetrationTooltipLong, 
      damage, damageLong, modifiers, update, failUpdate, shortRange, mediumRange, longRange,
      shotsFired,
    } = target.dataset;
    
    const actor = fromUuidSync(actorUuid);
    // if (!actor) return;

    const actorToken = await canvas.tokens.get(tokenId);
    const item = actor && itemId ? actor.items.get(itemId) : null;

    const challenge = parseInt(target.dataset.challenge) || 0;
    const manualModifier = parseInt(target.dataset.manualModifier) || 0;
    const modifiersSelected = target.dataset.modifiersSelected ?
      JSON.parse(target.dataset.modifiersSelected) :
      {};
    const difficulty = parseInt(target.dataset.difficulty);

    // user who is controlling the difficulty roll(s)
    const user = game.user;

    // get the original actor who initiated the challenge from the chat message
    const messageId = target.closest("[data-message-id]")?.dataset.messageId;
    if (!messageId) return;
    const message = game.messages.get(messageId);
    if (!message) return;
    const challenger = message.getAssociatedActor();

    // get the opponent(s), if there is one or more selected
    // prefer targetted tokens over selected tokens
    const selectedTokens = user.targets.size ? [...user.targets] : canvas.tokens.controlled;

    if (!Number.isNaN(difficulty) || selectedTokens.length === 0) {
      await _createDialog();
    } else {
      selectedTokens.forEach(async (token) => {
        await _createDialog(token);
      });
    }

    /**
     * @param {Token} opponentToken - the opponent token who will resist the challenge
     */
    async function _createDialog(opponentToken=null) {
      const opponent = opponentToken?.actor;
      const token = opponent ? await UndergroundRolls.getTokenImage(opponent) : null;

      let title = game.i18n.localize("Difficulty Rating");
      let difficultyOptions = {};
      let difficultyDefault = "";
      let difficultyMap = {};

      let options = {
        actor, actorToken, opponentToken, item, secondaryId, opponent,
        difficultyType, penetration, penetrationLabel, penetrationTooltip, 
        damage, type, challenge, update, failUpdate
      };

      if (!Number.isNaN(difficulty)) {
        title = `${difficultyLabel} ${title}`;
        difficultyOptions[difficulty] = difficultyLabel;
        difficultyDefault = difficulty;
      } else if (opponent) {
        title = `${opponent.name} Rating`;

        // make list of allowed options
        let allowed = [];
        if (difficultyType === UndergroundRolls.DIFFICULTY_TYPES.RANGED) {
          allowed = ["dexterity","dodge"];
        } else if (difficultyType === UndergroundRolls.DIFFICULTY_TYPES.MELEE) {
          allowed = ["dexterity","blade","blunt"];
        } else if (difficultyType === UndergroundRolls.DIFFICULTY_TYPES.HAND_TO_HAND) {
          allowed = ["dexterity","martial arts","blade","blunt"];
        } else if (difficultySubtype) {
          allowed = [difficultySubtype];
        } else if (difficultyType === UndergroundRolls.DIFFICULTY_TYPES.PENETRATION) {
          allowed = ["resilience", "armor"];
        }

        // create choice list from opponent
        for (const [key, attribute] of Object.entries(opponent.system.attributes)) {
          const realKey = key.toLowerCase();
          if (allowed.length > 0 && !allowed.includes(realKey)) continue;
          difficultyMap[realKey] = attribute.total;
          difficultyOptions[realKey] = `${game.i18n.localize(CONFIG.UNDERGROUND.attributes[key])} (${attribute.total})`;
        }

        // if armor allowed
        if (allowed.includes("armor")) {
          difficultyMap["armor"] = opponent.system.attributes.resilience.armor;
          difficultyOptions["armor"] = `${game.i18n.localize("Armor")} (${opponent.system.attributes.resilience.armor})`;
        }

        // add relevant items to list
        for (const item of opponent.items) {
          if (item.type === "skill") {
            for (const specialty of item.system.specialties) {
              const realKey = specialty.name.toLowerCase();
              if (allowed.length > 0 && !allowed.includes(realKey)) continue;
              if (specialty.active) {
                difficultyMap[realKey] = specialty.rating;
                difficultyOptions[realKey] = `${specialty.name} (${specialty.rating})`;
              }
            }
          } else if (item.type === "enhancement" && item.system.difficulty) {
            if (allowed.length > 0 && !allowed.includes(item.name)) continue;
            difficultyMap[item.name] = item.system.rating.total;
            difficultyOptions[item.name] = `${item.name} (${item.system.rating.total})`;
          }
        }

        if (allowed.length > 0) {
          const numberRegex = /(\d+)/;
          difficultyOptions = Object.fromEntries(Object.entries(difficultyOptions).sort((a, b) => {
            const numA = parseInt(a.toString().match(numberRegex)[1], 10);
            const numB = parseInt(b.toString().match(numberRegex)[1], 10);
            return (numA < numB) ? 1 : ((numB < numA) ? -1 : 0);
          }));
        }
      } else {
        Object.keys(CONFIG.UNDERGROUND.difficulty).map((k, v) => {
          const diff = CONFIG.UNDERGROUND.difficulty[k];
          difficultyOptions[` ${diff}`] = `${k} (${diff})`;
        });
        difficultyDefault = " 0";
      }

      let modifierData = {
        actor, actorToken, opponentToken, item, secondaryId, opponent, skill, difficultyType,
        difficultySubtype, shortRange, mediumRange, longRange, shotsFired,
        type: modifiers,
        selected: modifiersSelected
      };
      const modifierOptions = UndergroundRolls.getModifierOptions(modifierData);

      if (modifierData.range === UndergroundRolls.RANGES.LONG && damageLong) {
        options.damage = damageLong;
        options.penetrationTooltip = penetrationTooltipLong;
      }

      const template = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/difficulty_dialog.hbs", {
        config: CONFIG.UNDERGROUND,
        token, difficultyOptions, difficultyDefault, manualModifier, modifierOptions,
        shotsFired,
        modes: UndergroundRolls.getRollModes(),
      });

      const method = await foundry.applications.api.DialogV2.wait({
        window: { title },
        classes: ["underground", "dialog"],
        position: {
          width: 500,
          height: "auto",
        },
        content: template,
        buttons: [{
          action: "roll",
          label: "UNDERGROUND.UI.Roll",
          default: true,
          callback: (event, button, dialog) => button.form,
        }],
        render: (event, dialog) => {
          const modRanges = dialog.element.querySelectorAll(".mod-range");
          for (const modRange of modRanges) {
            modRange.addEventListener("change", (e) => {
              const newMod = e.target.value;
              const modElement = modRange.parentElement.querySelector(".modifier");
              modElement.innerHTML = `${getNumberSign(newMod)}${newMod}`;
            });
          }
        },
        submit: async (form) => {
          options.difficulty = opponent ?
            difficultyMap[form.elements.difficulty.value] :
            (parseInt(form.elements.difficulty.value) || 0);
          options.modifier = parseInt(form.elements.manualModifier.value) || 0;
          options.mode = form.elements.mode.value || "public";

          options.flavor = game.i18n.format("UNDERGROUND.UI.DifficultyLabel", {
            name: difficultyOptions[form.elements.difficulty.value]
          });

          options.details = [];
          for (const i in modifierOptions) {
            if (form.elements[`modifier.${i}`].checked) {
              options.modifier += parseInt(modifierOptions[i]?.modifier) || 0;
              options.details.push(modifierOptions[i]);
            } else if (parseInt(form.elements[`modifier.${i}`].value)) {
              const value = parseInt(form.elements[`modifier.${i}`].value) || 0;
              options.modifier += value;
              let mod = modifierOptions[i];
              mod.modifier = value;
              mod.description += `: ${mod.range[value]}`;
              options.details.push(mod);
            }

            if (modifierOptions[i]?.shots) {
              options.shotsFired = modifierOptions[i].range[parseInt(form.elements[`modifier.${i}`].value)];
              if (item?.type === "weapon" && item.system.ammo.value >= options.shotsFired && isNaN(secondaryId)) {
                await item.update({
                  "system.ammo.value": item.system.ammo.value - options.shotsFired
                });
              } else if (item?.type === "weapon" && !isNaN(secondaryId) && item.system.secondary[secondaryId]?.ammo.value >= options.shotsFired) {
                const secondary = item.system.secondary;
                secondary[secondaryId].ammo.value += -options.shotsFired;
                await item.update({
                  "system.secondary": secondary
                })
              }
            }
          }

          UndergroundRolls.difficultyDialogHandler(options);
        },
      });
    }
  }

  /**
   * 
   * @param {object} options 
   * @param {Actor} options.actor - the actor who rolled the challenge
   * @param {Actor} options.opponent - the actor opponent (if any)
   * @param {string} options.difficultyType - type of challenge (if special)
   * @param {string} options.penetration - penetration value of attack (to pass to penetration challenge)
   * @param {string} options.penetrationLabel - penetration label for attack (to pass to penetration challenge)
   * @param {string} options.penetrationTooltip - penetration tooltip for attack (to pass to penetration challenge)
   * @param {string} options.damage - damage of attack
   * @param {Item} options.item - the item roll was made for (if any)
   * @param {string} options.secondaryId - the id of the secondary item the roll was made with (if any)
   * @param {string} options.type - roll type
   * @param {number} options.challenge - the roll total of the challenger
   * @param {number} options.difficulty - difficulty of roll
   * @param {string} options.update - action to perform on success (for PASS_FAIL challenges)
   * @param {string} options.failUpdate - action to perform on fail (for PASS_FAIL challenges)
   * @param {number} options.modifier - a total modifier to difficulty
   * @param {string} options.mode - speech mode for chat
   */
  static async difficultyDialogHandler(options) {
    const {
      actor, opponent, difficultyType, penetration, penetrationLabel, penetrationTooltip, 
      damage, item, secondaryId, type, challenge, difficulty, failUpdate, modifier, 
      details, mode, shotsFired
    } = options;

    let { flavor, update } = options;
    let formula = `2d10 ${getNumberSign(difficulty)}${difficulty}`;

    if (modifier) {
      flavor = `${flavor} ${getNumberSign(modifier)}${modifier}`;
      formula = `${formula} ${getNumberSign(modifier)}${modifier}`;
    }

    const rolls = await UndergroundRolls.challengeRoll();
    let total = difficulty + modifier;
    let tooltip = "";
    for (const roll of rolls) {
      total += roll.total;
      tooltip += await roll.getTooltip();
    }
    const pass = challenge > total;
    const grade = type === this.ROLL_TYPES.STANDARD ?
      getGrade(challenge - total) :
      "";
    if (type === this.ROLL_TYPES.STANDARD && 
        difficultyType === UndergroundRolls.DIFFICULTY_TYPES.PENETRATION && grade !== "F") {
      update = UndergroundRolls.UPDATE_TYPES.WOUND_LEVEL;
    }

    let template = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/difficulty.hbs", {
      config: CONFIG.UNDERGROUND,
      actor, opponent, item, secondaryId, flavor, formula, tooltip, total, details, pass, 
      penetration, penetrationLabel, penetrationTooltip, damage, grade, update, failUpdate,
      shotsFired
    });

    let chatData = {
      content: template,
    };
    if (opponent) {
      chatData.speaker = ChatMessage.getSpeaker({ actor: opponent });
    }
    chatData = ChatMessage.applyMode(chatData, mode);
    const message = await ChatMessage.create(chatData);

    // apply recoil?
    if (item?.system.recoil) {
      actor.applyRecoil();
    } 

    setTimeout(() => {
      const chatMessage = document.querySelector(`[data-message-id="${message.id}"]`);
      const expander = chatMessage.querySelector(".inner-expander");
      expander.classList.remove("expanded");

      UndergroundRolls.updateChatTargets();
    }, 250);
  }

  /**
   * 
   * @param {array} rolls - storage array for recursion
   * @returns {array} - of roll results
   */
  static async challengeRoll(rolls = []) {
    let roll = await new Roll("2d10").evaluate();
    rolls.push(roll);

    if (game.modules.get("dice-so-nice")?.active) {
      const diceSoNiceRoll = {
        _evaluated: true,
        dice: roll.dice,
        options: { appearance: {} }
      };

      await game.dice3d.showForRoll(diceSoNiceRoll, game.user, true);
    }

    if (roll.dice[0].results[0].result === roll.dice[0].results[1].result) {
      rolls = await UndergroundRolls.challengeRoll(rolls);
    }
    return rolls;
  }

  /**
   * Get an html block that includes the current token targeted by user
   * 
   * @param {boolean} active - selected token is currently controlled
   * @returns {string} - html that displays the current target
   */
  static async getTargetTemplate(active) {
    const user = game.user;
    const targetToken = user.targets.size ? [...user.targets][0] : null;
    const selectedToken = active && canvas.tokens.controlled.length ? canvas.tokens.controlled[0] : null;
    const chosenToken = targetToken || selectedToken;

    let template = "";
    if (chosenToken) {
      template = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/chosen.hbs", {
        config: CONFIG.UNDERGROUND,
        token: chosenToken,
        target: targetToken ? true : false,
      });
    } else {
      template = game.i18n.localize("No token selected.");
    }
    return template;
  }

  /**
   * Update chat log entries with user's selected target.
   * This update is client-side only to make it user specific.
   * 
   * @param {boolean} active - selected token is currently controlled
   */
  static async updateChatTargets(active = true) {
    let template = await UndergroundRolls.getTargetTemplate(active);

    const tags = document.querySelectorAll(".chosenWrapper");
    for (const tag of tags) {
      tag.innerHTML = template;
    }
  }

  /**
   * 
   * @param {object} options 
   * @param {Actor} options.actor - the actor making the challenge
   * @param {Token} options.actorToken - the actor's token making the challenge
   * @param {Actor} options.opponent - the opponent of the challenge (if any)
   * @param {Token} options.opponentToken - the opponent's token
   * @param {Item} options.item - the item roll was made for (if any)
   * @param {string} options.secondaryId - the id of the secondary item the roll was made with (if any)
   * @param {string} options.type - a lookup key of modifiers to add from CONFIG.UNDERGROUND
   * @param {string} options.skill - skill used in the roll, if any
   * @param {string} options.difficultyType - type of challenge (if special)
   * @param {string} options.selected - list of modifiers that should be selected
   * @param {string} options.shortRange - limit of short range (for weapons and ranged enhancements)
   * @param {string} options.mediumRange - limit of medium range (for weapons)
   * @param {string} options.longRange - limit of long range (for weapons)
   * @returns 
   */
  static getModifierOptions(options) {
    const {
      actor, actorToken, opponent, opponentToken, item, secondaryId, type, 
      skill, difficultyType, difficultySubtype, selected, shortRange, mediumRange, 
      longRange, shotsFired
    } = options;

    let modifiers = [];

    // get range modifiers
    if (actorToken && opponentToken && 
        difficultyType === UndergroundRolls.DIFFICULTY_TYPES.RANGED && shortRange) {
      options.shortRangeLabel = CONFIG.UNDERGROUND.benchmarks[shortRange]?.distance;
      options.mediumRangeLabel = CONFIG.UNDERGROUND.benchmarks[mediumRange]?.distance;
      options.longRangeLabel = CONFIG.UNDERGROUND.benchmarks[longRange]?.distance;

      const waypoints = [
        { x: actorToken.x, y: actorToken.y },
        { x: opponentToken.x, y: opponentToken.y }
      ];
      const pathResult = canvas.grid.measurePath(waypoints);
      if (pathResult.distance >= UndergroundGrid.unitsToDistance(longRange)) {
        options.range = UndergroundRolls.RANGES.BEYOND;
        ui.notifications.warn("UNDERGROUND.Validation.BeyondRange", {localize: true,});
        // return false; TODO: should beyond range cancel?
      } else if (mediumRange && pathResult.distance >= UndergroundGrid.unitsToDistance(mediumRange)) {
        options.range = UndergroundRolls.RANGES.LONG;
      } else if (mediumRange && pathResult.distance >= UndergroundGrid.unitsToDistance(shortRange)) {
        options.range = UndergroundRolls.RANGES.MEDIUM;
      }
    }

    // get shots per turn
    if (item && [
          UndergroundRolls.DIFFICULTY_TYPES.RANGED,
          UndergroundRolls.DIFFICULTY_TYPES.PENETRATION
        ].includes(difficultyType)) {
      options.shotsPerTurn = item.shotsPerTurn(secondaryId);
    }

    // add any enhancments that provide modifiers
    if (actor) {
      for (const item of actor?.items) {
        if (item.type === "enhancement") {
          if (item.system.painDampener) options.painDampener = true;

          for (const modifier of item.system.modifiers) {
            if (modifier.difficultyType === UndergroundRolls.DIFFICULTY_TYPES.PENETRATION) continue;
            let totalMod = modifier.modifier;
            if (modifier.useRating) {
              totalMod += modifier.reverse ? 
                item.system.rating.total :
                -item.system.rating.total;
            }
            let modifierSelected = difficultyType && modifier.difficultyType === difficultyType;
            if (skill && modifier.target === skill) modifierSelected = true;
            modifiers.push({
              modifier: totalMod,
              description: `${modifier.name}`,
              selected: modifierSelected
            });
          }
        }
      }
    }
    // add opponent enhancements
    if (opponent) {
      for (const item of opponent?.items) {
        if (item.type === "enhancement") {
          for (const modifier of item.system.modifiers) {
            if (!UndergroundRolls.isResistance(difficultyType, modifier)) continue;

            let totalMod = modifier.modifier;
            if (modifier.useRating) {
              totalMod += modifier.reverse ? 
                -item.system.rating.total :
                item.system.rating.total;
            }
            modifiers.push({
              modifier: totalMod,
              description: `${modifier.name}`,
              selected: false
            });
          }
        } else if ([
                UndergroundRolls.DIFFICULTY_TYPES.RANGED,
                UndergroundRolls.DIFFICULTY_TYPES.MELEE
              ].includes(difficultyType) 
            && item.type === "armor" && item.system.worn && item.system.difficulty) {
          modifiers.push({
            modifier: item.system.difficulty,
            description: `${item.name}`,
            selected: false
          });
        }
      }
    }

    // add all applicable modifiers
    CONFIG.UNDERGROUND.modifierConditions.forEach((i) => {
      if (i.condition(options)) {
        modifiers.push({
          modifier: i.modifier(options),
          description: game.i18n.format(i.description, {
            name: options.actor.name,
            medium: options.mediumRangeLabel,
            long: options.longRangeLabel,
          }),
          selected: i.selected(options),
          range: i.range ? i.range(options) : null,
          shots: i.shots ? i.shots(options) : null,
          hidden: i.hidden ? i.hidden(options) : null,
        });
      }
    });

    // add type of modifiers if specified
    if (type && type in CONFIG.UNDERGROUND) {
      modifiers = [...modifiers, ...foundry.utils.deepClone(CONFIG.UNDERGROUND[type])];
    }

    // check if any should be preselected
    if (selected) {
      for (const i in modifiers) {
        if (modifiers[i].description in selected) {
          modifiers[i].selected = selected[modifiers[i].description];
          if (modifiers[i].range) {
            modifiers[i].modifier = modifiers[i].selected;
          }
        }
      }
    }

    return modifiers;
  }

  /**
   * Is this modifier a resistance? I.e. can it be used to resist challenges.
   * 
   * @param {string} difficultyType - the difficulty type of the challenge
   * @param {object} modifier - the modifier provided by an enhancement
   * @returns 
   */
  static isResistance(difficultyType, modifier) {
    return (
      difficultyType === UndergroundRolls.DIFFICULTY_TYPES.PENETRATION 
        && modifier.difficultyType === difficultyType) 
      || modifier.difficultyType === UndergroundRolls.DIFFICULTY_TYPES.DIFFICULTY;
  }

  /**
   * 
   * @param {Actor} actor - the actor to get the token image from
   * @returns {string} - token image path
   */
  static async getTokenImage(actor) {
    if (actor.token) return actor.token.texture.src;
    const tokenImages = await actor.getTokenImages();
    if (tokenImages.length > 0) return tokenImages[0];
    return null;
  }

  /**
   * Handle a standard roll for an item.
   * 
   * @param {PointerEvent} event - originating event
   * @param {HTMLElement} target - the html element that captured the data-action
   */
  static async itemRollHandler(event, target) {
    event.stopPropagation();

    const actor = target.dataset.actorUuid ? fromUuidSync(target.dataset.actorUuid) : this.actor;
    if (!actor) return;

    const { itemId, specialtyId, secondaryId } = target.dataset;
    const item = itemId ? actor.items.get(itemId) : null;
    if (item) item.roll({ specialtyId, secondaryId });
  }

  /**
   * Handle a penetration roll for an item.
   * 
   * @param {PointerEvent} event - originating event
   * @param {HTMLElement} target - the html element that captured the data-action
   */
  static async penetrationRollHandler(_event, target) {
    event.stopPropagation();
    
    const actor = target.dataset.actorUuid ? fromUuidSync(target.dataset.actorUuid) : this.actor;
    if (!actor) return;

    const { itemId, secondaryId, shotsFired } = target.dataset;
    const item = itemId ? actor.items.get(itemId) : null;
    if (item) item.rollPenetration({ secondaryId, shotsFired });
  }

  /**
   * 
   * @returns {object} - object of available speech modes
   */
  static getRollModes() {
    return {
      public: "CHAT.MODES.public",
      gm: "CHAT.MODES.gm",
      blind: "CHAT.MODES.blind",
      self: "CHAT.MODES.self",
    };
  }
}

export { UndergroundRolls };
