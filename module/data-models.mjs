import { UNDERGROUND } from "./config.mjs";

const { 
  HTMLField, NumberField, SchemaField, StringField, BooleanField, ArrayField, DocumentUUIDField 
} = foundry.data.fields;

/* -------------------------------------------- */
/*  Actor Models                                */
/* -------------------------------------------- */

class ActorDataModel extends foundry.abstract.TypeDataModel {  
  static defineSchema() {
    return {
      attributes: new SchemaField({
        strength: new SchemaField({
          base: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          enhancement: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          total: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          cost: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
        }),
        dexterity: new SchemaField({
          base: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          enhancement: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          total: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          cost: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
        }),
        speed: new SchemaField({
          base: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          enhancement: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          total: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          cost: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
        }),
        resilience: new SchemaField({
          base: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          enhancement: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          armor: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          total: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          cost: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
        }),
        intellect: new SchemaField({
          base: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          enhancement: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          total: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          cost: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
        }),
        willpower: new SchemaField({
          base: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          enhancement: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          total: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          cost: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
        }),
        aura: new SchemaField({
          base: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          enhancement: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          total: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          cost: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
        }),
      }),
      movement: new SchemaField({
        move: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
        faster: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
        top: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
      }),
      combat: new SchemaField({
        initiative: new SchemaField({
          base: new NumberField({ required: true, integer: true }),
          modifier: new NumberField({ required: true, integer: true }),
          total: new NumberField({ required: true, integer: true }),
        }),
        difficulty: new NumberField({ required: true, integer: true, initial: 0 }),
        punch: new SchemaField({
          rating: new NumberField({ required: true, integer: true }),
          penetration: new NumberField({ required: true, integer: true }),
          damage: new SchemaField({
            d: new StringField({ required: true, blank: true }),
            c: new StringField({ required: true, blank: true }),
            b: new StringField({ required: true, blank: true }),
            a: new StringField({ required: true, blank: true }),
          }),
        }),
        kick: new SchemaField({
          rating: new NumberField({ required: true, integer: true }),
          penetration: new NumberField({ required: true, integer: true }),
        }),
      }),
      woundLevel: new StringField({ 
        required: true, 
        blank: false, 
        options: ["ok", "lw", "mw", "hw", "in", "kl"],
        initial: "ok",
      }),
    };
  }

  prepareDerivedData() {
    super.prepareDerivedData();

    for (const [key, attribute] of Object.entries(this.attributes)) {
      attribute.total = attribute.base + attribute.enhancement;
      attribute.cost = CONFIG.UNDERGROUND.attributeCost[attribute.base];
    }

    this.prepareItemDerivedData();
  }

