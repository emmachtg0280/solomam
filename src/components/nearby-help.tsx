"use client";

import { useState } from "react";
import type { FormEvent } from "react";

type Contact = { type: string; name: string; address: string | null; phone: string | null; url: string; updatedOn: string | null };
type Result = { commune?: string; contacts?: Contact[]; choices?: string[] };

export function NearbyHelp() {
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

  return <section className="nearby" aria-labelledby="nearby-title">
    <h2 id="nearby-title">Qui peut m’aider près de chez moi ?</h2>
    <p>Ton CCAS ou ta mairie peut t’orienter. Pour l’instant, dans l’Hérault.</p>
    <form className="aid-search" onSubmit={submit}>
      <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Ta commune ou ton code postal" placeholder="Ta commune ou ton code postal" />
      <button type="submit">Trouver</button>
    </form>
    <div aria-live="polite">
      {status === "loading" && <p>Recherche…</p>}
      {status === "error" && <p>L’annuaire ne répond pas. Cherche ta mairie sur <a href="https://lannuaire.service-public.gouv.fr/">l’annuaire officiel</a>.</p>}
      {result?.choices && (result.choices.length
        ? <ul className="nearby-choices">{result.choices.map((name) => <li key={name}><button type="button" onClick={() => { setQuery(name); search(name); }}>{name}</button></li>)}</ul>
        : <p>Aucune commune trouvée dans l’Hérault.</p>)}
      {result?.contacts && <>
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
  </section>;
}
