/* Bigger text for people who need it: the whole app scales (everything is sized in rem). */
const KEY = "text_size";
export const TEXT_SIZES = [
  { value: "normal", label: "A", scale: "100%" },
  { value: "large", label: "A+", scale: "112.5%" },
  { value: "xlarge", label: "A++", scale: "125%" },
];

export function getTextSize() {
  try {
    const v = localStorage.getItem(KEY);
    return TEXT_SIZES.some((s) => s.value === v) ? v : "normal";
  } catch {
    return "normal";
  }
}

export function applyTextSize(value = getTextSize()) {
  const size = TEXT_SIZES.find((s) => s.value === value) || TEXT_SIZES[0];
  document.documentElement.style.fontSize = size.scale;
}

export function setTextSize(value) {
  try { localStorage.setItem(KEY, value); } catch { /* optional */ }
  applyTextSize(value);
  window.dispatchEvent(new Event("charityhub:text-size"));
}

const CHOSEN_KEY = "first_run_choices_done";
export const firstRunDone = () => { try { return localStorage.getItem(CHOSEN_KEY) === "1"; } catch { return true; } };
export const markFirstRunDone = () => { try { localStorage.setItem(CHOSEN_KEY, "1"); } catch { /* optional */ } };
