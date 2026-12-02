"use client";

import { useTerritory } from "@/components/territory-provider";
import { territoryLabel } from "@/lib/territories";
import type { Aid } from "@/lib/types";

/** « Occitanie » ou « Occitanie · Hérault » selon le territoire choisi dans le menu. */
export function HeroTerritory() {
  const { territory } = useTerritory();
  if (territory === "all") return <p className="hero-label">France</p>;
  const department = territoryLabel[territory as Aid["coverage"]];
  const name = territory !== "occitanie" && department ? department.replace(/\s*\(\d+[AB]?\)$/, "") : null;
  return <p className="hero-label">Occitanie{name && <> · {name}</>}</p>;
}
