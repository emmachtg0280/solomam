import { AidSearch } from "@/components/aid-search";

export type RubricTone = "aides" | "accompagnement" | "vie";

export function RubricHero({ title, intro, search = true }: { tone?: RubricTone; title: string; intro: string; search?: boolean }) {
  return <section className="rubric-hero">
    <div className="rubric-hero-copy">
      <h1 className="page-heading">{title}</h1>
      <p>{intro}</p>
      {search && <div className="rubric-hero-search"><AidSearch compact /></div>}
    </div>
  </section>;
}