  prepareItemDerivedData() {
    for (const item of this.parent.items) {
      item.system.prepareActorDerivedData();
    }

    this.attributes.resilience.armor = this.attributes.resilience.total;
    let armors = this.parent.items.filter((i) => i.type === "armor");
    for (const armor of armors) {
      this.attributes.resilience.armor += armor.system.resilience;
    }

    this.movement = {
      move: this.attributes.speed.total,
      faster: this.attributes.speed.total + 3,
      top: this.attributes.speed.total + 6
    };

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
    if (punchDamage < 4) {
      this.combat.punch.damage.d = "stn";
      this.combat.punch.damage.c = "stn";
      this.combat.punch.damage.b = "ko";
      this.combat.punch.damage.a = "lw";
    } else if (punchDamage < 7) {
      this.combat.punch.damage.d = "stn";
      this.combat.punch.damage.c = "ko";
      this.combat.punch.damage.b = "ko";
      this.combat.punch.damage.a = "lw";
    } else if (punchDamage < 13) {
      this.combat.punch.damage.d = "stn";
      this.combat.punch.damage.c = "ko";
      this.combat.punch.damage.b = "lw";
      this.combat.punch.damage.a = "mw";
    } else if (punchDamage < 25) {
      this.combat.punch.damage.d = "ko";
      this.combat.punch.damage.c = "lw";
      this.combat.punch.damage.b = "lw";
      this.combat.punch.damage.a = "mw";
    } else {
      this.combat.punch.damage.d = "ko";
      this.combat.punch.damage.c = "lw";
      this.combat.punch.damage.b = "mw";
      this.combat.punch.damage.a = "hw";
    }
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
          value: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
          tolerance: new NumberField({ required: true, integer: true, min: 0, initial: 10 }),
          medication: new NumberField({ required: true, integer: true }),
          max: new NumberField({ required: true, integer: true, min: 0, initial: 10 })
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
            contactTrophy: new StringField({ required: true, blank: true }),
            flashback: new StringField({ required: true, blank: true }),
            catastrophe: new StringField({ required: true, blank: true }),
          })
        ),
        psychosis: new StringField({ required: true, blank: true }),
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
      karma: new NumberField({ required: true, integer: true, min: 0, initial: 1 }),
      reward: new NumberField({ required: true, integer: true, min: 0, initial: 0 }),
      savings: new NumberField({ required: true, integer: true }),
    };
  }

  async _preCreate(data, options, user) {
    const allowed = await super._preCreate(data, options, user);

    if (allowed === false) return false;

    await this.addCoreSkills();

  }

  async addCoreSkills() {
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

  async prepareDerivedData() {
    super.prepareDerivedData();

    const units = this.parent.items.filter((i) => i.type === "unit");
    if (units.length > 0) this.career.unit = units[0];

    const archetypes = this.parent.items.filter((i) => i.type === "archetype");
    if (archetypes.length > 0) this.archetype = archetypes[0];

    if (this.career.unit && !this.career.rank?.name) {
      const firmId = this.career.unit.system.firm;
      const firmsPack = game.settings.get("underground", "firmsCompendium");
      if (firmsPack) {
        const pack = game.packs.get(firmsPack);
        if (pack) {
          const firmIndex = await pack.getDocuments();
          const firm = firmIndex.filter((i) => i._id == firmId);
          if (firm.length == 1) {
            this.career.rank = firm[0].system.ranks[0];
          }
        }
      }
    }

    this.budget.total = this.budget.recruiting + this.budget.geneticDesign 
      + this.budget.geneticSurgery + this.budget.reconditioning;
    
    this.budget.recruitmentPoints = Math.floor(this.budget.recruiting / 100000);
    this.budget.enhancementPoints = Math.floor(this.budget.geneticDesign / 100000);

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

    let tolerance = 10; // TBD: swap with configrable base per char
    let topRating = 0;
    let enhancements = this.parent.items.filter((i) => i.type === "enhancement");
    for (const enhancement of enhancements) {
      if (enhancement.system.stress.continuous) tolerance += -enhancement.system.stress.total;
      const startRating = enhancement.system.rating.base + CONFIG.UNDERGROUND.surgery[enhancement.system.rating.surgery];
      if (startRating > topRating) {
        topRating = startRating;
        this.career.suggestedPsychosis = enhancement.system.psychosis;
      }
    }
    this.career.medication = this.career.psychosis in CONFIG.UNDERGROUND.medication ?
      CONFIG.UNDERGROUND.medication[this.career.psychosis] : "";
    this.resources.stress.tolerance = tolerance;
    this.resources.stress.max = this.resources.stress.tolerance + this.resources.stress.medication;
  }
}

export class NPCDataModel extends ActorDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      background: new HTMLField({ required: true, blank: true }),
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
}

