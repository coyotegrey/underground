import { GunsmithDataModel } from "./data-models.mjs";
import {
  getRangeDataFromLine, getRangeLineFromData, addRangeLines, getDamageDataFromLine
} from "./utils.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { AbstractSidebarTab } = foundry.applications.sidebar;

export class UndergroundSidebar extends foundry.applications.sidebar.Sidebar {
  static buildTabs() {
    const { settings, ...tabs } = super.TABS;
    return {
      ...tabs,
      undergroundMenu: {
          tooltip: "Underground Menu",
          icon: "fa-solid fa-luchador-mask",
          gmOnly: false,
      },
      settings
    };
  }

  static TABS = UndergroundSidebar.buildTabs();
}

export class UndergroundMenu extends HandlebarsApplicationMixin(AbstractSidebarTab) {
  static DEFAULT_OPTIONS = {
    classes: ["underground", "directory"],
    window: {
        title: "Underground Menu"
    },
    actions: {
      benchmarks: UndergroundMenu.benchmarksHandler,
      gunsmith: UndergroundMenu.gunsmithHandler,
    }
  };

  static tabName = "undergroundMenu";

  static PARTS = {
    main: { template: "systems/underground/templates/sidebar/main.hbs" }
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.config = CONFIG.UNDERGROUND;

    return context;
  }

  static async benchmarksHandler(event, target) {
    event.stopPropagation();
    const sheet = new UndergroundBenchmarksSheet();
    await sheet.render({ force: true });
  }

  static async gunsmithHandler(event, target) {
    event.stopPropagation();
    const sheet = new UndergroundGunsmithSheet();
    await sheet.render({ force: true });
  }
}

class UndergroundBenchmarksSheet extends HandlebarsApplicationMixin(ApplicationV2) {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {},
    classes: ["underground", "sheet", "settings", "benchmarks"],
    window: {
      framed: true,
      icon: "fa-solid fa-table",
    },
    position: {
      width: 700,
      height: 700,
    },
  }

  static PARTS = {
    form: {
      template: "systems/underground/templates/sidebar/benchmarks.hbs"
    }
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.config = CONFIG.UNDERGROUND;

    context.benchmarks = Object.fromEntries(
      Object.entries(CONFIG.UNDERGROUND.benchmarks).map(
        ([k, v]) => [`${k} `, v]
      ).sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
    );

    return context;
  }
}

class UndergroundGunsmithSheet extends HandlebarsApplicationMixin(ApplicationV2) {

  static DEFAULT_OPTIONS = {
    tag: "form",
    form: {
      handler: UndergroundGunsmithSheet.formHandler,
      submitOnChange: true,
      closeOnSubmit: false
    },
    classes: ["underground", "sheet", "settings", "gunsmith"],
    window: {
      framed: true,
      title: "UNDERGROUND.UI.DesignCustomFirearm",
      icon: "fa-solid fa-gun",
    },
    position: {
      width: 500,
      height: "auto",
    },
    actions: {
      create: UndergroundGunsmithSheet.createHandler,
      secondary: UndergroundGunsmithSheet.secondaryHandler,
      delete: UndergroundGunsmithSheet.deleteHandler,
    },
    dragDrop: [{ dragSelector: "[draggable]", dropSelector: null }],
  }

  static PARTS = {
    form: {
      template: "systems/underground/templates/sidebar/gunsmith.hbs",
      scrollable: [".wrapper"],
    },
  }

  static TABS = {
    primary: {
      tabs: [{ id: "primary" }],
      labelPrefix: "UNDERGROUND.Tab",
      initial: "primary",
    },
  };

  _getTabsConfig(group) {
    const tabs = foundry.utils.deepClone(super._getTabsConfig(group));

    this.document.secondary.forEach((e, i) => {
      tabs.tabs.push({ id: `secondary_${i}`, label: e.name, group: "primary"});
    });

    return tabs;
  }

  document = new GunsmithDataModel();

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.config = CONFIG.UNDERGROUND;

    _prepareDerivedData(this.document, this.document.type);
    this.document.totalCost = this.document.cost;

    this.document.secondary.forEach((e, i) => {
      _prepareDerivedData(this.document.secondary[i], this.document.type);
      this.document.totalCost += this.document.secondary[i].cost;
    });

    context.system = this.document;
    context.systemFields = this.document.schema.fields;

    return context;

