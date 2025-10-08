import {
  onManageActiveEffect,
  prepareActiveEffectCategories,
} from './effects.mjs';
import { UndergroundRolls } from "./rolls.mjs";

const { DocumentSheetV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

export class UndergroundArchetypeSheet extends HandlebarsApplicationMixin(ItemSheetV2) {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundArchetypeSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "archetype"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 480,
    },
  }

  static PARTS = {
    form: {
      template: "systems/underground/templates/item/archetype/form.hbs",
    },
  }

  get item() {
    return this.document;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.config = CONFIG.UNDERGROUND;

    // Use a safe clone of the item data for further operations.
    const itemData = this.document.toObject(false);

    context.system = itemData.system;
    context.flags = itemData.flags;

    context.enrichedDescription = await foundry.applications.ux.TextEditor.enrichHTML(
      this.item.system.description
    );
    context.enrichedBoons = await foundry.applications.ux.TextEditor.enrichHTML(
      this.item.system.boons,
    );

    return context;
  }

  static async itemFormHandler(event, form, formData) {
    this.item.update(formData.object);
  }

}

export class UndergroundFirmSheet extends HandlebarsApplicationMixin(ItemSheetV2) {

  get settingSheet() {
    return (this.#settingSheet ??= UndergroundFirmSettingsSheet ? new UndergroundFirmSettingsSheet({ document: this.document }) : null);
  }

  #settingSheet;

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundFirmSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "firm"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 480,
    },
    actions: {
      openSettings: UndergroundFirmSheet.settingsHandler,
    }
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/firm/header.hbs",
    },
    details: {
      template: "systems/underground/templates/item/firm/details.hbs",
      scrollable: [''],
    },
  }

  get item() {
    return this.document;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.config = CONFIG.UNDERGROUND;

    // Use a safe clone of the item data for further operations.
    const itemData = this.document.toObject(false);

    context.system = itemData.system;
    context.flags = itemData.flags;

    context.enrichedDescription = await foundry.applications.ux.TextEditor.enrichHTML(
      this.item.system.description
    );

    return context;
  }

  static async settingsHandler(event, target) {
    await this.settingSheet.render({ force: true });
  }

  static async itemFormHandler(event, form, formData) {
    this.item.update(formData.object);
  }
}

export class UndergroundUnitSheet extends HandlebarsApplicationMixin(ItemSheetV2) {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundUnitSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "unit"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 480,
    },
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/unit/header.hbs",
    },
    details: {
      template: "systems/underground/templates/item/unit/details.hbs",
      scrollable: [''],
    },
  }

  get item() {
    return this.document;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.config = CONFIG.UNDERGROUND;

    // Use a safe clone of the item data for further operations.
    const itemData = this.document.toObject(false);

    context.system = itemData.system;
    context.flags = itemData.flags;

    context.enrichedDescription = await foundry.applications.ux.TextEditor.enrichHTML(
      this.item.system.description
    );

    const firms = {"": ""};
    const firmsPack = game.settings.get("underground", "firmsCompendium");
    if (firmsPack) {
      const pack = game.packs.get(firmsPack);
      if (pack) {
        const firmIndex = await pack.getDocuments();
        for (const firm of firmIndex) {
          firms[firm._id] = firm.name;
        }
      }
    }
    context.firms = firms;

    return context;
  }

  static async itemFormHandler(event, form, formData) {
    this.item.update(formData.object);
  }

}

export class UndergroundTraitSheet extends HandlebarsApplicationMixin(ItemSheetV2) {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundTraitSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "trait"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 480,
    },
  }

  static PARTS = {
    form: {
      template: "systems/underground/templates/item/trait/form.hbs",
    },
  }

  get item() {
    return this.document;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.config = CONFIG.UNDERGROUND;

    // Use a safe clone of the item data for further operations.
    const itemData = this.document.toObject(false);

    context.system = itemData.system;
    context.flags = itemData.flags;

    context.enrichedDescription = await foundry.applications.ux.TextEditor.enrichHTML(
      this.item.system.description
    );

    return context;
  }

  static async itemFormHandler(event, form, formData) {
    this.item.update(formData.object);
  }

}

export class UndergroundSkillSheet extends HandlebarsApplicationMixin(ItemSheetV2) {

