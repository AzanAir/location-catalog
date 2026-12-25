// Keep vowel signs in Indic scripts. Fold Latin accents and Arabic vocalization.
export function fold(text) {
  return text.toLowerCase().normalize("NFD")
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .replace(/[đð]/g, "d").replace(/æ/g, "ae").replace(/œ/g, "oe")
    .replace(/ı/g, "i").replace(/ß/g, "ss").replace(/ø/g, "o").replace(/ł/g, "l")
    .replace(/[\u064B-\u065F\u0670\u200C\u200D]/gu, "")
    .replace(/[\p{P}\p{Z}\s]+/gu, " ").trim();
}
