import Link from "next/link";
import { AidSearch } from "@/components/aid-search";
import { AidHighlights } from "@/components/home-discovery";
import { FeedbackBoard } from "@/components/feedback-board";

type SearchPrompt = { text: string; href: string; image: string };

const cosmos = (id: string, width = 400) => `https://cdn.cosmos.so/${id}?format=jpeg&w=${width}`;

const photos = {
  marche: "01a16464-bfbf-729d-baa1-cddef0d82128",
  cafe: "69e09421-a269-4ed9-9252-30a5b583a4c4",
  fenetre: "6228ccee-3960-4129-925c-1e72d813d48b",
  amies: "4b1860c8-23f3-4b9a-9b77-85976d74b28b",
  plante: "6002484d-40c6-493a-8760-ef390ef7a6c7",
  papiers: "b28dd6cc-20f8-48f0-83fd-36b69b47d268",
  tasses: "a2be72e9-22e9-4db0-9be5-b6c3c45c3abd",
};

function SearchPromptRow({ prompts, reverse = false }: { prompts: SearchPrompt[]; reverse?: boolean }) {
  return <div className={`search-prompt-row${reverse ? " search-prompt-row-reverse" : ""}`}>
    <div className="search-prompt-track">
      {[0, 1].map((copy) => <div className="search-prompt-group" aria-hidden={copy === 1 ? true : undefined} key={copy}>
        {prompts.map((prompt) => <Link className="search-prompt-chip" href={prompt.href} key={prompt.text} tabIndex={copy === 1 ? -1 : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={prompt.image} alt="" width={42} height={42} aria-hidden="true" loading="lazy" />
          <span>«&nbsp;{prompt.text}&nbsp;»</span>
        </Link>)}
      </div>)}
    </div>
  </div>;
}

const firstSearchPrompts: SearchPrompt[] = [
  { text: "aide pour la rentrée de ma fille", href: "/aides?search=rentrée", image: cosmos(photos.papiers, 120) },
  { text: "où trouver une aide pour mon logement ?", href: "/aides?search=logement", image: cosmos(photos.fenetre, 120) },
  { text: "produits cosmétiques à petit prix", href: "/vie-a-soi?search=cosmétiques", image: cosmos(photos.marche, 120) },
  { text: "trouver un lieu d’accueil pour mon enfant", href: "/accompagnement?search=enfant", image: cosmos(photos.cafe, 120) },
  { text: "quelle aide financière pour ma famille ?", href: "/aides?search=revenus", image: cosmos(photos.plante, 120) },
];

const secondSearchPrompts: SearchPrompt[] = [
  { text: "je voudrais parler à d’autres mamans solos", href: "/accompagnement?search=solo", image: cosmos(photos.amies, 120) },
  { text: "prendre soin de moi sans culpabiliser", href: "/vie-a-soi?search=santé", image: cosmos(photos.plante, 120) },
  { text: "mes droits après une séparation", href: "/accompagnement?search=CIDFF", image: cosmos(photos.papiers, 120) },
  { text: "une association pour mes démarches", href: "/accompagnement?search=CIDFF", image: cosmos(photos.tasses, 120) },
  { text: "un lieu d’accueil pour mon bébé", href: "/accompagnement?search=enfant", image: cosmos(photos.cafe, 120) },
];

const bubbles = [
  { id: photos.marche, className: "bubble bubble-1" },
  { id: photos.cafe, className: "bubble bubble-2" },
  { id: photos.fenetre, className: "bubble bubble-3" },
  { id: photos.amies, className: "bubble bubble-4" },
  { id: photos.plante, className: "bubble bubble-5" },
];

const rubrics = [
  { href: "/aides", title: "Aides & budget", text: "Allocations et aides financières.", tone: "aides" },
  { href: "/accompagnement", title: "Accompagnement", text: "Démarches, droit, parentalité.", tone: "accompagnement" },
  { href: "/vie-a-soi", title: "Vie quotidienne", text: "Santé, bons plans, temps pour soi.", tone: "vie" },
];

export const metadata = {
  title: "Solomam | Aides, associations et vie quotidienne",
  description: "Aides, droits, associations et ressources du quotidien pour les mamans solos. Solomam rassemble des informations sourcées et adaptées à ton territoire.",
};

export default function HomePage() {
  return <main className="home">
    <section className="home-hero">
      <div className="hero-gradient" aria-hidden="true" />
      <div className="container hero-content">
        <div className="hero-copy">
          <h1>Tes aides et ton soutien,<br />au même endroit</h1>
          <p className="hero-intro">Pour les femmes badass qui élèvent seules leurs enfants. En Occitanie d’abord, puis partout en France.</p>
          <div className="hero-search-wrap"><AidSearch /></div>
        </div>
        <div className="hero-bubbles" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {bubbles.map((bubble) => <img key={bubble.className} className={bubble.className} src={cosmos(bubble.id, 600)} alt="" />)}
        </div>
        <div className="hero-feedback"><FeedbackBoard /></div>
      </div>
    </section>

    <section className="search-inspiration" aria-label="Exemples de recherches à essayer">
      <SearchPromptRow prompts={firstSearchPrompts} />
      <SearchPromptRow prompts={secondSearchPrompts} reverse />
    </section>

    <nav className="container rubric-entries" aria-label="Rubriques">
      {rubrics.map((rubric) => <Link key={rubric.href} href={rubric.href} className={`rubric-entry rubric-${rubric.tone}`}>
        <strong>{rubric.title}</strong>
        <span>{rubric.text}</span>
      </Link>)}
    </nav>

    <AidHighlights />

    <section className="container ambiance">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ambiance-visual" src={cosmos(photos.fenetre, 900)} alt="" loading="lazy" />
      <div className="ambiance-copy">
        <h2>Un catalogue <span className="accent-script">sans compte</span></h2>
        <p>Tout est consultable librement. Les parcours guidés restent optionnels.</p>
      </div>
    </section>
  </main>;
}
