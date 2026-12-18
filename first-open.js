import { preferences } from "./reader-rules.js?v=0.3.171";
import { PRAYER_TIME_OPTIONS } from "./prayer-calendar.js?v=0.3.171";

const KEY = "simple-liturgy.first-open";
const readerKeys = [
  ...Object.values(preferences).map(option => option.key),
  ...Object.keys(PRAYER_TIME_OPTIONS).map(office => `simple-liturgy.prayer-reminders.${office}`),
  "simple-liturgy.noonday-enabled", "simple-liturgy.compline-enabled",
  "simple-liturgy.feast-links-enabled", "simple-liturgy.analytics-enabled",
];

function validDraft(draft) {
  return Number.isInteger(draft?.step) && draft.step >= 1 && draft.step <= 5
    && preferences["prayer-format"].choices.includes(draft.format)
    && preferences["scripture-mode"].choices.includes(draft.scripture)
    && preferences["psalm-display"].choices.includes(draft.psalms)
    && typeof draft.noondayEnabled === "boolean" && typeof draft.complineEnabled === "boolean";
}

// The persistent marker survives updates. Only the presenting tab keeps a
// draft, and only an automatic shell replacement may carry it across loads.
export function startFirstOpen({ storage, session, controlled, stamp = null, show }) {
  const hasSettings = () => readerKeys.some(key => storage.getItem(key) !== null);
  let saved;
  try { saved = JSON.parse(session.getItem(KEY)); } catch {}
  try { session.removeItem(KEY); } catch {}
  let attempt;
  let draft;
  try {
    const marker = storage.getItem(KEY);
    if (marker === null) {
      if (controlled || hasSettings()) {
        storage.setItem(KEY, "legacy");
        return { legacy: true };
      }
      // Probe durable storage before interrupting a reader in private mode.
      storage.setItem(KEY + ".probe", "1");
      storage.removeItem(KEY + ".probe");
      attempt = `active-${Date.now()}-${Math.random()}`;
      draft = {
        step: 1, format: preferences["prayer-format"].choices[0],
        scripture: preferences["scripture-mode"].choices[0], psalms: preferences["psalm-display"].choices[0],
        noondayEnabled: false, complineEnabled: false,
      };
    } else if (marker.startsWith("active-") && saved?.attempt === marker && !hasSettings()
        && (saved.takeover === true || (stamp && stamp !== saved.stamp)) && validDraft(saved.draft)) {
      attempt = marker;
      draft = saved.draft;
    } else {
      return { legacy: marker === "legacy" };
    }
    show();
    storage.setItem(KEY, attempt);
  } catch {
    return {};
  }

  function save(takeover = false) {
    try { session.setItem(KEY, JSON.stringify({ attempt, stamp, takeover, draft })); } catch {}
  }

  function finish(completed) {
    try { session.removeItem(KEY); } catch {}
    try {
      if (storage.getItem(KEY) !== attempt || hasSettings()) return false;
      storage.setItem(KEY, completed ? "completed" : "skipped");
    } catch {
      // The app can still apply the choices in memory if storage was lost.
    }
    return true;
  }

  save();
  return { draft, save, finish };
}
