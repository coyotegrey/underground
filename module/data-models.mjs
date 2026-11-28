import { UNDERGROUND } from "./config.mjs";
import { getDamageLineFromRating } from "./utils.mjs";

const { 
  HTMLField, NumberField, SchemaField, StringField, BooleanField, 
  SetField, ArrayField, DocumentUUIDField 
} = foundry.data.fields;

class DamageGradeField extends StringField {
  constructor(options={}) {
    const field = new StringField({ 
        required: true, 
        blank: true, 
        choices: CONFIG.UNDERGROUND.damage,
      });
    super(field, options);
  }
}

class DamageField extends SchemaField {
  constructor(fields={}, options={}) {
    fields = {
      d: new DamageGradeField(),
      c: new DamageGradeField(),
      b: new DamageGradeField(),
      a: new DamageGradeField(),
      ...fields
    };
    super(fields, options);
  }
}

/* -------------------------------------------- */
/*  Actor Models                                */
/* -------------------------------------------- */

class ActorDataModel extends foundry.abstract.TypeDataModel {  
  static defineSchema() {
    return {
      attributes: new SchemaField({
        strength: new SchemaField({
          base: new NumberField({ required: true, integer: true, initial: 0 }),
          enhancement: new NumberField({ required: true, integer: true, initial: 0 }),
          modifier: new NumberField({ required: true, integer: true, initial: 0 }),
          total: new NumberField({ required: true, integer: true, initial: 0 }),
          cost: new NumberField({ required: true, integer: true, initial: 0 }),
        }),
        dexterity: new SchemaField({
          base: new NumberField({ required: true, integer: true, initial: 0 }),
          enhancement: new NumberField({ required: true, integer: true, initial: 0 }),
          modifier: new NumberField({ required: true, integer: true, initial: 0 }),
          total: new NumberField({ required: true, integer: true, initial: 0 }),
          cost: new NumberField({ required: true, integer: true, initial: 0 }),
        }),
        speed: new SchemaField({
          base: new NumberField({ required: true, integer: true, initial: 0 }),
          enhancement: new NumberField({ required: true, integer: true, initial: 0 }),
          modifier: new NumberField({ required: true, integer: true, initial: 0 }),
          total: new NumberField({ required: true, integer: true, initial: 0 }),
          cost: new NumberField({ required: true, integer: true, initial: 0 }),
        }),
        resilience: new SchemaField({
          base: new NumberField({ required: true, integer: true, initial: 0 }),
          enhancement: new NumberField({ required: true, integer: true, initial: 0 }),
          modifier: new NumberField({ required: true, integer: true, initial: 0 }),
          armorBonus: new NumberField({ required: true, integer: true, initial: 0 }),
          armor: new NumberField({ required: true, integer: true, initial: 0 }),
          total: new NumberField({ required: true, integer: true, initial: 0 }),
          cost: new NumberField({ required: true, integer: true, initial: 0 }),
        }),
        intellect: new SchemaField({
          base: new NumberField({ required: true, integer: true, initial: 0 }),
          enhancement: new NumberField({ required: true, integer: true, initial: 0 }),
          modifier: new NumberField({ required: true, integer: true, initial: 0 }),
          total: new NumberField({ required: true, integer: true, initial: 0 }),
          cost: new NumberField({ required: true, integer: true, initial: 0 }),
        }),
        willpower: new SchemaField({
          base: new NumberField({ required: true, integer: true, initial: 0 }),
          enhancement: new NumberField({ required: true, integer: true, initial: 0 }),
          modifier: new NumberField({ required: true, integer: true, initial: 0 }),
          total: new NumberField({ required: true, integer: true, initial: 0 }),
          cost: new NumberField({ required: true, integer: true, initial: 0 }),
        }),
        aura: new SchemaField({
          base: new NumberField({ required: true, integer: true, initial: 0 }),
          enhancement: new NumberField({ required: true, integer: true, initial: 0 }),
          modifier: new NumberField({ required: true, integer: true, initial: 0 }),
          total: new NumberField({ required: true, integer: true, initial: 0 }),
          cost: new NumberField({ required: true, integer: true, initial: 0 }),
        }),
      }),
      movement: new SchemaField({
        move: new NumberField({ required: true, integer: true, initial: 0 }),
        faster: new NumberField({ required: true, integer: true, initial: 0 }),
        top: new NumberField({ required: true, integer: true, initial: 0 }),
        fatigue: new NumberField({ required: true, integer: true, initial: 0 }),
      }),
      combat: new SchemaField({
        initiative: new SchemaField({
          base: new NumberField({ required: true, integer: true }),
          modifier: new NumberField({ required: true, integer: true }),
          total: new NumberField({ required: true, integer: true }),
        }),
        evasion: new NumberField({ required: true, integer: true, initial: 0 }),
        recoil: new NumberField({ required: true, integer: true, initial: 0 }),
        visibility: new NumberField({ required: true, integer: true, initial: 0 }),
        punch: new SchemaField({
          rating: new NumberField({ required: true, integer: true }),
          penetration: new NumberField({ required: true, integer: true }),
          damage: new DamageField(),
        }),
        kick: new SchemaField({
          rating: new NumberField({ required: true, integer: true }),
          penetration: new NumberField({ required: true, integer: true }),
        }),
      }),
      difficulty: new NumberField({ required: true, integer: true }),
      woundLevel: new StringField({ 
        required: true, 
        blank: false, 
        choices: CONFIG.UNDERGROUND.woundLevels,
        initial: "ok",
      }),
      recovery: new NumberField({ required: true, integer: true }),
    };
  }

  prepareDerivedData() {
    super.prepareDerivedData();

    for (const [key, attribute] of Object.entries(this.attributes)) {
      this.setAttributeTotal(attribute);
      attribute.cost = CONFIG.UNDERGROUND.attributeCost[attribute.base];
    }

    this.prepareItemDerivedData();
  }

