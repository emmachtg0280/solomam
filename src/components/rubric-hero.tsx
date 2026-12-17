import { AidSearch } from "@/components/aid-search";

export type RubricTone = "aides" | "accompagnement" | "vie";

const cosmos = (id: string) => `https://cdn.cosmos.so/${id}?format=jpeg&w=1800`;

export const rubricImages: Record<RubricTone, string> = {
  aides: cosmos("6228ccee-3960-4129-925c-1e72d813d48b"),
  accompagnement: cosmos("a2be72e9-22e9-4db0-9be5-b6c3c45c3abd"),
  vie: cosmos("6002484d-40c6-493a-8760-ef390ef7a6c7"),
};

const rubricSearch: Record<RubricTone, { scope: string; placeholder: string }> = {
  aides: { scope: "/aides", placeholder: "Cherche une aide, un besoin…" },
  accompagnement: { scope: "/accompagnement", placeholder: "Cherche une association, une démarche…" },
  vie: { scope: "/vie-a-soi", placeholder: "Cherche un bon plan, un soin, une ressource…" },
};

export function RubricHero({ tone, title, intro, search = true }: { tone: RubricTone; title: string; intro: string; search?: boolean }) {
  return <section className="rubric-hero" style={{ backgroundImage: `url("${rubricImages[tone]}")` }}>
    <div className="rubric-hero-copy">
      <h1 className="page-heading">{title}</h1>
      <p>{intro}</p>
      {search && <div className="rubric-hero-search"><AidSearch compact {...rubricSearch[tone]} /></div>}
    </div>
  </section>;
}
