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

export function AidTitle({ name }: { name: string }) {
  const { prefix, title, tags } = splitAidName(name);
  if (!prefix && tags.length === 0) return <>{name}</>;
  return <>
    {prefix && <><span className="title-tag title-tag-prefix">{prefix}</span>{" "}</>}
    {title}
    {tags.length > 0 && <span className="title-tags">{tags.map((tag) => <span className="title-tag" key={tag}>{tag}</span>)}</span>}
  </>;
}
