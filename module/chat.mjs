import { UndergroundRolls } from "./rolls.mjs";

export class UndergroundChatLog extends foundry.applications.sidebar.tabs.ChatLog {

  static DEFAULT_OPTIONS = {
    classes: ["underground", "chat"],
    actions: {
      rollDifficulty: UndergroundChatLog.onRollDifficulty,
      result: UndergroundChatLog.handleResult,
    },
  };

  static async onRollDifficulty(event, target) {
    event.stopPropagation();
    
    const rollDifficulty = parseInt(target.dataset.difficulty) || "";
    const difficultyLabel = target.dataset.difficultyLabel;

    let title = "";
    let template = "";
    const selected = canvas.tokens.controlled.length ? canvas.tokens.controlled[0].actor : null;
    let ratings = {};
    let ratingsDisplay = {};

    if (rollDifficulty) {
      UndergroundChatLog.doDifficultyRoll(rollDifficulty, target, `${difficultyLabel} Difficulty`);
      return;
    }
    
    if (selected) {
      for (const item of selected.items) {
        if (item.type !== "skill") continue;
        for (const specialty of item.system.specialties) {
          if (specialty.active) {
            ratings[specialty.name] = specialty.rating;
            ratingsDisplay[specialty.name] = `${specialty.name} (${specialty.rating})`;
          }
        }
      }

      title = `${selected.name} Rating`;
      template = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/choose_rating.hbs", {
        config: CONFIG.UNDERGROUND,
        ratings: ratingsDisplay,
      });
    } else {
      title = "Difficulty Rating";
      template = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/choose_difficulty.hbs", {
        config: CONFIG.UNDERGROUND,
      });
    }

    const method = await foundry.applications.api.DialogV2.wait({
      window: { title: title },
      content: template,
      buttons: [{
        action: "roll",
        label: "Roll",
        default: true,
        callback: (event, button, dialog) => button.form.elements.difficulty.value
      }],
      submit: choice => {
        let total = selected ? ratings[choice] : parseInt(choice) || 0;
        let label = selected ? 
          `${ratingsDisplay[choice]} Difficulty` :
          `${CONFIG.UNDERGROUND.difficultyReverse[choice]} (${choice}) Difficulty`;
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
    const oldMessage = game.messages.get(messageId);
    const div = document.createElement("div");
    div.innerHTML = oldMessage.content;
    const newContent = div.firstChild;
    const swap = newContent.querySelector(".swap-out");
    
    let rolls = await UndergroundRolls.doChallengeRoll();
    let total = choice;
    let tooltip = "";
    for (const roll of rolls) {
      total += roll.total;
      tooltip += await roll.getTooltip();
    }
    const isPassing = result > total;
    const letterGrade = rollType == "standard" ? UndergroundChatLog.getGrade(result - total) : "";
    let diffTemp = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/difficulty.hbs", {
      itemId: itemId,
      actorId: actorId,
      update: update,
      flavor: label,
      formula: `2d10 + ${choice}`,
      total: total,
      tooltip: tooltip,
      pass: isPassing,
      grade: letterGrade,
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
    const grade = target.dataset.grade || "";
    const actorId = target.dataset.actorId || "";
    const itemId = target.dataset.itemId || "";
    const update = target.dataset.update || "";
    const actor = game.actors.get(actorId);
    if (!actor) return;
    const item = actor.items.get(itemId);
    if (!item) return;

    let chatContent = "";

    if (update === "system.rating.surgery") {
      const result = CONFIG.UNDERGROUND.surgery[grade];
      item.update({"system.rating.surgery": grade});
      chatContent = `${item.name} surgery result updated to ${grade.toUpperCase()} (${result}).`;

    } else if (update === "system.stress.reconditioning") {
      const result = CONFIG.UNDERGROUND.reconditioning[grade];
      item.update({"system.stress.reconditioning": grade});
      chatContent = `${item.name} reconditioning result updated to ${grade.toUpperCase()} (${result}).`;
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