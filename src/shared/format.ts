import { monthOf } from "@/shared/dayRank";

/** « 1 point », « 3 points » (plural defaults to `${singular}s`). */
export const plural = (count: number, singular: string, pluralForm = `${singular}s`): string =>
  `${count} ${count === 1 ? singular : pluralForm}`;

/** "2026-11-21" → « 21 nov. ». */
export const formatDay = (isoDate: string): string =>
  new Date(`${isoDate}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

const FRENCH_MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/**
 * A stored day label as shown: the internal « Today » → « Aujourd'hui »; an English « 12 Nov » → « 12 nov. »;
 * anything else as it is.
 */
export const displayDay = (day: string): string => {
  if (day === "Today") return "Aujourd'hui";
  const match = day.match(/^(\d{1,2}) ([A-Z][a-z]{2})$/);
  const month = match ? monthOf(match[2]) : 0;
  return match && month ? `${match[1]} ${FRENCH_MONTHS[month - 1]}` : day;
};

/** An author as stored (internal keys « You », « Shared link ») → as shown (« Vous », « Lien partagé »). */
export const displayWho = (who: string): string =>
  who === "You" ? "Vous" : who === "Shared link" ? "Lien partagé" : who.replace("(Freeda expert)", "(expert Freeda)");

/** Initials shown in an avatar for a comment author. */
export const initialsOf = (who: string): string =>
  who === "You" || who === "Vous"
    ? "PS"
    : who.startsWith("Rachid")
      ? "RH"
      : who === "Freeda"
        ? "F"
        : who === "Shared link" || who === "Lien partagé"
          ? "LP"
          : who
              .split("(")[0]
              .replace(/[^A-Za-zÀ-ÿ ]/g, "")
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((word) => word[0])
              .join("")
              .toUpperCase();
