export class UndergroundActor extends Actor {
  prepareDerivedData() {
    super.prepareDerivedData();
    
    const units = this.items.filter((i) => i.type === "unit");
    if (units.length > 0) this.system.career.unit = units[0];

    const archetypes = this.items.filter((i) => i.type === "archetype");
    if (archetypes.length > 0) this.system.archetype = archetypes[0];
  }

  async _preCreate(data, options, user) {
        if ((await super._preCreate(data, options, user)) === false) return false;

        // Configure prototype token settings
        const prototypeToken = {};
        if (['character'].includes(this.type))
            Object.assign(prototypeToken, {
                sight: { enabled: true },
                actorLink: true,
                disposition: CONST.TOKEN_DISPOSITIONS.FRIENDLY,
                displayName: CONST.TOKEN_DISPLAY_MODES.HOVER,
                displayBars: CONST.TOKEN_DISPLAY_MODES.HOVER,
                bar1: {
                  attribute: "resources.stress",
                },
                bar2: {
                  attribute: "karma",
                },
            });
        this.updateSource({ prototypeToken });
    }
}

export class UndergroundItem extends Item {}
