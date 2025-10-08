import {
  onManageActiveEffect,
  prepareActiveEffectCategories,
} from "./effects.mjs";
import { UndergroundRolls } from "./rolls.mjs";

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

  get careerSheet() {
    return (this.#careerSheet ??= UndergroundCharacterCareerSheet ? new UndergroundCharacterCareerSheet({ document: this.document }) : null);
  }

  #dragDrop;
  #settingSheet;
  #careerSheet;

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
      roll: UndergroundRolls.rollHandler,
      create: UndergroundCharacterSheet.createHandler,
      edit: UndergroundCharacterSheet.editHandler,
      delete: UndergroundCharacterSheet.deleteHandler,
      skillSortToggle: UndergroundCharacterSheet.skillSortToggleHandler,
      skillToggle: UndergroundCharacterSheet.skillToggleHandler,
      enhancementSortToggle: UndergroundCharacterSheet.enhancementSortToggleHandler,
      equipSortToggle: UndergroundCharacterSheet.equipSortToggleHandler,
      weaponToggle: UndergroundCharacterSheet.weaponToggleHandler,
      addStress: UndergroundCharacterSheet.addStressHandler,
      effectToggle: UndergroundCharacterSheet.effectHandler,
      effectCreate: UndergroundCharacterSheet.effectHandler,
      effectEdit: UndergroundCharacterSheet.effectHandler,
      effectDelete: UndergroundCharacterSheet.effectHandler,
      armor: UndergroundCharacterSheet.equipItem,
      career: UndergroundCharacterSheet.careerHandler,
      stressControl: UndergroundRolls.rollHandler,
      stressRecovery: UndergroundRolls.rollHandler,
      medication: UndergroundRolls.rollHandler,
      clearMedication: UndergroundCharacterSheet.clearMedicationHandler,
      initiative: UndergroundCharacterSheet.initiativeHandler,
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
      scrollable: [".wrapper"],
    },
    enhancements: {
      template: "systems/underground/templates/actor/character/enhancements.hbs",
      scrollable: [".wrapper"],
    },
    equipment: {
      template: "systems/underground/templates/actor/character/equipment.hbs",
      scrollable: [".wrapper"],
    },
    career: {
      template: "systems/underground/templates/actor/character/career.hbs",
      scrollable: [".wrapper"],
    },
    background: {
      template: "systems/underground/templates/actor/character/background.hbs",
      scrollable: [".wrapper"],
    },
    effects: {
      template: "systems/underground/templates/effects.hbs",
      scrollable: [".wrapper"],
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
    context.sortSkillsAlpha = game.user.getFlag("underground", `sheetPrefs.Character.${this._id}.sortSkillsAlpha`) ?? true;
    context.displayFullSkills = game.user.getFlag("underground", `sheetPrefs.Character.${this._id}.displayFullSkills`) ?? true;
    context.sortEnhancementsAlpha = game.user.getFlag("underground", `sheetPrefs.Character.${this._id}.sortEnhancementsAlpha`) ?? true;
    context.sortEquipmentAlpha = game.user.getFlag("underground", `sheetPrefs.Character.${this._id}.sortEquipmentAlpha`) ?? true;
    context.displayNaturalWeapons = game.user.getFlag("underground", `sheetPrefs.Character.${this._id}.displayNaturalWeapons`) ?? true;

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
    if (context.sortSkillsAlpha) {
      context.skills = context.skills.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
    } else {
      context.skills = context.skills.sort((a,b) => (a.system.rating < b.system.rating) ? 1 : ((b.system.rating < a.system.rating) ? -1 : 0));
    }

    for (const skill of context.skills) {
      skill.displaySpecialties = skill.system.specialties.length > 1;
    }

    context.filteredSkills = context.displayFullSkills ?
      context.skills :
      context.skills.filter((i) => this.#filterSkillByAvailable(i));

    context.enhancements = actorData.items.filter((i) => i.type === "enhancement");
    if (context.sortEnhancementsAlpha) {
      context.enhancements = context.enhancements.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
    } else {
      context.enhancements = context.enhancements.sort((a,b) => (a.system.rating.total < b.system.rating.total) ? 1 : ((b.system.rating.total < a.system.rating.total) ? -1 : 0));
    }
    for (const enhancement of context.enhancements) {
      enhancement.enrichedBonus = await foundry.applications.ux.TextEditor.enrichHTML(
        enhancement.system.bonus,
      );
      enhancement.enrichedLimitation = await foundry.applications.ux.TextEditor.enrichHTML(
        enhancement.system.limitation,
      );
    }
    context.boosted = context.enhancements.length > 0;

    context.weapons = actorData.items.filter((i) => i.type === "weapon");
    if (context.sortEquipmentAlpha) {
      context.weapons = context.weapons.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
    } else {
      context.weapons = context.weapons.sort((a,b) => (a.system.rating < b.system.rating) ? 1 : ((b.system.rating < a.system.rating) ? -1 : 0));
    }

    context.armor = actorData.items.filter((i) => i.type === "armor");
    if (context.sortEquipmentAlpha) {
      context.armor = context.armor.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
    } else {
      context.armor = context.armor.sort((a,b) => (a.system.resilience < b.system.resilience) ? 1 : ((b.system.resilience < a.system.resilience) ? -1 : 0));
    }

    for (const [key, attribute] of Object.entries(context.system.attributes)) {
      attribute.displayTotal = attribute.base != attribute.total;
      attribute.breakdown = {};
      attribute.breakdown[game.i18n.localize("Base")] = attribute.base;
      attribute.breakdown[game.i18n.localize("Enhancement")] = attribute.enhancement;
    }

    const ranks = {"": ""};
    if (actorData.system.career.unit) {
      const firmId = actorData.system.career.unit.system.firm;
      const firmsPack = game.settings.get("underground", "firmsCompendium");
      if (firmsPack) {
        const pack = game.packs.get(firmsPack);
        if (pack) {
          const firmIndex = await pack.getDocuments();
          const firm = firmIndex.filter((i) => i._id === firmId);
          if (firm.length === 1) {
            for (const rank of firm[0].system.ranks) {
              ranks[rank.name] = rank.name;
              if (rank.name === actorData.system.career.rank.name) {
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

    context.service = actorData.system.career.years.length ?
      `${actorData.system.career.years.length} ${UndergroundCharacterCareerSheet.formatYears(actorData.system.career.years.length)}` : "";
    
    const promos = actorData.system.career.years.filter((i) => i.promotion === "Yes").length;
    context.startingSavings = 100000 + 7000 + (promos * 1500);

    context.toleranceBreakdown = {};
    context.toleranceBreakdown[game.i18n.localize("Tolerance")] = actorData.system.resources.stress.tolerance;
    context.toleranceBreakdown[game.i18n.localize("Medication")] = actorData.system.resources.stress.medication;

    context.initiativeBreakdown = {};
    context.initiativeBreakdown[game.i18n.localize("Base")] = actorData.system.combat.initiative.base;
    context.initiativeBreakdown[game.i18n.localize("Modifier")] = actorData.system.combat.initiative.modifier;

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

  static async skillSortToggleHandler(event, target) {
    const flag = game.user.getFlag("underground", `sheetPrefs.Character.${this._id}.sortSkillsAlpha`) ?? true;
    await game.user.setFlag("underground", `sheetPrefs.Character.${this._id}.sortSkillsAlpha`, !flag);
    this.render(true);
  }

  static async skillToggleHandler(event, target) {
    const flag = game.user.getFlag("underground", `sheetPrefs.Character.${this._id}.displayFullSkills`) ?? true;
    await game.user.setFlag("underground", `sheetPrefs.Character.${this._id}.displayFullSkills`, !flag);
    this.render(true);
  }

  static async enhancementSortToggleHandler(event, target) {
    const flag = game.user.getFlag("underground", `sheetPrefs.Character.${this._id}.sortEnhancementsAlpha`) ?? true;
    await game.user.setFlag("underground", `sheetPrefs.Character.${this._id}.sortEnhancementsAlpha`, !flag);
    this.render(true);
  }

  static async equipSortToggleHandler(event, target) {
    const flag = game.user.getFlag("underground", `sheetPrefs.Character.${this._id}.sortEquipmentAlpha`) ?? true;
    await game.user.setFlag("underground", `sheetPrefs.Character.${this._id}.sortEquipmentAlpha`, !flag);
    this.render(true);
  }

  static async weaponToggleHandler(event, target) {
    const flag = game.user.getFlag("underground", `sheetPrefs.Character.${this._id}.displayNaturalWeapons`) ?? true;
    await game.user.setFlag("underground", `sheetPrefs.Character.${this._id}.displayNaturalWeapons`, !flag);
    this.render(true);
  }

  static equipItem(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    item.update({
      "system.worn": !item.system.worn
    });
  }

  static async careerHandler(event, target) {
    await this.careerSheet.render({ force: true });
  }

  static async addStressHandler(event, target) {
    const stressGained = parseInt(target.dataset.value) || 0;
    const stress = this.actor.system.resources.stress.value + stressGained;
    await this.actor.update({
      "system.resources.stress.value": stress
    });

    let content = `${this.actor.name} gains ${stressGained} stress.`;
    if (this.actor.system.resources.stress.value >= this.actor.system.resources.stress.max) {
      content += "<br /><strong>Tolerance exceeded!</strong>";
    }

    let chatData = {
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      content,
    };
    ChatMessage.create(chatData);
  }

  static async clearMedicationHandler(event, target) {
    await this.actor.update({
      "system.resources.stress.medication": 0
    });

    let content = `${this.actor.name} is no longer medicated.`;

    let chatData = {
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      content,
    };
    ChatMessage.create(chatData);
  }

  static async initiativeHandler(event, target) {
    const combatants = game.combat.combatants.filter((i) => i.actorId == this.actor.id);
    if (combatants.length !== 1) return;
    const combatant = combatants[0];
    await game.combat.rollInitiative(combatant.id);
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

    context.geneticSurgery = {
      0: "",
      200000: "$200,000",
      700000: "$700,000",
      1000000: "$1,000,000",
    };
    context.reconditioning = {
      0: "",
      500000: "$500,000",
      1000000: "$1,000,000",
      5000000: "$5,000,000",
    };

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

class UndergroundCharacterCareerSheet extends HandlebarsApplicationMixin(DocumentSheetV2) {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundCharacterCareerSheet.careerFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "career", "settings"],
    window: {
      framed: true,
      icon: "fa-solid fa-wrench",
    },
    position: {
      width: 600,
      height: 600,
    },
    actions: {
      create: UndergroundCharacterCareerSheet.createHandler,
      delete: UndergroundCharacterCareerSheet.deleteHandler,
      rollPromotion: UndergroundCharacterCareerSheet.rollPromotionHandler,
      rollDecoration: UndergroundCharacterCareerSheet.rollDecorationHandler,
      rollContactTrophy: UndergroundCharacterCareerSheet.rollContactTrophyHandler,
      rollFlashback: UndergroundCharacterCareerSheet.rollFlashbackHandler,
      rollCatastrophe: UndergroundCharacterCareerSheet.rollCatastropheHandler,
    },
  }

  static PARTS = {
    form: {
      template: "systems/underground/templates/actor/character/career_generate.hbs",
      scrollable: [".wrapper"],
    }
  }

  get actor() {
    return this.document;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.config = CONFIG.UNDERGROUND;
    const actorData = this.document.toObject(false);
    context.system = actorData.system;
    context.flags = actorData.flags;

    context.service = actorData.system.career.years.length ?
      `${actorData.system.career.years.length} ${UndergroundCharacterCareerSheet.formatYears(actorData.system.career.years.length)}` : "";
    
    context.yesNo = {"": "", "Yes": "Yes", "No": "No"};

    return context;
  }

  static formatYears(years) {
    return years > 1 ?
      game.i18n.localize("years") :
      game.i18n.localize("year");
  }

  static async createHandler(event, target) {
    this._toggleDisabled(true);

    let created = this.actor.system.career.years;
    created.push({});
    this.document.update({"system.career.years": created});
  }

  static async deleteHandler(event, target) {
    this._toggleDisabled(true);

    let deleted = this.actor.system.career.years;
    deleted.splice(target.dataset.itemId, 1);
    this.document.update({"system.career.years": deleted});

    const firmId = this.actor.system.career.unit.system.firm;
    const firmsPack = game.settings.get("underground", "firmsCompendium");
    if (!firmsPack) return;
    const pack = game.packs.get(firmsPack);
    if (!pack) return;
    const firmIndex = await pack.getDocuments();
    const firms = firmIndex.filter((i) => i._id === firmId);
    if (firms.length !== 1) return;
    const firm = firms[0];

    const promoYears = this.actor.system.career.years.filter((i) => i.promotion === "Yes").length;
    let newRank = firm.system.ranks[promoYears];

    this.actor.update({
      "system.career.rank": newRank
    });
  }

  static async rollPromotionHandler(event, target) {
    if (!this.actor.system.career.unit) {
      ui.notifications.warn("UNDERGROUND.Validation.CareerUnitRequired", {localize: true,});
      return;
    }

    this._toggleDisabled(true);

    const year = parseInt(target.dataset.year) || 0;
    const roll = await new Roll("2d10").evaluate();
    const success = roll.total >= 13;

    const firmId = this.actor.system.career.unit.system.firm;
    const firmsPack = game.settings.get("underground", "firmsCompendium");
    if (!firmsPack) return;
    const pack = game.packs.get(firmsPack);
    if (!pack) return;
    const firmIndex = await pack.getDocuments();
    const firms = firmIndex.filter((i) => i._id === firmId);
    if (firms.length !== 1) return;
    const firm = firms[0];

    const promoYears = this.actor.system.career.years.filter((i) => i.promotion === "Yes").length;
    let newRank = firm.system.ranks[promoYears];
    let flavor = `${this.actor.name} rolled for a yearly promotion (13+).`;
    
    if (success) {
      const newRankIndex = Math.min(promoYears + 1, firm.system.ranks.length - 1);
      newRank = firm.system.ranks[newRankIndex];
      flavor += `<br />${this.actor.name} was promoted to ${newRank.name}!`;
    } else {
      flavor += `<br />${this.actor.name} was not promoted this year.`;
    }
    const messageData = {
      title: `Promotion: ${this.actor.name}`,
      flavor,
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      rollMode: game.settings.get("core", "rollMode"),
    };
    const message = await roll.toMessage(messageData);

    if (game.dice3d) {
      await game.dice3d.waitFor3DAnimationByMessageID(message.id);
    }

    let years = this.actor.system.career.years;
    years[year].promotion = success ? "Yes" : "No";
    this.actor.update({
      "system.career.rank": newRank,
      "system.career.years": years,
    });
  }

  static async rollDecorationHandler(event, target) {
    if (!this.actor.system.career.unit) {
      ui.notifications.warn("UNDERGROUND.Validation.CareerUnitRequired", {localize: true,});
      return;
    }

    this._toggleDisabled(true);

    const year = parseInt(target.dataset.year) || 0;
    const roll = await new Roll("2d10");

    let decoration = "None";
    let flavor = `${this.actor.name} rolled for a yearly decoration (12+).`;

    const tablesPack = game.settings.get("underground", "tablesCompendium");
    if (!tablesPack) return;
    const pack = game.packs.get(tablesPack);
    if (!pack) return;
    const tablesIndex = await pack.getDocuments(); // pull documents first
    const table = await pack.getName("Decoration");
    if (!table) return;
    const resultRoll = await table.roll({roll, recursive: true});
    if (resultRoll.results.length === 1) {
      decoration = resultRoll.results[0].name;

      if (decoration === "Corporate Decoration") {
        const firmId = this.actor.system.career.unit.system.firm;
        const firmsPack = game.settings.get("underground", "firmsCompendium");
        if (firmsPack) {
          const pack = game.packs.get(firmsPack);
          if (pack) {
            const firmIndex = await pack.getDocuments();
            const firms = firmIndex.filter((i) => i._id === firmId);
            if (firms.length === 1) {
              const firm = firms[0];
              const corpTable = await fromUuid(firm.system.decorations);
              if (corpTable) {
                const corpRoll = await corpTable.roll();
                if (corpRoll.results.length === 1) {
                  decoration = corpRoll.results[0].name;
                }
              }
            }
          }
        }
      }
    }

    if (decoration !== "None") {
      flavor += `<br />${this.actor.name} received a ${decoration}!`;
    } else {
      flavor += `<br />${this.actor.name} was not decorated this year.`;
    }

    const messageData = {
      title: `Decoration: ${this.actor.name}`,
      flavor,
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      rollMode: game.settings.get("core", "rollMode"),
    };
    const message = await resultRoll.roll.toMessage(messageData);

    if (game.dice3d) {
      await game.dice3d.waitFor3DAnimationByMessageID(message.id);
    }

    let years = this.actor.system.career.years;
    years[year].decoration = decoration;
    this.actor.update({
      "system.career.years": years,
    });
  }

  static async rollContactTrophyHandler(event, target) {
    this._toggleDisabled(true);

    const year = parseInt(target.dataset.year) || 0;
    const roll = await new Roll("2d10").evaluate();
    const success = roll.total >= 16;

    let contactTrophy = "None";
    let flavor = `${this.actor.name} rolled for a yearly contact or trophy (16+).`;

    if (success) {
      const tablesPack = game.settings.get("underground", "tablesCompendium");
      if (!tablesPack) return;
      const pack = game.packs.get(tablesPack);
      if (!pack) return;
      const tablesIndex = await pack.getDocuments(); // pull documents first
      const table = await pack.getName("Contact/Trophy");
      if (!table) return;
      const resultRoll = await table.roll({recursive: true});
      if (resultRoll.results.length === 1) {
        contactTrophy = resultRoll.results[0].name;
      }
      flavor += `<br />${this.actor.name} received a contact or trophy! ${contactTrophy}`;
    } else {
      flavor += `<br />${this.actor.name} did not gain a contact or trophy this year.`;
    }

    const messageData = {
      title: `Contact/Trophy: ${this.actor.name}`,
      flavor,
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      rollMode: game.settings.get("core", "rollMode"),
    };
    const message = await roll.toMessage(messageData);

    if (game.dice3d) {
      await game.dice3d.waitFor3DAnimationByMessageID(message.id);
    }

    let years = this.actor.system.career.years;
    years[year].contactTrophy = contactTrophy;
    this.actor.update({
      "system.career.years": years,
    });
  }

  static async rollFlashbackHandler(event, target) {
    this._toggleDisabled(true);

    const year = parseInt(target.dataset.year) || 0;
    const roll = await new Roll("2d10").evaluate();
    const success = roll.total >= 14;

    let flashback = "None";
    let flavor = `${this.actor.name} rolled for a yearly flashback (14+).`;

    if (success) {
      const tablesPack = game.settings.get("underground", "tablesCompendium");
      if (!tablesPack) return;
      const pack = game.packs.get(tablesPack);
      if (!pack) return;
      const tablesIndex = await pack.getDocuments(); // pull documents first
      const table = await pack.getName("Flashback");
      if (!table) return;
      const resultRoll = await table.roll({recursive: true});
      let flashbacks = [];
      for (const result of resultRoll.results) {
        flashbacks.push(result.name);
      }
      flashback = flashbacks.join(". ");
      flavor += `<br />${this.actor.name} received a flashback! ${flashback}`;
    } else {
      flavor += `<br />${this.actor.name} did not gain a flashback this year.`;
    }

    const messageData = {
      title: `Flashback: ${this.actor.name}`,
      flavor,
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      rollMode: game.settings.get("core", "rollMode"),
    };
    const message = await roll.toMessage(messageData);

    if (game.dice3d) {
      await game.dice3d.waitFor3DAnimationByMessageID(message.id);
    }

    let years = this.actor.system.career.years;
    years[year].flashback = flashback;
    this.actor.update({
      "system.career.years": years,
    });
  }

  static async rollCatastropheHandler(event, target) {
    this._toggleDisabled(true);

    const year = parseInt(target.dataset.year) || 0;
    const roll = await new Roll("2d10").evaluate();
    const success = roll.total >= 17;

    let catastrophe = "None";
    let flavor = `${this.actor.name} rolled for a yearly catastrophe (17+).`;

    if (success) {
      const tablesPack = game.settings.get("underground", "tablesCompendium");
      if (!tablesPack) return;
      const pack = game.packs.get(tablesPack);
      if (!pack) return;
      const tablesIndex = await pack.getDocuments(); // pull documents first
      const table = await pack.getName("Catastrophe");
      if (!table) return;
      const resultRoll = await table.roll({recursive: true});
      if (resultRoll.results.length === 1) {
        catastrophe = resultRoll.results[0].name;
      }
      flavor += `<br />${this.actor.name} suffers a catastrophe! ${catastrophe}`;
    } else {
      flavor += `<br />${this.actor.name} did not suffer a catastrophe this year.`;
    }

    const messageData = {
      title: `Catastrophe: ${this.actor.name}`,
      flavor,
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      rollMode: game.settings.get("core", "rollMode"),
    };
    const message = await roll.toMessage(messageData);

    if (game.dice3d) {
      await game.dice3d.waitFor3DAnimationByMessageID(message.id);
    }

    let years = this.actor.system.career.years;
    years[year].catastrophe = catastrophe;
    this.actor.update({
      "system.career.years": years,
    });
  }

  static async careerFormHandler(event, form, formData) {
    await this.actor.update(formData.object);

    const firmId = this.actor.system.career.unit.system.firm;
    const firmsPack = game.settings.get("underground", "firmsCompendium");
    if (!firmsPack) return;
    const pack = game.packs.get(firmsPack);
    if (!pack) return;
    const firmIndex = await pack.getDocuments();
    const firms = firmIndex.filter((i) => i._id === firmId);
    if (firms.length !== 1) return;
    const firm = firms[0];

    const promoYears = this.actor.system.career.years.filter((i) => i.promotion === "Yes").length;
    let newRank = firm.system.ranks[promoYears];

    this.actor.update({
      "system.career.rank": newRank
    });
  }

}