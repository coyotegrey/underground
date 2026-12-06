class UndergroundGrid {

  static unitsToDistance(units) {
    if (!units || !units in CONFIG.UNDERGROUND.benchmarks) return;
    let distance = CONFIG.UNDERGROUND.benchmarks[units].distance;
    if (distance.includes("feet")) {
      distance = parseInt(distance);
    } else if (distance.includes("yard")) {
      distance = parseInt(distance) * 3;
    } else if (distance.includes("mile")) {
      let miles = parseInt(distance.replace("1/2", "").replace("1/4", "")) || 0;
      if (distance.includes("1/4")) miles += 0.25;
      if (distance.includes("1/2")) miles += 0.5;
      distance = miles * 5280;
    }
    return distance;
  }

  static distanceToUnits(distance) {
    let units = 999;
    for (const [k, v] of Object.entries(CONFIG.UNDERGROUND.benchmarks)) {
      let feet = 0;
      if (v.distance.includes("feet")) {
        feet = parseInt(v.distance);
      } else if (v.distance.includes("yard")) {
        feet = parseInt(v.distance) * 3;
      } else if (v.distance.includes("mile")) {
        let miles = parseInt(v.distance.replace("1/2", "").replace("1/4", "")) || 0;
        if (v.distance.includes("1/4")) miles += 0.25;
        if (v.distance.includes("1/2")) miles += 0.5;
        feet = miles * 5280;
      }
      if (distance <= feet && parseInt(k) < units) {
        units = parseInt(k);
      }
    }
    return units;
  }
  
}

class UndergroundRegion extends foundry.canvas.placeables.Region {
  _formatMeasuredDistance(distance) {
    const rulerUnits = game.settings.get("underground", "rulerUnits") || false;
    if (!rulerUnits) return super._formatMeasuredDistance(distance);

    const units = UndergroundGrid.distanceToUnits(distance);
    const unitsLabel = game.i18n.format("UNDERGROUND.UI.Units");
    return `${units} ${unitsLabel}`;
  }
}

class UndergroundRuler extends foundry.canvas.interaction.Ruler {
  _getWaypointLabelContext(waypoint, state) {
    const context = super._getWaypointLabelContext(waypoint, state);
    if (!context) return;

    const rulerUnits = game.settings.get("underground", "rulerUnits") || false;
    if (rulerUnits) {
      const distance = UndergroundGrid.distanceToUnits(context.distance.total);
      const unitsLabel = game.i18n.format("UNDERGROUND.UI.Units");
      context.cost = { total: distance, units: unitsLabel };
      context.distance = { total: distance, units: unitsLabel };
    }

    return context;
  }
}

class UndergroundTokenRuler extends foundry.canvas.placeables.tokens.TokenRuler {
  _getWaypointStyle(waypoint) {
    if ( !waypoint.explicit && waypoint.next && waypoint.previous && waypoint.actionConfig.visualize
      && waypoint.next.actionConfig.visualize && (waypoint.action === waypoint.next.action)
      && (waypoint.unreachable || !waypoint.next.unreachable) ) return { radius: 0 };
    const user = game.users.get(waypoint.userId);
    const scale = canvas.dimensions.uiScale;
    const style = {radius: 6 * scale, color: user?.color ?? 0x000000, alpha: waypoint.explicit ? 1 : 0.5};
    return this.#getSpeedBasedStyle(waypoint, style);
  }

  _getSegmentStyle(waypoint) {
    const style = super._getSegmentStyle(waypoint);
    return this.#getSpeedBasedStyle(waypoint, style);
  }

  _getGridHighlightStyle(waypoint, offset) {
    const style = super._getGridHighlightStyle(waypoint, offset);
    return this.#getSpeedBasedStyle(waypoint, style);
  }

  #getSpeedBasedStyle(waypoint, style) {
    const isSameClient = game.user.id in this.token._plannedMovement;
    if ( !isSameClient ) return style;

    const movement = this.token.actor?.system.movement;
    if ( !movement ) return style;

    const cost = UndergroundGrid.distanceToUnits(waypoint.measurement.cost);

    const { move, faster, top, beyond } = CONFIG.UNDERGROUND.tokenRulerColors;
    if ( cost <= movement.move ) {
      style.color = move;
    } else if ( cost <= movement.faster ) {
      style.color = faster;
    } else if ( cost <= movement.top ) {
      style.color = top;
    } else {
      style.color = beyond;
    }
    return style;
  }

  _getWaypointLabelContext(waypoint, state) {
    const context = super._getWaypointLabelContext(waypoint, state);
    if (!context) return;

    const rulerUnits = game.settings.get("underground", "rulerUnits") || false;
    if (rulerUnits) {
      const distance = UndergroundGrid.distanceToUnits(context.distance.total);
      const unitsLabel = game.i18n.format("UNDERGROUND.UI.Units");
      context.cost = { total: distance, units: unitsLabel };
      context.distance = { total: distance, units: unitsLabel };
    }

    return context;
  }
}

export { UndergroundRegion, UndergroundGrid, UndergroundRuler, UndergroundTokenRuler };