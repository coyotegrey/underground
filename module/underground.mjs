import { UndergroundActor, UndergroundItem } from "./documents.mjs";
import { UndergroundCharacterSheet } from "./actor-sheet.js";
import { 
  UndergroundArchetypeSheet, UndergroundFirmSheet, UndergroundUnitSheet, UndergroundTraitSheet,
  UndergroundSkillSheet, UndergroundEnhancementSheet, UndergroundGearSheet, UndergroundWeaponSheet,
  UndergroundArmorSheet
} from "./item-sheet.js";
import { 
  CharacterDataModel, NPCDataModel, FirmDataModel, UnitDataModel, ArchetypeDataModel, 
  TraitDataModel, SkillDataModel, EnhancementDataModel, GearDataModel, WeaponDataModel,
  ArmorDataModel 
} from "./data-models.mjs";
import { UndergroundChatLog, UndergroundChatMessage } from "./chat.mjs";
import { UNDERGROUND } from "./config.mjs";

Hooks.once("init", () => {
  // Add custom constants for configuration.
  CONFIG.UNDERGROUND = UNDERGROUND;

  // Configure custom Document implementations.
  CONFIG.Actor.documentClass = UndergroundActor;
  CONFIG.Item.documentClass = UndergroundItem;

  // Register sheet application classes
  foundry.documents.collections.Actors.registerSheet("underground", UndergroundCharacterSheet, {
    label: "Character",
    types: ["character"],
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

  // Register system settings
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
  };

  // Configure trackable attributes.
  CONFIG.Actor.trackableAttributes = {
    character: {
      bar: ["resources.stress"],
      value: ["karma"]
    }
  };

  CONFIG.ui.chat = UndergroundChatLog;
  CONFIG.ChatMessage.documentClass = UndergroundChatMessage;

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
          key: "system.combat.difficulty",
          mode: CONST.ACTIVE_EFFECT_MODES.ADD,
          value: "3"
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
  ];

  Handlebars.registerHelper("cost", function(text) {
    const formatted = Handlebars.escapeExpression(text).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const result = `\$${formatted}`;
    return new Handlebars.SafeString(result);
  });
  Handlebars.registerHelper("lower", function(text) {
    return new Handlebars.SafeString(text.toString().toLowerCase());
  });
  Handlebars.registerHelper("add", function(text, value) {
    const result = (parseInt(text) || 0) + (parseInt(value) || 0);
    return new Handlebars.SafeString(result.toString());
  });
});
