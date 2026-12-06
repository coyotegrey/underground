import {
  onManageActiveEffect,
  prepareActiveEffectCategories,
} from './effects.mjs';
import { UndergroundRolls } from "./rolls.mjs";

const { DocumentSheetV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

class UndergroundItemSheet extends HandlebarsApplicationMixin(ItemSheetV2) {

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

  get item() {
    return this.document;
  }

  _onRender(context, options) {
    this._dragDrop.forEach((d) => d.bind(this.element));
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    context.config = CONFIG.UNDERGROUND;
    context.system = itemData.system;
    context.systemFields = this.document.system.schema.fields;
    context.flags = itemData.flags;
    context.actor = this.item?.actor;

    context.enrichedDescription = await foundry.applications.ux.TextEditor.enrichHTML(
      this.item.system.description
    );

    // Prepare active effects for easier access
    context.effects = prepareActiveEffectCategories(this.item.effects);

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
    await this.item.update(formData.object);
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
    return false;
  }

  async _onDropEffect(event, data) {
    const effect = await ActiveEffect.implementation.fromDropData(data);
    if (!effect) return false;

    const effectData = effect.toObject();
    const sameEffect = this.item.effects.find(i => i.id === effectData._id);
    if (!sameEffect) {
      return this.item.createEmbeddedDocuments("ActiveEffect", [effectData]);
    }

    return false;
  }
}

export class UndergroundArchetypeSheet extends UndergroundItemSheet {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "archetype"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 630,
    },
    actions: {
      effectToggle: UndergroundArchetypeSheet.effectHandler,
      effectCreate: UndergroundArchetypeSheet.effectHandler,
      effectEdit: UndergroundArchetypeSheet.effectHandler,
      effectDelete: UndergroundArchetypeSheet.effectHandler,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/archetype/header.hbs",
    },
    tabs: {
      template: "templates/generic/tab-navigation.hbs",
    },
    details: {
      template: "systems/underground/templates/item/archetype/details.hbs",
      scrollable: [".wrapper"],
    },
    effects: {
      template: "systems/underground/templates/effects.hbs",
      scrollable: [".wrapper"],
    },
  }

  static TABS = {
    primary: {
      tabs: [{ id: "details" }, { id: "effects" }],
      labelPrefix: "UNDERGROUND.Tab",
      initial: "details",
    },
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    context.enrichedBoons = await foundry.applications.ux.TextEditor.enrichHTML(
      this.item.system.boons,
    );

    return context;
  }

  async _preparePartContext(partId, context) {
    context.tab = context.tabs[partId];
    
    return context;
  }
}

export class UndergroundFirmSheet extends UndergroundItemSheet {

  get settingSheet() {
    return (this._settingSheet ??= UndergroundFirmSettingsSheet ? new UndergroundFirmSettingsSheet({ document: this.document }) : null);
  }

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "firm"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 380,
    },
    actions: {
      openSettings: UndergroundFirmSheet.settingsHandler,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/firm/header.hbs",
    },
    details: {
      template: "systems/underground/templates/item/details.hbs",
      scrollable: [".wrapper"],
    },
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    return context;
  }
}

export class UndergroundUnitSheet extends UndergroundItemSheet {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "unit"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 390,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/unit/header.hbs",
    },
    details: {
      template: "systems/underground/templates/item/details.hbs",
      scrollable: [".wrapper"],
    },
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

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
}

export class UndergroundTraitSheet extends UndergroundItemSheet {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "trait"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: "auto",
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    form: {
      template: "systems/underground/templates/item/trait/form.hbs",
    },
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    return context;
  }
}

export class UndergroundSkillSheet extends UndergroundItemSheet {

  get settingSheet() {
    return (this._settingSheet ??= UndergroundSkillSettingsSheet ? new UndergroundSkillSettingsSheet({ document: this.document }) : null);
  }

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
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
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/skill/header.hbs",
    },
    details: {
      template: "systems/underground/templates/item/skill/details.hbs",
      scrollable: [".wrapper"],
    },
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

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
}

export class UndergroundEnhancementSheet extends UndergroundItemSheet {