  setAttributeTotal(attribute) {
    attribute.total = attribute.base + attribute.enhancement + attribute.modifier;
  }

  prepareItemDerivedData() {
    for (const item of this.parent.items) {
      item.system.prepareActorDerivedData();
    }

    this.attributes.resilience.armor = this.attributes.resilience.total;
    let weapons = this.parent.items.filter((i) => i.type === "weapon");
    for (const weapon of weapons) {
      weapon.system.prepareRating();
    }
    let armors = this.parent.items.filter((i) => i.type === "armor" && i.system.worn);
    for (const armor of armors) {
      this.attributes.resilience.armorBonus += armor.system.resilience;
      this.attributes.resilience.armor += armor.system.resilience;
    }
    let enhancements = this.parent.items.filter((i) => i.type === "enhancement");
    for (const enhancement of enhancements) {
      if (enhancement.system.armor) {
        this.attributes.resilience.armorBonus += enhancement.system.rating.total;
        this.attributes.resilience.armor += enhancement.system.rating.total;
      }
    }

    this.movement = {
      move: this.movement.move + this.attributes.speed.total,
      faster: this.movement.faster + this.attributes.speed.total + 3,
      top: this.movement.top + this.attributes.speed.total + 6,
      fatigue: this.attributes.resilience.total + 10
    };

    this.recovery = 44;

    this.combat.initiative.base = this.attributes.speed.total;
    this.combat.initiative.total = this.combat.initiative.base + this.combat.initiative.modifier;

    this.combat.punch.rating = this.attributes.dexterity.total;
    this.combat.punch.penetration = this.attributes.strength.total;
    let punchDamage = this.attributes.strength.total;
    const maSkillName = game.settings.get("underground", "martialArtsSkill");
    const maSkill = this.parent.items.filter((i) => i.name === maSkillName);
    if (maSkill.length > 0) {
      if (maSkill[0].system.skilled) {
        this.combat.punch.rating = maSkill[0].system.rating;
        if (maSkill[0].system.rating >= this.combat.punch.penetration - 3) {
          this.combat.punch.penetration += 3;
        }
        punchDamage = Math.max(punchDamage, maSkill[0].system.rating);
      }
    }
    
    const damageLine = getDamageLineFromRating(punchDamage).split("/");
    this.combat.punch.damage.d = damageLine[0];
    this.combat.punch.damage.c = damageLine[1];
    this.combat.punch.damage.b = damageLine[2];
    this.combat.punch.damage.a = damageLine[3];
    
    this.combat.kick.rating = this.combat.punch.rating - 3;
    this.combat.kick.penetration = this.combat.punch.penetration + 3;
  }
}

