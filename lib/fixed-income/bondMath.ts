import type { EnrichedBond, MaximusBond } from "@/types/bond";

// MaximUs no expone precio de mercado, así que el DV01 se estima a la par:
// DV01 por cada 100 de nominal = ModDur * (100/100) * 1bp.
export function enrichBond(bond: MaximusBond): EnrichedBond {
  return {
    ...bond,
    dv01: bond.modifiedDuration * 100 * 0.0001
  };
}

export function enrichUniverse(bonds: MaximusBond[]): EnrichedBond[] {
  return bonds.map(enrichBond);
}
