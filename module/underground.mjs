import { UndergroundActor, UndergroundItem } from "./documents.mjs";
import { UndergroundToken } from "./ui.mjs";
import { UndergroundCharacterSheet, UndergroundNPCSheet } from "./actor-sheet.mjs";
import { 
  UndergroundArchetypeSheet, UndergroundFirmSheet, UndergroundUnitSheet, UndergroundTraitSheet,
  UndergroundSkillSheet, UndergroundEnhancementSheet, UndergroundGearSheet, UndergroundWeaponSheet,
  UndergroundArmorSheet, UndergroundAmmoSheet
} from "./item-sheet.mjs";
import { 
  CharacterDataModel, NPCDataModel, FirmDataModel, UnitDataModel, ArchetypeDataModel, 
  TraitDataModel, SkillDataModel, EnhancementDataModel, GearDataModel, WeaponDataModel,
  ArmorDataModel, AmmoDataModel
} from "./data-models.mjs";
import { UndergroundChatLog, UndergroundChatMessage } from "./chat.mjs";
import { UndergroundRuler, UndergroundTokenRuler } from "./grid.mjs";
import { UNDERGROUND } from "./config.mjs";

Hooks.once("init", () => {
  // Add custom constants for configuration.
  CONFIG.UNDERGROUND = UNDERGROUND;
  // CONFIG.debug.hooks = true;

  /**
   * Set an initiative formula for the system
   * @type {String}
   */
  CONFIG.Combat.initiative = {
    formula: '1d10 + @combat.initiative.total + (@attributes.speed.total / 10) + (@attributes.dexterity.total / 100) + (@attributes.intellect.total / 1000)',
    decimals: 3,
  };

  // Configure custom Document implementations.
  CONFIG.Actor.documentClass = UndergroundActor;
  CONFIG.Item.documentClass = UndergroundItem;
  CONFIG.Token.objectClass = UndergroundToken;

  // Register sheet application classes
  foundry.documents.collections.Actors.registerSheet("underground", UndergroundCharacterSheet, {
    label: "Character",
    types: ["character"],
    makeDefault: true,
  });
  foundry.documents.collections.Actors.registerSheet("underground", UndergroundNPCSheet, {
    label: "NPC",
    types: ["npc"],
    makeDefault: true,
  });
  foundry.documents.collections.Items.registerSheet("underground", UndergroundArchetypeSheet, {
    label: "Archetype",
    types: ["archetype"],
    makeDefault: true,
  });
  foundry.documents.collections.Items.registerSheet("underground", UndergroundFirmSheet, {
    label: "Firm",
    types: ["firm"],
    makeDefault: true,
  });
  foundry.documents.collections.Items.registerSheet("underground", UndergroundUnitSheet, {
    label: "Unit",
    types: ["unit"],
    makeDefault: true,
  });
  foundry.documents.collections.Items.registerSheet("underground", UndergroundTraitSheet, {
    label: "Trait",
    types: ["trait"],
    makeDefault: true,
  });
  foundry.documents.collections.Items.registerSheet("underground", UndergroundSkillSheet, {
    label: "Skill",
    types: ["skill"],
    makeDefault: true,
  });
  foundry.documents.collections.Items.registerSheet("underground", UndergroundEnhancementSheet, {
    label: "Enhancement",
    types: ["enhancement"],
    makeDefault: true,
  });
  foundry.documents.collections.Items.registerSheet("underground", UndergroundGearSheet, {
    label: "Gear",
    types: ["gear"],
    makeDefault: true,
  });
  foundry.documents.collections.Items.registerSheet("underground", UndergroundWeaponSheet, {
    label: "Weapon",
    types: ["weapon"],
    makeDefault: true,
  });
  foundry.documents.collections.Items.registerSheet("underground", UndergroundArmorSheet, {
    label: "Armor",
    types: ["armor"],
    makeDefault: true,
  });
  foundry.documents.collections.Items.registerSheet("underground", UndergroundAmmoSheet, {
    label: "Ammo",
    types: ["ammo"],
    makeDefault: true,
  });

  // Register system settings
  game.settings.register("underground", "highStrWeapons", {
    name: "UNDERGROUND.Settings.HighStrWeapons.Name",
    hint: "UNDERGROUND.Settings.HighStrWeapons.Hint",
    default: true,
    type: Boolean,
    scope: "world",
    config: true,
  });
  game.settings.register("underground", "firmsCompendium", {
    name: "UNDERGROUND.Settings.FirmsPack.Name",
    hint: "UNDERGROUND.Settings.FirmsPack.Hint",
    default: "underground.firms",
    type: String,
    scope: "world",
    config: true,
  });
  game.settings.register("underground", "defaultSkills", {
    name: "UNDERGROUND.Settings.DefaultSkills.Name",
    hint: "UNDERGROUND.Settings.DefaultSkills.Hint",
    default: "Acrobatics, Administration, Artist, Business, Charm, Computer Science, "
      +"Detective, Genetic Engineering, Gun Combat, Intimidation/Interrogation, Invention/Repair, "
      +"Languages, Leadership, Martial Arts, Medicine, Military Science, Psychology, Science, "
      +"Social Science, Streetwise, Thief, Vehicles, Weaponry",
    scope: "world",
    type: String,
    config: true,
  });
  game.settings.register("underground", "skillsCompendium", {
    name: "UNDERGROUND.Settings.SkillsPack.Name",
    hint: "UNDERGROUND.Settings.SkillsPack.Hint",
    default: "underground.skills",
    type: String,
    scope: "world",
    config: true,
  });
  game.settings.register("underground", "martialArtsSkill", {
    name: "UNDERGROUND.Settings.MartialArtsSkill.Name",
    hint: "UNDERGROUND.Settings.MartialArtsSkill.Hint",
    default: "Martial Arts",
    type: String,
    scope: "world",
    config: true,
  });
  game.settings.register("underground", "tablesCompendium", {
    name: "UNDERGROUND.Settings.TablesPack.Name",
    hint: "UNDERGROUND.Settings.TablesPack.Hint",
    default: "underground.tables",
    type: String,
    scope: "world",
    config: true,
  });

  // Configure System Data Models.
  CONFIG.Actor.dataModels = {
    character: CharacterDataModel,
    npc: NPCDataModel,
  };
  CONFIG.Item.dataModels = {
    firm: FirmDataModel,
    unit: UnitDataModel,
    archetype: ArchetypeDataModel,
    trait: TraitDataModel,
    skill: SkillDataModel,
    enhancement: EnhancementDataModel,
    gear: GearDataModel,
    weapon: WeaponDataModel,
    armor: ArmorDataModel,
    ammo: AmmoDataModel,
  };

  // Configure trackable attributes.
  CONFIG.Actor.trackableAttributes = {
    character: {
      bar: ["resources.stress", "resources.woundLevel"],
      value: ["karma"]
    }
  };

  CONFIG.ui.chat = UndergroundChatLog;
  CONFIG.ChatMessage.documentClass = UndergroundChatMessage;
  CONFIG.Canvas.rulerClass = UndergroundRuler;
  CONFIG.Token.rulerClass = UndergroundTokenRuler;

  CONFIG.statusEffects = [
    {
      id: "dead",
      name: "UNDERGROUND.Effects.Dead",
      img: "icons/svg/skull.svg",
    },
    {
      id: "evading",
      name: "UNDERGROUND.Effects.Evading",
      img: "icons/svg/jump.svg",
      changes: [
        {
          key: "system.combat.evasion",
          mode: CONST.ACTIVE_EFFECT_MODES.ADD,
          value: "3"
        }
      ]
    },
    {
      id: "recoil",
      name: "UNDERGROUND.Effects.Recoil",
      img: "icons/svg/downgrade.svg",
      changes: [
        {
          key: "system.combat.recoil",
          mode: CONST.ACTIVE_EFFECT_MODES.ADD,
          value: "2"
        }
      ]
    },
    {
      id: "stunned",
      name: "UNDERGROUND.Effects.Stunned",
      img: "icons/svg/daze.svg",
    },
    {
      id: "unconscious",
      name: "UNDERGROUND.Effects.Unconscious",
      img: "icons/svg/unconscious.svg",
    },
    {
      id: "invisible",
      name: "UNDERGROUND.Effects.Invisible",
      img: "icons/svg/invisible.svg",
      changes: [
        {
          key: "system.combat.visibility",
          mode: CONST.ACTIVE_EFFECT_MODES.ADD,
          value: "3"
        }
      ]
    },
  ];

  // Preload Handlebars helpers & partials
  registerHandlebarsHelpers();
  preloadHandlebarsTemplates();
});

