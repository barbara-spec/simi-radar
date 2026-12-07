/** Freeda's severity grid: the three levels, their definitions and the mapping of the data risk (`g`, 4 to 1). */
export type SeverityKey = "critical" | "major" | "minor";

export type SeverityLevel = {
  key: SeverityKey;
  label: string;
  definition: string;
  /** Data risk values (`issue.g`) mapped to this level. */
  from: number[];
  tone: SeverityKey;
};

export const SEVERITY_LEVELS: SeverityLevel[] = [
  {
    key: "critical",
    label: "Critique",
    definition: "Bloque une autorisation ou une ouverture, ou touche à la sécurité des personnes ou de l'ouvrage.",
    from: [4],
    tone: "critical",
  },
  {
    key: "major",
    label: "Majeur",
    definition: "Impose une reprise de la conception avant la consultation ou les travaux, ou entraîne un surcoût ou un retard important.",
    from: [3],
    tone: "major",
  },
  {
    key: "minor",
    label: "Mineur",
    definition:
      "Une incohérence ou un manque dans les documents, sans effet sur l'autorisation, la sécurité ou le coût s'il est corrigé à l'indice suivant.",
    from: [2, 1],
    tone: "minor",
  },
];

export const severityOf = (g: number): SeverityLevel =>
  SEVERITY_LEVELS.find((level) => level.from.includes(g)) ?? SEVERITY_LEVELS[SEVERITY_LEVELS.length - 1];

export const severityLabel = (g: number): string => severityOf(g).label;

export const isCritical = (g: number): boolean => severityOf(g).key === "critical";

export type SeverityCounts = Partial<Record<SeverityKey, number>>;

export const countBySeverity = (values: number[]): SeverityCounts => {
  const counts: SeverityCounts = {};
  values.forEach((g) => {
    const key = severityOf(g).key;
    counts[key] = (counts[key] ?? 0) + 1;
  });
  return counts;
};
