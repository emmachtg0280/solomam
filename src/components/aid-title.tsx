import { territoryLabel } from "@/lib/territories";
import type { Aid } from "@/lib/types";

const SEPARATOR = /\s+[—–]\s+/;

function capitalize(value: string) {
  return value.charAt(0).toLocaleUpperCase("fr") + value.slice(1);
}

/**
 * Découpe « PAJE — prime à la naissance » ou « FSL — Aude » :
 * un sigle court devient une étiquette avant le titre,
 * les précisions (territoire, organisme, public) deviennent des étiquettes après.
 */
export function splitAidName(name: string) {
  const parts = name.split(SEPARATOR).map((part) => part.trim()).filter(Boolean);
  if (parts.length < 2) return { prefix: null, title: name, tags: [] as string[] };
  const [first, ...rest] = parts;
  if (/^[A-ZÀ-Ý0-9’'\s/]{2,8}$/.test(first)) {
    const [title, ...tags] = rest;
    return { prefix: first, title: capitalize(title), tags: tags.map(capitalize) };
  }
  return { prefix: null, title: first, tags: rest.map(capitalize) };
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s*\(\d+[AB]?\)\s*$/, "").trim().toLocaleLowerCase("fr");
}

/** Nom du territoire déjà affiché sur la carte (« Aude (11) » → « aude »). */
function shownTerritory(coverage?: Aid["coverage"]) {
  if (!coverage || coverage === "national") return null;
  if (coverage === "regional") return "occitanie";
  return normalize(territoryLabel[coverage] ?? "");
}

export function AidTitle({ name, coverage }: { name: string; coverage?: Aid["coverage"] }) {
  const split = splitAidName(name);
  const territory = shownTerritory(coverage);
  // Pas d'étiquette qui répète le territoire déjà indiqué sur la carte ou la fiche.
  const tags = territory
    ? split.tags
      .map((tag) => tag.replace(/\s*\(([^)]+)\)\s*$/, (match, inner: string) => normalize(inner) === territory ? "" : match))
      .filter((tag) => tag && normalize(tag) !== territory)
    : split.tags;
  const { prefix, title } = split;
  if (!prefix && split.tags.length === 0) return <>{name}</>;
  return <>
    {prefix && <><span className="title-tag title-tag-prefix">{prefix}</span>{" "}</>}
    {title}
    {tags.length > 0 && <span className="title-tags">{tags.map((tag) => <span className="title-tag" key={tag}>{tag}</span>)}</span>}
  </>;
}
