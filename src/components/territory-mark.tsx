import { territoryLabel } from "@/lib/territories";
import type { Aid } from "@/lib/types";

export function TerritoryMark({ coverage, compact = false }: { coverage: Aid["coverage"]; compact?: boolean }) {
  // Aide nationale : aucun territoire à signaler.
  if (coverage === "national") return null;
  if (coverage === "regional") return <div className={`territory-mark${compact ? " territory-mark-compact" : ""}`}><span>Région</span><strong>Occitanie</strong></div>;
  return <div className={`territory-mark${compact ? " territory-mark-compact" : ""}`}><span>Département</span><strong>{territoryLabel[coverage]}</strong></div>;
}