    function _prepareDerivedData(target, type) {
      if (!(target.armament in CONFIG.UNDERGROUND.customFirearmStats[type])) {
        target.armament = Object.keys(CONFIG.UNDERGROUND.customFirearmStats[type])[0];
      }

      const stats = CONFIG.UNDERGROUND.customFirearmStats[type][target.armament];
      if (stats) {
        target = foundry.utils.mergeObject(target, stats);
        target.accuracy += type === "handgun" ? -3 : -1;

        if (target.magazineLoad) {
          target.ammo = CONFIG.UNDERGROUND.magazineLoadAmmo[target.magazineLoad][target.armament];
          if (type === "handgun")
            target.ammo = parseInt(target.ammo / 2);
          target.cost += CONFIG.UNDERGROUND.magazineLoad[target.magazineLoad].cost;

          if (target.magazineLoad === "revolver") {
            const range = getRangeDataFromLine(target.range);
            range.medium += -1;
            range.long += -1;
            target.range = getRangeLineFromData(range);
          } else if (target.magazineLoad === "box") {
            target.strength += 1;
          } else if (target.magazineLoad === "belt") {
            target.strength += 2;
          }
        }

        if (target.rate) {
          target.accuracy += CONFIG.UNDERGROUND.weaponRatesCustom[target.rate].accuracy;
          target.strength += CONFIG.UNDERGROUND.customLargeArmament.includes(target.armament) ?
            CONFIG.UNDERGROUND.weaponRatesCustom[target.rate].strength :
            CONFIG.UNDERGROUND.weaponRatesCustom[target.rate].strengthLarge;
          const range = CONFIG.UNDERGROUND.customLargeArmament.includes(target.armament) ?
            CONFIG.UNDERGROUND.weaponRatesCustom[target.rate].range :
            CONFIG.UNDERGROUND.weaponRatesCustom[target.rate].rangeLarge;
          target.range = addRangeLines(target.range, range);
          target.cost += CONFIG.UNDERGROUND.weaponRatesCustom[target.rate].cost;
        }

        if (!["FT", "Taser", "GL"].includes(target.armament)) {
          target.accessories.forEach((k) => {
            target.accuracy += type === "handgun" ?
              CONFIG.UNDERGROUND.customAccessories[k].accuracy :
              CONFIG.UNDERGROUND.customAccessories[k].longArmAccuracy;
            target.penetration += CONFIG.UNDERGROUND.customAccessories[k].penetration;
            target.range = addRangeLines(target.range, CONFIG.UNDERGROUND.customAccessories[k].range);;
            target.strength += CONFIG.UNDERGROUND.customAccessories[k].strength;
            target.cost += CONFIG.UNDERGROUND.customAccessories[k].cost;
          });
        }

        if (target.linked > 1) {
          target.accuracy += target.linked - 1;
          target.penetration += target.linked - 1;
          target.strength += (target.linked - 1) * 2;
          target.cost = target.cost * target.linked;
        }
      }
    }
  }

  async _preparePartContext(partId, context) {
    context.tab = context.tabs[partId];
    
    return context;
  }

  static async createHandler(event, target) {
    event.stopPropagation();
    
    let itemData = _getItemData(this.document, this.document.type);
    itemData = {
      name: this.document.name,
      type: "weapon",
      system: {
        ...itemData,
        cost: this.document.totalCost,
        availability: "d",
        secondary: [],
      },
    };

    itemData.system.description = _getDescription(this.document, this.document.type);

    this.document.secondary.forEach((e, i) => {
      let secondaryData = _getItemData(e, this.document.type);
      secondaryData.name = e.name;
      itemData.system.secondary.push(secondaryData);

      itemData.system.description = `${itemData.system.description}${_getDescription(e, this.document.type)}`;
    });

    const item = await Item.create(itemData);
    await item.sheet.render(true);
    await this.close();

    function _getItemData(source, type) {
      let itemData = {
        weaponType: "ranged",
        skill: "Pistol",
        "accuracy.base": source.accuracy,
        "penetration.base": source.penetration,
        range: getRangeDataFromLine(source.range),
        recoil: true,
        "ammo.type": source.armament,
        "ammo.value": source.ammo,
        "ammo.max": source.ammo,
        rate: source.rate,
        strength: source.strength,
        resilience: 13,
      };

      if (source.armament === "FT") {
        itemData["ammo.value"] = 4;
        itemData["ammo.max"] = 4;
      } else if (source.armament === "Taser") {
        itemData["ammo.value"] = 1;
        itemData["ammo.max"] = 1;
      }
      if (source.armament !== "Taser") {
        itemData.damage = getDamageDataFromLine(source.damage);
      }

      if (["FT", "GL"].includes(source.armament) || ["1/4", "1/5"].includes(source.rate)) {
        itemData.skill = "Heavy Weapons";
      } else if (type === "longArm") {
        itemData.skill = "Rifle / SMG";
        itemData.resilience = 14;
      }
      return itemData;
    }

    function _getDescription(source, type) {
      const typeLabel = game.i18n.localize(CONFIG.UNDERGROUND.customWeaponTypes[type]);
      const magazineLoadLabel = game.i18n.localize(CONFIG.UNDERGROUND.magazineLoadConfigs[source.magazineLoad]);
      const linkLabel = source.linked > 1 ? 
        game.i18n.format("UNDERGROUND.UI.LinkedLabel", { linked: source.linked }) : "";
      let description = `<h4>${source.armament} ${typeLabel} ${magazineLoadLabel} ${linkLabel}</h4>`;

      if (["FT", "Taser", "GL"].includes(source.armament)) return description;

      source.accessories.forEach((k) => {
        const aName = game.i18n.localize(CONFIG.UNDERGROUND.customAccessories[k].long);
        const aNote = CONFIG.UNDERGROUND.customAccessories[k].note;
        description = `${description}<p>${aName}`;
        description = aNote ? `${description}: ${aNote}</p>` : `${description}</p>`;
      });

      return description;
    }
  }

  static async secondaryHandler(event, target) {
    event.stopPropagation();

    this.document.secondary.push({
      name: "Secondary",
      magazineLoad: "revolver",
      accessories: [],
    });
    this.render(true);
  }

  static async deleteHandler(event, target) {
    event.stopPropagation();

    this.document.secondary.splice(target.dataset.itemId, 1);
    this.render(true);
  }

  static async formHandler(event, form, formData) {
    const data = formData.object;
    const fields = ["name", "type", "armament", "magazineLoad", "rate", "accessories", "linked"];
    fields.forEach((k) => {
      if (data[`system.${k}`]) {
        this.document[k] = data[`system.${k}`];
      }
    });

    this.document.secondary.forEach((e, i) => {
      fields.forEach((k) => {
        if (this.document.secondary.length > 1) {
          if (data[`system.secondary.element.${k}`][i]) {
            e[k] =  data[`system.secondary.element.${k}`][i];
          }
        } else {
          if (data[`system.secondary.element.${k}`]) {
            e[k] =  data[`system.secondary.element.${k}`];
          }
        }
      });
    });

    this.render(true);
  }
}