import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type SiteFeedback = {
  id: string;
  author: string | null;
  message: string;
  page: string | null;
  agreeCount: number;
  createdAt: string;
};

export const FEEDBACK_MIN_LENGTH = 5;
export const FEEDBACK_MAX_LENGTH = 1000;
export const AUTHOR_MAX_LENGTH = 40;

const SUPABASE_URL = process.env.SUPABASE_URL;
// Clé publique (anon / publishable) suffisante : les règles RLS limitent lecture et écriture.
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_ANON_KEY;
const LOCAL_FILE = path.join(process.cwd(), ".data", "site-feedback.json");

export class FeedbackUnavailableError extends Error {}
export class FeedbackNotFoundError extends Error {}

function hasSupabase() {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

function supabaseHeaders(): Record<string, string> {
  const key = SUPABASE_KEY as string;
  // Les clés « sb_publishable_ » ne sont pas des JWT : on ne les envoie que dans apikey.
  return key.startsWith("eyJ")
    ? { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" }
    : { apikey: key, "Content-Type": "application/json" };
}

type FeedbackRow = { id: string; author: string | null; message: string; page: string | null; agree_count: number; created_at: string };

function fromRow(row: FeedbackRow): SiteFeedback {
  return { id: row.id, author: row.author, message: row.message, page: row.page, agreeCount: row.agree_count ?? 0, createdAt: row.created_at };
}

type LocalStore = { feedback: SiteFeedback[]; agreements: Record<string, string[]> };

async function readLocal(): Promise<LocalStore> {
  try {
    const data = JSON.parse(await readFile(LOCAL_FILE, "utf8")) as LocalStore | SiteFeedback[];
    if (Array.isArray(data)) return { feedback: data.map((item) => ({ ...item, agreeCount: item.agreeCount ?? 0 })), agreements: {} };
    return data;
  } catch {
    return { feedback: [], agreements: {} };
  }
}

async function writeLocal(store: LocalStore) {
  if (process.env.NODE_ENV === "production") throw new FeedbackUnavailableError("Aucun stockage configuré");
  await mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await writeFile(LOCAL_FILE, JSON.stringify(store, null, 2));
}

function bySupport(a: SiteFeedback, b: SiteFeedback) {
  return b.agreeCount - a.agreeCount || b.createdAt.localeCompare(a.createdAt);
}

/** Avis publiés, les plus soutenus d'abord puis les plus récents. */
export async function listFeedback(limit = 100): Promise<SiteFeedback[]> {
  if (hasSupabase()) {
    const url = `${SUPABASE_URL}/rest/v1/site_feedback?select=id,author,message,page,agree_count,created_at&status=eq.published&order=agree_count.desc,created_at.desc&limit=${limit}`;
    const response = await fetch(url, { headers: supabaseHeaders(), cache: "no-store" });
    if (!response.ok) throw new FeedbackUnavailableError(`Supabase ${response.status}`);
    return ((await response.json()) as FeedbackRow[]).map(fromRow);
  }
  return (await readLocal()).feedback.sort(bySupport).slice(0, limit);
}

export async function addFeedback(input: { author: string | null; message: string; page: string | null }): Promise<SiteFeedback> {
  if (hasSupabase()) {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/site_feedback`, {
      method: "POST",
      headers: { ...supabaseHeaders(), Prefer: "return=representation" },
      body: JSON.stringify(input),
    });
    if (!response.ok) throw new FeedbackUnavailableError(`Supabase ${response.status}`);
    const [row] = (await response.json()) as FeedbackRow[];
    return fromRow(row);
  }

  const store = await readLocal();
  const entry: SiteFeedback = { id: crypto.randomUUID(), ...input, agreeCount: 0, createdAt: new Date().toISOString() };
  store.feedback.unshift(entry);
  await writeLocal(store);
  return entry;
}

/** Ajoute ou retire le soutien « Moi aussi » d'une personne (identifiant anonyme du navigateur). */
export async function toggleAgreement(feedbackId: string, voterId: string): Promise<{ agreeCount: number; agreed: boolean }> {
  if (hasSupabase()) {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/toggle_feedback_agreement`, {
      method: "POST",
      headers: supabaseHeaders(),
      body: JSON.stringify({ p_feedback_id: feedbackId, p_voter_id: voterId }),
    });
    if (response.status === 400 || response.status === 404) throw new FeedbackNotFoundError();
    if (!response.ok) throw new FeedbackUnavailableError(`Supabase ${response.status}`);
    const [row] = (await response.json()) as { agree_count: number; agreed: boolean }[];
    return { agreeCount: row.agree_count, agreed: row.agreed };
  }

  const store = await readLocal();
  const entry = store.feedback.find((item) => item.id === feedbackId);
  if (!entry) throw new FeedbackNotFoundError();
  const voters = new Set(store.agreements[feedbackId] ?? []);
  const agreed = !voters.has(voterId);
  if (agreed) voters.add(voterId); else voters.delete(voterId);
  store.agreements[feedbackId] = [...voters];
  entry.agreeCount = voters.size;
  await writeLocal(store);
  return { agreeCount: entry.agreeCount, agreed };
}