export class CharacterDataModel extends ActorDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      resources: new SchemaField({
        stress: new SchemaField({
          value: new NumberField({ required: true, integer: true, initial: 0 }),
          baseTolerance: new NumberField({ required: true, integer: true, initial: 10 }),
          tolerance: new NumberField({ required: true, integer: true, initial: 10 }),
          medication: new NumberField({ required: true, integer: true }),
          max: new NumberField({ required: true, integer: true, initial: 10 })
        }),
        woundLevel: new SchemaField({
          value: new NumberField({ required: true, integer: true, initial: 0 }),
          max: new NumberField({ required: true, integer: true, initial: 5 })
        }),
      }),
      budget: new SchemaField({
        recruiting: new NumberField({ required: true, integer: true }),
        recruitmentPoints: new NumberField({ required: true, integer: true }),
        recruitmentSpent: new NumberField({ required: true, integer: true }),
        geneticDesign: new NumberField({ required: true, integer: true }),
        enhancementPoints: new NumberField({ required: true, integer: true }),
        enhancementSpent: new NumberField({ required: true, integer: true }),
        geneticSurgery: new NumberField({ required: true, integer: true }),
        reconditioning: new NumberField({ required: true, integer: true }),
        total: new NumberField({ required: true, integer: true }),
      }),
      career: new SchemaField({
        codename: new StringField({ required: true, blank: true }),
        unit: new StringField({ required: true, blank: true }),
        rank: new SchemaField({
          name: new StringField({ required: true, blank: true }),
          badge: new StringField({ required: true, blank: true }),
        }),
        years: new ArrayField(
          new SchemaField({
            promotion: new StringField({ required: true, blank: true }),
            decoration: new StringField({ required: true, blank: true }),
            decorationImg: new StringField({ required: true, blank: true }),
            contactTrophy: new StringField({ required: true, blank: true }),
            flashback: new StringField({ required: true, blank: true }),
            catastrophe: new StringField({ required: true, blank: true }),
          })
        ),
        psychosis: new StringField({
          required: true,
          blank: true,
          choices: CONFIG.UNDERGROUND.psychoses,
        }),
        suggestedPsychosis: new StringField({ required: true, blank: true }),
        medication: new StringField({ required: true, blank: true }),
      }),
      concept: new SchemaField({
        biography: new HTMLField({ required: true, blank: true }),
        age: new StringField({ required: true, blank: true }),
        height: new StringField({ required: true, blank: true }),
        weight: new StringField({ required: true, blank: true }),
        hairColor: new StringField({ required: true, blank: true }),
        eyesColor: new StringField({ required: true, blank: true }),
      }),
      realName: new StringField({ required: true, blank: true }),
      archetype: new StringField({ required: true, blank: true }),
      karma: new NumberField({ required: true, integer: true, initial: 1 }),
      reward: new NumberField({ required: true, integer: true, initial: 0 }),
      savings: new NumberField({ required: true, integer: true }),
    };
  }

  async _preCreate(data, options, user) {
    const allowed = await super._preCreate(data, options, user);

    if (allowed === false) return false;

    await game.user.setFlag("underground", `sheetPrefs.Character.${this._id}.displayFullSkills`, true);

    await this.addCoreSkills();

  }

  getSizeTotal() {
    return this.attributes.strength.base + this.attributes.resilience.base
      + this.attributes.strength.enhancement + this.attributes.resilience.enhancement;
  }

  getSize() {
    const combined = this.getSizeTotal();
    let rating = -2;
    for (const [key, value] of Object.entries(CONFIG.UNDERGROUND.boostedHeightWeight)) {
      if (combined >= key) {
        rating = value.rating;
      }
    }
    return rating;
  }

  async addCoreSkills() {
    if (this.parent.type === "npc") return;

    const defaultSkills = game.settings
      .get("underground", "defaultSkills")
      .split(",")
      .map((s) => s.trim());
    
    if (defaultSkills.length === 0 || this.parent.itemTypes.skill.length !== 0) return;
    const skillsPack = game.settings.get("underground", "skillsCompendium");
    if (!skillsPack) return;
    const pack = game.packs.get(skillsPack);
    if (!pack) return;
    const skillIndex = await pack.getDocuments();
    const skills = Array();

    for (const skillName of defaultSkills) {
      const skill = skillIndex.find((skill) => skill.type === "skill" && skillName === skill.name);
      if (skill) {
        skills.push(skill.toObject());
      }
    }
    this.parent.updateSource({ items: skills });
  }

  prepareDerivedData() {
    super.prepareDerivedData();

    this.resources.woundLevel.value = CONFIG.UNDERGROUND.woundLevelValues[this.woundLevel];

    const units = this.parent.items.filter((i) => i.type === "unit");
    if (units.length > 0) this.career.unit = units[0];

    const archetypes = this.parent.items.filter((i) => i.type === "archetype");
    if (archetypes.length > 0) this.archetype = archetypes[0];

    this.budget.total = 
      (this.budget.recruiting * 100000) 
      + (this.budget.geneticDesign * 100000)
      + this.budget.geneticSurgery + this.budget.reconditioning;
    
    this.budget.recruitmentPoints = this.budget.recruiting;
    this.budget.enhancementPoints = this.budget.geneticDesign;

    for (const [key, attribute] of Object.entries(this.attributes)) {
      this.budget.recruitmentSpent += attribute.cost;
    }
    for (const item of this.parent.items) {
      if (item.type === "enhancement") {
        this.budget.enhancementSpent += item.system.cost.total;
      } else if (item.type === "skill") {
        this.budget.recruitmentSpent += item.system.cost.base;
      } else if (item.type === "trait") {
        this.budget.recruitmentPoints += item.system.recruitmentPoints;
      }
    }

    let tolerance = this.resources.stress.baseTolerance;
    let topRating = 0;
    let enhancements = this.parent.items.filter((i) => i.type === "enhancement");
    for (const enhancement of enhancements) {
      if (enhancement.system.stress.continuous) tolerance += -enhancement.system.stress.total;
      const startRating = enhancement.system.rating.base + CONFIG.UNDERGROUND.surgery[enhancement.system.rating.surgery];
      if (startRating > topRating) {
        topRating = startRating;
        this.career.suggestedPsychosis = enhancement.system.psychosis;
      }

      if (enhancement.system.reducedFatigue) this.movement.fatigue += enhancement.system.rating.total;
      if (enhancement.system.regeneration) this.recovery += -enhancement.system.rating.total;
    }
    this.career.medication = this.career.psychosis in CONFIG.UNDERGROUND.medication ?
      game.i18n.localize(CONFIG.UNDERGROUND.medication[this.career.psychosis]) : "";
    this.resources.stress.tolerance = tolerance;
    this.resources.stress.max = (this.resources.stress.tolerance || 0)
      + (this.resources.stress.medication || 0);
  }
}

export class NPCDataModel extends CharacterDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      karma: new NumberField({ required: true, integer: true, initial: 0 }),
      personality: new HTMLField({ required: true, blank: true }),
      quote: new HTMLField({ required: true, blank: true }),
      suggestedUses: new HTMLField({ required: true, blank: true }),
    };
  }
}

/* -------------------------------------------- */
/*  Item Models                                 */
/* -------------------------------------------- */

class ItemDataModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new HTMLField({ required: true, blank: true }),
    };
  }

  prepareActorDerivedData() {}

  addTag(tag) {
    if (!tag) return;
    if (!this.tags.includes(tag)) {
      this.tags.push(tag);
    }
  }
}

export class GearDataModel extends ItemDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      cost: new NumberField({ required: true, integer: true }),
      availability: new StringField({
        required: true,
        blank: true,
        choices: CONFIG.UNDERGROUND.availability,
        initial: "a"
      }),
    };
  }
}

export class FirmDataModel extends ItemDataModel {
  
  static defineSchema() {
    return {
      ...super.defineSchema(),
      ranks: new ArrayField(
        new SchemaField({
          name: new StringField({ required: true, blank: true }),
          badge: new StringField({ required: true, blank: true }),
        })
      ),
      decorations: new DocumentUUIDField({ required: true }),
    };
  }

  async _preCreate(data, options, user) {
    const allowed = await super._preCreate(data, options, user);

    if (allowed === false) return false;

    if (!this.parent.actor) return true;
    const firms = this.parent.actor.items.filter((i) => i.type === "firm");
    if (firms.length > 0) {
      ui.notifications.warn("UNDERGROUND.Validation.OnlyOneFirm", {localize: true,});
      return false;
    }
  }
}

export class UnitDataModel extends ItemDataModel {

  static defineSchema() {
    return {
      ...super.defineSchema(),
      firm: new StringField({ required: true, blank: true }),
    };
  }
  
