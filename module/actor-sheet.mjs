import {
  onManageActiveEffect,
  prepareActiveEffectCategories,
} from "./effects.mjs";
import { UndergroundRolls } from "./rolls.mjs";

const { DocumentSheetV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

class UndergroundActorSheet extends HandlebarsApplicationMixin(ActorSheetV2) {

  constructor(options = {}) {
    super(options);
    this._dragDrop = this.#createDragDropHandlers();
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
    return this._dragDrop;
  }

  _dragDrop;
  _settingSheet;

  get actor() {
    return this.document;
  }

  async _onFirstRender(context, options) {
    await super._onFirstRender(context, options);

    const menuOptions = [
      {
        label: "UNDERGROUND.UI.SendToChat",
        icon: "fa-solid fa-comment",
        visible: (e) => !!e.dataset.itemId,
        onClick: UndergroundActorSheet.chatHandler.bind(this)
      },
      {
        label: "UNDERGROUND.UI.Edit",
        icon: "fa-solid fa-edit",
        onClick: (event, target) => {
          if (target.dataset.itemId) {
            UndergroundActorSheet.editHandler.bind(this)(event, target);
          } else if (target.dataset.effectId) {
            target.dataset.action = "effectEdit";
            UndergroundActorSheet.effectHandler.bind(this)(event, target);
          }
        }
      },
      {
        label: "UNDERGROUND.UI.Delete",
        icon: "fa-solid fa-trash",
        onClick: (event, target) => {
          if (target.dataset.itemId) {
            UndergroundActorSheet.deleteHandler.bind(this)(event, target);
          } else if (target.dataset.effectId) {
            target.dataset.action = "effectDelete";
            UndergroundActorSheet.effectHandler.bind(this)(event, target);
          }
        }
      },
    ];
    new foundry.applications.ux.ContextMenu.implementation(
      this.element,
      ".item[data-item-id], .effect[data-effect-id]",
      menuOptions,
      { jQuery: false, fixed: true }
    );
  }

  _onRender(context, options) {
    this._dragDrop.forEach((d) => d.bind(this.element));
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actorData = this.document.toObject(false);

    context.config = CONFIG.UNDERGROUND;
    context.actor = this.actor;
    context.system = actorData.system;
    context.systemFields = this.document.system.schema.fields;
    context.flags = actorData.flags;
    context.items = actorData.items;

    for (const item of context.items) {
      item.enrichedDescription = await foundry.applications.ux.TextEditor.enrichHTML(
        item.system.description
      );
    }

    context.effects = prepareActiveEffectCategories(
      this.actor.allApplicableEffects()
    );
    
    return context;
  }

  static async effectHandler(event, target) {
    const document =
      target.dataset.parentId === this.actor.id
        ? this.actor
        : this.actor.items.get(target.dataset.parentId);
    onManageActiveEffect(event, target, document);
  }

  static async createHandler(event, target) {
    event.stopPropagation();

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
    event.stopPropagation();
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    return item.sheet.render(true);
  }

  static async chatHandler(event, target) {
    event.stopPropagation();

    const actor = this.actor;
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    item.enrichedDescription = await foundry.applications.ux.TextEditor.enrichHTML(
      item.system.description
    );

    const template = await foundry.applications.handlebars.renderTemplate("systems/underground/templates/chat/item.hbs", {
        config: CONFIG.UNDERGROUND,
        actor, item,
      });

    let chatData = {
      speaker: ChatMessage.getSpeaker({ actor }),
      content: template,
    };
    const message = await ChatMessage.create(chatData);
  }

  static async deleteHandler(event, target) {
    event.stopPropagation();

    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    const proceed = await foundry.applications.api.DialogV2.confirm({
      content: `Are you sure you want to delete ${item.name}?`,
      rejectClose: false,
      modal: true
    });
    if (proceed) return item.delete();
  }

  static async settingsHandler(event, target) {
    event.stopPropagation();
    await this.settingSheet.render({ force: true });
  }

  static async actorFormHandler(event, form, formData) {
    if (this.actor.type === "character" && 
        this.actor.system.career.unit?.system?.firm && "system.career.rank.name" in formData.object) {
      const firmsPack = game.settings.get("underground", "firmsCompendium");
      if (firmsPack) {
        const pack = game.packs.get(firmsPack);
        if (pack) {
          const firmIndex = await pack.getDocuments();
          const firm = firmIndex.filter((i) => i._id == this.actor.system.career.unit.system.firm);
          if (firm.length == 1) {
            const badge = firm[0].system.ranks.filter((i) => i.name === formData.object["system.career.rank.name"]);
            if (badge.length == 1) formData.object["system.career.rank.badge"] = badge[0].badge;
          }
        }
      }
    }
    await this.actor.update(formData.object);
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

    if (event.target.dataset.itemId) {
      const item = this.actor.items.get(event.target.dataset.itemId);
      if (!item) return;

      const dragData = { type: "Item", uuid: item.uuid, fromInternal: true };
      event.dataTransfer.setData("text/plain", JSON.stringify(dragData));
    } else if (event.target.dataset.effectId) {
      const effect = this.actor.effects.get(event.target.dataset.effectId);
      if (!effect) return;

      const dragData = { type: "Effect", uuid: effect.uuid, fromInternal: true };
      event.dataTransfer.setData("text/plain", JSON.stringify(dragData));
    }
  }

  _onDragOver(event) {}

  async _onDrop(event) {
    const data = foundry.applications.ux.TextEditor.implementation.getDragEventData(event);

    switch (data.type) {
        case "Item":
          this._onDropItem(event, data);
          break;
        case "Effect":
          this._onDropEffect(event, data);
          break;
    }
  }

  async _onDropItem(event, data) {
    const item = await Item.implementation.fromDropData(data);
    if (!item) return false;

    const itemData = item.toObject();
    const sameItem = this.actor.items.find(i => i.id === itemData._id);
    if (!sameItem) {
      return await this.actor.createEmbeddedDocuments('Item', [itemData]);
    }
    return false;
  }

  async _onDropEffect(event, data) {
    const effect = await ActiveEffect.implementation.fromDropData(data);
    if (!effect) return false;

    const effectData = effect.toObject();
    const sameEffect = this.actor.effects.find(i => i.id === effectData._id);
    if (!sameEffect) {
      return await this.actor.createEmbeddedDocuments("ActiveEffect", [effectData]);
    }

    return false;
  }
}

export class UndergroundCharacterSheet extends UndergroundActorSheet {

  get settingSheet() {
    return (this._settingSheet??= UndergroundCharacterSettingsSheet ? new UndergroundCharacterSettingsSheet({ document: this.document }) : null);
  }

  get careerSheet() {
    return (this._careerSheet ??= UndergroundCharacterCareerSheet ? new UndergroundCharacterCareerSheet({ document: this.document }) : null);
  }

  _careerSheet;

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundActorSheet.actorFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "actor", "character"],
    window: {
      resizable: true
    },
    position: {
      width: 850,
      height: 700,
    },
    actions: {
      openSettings: UndergroundCharacterSheet.settingsHandler,
      roll: UndergroundRolls.rollHandler,
      itemRoll: UndergroundRolls.itemRollHandler,
      penetrationRoll: UndergroundRolls.penetrationRollHandler,
      create: UndergroundCharacterSheet.createHandler,
      edit: UndergroundCharacterSheet.editHandler,
      chat: UndergroundCharacterSheet.chatHandler,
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
      monthlyIncome: UndergroundCharacterSheet.monthlyIncomeHandler,
      subtractUses: UndergroundCharacterSheet.subtractUsesHandler,
      addUses: UndergroundCharacterSheet.addUsesHandler,
      subtractAmmo: UndergroundCharacterSheet.subtractAmmoHandler,
      addAmmo: UndergroundCharacterSheet.addAmmoHandler,
      reload: UndergroundCharacterSheet.reloadHandler,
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

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actorData = this.document.toObject(false);

    context.sortSkillsAlpha = game.user.getFlag("underground", `sheetPrefs.Character.${this.actor._id}.sortSkillsAlpha`) ?? true;
    context.displayFullSkills = game.user.getFlag("underground", `sheetPrefs.Character.${this.actor._id}.displayFullSkills`) ?? true;
    context.sortEnhancementsAlpha = game.user.getFlag("underground", `sheetPrefs.Character.${this.actor._id}.sortEnhancementsAlpha`) ?? true;
    context.sortEquipmentAlpha = game.user.getFlag("underground", `sheetPrefs.Character.${this.actor._id}.sortEquipmentAlpha`) ?? true;
    context.displayNaturalWeapons = game.user.getFlag("underground", `sheetPrefs.Character.${this.actor._id}.displayNaturalWeapons`) ?? true;

    context.enrichedBiography = await foundry.applications.ux.TextEditor.enrichHTML(
      this.document.system.concept.biography
    );

    context.traits = context.items.filter((i) => i.type === "trait" && !i.system.code);
    context.codes = context.items.filter((i) => i.type === "trait" && i.system.code);

    context.skills = context.items.filter((i) => i.type === "skill");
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

    context.enhancements = context.items.filter((i) => i.type === "enhancement");
    if (context.sortEnhancementsAlpha) {
      context.enhancements = context.enhancements.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
    } else {
      context.enhancements = context.enhancements.sort((a,b) => (a.system.rating.total < b.system.rating.total) ? 1 : ((b.system.rating.total < a.system.rating.total) ? -1 : 0));
    }
    let sizeReduction = 0;
    for (const enhancement of context.enhancements) {
      enhancement.enrichedBonus = await foundry.applications.ux.TextEditor.enrichHTML(
        enhancement.system.bonus,
      );
      enhancement.enrichedLimitation = await foundry.applications.ux.TextEditor.enrichHTML(
        enhancement.system.limitation,
      );
      if (enhancement.system.sizeReduction) sizeReduction = enhancement.system.rating.total;
    }
    context.boosted = context.enhancements.length > 0;

    const hthSkill = actorData.system.combat.punch.rating === actorData.system.attributes.dexterity.total ?
      game.i18n.localize(CONFIG.UNDERGROUND.attributes.dexterity) :
      game.i18n.localize("Martial Arts");
    context.punchBreakdown = {};
    context.punchBreakdown[hthSkill] = actorData.system.combat.punch.rating;
    context.punchBreakdown[game.i18n.localize("Accuracy")] = 0;
    context.kickBreakdown = {};
    context.kickBreakdown[hthSkill] = actorData.system.combat.punch.rating;
    context.kickBreakdown[game.i18n.localize("Accuracy")] = -3;

    context.weapons = context.items.filter((i) => i.type === "weapon");
    if (context.sortEquipmentAlpha) {
      context.weapons = context.weapons.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
    } else {
      context.weapons = context.weapons.sort((a,b) => (a.system.rating < b.system.rating) ? 1 : ((b.system.rating < a.system.rating) ? -1 : 0));
    }
    for (const weapon of context.weapons) {
      const ammoItem = this.actor.items.get(weapon.system.ammo.item);
      const highStrWeapons = game.settings.get("underground", "highStrWeapons") || false;
      const strComparison = highStrWeapons ? 
        actorData.system.attributes.strength.total + 2 :
        actorData.system.attributes.strength.total;

      if (ammoItem) {
        weapon.system.ammo.itemName = ammoItem.name;
        if (ammoItem.system.damage.longRange) {
          weapon.system.longDamage = ammoItem.system.damage;
        }
      }

      if (weapon.system.strength > strComparison) {
        weapon.exceedsStrength = true;
      }

      weapon.breakdown = {};
      weapon.breakdown[weapon.system.skill] = weapon.system.skillRating;
      weapon.breakdown[game.i18n.localize("Accuracy")] = weapon.system.accuracy.total;
      if (weapon.system.strengthPenalty) {
        weapon.breakdown[game.i18n.localize("Minimum STR")] = weapon.system.strengthPenalty;
      }

      for (const secondary of weapon.system.secondary) {
        const secondaryAmmoItem = this.actor.items.get(secondary.ammo.item);
        if (secondaryAmmoItem) {
          secondary.ammo.itemName = secondaryAmmoItem.name;
          if (secondaryAmmoItem.system.damage.longRange) {
            secondary.longDamage = secondaryAmmoItem.system.damage;
          }
        }

        if (secondary.strength > strComparison) {
          secondary.exceedsStrength = true;
        }

        secondary.breakdown = {};
        secondary.breakdown[secondary.skill] = secondary.skillRating;
        secondary.breakdown[game.i18n.localize("Accuracy")] = secondary.accuracy.total;
        if (secondary.strengthPenalty) {
          secondary.breakdown[game.i18n.localize("Minimum STR")] = secondary.strengthPenalty;
        }
      }
    }

    context.armor = context.items.filter((i) => i.type === "armor");
    if (context.sortEquipmentAlpha) {
      context.armor = context.armor.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
    } else {
      context.armor = context.armor.sort((a,b) => (a.system.resilience < b.system.resilience) ? 1 : ((b.system.resilience < a.system.resilience) ? -1 : 0));
    }

    context.ammo = context.items.filter((i) => i.type === "ammo");
    if (context.sortEquipmentAlpha) {
      context.ammo = context.ammo.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
    } else {
      context.ammo = context.ammo.sort((a,b) => (a.system.quantity < b.system.quantity) ? 1 : ((b.system.quantity < a.system.quantity) ? -1 : 0));
    }

    context.gear = context.items.filter((i) => i.type === "gear");
    if (context.sortEquipmentAlpha) {
      context.gear = context.gear.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
    } else {
      context.gear = context.gear.sort((a,b) => (a.system.cost < b.system.cost) ? 1 : ((b.system.cost < a.system.cost) ? -1 : 0));
    }

    context.computers = context.items.filter((i) => i.type === "computer");
    if (context.sortEquipmentAlpha) {
      context.computers = context.computers.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
    } else {
      context.computers = context.computers.sort((a,b) => (a.system.cost < b.system.cost) ? 1 : ((b.system.cost < a.system.cost) ? -1 : 0));
    }

    context.programs = context.items.filter((i) => i.type === "program");
    if (context.sortEquipmentAlpha) {
      context.programs = context.programs.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
    } else {
      context.programs = context.programs.sort((a,b) => (a.system.cost < b.system.cost) ? 1 : ((b.system.cost < a.system.cost) ? -1 : 0));
    }

    for (const [key, attribute] of Object.entries(context.system.attributes)) {
      attribute.displayTotal = attribute.base != attribute.total;
      attribute.breakdown = {};
      attribute.breakdown[game.i18n.localize("Base")] = attribute.base;
      attribute.breakdown[game.i18n.localize("Enhancement")] = attribute.enhancement;
      attribute.breakdown[game.i18n.localize("Modifier")] = attribute.modifier;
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
            }
          }
        }
      }
    }
    context.ranks = ranks;

    context.heightPlaceholder = this.getHeightWeightPlaceholder(sizeReduction);
    context.weightPlaceholder = this.getHeightWeightPlaceholder(sizeReduction, "weight");

    context.service = actorData.system.career.years.length ?
      `${actorData.system.career.years.length} ${UndergroundCharacterCareerSheet.formatYears(actorData.system.career.years.length)}` : "";
    
    const promos = actorData.system.career.years.filter((i) => i.promotion === "Yes").length;
    context.startingSavings = 100000 + 7000 + (promos * 1500);

    context.toleranceBreakdown = {};
    context.toleranceBreakdown[game.i18n.localize("Tolerance")] = actorData.system.resources.stress.tolerance;
    context.toleranceBreakdown[game.i18n.localize("Medication")] = actorData.system.resources.stress.medication;

    context.armorBreakdown = {};
    context.armorBreakdown[game.i18n.localize("Resilience")] = actorData.system.attributes.resilience.total;
    context.armorBreakdown[game.i18n.localize("Modifier")] = actorData.system.attributes.resilience.armorBonus;

    context.initiativeBreakdown = {};
    context.initiativeBreakdown[game.i18n.localize("Base")] = actorData.system.combat.initiative.base;
    context.initiativeBreakdown[game.i18n.localize("Modifier")] = actorData.system.combat.initiative.modifier;

    context.stunned = this.actor.statuses.has("stunned") || actorData.system.woundLevel == "kl";
    context.unconscious = this.actor.statuses.has("unconscious") || actorData.system.woundLevel == "kl";
    context.wounded = !["ok", "kl"].includes(actorData.system.woundLevel);

    if (actorData.system.woundLevel in CONFIG.UNDERGROUND.recover) {
      context.recoverDifficulty = CONFIG.UNDERGROUND.recover[actorData.system.woundLevel];
    }
    
    return context;
  }

  #filterSkillByAvailable(skill) {
    if (skill.system.skilled) return true;
    let unskilled = skill.system.specialties.filter((i) => i.unskilled);
    return unskilled.length > 0;
  }

  async _preparePartContext(partId, context) {
    context.tab = context.tabs[partId];
    
    return context;
  }

  getHeightWeightPlaceholder(sizeReduction, type="height") {
    if (sizeReduction) {
      let rating = this.actor.system.getSize() - sizeReduction;
      return type === "height" ?
        CONFIG.UNDERGROUND.benchmarks[rating].distance :
        CONFIG.UNDERGROUND.benchmarks[rating].weight;
    }
    const combined = this.actor.system.getSizeTotal();
    let rating = -2;
    for (const [key, value] of Object.entries(CONFIG.UNDERGROUND.boostedHeightWeight)) {
      if (combined >= key) {
        rating = type === "height" ? value.height : value.weight;
      }
    }
    return rating !== -2 ? rating : "UNDERGROUND.UI.Any";
  }

  static async skillSortToggleHandler(event, target) {
    const flag = game.user.getFlag("underground", `sheetPrefs.Character.${this.actor._id}.sortSkillsAlpha`) ?? true;
    await game.user.setFlag("underground", `sheetPrefs.Character.${this.actor._id}.sortSkillsAlpha`, !flag);
    this.render(true);
  }

  static async skillToggleHandler(event, target) {
    const flag = game.user.getFlag("underground", `sheetPrefs.Character.${this.actor._id}.displayFullSkills`) ?? true;
    await game.user.setFlag("underground", `sheetPrefs.Character.${this.actor._id}.displayFullSkills`, !flag);
    this.render(true);
  }

  static async enhancementSortToggleHandler(event, target) {
    const flag = game.user.getFlag("underground", `sheetPrefs.Character.${this.actor._id}.sortEnhancementsAlpha`) ?? true;
    await game.user.setFlag("underground", `sheetPrefs.Character.${this.actor._id}.sortEnhancementsAlpha`, !flag);
    this.render(true);
  }

  static async equipSortToggleHandler(event, target) {
    const flag = game.user.getFlag("underground", `sheetPrefs.Character.${this.actor._id}.sortEquipmentAlpha`) ?? true;
    await game.user.setFlag("underground", `sheetPrefs.Character.${this.actor._id}.sortEquipmentAlpha`, !flag);
    this.render(true);
  }

  static async weaponToggleHandler(event, target) {
    const flag = game.user.getFlag("underground", `sheetPrefs.Character.${this.actor._id}.displayNaturalWeapons`) ?? true;
    await game.user.setFlag("underground", `sheetPrefs.Character.${this.actor._id}.displayNaturalWeapons`, !flag);
    this.render(true);
  }

  static async equipItem(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    await item.update({
      "system.worn": !item.system.worn
    });
  }

  static async careerHandler(event, target) {
    await this.careerSheet.render({ force: true });
  }

  static async addStressHandler(event, target) {
    const actor = fromUuidSync(target.dataset.actorUuid) || this.actor;
    if (!actor) return;
    const stressGained = parseInt(target.dataset.value) || 0;
    const stress = actor.system.resources.stress.value + stressGained;
    await actor.update({
      "system.resources.stress.value": stress
    });

    let content = `${actor.name} gains ${stressGained} stress.`;
    if (actor.system.resources.stress.value >= actor.system.resources.stress.max) {
      content += "<br /><strong>Tolerance exceeded!</strong>";
    }

    let chatData = {
      speaker: ChatMessage.getSpeaker({ actor: actor }),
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
    await this.actor.rollInitiative({ createCombatants: true });
  }

  static async monthlyIncomeHandler(event, target) {
    if (!this.actor.system.archetype?.system.monthlyIncome) return;

    let update = {};
    update["system.savings"] = 
      this.actor.system.savings + this.actor.system.archetype.system.monthlyIncome;
    await this.actor.update(update);
  }

  static async subtractUsesHandler(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    let update = {};
    update["system.uses.value"] = Math.max(0, item.system.uses.value - 1);
    await item.update(update);
  }

  static async addUsesHandler(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    let update = {};
    update["system.uses.value"] = Math.min(item.system.uses.max, item.system.uses.value + 1);
    await item.update(update);
  }

  static async subtractAmmoHandler(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    const secondaryId = parseInt(target.dataset.secondaryId);
    let update = {};
    if (item.type === "weapon") {
      if (secondaryId >= 0) {
        let secondary = item.system.secondary;
        secondary[secondaryId].ammo.value = Math.max(0, secondary[secondaryId].ammo.value - 1);
        update["system.secondary"] = secondary;
      } else {
        update["system.ammo.value"] = Math.max(0, item.system.ammo.value - 1);
      }
    } else {
      update["system.quantity"] = Math.max(0, item.system.quantity - 10);
    }
    await item.update(update);
  }

  static async addAmmoHandler(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    const secondaryId = parseInt(target.dataset.secondaryId);
    let update = {};
    if (item.type === "weapon") {
      if (!isNaN(secondaryId)) {
        let secondary = item.system.secondary;
        secondary[secondaryId].ammo.value = Math.min(
          secondary[secondaryId].ammo.max,
          secondary[secondaryId].ammo.value + 1
        );
        update["system.secondary"] = secondary;
      } else {
        update["system.ammo.value"] = Math.min(item.system.ammo.max, item.system.ammo.value + 1);
      }
    } else {
      update["system.quantity"] = item.system.quantity + 10;
    }
    await item.update(update);
  }

  static async reloadHandler(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    const secondaryId = parseInt(target.dataset.secondaryId);
    let update = {};
    let ammoRequired = 0;
    let ammoAvailable = 0;
    let ammoItem = null;

    if (secondaryId >= 0) {
      if (!item.system.secondary[secondaryId]) return;
      ammoRequired = item.system.secondary[secondaryId].ammo.max 
        - item.system.secondary[secondaryId].ammo.value;
      ammoItem = this.actor.items.get(item.system.secondary[secondaryId].ammo.item);
      ammoAvailable = ammoItem ? ammoItem.system.quantity : 0;

      let secondary = item.system.secondary;
      secondary[secondaryId].ammo.value = secondary[secondaryId].ammo.max;
      update["system.secondary"] = secondary;
    
    } else {
      ammoRequired = item.system.ammo.max - item.system.ammo.value;
      ammoItem = this.actor.items.get(item.system.ammo.item);
      ammoAvailable = ammoItem ? ammoItem.system.quantity : 0;

      update["system.ammo.value"] = item.system.ammo.max;
    }

    if (ammoRequired > ammoAvailable) {
      ui.notifications.warn("UNDERGROUND.Validation.AmmoReload", {localize: true,});
      return;
    }

    const newAmmoTotal = ammoItem.system.quantity - ammoRequired;
    await ammoItem.update({
      "system.quantity": newAmmoTotal
    });
    
    await item.update(update);
  }
}

