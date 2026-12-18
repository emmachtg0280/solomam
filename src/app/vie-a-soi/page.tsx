import { ServicesCatalogue } from "@/components/services-catalogue";
import { RubricHero } from "@/components/rubric-hero";

export const metadata = { title: "Vie quotidienne", description: "Applis, bons plans, lieux utiles et sorties pour le quotidien." };

export default async function VieASoiPage({ searchParams }: { searchParams: Promise<{ search?: string | string[] }> }) {
  const params = await searchParams;
  const initialQuery = Array.isArray(params.search) ? params.search[0] ?? "" : params.search ?? "";
  return <main className="rubric-page rubric-vie">
    <div className="container page">
      <RubricHero tone="vie" title="Vie quotidienne" intro="Applis, bons plans, lieux et sorties pour te simplifier la vie." />
      <ServicesCatalogue initialQuery={initialQuery} rubric="vie-quotidienne" byCategory />
      <p className="footer">Les réductions, tarifs et conditions peuvent évoluer. Vérifie toujours les informations auprès de la structure.</p>
    </div>
  </main>;
}
