"use client";

import Link from "next/link";
import { useMemo } from "react";
import { publishedServices } from "@/lib/services";
import type { ServiceRubric } from "@/lib/services";
import { useTerritory } from "@/components/territory-provider";
import { ServiceFavoriteButton } from "@/components/service-favorite-button";
import { AidTitle } from "@/components/aid-title";

const territoryNames: Record<string, string[]> = {
  "09": ["ariège", "foix", "pamiers"], "11": ["aude", "carcassonne", "narbonne"], "12": ["aveyron", "rodez", "millau"], "30": ["gard", "nîmes", "alès"], "31": ["haute-garonne", "toulouse"], "32": ["gers", "auch"], "34": ["hérault", "montpellier", "béziers", "sète", "agde", "frontignan", "lunel", "puisserguier", "saint-andré-de-sangonis"], "46": ["lot", "cahors"], "48": ["lozère", "mende"], "65": ["hautes-pyrénées", "tarbes"], "66": ["pyrénées-orientales", "perpignan"], "81": ["tarn", "albi", "castres"], "82": ["tarn-et-garonne", "montauban"],
};
const isNational = (coverage: string) => /en ligne|france entière/.test(coverage);
const isRegional = (coverage: string) => /occitanie/.test(coverage);

function matchesTerritory(coverage: string, territory: string) {
  const normalized = coverage.toLocaleLowerCase("fr");
  if (territory === "occitanie") return isNational(normalized) || isRegional(normalized) || Object.values(territoryNames).flat().some((name) => normalized.includes(name));
  if (territory === "all") return isNational(normalized);
  // Une fiche régionale vaut pour chaque département d'Occitanie.
  return isNational(normalized) || isRegional(normalized) || (territoryNames[territory] ?? []).some((name) => normalized.includes(name));
}

// Le plus proche d'abord : commune ou département, puis Occitanie, puis France entière.
function proximity(coverage: string) {
  const normalized = coverage.toLocaleLowerCase("fr");
  return isNational(normalized) ? 2 : isRegional(normalized) ? 1 : 0;
}

const cosmos = (id: string) => `https://cdn.cosmos.so/${id}?format=jpeg&w=900`;
const cardPhotos: Record<string, string> = {
  "cidff-herault": cosmos("b28dd6cc-20f8-48f0-83fd-36b69b47d268"),
  "services-solidarites-herault": cosmos("69e09421-a269-4ed9-9252-30a5b583a4c4"),
  "adages-espace-famille": cosmos("56878b67-0ac2-48d6-87f4-243b437a5670"),
  "pmi-herault": cosmos("37824ae8-9e93-43ae-9297-0e1a80158b7f"),
  "maisons-1000-jours-herault": cosmos("02bd8463-2df4-4662-a69d-5cb7aaea6dba"),
  "mamensolo": cosmos("4b1860c8-23f3-4b9a-9b77-85976d74b28b"),
  "centres-sante-sexuelle-herault": cosmos("01a1a08c-7393-7dc5-bd2e-39e362323b85"),
  "planning-familial-herault": cosmos("3b4447d4-df67-409a-afbd-87053d0b6f9f"),
  "bumpy-anti-gaspi": cosmos("c1524eb1-1a21-4faa-aca7-a68b1af82ee1"),
  "lieux-accueil-enfants-parents-herault": cosmos("a2be72e9-22e9-4db0-9be5-b6c3c45c3abd"),
  "maison-des-familles-toulouse": cosmos("6228ccee-3960-4129-925c-1e72d813d48b"),
  "projet-caps-parents-solos": cosmos("01a16464-bfbf-729d-baa1-cddef0d82128"),
  "parents-solos": cosmos("6002484d-40c6-493a-8760-ef390ef7a6c7"),
};

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr");
}

function serviceKindLabel(kind: string) {
  return kind === "private-platform" ? "Service privé" : kind === "association" ? "Association" : kind === "public-directory" ? "Répertoire public" : "Service public";
}

export function ServicesCatalogue({ initialQuery = "", rubric, commune, grouped = false, byCategory = false }: { initialQuery?: string; rubric: ServiceRubric | ServiceRubric[]; commune?: string; grouped?: boolean; byCategory?: boolean }) {
  const { territory: menuTerritory } = useTerritory();
  // Une commune trouvée (Hérault en V1) prime sur le menu de territoire.
  const territory = commune ? "34" : menuTerritory;
  const services = useMemo(() => publishedServices.filter((service) => {
    const normalized = normalize(initialQuery.trim());
    const resourceText = normalize(`${service.name} ${service.description} ${service.category} ${service.organization} ${service.rubric}`);
    const matchesQuery = !normalized || normalized.split(/\s+/).some((word) => word.length > 2 && resourceText.includes(word));
    const rubrics = Array.isArray(rubric) ? rubric : [rubric];
    return rubrics.includes(service.rubric) && matchesTerritory(service.coverage, territory) && matchesQuery;
  }).sort((a, b) => (commune ? Number(normalize(b.coverage).includes(normalize(commune))) - Number(normalize(a.coverage).includes(normalize(commune))) : 0) || proximity(a.coverage) - proximity(b.coverage)), [initialQuery, rubric, territory, commune]);

  const card = (service: (typeof services)[number]) => { const photo = cardPhotos[service.slug] ?? service.cardImage; return <article className={"resource-card" + (photo ? " resource-card-with-image" : " resource-card-no-image")} key={service.id}>
      {photo ? <span className="resource-card-image" style={{ backgroundImage: 'url("' + photo + '")' }} aria-hidden="true" /> : null}
      <div className="resource-card-copy">
        <div className="resource-card-heading"><span className="resource-kind">{serviceKindLabel(service.kind)}</span>{service.allowFavorite && <ServiceFavoriteButton serviceId={service.id} compact />}</div>
        <h2><Link href={`/services/${service.slug}`}><AidTitle name={service.name} /></Link></h2>
        <p>{service.description}</p>
        <Link className="resource-card-footer" href={`/services/${service.slug}`}><span className="resource-location" title={service.coverage}>{service.coverage}</span><span className="resource-card-link">Voir la fiche</span></Link>
      </div>
    </article>; };

  // Avec une commune, l'antenne locale des solidarités est déjà dans « Qui peut t’aiguiller ».
  const shown = commune ? services.filter((service) => service.slug !== "services-solidarites-herault") : services;

  if (!shown.length) return <div className="empty-state"><h2>Aucune ressource ne correspond à cette recherche</h2><p>Essaie un autre mot-clé ou change de rubrique.</p></div>;
  if (byCategory) {
    const order = ["Applis", "Bons plans", "Lieux utiles", "Sorties & vacances", "Santé & bien-être", "Dating & relations"];
    const categories = [...new Set(shown.map((service) => service.category as string))].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
    return <>{categories.map((category) => <section key={category} className="resource-group"><h3>{category}</h3><div className="resource-grid">{shown.filter((service) => service.category === category).map(card)}</div></section>)}</>;
  }
  if (!grouped) return <div className="resource-grid">{shown.map(card)}</div>;

  const groups: [ServiceRubric, string][] = [["droits-demarches", "Droits et démarches"], ["famille-enfants", "Enfants et parentalité"]];
  return <>{groups.map(([key, title]) => {
    const items = shown.filter((service) => service.rubric === key);
    return items.length ? <section key={key} className="resource-group"><h3>{title}</h3><div className="resource-grid">{items.map(card)}</div></section> : null;
  })}</>;
}
