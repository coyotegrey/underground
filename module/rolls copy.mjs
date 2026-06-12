import { UndergroundGrid } from "./grid.mjs";

class UndergroundRolls {
  static async rollHandler(event, target) {
    event.stopPropagation();

    const dataset = target.dataset;

    if (!dataset.roll) return;

    const user = game.user;
    const userId = user?._id;

    const { 
      difficulty, difficultyLabel, modifiers, difficultyType, difficultySubtype,
      penetration, penetrationLabel, penetrationTooltip, penetrationTooltipLong,
      damage, longDamage, shortRange, mediumRange, longRange, blast, shotsFired
    } = dataset;

    const itemId = dataset.itemId || "";
    const secondaryId = dataset.secondaryId || "";
    const actorId = dataset.actorId || "";
    const tokenId = dataset.tokenId || "";
    const actor = actorId ? await game.actors.get(actorId) : this;
    if (!actor) return;

    const item = actor && itemId ? await actor.items.get(itemId) : null;
    const skill = dataset.skill || "";
    const update = dataset.update || "";
    const failUpdate = dataset.failUpdate || "";
    const recoil = !!dataset.recoil;

    let tokens = actor.getActiveTokens();
    if (tokenId) tokens = tokens.filter((i) => i.id === tokenId);
    const token = this.token ?? (actor && tokens.length > 0 ? tokens[0] : null);

    const label = dataset.label || "";
    const title = `${actor.name}: ${game.i18n.localize("UNDERGROUND.UI.Roll")}`;

    const targetToken = user.targets.size ? [...user.targets][0] : null;
    const selectedToken = canvas.tokens.controlled.length ? canvas.tokens.controlled[0] : null;
    const selected = targetToken?.actor || (selectedToken?.actor !== actor ? selectedToken?.actor : null);
    let range = "short";

    if (difficultyType === "ranged") {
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
        } else if (mediumRange && pathResult.distance >= UndergroundGrid.unitsToDistance(shortRange)) {
          range = "medium";
        }
      }
    }

    const modifierOptions = {
      target, actor, difficultyType, selected, item, secondaryId, 
      shotsFired, modifiers, range, skill
    };
    const allModifiers = UndergroundRolls.getAllModifiers(modifierOptions);

    const template = await foundry.applications.handlebars
      .renderTemplate("systems/underground/templates/chat/roll_dialog.hbs", {
        config: CONFIG.UNDERGROUND,
        actor, item, token,
        modifiers: allModifiers,
        modes: {
          public: "UNDERGROUND.RollMode.PublicRoll",
          gm: "UNDERGROUND.RollMode.GmRoll",
          blind: "UNDERGROUND.RollMode.BlindRoll",
          self: "UNDERGROUND.RollMode.SelfRoll",
        }
    });

    let options = { 
      target, difficulty, difficultyLabel, modifiers, difficultyType, difficultySubtype,
      penetration, penetrationLabel, penetrationTooltip, penetrationTooltipLong,
      damage, longDamage, shortRange, mediumRange, longRange, blast, shotsFired,
      userId, itemId, secondaryId, actorId, actor, token, item, 
      skill, update, failUpdate, label, recoil
    };

    let buttons = [{
      action: "roll",
      label: "UNDERGROUND.UI.Roll",
      default: true,
      callback: (event, button, dialog) => {
        const form = button.form;
        options["modifier"] = parseInt(form.elements.modifier.value) || 0;
        options["mode"] = form.elements.mode.value || "public";

        let modifiersSelected = {};
        for (const k in allModifiers) {
          if (form.elements[`modifier.${k}`].checked) {
            modifiersSelected[allModifiers[k].description] = true;
          } else if (parseInt(form.elements[`modifier.${k}`].value)) {
            const value = parseInt(form.elements[`modifier.${k}`].value) || 0;
            modifiersSelected[allModifiers[k].description] = value;
          }
        }
        options["modifiersSelected"] = modifiersSelected;
        
        UndergroundRolls.doRoll(options);
      }
    }];

    const method = await foundry.applications.api.DialogV2.wait({
      window: { title },
      classes: ["underground", "dialog"],
      position: {
        width: 500,
        height: "auto",
      },
      content: template,
      buttons,
      render: (event, dialog) => {},
      submit: async result => {}
    });
  }

  static async doRoll(options) {
    const dataset = options.target.dataset;
    const {
      target, difficulty, difficultyLabel, modifiers, difficultyType, difficultySubtype,
      penetration, penetrationLabel, penetrationTooltip, penetrationTooltipLong,
      damage, longDamage, shortRange, mediumRange, longRange, blast, shotsFired,
      userId, itemId, secondaryId, actorId, actor, token, item, modifiersSelected,
      skill, update, failUpdate, label, recoil, modifier
    } = options;

    const chosen = await UndergroundRolls.getTargetTemplate();

    // check if item has an effect that can be applied (such as sleep induction)
    let effect = null;
    if (item?.system.effect) {
      const effectFound = item.effects.find((i) => i._id === item.system.effect);
      if (effectFound) {
        effect = effectFound;
      }
    }

    const rolls = await UndergroundRolls.doChallengeRoll();
    let total = parseInt(dataset.roll) || 0;

    let tooltip = "";
    let fumble = false;
    let roll = parseInt(dataset.roll) || 0;

    for (const roll of rolls) {
      if (roll.total === 2) fumble = true;
      total += roll.total;
      tooltip += await roll.getTooltip();
    }
    const fumbleLabel = fumble ? dataset.fumble : "";
    const rollType = dataset.type || "p/f";
    const template = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/roll.hbs", {
      userId, itemId, chosen, effect, secondaryId, actorId, skill, update, 
      failUpdate, total, tooltip, difficulty, difficultyLabel, modifiers, difficultyType, 
      difficultySubtype, penetration, penetrationLabel, penetrationTooltip, 
      penetrationTooltipLong, damage, longDamage, shortRange, mediumRange, longRange,
      blast, recoil, shotsFired, modifier, modifiersSelected,
      flavor: label,
      fumble: fumbleLabel,
      formula: `2d10 ${roll >= 0 ? "+" : ""}${roll}`,
      type: rollType,
    });

    let chatData = {
      speaker: ChatMessage.getSpeaker({ actor: token.actor }),
      content: template,
    };
    chatData = ChatMessage.applyMode(chatData, options.mode);
    const message = await ChatMessage.create(chatData);

    // wait and then update with current target (avoiding hard coding the user specfic target)
    setTimeout(() => {
      UndergroundRolls.updateChatTargets();
    }, 250);
  }

  static async doChallengeRoll(rolls = []) {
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
      rolls = await UndergroundRolls.doChallengeRoll(rolls);
    }
    return rolls;
  }

  static async getTargetTemplate(active) {
    const user = game.user;
    let targetToken = user.targets.size ? [...user.targets][0] : null;
    let selectedToken = active && canvas.tokens.controlled.length ? canvas.tokens.controlled[0] : null;
    let chosenToken = targetToken || selectedToken;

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

  static async updateChatTargets(active = true) {
    let template = await UndergroundRolls.getTargetTemplate(active);

    const tags = document.querySelectorAll(".chosenWrapper");
    for (const tag of tags) {
      tag.innerHTML = template;
    }
  }

  static getAllModifiers(options) {
    const {
      target, actor, difficultyType, selected, item, secondaryId, 
      shotsFired, modifiers, range, modifiersSelected, skill
    } = options;

    let painDampener = false;
    for (const item of actor?.items) {
      if (item.type !== "enhancement") continue;
      if (item.system.painDampener) painDampener = true;
    }

    let allModifiers = [];
    if (actor?.system.difficulty) {
      allModifiers.push({
        modifier: actor.system.difficulty,
        description: `${actor.name} has a penalty to their difficulty`,
        selected: difficultyType !== "penetration"
      });
    }
    if (actor?.system.woundLevel === "lw" && !painDampener) {
      allModifiers.push({
        modifier: 1,
        description: `${actor.name} has a light wound`,
        selected: difficultyType !== "penetration"
      });
    } else if (actor?.system.woundLevel === "mw") {
      const modifier = painDampener ? 1 : 2;
      allModifiers.push({
        modifier,
        description: `${actor.name} has a medium wound`,
        selected: difficultyType !== "penetration"
      });
    } else if (actor?.system.woundLevel === "hw") {
      const modifier = painDampener ? 2 : 3;
      allModifiers.push({
        modifier,
        description: `${actor.name} has a heavy wound`,
        selected: difficultyType !== "penetration"
      });
    } else if (actor?.system.woundLevel === "in" && painDampener) {
      allModifiers.push({
        modifier: 3,
        description: `${actor.name} is incapacitated`,
        selected: difficultyType !== "penetration"
      });
    }
    if (difficultyType === "ranged" && actor?.system.combat.recoil) {
      allModifiers.push({
        modifier: actor.system.combat.recoil,
        description: "Recoil (attacker fired last turn)",
        selected: target.dataset.modifiers === "toHitMods"
      });
    }
    if (selected?.system.combat.evasion) {
      allModifiers.push({
        modifier: selected.system.combat.evasion,
        description: `${selected.name} is evading`,
        selected: target.dataset.modifiers === "toHitMods"
      });
    }
    if (selected?.system.combat.visibility) {
      allModifiers.push({
        modifier: selected.system.combat.visibility,
        description: `${selected.name} is hard to see`,
        selected: target.dataset.modifiers === "toHitMods"
      });
    }

    if (actor?.statuses.has("poisoned")) {
      allModifiers.push({
        modifier: 1,
        description: `${actor.name} is poisoned`,
        selected: true
      });
    }
    if (difficultyType === "ranged" || difficultyType === "penetration") {
      let shotsPerTurn = UndergroundRolls.getShotsPerTurn(item?.system.rate);
      if (secondaryId && secondaryId >= 0) {
        const secondary = item?.system.secondary;
        shotsPerTurn = UndergroundRolls.getShotsPerTurn(secondary[secondaryId].rate);
      }
      if (shotsPerTurn > 1) {
        const shotMod = 1 - (parseInt(shotsFired) || 1);
        allModifiers.push({
          modifier: shotMod,
          description: "Shots fired",
          range: Object.fromEntries([...Array(shotsPerTurn).keys()].map(k => [-k, k+1])),
          shots: difficultyType === "ranged",
          selected: shotMod
        });
        if (difficultyType === "ranged") {
          allModifiers.push({
            modifier: 0,
            description: "Number of targets",
            range: Object.fromEntries([...Array(shotsPerTurn).keys()].map(k => [k*3, k+1])),
          });
        }
      } else if (shotsPerTurn === 1) {
        allModifiers.push({
          modifier: 0,
          description: "Shots fired: 1",
          range: Object.fromEntries([...Array(shotsPerTurn).keys()].map(k => [-k, k+1])),
          shots: difficultyType === "ranged",
          hidden: true,
        });
      }
    }
    
    for (const item of actor?.items) {
      if (item.type === "enhancement") {
        for (const modifier of item.system.modifiers) {
          if (modifier.difficultyType === "penetration") continue;
          let totalMod = modifier.modifier;
          if (modifier.useRating) {
            totalMod += modifier.reverse ? 
              item.system.rating.total :
              -item.system.rating.total;
          }
          let selected = difficultyType && modifier.difficultyType === difficultyType;
          if (skill && modifier.target === skill) selected = true;
          allModifiers.push({
            modifier: totalMod,
            description: `${modifier.name}`,
            selected
          });
        }
      }
    }

    if (selected) {
      for (const item of selected.items) {
        if (item.type === "enhancement") {
          for (const modifier of item.system.modifiers) {

            if (!UndergroundRolls.isResistance(difficultyType, modifier)) continue;

            let totalMod = modifier.modifier;
            if (modifier.useRating) {
              totalMod += modifier.reverse ? 
                -item.system.rating.total :
                item.system.rating.total;
            }
            allModifiers.push({
              modifier: totalMod,
              description: `${modifier.name}`,
              selected: false
            });
          }
        } else if (["ranged","melee"].includes(difficultyType) 
            && item.type === "armor" && item.system.worn && item.system.difficulty) {
          allModifiers.push({
            modifier: item.system.difficulty,
            description: `${item.name}`,
            selected: false
          });
        }
      }

      if (difficultyType === "ranged") {
        const shortRange = target.dataset.shortRange;
        const shortRangeLabel = CONFIG.UNDERGROUND.benchmarks[shortRange]?.distance;
        const mediumRange = target.dataset.mediumRange;
        const mediumRangeLabel = CONFIG.UNDERGROUND.benchmarks[mediumRange]?.distance;
        const longRange = target.dataset.longRange || shortRange;
        const longRangeLabel = CONFIG.UNDERGROUND.benchmarks[longRange]?.distance;

        if (range === "long") {
          allModifiers.push({
            modifier: 6,
            description: `Target is within long range (${longRangeLabel})`,
            selected: target.dataset.modifiers === "toHitMods"
          });
        } else if (range === "medium") {
          allModifiers.push({
            modifier: 3,
            description: `Target is within medium range (${mediumRangeLabel})`,
            selected: target.dataset.modifiers === "toHitMods"
          });
        }
      }
    }

    if (modifiers && modifiers in CONFIG.UNDERGROUND) {
      allModifiers = allModifiers.concat(CONFIG.UNDERGROUND[modifiers]);
    }

    if (modifiersSelected) {
      for (const k in allModifiers) {
        if (allModifiers[k].description in modifiersSelected) {
          allModifiers[k].selected = modifiersSelected[allModifiers[k].description];
          if (allModifiers[k].range) {
            allModifiers[k].modifier = allModifiers[k].selected;
          }
        }
      }
    }

    return allModifiers;
  }

  static isResistance(difficultyType, modifier) {
    return (difficultyType === "penetration" && modifier.difficultyType === difficultyType) || modifier.difficultyType === "difficulty";
  }

  static getShotsPerTurn(rate) {
    if (!rate) return 0;
    return rate && rate.includes("1/") ? parseInt(rate.replace("1/","")) : 1;
  }
}

export { UndergroundRolls };
