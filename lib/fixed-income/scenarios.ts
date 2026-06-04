import type { EnrichedBond } from "@/types/bond";
import type { ScenarioMove, ScenarioPoint } from "@/types/swap";

// Retorno total aproximado a 1 año: carry (YTW) + cambio de precio por
// movimiento de tasa, usando solo la duration modificada (sin convexidad,
// porque MaximUs no la entrega). YTW viene en %, se pasa a fracción.
export function approximateTotalReturn(bond: EnrichedBond, moveBps: number): number {
  const dy = moveBps / 10_000;
  const carry = bond.ytw / 100;
  const priceReturn = -bond.modifiedDuration * dy;
  return carry + priceReturn;
}

export function scenarioGrid(current: EnrichedBond, proposed: EnrichedBond): ScenarioPoint[] {
  const moves: ScenarioMove[] = [-100, -50, 0, 50, 100];
  return moves.map((moveBps) => ({
    moveBps,
    currentReturn: approximateTotalReturn(current, moveBps),
    proposedReturn: approximateTotalReturn(proposed, moveBps)
  }));
}
