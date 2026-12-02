"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { usePathname } from "next/navigation";

type Feedback = { id: string; author: string | null; message: string; agreeCount: number; createdAt: string };

const MAX_LENGTH = 1000;
const VOTER_KEY = "solomam:voter-id";
const AGREED_KEY = "solomam:agreed-feedback";
const avatarColors = ["#e8c4b0", "#c9d7c3", "#d6cbe6", "#f1d9a6"];
const dateFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });

function Avatar({ name, index }: { name: string | null; index: number }) {
  const initial = name?.trim().charAt(0).toUpperCase() || "";
  const color = avatarColors[(initial.charCodeAt(0) || index) % avatarColors.length];
  return <span className="feedback-avatar" style={{ background: color }} aria-hidden="true">{initial || "♡"}</span>;
}

function readAgreed(): string[] {
  try {
    return JSON.parse(localStorage.getItem(AGREED_KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

function voterId() {
  try {
    let id = localStorage.getItem(VOTER_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VOTER_KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

function bySupport(a: Feedback, b: Feedback) {
  return b.agreeCount - a.agreeCount || b.createdAt.localeCompare(a.createdAt);
}

export function FeedbackBoard() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const [items, setItems] = useState<Feedback[]>([]);
  const [agreed, setAgreed] = useState<string[]>([]);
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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- chargement initial (compteur et soutiens déjà donnés)
    setAgreed(readAgreed());
    void load();
  }, []);

  function open() {
    dialogRef.current?.showModal();
    void load();
  }

  async function toggleAgree(id: string) {
    const response = await fetch(`/api/avis/${id}/soutien`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ voterId: voterId() }),
    }).catch(() => null);
    if (!response?.ok) {
      setNotice("Action impossible pour le moment.");
      return;
    }
    const result = (await response.json()) as { agreeCount: number; agreed: boolean };
    setItems((current) => current.map((item) => item.id === id ? { ...item, agreeCount: result.agreeCount } : item));
    setAgreed((current) => {
      const next = result.agreed ? [...new Set([...current, id])] : current.filter((value) => value !== id);
      try { localStorage.setItem(AGREED_KEY, JSON.stringify(next)); } catch { /* navigation privée */ }
      return next;
    });
  }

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
      if (data.feedback) setItems((current) => [...current, data.feedback as Feedback]);
      setMessage("");
      setNotice("Merci, ton avis est publié.");
    } catch {
      setNotice("Envoi impossible. Vérifie ta connexion.");
    } finally {
      setSending(false);
    }
  }

  const sorted = [...items].sort(bySupport);
  const supportCount = items.reduce((total, item) => total + item.agreeCount, 0);
  const countLabel = items.length === 0
    ? "Sois la première à donner ton avis"
    : `${items.length} avis${supportCount ? ` · ${supportCount} soutien${supportCount > 1 ? "s" : ""}` : ""} · ajoute le tien`;

  return <>
    <button type="button" className="feedback-trigger" onClick={open} aria-haspopup="dialog">
      <span className="feedback-avatars" aria-hidden="true">
        {(items.length ? items.slice(0, 3) : [null, null, null]).map((item, index) => <Avatar key={item?.id ?? index} name={item?.author ?? null} index={index} />)}
      </span>
      <span className="feedback-trigger-text">
        <strong>Améliorons Solomam ensemble</strong>
        <span>{countLabel}</span>
      </span>
    </button>

    <dialog className="feedback-dialog" ref={dialogRef} aria-labelledby="feedback-title" onClick={(event) => { if (event.target === dialogRef.current) dialogRef.current.close(); }}>
      <div className="feedback-panel">
        <header className="feedback-header">
          <div>
            <h2 id="feedback-title">Améliorons Solomam ensemble</h2>
            <p>Ton idée est déjà là ? Clique sur « Moi aussi ». Sinon, ajoute-la en bas. On lit tout.</p>
          </div>
          <button type="button" className="feedback-close" onClick={() => dialogRef.current?.close()} aria-label="Fermer">×</button>
        </header>

        <ol className="feedback-thread" aria-live="polite" aria-busy={status === "loading"}>
          {status === "loading" && items.length === 0 && <li className="feedback-empty">Chargement…</li>}
          {status === "error" && items.length === 0 && <li className="feedback-empty">Les avis ne peuvent pas être affichés pour le moment.</li>}
          {status === "idle" && items.length === 0 && <li className="feedback-empty">Aucun avis pour l’instant. Sois la première.</li>}
          {sorted.map((item, index) => {
            const isAgreed = agreed.includes(item.id);
            return <li key={item.id} className="feedback-item">
              <Avatar name={item.author} index={index} />
              <div className="feedback-bubble">
                <p>{item.message}</p>
                <div className="feedback-meta">
                  <span>{item.author ?? "Anonyme"} · {dateFormat.format(new Date(item.createdAt))}</span>
                  <button type="button" className="feedback-agree" aria-pressed={isAgreed} onClick={() => void toggleAgree(item.id)}>
                    <span aria-hidden="true">{isAgreed ? "✓" : "+"}</span> Moi aussi{item.agreeCount > 0 && <strong>{item.agreeCount}</strong>}
                  </button>
                </div>
              </div>
            </li>;
          })}
        </ol>

        <form className="feedback-form" onSubmit={submit}>
          <label className="visually-hidden" htmlFor="feedback-message">Ton avis</label>
          <textarea id="feedback-message" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Une nouvelle idée, un manque, un bug…" rows={3} maxLength={MAX_LENGTH} minLength={5} required />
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
