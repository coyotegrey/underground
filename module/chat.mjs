import { UndergroundRolls } from "./rolls.mjs";

export class UndergroundChatLog extends foundry.applications.sidebar.tabs.ChatLog {

  static DEFAULT_OPTIONS = {
    classes: ["underground", "chat"],
    actions: {
      roll: UndergroundRolls.rollHandler,
      rollDifficulty: UndergroundChatLog.onRollDifficulty,
      result: UndergroundChatLog.handleResult,
    },
  };

  static async onRollDifficulty(event, target) {
    event.stopPropagation();
    
    const rollDifficulty = target.dataset.difficulty;
    const difficultyLabel = target.dataset.difficultyLabel;
    const modifiers = target.dataset.modifiers ? CONFIG.UNDERGROUND[target.dataset.modifiers] : [];
    const difficultyType = target.dataset.difficultyType;

    let title = "";
    let template = "";
    const selected = canvas.tokens.controlled.length ? canvas.tokens.controlled[0].actor : null;
    let ratings = {};
    let ratingsDisplay = {};
    let difficultyOptions = {};

    if (rollDifficulty) {
      difficultyOptions[rollDifficulty] = difficultyLabel;

      title = `${difficultyLabel} Difficulty Rating`;
      template = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/choose_difficulty.hbs", {
        config: CONFIG.UNDERGROUND,
        options: difficultyOptions,
        selected: rollDifficulty,
        modifiers,
      });
    
    } else if (selected) {
      let allowed = [];
      if (difficultyType === "ranged") {
        allowed = ["dexterity","dodge"];
      } else if (difficultyType === "melee") {
        allowed = ["dexterity","blade","blunt"];
      } else if (difficultyType === "handToHand") {
        allowed = ["dexterity","martial arts","blade","blunt"];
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
        if (item.type !== "skill") continue;
        for (const specialty of item.system.specialties) {
          const realKey = specialty.name.toLowerCase();
          if (allowed.length > 0 && !allowed.includes(realKey)) continue;
          if (specialty.active) {
            ratings[realKey] = specialty.rating;
            ratingsDisplay[realKey] = `${specialty.name} (${specialty.rating})`;
          }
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
      template = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/choose_difficulty.hbs", {
        config: CONFIG.UNDERGROUND,
        options: ratingsDisplay,
        selected: "",
        modifiers: modifiers,
      });
    } else {
      Object.keys(CONFIG.UNDERGROUND.difficulty).map((k, v) => {
        const diff = CONFIG.UNDERGROUND.difficulty[k];
        difficultyOptions[diff] = `${k} (${diff})`;
      })

      title = "Difficulty Rating";
      template = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/choose_difficulty.hbs", {
        config: CONFIG.UNDERGROUND,
        options: difficultyOptions,
        selected: 0,
        modifiers: modifiers,
      });
    }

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
      submit: form => {
        const difficulty = form.elements.difficulty.value;
        let modifier = parseInt(form.elements.modifier.value) || 0;
        let total = selected && !rollDifficulty ? ratings[difficulty] : parseInt(difficulty) || 0;
        let label = selected && !rollDifficulty ? 
          `${selected.name} ${ratingsDisplay[difficulty]} Difficulty` :
          `${CONFIG.UNDERGROUND.difficultyReverse[difficulty]} (${difficulty}) Difficulty`;
        for (const k in modifiers) {
          if (form.elements[`modifier.${k}`].checked) {
            modifier += parseInt(modifiers[k]?.modifier) || 0;
          }
        }
        if (modifier) {
          total += modifier;
          label += ` ${modifier >= 0 ? "+" : ""}${modifier}`;
        }
        UndergroundChatLog.doDifficultyRoll(total, target, label);
      }
    });
  }

  static async doDifficultyRoll(choice, target, label) {
    const messageId = target.closest("[data-message-id]")?.dataset.messageId;

    if (!messageId) return;

    const itemId = target.dataset.itemId || "";
    const actorId = target.dataset.actorId || "";
    const update = target.dataset.update || "";
    const result = target.dataset.result;
    const rollType = target.dataset.type;
    const penetration = target.dataset.penetration;
    const penetrationLabel = target.dataset.penetrationLabel;
    const penetrationTooltip = target.dataset.penetrationTooltip;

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
    let diffTemp = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/difficulty.hbs", {
      itemId,
      actorId,
      update,
      flavor: label,
      formula: `2d10 ${choice >= 0 ? "+" : ""}${choice}`,
      total,
      tooltip,
      pass: isPassing,
      grade: letterGrade,
      penetration,
      penetrationLabel,
      penetrationTooltip,
    });

    swap.innerHTML = diffTemp;
    await oldMessage.update({ content: newContent.outerHTML });

    setTimeout(() => {
      const chatMessage = document.querySelector(`[data-message-id="${messageId}"]`);
      const expander = chatMessage.querySelector(".inner-expander");
      expander.classList.remove("expanded");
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
    
    const grade = target.dataset.grade || "";
    const actorId = target.dataset.actorId || "";
    const itemId = target.dataset.itemId || "";
    const update = target.dataset.update || "";
    const actor = game.actors.get(actorId);
    if (!actor) return;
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
    }

    if (chatContent != "") {
      const chatData = {
        speaker: ChatMessage.getSpeaker({ actor: actor }),
        content: chatContent,
      };
      const message = await ChatMessage.create(chatData);
    }
  }

  static getGrade(value) {
    if (value < 1) return "F";
    if (value < 4) return "D";
    if (value < 8) return "C";
    if (value < 11) return "B";
    return "A";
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