export class GearDataModel extends ItemDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      cost: new NumberField({ required: true, integer: true }),
      availability: new StringField({ required: true, blank: true, initial: "a" }),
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
    const units = this.parent.actor.items.filter((i) => i.type === "unit");
    if (units.length > 0) {
      ui.notifications.warn("UNDERGROUND.Validation.OnlyOneUnit", {localize: true,});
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
      attribute: new StringField({ required: true, blank: true }),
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
  }

  prepareActorDerivedData() {
    super.prepareActorDerivedData();

    let actor = this.parent?.actor;
    if (!actor) return;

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
        surgery: new StringField({ required: true, blank: true, initial: "d" }),
        improvement: new NumberField({ required: true, blank: true, integer: true }),
        total: new NumberField({ required: true, blank: true, integer: true, positive: true }),
      }),
      max: new NumberField({ required: true, blank: true, integer: true, positive: true }),
      stress: new SchemaField({
        base: new NumberField({ required: true, blank: true, integer: true }),
        rating: new NumberField({ required: true, blank: true, integer: true, positive: true }),
        continuous: new BooleanField({ required: true, initial: false }),
        reconditioning: new StringField({ required: true, blank: true, initial: "d" }),
        total: new NumberField({ required: true, blank: true, integer: true }),
      }),
      psychosis: new StringField({ required: true, blank: true }),
      bonus: new HTMLField({ required: true, blank: true }),
      bonusSelected: new BooleanField({ required: true, initial: false }),
      limitation: new HTMLField({ required: true, blank: true }),
      limitationSelected: new BooleanField({ required: true, initial: false }),
      attributeBonus: new NumberField({ required: true, blank: true, integer: true }),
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
    this.rating.total = this.rating.base + surgeryBonus + this.rating.improvement;
    this.rating.total = Math.min(this.rating.total, this.max);
    if (this.rating.total) {
      let ratingUnimproved = Math.min(this.rating.base + surgeryBonus, this.max);
      this.stress.base = Math.floor(ratingUnimproved / this.stress.rating);
      this.stress.total = this.stress.base + reconditioningBonus;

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

      if (this.rating.total >= 1 && this.rating.total <= 4) {
        this.attributeBonus = 1;
      } else if (this.rating.total >= 5 && this.rating.total <= 8) {
        this.attributeBonus = 2;
      } else if (this.rating.total >= 9 && this.rating.total <= 12) {
        this.attributeBonus = 3;
      } else if (this.rating.total >= 13 && this.rating.total <= 15) {
        this.attributeBonus = 4;
      } else if (this.rating.total >= 16 && this.rating.total <= 18) {
        this.attributeBonus = 5;
      } else if (this.rating.total >= 19 && this.rating.total <= 20) {
        this.attributeBonus = 6;
      } else if (this.rating.total == 21) {
        this.attributeBonus = 7;
      } else if (this.rating.total == 22) {
        this.attributeBonus = 8;
      } else if (this.rating.total >= 23) {
        this.attributeBonus = 8 + this.rating.total - 22;
      }

      const attributePaths = [
        "system.attributes.strength.enhancement",
        "system.attributes.speed.enhancement",
        "system.attributes.dexterity.enhancement",
        "system.attributes.resilience.enhancement",
        "system.attributes.intellect.enhancement",
      ];
      for (const effect of this.parent.effects) {
        let newChanges = [];
        for (const change of effect.changes) {
          let newChange = change;
          if (attributePaths.includes(change.key)) {
            newChange.value = this.attributeBonus;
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
      weaponType: new StringField({ required: true, blank: true }),
      accuracy: new NumberField({ required: true, integer: true, initial: 0 }),
      skill: new StringField({ required: true, blank: true }),
      rating: new NumberField({ required: true, integer: true }),
      penetration: new NumberField({ required: true, integer: true }),
      damage: new SchemaField({
        d: new StringField({ required: true, blank: true }),
        c: new StringField({ required: true, blank: true }),
        b: new StringField({ required: true, blank: true }),
        a: new StringField({ required: true, blank: true }),
      }),
      range: new SchemaField({
        short: new NumberField({ required: true, integer: true }),
        medium: new NumberField({ required: true, integer: true }),
        long: new NumberField({ required: true, integer: true }),
      }),
      ammo: new SchemaField({
        type: new StringField({ required: true, blank: true }),
        value: new NumberField({ required: true, integer: true, initial: 0 }),
        max: new NumberField({ required: true, integer: true }),
      }),
      rate: new StringField({ required: true, blank: true, initial: "1" }),
      strength: new NumberField({ required: true, integer: true }),
      resilience: new NumberField({ required: true, integer: true }),
      secondary: new ArrayField(
        new SchemaField({
          name: new StringField({ required: true, blank: true }),
          weaponType: new StringField({ required: true, blank: true }),
          accuracy: new NumberField({ required: true, integer: true, initial: 0 }),
          skill: new StringField({ required: true, blank: true }),
          rating: new NumberField({ required: true, integer: true }),
          penetration: new NumberField({ required: true, integer: true }),
          damage: new SchemaField({
            d: new StringField({ required: true, blank: true }),
            c: new StringField({ required: true, blank: true }),
            b: new StringField({ required: true, blank: true }),
            a: new StringField({ required: true, blank: true }),
          }),
          range: new SchemaField({
            short: new NumberField({ required: true, integer: true }),
            medium: new NumberField({ required: true, integer: true }),
            long: new NumberField({ required: true, integer: true }),
          }),
          ammo: new SchemaField({
            type: new StringField({ required: true, blank: true }),
            value: new NumberField({ required: true, integer: true, initial: 0 }),
            max: new NumberField({ required: true, integer: true }),
          }),
          rate: new StringField({ required: true, blank: true, initial: "1" }),
        })
      ),
    };
  }

  prepareActorDerivedData() {
    super.prepareActorDerivedData();

    let actor = this.parent?.actor;
    if (!actor) return;

    const skill = actor.items.filter((i) => {
      if (i.type !== "skill") return false;
      const specialty = i.system.specialties.filter((s) => s.name === this.skill);
      return specialty.length === 1;
    });
    if (skill.length === 1) {
      const specialty = skill[0].system.specialties.filter((s) => s.name === this.skill);
      if (specialty.length === 1) {
        this.rating = specialty[0].rating;
      }
    }
    if ((this.accuracy > 0 && skill[0].system.skilled) || this.accuracy < 0) {
      this.rating += this.accuracy;
    }

    for (const secondary of this.secondary) {
      const skill2 = actor.items.filter((i) => {
        if (i.type !== "skill") return false;
        const specialty = i.system.specialties.filter((s) => s.name === secondary.skill);
        return specialty.length === 1;
      });
      if (skill2.length === 1) {
        const specialty = skill2[0].system.specialties.filter((s) => s.name === secondary.skill);
        if (specialty.length === 1) {
          secondary.rating = specialty[0].rating;
        }
      }
      if ((secondary.accuracy > 0 && skill2[0].system.skilled) || secondary.accuracy < 0) {
        secondary.rating += secondary.accuracy;
      }
    }
  }
}

export class ArmorDataModel extends GearDataModel {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      strength: new NumberField({ required: true, integer: true }),
      resilience: new NumberField({ required: true, integer: true }),
      combinable: new BooleanField({ required: true, initial: false }),
      worn: new BooleanField({ required: true, initial: false }),
    };
  }
}
