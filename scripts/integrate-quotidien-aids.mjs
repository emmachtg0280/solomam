import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { canPublishInformation } from "../src/lib/publication.mjs";

// Aides sorties de Vie quotidienne le 18 décembre 2026 : elles relèvent du catalogue des aides.
// « vacaf » existait déjà en attente : ses faits 2026 sont complétés ici.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cataloguePath = path.join(root, "src/data/catalogue.json");
const reviewPath = path.join(root, "src/data/review.json");
const checkedAt = "2026-12-18";
const catalogue = JSON.parse(await readFile(cataloguePath, "utf8"));
const review = JSON.parse(await readFile(reviewPath, "utf8"));

const fact = (field, value, sourceId, validFor) => ({ field, status: value ? "verified" : "unverified", value, sourceIds: [sourceId], validFor });
const source = (id, label, url) => ({ id, label, url, kind: "official-guidance", consultedAt: checkedAt, pageVerifiedAt: null });

const records = [
  {
    id: "vacaf", zone: "34", category: "Loisirs", org: "Caisse d'Allocations familiales de l'Hérault",
    name: "Aide aux vacances familles (AVF) — Caf de l'Hérault",
    url: "https://caf.fr/allocataires/caf-de-l-herault/offre-de-service/vie-personnelle/vacances-et-loisirs/l-aide-aux-vacances-familles-avf",
    description: "Jusqu'à 800 € pour un séjour en famille de 3 à 8 jours dans un village vacances ou un camping labellisé VACAF, pendant les vacances scolaires.",
    when: "Allocataires de la Caf de l'Hérault avec un quotient familial de 1 000 € ou moins, qui touchent une prestation Caf et n'ont pas utilisé l'aide l'année précédente.",
    source: source("caf34-avf-2026", "Caf de l'Hérault — Aide aux vacances familles", "https://caf.fr/allocataires/caf-de-l-herault/offre-de-service/vie-personnelle/vacances-et-loisirs/l-aide-aux-vacances-familles-avf"),
    facts: (s) => [
      fact("current_status", "Aide publiée par la Caf de l'Hérault pour 2026, dans la limite des fonds disponibles.", s, "Page Caf consultée le 18-12-2026"),
      fact("territory", "Allocataires de la Caf de l'Hérault; séjour dans un centre labellisé VACAF partout en France.", s, "Page Caf consultée le 18-12-2026"),
      fact("audience", "Allocataires avec un quotient familial de 1 000 € ou moins, percevant une prestation Caf (ainsi que conjoint et enfants de moins de 20 ans au 1er janvier 2026).", s, "Conditions 2026"),
      fact("core_conditions", "Ne pas avoir utilisé l'aide en 2025. Séjour de 3 à 8 jours consécutifs, en un ou deux séjours, pendant les vacances scolaires de la zone C, dans un centre labellisé VACAF. Notification par mail et dans l'appli Caf-Mon compte à partir de mi-février.", s, "Conditions 2026"),
      fact("amount", "Aide plafonnée à 800 €, montant selon le quotient familial. Une aide au transport peut s'ajouter sous conditions.", s, "Conditions 2026"),
    ],
    remainingChecks: ["Vérifier les conditions 2027 en début d'année."],
  },
  {
    id: "lio-solidario-occitanie", zone: "regional", category: "Mobilité", org: "Région Occitanie et SNCF Voyageurs",
    name: "SolidariO' — trains liO à prix solidaire",
    url: "https://www.ter.sncf.com/occitanie/tarifs-cartes/carte-solidaire",
    description: "20 trajets gratuits puis 75 % de réduction sur les trains liO pendant 6 mois.",
    when: "Demandeuses d'emploi, bénéficiaires du RSA, de l'AAH ou de l'ASPA, demandeurs d'asile et bénéficiaires de la protection internationale, avec des ressources inférieures à 80 % du SMIC net.",
    source: source("lio-solidario-2026", "liO Train SNCF Occitanie — SolidariO'", "https://www.ter.sncf.com/occitanie/tarifs-cartes/carte-solidaire"),
    facts: (s) => [
      fact("current_status", "Tarif solidaire régional en vigueur sur liO Train.", s, "Page liO consultée le 18-12-2026"),
      fact("territory", "Trains liO dans les 13 départements d'Occitanie.", s, "Page liO consultée le 18-12-2026"),
      fact("audience", "Demandeurs d'emploi, bénéficiaires du RSA, de l'ASPA ou de l'AAH, demandeurs d'asile et bénéficiaires de la protection internationale, ainsi que leurs enfants mineurs à charge.", s, "Page liO consultée le 18-12-2026"),
      fact("core_conditions", "Ressources inférieures à 80 % du SMIC net. Dans l'Hérault, le Gard, l'Aude, la Lozère et les Pyrénées-Orientales, les droits sont chargés sur une carte Kartatoo envoyée par courrier; ailleurs, sur une carte Pastel en gare.", s, "Page liO consultée le 18-12-2026"),
      fact("amount", "20 trajets gratuits valables 6 mois, puis 75 % de réduction pendant 6 mois (1 € minimum par trajet).", s, "Page liO consultée le 18-12-2026"),
      fact("documents", "Pièce d'identité, photo, justificatif de domicile de moins de 3 mois et, selon la situation, attestation France Travail ou relevé de prestation récent.", s, "Page liO consultée le 18-12-2026"),
    ],
    remainingChecks: ["Les pièces varient selon la catégorie : vérifier le formulaire au moment de la demande."],
  },
  {
    id: "haute-garonne-gratuite-transports", zone: "31", category: "Mobilité", org: "Conseil départemental de la Haute-Garonne",
    name: "Gratuité des transports — Haute-Garonne",
    url: "https://www.haute-garonne.fr/print/pdf/node/949",
    description: "Transports gratuits sur Tisséo et liO pendant 6 mois renouvelables pour certaines personnes au RSA ou en recherche d'emploi.",
    when: "À Toulouse et dans l'agglomération : bénéficiaires du RSA socle. Ailleurs en Haute-Garonne : bénéficiaires du RSA socle et demandeurs d'emploi inscrits en catégories 1 à 3, sous conditions.",
    source: source("haute-garonne-gratuite-transports-page", "Département de la Haute-Garonne — Gratuité des transports", "https://www.haute-garonne.fr/print/pdf/node/949"),
    extraSource: source("haute-garonne-reglement-gratuites-2025", "Département de la Haute-Garonne — Règlement des gratuités sociales 2025", "https://www.haute-garonne.fr/system/files/2025-02/Re%CC%80glement%20Gratuite%CC%81s%20Sociales%202025_v4.pdf"),
    facts: (s) => [
      fact("current_status", "Aide départementale; la page renvoie au règlement des gratuités sociales 2025.", s, "Page consultée le 18-12-2026, règlement daté de 2025"),
      fact("territory", "Haute-Garonne : réseau Tisséo et réseau régional liO.", s, "Page consultée le 18-12-2026"),
      fact("audience", "Dans le périmètre des transports urbains de Toulouse : bénéficiaires du RSA socle (et certains CUI/CDDI). Hors de ce périmètre : bénéficiaires du RSA socle, demandeurs d'emploi catégories 1 à 3, stagiaires catégorie 4, titulaires d'un CSP, CUI ou CDDI sous conditions.", s, "Page consultée le 18-12-2026"),
      fact("core_conditions", "Formulaire à télécharger avec photo d'identité récente. Droits valables 6 mois, renouvelables au guichet de la gare routière de Toulouse dans les 8 jours avant l'échéance. Contact : 05 34 25 56 70.", s, "Page consultée le 18-12-2026"),
      fact("amount", "Gratuité totale pendant 6 mois.", s, "Page consultée le 18-12-2026"),
    ],
    remainingChecks: ["La page date de 2020 : vérifier les publics dans le règlement 2025."],
  },
  {
    id: "ccas-montpellier-paniers-epiceries", zone: "34", category: "Revenus", org: "CCAS de Montpellier",
    name: "Paniers solidaires et épiceries sociales — CCAS de Montpellier",
    url: "https://montpellier.fr/en/vie-quotidienne/vivre-ici/j-ai-besoin-d-accompagnement/i-need-help-to-eat",
    description: "Paniers de fruits et légumes à 1 ou 2 € et accès aux épiceries sociales, sur orientation d'un travailleur social.",
    when: "Montpelliérains en situation de précarité accompagnés par un travailleur social.",
    source: source("montpellier-aide-alimentaire-2026", "Ville de Montpellier — J'ai besoin d'aide pour me nourrir", "https://montpellier.fr/en/vie-quotidienne/vivre-ici/j-ai-besoin-d-accompagnement/i-need-help-to-eat"),
    facts: (s) => [
      fact("current_status", "Dispositifs présentés par la Ville de Montpellier et son CCAS.", s, "Page consultée le 18-12-2026"),
      fact("territory", "Montpellier.", s, "Page consultée le 18-12-2026"),
      fact("audience", "Habitants de Montpellier en situation de précarité, accompagnés par un travailleur social.", s, "Page consultée le 18-12-2026"),
      fact("core_conditions", "Épiceries sociales : avoir des ressources et être orienté par un travailleur social (Département, CCAS ou association); sans ressources, orientation vers les distributions gratuites. Paniers : habiter Montpellier et être accompagné par un travailleur social du CCAS. Accueil sans rendez-vous au CCAS, 125 place Thermidor, du lundi au vendredi de 8 h 30 à 12 h 30 (04 99 52 77 00).", s, "Page consultée le 18-12-2026"),
      fact("amount", "Paniers de fruits et légumes à 1 ou 2 €.", s, "Page consultée le 18-12-2026"),
    ],
    remainingChecks: ["La page donne deux adresses pour l'Espace Ambroise Croizat : appeler le 04 99 52 85 31 avant de s'y rendre."],
  },
];

