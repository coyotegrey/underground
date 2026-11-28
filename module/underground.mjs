import { UndergroundActor, UndergroundItem } from "./documents.mjs";
import { UndergroundToken } from "./token.mjs";
import {
  UndergroundCharacterSheet, UndergroundNPCSheet
} from "./actor-sheet.mjs";
import { 
  UndergroundArchetypeSheet, UndergroundFirmSheet, UndergroundUnitSheet, UndergroundTraitSheet,
  UndergroundSkillSheet, UndergroundEnhancementSheet, UndergroundWeaponSheet,
  UndergroundArmorSheet, UndergroundAmmoSheet, UndergroundGearSheet, UndergroundComputerSheet,
  UndergroundProgramSheet
} from "./item-sheet.mjs";
import { 
  CharacterDataModel, NPCDataModel, FirmDataModel, UnitDataModel, ArchetypeDataModel, 
  TraitDataModel, SkillDataModel, EnhancementDataModel, GearDataModel, WeaponDataModel,
  ArmorDataModel, AmmoDataModel, ComputerDataModel, ProgramDataModel
} from "./data-models.mjs";
import { UndergroundChatLog, UndergroundChatMessage } from "./chat.mjs";
import { UndergroundRolls } from "./rolls.mjs";
import { UndergroundCombat } from "./combat.mjs";
import { UndergroundSidebar, UndergroundMenu } from "./sidebar.mjs";
import { createMacro, itemMacroHandler } from "./macros.mjs";
import { UndergroundRegion, UndergroundRuler, UndergroundTokenRuler } from "./grid.mjs";
import { UNDERGROUND } from "./config.mjs";
import { registerHandlebarsHelpers, preloadHandlebarsTemplates } from "./handlebars.mjs";

