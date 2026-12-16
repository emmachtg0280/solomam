import { NextResponse } from "next/server";
import communes from "@/data/imports/geography/normalized/communes-occitanie.json";

// Annuaire de l'administration (DILA), Licence Ouverte. V1 : Hérault uniquement.
const API = "https://api-lannuaire.service-public.gouv.fr/api/explore/v2.1/catalog/datasets";
const TYPES = ["ccas", "mairie", "caf", "france_services"] as const;
type Type = (typeof TYPES)[number];
type Commune = (typeof communes)[number];
const herault = communes.filter((commune) => commune.departmentCode === "34");
const epciByInsee = new Map(herault.map((commune) => [commune.inseeCode, commune.epciCode]));

const normalize = (value: string) => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("fr").replace(/[-'’\s]+/g, " ").trim();

function findCommunes(query: string): Commune[] {
  if (/^\d{5}$/.test(query)) return herault.filter((commune) => commune.postalCodes.includes(query));
  const wanted = normalize(query);
  const exact = herault.filter((commune) => normalize(commune.communeName) === wanted);
  if (exact.length || wanted.length < 3) return exact;
  return herault.filter((commune) => normalize(commune.communeName).includes(wanted)).slice(0, 8);
}

async function records(dataset: string, where: string): Promise<Record<string, string | null>[]> {
  const url = `${API}/${dataset}/records?limit=100&where=${encodeURIComponent(where)}`;
  const response = await fetch(url, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Annuaire ${response.status}`);
  return (await response.json()).results;
}

function list(value: string | null | undefined): Record<string, string>[] {
  try { return JSON.parse(value ?? "[]") ?? []; } catch { return []; }
}

export async function GET(request: Request) {
  const query = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 60);
  const matches = query ? findCommunes(query) : [];
  if (matches.length !== 1) {
    return NextResponse.json({ choices: matches.map((commune) => commune.communeName) });
  }
  const commune = matches[0];

  try {
    const competence = await records("api-lannuaire-administration-locale-competence-geographique",
      `code_insee_commune="${commune.inseeCode}" and code_type_service_local in (${TYPES.map((type) => `"${type}"`).join(",")})`);
    const ids = competence.flatMap((row) => list(row.id_service_local) as unknown as string[]).filter((id) => /^[0-9a-f-]{36}$/.test(id));
    const found = ids.length ? await records("api-lannuaire-administration", `id in (${ids.map((id) => `"${id}"`).join(",")})`) : [];
    const typeById = new Map<string, Type>();
    for (const row of competence) for (const id of list(row.id_service_local) as unknown as string[]) typeById.set(id, row.code_type_service_local as Type);

    const contacts = found.map((item) => {
      const address = list(item.adresse).find((entry) => entry.type_adresse === "Adresse");
      return {
        type: typeById.get(item.id ?? "")!,
        insee: item.code_insee_commune,
        name: item.nom,
        address: address ? [address.complement2, address.numero_voie, `${address.code_postal} ${address.nom_commune}`].filter(Boolean).join(", ") : null,
        phone: list(item.telephone)[0]?.valeur ?? null,
        url: item.url_service_public,
        updatedOn: item.date_modification?.slice(0, 10) ?? null,
      };
    })
      // France Services : la liste de compétence couvre tout le département, on garde l'intercommunalité.
      .filter((contact) => contact.type && (contact.type !== "france_services" || epciByInsee.get(contact.insee ?? "") === commune.epciCode))
      .sort((a, b) => TYPES.indexOf(a.type) - TYPES.indexOf(b.type) || Number(b.insee === commune.inseeCode) - Number(a.insee === commune.inseeCode));

    const top = contacts.filter((contact, index) => contacts.slice(0, index).filter((other) => other.type === contact.type).length < 2);
    return NextResponse.json({ commune: commune.communeName, contacts: top });
  } catch (error) {
    console.error("proches", error);
    return NextResponse.json({ error: "unavailable" }, { status: 502 });
  }
}
