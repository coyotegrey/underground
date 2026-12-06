export async function createMacro(data, slot) {
  if (!data.fromInternal) return;

  const item = await Item.implementation.fromDropData(data);
  if (!item) return false;

  const macroData = {
    name: item.name,
    type: "script",
    scope: "actor",
    img: item.img,
    command: `game.underground.itemMacroHandler("${item.name}");`,
    flags: { "underground.itemMacro": true }
  };
  const macro = game.macros.find(m => (m.name === macroData.name) && (m.command === macroData.command))
    || await Macro.create(macroData);
  
  game.user.assignHotbarMacro(macro, slot);
}

export function itemMacroHandler(name) {
  const speaker = ChatMessage.getSpeaker();
  const actor = (speaker => {
    if (speaker.scene && speaker.token) {
      const scene = game.scenes.get(speaker.scene);
      const token = scene?.tokens.get(speaker.token);
      if (token) return token.actor;
    }
    return game.actors.get(speaker.actor);
  })(speaker);
  if (!actor) return ui.notifications.warn("UNDERGROUND.Validation.ActorNotSelected");

  const item = actor ? actor.items.find(i => i.name === name) : null;
  if (!item) return ui.notifications.warn("UNDERGROUND.Validation.ItemNotFound");;

  return item.roll();
}