for (const data of records) {
  const sources = [data.source, ...(data.extraSource ? [data.extraSource] : [])];
  const facts = data.facts(data.source.id);
  let canonical = catalogue.find((item) => item.id === data.id);
  if (!canonical) { canonical = { id: data.id, steps: [] }; catalogue.push(canonical); }
  Object.assign(canonical, { name: data.name, category: data.category, zone: data.zone, org: data.org, description: data.description, when: data.when, url: data.url });
  const verified = canPublishInformation(canonical, { informationPublicationStatus: "verified", informationVerifiedAt: checkedAt, sources, facts });
  const previous = review[data.id] ?? {};
  review[data.id] = {
    ...previous,
    informationPublicationStatus: verified ? "verified" : "pending",
    informationVerifiedAt: verified ? checkedAt : null,
    publicationStatus: verified ? "published" : "pending", procedurePublicationStatus: "pending", reviewedAt: checkedAt,
    applicationUrl: data.url,
    currentForPeriod: `Page officielle consultée le ${checkedAt}.`,
    eligibilityRulesReady: false, testCases: 0, sources: [], factSources: sources, facts,
    applicationProcedure: { status: "partial", steps: [], followUp: { status: "unverified", text: "À vérifier avec l'organisme.", sourceIds: [data.source.id] }, renewal: { status: "unverified", text: "À vérifier.", sourceIds: [data.source.id] }, portalUrl: null, competentOrganization: data.org, remainingChecks: data.remainingChecks },
    notes: [...new Set([...(previous.notes ?? []), ...data.remainingChecks])],
  };
}
if (new Set(catalogue.map((item) => item.id)).size !== catalogue.length) throw new Error("Duplicate canonical aid ID");
await writeFile(cataloguePath, `${JSON.stringify(catalogue, null, 2)}\n`, "utf8");
await writeFile(reviewPath, `${JSON.stringify(review, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ integrated: records.length, published: records.filter((item) => review[item.id].publicationStatus === "published").length }));