  async _preCreate(data, options, user) {
    const allowed = await super._preCreate(data, options, user);

    if (allowed === false) return false;

    if (!this.parent.actor) return true;
    const units = this.parent.actor.items.filter((i) => i.type === "unit");
    if (units.length > 0) {
      ui.notifications.warn("UNDERGROUND.Validation.OnlyOneUnit", {localize: true,});
      return false;
    }

    if (!this.firm) return true;
    const firmsPack = game.settings.get("underground", "firmsCompendium");
    if (firmsPack) {
      const pack = game.packs.get(firmsPack);
      if (pack) {
        const firmIndex = await pack.getDocuments();
        const firm = firmIndex.filter((i) => i._id == this.firm);
        if (firm.length == 1) {
          this.parent.actor.update({
            "system.career.rank.name": firm[0].system.ranks[0].name,
            "system.career.rank.badge": firm[0].system.ranks[0].badge,
          });
        }
      }
    }
  }
}

export class ArchetypeDataModel extends ItemDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      monthlyIncome: new NumberField({ required: true, integer: true, positive: true, }),
      boons: new HTMLField({ required: true, blank: true }),
    };
  }

  async _preCreate(data, options, user) {
    const allowed = await super._preCreate(data, options, user);

    if (allowed === false) return false;

    if (!this.parent.actor) return true;
    const archetypes = this.parent.actor.items.filter((i) => i.type === "archetype");
    if (archetypes.length > 0) {
      ui.notifications.warn("UNDERGROUND.Validation.OnlyOneArchetype", {localize: true,});
      return false;
    }
  }
}

export class TraitDataModel extends ItemDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      code: new BooleanField({ required: true, initial: false }),
      limiting: new BooleanField({ required: true, initial: false }),
      recruitmentPoints: new NumberField({ required: true, blank: true, integer: true }),
    };
  }

  prepareActorDerivedData() {
    super.prepareActorDerivedData();

    if (this.code && this.limiting) {
      this.recruitmentPoints = 10;
    } else if (this.code || this.limiting) {
      this.recruitmentPoints = 5;
    } else {
      this.recruitmentPoints = 3;
    }
  }
}

export class SkillDataModel extends ItemDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      cost: new SchemaField({
        base: new NumberField({ required: true, blank: true, integer: true }),
      }),
      attribute: new StringField({
        required: true,
        blank: true,
        choices: CONFIG.UNDERGROUND.attributes,
      }),
      skilled: new BooleanField({ required: true, initial: false }),
      add: new SchemaField({
        base: new NumberField({ required: true, blank: true, integer: true }),
        improvement: new NumberField({ required: true, blank: true, integer: true }),
        total: new NumberField({ required: true, blank: true, integer: true, positive: true }),
      }),
      rating: new NumberField({ required: true, integer: true, initial: 0 }),
      unskilledRating: new NumberField({ required: true, integer: true, initial: -3 }),
      weapon: new BooleanField({ required: true, initial: false }),
      specialties: new ArrayField(
        new SchemaField({
          name: new StringField({ required: true, blank: true }),
          unskilled: new BooleanField({ required: true, initial: false }),
          specialized: new BooleanField({ required: true, initial: false }),
          active: new BooleanField({ required: true, initial: true }),
          unskilledRoll: new BooleanField({ required: true, initial: true }),
          rating: new NumberField({ required: true, integer: true, initial: 0 }),
        })
      ),
    };
  }

  async _preCreate(data, options, user) {
    const allowed = await super._preCreate(data, options, user);

    if (allowed === false) return false;

    if (!this.parent.actor) return true;
    const skills = this.parent.actor.items.filter((i) => i.type === "skill" && i.name === data.name);
    if (skills.length > 0) {
      ui.notifications.warn("UNDERGROUND.Validation.DuplicateSkill", {localize: true,});
      return false;
    }

    if (this.parent.actor.type === "npc") {
      this.updateSource({ 
        "skilled": true 
      });
    }
  }

  prepareActorDerivedData() {
    super.prepareActorDerivedData();

    let actor = this.parent?.actor;
    if (!actor) return;

    if (!this.attribute) return;
    this.rating = foundry.utils.getProperty(actor, `system.attributes.${this.attribute}.total`);
    this.unskilledRating = this.rating - 3;
    this.add.total = this.add.base + this.add.improvement;
    let finalAdd = -3;
    if (this.skilled) {
      this.cost.base = CONFIG.UNDERGROUND.skillCost[this.add.base || 0];

      finalAdd = Math.min(this.add.total, 6);
      let specialtiesFound = this.specialties.filter((i) => i.specialized);
      if (specialtiesFound.length == 1 && this.specialties.length > 2) {
        finalAdd = Math.min(finalAdd + 2, 6);
      } else if (specialtiesFound.length > 0 && specialtiesFound.length < this.specialties.length) {
        finalAdd = Math.min(finalAdd + 1, 6);
      }
    }
    this.rating += finalAdd;

    let specialtiesFound = this.specialties.filter((i) => i.specialized);
    for (const specialty of this.specialties) {
      specialty.active = 
        (this.skilled && specialtiesFound.length == 0)
        || (this.skilled && specialty.specialized)
        || specialty.unskilled;
      specialty.unskilledRoll = 
        (!this.skilled && specialty.unskilled)
        || (this.skilled && specialtiesFound.length > 0 && !specialty.specialized);
      specialty.rating = specialty.unskilledRoll ? this.unskilledRating : this.rating;
    }
  }
}

