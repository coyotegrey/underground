import { UndergroundCharacterSheet } from "./actor-sheet.mjs";
import { UndergroundRolls } from "./rolls.mjs";
import { UndergroundGrid } from "./grid.mjs";
import { getNumberSign } from "./utils.mjs";

export class UndergroundChatLog extends foundry.applications.sidebar.tabs.ChatLog {

  static DEFAULT_OPTIONS = {
    classes: ["underground", "chat"],
    actions: {
      roll: UndergroundRolls.rollHandler,
      rollDifficulty: UndergroundRolls.difficultyHandler,
      rollPenetration: UndergroundRolls.penetrationRollHandler,
      result: UndergroundChatLog.resultHandler,
      addStress: UndergroundCharacterSheet.addStressHandler,
      effect: UndergroundChatLog.effectHandler,
      avatar: UndergroundChatLog.avatarHandler,
    },
  };

  static CHAT_COMMANDS = {
    ...super.CHAT_COMMANDS,
    pf: {
      rgx: /^(?:\/pf)((?:\s)[^]*)?/,
      fn: async (command, match, messageData) => {
        const roll = parseInt(match[1]) || 0;

        const rolls =  await UndergroundRolls.challengeRoll();
        let total = 0;
        let tooltip = "";
        for (const r of rolls) {
          total += r.total;
          tooltip += await r.getTooltip();
        }
        total += roll;

        const formula = `2d10 ${getNumberSign(roll)}${roll}`;

        messageData.content = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/roll.hbs", {
          total, tooltip, formula, 
          flavor: game.i18n.format("Pass/Fail Challenge Roll"),
        });
        return messageData;
      }
    },
    standard: {
      rgx: /^(?:\/standard)((?:\s)[^]*)?/,
      fn: async (command, match, messageData) => {
        const roll = parseInt(match[1]) || 0;

        const rolls =  await UndergroundRolls.challengeRoll();
        let total = 0;
        let tooltip = "";
        for (const r of rolls) {
          total += r.total;
          tooltip += await r.getTooltip();
        }
        total += roll;

        const formula = `2d10 ${getNumberSign(roll)}${roll}`;
        const type = "standard";

        messageData.content = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/roll.hbs", {
          total, tooltip, formula, type,
          flavor: game.i18n.format("Standard Challenge Roll"),
        });
        return messageData;
      }
    },
  };

  /**
   * Apply the result of a roll (success or failure).
   * 
   * @param {PointerEvent} event 
   * @param {HTMLElement} target 
   * @param {string} target.dataset.update - what to update (see UPDATE_TYPES)
   * @param {string} target.dataset.damage - damage code for wound updates
   * @param {string} target.dataset.actorUuid - the ID of the actor to update
   * @param {string} target.dataset.opponentUuid - the ID of the opponent to update
   * @param {string} target.dataset.itemId - the ID of the item to update
   * @param {string} target.dataset.grade - the letter grade received with a standard challenge
   */
  static async resultHandler(event, target) {
    event.stopPropagation();

    const { update, damage, actorUuid, opponentUuid, itemId, grade } = target.dataset;

    const actor = fromUuidSync(actorUuid);
    if (!actor) return;
    const item = actor.items.get(itemId);
    const opponent = fromUuidSync(opponentUuid);

    let chatContent = "";
    let speaker = actor;

    if (update === UndergroundRolls.UPDATE_TYPES.SURGERY) {

      if (!item) return;
      const result = CONFIG.UNDERGROUND.surgery[grade];
      await item.update({"system.rating.surgery": grade});
      chatContent = game.i18n.format("UNDERGROUND.UI.SurgeryResult", {
        name: item.name,
        grade: grade.toUpperCase(),
        result
      });

    } else if (update === UndergroundRolls.UPDATE_TYPES.RECONDITIONING) {

      if (!item) return;
      const result = CONFIG.UNDERGROUND.reconditioning[grade];
      await item.update({"system.stress.reconditioning": grade});
      chatContent = game.i18n.format("UNDERGROUND.UI.ReconditioningResult", {
        name: item.name,
        grade: grade.toUpperCase(),
        result
      });
    
    } else if (update === UndergroundRolls.UPDATE_TYPES.STRESS) {

      const result = CONFIG.UNDERGROUND.stressRecovery[grade];
      const stress = Math.max(0, actor.system.resources.stress.value - result);
      await actor.update({"system.resources.stress.value": stress});
      chatContent = game.i18n.format("UNDERGROUND.UI.StressResult", {
        name: actor.name,
        result,
        stress
      });
    
    } else if (update === UndergroundRolls.UPDATE_TYPES.MEDICATION) {

      const result = CONFIG.UNDERGROUND.medicationEffect[grade];
      await actor.update({"system.resources.stress.medication": result});
      const tolerance = actor.system.resources.stress.max;
      chatContent = game.i18n.format("UNDERGROUND.UI.MedicationResult", {
        name: actor.name,
        tolerance,
        result
      });
    
    } else if (update === UndergroundRolls.UPDATE_TYPES.WOUND_LEVEL) {

      if (!opponent) return;
      speaker = opponent;
      chatContent = await UndergroundChatLog.applyDamage(opponent, damage);
    
    } else if (update === UndergroundRolls.UPDATE_TYPES.STUNNED) {

      await actor.toggleStatusEffect("stunned", {active: true});
      chatContent = game.i18n.format("UNDERGROUND.UI.StunnedResult", { name: actor.name });

    } else if (update === UndergroundRolls.UPDATE_TYPES.UNCONSCIOUS) {

      await actor.toggleStatusEffect("unconscious", {active: true});
      chatContent = game.i18n.format("UNDERGROUND.UI.UnconsciousResult", { name: actor.name });

    } else if (update === UndergroundRolls.UPDATE_TYPES.RECOVER) {

      const result = CONFIG.UNDERGROUND.recoverWoundLevel[actor.system.woundLevel];
      const oldWoundLabel = game.i18n.localize(CONFIG.UNDERGROUND.woundLevels[actor.system.woundLevel]);
      const newWound = game.i18n.localize(CONFIG.UNDERGROUND.woundLevels[result]);
      await actor.update({"system.woundLevel": result});
      chatContent = game.i18n.format("UNDERGROUND.UI.RecoverResult", {
        name: actor.name,
        old: oldWoundLabel,
        new: newWound
      });

    }

    if (chatContent) {
      const chatData = {
        speaker: ChatMessage.getSpeaker({ actor: speaker }),
        content: chatContent,
      };
      const message = await ChatMessage.create(chatData);
    }
  }
  
  static async effectHandler(event, target) {
    event.stopPropagation();

    const { actorUuid, itemId, effectId } = target.dataset;

    const actor = fromUuidSync(actorUuid);
    if (!actor) return;

    const item = actor.items.get(itemId);
    if (!item) return;

    const effect = item.effects.get(effectId);
    if (!effect) return;

    let effectData = effect.toObject(false);
    effectData.disabled = false;
    effectData.origin = actor.uuid;

    const user = game.user;
    const selectedTokens = user.targets.size ? [...user.targets] : canvas.tokens.controlled;
    if (selectedTokens.length === 0) return;

    selectedTokens.forEach(async (token) => {
      const actor = token.actor;
      const existingEffect = actor.effects.find((i) => i.name === effectData.name);
      if (!existingEffect) {
        actor.createEmbeddedDocuments("ActiveEffect", [effectData]);
      }
    });
  }
  
  /**
   * 
   * @param {Actor} actor - Actor to damage
   * @param {string} damage - the damage code to apply (lw, hw, etc.)
   * @returns 
   */
  static async applyDamage(actor, damage) {
    if (damage in CONFIG.UNDERGROUND.woundLevels) {

      const oldWoundLabel = CONFIG.UNDERGROUND.woundLevels[actor.system.woundLevel];
      const newWound = CONFIG.UNDERGROUND.woundLevelAdded[actor.system.woundLevel][damage];
      const newWoundLabel = CONFIG.UNDERGROUND.woundLevels[newWound];
      const stun = [
        UndergroundRolls.WOUND_TYPES.LIGHT,
        UndergroundRolls.WOUND_TYPES.MEDIUM,
        UndergroundRolls.WOUND_TYPES.HEAVY,
      ].includes(damage);
      await actor.update({"system.woundLevel": newWound});

      return await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/wound.hbs", {
        config: CONFIG.UNDERGROUND,
        actor, stun,
        oldWound: oldWoundLabel,
        newWound: newWoundLabel,
      });
    
    } else if ([UndergroundRolls.WOUND_TYPES.STUNNED, UndergroundRolls.WOUND_TYPES.KO].includes(damage)) {

      const effect = damage === UndergroundRolls.WOUND_TYPES.STUNNED ? "stunned" : "unconscious";
      const effectLabel = damage === UndergroundRolls.WOUND_TYPES.STUNNED ? 
        game.i18n.localize("UNDERGROUND.WoundLevel.STN.long") : 
        game.i18n.localize("UNDERGROUND.WoundLevel.KO.long");
      const effectDifficulty = damage === UndergroundRolls.WOUND_TYPES.STUNNED ? 0 : 3;

      const dataset = {
        roll: actor.system.attributes.resilience.total,
        label: game.i18n.format("ChallengeLabel", { name: `${actor.name} ${effectLabel}` }),
        difficulty: effectDifficulty,
        difficultyLabel: `${CONFIG.UNDERGROUND.difficultyReverse[effectDifficulty]} (${effectDifficulty})`,
        failUpdate: effect,
        actorUuid: actor.uuid,
      };
      await UndergroundRolls.rollHandler(new PointerEvent("pointerdown"), { dataset });

      return "";
    }

    return;
  }

  /**
   * Pan camera to token when clicked.
   * 
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   * @returns {boolean} - promise of whether token was found to pan to
   */
  static async avatarHandler(event, target) {
    event.stopPropagation();

    const uuid = target.dataset.uuid;
    const actor = fromUuidSync(uuid);
    const token = actor?.token?.object ?? actor?.getActiveTokens()[0];
    if ( !token || !actor.testUserPermission(game.user, "OBSERVER")) return;
    const releaseOthers = !event.shiftKey;
    if ( token.controlled ) {
      token.release();
    } else {
      token.control({ releaseOthers });
      return canvas.animatePan(token.center);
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
      img = actor?.token?.texture?.src ?? actor?.img ?? this.author.avatar;
      nameText = this.alias;
    } else {
      img = this.author.avatar;
      nameText = this.author.name;
    }

    const avatar = actor ? document.createElement("a") : document.createElement("div");
    avatar.classList.add("avatar");
    if ( actor ) {
      avatar.dataset.action = "avatar";
      avatar.dataset.uuid = actor.uuid;
    }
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

  /**
   * 
   * @returns {Actor} - the actor associated with this ChatMessage
   */
  getAssociatedActor() {
    if ( this.speaker.scene && this.speaker.token ) {
      const scene = game.scenes.get(this.speaker.scene);
      const token = scene?.tokens.get(this.speaker.token);
      if ( token ) return token.actor;
    }
    return game.actors.get(this.speaker.actor);
  }
}
