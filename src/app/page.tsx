import Link from "next/link";
import { AidSearch } from "@/components/aid-search";
import { FeedbackBoard } from "@/components/feedback-board";

const suggestions = [
  { text: "Aide au logement", href: "/aides?search=logement" },
  { text: "Garde d’enfants", href: "/accompagnement?search=enfant" },
  { text: "Pension alimentaire", href: "/aides?search=pension" },
];

const rubrics = [
  { href: "/aides", title: "Aides & budget", text: "Allocations et aides financières.", tone: "aides" },
  { href: "/accompagnement", title: "Accompagnement", text: "Démarches, droit, parentalité.", tone: "accompagnement" },
  { href: "/vie-a-soi", title: "Vie quotidienne", text: "Santé, bons plans, temps pour soi.", tone: "vie" },
];

export const metadata = {
  title: "Solomam | Aides, associations et vie quotidienne",
  description: "Aides, droits, associations et ressources du quotidien pour les femmes qui élèvent seules leurs enfants. Des informations sourcées, adaptées à ton territoire.",
};

export default function HomePage() {
  return <main className="home">
    <section className="home-hero">
      <div className="container affiche-hero">
        <div className="affiche">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/accueil/affiche.jpg" alt="" />
          <h1>Tes aides,<br />sans y passer<br />tes journées</h1>
        </div>
        <div className="affiche-search">
          <h2>Qu’est-ce que<br />tu cherches&nbsp;?</h2>
          <p className="affiche-intro">Pour les femmes badass qui élèvent seules leurs enfants. En Occitanie d’abord, puis partout en France.</p>
          <AidSearch />
          <p className="affiche-label">Souvent cherché</p>
          <ul className="suggestions">
            {suggestions.map((item) => <li key={item.text}><Link href={item.href}>{item.text}</Link></li>)}
          </ul>
          <Link className="button button-secondary" href="/aides">Voir toutes les aides</Link>
        </div>
        <div className="hero-feedback"><FeedbackBoard /></div>
      </div>
    </section>

    <section className="container catalogue-intro-home">
      <h2>Un catalogue <span className="accent-script">sans compte</span></h2>
      <p>Tout est consultable librement. Les parcours guidés restent optionnels.</p>
    </section>

    <nav className="container rubric-entries" aria-label="Rubriques">
      {rubrics.map((rubric) => <Link key={rubric.href} href={rubric.href} className={`rubric-entry rubric-${rubric.tone}`}>
        <strong>{rubric.title}</strong>
        <span>{rubric.text}</span>
      </Link>)}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="rubric-visual" src="/accueil/bento.jpg" alt="" loading="lazy" />
    </nav>
  </main>;
}