Hooks.once("ready", () => {
  UndergroundChatLog.updateChatTargets();
});

Hooks.on("renderGamePause", (app, html) => {
  if ( Hooks.events.renderGamePause.length > 1 ) return;
  // html.classList.add("dnd5e2");
  // const container = document.createElement("div");
  // container.classList.add("flexcol");
  // container.append(...html.children);
  // html.append(container);
  const img = html.querySelector("img");
  img.src = "systems/underground/assets/icons/peace.svg";
  // img.className = "";
});

["combatStart","combatRound","deleteCombat"].forEach((h) => {
  Hooks.on(h, (combat, data) => {
    for (const combatant of combat.turns) {
      for (const item of combatant.actor.items) {
        if (item.system.onCombatRound) {
          item.system.onCombatRound(combat, data);
        }
      }
    }
  });
});

Hooks.on("controlToken", (_token, active) => {
  UndergroundChatLog.updateChatTargets(active);
});
Hooks.on("targetToken", (user, _token, active) => {
  if (user._id === game.user._id) {
    UndergroundChatLog.updateChatTargets(active);
  }
});

function registerHandlebarsHelpers() {
  Handlebars.registerHelper("or", function(first, second) {
    return first || second;
  });
  Handlebars.registerHelper("cost", function(text) {
    const formatted = Handlebars.escapeExpression(text).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const result = `\$${formatted}`;
    return new Handlebars.SafeString(result);
  });
  Handlebars.registerHelper("modifier", function(number) {
    const result = Math.sign(number) === -1 ? `- ${Math.abs(number)}` : `+ ${number}`;
    return new Handlebars.SafeString(result);
  });
  Handlebars.registerHelper("lower", function(text) {
    return new Handlebars.SafeString(text.toString().toLowerCase());
  });
  Handlebars.registerHelper("add", function(text, value) {
    const result = (parseInt(text) || 0) + (parseInt(value) || 0);
    return new Handlebars.SafeString(result.toString());
  });
  Handlebars.registerHelper("notNone", function(text) {
    return text && text !== "None";
  });
  Handlebars.registerHelper("equal", function(text, value) {
    return text === value;
  });
  Handlebars.registerHelper("greater", function(text, value) {
    return (parseInt(text) || 0) > (parseInt(value) || 0);
  });
  Handlebars.registerHelper("less", function(text, value) {
    return (parseInt(text) || 0) < (parseInt(value) || 0);
  });
  Handlebars.registerHelper("attributeTooltip", function(name, values) {
    let tooltip = `<div><div class='label'>${name}</div><div class='att-grid'>`;
    let total = 0;
    let totalLabel = game.i18n.localize("Total");
    let first = true;
    for (const [k, v] of Object.entries(values)) {
      const add = parseInt(v) || 0;
      const plus = first || Math.sign(add) === -1 ? "" : "+";
      total += add;
      tooltip += `<div>${plus}${add}</div><div>${k}</div>`;
      first = false;
    }
    tooltip += `<div>${total}</div><div>${totalLabel}</div></div></div>`;
    return tooltip;
  });
  Handlebars.registerHelper("damageGrade", function(damage, grade) {
    const damages = damage.split("/");
    const grades = {
      D: 0,
      C: 1,
      B: 2,
      A: 3,
    }
    return damages[grades[grade]];
  });
  Handlebars.registerHelper("arrayFields", function(arrayName, field, index, ignore) {
    const html = UndergroundUtils.formatArrayFields(arrayName, field, index, ignore);
    return html;
  });
  Handlebars.registerHelper("multiple", function(text) {
    const value = parseInt(text) || 0;
    let multiple = "";
    for (const [k,v] of Object.entries(CONFIG.UNDERGROUND.multiples)) {
      const key = parseInt(k);
      if (value >= key) multiple = v;
    }
    return multiple;
  });
}

async function preloadHandlebarsTemplates() {
  const partials = [
    "systems/underground/templates/chat/parts/penetration.hbs",
  ];

  const paths = {};
  for ( const path of partials ) {
    paths[path.replace(".hbs", ".html")] = path;
    paths[`underground.${path.split("/").pop().replace(".hbs", "")}`] = path;
  }

  return foundry.applications.handlebars.loadTemplates(paths);
}

// Example: "system.secondary." @index ".range.short"
class UndergroundUtils {
  static formatArrayFields(arrayName, field, index, ignore, path = "") {
    let html = "";
    for (const [k,v] of Object.entries(field)) {
      const fieldPath = `${path}.${k}`;
      if (ignore.includes(fieldPath)) continue;
      if (v && typeof v === "object") {
        html += UndergroundUtils.formatArrayFields(arrayName, v, index, ignore, fieldPath);
      } else if (v) {
        html += `<input type="hidden" name="system.${arrayName}.${index}${fieldPath}" value="${v}" />`;
      }
    }
    return html;
  }
}