export class EnhancementDataModel extends ItemDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      cost: new SchemaField({
        base: new NumberField({ required: true, blank: true, integer: true, positive: true, initial: 5 }),
        total: new NumberField({ required: true, blank: true, integer: true, positive: true }),
      }),
      potency: new NumberField({ required: true, blank: true, integer: true, positive: true, initial: 1 }),
      rating: new SchemaField({
        base: new NumberField({ required: true, blank: true, integer: true }),
        surgery: new StringField({
          required: true,
          blank: true,
          choices: CONFIG.UNDERGROUND.surgery,
          initial: "d"
        }),
        improvement: new NumberField({ required: true, blank: true, integer: true }),
        total: new NumberField({ required: true, blank: true, integer: true, positive: true }),
        ranged: new NumberField({ required: true, blank: true, integer: true }),
      }),
      challenge: new StringField({
        required: true,
        blank: true,
        choices: CONFIG.UNDERGROUND.difficultyTypes,
      }),
      challengeVs: new StringField({
        required: true,
        blank: true,
        choices: CONFIG.UNDERGROUND.difficultyVs,
      }),
      modifierGroup: new StringField({ required: true, blank: true }),
      modifiers: new ArrayField(
        new SchemaField({
          name: new StringField({ required: true, blank: true }),
          useRating: new BooleanField({ required: true, initial: false }),
          modifier: new NumberField({ required: true, integer: true, initial: 0 }),
          target: new StringField({ required: true, blank: true }),
          difficultyType: new StringField({
            required: true,
            blank: true,
            choices: CONFIG.UNDERGROUND.difficultyTypes,
          }),
          reverse: new BooleanField({ required: true, initial: false }),
        })
      ),
      difficulty: new BooleanField({ required: true, initial: false }),
      duration: new BooleanField({ required: true, initial: false }),
      ranged: new NumberField({ required: true, blank: true, integer: true }),
      multiple: new BooleanField({ required: true, initial: false }),
      damage: new DamageField(),
      effect: new StringField({ required: true, blank: true }),
      armor: new BooleanField({ required: true, initial: false }),
      thrown: new BooleanField({ required: true, initial: false }),
      speed: new SchemaField({
        active: new BooleanField({ required: true, initial: false }),
        includeSpeed: new BooleanField({ required: true, initial: false }),
        move: new NumberField({ required: true, integer: true, initial: 0 }),
        faster: new NumberField({ required: true, integer: true, initial: 0 }),
        top: new NumberField({ required: true, integer: true, initial: 0 }),
      }),
      max: new NumberField({ required: true, blank: true, integer: true, positive: true }),
      cap: new NumberField({ required: true, blank: true, integer: true }),
      stress: new SchemaField({
        base: new NumberField({ required: true, blank: true, integer: true }),
        rating: new NumberField({ required: true, blank: true, integer: true, positive: true }),
        continuous: new BooleanField({ required: true, initial: false }),
        reconditioning: new StringField({ required: true, blank: true, initial: "d" }),
        total: new NumberField({ required: true, blank: true, integer: true }),
      }),
      psychosis: new StringField({
        required: true,
        blank: true,
        choices: CONFIG.UNDERGROUND.psychoses,
      }),
      bonus: new HTMLField({ required: true, blank: true }),
      bonusSelected: new BooleanField({ required: true, initial: false }),
      limitation: new HTMLField({ required: true, blank: true }),
      limitationSelected: new BooleanField({ required: true, initial: false }),
      boostedAttribute: new StringField({
        required: true,
        blank: true,
        choices: CONFIG.UNDERGROUND.attributes,
      }),
      attributeBonus: new NumberField({ required: true, blank: true, integer: true }),
      willpower: new BooleanField({ required: true, initial: false }),
      adrenalineSurge: new BooleanField({ required: true, initial: false }),
      painDampener: new BooleanField({ required: true, initial: false }),
      reducedFatigue: new BooleanField({ required: true, initial: false }),
      regeneration: new BooleanField({ required: true, initial: false }),
      sizeReduction: new BooleanField({ required: true, initial: false }),
    };
  }

  prepareDerivedData() {
    super.prepareDerivedData();

    let actor = this.parent?.actor;
    if (!actor) return;
    const surgeryBonus = this.rating.surgery ? 
      CONFIG.UNDERGROUND.surgery[this.rating.surgery] : 0;
    const reconditioningBonus = this.stress.reconditioning ? 
      CONFIG.UNDERGROUND.reconditioning[this.stress.reconditioning] : 0;
    this.rating.total = Math.max(0, this.rating.base + surgeryBonus) + this.rating.improvement;
    this.rating.total = Math.min(this.rating.total, this.max);
    this.attributeBonus = 0;
    this.rating.ranged = this.rating.total + (parseInt(this.ranged) || 0);

    this.modifierGroup = ["ranged", "melee", "handToHand"].includes(this.challenge) ? "toHitMods" : "";

    if (this.rating.total) {
      let ratingUnimproved = Math.min(this.rating.base + surgeryBonus, this.max);
      this.stress.base = Math.floor(ratingUnimproved / this.stress.rating);
      this.stress.total = Math.max(0, this.stress.base + reconditioningBonus);

      let ratingCost = Math.min(this.rating.base, this.max);
      let ratingExtra = Math.max(ratingCost - 30, 0);
      ratingCost = Math.min(ratingCost, 30);
      let potencyCost = this.potency;
      if (this.bonusSelected) potencyCost += 1;
      if (this.limitationSelected) potencyCost += -1;
      this.cost.total = this.cost.base + CONFIG.UNDERGROUND.enhancementCosts[ratingCost][potencyCost];
      if (ratingExtra) {
        this.cost.total += ratingExtra * CONFIG.UNDERGROUND.enhancementCosts["x"][potencyCost];
      }
    }

    this.attributeBonus = this.boostedAttribute ?
      EnhancementDataModel.getBoostedBonus(this.rating.total) :
      null;
    
    if (this.boostedAttribute) {
      if (actor.system.attributes[this.boostedAttribute]) {
        const attribute = actor.system.attributes[this.boostedAttribute];
        attribute.enhancement += this.attributeBonus;
      }
    }
    if (this.sizeReduction) {
      const sizeMod = actor.system.getSize() + 2 - this.rating.total;
      actor.system.attributes.strength.modifier += sizeMod;
      actor.system.attributes.resilience.modifier += sizeMod;
      actor.system.movement.move += sizeMod;
      actor.system.movement.faster += sizeMod;
      actor.system.movement.top += sizeMod;
    }

    this.onCombatRound(game.combat);
  }

  prepareActorDerivedData() {
    super.prepareActorDerivedData();

    let actor = this.parent?.actor;
    if (!actor) return;
    if (this.speed.active) {
      this.speed.move = this.speed.includeSpeed ? actor.system.attributes.speed.total : 0;
      this.speed.move += this.cap ?
        Math.min(this.rating.total, this.cap) :
        this.rating.total;
      this.speed.faster = this.speed.move + 3;
      this.speed.top = this.speed.move + 6;
    }
  }

  static getBoostedBonus(rating) {
    if (rating <= 0) return 0;
    if (rating >= 23) return 8 + rating - 22;
    for (const [k,v] of Object.entries(CONFIG.UNDERGROUND.attributeBonus)) {
      if (rating <= k) return v;
    }
    return;
  }

  onCombatRound(combat, data = {}) {
    let actor = this.parent?.actor;
    if (!actor) return;

    if (this.adrenalineSurge) {
      let strBonus = 0;
      let spdBonus = 0;

      if (combat?.active && data?.action !== "delete") {
        const round = Math.min(
          "round" in data ? data.round : combat.round,
          this.rating.total
        );
        strBonus = Math.ceil(round / 2);
        spdBonus = Math.floor(round / 2);
      }

      for (const effect of this.parent.effects) {
        let newChanges = [];
        for (const change of effect.changes) {
          let newChange = change;
          if (change.key === "system.attributes.strength.enhancement") {
            newChange.value = strBonus;
            newChanges.push(newChange);
          } else if (change.key === "system.attributes.speed.enhancement") {
            newChange.value = spdBonus;
            newChanges.push(newChange);
          }
        }
        if (newChanges.length > 0) {
          effect.update({"changes": newChanges});
        }
      }
    }
  }
}

