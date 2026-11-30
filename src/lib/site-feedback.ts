import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type SiteFeedback = {
  id: string;
  author: string | null;
  message: string;
  page: string | null;
  createdAt: string;
};

export const FEEDBACK_MIN_LENGTH = 5;
export const FEEDBACK_MAX_LENGTH = 1000;
export const AUTHOR_MAX_LENGTH = 40;

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const LOCAL_FILE = path.join(process.cwd(), ".data", "site-feedback.json");

export class FeedbackUnavailableError extends Error {}

function hasSupabase() {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

function supabaseHeaders() {
  return {
    apikey: SUPABASE_KEY as string,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json",
  };
}

type FeedbackRow = { id: string; author: string | null; message: string; page: string | null; created_at: string };

function fromRow(row: FeedbackRow): SiteFeedback {
  return { id: row.id, author: row.author, message: row.message, page: row.page, createdAt: row.created_at };
}

async function readLocal(): Promise<SiteFeedback[]> {
  try {
    return JSON.parse(await readFile(LOCAL_FILE, "utf8")) as SiteFeedback[];
  } catch {
    return [];
  }
}

export async function listFeedback(limit = 100): Promise<SiteFeedback[]> {
  if (hasSupabase()) {
    const url = `${SUPABASE_URL}/rest/v1/site_feedback?select=id,author,message,page,created_at&status=eq.published&order=created_at.desc&limit=${limit}`;
    const response = await fetch(url, { headers: supabaseHeaders(), cache: "no-store" });
    if (!response.ok) throw new FeedbackUnavailableError(`Supabase ${response.status}`);
    return ((await response.json()) as FeedbackRow[]).map(fromRow);
  }
  return (await readLocal()).slice(0, limit);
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

  // Stockage local de développement. En production sans Supabase, l'écriture échoue proprement.
  if (process.env.NODE_ENV === "production") throw new FeedbackUnavailableError("Aucun stockage configuré");
  const entry: SiteFeedback = { id: crypto.randomUUID(), ...input, createdAt: new Date().toISOString() };
  const current = await readLocal();
  await mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await writeFile(LOCAL_FILE, JSON.stringify([entry, ...current], null, 2));
  return entry;
}
