// Example: "system.secondary." @index ".range.short"
export function formatArrayFields(arrayName, field, index, ignore, path = "") {
  let html = "";
  for (const [k,v] of Object.entries(field)) {
    const fieldPath = `${path}.${k}`;
    if (ignore.includes(fieldPath)) continue;
    if (v && typeof v === "object") {
      html += formatArrayFields(arrayName, v, index, ignore, fieldPath);
    } else if (v) {
      html += `<input type="hidden" name="system.${arrayName}.${index}${fieldPath}" value="${v}" />`;
    }
  }
  return html;
}

/**
 * Used to prefix a number with + or -.
 * A return of minus is not needed since negative numbers already have "-".
 * 
 * @param {number} value - the number to check for sign 
 * @returns {string} - "+" if positive or "" if negative
 */
export function getNumberSign(value) {
  return Math.sign(value) === -1 ? "" : "+";
}

/**
 * Determine success grade from challenge roll difference.
 * 
 * @param {number} difference - the difference between two rolls; positive is higher for the attacker
 * @returns {string} - the letter grade, A to F
 */
export function getGrade(difference) {
  if (difference < 1) return "F";
  if (difference < 4) return "D";
  if (difference < 8) return "C";
  if (difference < 11) return "B";
  return "A";
}

export function getDamageLine(damage) {
  return `${damage.d}/${damage.c}/${damage.b}/${damage.a}`;
}

export function getDamageLineHtml(damage) {
  return `<div class='abbr'>${getDamageLine(damage)}</div>`;
}

export function getDamageLineFromRating(rating) {
  if (rating < 4) {
    return "stn/stn/ko/lw";
  } else if (rating < 7) {
    return "stn/ko/ko/lw";
  } else if (rating < 13) {
    return "stn/ko/lw/mw";
  } else if (rating < 25) {
    return "ko/lw/lw/mw";
  } else {
    return "ko/lw/mw/hw";
  }
}

export function getDamageLineHtmlFromRating(rating) {
  return `<div class='abbr'>${getDamageLineFromRating(rating)}</div>`;
}

/**
 * Get a structured range object from a string line.
 * 
 * @param {string} text - the line, in the format of s/m/l
 * @returns {object} structured range object in the format of {short: s, medium: m, long: l}
 */
export function getRangeDataFromLine(text) {
  const results = text.match(/-?\d+/g);
  return {
    short: parseInt(results[0]) || 0,
    medium: parseInt(results[1]) || 0,
    long: parseInt(results[2]) || 0
  };
}

/**
 * Get a string line form an object of range data.
 * 
 * @param {object} data - structured range object in the format of {short: s, medium: m, long: l}
 * @returns {string} the line, in the format of s/m/l
 */
export function getRangeLineFromData(data) {
  return `${data.short}/${data.medium}/${data.long}`;
}

export function addRangeLines(a, b) {
  const aData = getRangeDataFromLine(a);
  const bData = getRangeDataFromLine(b);
  return getRangeLineFromData({
    short: aData.short + bData.short,
    medium: aData.medium + bData.medium,
    long: aData.long + bData.long
  });
}

/**
 * Get a structured damage object from a string line.
 * 
 * @param {string} text - the line, in the format of D/C/B/A
 * @returns {object} structured damage object in the format of {d: d, c: c, b: b, a: a}
 */
export function getDamageDataFromLine(text) {
  const results = text.split("/");
  return {
    d: results[0].toLowerCase(),
    c: results[1].toLowerCase(),
    b: results[2].toLowerCase(),
    a: results[3].toLowerCase()
  };
}