  get settingSheet() {
    return (this._settingSheet ??= UndergroundEnhancementSettingsSheet ? new UndergroundEnhancementSettingsSheet({ document: this.document }) : null);
  }

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "enhancement"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 700,
    },
    actions: {
      openSettings: UndergroundEnhancementSheet.settingsHandler,
      effectToggle: UndergroundEnhancementSheet.effectHandler,
      effectCreate: UndergroundEnhancementSheet.effectHandler,
      effectEdit: UndergroundEnhancementSheet.effectHandler,
      effectDelete: UndergroundEnhancementSheet.effectHandler,
      roll: UndergroundRolls.rollHandler,
      create: UndergroundEnhancementSheet.createHandler,
      delete: UndergroundEnhancementSheet.deleteHandler,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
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
      scrollable: [".wrapper"],
    },
    bonusLimit: {
      template: "systems/underground/templates/item/enhancement/bonusLimit.hbs",
      scrollable: [".wrapper"],
    },
    modifiers: {
      template: "systems/underground/templates/item/enhancement/modifiers.hbs",
      scrollable: [".wrapper"],
    },
    effects: {
      template: "systems/underground/templates/effects.hbs",
      scrollable: [".wrapper"],
    },
  }

  static TABS = {
    primary: {
      tabs: [{ id: "details" }, { id: "bonusLimit" }, { id: "modifiers" }, { id: "effects" }],
      labelPrefix: "UNDERGROUND.Tab",
      initial: "details",
    },
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    context.enrichedBonus = await foundry.applications.ux.TextEditor.enrichHTML(
      this.item.system.bonus,
    );
    context.enrichedLimitation = await foundry.applications.ux.TextEditor.enrichHTML(
      this.item.system.limitation,
    );

    context.reconditioning = {...{"": ""}, ...Object.fromEntries(
      Object.entries(CONFIG.UNDERGROUND.reconditioning)
      .map(([key, value]) => [key, `${key.toString().toUpperCase()} (${value})`])
    )};
    context.surgery = {...{"": ""}, ...Object.fromEntries(
      Object.entries(CONFIG.UNDERGROUND.surgery)
      .map(([key, value]) => [key, `${key.toString().toUpperCase()} (${value})`])
    )};

    let actor = this.item?.actor;
    if (actor && actor.type === "character") {
      context.actorId = actor._id;
      context.surgeonRating = CONFIG.UNDERGROUND.surgeon[actor.system.budget.geneticSurgery];
      context.counselorRating = CONFIG.UNDERGROUND.counselor[actor.system.budget.reconditioning];
    }

    let targets = {
      "": "",
    };
    for (const [key, attribute] of Object.entries(CONFIG.UNDERGROUND.attributes)) {
      targets[key] = key;
    }
    const skillsPack = game.settings.get("underground", "skillsCompendium");
    if (skillsPack) {
      const pack = game.packs.get(skillsPack);
      if (pack) {
        const skillIndex = await pack.getDocuments();
        for (const skill of skillIndex) {
          for (const specialty of skill.system.specialties) {
            targets[specialty.name] = specialty.name;
          }
        }
      }
    }
    context.targets = targets;

    return context;
  }

  async _preparePartContext(partId, context) {
    context.tab = context.tabs[partId];
    
    return context;
  }

  static async createHandler(event, target) {
    let created = this.item.system.modifiers;
    created.push({name: ""});
    await this.document.update({"system.modifiers": created});
  }

  static async deleteHandler(event, target) {
    let deleted = this.item.system.modifiers;
    deleted.splice(target.dataset.itemId, 1);
    await this.document.update({"system.modifiers": deleted});
  }

  _onDragStart(event) {
    const el = event.currentTarget;
    if ("link" in event.target.dataset) return;

    if (event.target.dataset.effectId) {
      const effect = this.item.effects.get(event.target.dataset.effectId);
      if (!effect) return;

      const dragData = { type: "Effect", uuid: effect.uuid, fromInternal: true };
      event.dataTransfer.setData("text/plain", JSON.stringify(dragData));
    }
  }
}

export class UndergroundWeaponSheet extends UndergroundItemSheet {

