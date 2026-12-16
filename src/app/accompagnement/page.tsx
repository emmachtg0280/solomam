import { ServicesCatalogue } from "@/components/services-catalogue";
import { RubricHero } from "@/components/rubric-hero";
import { NearbyHelp } from "@/components/nearby-help";

export const metadata = { title: "Accompagnement", description: "Associations et services pour les démarches, les droits, la parentalité et la vie de famille." };

export default async function AccompagnementPage({ searchParams }: { searchParams: Promise<{ search?: string | string[] }> }) {
  const params = await searchParams;
  const initialQuery = Array.isArray(params.search) ? params.search[0] ?? "" : params.search ?? "";
  return <main className="rubric-page rubric-accompagnement">
    <div className="container page">
      <RubricHero tone="accompagnement" title="Accompagnement" intro="Associations et services pour avancer dans tes démarches, la parentalité et la vie de famille." />
      <NearbyHelp />
      <ServicesCatalogue initialQuery={initialQuery} rubric={["droits-demarches", "famille-enfants"]} />
      <p className="footer">Les conditions d’accueil varient selon les structures. Contacte-les pour confirmer les modalités avant de te déplacer.</p>
    </div>
  </main>;
}
