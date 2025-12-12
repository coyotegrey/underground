class UndergroundRolls {
  static async rollHandler(event, target) {
    const dataset = target.dataset;

    if (!dataset.roll) return;

    const userId = game.user._id;
    const itemId = dataset.itemId || "";
    const secondaryId = dataset.secondaryId || "";
    const actorId = dataset.actorId || "";
    const actor = actorId ? await game.actors.get(actorId) : this.actor;
    const item = actor && itemId ? await actor.items.get(itemId) : null;
    const tokenId = this.token?._id;
    const skill = dataset.skill || "";
    const update = dataset.update || "";
    const failUpdate = dataset.failUpdate || "";
    const label = dataset.label || "";
    const difficulty = dataset.difficulty;
    const difficultyLabel = dataset.difficultyLabel;
    const modifiers = dataset.modifiers;
    const difficultyType = dataset.difficultyType;
    const difficultySubtype = dataset.difficultySubtype;
    const penetration = dataset.penetration;
    const penetrationLabel = dataset.penetrationLabel;
    const penetrationTooltip = dataset.penetrationTooltip;
    const penetrationTooltipLong = dataset.penetrationTooltipLong;
    const damage = dataset.damage;
    const longDamage = dataset.longDamage;
    const shortRange = dataset.shortRange;
    const mediumRange = dataset.mediumRange;
    const longRange = dataset.longRange;
    const blast = dataset.blast;

    const chosen = await UndergroundRolls.getTargetTemplate();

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

    for (const roll of rolls) {
      if (roll.total === 2) fumble = true;
      total += roll.total;
      tooltip += await roll.getTooltip();
    }
    const fumbleLabel = fumble ? dataset.fumble : "";
    const rollType = dataset.type || "p/f";
    const template = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/roll.hbs", {
      userId,
      itemId,
      chosen,
      effect,
      secondaryId,
      actorId,
      tokenId,
      skill,
      update,
      failUpdate,
      flavor: label,
      fumble: fumbleLabel,
      formula: `2d10 ${dataset.roll >= 0 ? "+" : ""}${dataset.roll}`,
      total,
      tooltip,
      type: rollType,
      difficulty,
      difficultyLabel,
      modifiers,
      difficultyType,
      difficultySubtype,
      penetration,
      penetrationLabel,
      penetrationTooltip,
      penetrationTooltipLong,
      damage,
      longDamage,
      shortRange,
      mediumRange,
      longRange,
      blast,
    });

    const chatData = {
      speaker: ChatMessage.getSpeaker({ actor: actor }),
      content: template,
    };
    const message = await ChatMessage.create(chatData);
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
    let selectedToken = canvas.tokens.controlled.length ? canvas.tokens.controlled[0] : null;
    let chosenToken = targetToken || selectedToken;

    let template = "";
    if (active && chosenToken) {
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
}

export { UndergroundRolls };