export class UndergroundNPCSheet extends UndergroundCharacterSheet {

  get settingSheet() {
    return (this._settingSheet??= UndergroundNPCSettingsSheet ? new UndergroundNPCSettingsSheet({ document: this.document }) : null);
  }

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundActorSheet.actorFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "actor", "npc"],
    window: {
      resizable: true
    },
    position: {
      width: 750,
      height: 700,
    },
    actions: {
      openSettings: UndergroundCharacterSheet.settingsHandler,
      roll: UndergroundRolls.rollHandler,
      create: UndergroundCharacterSheet.createHandler,
      edit: UndergroundCharacterSheet.editHandler,
      delete: UndergroundCharacterSheet.deleteHandler,
      effectToggle: UndergroundCharacterSheet.effectHandler,
      effectCreate: UndergroundCharacterSheet.effectHandler,
      effectEdit: UndergroundCharacterSheet.effectHandler,
      effectDelete: UndergroundCharacterSheet.effectHandler,
      initiative: UndergroundCharacterSheet.initiativeHandler,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    sidebar: {
      template: "systems/underground/templates/actor/npc/sidebar.hbs",
    },
    header: {
      template: "systems/underground/templates/actor/npc/header.hbs",
    },
    tabs: {
      template: "templates/generic/tab-navigation.hbs",
    },
    details: {
      template: "systems/underground/templates/actor/npc/details.hbs",
      scrollable: [".wrapper"],
    },
    background: {
      template: "systems/underground/templates/actor/npc/background.hbs",
      scrollable: [".wrapper"],
    },
    effects: {
      template: "systems/underground/templates/effects.hbs",
      scrollable: [".wrapper"],
    },
  }

  static TABS = {
    primary: {
      tabs: [{ id: "details" }, { id: "background" }, { id: "effects" }],
      labelPrefix: "UNDERGROUND.Tab",
      initial: "details",
    },
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actorData = this.document.toObject(false);

    context.enrichedPersonality = await foundry.applications.ux.TextEditor.enrichHTML(
      this.document.system.personality
    );
    context.enrichedQuote = await foundry.applications.ux.TextEditor.enrichHTML(
      this.document.system.quote
    );
    context.enrichedSuggestedUses = await foundry.applications.ux.TextEditor.enrichHTML(
      this.document.system.suggestedUses
    );

    for (const skill of context.skills) {
      skill.displayName = skill.name;
      if (skill.system.specialties.length > 1) {
        const specialtiesFound = skill.system.specialties.filter((i) => i.specialized);
        if (specialtiesFound.length > 0) {
          let specialtiesLabel = "";
          for (const specialty of specialtiesFound) {
            if (specialtiesLabel !== "") specialtiesLabel += "/";
            specialtiesLabel += specialty.name;
          }
          skill.displayName += ` (${specialtiesLabel})`;
        }
      }
    }

    return context;
  }

  async _preparePartContext(partId, context) {
    context.tab = context.tabs[partId];
    
    return context;
  }
}

