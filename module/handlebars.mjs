import { formatArrayFields } from "./utils.mjs";

export function registerHandlebarsHelpers() {
  // Handlebars.registerHelper("or", function(first, second) {
  //   return first || second;
  // });
  Handlebars.registerHelper("cost", function(text) {
    const formatted = Handlebars.escapeExpression(text).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") || "0";
    const result = `\$${formatted}`;
    return new Handlebars.SafeString(result);
  });
  Handlebars.registerHelper("modifier", function(number) {
    const result = Math.sign(number) === -1 ? `- ${Math.abs(number)}` : `+ ${number}`;
    return new Handlebars.SafeString(result);
  });
  Handlebars.registerHelper("lower", function(text) {
    return new Handlebars.SafeString(text.toString().toLowerCase());
  });
  Handlebars.registerHelper("add", function(text, value) {
    const result = (parseInt(text) || 0) + (parseInt(value) || 0);
    return new Handlebars.SafeString(result.toString());
  });
  Handlebars.registerHelper("notNone", function(text) {
    return text && text !== "None";
  });
  Handlebars.registerHelper("equal", function(text, value) {
    return text === value;
  });
  Handlebars.registerHelper("greater", function(text, value) {
    return (parseInt(text) || 0) > (parseInt(value) || 0);
  });
  Handlebars.registerHelper("less", function(text, value) {
    return (parseInt(text) || 0) < (parseInt(value) || 0);
  });
  Handlebars.registerHelper("attributeTooltip", function(name, values) {
    let tooltip = `<div><div class='label'>${name}</div><div class='att-grid'>`;
    let total = 0;
    let totalLabel = game.i18n.localize("Total");
    let first = true;
    for (const [k, v] of Object.entries(values)) {
      const add = parseInt(v) || 0;
      const plus = first || Math.sign(add) === -1 ? "" : "+";
      total += add;
      tooltip += `<div>${plus}${add}</div><div>${k}</div>`;
      first = false;
    }
    tooltip += `<div>${total}</div><div>${totalLabel}</div></div></div>`;
    return tooltip;
  });
  Handlebars.registerHelper("damageGrade", function(damage, grade) {
    const damages = damage.split("/");
    const grades = {
      D: 0,
      C: 1,
      B: 2,
      A: 3,
    }
    return damages[grades[grade]];
  });
  Handlebars.registerHelper("arrayFields", function(arrayName, field, index, ignore) {
    const html = formatArrayFields(arrayName, field, index, ignore);
    return html;
  });
  Handlebars.registerHelper("multiple", function(text) {
    const value = parseInt(text) || 0;
    let multiple = "";
    for (const [k,v] of Object.entries(CONFIG.UNDERGROUND.multiples)) {
      const key = parseInt(k);
      if (value >= key) multiple = v;
    }
    return multiple;
  });
  Handlebars.registerHelper("serialize", function(value) {
    return JSON.stringify(value);
  });
  Handlebars.registerHelper("installed", function(array, id) {
    return array.filter((i) => i.id === id).length > 0;
  });
  Handlebars.registerHelper("running", function(array, id) {
    return array.filter((i) => i.id === id && i.active).length > 0;
  });
}

export async function preloadHandlebarsTemplates() {
  const partials = [
    "systems/underground/templates/actor/parts/weapon_hit.hbs",
    "systems/underground/templates/actor/parts/weapon_penetration.hbs",
    "systems/underground/templates/chat/parts/penetration.hbs",
    "systems/underground/templates/chat/parts/modifier_options.hbs",
    "systems/underground/templates/item/parts/item_settings_header.hbs",
  ];

  const paths = {
    "tab-navigation": "templates/generic/tab-navigation.hbs",
  };
  for ( const path of partials ) {
    paths[path.replace(".hbs", ".html")] = path;
    paths[`underground.${path.split("/").pop().replace(".hbs", "")}`] = path;
  }

  return foundry.applications.handlebars.loadTemplates(paths);
}