  get settingSheet() {
    return (this.#settingSheet ??= UndergroundSkillSettingsSheet ? new UndergroundSkillSettingsSheet({ document: this.document }) : null);
  }

  #settingSheet;

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundSkillSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "skill"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 480,
    },
    actions: {
      openSettings: UndergroundSkillSheet.settingsHandler,
    }
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/skill/header.hbs",
    },
    details: {
      template: "systems/underground/templates/item/skill/details.hbs",
      scrollable: [''],
    },
  }

  get item() {
    return this.document;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.config = CONFIG.UNDERGROUND;

    // Use a safe clone of the item data for further operations.
    const itemData = this.document.toObject(false);

    context.system = itemData.system;
    context.flags = itemData.flags;

    context.enrichedDescription = await foundry.applications.ux.TextEditor.enrichHTML(
      this.item.system.description
    );

    context.displaySpecialties = itemData.system.specialties.length > 1;
    let unskilled = itemData.system.specialties.filter((i) => i.unskilled);
    if (unskilled.length === itemData.system.specialties.length) {
      context.unskilled = "Yes";
    } else if (unskilled.length >= 3) {
      context.unskilled = Object.values(unskilled).map(v => v.name).join(", ");
      context.unskilled = context.unskilled.replace(/,([^,]*)$/, ', and$1');
      context.unskilled += " only";
    } else if (unskilled.length === 2) {
      context.unskilled = Object.values(unskilled).map(v => v.name).join(" and ");
      context.unskilled += " only";
    } else if (unskilled.length === 1) {
      context.unskilled = `${unskilled[0].name} only`;
    } else {
      context.unskilled = "No";
    }

    return context;
  }

  static async settingsHandler(event, target) {
    await this.settingSheet.render({ force: true });
  }

  static async itemFormHandler(event, form, formData) {
    this.item.update(formData.object);
  }

}

export class UndergroundEnhancementSheet extends HandlebarsApplicationMixin(ItemSheetV2) {

  get settingSheet() {
    return (this.#settingSheet ??= UndergroundEnhancementSettingsSheet ? new UndergroundEnhancementSettingsSheet({ document: this.document }) : null);
  }

  #settingSheet;

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundEnhancementSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "enhancement"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 480,
    },
    actions: {
      openSettings: UndergroundEnhancementSheet.settingsHandler,
      effectToggle: UndergroundEnhancementSheet.effectHandler,
      effectCreate: UndergroundEnhancementSheet.effectHandler,
      effectEdit: UndergroundEnhancementSheet.effectHandler,
      effectDelete: UndergroundEnhancementSheet.effectHandler,
      install: UndergroundRolls.rollHandler,
      recondition: UndergroundRolls.rollHandler,
    }
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/enhancement/header.hbs",
    },
    tabs: {
      template: "templates/generic/tab-navigation.hbs",
    },
    details: {
      template: "systems/underground/templates/item/enhancement/details.hbs",
      scrollable: [''],
    },
    bonusLimit: {
      template: "systems/underground/templates/item/enhancement/bonusLimit.hbs",
      scrollable: [''],
    },
    effects: {
      template: "systems/underground/templates/effects.hbs",
      scrollable: [''],
    },
  }

  static TABS = {
    primary: {
      tabs: [{ id: "details" }, { id: "bonusLimit" }, { id: "effects" }],
      labelPrefix: "UNDERGROUND.Tab",
      initial: "details",
    },
  };

  get item() {
    return this.document;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.tabs = this._prepareTabs("primary");

    context.config = CONFIG.UNDERGROUND;

    // Use a safe clone of the item data for further operations.
    const itemData = this.document.toObject(false);

    context.system = itemData.system;
    context.flags = itemData.flags;

    context.enrichedDescription = await foundry.applications.ux.TextEditor.enrichHTML(
      this.item.system.description
    );
    context.enrichedBonus = await foundry.applications.ux.TextEditor.enrichHTML(
      this.item.system.bonus,
    );
    context.enrichedLimitation = await foundry.applications.ux.TextEditor.enrichHTML(
      this.item.system.limitation,
    );

    context.reconditioning = Object.fromEntries(
      Object.entries(CONFIG.UNDERGROUND.reconditioning)
      .map(([key, value]) => [key, `${key.toString().toUpperCase()} (${value})`])
    );
    context.surgery = Object.fromEntries(
      Object.entries(CONFIG.UNDERGROUND.surgery)
      .map(([key, value]) => [key, `${key.toString().toUpperCase()} (${value})`])
    );

    let actor = this.item?.actor;
    if (actor) {
      context.actorId = actor._id;
      context.surgeonRating = CONFIG.UNDERGROUND.surgeon[actor.system.budget.geneticSurgery];
      context.counselorRating = CONFIG.UNDERGROUND.counselor[actor.system.budget.reconditioning];
    }

    // Prepare active effects for easier access
    context.effects = prepareActiveEffectCategories(this.item.effects);

    return context;
  }

  async _preparePartContext(partId, context) {
    switch (partId) {
      case "details":
      case "bonusLimit":
      case "effects":
        context.tab = context.tabs[partId];
        break;
      default:
    }
    return context;
  }

  static effectHandler(event, target) {
    const document =
      target.dataset.parentId === this.item.id
        ? this.item
        : this.item.items.get(target.dataset.parentId);
    onManageActiveEffect(event, target, document);
  }

  static async settingsHandler(event, target) {
    await this.settingSheet.render({ force: true });
  }

  static async itemFormHandler(event, form, formData) {
    this.item.update(formData.object);
  }

}