Hooks.once("init", () => {
  console.log(` ____ ___           .___                                                 .___
|    |   \\____    __| _/___________  ___________  ____  __ __  ____    __| _/
|    |   /    \\  / __ |/ __ \\_  __ \\/ ___\\_  __ \\/  _ \\|  |  \\/    \\  / __ | 
|    |  /   |  \\/ /_/ \\  ___/|  | \\/ /_/  >  | \\(  <_> )  |  /   |  \\/ /_/ | 
|______/|___|  /\\____ |\\___  >__|  \\___  /|__|   \\____/|____/|___|  /\\____ | 
             \\/      \\/    \\/     /_____/                         \\/      \\/ `);

  // Add custom constants for configuration.
  CONFIG.UNDERGROUND = UNDERGROUND;
  game.underground = {
    itemMacroHandler
  };
  // CONFIG.debug.hooks = true;

  /**
   * Set an initiative formula for the system
   * @type {String}
   */
  CONFIG.Combat.initiative = {
    formula: '1d10 + @combat.initiative.total',
    decimals: 3,
  };

  // Configure custom Document implementations.
  CONFIG.Actor.documentClass = UndergroundActor;
  CONFIG.Item.documentClass = UndergroundItem;
  CONFIG.ChatMessage.documentClass = UndergroundChatMessage;
  CONFIG.Combat.documentClass = UndergroundCombat;
  CONFIG.Region.objectClass = UndergroundRegion;
  CONFIG.Canvas.rulerClass = UndergroundRuler;
  CONFIG.Token.objectClass = UndergroundToken;
  CONFIG.Token.rulerClass = UndergroundTokenRuler;
  CONFIG.ui.chat = UndergroundChatLog;
  CONFIG.ui.sidebar = UndergroundSidebar;
  CONFIG.ui.undergroundMenu = UndergroundMenu;

  // Register sheet application classes
  foundry.documents.collections.Actors.registerSheet("underground", UndergroundCharacterSheet, {
    label: "UNDERGROUND.UI.DefaultSheet",
    types: ["character"],
    makeDefault: true,
    themes: {
      patriot: "UNDERGROUND.UI.PatriotTheme",
      cyberpunk: "UNDERGROUND.UI.CyberpunkTheme",
      cyberpunk2: "UNDERGROUND.UI.Cyberpunk2Theme",
      underground: "UNDERGROUND.UI.UndergroundTheme",
      ami: "UNDERGROUND.UI.AmiTheme",
      twd: "UNDERGROUND.UI.TwdTheme",
      dhi: "UNDERGROUND.UI.DhiTheme",
      sgm: "UNDERGROUND.UI.SgmTheme",
      user: "UNDERGROUND.UI.UserTheme",
    },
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
  foundry.documents.collections.Items.registerSheet("underground", UndergroundComputerSheet, {
    label: "Computer",
    types: ["computer"],
    makeDefault: true,
  });
  foundry.documents.collections.Items.registerSheet("underground", UndergroundProgramSheet, {
    label: "Program",
    types: ["program"],
    makeDefault: true,
  });

  // Register system settings
  game.settings.register("underground", "rulerUnits", {
    name: "UNDERGROUND.Settings.RulerUnits.Name",
    hint: "UNDERGROUND.Settings.RulerUnits.Hint",
    default: true,
    type: Boolean,
    scope: "user",
    config: true,
    requiresReload: true,
  });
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
    requiresReload: true,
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
    requiresReload: true,
  });
  game.settings.register("underground", "martialArtsSkill", {
    name: "UNDERGROUND.Settings.MartialArtsSkill.Name",
    hint: "UNDERGROUND.Settings.MartialArtsSkill.Hint",
    default: "Martial Arts",
    type: String,
    scope: "world",
    config: true,
    requiresReload: true,
  });
  game.settings.register("underground", "tablesCompendium", {
    name: "UNDERGROUND.Settings.TablesPack.Name",
    hint: "UNDERGROUND.Settings.TablesPack.Hint",
    default: "underground.tables",
    type: String,
    scope: "world",
    config: true,
    requiresReload: true,
  });

  // Configure System Data Models.
  CONFIG.Actor.dataModels = {
    character: CharacterDataModel,
    npc: NPCDataModel,
  };
  CONFIG.Item.dataModels = {
    ammo: AmmoDataModel,
    archetype: ArchetypeDataModel,
    armor: ArmorDataModel,
    computer: ComputerDataModel,
    enhancement: EnhancementDataModel,
    firm: FirmDataModel,
    gear: GearDataModel,
    program: ProgramDataModel,
    skill: SkillDataModel,
    trait: TraitDataModel,
    unit: UnitDataModel,
    weapon: WeaponDataModel,
  };

  // Configure trackable attributes.
  CONFIG.Actor.trackableAttributes = {
    character: {
      bar: ["resources.stress", "resources.woundLevel"],
      value: ["karma"]
    }
  };

  CONFIG.statusEffects = [
    {
      id: "dead",
      name: "UNDERGROUND.ActiveEffect.Dead",
      img: "icons/svg/skull.svg",
    },
    {
      id: "evading",
      name: "UNDERGROUND.ActiveEffect.Evading",
      img: "icons/svg/jump.svg",
      changes: [
        {
          key: "system.combat.evasion",
          type: "add",
          value: "3"
        }
      ]
    },
    {
      id: "recoil",
      name: "UNDERGROUND.ActiveEffect.Recoil",
      img: "icons/svg/downgrade.svg",
      changes: [
        {
          key: "system.combat.recoil",
          type: "add",
          value: "2"
        }
      ]
    },
    {
      id: "stunned",
      name: "UNDERGROUND.ActiveEffect.Stunned",
      img: "icons/svg/daze.svg",
    },
    {
      id: "unconscious",
      name: "UNDERGROUND.ActiveEffect.Unconscious",
      img: "icons/svg/unconscious.svg",
    },
    {
      id: "invisible",
      name: "UNDERGROUND.ActiveEffect.Invisible",
      img: "icons/svg/invisible.svg",
      changes: [
        {
          key: "system.combat.visibility",
          type: "add",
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
  UndergroundRolls.updateChatTargets();
  Hooks.on("hotbarDrop", (bar, data, slot) => {
    if ( ["Item"].includes(data.type) ) {
      createMacro(data, slot);
      return false;
    }
  });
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

Hooks.on("controlToken", (_token, _active) => {
  UndergroundRolls.updateChatTargets(_active);
});
Hooks.on("targetToken", (user, _token, _targeted) => {
  if (user._id === game.user._id) {
    UndergroundRolls.updateChatTargets();
  }
});
