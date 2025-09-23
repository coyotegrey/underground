import {
  onManageActiveEffect,
  prepareActiveEffectCategories,
} from "./effects.mjs";

const { DocumentSheetV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

export class UndergroundCharacterSheet extends HandlebarsApplicationMixin(ActorSheetV2) {

  constructor(options = {}) {
    super(options);
    this.#dragDrop = this.#createDragDropHandlers();
  }

  #createDragDropHandlers() {
    return this.options.dragDrop.map((d) => {
      d.permissions = {
        dragstart: this._canDragStart.bind(this),
        drop: this._canDragDrop.bind(this),
      };
      d.callbacks = {
        dragstart: this._onDragStart.bind(this),
        dragover: this._onDragOver.bind(this),
        drop: this._onDrop.bind(this),
      };
      return new foundry.applications.ux.DragDrop(d);
    });
  }

  get dragDrop() {
    return this.#dragDrop;
  }

  get settingSheet() {
    return (this.#settingSheet ??= UndergroundCharacterSettingsSheet ? new UndergroundCharacterSettingsSheet({ document: this.document }) : null);
  }

  #dragDrop;
  #settingSheet;

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundCharacterSheet.actorFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "actor", "character"],
    window: {
      resizable: true
    },
    position: {
      width: 850,
      height: 800,
    },
    actions: {
      openSettings: UndergroundCharacterSheet.settingsHandler,
      roll: UndergroundCharacterSheet.rollHandler,
      create: UndergroundCharacterSheet.createHandler,
      edit: UndergroundCharacterSheet.editHandler,
      delete: UndergroundCharacterSheet.deleteHandler,
      skillToggle: UndergroundCharacterSheet.skillToggleHandler,
      addStress: UndergroundCharacterSheet.addStressHandler,
      effectToggle: UndergroundCharacterSheet.effectHandler,
      effectCreate: UndergroundCharacterSheet.effectHandler,
      effectEdit: UndergroundCharacterSheet.effectHandler,
      effectDelete: UndergroundCharacterSheet.effectHandler,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    sidebar: {
      template: "systems/underground/templates/actor/character/sidebar.hbs",
    },
    header: {
      template: "systems/underground/templates/actor/character/header.hbs",
    },
    tabs: {
      template: "templates/generic/tab-navigation.hbs",
    },
    skills: {
      template: "systems/underground/templates/actor/character/skills.hbs",
      scrollable: [''],
    },
    enhancements: {
      template: "systems/underground/templates/actor/character/enhancements.hbs",
      scrollable: [''],
    },
    equipment: {
      template: "systems/underground/templates/actor/character/equipment.hbs",
      scrollable: [''],
    },
    career: {
      template: "systems/underground/templates/actor/character/career.hbs",
      scrollable: [''],
    },
    background: {
      template: "systems/underground/templates/actor/character/background.hbs",
      scrollable: [''],
    },
    effects: {
      template: "systems/underground/templates/effects.hbs",
      scrollable: [''],
    },
  }

  static TABS = {
    primary: {
      tabs: [{ id: "skills" }, { id: "enhancements" }, { id: "equipment" }, 
        { id: "career" }, { id: "background" }, { id: "effects" }],
      labelPrefix: "UNDERGROUND.Tab",
      initial: "skills",
    },
  };

  get actor() {
    return this.document;
  }

  _onRender(context, options) {
    this.#dragDrop.forEach((d) => d.bind(this.element));
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.tabs = this._prepareTabs("primary");

    context.config = CONFIG.UNDERGROUND;

    // Use a safe clone of the actor data for further operations.
    const actorData = this.document.toObject(false);

    context.system = actorData.system;
    context.flags = actorData.flags;

    context.enrichedBiography = await foundry.applications.ux.TextEditor.enrichHTML(
      this.document.system.concept.biography
    );

    for (const item of actorData.items) {
      item.enrichedDescription = await foundry.applications.ux.TextEditor.enrichHTML(
        item.system.description
      );
    }

    context.traits = actorData.items.filter((i) => i.type === "trait" && !i.system.code);
    context.codes = actorData.items.filter((i) => i.type === "trait" && i.system.code);

    context.skills = actorData.items.filter((i) => i.type === "skill");
    context.skills = context.skills.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));

    for (const skill of context.skills) {
      skill.displaySpecialties = skill.system.specialties.length > 1;
    }

    context.filteredSkills = actorData.system.settings.displayFullSkills ?
      context.skills :
      context.skills.filter((i) => this.#filterSkillByAvailable(i));

    context.enhancements = actorData.items.filter((i) => i.type === "enhancement");
    context.enhancements = context.enhancements.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
    for (const enhancement of context.enhancements) {
      enhancement.enrichedBonus = await foundry.applications.ux.TextEditor.enrichHTML(
        enhancement.system.bonus,
      );
      enhancement.enrichedLimitation = await foundry.applications.ux.TextEditor.enrichHTML(
        enhancement.system.limitation,
      );
    }

    context.weapons = actorData.items.filter((i) => i.type === "weapon");
    context.weapons = context.weapons.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));

    for (const [key, attribute] of Object.entries(context.system.attributes)) {
      attribute.displayTotal = attribute.base != attribute.total;
    }

    const ranks = {"": ""};
    if (actorData.system.career.unit) {
      const firmId = actorData.system.career.unit.system.firm;
      const firmsPack = game.settings.get("underground", "firmsCompendium");
      if (firmsPack) {
        const pack = game.packs.get(firmsPack);
        if (pack) {
          const firmIndex = await pack.getDocuments();
          const firm = firmIndex.filter((i) => i._id == firmId);
          if (firm.length == 1) {
            for (const rank of firm[0].system.ranks) {
              ranks[rank.name] = rank.name;
              if (rank.name == actorData.system.career.rank.name) {
                context.system.career.rank.badge = rank.badge;
              }
            }
          }
        }
      }
    }
    context.ranks = ranks;

    context.heightPlaceholder = this.getHeightPlaceholder();
    context.weightPlaceholder = this.getWeightPlaceholder();

    // Prepare active effects
    context.effects = prepareActiveEffectCategories(
      // A generator that returns all effects stored on the actor
      // as well as any items
      this.actor.allApplicableEffects()
    );
    
    return context;
  }

  #filterSkillByAvailable(skill) {
    if (skill.system.skilled) return true;
    let unskilled = skill.system.specialties.filter((i) => i.unskilled);
    return unskilled.length > 0;
  }

  async _preparePartContext(partId, context) {
    switch (partId) {
      case "skills":
      case "enhancements":
      case "equipment":
      case "career":
      case "background":
      case "effects":
        context.tab = context.tabs[partId];
        break;
      default:
    }
    return context;
  }

  getHeightPlaceholder() {
    const combined = this.actor.system.attributes.strength.total + this.actor.system.attributes.resilience.total;
    for (const [key, value] of Object.entries(CONFIG.UNDERGROUND.boostedHeightWeight)) {
      if (combined >= key) {
        return value.height;
      }
    }
    return "Any";
  }
  
  getWeightPlaceholder() {
    const combined = this.actor.system.attributes.strength.total + this.actor.system.attributes.resilience.total;
    for (const [key, value] of Object.entries(CONFIG.UNDERGROUND.boostedHeightWeight)) {
      if (combined >= key) {
        return value.weight;
      }
    }
    return "Any";
  }

  static effectHandler(event, target) {
    const document =
      target.dataset.parentId === this.actor.id
        ? this.actor
        : this.actor.items.get(target.dataset.parentId);
    onManageActiveEffect(event, target, document);
  }

  static async settingsHandler(event, target) {
    await this.settingSheet.render({ force: true });
  }

  static async rollHandler(event, target) {
    const dataset = target.dataset;

    if (dataset.roll) {
      let label = dataset.label ? `${dataset.label} Challenge` : "";
      let rolls = await UndergroundCharacterSheet.doChallengeRoll();
      let total = parseInt(dataset.roll) || 0;
      let tooltip = "";
      for (const roll of rolls) {
        total += roll.total;
        tooltip += await roll.getTooltip();
      }
      let template = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/roll.hbs", {
        flavor: label,
        formula: `2d10 + ${dataset.roll}`,
        total: total,
        tooltip: tooltip,
        targets: game.user.targets,
      });

      let chatData = {
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: `${template}`,
      };
      ChatMessage.create(chatData);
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
      rolls = await UndergroundCharacterSheet.doChallengeRoll(rolls);
    }
    return rolls;
  }

  static async createHandler(event, target) {
    const type = target.dataset.type;
    const name = `New ${type.capitalize()}`;
    const data = foundry.utils.duplicate(target.dataset);
    delete data["type"];
    const itemData = {
      name: name,
      type: type,
      system: data
    };
    return await Item.create(itemData, {parent: this.actor});
  }

  static editHandler(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    return item.sheet.render(true);
  }

  static deleteHandler(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    return item.delete();
  }

  static skillToggleHandler(event, target) {
    this.actor.update({
      "system.settings.displayFullSkills": !this.actor.system.settings.displayFullSkills
    });
  }

  static async addStressHandler(event, target) {
    const stressGained = parseInt(target.dataset.value) || 0;
    const stress = this.actor.system.resources.stress.value + stressGained;
    this.actor.update({
      "system.resources.stress.value": stress
    });

    let chatData = {
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      content: `${this.actor.name} gains ${stressGained} stress.`,
    };
    ChatMessage.create(chatData);
  }

  static async actorFormHandler(event, form, formData) {
    this.actor.update(formData.object);
  }

  _canDragStart(selector) {
    return this.isEditable;
  }
  _canDragDrop(selector) {
    return this.isEditable;
  }
  _onDragStart(event) {
    const el = event.currentTarget;
    if ("link" in event.target.dataset) return;

    const item = this.actor.items.get(event.target.dataset.itemId);
    if (!item) return;

    const dragData = { type: 'Item', uuid: item.uuid, fromInternal: true };
    event.dataTransfer.setData("text/plain", JSON.stringify(dragData));
    // event.dataTransfer.setDragImage(featureItem.querySelector('img'), 60, 0);
  }
  _onDragOver(event) {}

  async _onDrop(event) {
    const data = foundry.applications.ux.TextEditor.getDragEventData(event);

    switch (data.type) {
        case "Item":
          this._onDropItem(event, data);
          break;
    }
  }

  async _onDropItem(event, data) {
    const item = await Item.implementation.fromDropData(data);
    if (!item) return false;

    const itemData = item.toObject();
    const sameItem = this.actor.items.find(i => i.id === itemData._id);
    if (!sameItem) {
      return this.actor.createEmbeddedDocuments('Item', [itemData]);
    }
    return false;
  }

}