export class UndergroundGearSheet extends HandlebarsApplicationMixin(ItemSheetV2) {}

export class UndergroundWeaponSheet extends HandlebarsApplicationMixin(ItemSheetV2) {

  get settingSheet() {
    return (this.#settingSheet ??= UndergroundWeaponSettingsSheet ? new UndergroundWeaponSettingsSheet({ document: this.document }) : null);
  }

  #settingSheet;

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundWeaponSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "weapon"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 580,
    },
    actions: {
      openSettings: UndergroundWeaponSheet.settingsHandler,
    }
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/weapon/header.hbs",
    },
    details: {
      template: "systems/underground/templates/item/weapon/details.hbs",
      scrollable: [''],
    },
  }

  get item() {
    return this.document;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.config = CONFIG.UNDERGROUND;

    // Use a safe clone of the item data for further operations.
    const itemData = this.document.toObject(false);

    context.system = itemData.system;
    context.flags = itemData.flags;

    context.enrichedDescription = await foundry.applications.ux.TextEditor.enrichHTML(
      this.item.system.description
    );

    return context;
  }

  static async settingsHandler(event, target) {
    await this.settingSheet.render({ force: true });
  }

  static async itemFormHandler(event, form, formData) {
    this.item.update(formData.object);
  }
}

export class UndergroundArmorSheet extends HandlebarsApplicationMixin(ItemSheetV2) {

  get settingSheet() {
    return (this.#settingSheet ??= UndergroundWeaponSettingsSheet ? new UndergroundArmorSettingsSheet({ document: this.document }) : null);
  }

  #settingSheet;

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundArmorSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "armor"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 480,
    },
    actions: {
      openSettings: UndergroundWeaponSheet.settingsHandler,
    }
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/armor/header.hbs",
    },
    details: {
      template: "systems/underground/templates/item/armor/details.hbs",
      scrollable: [''],
    },
  }

  get item() {
    return this.document;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.config = CONFIG.UNDERGROUND;

    // Use a safe clone of the item data for further operations.
    const itemData = this.document.toObject(false);

    context.system = itemData.system;
    context.flags = itemData.flags;

    context.enrichedDescription = await foundry.applications.ux.TextEditor.enrichHTML(
      this.item.system.description
    );

    return context;
  }

  static async settingsHandler(event, target) {
    await this.settingSheet.render({ force: true });
  }

  static async itemFormHandler(event, form, formData) {
    this.item.update(formData.object);
  }
}

class UndergroundFirmSettingsSheet extends HandlebarsApplicationMixin(DocumentSheetV2) {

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
      handler: UndergroundFirmSettingsSheet.settingsFormHandler,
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
      height: 380,
    },
    actions: {
      create: UndergroundFirmSettingsSheet.createHandler,
      delete: UndergroundFirmSettingsSheet.deleteHandler,
      rollTable: UndergroundFirmSettingsSheet.rollTableHandler,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    form: {
      template: "systems/underground/templates/item/firm/settings.hbs",
      scrollable: [''],
    }
  }

  get item() {
    return this.document;
  }

  _onRender(context, options) {
    this.#dragDrop.forEach((d) => d.bind(this.element));
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.config = CONFIG.UNDERGROUND;
    const itemData = this.document.toObject(false);
    context.system = itemData.system;
    context.flags = itemData.flags;

    if (itemData.system.decorations) {
      context.decorations = await fromUuid(itemData.system.decorations);
    }

    return context;
  }

  static async createHandler(event, target) {
    let created = this.item.system.ranks;
    created.push({name: "", badge: ""});
    this.document.update({"system.ranks": created});
  }

  static async deleteHandler(event, target) {
    let deleted = this.item.system.ranks;
    deleted.splice(target.dataset.itemId, 1);
    this.document.update({"system.ranks": deleted});
  }

  static async rollTableHandler(event, target) {
    const rollTable = await fromUuid(target.dataset.uuid);
    return rollTable.sheet.render(true);
  }

  static async settingsFormHandler(event, form, formData) {
    this.item.update(formData.object);
  }

  _canDragStart(selector) {
    return this.isEditable;
  }
  _canDragDrop(selector) {
    return this.isEditable;
  }
  _onDragStart(event) {}
  _onDragOver(event) {}

  async _onDrop(event) {
    const data = foundry.applications.ux.TextEditor.getDragEventData(event);

    switch (data.type) {
        case "RollTable":
          this._onDropRollTable(event, data);
          break;
    }
  }

  async _onDropRollTable(event, data) {
    const table = await RollTable.implementation.fromDropData(data);
    if (!table) return false;
    return this.item.update({
      "system.decorations": table.uuid
    });
  }
}

