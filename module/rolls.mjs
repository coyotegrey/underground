class UndergroundRolls {
  static async rollHandler(event, target) {
    const dataset = target.dataset;

    if (dataset.roll) {
      const itemId = dataset.id || "";
      const actorId = dataset.actorId || "";
      const update = dataset.update || "";
      const label = dataset.label || "";
      const rolls = await UndergroundRolls.doChallengeRoll();
      let total = parseInt(dataset.roll) || 0;
      const difficulty = parseInt(dataset.difficulty) || "";
      const difficultyLabel = dataset.difficultyLabel;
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
        itemId: itemId,
        actorId: actorId,
        update: update,
        flavor: label,
        fumble: fumbleLabel,
        formula: `2d10 + ${dataset.roll}`,
        total: total,
        tooltip: tooltip,
        type: rollType,
        difficulty: difficulty,
        difficultyLabel: difficultyLabel,
      });

      const chatData = {
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: template,
      };
      const message = await ChatMessage.create(chatData);
    }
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