  get settingSheet() {
    return (this._settingSheet ??= UndergroundWeaponSettingsSheet ? new UndergroundWeaponSettingsSheet({ document: this.document }) : null);
  }

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "weapon"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 530,
    },
    actions: {
      openSettings: UndergroundWeaponSheet.settingsHandler,
      effectToggle: UndergroundWeaponSheet.effectHandler,
      effectCreate: UndergroundWeaponSheet.effectHandler,
      effectEdit: UndergroundWeaponSheet.effectHandler,
      effectDelete: UndergroundWeaponSheet.effectHandler,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/weapon/header.hbs",
    },
    tabs: {
      template: "templates/generic/tab-navigation.hbs",
    },
    details: {
      template: "systems/underground/templates/item/weapon/details.hbs",
      scrollable: [".wrapper"],
    },
    effects: {
      template: "systems/underground/templates/effects.hbs",
      scrollable: [".wrapper"],
    },
  }

  static TABS = {
    primary: {
      tabs: [{ id: "details" }, { id: "effects" }],
      labelPrefix: "UNDERGROUND.Tab",
      initial: "details",
    },
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    let actor = this.item?.actor;
    if (actor) {
      let ammoOptions = {"": ""};
      actor.items.forEach((i) => {
        if (i.type === "ammo" && i.system.type === itemData.system.ammo.type) {
          ammoOptions[i._id] = i.name;
        }
      });
      if (Object.keys(ammoOptions).length > 1) {
        context.ammoOptions = ammoOptions;
      }
      for (const secondary of context.system.secondary) {
        const secondaryAmmoOptions = {"": ""};
        actor.items.forEach((i) => {
          if (i.type === "ammo" && i.system.type === secondary.ammo.type) {
            secondaryAmmoOptions[i._id] = i.name;
          }
        });
        if (Object.keys(secondaryAmmoOptions).length > 1) {
          secondary.ammoOptions = secondaryAmmoOptions;
        }
      }
    }

    context.secondaryIgnore = [".rating", ".ammo.value"];

    return context;
  }

  async _preparePartContext(partId, context) {
    context.tab = context.tabs[partId];
    
    return context;
  }
}

export class UndergroundArmorSheet extends UndergroundItemSheet {

  get settingSheet() {
    return (this._settingSheet ??= UndergroundArmorSettingsSheet ? new UndergroundArmorSettingsSheet({ document: this.document }) : null);
  }

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "armor"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 570,
    },
    actions: {
      openSettings: UndergroundArmorSheet.settingsHandler,
      effectToggle: UndergroundArchetypeSheet.effectHandler,
      effectCreate: UndergroundArchetypeSheet.effectHandler,
      effectEdit: UndergroundArchetypeSheet.effectHandler,
      effectDelete: UndergroundArchetypeSheet.effectHandler,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/armor/header.hbs",
    },
    tabs: {
      template: "templates/generic/tab-navigation.hbs",
    },
    details: {
      template: "systems/underground/templates/item/armor/details.hbs",
      scrollable: [".wrapper"],
    },
    effects: {
      template: "systems/underground/templates/effects.hbs",
      scrollable: [".wrapper"],
    },
  }

  static TABS = {
    primary: {
      tabs: [{ id: "details" }, { id: "effects" }],
      labelPrefix: "UNDERGROUND.Tab",
      initial: "details",
    },
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    return context;
  }

  async _preparePartContext(partId, context) {
    context.tab = context.tabs[partId];
    
    return context;
  }
}

export class UndergroundGearSheet extends UndergroundItemSheet {

  get settingSheet() {
    return (this._settingSheet ??= UndergroundGearSettingsSheet ? new UndergroundGearSettingsSheet({ document: this.document }) : null);
  }

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundGearSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "gear"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 550,
    },
    actions: {
      openSettings: UndergroundGearSheet.settingsHandler,
      effectToggle: UndergroundArchetypeSheet.effectHandler,
      effectCreate: UndergroundArchetypeSheet.effectHandler,
      effectEdit: UndergroundArchetypeSheet.effectHandler,
      effectDelete: UndergroundArchetypeSheet.effectHandler,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/gear/header.hbs",
    },
    tabs: {
      template: "templates/generic/tab-navigation.hbs",
    },
    details: {
      template: "systems/underground/templates/item/details.hbs",
      scrollable: [".wrapper"],
    },
    effects: {
      template: "systems/underground/templates/effects.hbs",
      scrollable: [".wrapper"],
    },
  }

  static TABS = {
    primary: {
      tabs: [{ id: "details" }, { id: "effects" }],
      labelPrefix: "UNDERGROUND.Tab",
      initial: "details",
    },
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    return context;
  }

  async _preparePartContext(partId, context) {
    context.tab = context.tabs[partId];
    
    return context;
  }
}