export class WeaponDataModel extends GearDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      weaponType: new StringField({
        required: true,
        blank: true,
        choices: CONFIG.UNDERGROUND.weaponTypes,
      }),
      accuracy: new SchemaField({
        base: new NumberField({ required: true, integer: true }),
        ammo: new NumberField({ required: true, integer: true, initial: 0 }),
        total: new NumberField({ required: true, integer: true }),
      }),
      skill: new StringField({ required: true, blank: true }),
      skillRating: new NumberField({ required: true, integer: true, initial: 0 }),
      rating: new NumberField({ required: true, integer: true }),
      penetration: new SchemaField({
        base: new NumberField({ required: true, integer: true }),
        ammo: new NumberField({ required: true, integer: true }),
        total: new NumberField({ required: true, integer: true }),
      }),
      damage: new DamageField(),
      ammoDamage: new DamageField(),
      range: new SchemaField({
        short: new NumberField({ required: true, integer: true }),
        medium: new NumberField({ required: true, integer: true }),
        long: new NumberField({ required: true, integer: true }),
      }),
      recoil: new BooleanField({ required: true, initial: false }),
      ammoRange: new SchemaField({
        short: new NumberField({ required: true, integer: true }),
        medium: new NumberField({ required: true, integer: true }),
        long: new NumberField({ required: true, integer: true }),
      }),
      ammo: new SchemaField({
        type: new StringField({
          required: true,
          blank: true,
          choices: CONFIG.UNDERGROUND.ammo,
        }),
        value: new NumberField({ required: true, integer: true, initial: 0 }),
        max: new NumberField({ required: true, integer: true }),
        plusOne: new BooleanField({ required: true, initial: false }),
        displayMax: new StringField({ required: true, blank: true }),
        item: new StringField({ required: true, blank: true }),
      }),
      blast: new SchemaField({
        base: new NumberField({ required: true, integer: true }),
        ammo: new NumberField({ required: true, integer: true }),
      }),
      rate: new StringField({
        required: true,
        blank: true,
        choices: CONFIG.UNDERGROUND.weaponRates,
        initial: "1"
      }),
      strength: new NumberField({ required: true, integer: true }),
      strengthPenalty: new NumberField({ required: true, integer: true, initial: 0 }),
      resilience: new NumberField({ required: true, integer: true }),
      secondary: new ArrayField(
        new SchemaField({
          name: new StringField({ required: true, blank: true }),
          weaponType: new StringField({
            required: true,
            blank: true,
            choices: CONFIG.UNDERGROUND.weaponTypes,
          }),
          accuracy: new SchemaField({
            base: new NumberField({ required: true, integer: true }),
            ammo: new NumberField({ required: true, integer: true, initial: 0 }),
            total: new NumberField({ required: true, integer: true }),
          }),
          skill: new StringField({ required: true, blank: true }),
          skillRating: new NumberField({ required: true, integer: true, initial: 0 }),
          rating: new NumberField({ required: true, integer: true }),
          penetration: new SchemaField({
            base: new NumberField({ required: true, integer: true }),
            ammo: new NumberField({ required: true, integer: true }),
            total: new NumberField({ required: true, integer: true }),
          }),
          damage: new DamageField(),
          ammoDamage: new DamageField(),
          range: new SchemaField({
            short: new NumberField({ required: true, integer: true }),
            medium: new NumberField({ required: true, integer: true }),
            long: new NumberField({ required: true, integer: true }),
          }),
          recoil: new BooleanField({ required: true, initial: false }),
          ammoRange: new SchemaField({
            short: new NumberField({ required: true, integer: true }),
            medium: new NumberField({ required: true, integer: true }),
            long: new NumberField({ required: true, integer: true }),
          }),
          ammo: new SchemaField({
            type: new StringField({
              required: true,
              blank: true,
              choices: CONFIG.UNDERGROUND.ammo,
            }),
            value: new NumberField({ required: true, integer: true, initial: 0 }),
            max: new NumberField({ required: true, integer: true }),
            plusOne: new BooleanField({ required: true, initial: false }),
            displayMax: new StringField({ required: true, blank: true }),
            item: new StringField({ required: true, blank: true }),
          }),
          blast: new SchemaField({
            base: new NumberField({ required: true, integer: true }),
            ammo: new NumberField({ required: true, integer: true }),
          }),
          rate: new StringField({
            required: true,
            blank: true,
            choices: CONFIG.UNDERGROUND.weaponRates,
            initial: "1"
          }),
          strength: new NumberField({ required: true, integer: true }),
          strengthPenalty: new NumberField({ required: true, integer: true, initial: 0 }),
          resilience: new NumberField({ required: true, integer: true }),
        })
      ),
    };
  }

  prepareDerivedData() {
    super.prepareDerivedData();

    if (this.ammo.plusOne) {
      this.ammo.displayMax = `${this.ammo.max-1}+1`;
    } else {
      this.ammo.displayMax = `${this.ammo.max}`;
    }

    this.accuracy.total = this.accuracy.base;
    this.penetration.total = this.penetration.base;
    this.ammoDamage = this.damage;
    this.ammoRange = this.range;
    this.blast.ammo = this.blast.base;

    for (const secondary of this.secondary) {
      if (secondary.ammo.plusOne) {
        secondary.ammo.displayMax = `${secondary.ammo.max-1}+1`;
      } else {
        secondary.ammo.displayMax = `${secondary.ammo.max}`;
      }

      secondary.accuracy.total = secondary.accuracy.base;
      secondary.penetration.total = secondary.penetration.base;
      secondary.ammoDamage = secondary.damage;
      secondary.ammoRange = secondary.range;
      secondary.blast.ammo = secondary.blast.base;
    }
  }

  prepareRating() {
    let actor = this.parent?.actor;
    if (!actor) return;

    const highStrWeapons = game.settings.get("underground", "highStrWeapons") || false;
    const dexBased = this.skill === "Dexterity";
    const accBased = this.skill === "Accuracy";

    const skill = actor.items.filter((i) => {
      if (i.type !== "skill") return false;
      const specialty = i.system.specialties.filter((s) => s.name === this.skill);
      return specialty.length === 1;
    });
    if (skill.length === 1) {
      const specialty = skill[0].system.specialties.filter((s) => s.name === this.skill);
      if (specialty.length === 1) {
        this.rating = specialty[0].rating;
        this.skillRating = specialty[0].rating;
      }
    } else if (dexBased) {
      this.rating = actor.system.attributes.dexterity.total;
      this.skillRating = actor.system.attributes.dexterity.total;
    } else if (accBased) {
      this.rating = 0;
      this.skillRating = 0;
    }

    if (
        highStrWeapons 
        && this.strength > actor.system.attributes.strength.total
        && this.strength <= (actor.system.attributes.strength.total + 2)
    ) {
      this.strengthPenalty = -2;
      this.rating += this.strengthPenalty;
    }

    if (this.ammo.item) {
      const ammoItem = actor.items.get(this.ammo.item);
      this.accuracy.ammo = ammoItem?.system.accuracy;
      this.penetration.ammo = ammoItem?.system.penetration;
      if (ammoItem?.system.damage.d && !ammoItem?.system.damage.longRange) {
        this.ammoDamage = ammoItem?.system.damage;
      }
      if (ammoItem?.system.range.short) {
        this.ammoRange = ammoItem?.system.range;
      }
      if (ammoItem?.system.blast) {
        this.blast.ammo = ammoItem?.system.blast;
      }
    }
    this.accuracy.total = this.accuracy.base + this.accuracy.ammo;
    if (dexBased || accBased || (this.accuracy.total > 0 && skill[0].system.skilled) || this.accuracy.total < 0) {
      this.rating += this.accuracy.total;
    }
    this.penetration.total = this.penetration.base + this.penetration.ammo;

    for (const secondary of this.secondary) {
      const dexBased2 = secondary.skill === "Dexterity";
      const accBased2 = secondary.skill === "Accuracy";
      const skill2 = actor.items.filter((i) => {
        if (i.type !== "skill") return false;
        const specialty = i.system.specialties.filter((s) => s.name === secondary.skill);
        return specialty.length === 1;
      });
      if (skill2.length === 1) {
        const specialty = skill2[0].system.specialties.filter((s) => s.name === secondary.skill);
        if (specialty.length === 1) {
          secondary.rating = specialty[0].rating;
          secondary.skillRating = specialty[0].rating;
        }
      } else if (dexBased2) {
        secondary.rating = actor.system.attributes.dexterity.total;
        secondary.skillRating = actor.system.attributes.dexterity.total;
      } else if (accBased2) {
        secondary.rating = 0;
        secondary.skillRating = 0;
      }

      if (
          highStrWeapons 
          && secondary.strength > actor.system.attributes.strength.total
          && secondary.strength <= (actor.system.attributes.strength.total + 2)
      ) {
        secondary.strengthPenalty = -2;
        secondary.rating += secondary.strengthPenalty;
      }

      if (secondary.ammo.item) {
        const ammoItem = actor.items.get(secondary.ammo.item);
        secondary.accuracy.ammo = ammoItem?.system.accuracy;
        secondary.penetration.ammo = ammoItem?.system.penetration;
        if (ammoItem?.system.damage.d && !ammoItem?.system.damage.longRange) {
          secondary.ammoDamage = ammoItem?.system.damage;
        }
        if (ammoItem?.system.range.short) {
          secondary.ammoRange = ammoItem?.system.range;
        }
        if (ammoItem?.system.blast) {
          secondary.blast.ammo = ammoItem?.system.blast;
        }
      }
      secondary.accuracy.total = secondary.accuracy.base + secondary.accuracy.ammo;
      if (dexBased2 || accBased2 || (secondary.accuracy.total > 0 && skill2[0].system.skilled) || secondary.accuracy.total < 0) {
        secondary.rating += secondary.accuracy.total;
      }
      secondary.penetration.total = secondary.penetration.base + secondary.penetration.ammo;
    }
  }
}

