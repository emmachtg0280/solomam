import { redirect } from "next/navigation";

export default async function LegacyRubricPage({ searchParams }: { searchParams: Promise<{ search?: string | string[] }> }) {
  const params = await searchParams;
  const search = Array.isArray(params.search) ? params.search[0] : params.search;
  redirect(search ? `/accompagnement?search=${encodeURIComponent(search)}` : "/accompagnement");
}
