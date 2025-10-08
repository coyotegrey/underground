class UndergroundRolls {
  static async rollHandler(event, target) {
    const dataset = target.dataset;

    if (!dataset.roll) return;

    const itemId = dataset.id || "";
    const actorId = dataset.actorId || "";
    const actor = actorId ? await game.actors.get(actorId) : this.actor;
    const update = dataset.update || "";
    const label = dataset.label || "";
    const rolls = await UndergroundRolls.doChallengeRoll();
    let total = parseInt(dataset.roll) || 0;
    const difficulty = dataset.difficulty;
    const difficultyLabel = dataset.difficultyLabel;
    const modifiers = dataset.modifiers;
    const difficultyType = dataset.difficultyType;
    const penetration = dataset.penetration;
    const penetrationLabel = dataset.penetrationLabel;
    const penetrationTooltip = dataset.penetrationTooltip;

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
      itemId,
      actorId,
      update,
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
      penetration,
      penetrationLabel,
      penetrationTooltip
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
}

export { UndergroundRolls };