export class ArmorDataModel extends GearDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      strength: new NumberField({ required: true, integer: true }),
      resilience: new NumberField({ required: true, integer: true }),
      difficulty: new NumberField({ required: true, integer: true }),
      combinable: new BooleanField({ required: true, initial: false }),
      worn: new BooleanField({ required: true, initial: false }),
      uses: new SchemaField({
        value: new NumberField({ required: true, integer: true }),
        max: new NumberField({ required: true, integer: true }),
      })
    };
  }

  async _preCreate(data, options, user) {
    const allowed = await super._preCreate(data, options, user);

    if (allowed === false) return false;

    if (!this.parent.actor) return true;
    if (this.parent.actor.type === "npc") {
      this.updateSource({ 
        "worn": true 
      });
    }
  }
}

export class AmmoDataModel extends GearDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      type: new StringField({
        required: true,
        blank: true,
        choices: CONFIG.UNDERGROUND.ammo,
      }),
      quantity: new NumberField({ required: true, integer: true }),
      effectiveness: new StringField({ required: true, blank: true }),
      accuracy: new NumberField({ required: true, integer: true, initial: 0 }),
      penetration: new NumberField({ required: true, integer: true }),
      damage: new DamageField({
        longRange: new BooleanField({ required: true, initial: false }),
      }),
      range: new SchemaField({
        short: new NumberField({ required: true, integer: true }),
        medium: new NumberField({ required: true, integer: true }),
        long: new NumberField({ required: true, integer: true }),
      }),
      blast: new NumberField({ required: true, integer: true }),
    };
  }
}