export class UndergroundAmmoSheet extends UndergroundItemSheet {

  get settingSheet() {
    return (this._settingSheet ??= UndergroundAmmoSettingsSheet ? new UndergroundAmmoSettingsSheet({ document: this.document }) : null);
  }

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "ammo"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 480,
    },
    actions: {
      openSettings: UndergroundAmmoSheet.settingsHandler,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/ammo/header.hbs",
    },
    details: {
      template: "systems/underground/templates/item/ammo/details.hbs",
      scrollable: [".wrapper"],
    },
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    return context;
  }
}

export class UndergroundComputerSheet extends UndergroundItemSheet {

  get settingSheet() {
    return (this._settingSheet ??= UndergroundComputerSettingsSheet ? new UndergroundComputerSettingsSheet({ document: this.document }) : null);
  }

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundComputerSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "computer"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: "auto",
    },
    actions: {
      openSettings: UndergroundComputerSheet.settingsHandler,
      create: UndergroundComputerSheet.createHandler,
      edit: UndergroundComputerSheet.editHandler,
      delete: UndergroundComputerSheet.deleteHandler,
      activate: UndergroundComputerSheet.activateHandler,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/computer/header.hbs",
    },
    details: {
      template: "systems/underground/templates/item/computer/details.hbs",
      scrollable: [".wrapper"],
    },
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    let actor = this.item?.actor;
    if (actor) {
      context.programs = actor.items.filter((i) => i.type === "program");
      context.programs = context.programs.sort((a,b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
    }

    return context;
  }

  static async createHandler(event, target) {
    event.stopPropagation();
    let created = this.item.system.programs;
    if (created.filter((i) => i.id === target.dataset.itemId).length !== 0) return;
    created.push({id: target.dataset.itemId, active: false});
    await this.document.update({"system.programs": created});
  }

  static editHandler(event, target) {
    event.stopPropagation();
    const item = this.item.actor?.items.get(target.dataset.itemId);
    if (!item) return;
    return item.sheet.render(true);
  }

  static async deleteHandler(event, target) {
    event.stopPropagation();
    let deleted = this.item.system.programs.filter((i) => i.id !== target.dataset.itemId);
    await this.document.update({"system.programs": deleted});
  }

  static async activateHandler(event, target) {
    event.stopPropagation();
    const activate = this.item.system.programs.map(
      (i) => i.id === target.dataset.itemId ? {...i, active: !i.active} : i
    );
    await this.document.update({"system.programs": activate});
  }
}

export class UndergroundProgramSheet extends UndergroundItemSheet {

  get settingSheet() {
    return (this._settingSheet ??= UndergroundProgramSettingsSheet ? new UndergroundProgramSettingsSheet({ document: this.document }) : null);
  }

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundProgramSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "item", "program"],
    window: {
      resizable: true
    },
    position: {
      width: 550,
      height: 550,
    },
    actions: {
      openSettings: UndergroundProgramSheet.settingsHandler,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    header: {
      template: "systems/underground/templates/item/program/header.hbs",
    },
    details: {
      template: "systems/underground/templates/item/details.hbs",
      scrollable: [".wrapper"],
    },
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    return context;
  }
}