class UndergroundSkillSettingsSheet extends HandlebarsApplicationMixin(DocumentSheetV2) {
  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundSkillSettingsSheet.settingsFormHandler,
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
      height: 320,
    },
    actions: {
      create: UndergroundSkillSettingsSheet.createHandler,
      delete: UndergroundSkillSettingsSheet.deleteHandler,
    },
  }

  static PARTS = {
    form: {
      template: "systems/underground/templates/item/skill/settings.hbs",
      scrollable: [''],
    }
  }

  get item() {
    return this.document;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.config = CONFIG.UNDERGROUND;
    const itemData = this.document.toObject(false);
    context.system = itemData.system;
    context.flags = itemData.flags;

    return context;
  }

  static async createHandler(event, target) {
    let created = this.item.system.specialties;
    created.push({name: "", unskilled: false, specialized: false});
    this.document.update({"system.specialties": created});
  }

  static async deleteHandler(event, target) {
    let deleted = this.item.system.specialties;
    deleted.splice(target.dataset.itemId, 1);
    this.document.update({"system.specialties": deleted});
  }

  static async settingsFormHandler(event, form, formData) {
    this.item.update(formData.object);
  }
}

class UndergroundEnhancementSettingsSheet extends HandlebarsApplicationMixin(DocumentSheetV2) {
  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundEnhancementSettingsSheet.settingsFormHandler,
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
  }

  static PARTS = {
    form: {
      template: "systems/underground/templates/item/enhancement/settings.hbs"
    }
  }

  get item() {
    return this.document;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.config = CONFIG.UNDERGROUND;
    const itemData = this.document.toObject(false);
    context.system = itemData.system;
    context.flags = itemData.flags;

    return context;
  }

  static async settingsFormHandler(event, form, formData) {
    this.item.update(formData.object);
  }
}

class UndergroundWeaponSettingsSheet extends HandlebarsApplicationMixin(DocumentSheetV2) {
  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundWeaponSettingsSheet.settingsFormHandler,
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
      height: 400,
    },
    actions: {
      create: UndergroundWeaponSettingsSheet.createHandler,
      delete: UndergroundWeaponSettingsSheet.deleteHandler,
    },
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/weapon/settings.hbs",
    },
    tabs: {
      template: "templates/generic/tab-navigation.hbs",
    },
    main: {
      template: "systems/underground/templates/item/weapon/settings_main.hbs",
      scrollable: [''],
    },
    secondary: {
      template: "systems/underground/templates/item/weapon/settings_secondary.hbs",
      scrollable: [''],
    },
  }

  static TABS = {
    primary: {
      tabs: [{ id: "main" }, { id: "secondary" }],
      labelPrefix: "UNDERGROUND.Tab",
      initial: "main",
    },
  };

  get item() {
    return this.document;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.config = CONFIG.UNDERGROUND;
    const itemData = this.document.toObject(false);
    context.system = itemData.system;
    context.flags = itemData.flags;

    let skills = {"": ""};
    const skillsPack = game.settings.get("underground", "skillsCompendium");
    if (skillsPack) {
      const pack = game.packs.get(skillsPack);
      if (pack) {
        const skillIndex = await pack.getDocuments();
        for (const skill of skillIndex) {
          if (!skill.system.weapon) continue;
          for (const specialty of skill.system.specialties) {
            skills[specialty.name] = specialty.name;
          }
        }
      }
    }
    context.skills = skills;

    context.weaponTypes = {...{"": ""}, ...CONFIG.UNDERGROUND.weaponTypes};

    return context;
  }

  async _preparePartContext(partId, context) {
    switch (partId) {
      case "main":
      case "secondary":
        context.tab = context.tabs[partId];
        break;
      default:
    }
    return context;
  }

  static async createHandler(event, target) {
    let created = this.item.system.secondary;
    created.push({name: ""});
    this.document.update({"system.secondary": created});
  }

  static async deleteHandler(event, target) {
    let deleted = this.item.system.secondary;
    deleted.splice(target.dataset.itemId, 1);
    this.document.update({"system.secondary": deleted});
  }

  static async settingsFormHandler(event, form, formData) {
    this.item.update(formData.object);
  }
}

class UndergroundArmorSettingsSheet extends HandlebarsApplicationMixin(DocumentSheetV2) {
  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundArmorSettingsSheet.settingsFormHandler,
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
  }

  static PARTS = {
    form: {
      template: "systems/underground/templates/item/armor/settings.hbs",
    },
  }

  get item() {
    return this.document;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    context.config = CONFIG.UNDERGROUND;
    const itemData = this.document.toObject(false);
    context.system = itemData.system;
    context.flags = itemData.flags;

    return context;
  }

  static async settingsFormHandler(event, form, formData) {
    this.item.update(formData.object);
  }
}