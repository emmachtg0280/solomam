import { NextResponse } from "next/server";
import {
  AUTHOR_MAX_LENGTH,
  FEEDBACK_MAX_LENGTH,
  FEEDBACK_MIN_LENGTH,
  FeedbackUnavailableError,
  addFeedback,
  listFeedback,
} from "@/lib/site-feedback";

export const dynamic = "force-dynamic";

const UNAVAILABLE = "Les avis sont momentanément indisponibles.";

// Limite simple par adresse IP (mémoire de l'instance) : 5 avis par 10 minutes.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recentPosts = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const hits = (recentPosts.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  hits.push(now);
  recentPosts.set(ip, hits);
  return hits.length > MAX_PER_WINDOW;
}

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim().slice(0, max);
}

export async function GET() {
  try {
    return NextResponse.json({ feedback: await listFeedback() });
  } catch (error) {
    if (error instanceof FeedbackUnavailableError) return NextResponse.json({ feedback: [], error: UNAVAILABLE }, { status: 503 });
    throw error;
  }
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  // Champ piège invisible : rempli uniquement par les robots.
  if (clean(body.website, 200)) return NextResponse.json({ ok: true }, { status: 201 });

  const message = clean(body.message, FEEDBACK_MAX_LENGTH + 1);
  if (message.length < FEEDBACK_MIN_LENGTH) return NextResponse.json({ error: "Ton message est trop court." }, { status: 400 });
  if (message.length > FEEDBACK_MAX_LENGTH) return NextResponse.json({ error: `${FEEDBACK_MAX_LENGTH} caractères maximum.` }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (isRateLimited(ip)) return NextResponse.json({ error: "Trop d'envois. Réessaie dans quelques minutes." }, { status: 429 });

  const author = clean(body.author, AUTHOR_MAX_LENGTH) || null;
  const page = clean(body.page, 200) || null;

  try {
    const entry = await addFeedback({ author, message, page });
    return NextResponse.json({ feedback: entry }, { status: 201 });
  } catch (error) {
    if (error instanceof FeedbackUnavailableError) return NextResponse.json({ error: UNAVAILABLE }, { status: 503 });
    throw error;
  }
}
