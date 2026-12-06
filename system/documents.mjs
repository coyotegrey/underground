import { UndergroundRolls } from "./rolls.mjs";
import { getDamageLine, getDamageLineHtml } from "./utils.mjs";

export class UndergroundActor extends Actor {
  prepareDerivedData() {
    super.prepareDerivedData();
  }

  async _preCreate(data, options, user) {
    if ((await super._preCreate(data, options, user)) === false) return false;

    // Configure prototype token settings
    const prototypeToken = {};
    if (this.type === "character") {
      Object.assign(prototypeToken, {
        sight: { enabled: true },
        actorLink: true,
        disposition: CONST.TOKEN_DISPOSITIONS.FRIENDLY,
        displayName: CONST.TOKEN_DISPLAY_MODES.HOVER,
        displayBars: CONST.TOKEN_DISPLAY_MODES.HOVER,
        bar1: {
          attribute: "resources.woundLevel",
        },
        bar2: {
          attribute: "resources.stress",
        },
      });
    } else {
      Object.assign(prototypeToken, {
        sight: { enabled: false },
        actorLink: false,
        disposition: CONST.TOKEN_DISPOSITIONS.NEUTRAL,
        displayName: CONST.TOKEN_DISPLAY_MODES.HOVER,
        displayBars: CONST.TOKEN_DISPLAY_MODES.HOVER,
        bar1: {
          attribute: "resources.woundLevel",
        },
        bar2: {
          attribute: "resources.stress",
        },
      });
    }
    this.updateSource({ prototypeToken });
  }

  async _preUpdate(changed, options, user) {
    if ( (await super._preUpdate(changed, options, user)) === false ) return false;

    if (!!changed.system?.resources?.woundLevel) {
      foundry.utils.setProperty(changed, "system.woundLevel", 
        CONFIG.UNDERGROUND.woundValueLevels[changed.system.resources.woundLevel.value]
      );
    }
    
    foundry.utils.setProperty(options, "underground.stress", { ...this.system.resources.stress });
    foundry.utils.setProperty(options, "underground.woundLevel", this.system.woundLevel);
  }

  async _onUpdate(data, options, userId) {
    super._onUpdate(data, options, userId);

    ["stress", "woundLevel"].forEach((i) => {
      if ((!!data.system?.resources?.[i] || !!data.system?.[i]) && !!options.underground[i]) {
        let change = "";
        if (i === "woundLevel") {
          const oldValue = options.underground.woundLevel;
          const newValue = this.system.woundLevel;
          change = game.i18n.format(CONFIG.UNDERGROUND.woundLevels[newValue]);

          if (oldValue === newValue) return;
        } else {
          const oldValue = this.system.resources[i];
          const newValue = options.underground[i];
          change = (oldValue.value - newValue.value).signedString();

          if (!change) return;
        }

        const fill = CONFIG.UNDERGROUND.resourceColors[i];

        this.getActiveTokens(true, true).forEach((token) => {
          if (!token.object?.visible || token.isSecret) return;

          const t = token.object;
          canvas.interface.createScrollingText(t.center, change, {
            anchor: CONST.TEXT_ANCHOR_POINTS.TOP,
            fontSize: 48,
            fill: fill,
            stroke: 0x000000,
            strokeThickness: 4,
            jitter: 0.25
          });
        });
      }
    });

    if (this.isDead()) {
      this.toggleStatusEffect("unconscious", { active: false });
      this.toggleStatusEffect("stunned", { active: false });
      this.toggleStatusEffect("evading", { active: false });
      this.toggleStatusEffect("recoil", { active: false });
    } else if (this.isUnconscious()) {
      this.toggleStatusEffect("unconscious", { active: true });
      this.toggleStatusEffect("stunned", { active: false });
      this.toggleStatusEffect("evading", { active: false });
    }

    if (this.inCombat) {
      // NOT NEEDED? But also, targets all tokens instead of the target token
      // const combatants = game.combat.getCombatantsByActor(this.id);
      // for (const i in combatants) {
      //   const combatant = combatants[i];
      //   await combatant.update({ defeated: this.isDead() });
      // }
      this.toggleStatusEffect("dead", { overlay: this.isDead(), active: this.isDead() });
    } else {
      this.toggleStatusEffect("dead", { active: this.isDead() });
    }
  }

  isUnconscious() {
    return this.system.woundLevel === "in";
  }

  isDead() {
    return this.system.woundLevel === "kl";
  }

  applyRecoil() {
    this.toggleStatusEffect("recoil", {active: true});
  }
}

export class UndergroundItem extends Item {

  async _preCreate(data, options, user) {
    if ((await super._preCreate(data, options, user)) === false) return false;

    // Configure default image
    if (!this.type in CONFIG.UNDERGROUND.defaultImages.Item) return;
    if (this.img !== "icons/svg/item-bag.svg") return;
    const img = CONFIG.UNDERGROUND.defaultImages.Item[this.type];

    this.updateSource({ img });
  }

