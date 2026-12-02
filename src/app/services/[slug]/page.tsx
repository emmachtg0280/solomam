import Link from "next/link";
import { notFound } from "next/navigation";
import { getService, publishedServices } from "@/lib/services";
import { ServiceFavoriteButton } from "@/components/service-favorite-button";
import { AidTitle } from "@/components/aid-title";

export function generateStaticParams() { return publishedServices.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const service = getService(slug);
  return { title: service ? service.name : "Ressource introuvable", description: service?.description };
}
export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const service = getService(slug); if (!service) notFound();
  const parentRubric = service.rubric === "droits-demarches" ? { href: "/droits-demarches", label: "Droits & démarches" }
    : service.rubric === "vie-quotidienne" ? { href: "/vie-a-soi", label: "Vie quotidienne" }
    : { href: "/famille", label: "Famille & enfants" };
  return <main className="container page"><article className="detail-layout">
    <Link className="back-link" href={parentRubric.href}>Retour à {parentRubric.label}</Link>
    <h1 className="detail-title"><AidTitle name={service.name} /></h1><p className="detail-description">{service.description}</p>
    {service.allowFavorite && <section className="save-aid-panel service-save-panel" aria-label="Favoris"><div><p className="eyebrow">Favoris</p><p className="muted">Retrouve cette ressource plus tard.</p></div><ServiceFavoriteButton serviceId={service.id} /></section>}
    <section className="detail-section"><h2>Public concerné</h2><p>{service.audience}</p></section>
    <section className="detail-section"><h2>Territoire et accès</h2><p>{service.coverage}</p><p>{service.accessConditions}</p></section>
    <section className="detail-section"><h2>Tarification</h2><p>{service.pricing}</p></section>
    <section className="detail-section"><h2>Organisme</h2><p>{service.organization}</p></section>
    {service.contactPhone && <section className="detail-section"><h2>Contact</h2><p><a href={`tel:${service.contactPhone.replace(/[^+\d]/g, "")}`}>{service.contactPhone}</a></p></section>}
    <p className="official-action"><a className="button button-primary" href={service.officialUrl} target="_blank" rel="noopener noreferrer">{service.accessLabel}</a></p>
    {service.kind === "private-platform" && <p className="note">Service privé indépendant; Solomam ne le finance ni ne le recommande officiellement. Vérifiez ses conditions avant inscription ou paiement.</p>}
    {service.kind === "association" && <p className="note">Structure associative indépendante. Les activités, conditions d’accueil et éventuels frais peuvent varier : vérifiez les modalités directement auprès de l’association.</p>}
    <section className="detail-section"><h2>Sources et vérification</h2><ul>{service.sources.map((source: { id: string; url: string; label: string; consultedAt: string }) => <li key={source.id}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a> — consultée le {source.consultedAt}</li>)}</ul><p>Vérifié le {service.verifiedAt}.</p></section>
  </article></main>;
}