class UndergroundCharacterSettingsSheet extends UndergroundActorSheet {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundActorSheet.actorFormHandler,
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

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actorData = this.document.toObject(false);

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
}

class UndergroundCharacterCareerSheet extends UndergroundActorSheet {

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
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    form: {
      template: "systems/underground/templates/actor/character/career_generate.hbs",
      scrollable: [".wrapper"],
    }
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actorData = this.document.toObject(false);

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
    await this.document.update({"system.career.years": created});
  }

  static async deleteHandler(event, target) {
    this._toggleDisabled(true);

    let deleted = this.actor.system.career.years;
    deleted.splice(target.dataset.itemId, 1);
    await this.document.update({"system.career.years": deleted});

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

    await this.actor.update({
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
    await this.actor.update({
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
    let decorationImg = "";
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
      decorationImg = resultRoll.results[0].img;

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
                  decorationImg = corpRoll.results[0].img;
                }
              }
            }
          }
        }
      }
    }

    if (decoration !== "None") {
      flavor += `<br />${this.actor.name} received a ${decoration}!<br /><img src="${decorationImg}" />`;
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
    years[year].decorationImg = decorationImg;
    await this.actor.update({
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
    await this.actor.update({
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
    await this.actor.update({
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
    await this.actor.update({
      "system.career.years": years,
    });
  }

  static async careerFormHandler(event, form, formData) {
    await await this.actor.update(formData.object);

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

    await this.actor.update({
      "system.career.rank": newRank
    });
  }
}

class UndergroundNPCSettingsSheet extends UndergroundActorSheet {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundActorSheet.actorFormHandler,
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
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    form: {
      template: "systems/underground/templates/actor/npc/settings.hbs"
    }
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actorData = this.document.toObject(false);

    return context;
  }
}