class UndergroundFirmSettingsSheet extends UndergroundItemSheet {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "firm", "settings"],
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
      scrollable: [".wrapper"],
    }
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    if (itemData.system.decorations) {
      context.decorations = await fromUuid(itemData.system.decorations);
    }

    return context;
  }

  static async createHandler(event, target) {
    let created = this.item.system.ranks;
    created.push({name: "", badge: ""});
    await this.document.update({"system.ranks": created});
  }

  static async deleteHandler(event, target) {
    let deleted = this.item.system.ranks;
    deleted.splice(target.dataset.itemId, 1);
    await this.document.update({"system.ranks": deleted});
  }

  static async rollTableHandler(event, target) {
    const rollTable = await fromUuid(target.dataset.uuid);
    return rollTable.sheet.render(true);
  }

  async _onDrop(event) {
    const data = foundry.applications.ux.TextEditor.getDragEventData(event);

    switch (data.type) {
        case "Effect":
          this._onDropEffect(event, data);
          break;
        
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

class UndergroundSkillSettingsSheet extends UndergroundItemSheet {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "skill", "settings"],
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
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    form: {
      template: "systems/underground/templates/item/skill/settings.hbs",
      scrollable: [".wrapper"],
    }
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    return context;
  }

  static async createHandler(event, target) {
    let created = this.item.system.specialties;
    created.push({name: "", unskilled: false, specialized: false});
    await this.document.update({"system.specialties": created});
  }

  static async deleteHandler(event, target) {
    let deleted = this.item.system.specialties;
    deleted.splice(target.dataset.itemId, 1);
    await this.document.update({"system.specialties": deleted});
  }
}

class UndergroundEnhancementSettingsSheet extends UndergroundItemSheet {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "enhancement", "settings"],
    window: {
      framed: true,
      icon: "fa-solid fa-wrench",
    },
    position: {
      width: 500,
      height: 600,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    form: {
      template: "systems/underground/templates/item/enhancement/settings.hbs"
    }
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    context.effectList = {"": ""};
    for (const effect of this.item.effects) {
      context.effectList[effect._id] = effect.name;
    }

    return context;
  }
}

class UndergroundWeaponSettingsSheet extends UndergroundItemSheet {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "weapon", "settings"],
    window: {
      framed: true,
      icon: "fa-solid fa-wrench",
    },
    position: {
      width: 500,
      height: 470,
    },
    actions: {
      create: UndergroundWeaponSettingsSheet.createHandler,
      delete: UndergroundWeaponSettingsSheet.deleteHandler,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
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
      scrollable: [".wrapper"],
    },
    secondary: {
      template: "systems/underground/templates/item/weapon/settings_secondary.hbs",
      scrollable: [".wrapper"],
    },
  }

  static TABS = {
    primary: {
      tabs: [{ id: "main" }, { id: "secondary" }],
      labelPrefix: "UNDERGROUND.Tab",
      initial: "main",
    },
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    let skills = {
      "": "",
      "Dexterity": "UNDERGROUND.Attribute.Dexterity.long",
      "Accuracy": "Accuracy",
    };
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

    return context;
  }

  async _preparePartContext(partId, context) {
    context.tab = context.tabs[partId];
    
    return context;
  }

  static async createHandler(event, target) {
    let created = this.item.system.secondary;
    created.push({name: ""});
    await this.document.update({"system.secondary": created});
  }

  static async deleteHandler(event, target) {
    let deleted = this.item.system.secondary;
    deleted.splice(target.dataset.itemId, 1);
    await this.document.update({"system.secondary": deleted});
  }
}

class UndergroundArmorSettingsSheet extends UndergroundItemSheet {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "amor", "settings"],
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
      template: "systems/underground/templates/item/armor/settings.hbs",
    },
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    return context;
  }
}

class UndergroundGearSettingsSheet extends UndergroundItemSheet {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "gear", "settings"],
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
      template: "systems/underground/templates/item/gear/settings.hbs",
    },
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    return context;
  }
}

class UndergroundAmmoSettingsSheet extends UndergroundItemSheet {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "ammo", "settings"],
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
      template: "systems/underground/templates/item/ammo/settings.hbs",
    },
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    return context;
  }
}

class UndergroundComputerSettingsSheet extends UndergroundItemSheet {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "computer", "settings"],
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
      template: "systems/underground/templates/item/computer/settings.hbs",
    },
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    return context;
  }
}

class UndergroundProgramSettingsSheet extends UndergroundItemSheet {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundItemSheet.itemFormHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "program", "settings"],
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
      template: "systems/underground/templates/item/program/settings.hbs",
    },
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const itemData = this.document.toObject(false);

    return context;
  }
}