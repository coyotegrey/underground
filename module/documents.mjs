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
    if (changed?.system?.woundLevel) {
      switch (changed.system.woundLevel) {
        case "kl":
          this.toggleStatusEffect("dead", {active: true});
          this.toggleStatusEffect("unconscious", {active: false});
          this.toggleStatusEffect("stunned", {active: false});
          this.toggleStatusEffect("evading", {active: false});
          break;
        case "in":
          this.toggleStatusEffect("unconscious", {active: true});
          this.toggleStatusEffect("stunned", {active: false});
          this.toggleStatusEffect("evading", {active: false});
        default:
          this.toggleStatusEffect("dead", {active: false});
      }
    }
  }
}

export class UndergroundItem extends Item {}
