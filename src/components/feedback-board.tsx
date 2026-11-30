"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { usePathname } from "next/navigation";

type Feedback = { id: string; author: string | null; message: string; createdAt: string };

const MAX_LENGTH = 1000;
const dateFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });

export function FeedbackBoard() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const pathname = usePathname();
  const [items, setItems] = useState<Feedback[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");
  const [author, setAuthor] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function load() {
    setStatus("loading");
    try {
      const response = await fetch("/api/avis", { cache: "no-store" });
      const data = (await response.json()) as { feedback: Feedback[] };
      setItems(data.feedback);
      setStatus(response.ok ? "idle" : "error");
    } catch {
      setStatus("error");
    }
  }

  function open() {
    dialogRef.current?.showModal();
    void load();
  }

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [items]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSending(true);
    setNotice(null);
    try {
      const response = await fetch("/api/avis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, author, page: pathname, website: form.get("website") }),
      });
      const data = (await response.json()) as { feedback?: Feedback; error?: string };
      if (!response.ok) {
        setNotice(data.error ?? "Envoi impossible.");
        return;
      }
      if (data.feedback) setItems((current) => [data.feedback as Feedback, ...current]);
      setMessage("");
      setNotice("Merci, ton avis est publié.");
    } catch {
      setNotice("Envoi impossible. Vérifie ta connexion.");
    } finally {
      setSending(false);
    }
  }

  // Affichage chronologique : le plus récent en bas, comme une conversation.
  const thread = [...items].reverse();

  return <>
    <button type="button" className="feedback-trigger" onClick={open} aria-haspopup="dialog">
      <span aria-hidden="true">💬</span> Améliorer le site
    </button>

    <dialog ref={dialogRef} className="feedback-dialog" aria-labelledby="feedback-title" onClick={(event) => { if (event.target === dialogRef.current) dialogRef.current.close(); }}>
      <div className="feedback-panel">
        <header className="feedback-header">
          <div>
            <h2 id="feedback-title">Améliorer Solomam</h2>
            <p>Une idée, un manque, un bug ? Les avis sont publics et lus par l’équipe.</p>
          </div>
          <button type="button" className="feedback-close" onClick={() => dialogRef.current?.close()} aria-label="Fermer">×</button>
        </header>

        <ol className="feedback-thread" ref={listRef} aria-live="polite" aria-busy={status === "loading"}>
          {status === "loading" && items.length === 0 && <li className="feedback-empty">Chargement…</li>}
          {status === "error" && items.length === 0 && <li className="feedback-empty">Les avis ne peuvent pas être affichés pour le moment.</li>}
          {status === "idle" && items.length === 0 && <li className="feedback-empty">Aucun avis pour l’instant. Sois la première.</li>}
          {thread.map((item) => <li key={item.id} className="feedback-item">
            <p>{item.message}</p>
            <span>{item.author ?? "Anonyme"} · {dateFormat.format(new Date(item.createdAt))}</span>
          </li>)}
        </ol>

        <form className="feedback-form" onSubmit={submit}>
          <label className="visually-hidden" htmlFor="feedback-message">Ton avis</label>
          <textarea id="feedback-message" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ce qui manque, ce qui gêne, ce qui aiderait…" rows={3} maxLength={MAX_LENGTH} minLength={5} required />
          <div className="feedback-form-row">
            <label className="visually-hidden" htmlFor="feedback-author">Prénom ou pseudo (facultatif)</label>
            <input id="feedback-author" value={author} onChange={(event) => setAuthor(event.target.value)} placeholder="Prénom ou pseudo (facultatif)" maxLength={40} autoComplete="nickname" />
            <input className="feedback-honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <button type="submit" disabled={sending || message.trim().length < 5}>{sending ? "Envoi…" : "Publier"}</button>
          </div>
          <p className="feedback-hint">{notice ?? "Pas de données personnelles (adresse, numéro de dossier…)."}</p>
        </form>
      </div>
    </dialog>
  </>;
}