  async roll(options={}) {
    if (!this.actor) return;

    const { specialtyId, secondaryId } = options;
    let dataset = {
      itemId: this._id
    };

    if (this.type === "skill") {

      const specialty = specialtyId ? this.system.specialties[specialtyId] : null;
      const unskilled = specialty?.unskilledRoll || !specialty && !this.system.skilled ?
        game.i18n.localize("UNDERGROUND.UI.UnskilledLabel") : "";
      const label = game.i18n.format("UNDERGROUND.UI.ChallengeLabel", {
        name: specialty ? `${specialty?.name}${unskilled}` : `${this.name}${unskilled}`
      });

      dataset = {...dataset, ...{
        roll: specialty ? specialty.rating : this.system.rating,
        skill: specialty ? specialty.name : this.name,
        label,
      }};

    } else if (this.type === "enhancement") {

      const label = game.i18n.format("UNDERGROUND.UI.ChallengeLabel", {
        name: this.name
      });

      dataset = {...dataset,
        label,
        roll: this.system.challenge === CONFIG.UNDERGROUND.difficultyTypes.handToHand ?
          this.actor.system.combat.punch.rating :
          this.system.rating.total,
        difficultyType: this.system.challenge,
        difficultySubtype: this.system.challengeVs,
        modifiers: this.system.modifierGroup,
        shortRange: this.system.rating.ranged,
      };

      if (this.system.damage.d) {
        dataset = {...dataset,
          penetration: this.system.rating.total,
          penetrationLabel: game.i18n.format("UNDERGROUND.UI.PenetrationChallengeLabel", { name: this.name }),
          penetrationTooltip: getDamageLineHtml(this.system.damage),
          damage: getDamageLine(this.system.damage),
        };
      }

      if (this.system.thrown) {
        dataset.thrown = this.system.rating.total;
      }

      if (this.system.challenge === UndergroundRolls.ROLL_TYPES.STANDARD) {
        dataset.type = UndergroundRolls.ROLL_TYPES.STANDARD;
      }

    } else if (this.type === "weapon") {

      const secondary = secondaryId ? this.system.secondary[secondaryId] : null;

      const label = game.i18n.format("UNDERGROUND.UI.ChallengeLabel", {
        name: secondary?.name || this.name
      });
      const penetrationLabel = game.i18n.format("UNDERGROUND.UI.PenetrationChallengeLabel", {
        name: secondary?.name || this.name
      });

      dataset = {...dataset,
        label, penetrationLabel, secondaryId,
        roll: secondary?.rating || this.system.rating,
        difficultyType: secondary?.weaponType || this.system.weaponType,
        modifiers: "toHitMods",
        shortRange: secondary?.ammoRange.short || this.system.ammoRange.short,
        mediumRange: secondary?.ammoRange.medium || this.system.ammoRange.medium,
        longRange: secondary?.ammoRange.long || this.system.ammoRange.long,
        penetration: secondary?.penetration.total || this.system.penetration.total,
      };

      if (secondary?.damage.d) {
        dataset = {...dataset,
          penetrationTooltip: getDamageLineHtml(this.system.ammoDamage),
          damage: getDamageLine(this.system.ammoDamage),
        };
      } else if (!secondary && this.system.damage.d) {
        dataset = {...dataset,
          penetrationTooltip: getDamageLineHtml(this.system.damage),
          damage: getDamageLine(this.system.damage),
        };
      }

      if (secondary?.longDamage) {
        dataset = {...dataset,
          penetrationTooltip: getDamageLineHtml(secondary.longDamage),
          damage: getDamageLine(secondary.longDamage),
        };
      } else if (!secondary && this.system.longDamage) {
        dataset = {...dataset,
          penetrationTooltip: getDamageLineHtml(this.system.longDamage),
          damage: getDamageLine(this.system.longDamage),
        };
      }

      if (secondary?.blast?.ammo) {
        dataset.blast = secondary.blast.ammo;
      } else if (!secondary && this.system.blast?.ammo) {
        dataset.blast = this.system.blast.ammo;
      }

      if (secondary?.recoil) {
        dataset.recoil = true;
      } else if (!secondary && this.system.recoil) {
        dataset.recoil = true;
      }

    }

    UndergroundRolls.rollHandler.bind(this, new PointerEvent("pointerdown"), { dataset })();
  }

  async rollPenetration(options={}) {
    if (!this.actor) return;

    const { secondaryId, shotsFired } = options;
    let dataset = {
      itemId: this._id,
      type: UndergroundRolls.ROLL_TYPES.STANDARD,
      difficultyType: UndergroundRolls.DIFFICULTY_TYPES.PENETRATION,
      modifiers: "penetrationMods",
      secondaryId, shotsFired
    };

    if (this.type === "enhancement") {

      const label = game.i18n.format("UNDERGROUND.UI.PenetrationChallengeLabel", {
        name: this.name
      });

      dataset = {...dataset,
        label,
        roll: this.system.rating.total,
        damage: `${this.system.damage.d}/${this.system.damage.c}/${this.system.damage.b}/${this.system.damage.a}`,
      };

      if (this.system.willpower) {
        dataset.difficultySubtype = "willpower";
      }

    } else if (this.type === "weapon") {

      const secondary = secondaryId ? this.system.secondary[secondaryId] : null;

      const label = game.i18n.format("UNDERGROUND.UI.PenetrationChallengeLabel", {
        name: secondary?.name || this.name
      });

      dataset = {...dataset,
        label,
        roll: secondary?.penetration.total || this.system.penetration.total,
      };

      if (secondary?.ammoDamage.d) {
        dataset.damage = getDamageLine(secondary.ammoDamage);
      } else if (!secondary && this.system.ammoDamage.d) {
        dataset.damage = getDamageLine(this.system.ammoDamage);
      }

      if (secondary?.longDamage) {
        dataset.damageLong = getDamageLine(secondary.longDamage);
      } else if (!secondary && this.system.longDamage) {
        dataset.damageLong = getDamageLine(this.system.longDamage);
      }
    }

    UndergroundRolls.rollHandler.bind(this, new PointerEvent("pointerdown"), { dataset })();
  }

  shotsPerTurn(secondaryId) {
    const rate = secondaryId && secondaryId >= 0 ?
      this.system.secondary[secondaryId].rate :
      this.system.rate;
    if (this.type !== "weapon") return;
    if (!rate) return 0;
    return rate.includes("1/") ? parseInt(rate.replace("1/","")) : 1;
  }

}
