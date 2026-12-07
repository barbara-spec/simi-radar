/** The project file as Freeda holds it (illustrative): folders of document names, nested at most once. */
export type FileFolder = {
  name: string;
  items: (string | FileFolder)[];
};

/** « PC6 · Vue d'insertion 1 », « … 2 »… */
const numbered = (prefix: string, count: number): string[] =>
  Array.from({ length: count }, (_, index) => `${prefix} ${index + 1}`);

export const FILE_FOLDERS: FileFolder[] = [
  {
    name: "Administratif",
    items: [
      "CERFA 13409*17",
      "Lettre de présentation",
      "Mandat au demandeur",
      "Titre de propriété",
      "Extrait cadastral",
      "Certificat d'urbanisme",
      "Estimation des taxes",
      "Bordereau des pièces",
      "Extrait Kbis",
      "Délégation de pouvoir",
    ],
  },
  { name: "PC01 · Plan de situation", items: ["PC1 · Plan de situation", "PC1 · Vue aérienne"] },
  { name: "PC02 · Plan de masse", items: ["PC2 · Plan de masse", "PC2 · Plan de masse existant", "PC2 · Plan des réseaux"] },
  { name: "PC03 · Coupes", items: ["PC3 · Coupe AA", "PC3 · Coupe BB", "PC3 · Coupe CC"] },
  { name: "PC04 · Notice descriptive", items: ["PC4 · Notice descriptive", "PC4 · Tableau des matériaux"] },
  {
    name: "PC05 · Façades et toitures",
    items: [
      "PC5 · Façades",
      "PC5-5A · Façade nord",
      "PC5-5B · Façade sud",
      "PC5-5C · Plan de toiture",
      "PC5-5D · Façade est",
      "PC5-5E · Façade ouest",
    ],
  },
  { name: "PC06 · Insertion paysagère", items: numbered("PC6 · Vue d'insertion", 3) },
  { name: "PC07 · Photos proches", items: numbered("PC7 · Photo", 4) },
  { name: "PC08 · Photos lointaines", items: numbered("PC8 · Photo", 3) },
  {
    name: "PC39 · Accessibilité",
    items: [
      "PC39 · Notice d'accessibilité",
      "PC39 · Plan d'accessibilité, niveau 0",
      "PC39 · Plan d'accessibilité, niveau 1",
      "PC39 · Places de stationnement PMR",
      "PC39 · Détails des sanitaires PMR",
    ],
  },
  {
    name: "PC40 · Sécurité incendie",
    items: [
      "PC40 · Notice de sécurité",
      "PC40-40A · Plan de sécurité",
      "PC40 · Plan d'évacuation, niveau 0",
      "PC40 · Plan d'évacuation, niveau 1",
      "PC40 · Plan des poteaux incendie",
      "PC40 · Fiche de classement de sécurité",
    ],
  },
  { name: "PC98 · Eaux pluviales", items: ["PC98 · Notice eaux pluviales", "PC98 · Plan d'assainissement", "PC98 · Test d'infiltration"] },
  {
    name: "Plans d'architecte",
    items: [
      {
        name: "Niveau 0",
        items: ["Plan du centre, niveau 0", ...numbered("A", 6).map((unit) => `Plan cellule ${unit.replace(" ", "")}`)],
      },
      {
        name: "Niveau 1",
        items: ["Plan du centre, niveau 1", ...numbered("B", 4).map((unit) => `Plan cellule ${unit.replace(" ", "")}`)],
      },
      { name: "Technique", items: ["Plan technique de toiture", "Plan CVC", "Plan électricité"] },
    ],
  },
  {
    name: "Études",
    items: [
      { name: "Thermique", items: ["Attestation RE2020", "Étude thermique"] },
      { name: "Acoustique", items: ["Étude acoustique"] },
      { name: "Circulation", items: ["Étude d'impact sur la circulation", "Flux de livraison"] },
      { name: "Environnement", items: ["Diagnostic biodiversité", "Diagnostic pollution des sols", "Relevé des arbres"] },
    ],
  },
  {
    name: "Autorisation commerciale (CDAC)",
    items: ["Dossier CDAC", "Étude de marché", "Carte de la zone de chalandise", "Plan de merchandising", "Notice emploi"],
  },
  {
    name: "Correspondance",
    items: [
      "Compte rendu de la réunion préalable",
      "Avis du SDIS",
      "Avis de l'architecte des Bâtiments de France",
      "Courriel du service urbanisme",
      "Réponse du concessionnaire",
    ],
  },
];

/** Number of documents in a folder, sub-folders included. */
export const countDocuments = (folder: FileFolder): number =>
  folder.items.reduce<number>((sum, item) => sum + (typeof item == "string" ? 1 : countDocuments(item)), 0);

export const DOCUMENTS_IN_FILE = FILE_FOLDERS.reduce((sum, folder) => sum + countDocuments(folder), 0);

/** Clicking the drop zone adds these one by one (mock), then opens the file picker. */
export const DEMO_UPLOADS = [
  "PC5 · Façades · version E.pdf",
  "Notice de désenfumage.pdf",
  "Plan du local vélos.pdf",
  "Tableau des portes de sortie.xlsx",
];
