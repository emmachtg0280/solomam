"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { rubricImages } from "@/components/rubric-hero";
import { ServicesCatalogue } from "@/components/services-catalogue";

type Contact = { type: string; name: string; address: string | null; phone: string | null; url: string; updatedOn: string | null };
type Result = { commune?: string; contacts?: Contact[]; choices?: string[] };

export function NearbyHelp({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  async function search(value: string) {
    setStatus("loading");
    setResult(null);
    try {
      const response = await fetch(`/api/proches?q=${encodeURIComponent(value)}`);
      if (!response.ok) throw new Error();
      setResult(await response.json());
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (query.trim()) search(query.trim());
  }

  const commune = result?.contacts ? result.commune : undefined;

  return <>
    <section className="rubric-hero" style={{ backgroundImage: `url("${rubricImages.accompagnement}")` }}>
      <div className="rubric-hero-copy">
        <h1 className="page-heading">Qui peut m’aider près de chez moi&nbsp;?</h1>
        <p>Ton CCAS ou ta mairie peut t’orienter. Pour l’instant, dans l’Hérault.</p>
        <form className="aid-search rubric-hero-search" onSubmit={submit}>
          <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Ta commune ou ton code postal" placeholder="Ta commune ou ton code postal" />
          <button type="submit">Trouver</button>
        </form>
      </div>
    </section>
    <div className="nearby" aria-live="polite">
      {status === "loading" && <p>Recherche…</p>}
      {status === "error" && <p>L’annuaire ne répond pas. Cherche ta mairie sur <a href="https://lannuaire.service-public.gouv.fr/">l’annuaire officiel</a>.</p>}
      {result?.choices && (result.choices.length
        ? <ul className="nearby-choices">{result.choices.map((name) => <li key={name}><button type="button" onClick={() => { setQuery(name); search(name); }}>{name}</button></li>)}</ul>
        : <p>Aucune commune trouvée dans l’Hérault.</p>)}
      {result?.contacts && <>
        <h2 className="nearby-title">Qui peut t’aiguiller</h2>
        <p>Des interlocuteurs généralistes, près de chez toi.</p>
        <ul className="nearby-list">{result.contacts.map((contact) => <li key={contact.url}>
          <strong>{contact.name}</strong>
          {contact.address && <span>{contact.address}</span>}
          {contact.phone && <a href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a>}
          <a href={contact.url} target="_blank" rel="noreferrer">Voir la fiche officielle</a>
          {contact.updatedOn && <small>Mise à jour le {contact.updatedOn}</small>}
        </li>)}</ul>
        <p><small>Source : Annuaire de l’administration (DILA). Les services proposés varient selon les communes : appelle avant de te déplacer.</small></p>
      </>}
    </div>
    <h2 className="nearby-title">Les assos et services avec un but précis</h2>
    {commune && <p className="nearby-scope">Dans l’Hérault et en ligne.</p>}
    <ServicesCatalogue initialQuery={initialQuery} rubric={["droits-demarches", "famille-enfants"]} commune={commune} grouped />
  </>;
}