class UndergroundCharacterSettingsSheet extends HandlebarsApplicationMixin(DocumentSheetV2) {

  constructor(options = {}) {
    super(options);
    this.#dragDrop = this.#createDragDropHandlers();
  }

  #createDragDropHandlers() {
    return this.options.dragDrop.map((d) => {
      d.permissions = {
        dragstart: this._canDragStart.bind(this),
        drop: this._canDragDrop.bind(this),
      };
      d.callbacks = {
        dragstart: this._onDragStart.bind(this),
        dragover: this._onDragOver.bind(this),
        drop: this._onDrop.bind(this),
      };
      return new foundry.applications.ux.DragDrop(d);
    });
  }

  get dragDrop() {
    return this.#dragDrop;
  }

  #dragDrop;

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundCharacterSettingsSheet.settingsFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "settings"],
    window: {
      framed: true,
      icon: "fa-solid fa-wrench",
    },
    position: {
      width: 500,
      height: "auto",
    },
    actions: {
      create: UndergroundCharacterSettingsSheet.createHandler,
      edit: UndergroundCharacterSettingsSheet.editHandler,
      delete: UndergroundCharacterSettingsSheet.deleteHandler,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    form: {
      template: "systems/underground/templates/actor/character/settings.hbs"
    }
  }

  get actor() {
    return this.document;
  }

  _onRender(context, options) {
    this.#dragDrop.forEach((d) => d.bind(this.element));
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.config = CONFIG.UNDERGROUND;
    const actorData = this.document.toObject(false);
    context.system = actorData.system;
    context.flags = actorData.flags;

    return context;
  }

  static async createHandler(event, target) {
    const type = target.dataset.type;
    const name = `New ${type.capitalize()}`;
    const data = foundry.utils.duplicate(target.dataset);
    delete data["type"];
    const itemData = {
      name: name,
      type: type,
      system: data
    };
    return await Item.create(itemData, {parent: this.actor});
  }

  static editHandler(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    return item.sheet.render(true);
  }

  static deleteHandler(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    return item.delete();
  }

  static async settingsFormHandler(event, form, formData) {
    this.actor.update(formData.object);
  }

  _canDragStart(selector) {
    return this.isEditable;
  }
  _canDragDrop(selector) {
    return this.isEditable;
  }
  _onDragStart(event) {
    const el = event.currentTarget;
    if ("link" in event.target.dataset) return;

    const item = this.actor.items.get(event.target.dataset.itemId);
    if (!item) return;

    const dragData = { type: 'Item', uuid: item.uuid, fromInternal: true };
    event.dataTransfer.setData("text/plain", JSON.stringify(dragData));
    // event.dataTransfer.setDragImage(featureItem.querySelector('img'), 60, 0);
  }
  _onDragOver(event) {}

  async _onDrop(event) {
    const data = foundry.applications.ux.TextEditor.getDragEventData(event);

    switch (data.type) {
        case "Item":
          this._onDropItem(event, data);
          break;
    }
  }

  async _onDropItem(event, data) {
    const item = await Item.implementation.fromDropData(data);
    if (!item) return false;

    const itemData = item.toObject();
    const sameItem = this.actor.items.find(i => i.id === itemData._id);
    if (!sameItem) {
      return this.actor.createEmbeddedDocuments('Item', [itemData]);
    }
    return false;
  }
}