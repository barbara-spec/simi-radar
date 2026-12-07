/** Month abbreviation (French « déc. », « févr. », or English « Dec ») → month number. */
const MONTHS: Record<string, number> = {
  janv: 1, jan: 1,
  févr: 2, fevr: 2, fév: 2, feb: 2,
  mars: 3, mar: 3,
  avr: 4, apr: 4,
  mai: 5, may: 5,
  juin: 6, jun: 6,
  juil: 7, jul: 7,
  août: 8, aout: 8, aug: 8,
  sept: 9, sep: 9,
  oct: 10,
  nov: 11,
  déc: 12, dec: 12,
};

/** Month number of an abbreviation, 0 when unknown. */
export const monthOf = (month: string): number => MONTHS[month.toLowerCase().replace(/\.$/, "")] ?? 0;

/** Sort rank of a day label: « Today » last, « 14 nov. » before « 2 déc. » (month × 100 + day). */
export const dayRank = (day: string): number => {
  if (day === "Today" || day === "Aujourd'hui") return 10_000;
  const [date, month] = day.split(" ");
  return monthOf(month ?? "") * 100 + (parseInt(date ?? "", 10) || 0);
};
