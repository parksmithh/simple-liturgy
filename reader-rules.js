// Also bundled into the classic Kindle script. The first option is the default.
export var preferences = {
  theme: { key: "daily-office-theme", choices: ["system", "light", "dark"] },
  "prayer-format": { key: "simple-liturgy.prayer-format", choices: ["simple", "full"] },
  "scripture-mode": { key: "simple-liturgy.scripture", choices: ["off", "web", "kjv"] },
  "psalm-display": { key: "simple-liturgy.psalm-display", choices: ["together", "by-time-of-day"] }
};

export function preference(name, value) {
  var choices = preferences[name].choices;
  return choices.indexOf(value) < 0 ? choices[0] : value;
}

export function cutoffHour(traditional) {
  return traditional ? 14 : 12;
}

export function commonOffice(date, traditional) {
  return date.getHours() < cutoffHour(traditional) ? "morning" : "evening";
}

export function scriptureStatus(failed) {
  return failed ? "Couldn’t load Scripture." : "Loading Scripture…";
}

export function unavailableNote() {
  return "This passage is not in this translation.";
}