export class ComputerDataModel extends GearDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      resilience: new NumberField({ required: true, integer: true }),
      storage: new SchemaField({
        value: new NumberField({ required: true, integer: true }),
        max: new NumberField({ required: true, integer: true })
      }),
      processing: new SchemaField({
        value: new NumberField({ required: true, integer: true }),
        max: new NumberField({ required: true, integer: true })
      }),
      programs: new ArrayField(
        new SchemaField({
          id: new StringField({required: true, blank: false }),
          active: new BooleanField({ required: true, initial: false }),
        })
      ),
    };
  }

  prepareDerivedData() {
    super.prepareDerivedData();

    this.storage.value = 0;
    this.processing.value = 0;
    
    let actor = this.parent.actor;
    if (!actor) return;

    this.programs.forEach((i) => {
      const item = actor.items.get(i.id);
      if (!item) return;
      this.storage.value += item.system.memory || 0;
      if (i.active) this.processing.value += item.system.memory || 0;
    });
  }
}

export class ProgramDataModel extends GearDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      memory: new NumberField({ required: true, integer: true }),
    };
  }
}

export class GunsmithDataModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      name: new StringField({ required: true, blank: false, initial: "Custom Firearm" }),
      type: new StringField({ 
        required: true, 
        blank: false, 
        choices: CONFIG.UNDERGROUND.customWeaponTypes,
        initial: "handgun",
      }),
      armament: new StringField({ required: true, blank: false, initial: " " }),
      magazineLoad: new StringField({ 
        required: true, 
        blank: false, 
        choices: CONFIG.UNDERGROUND.magazineLoadConfigs,
        initial: "revolver",
      }),
      rate: new StringField({ 
        required: true, 
        blank: false, 
        choices: CONFIG.UNDERGROUND.weaponRates,
        initial: "1",
      }),
      accessories: new SetField(new StringField({ 
        required: true, 
        blank: true, 
        choices: CONFIG.UNDERGROUND.customAccessoriesList,
      })),
      linked: new NumberField({ required: true, blank: true }),

      accuracy: new NumberField({ required: true, blank: true }),
      penetration: new NumberField({ required: true, blank: true }),
      range: new StringField({ required: true, blank: true }),
      strength: new NumberField({ required: true, blank: true }),
      damage: new StringField({ required: true, blank: true }),
      ammo: new NumberField({ required: true, blank: true }),
      cost: new NumberField({ required: true, blank: true }),
      totalCost: new NumberField({ required: true, blank: true }),

      secondary: new ArrayField(new SchemaField({
        name: new StringField({ required: true, blank: false, initial: "Secondary" }),
        armament: new StringField({ required: true, blank: false, initial: " " }),
        magazineLoad: new StringField({ 
          required: true, 
          blank: false, 
          choices: CONFIG.UNDERGROUND.magazineLoadConfigs,
          initial: "revolver",
        }),
        rate: new StringField({ 
          required: true, 
          blank: false, 
          choices: CONFIG.UNDERGROUND.weaponRates,
          initial: "1",
        }),
        accessories: new SetField(new StringField({ 
          required: true, 
          blank: true, 
          choices: CONFIG.UNDERGROUND.customAccessoriesList,
        })),
        linked: new NumberField({ required: true, blank: true }),
        
        accuracy: new NumberField({ required: true, blank: true }),
        penetration: new NumberField({ required: true, blank: true }),
        range: new StringField({ required: true, blank: true }),
        strength: new NumberField({ required: true, blank: true }),
        damage: new StringField({ required: true, blank: true }),
        ammo: new NumberField({ required: true, blank: true }),
        cost: new NumberField({ required: true, blank: true }),
      })),
    };
  }
}