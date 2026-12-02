import { NextResponse } from "next/server";
import { FeedbackNotFoundError, FeedbackUnavailableError, toggleAgreement } from "@/lib/site-feedback";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VOTER = /^[0-9a-zA-Z-]{8,64}$/;

// Limite simple par adresse IP : 30 soutiens par 10 minutes.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 30;
const recent = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > MAX_PER_WINDOW;
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let voterId = "";
  try {
    voterId = String(((await request.json()) as { voterId?: unknown }).voterId ?? "");
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (!UUID.test(id) || !VOTER.test(voterId)) return NextResponse.json({ error: "Requête invalide." }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (isRateLimited(ip)) return NextResponse.json({ error: "Trop d'actions. Réessaie dans quelques minutes." }, { status: 429 });

  try {
    return NextResponse.json(await toggleAgreement(id, voterId));
  } catch (error) {
    if (error instanceof FeedbackNotFoundError) return NextResponse.json({ error: "Avis introuvable." }, { status: 404 });
    if (error instanceof FeedbackUnavailableError) return NextResponse.json({ error: "Les avis sont momentanément indisponibles." }, { status: 503 });
    throw error;
  }
}
