export class UndergroundCombat extends Combat {

  // Winner: initiative + speed + dexterity + intellect
  _sortCombatants(a, b) {
    const ia = UndergroundCombat.calculateInitiative(a, a.actor);
    const ib = UndergroundCombat.calculateInitiative(b, b.actor);
    return (ib - ia) || (a.id > b.id ? 1 : -1);
  }

  static calculateInitiative(combatant, actor) {
    let f = Number.isNumeric(combatant.initiative) ? combatant.initiative : -Infinity;
    if (f === -Infinity || !actor) return f;
    f += actor.system.attributes.speed.total / 10;
    f += actor.system.attributes.dexterity.total / 100;
    f += actor.system.attributes.intellect.total / 1000;
    return f;
  }
}