import type { EnrichedBond } from "@/types/bond";
import type { SwapAnalysis, SwapEconomics } from "@/types/swap";
import { scenarioGrid } from "@/lib/fixed-income/scenarios";

// DV01 en dólares de una posición, dado su precio:
// ModDur * Precio * 1bp * (nominal / 100)
function dollarDv01(modDur: number, price: number, face: number): number {
  return modDur * price * 0.0001 * face / 100;
}

export function calculateSwapEconomics(
  current: EnrichedBond,
  proposed: EnrichedBond,
  faceValue: number,
  priceCurrent = 100,
  priceProposed = 100
): SwapEconomics {
  const currentMarketValue = faceValue * priceCurrent / 100;

  // Cash-neutral: con lo que sale de vender la posición, ¿cuánto nominal del
  // candidato puedo comprar a su precio?
  const proposedCashNeutralFace = priceProposed === 0 ? faceValue : currentMarketValue / (priceProposed / 100);

  // DV01-neutral: nominal que iguala el riesgo de tasa (mismo dólar-DV01).
  const currentDollarDv01 = dollarDv01(current.modifiedDuration, priceCurrent, faceValue);
  const denom = proposed.modifiedDuration * priceProposed * 0.0001;
  const proposedDv01NeutralFace = denom === 0 ? faceValue : currentDollarDv01 / denom * 100;

  const purchaseCost = proposedCashNeutralFace * priceProposed / 100;
  const cashDifference = currentMarketValue - purchaseCost;
  const proposedDollarDv01 = dollarDv01(proposed.modifiedDuration, priceProposed, proposedCashNeutralFace);

  const currentAnnualIncome = faceValue * current.coupon / 100;
  const proposedAnnualIncome = proposedCashNeutralFace * proposed.coupon / 100;
  const incomePickup = proposedAnnualIncome - currentAnnualIncome;

  return {
    priceCurrent,
    priceProposed,
    currentFace: faceValue,
    currentMarketValue,
    proposedCashNeutralFace,
    proposedDv01NeutralFace,
    purchaseCost,
    cashDifference,
    currentAnnualIncome,
    proposedAnnualIncome,
    incomePickup,
    incomePickupPct: currentAnnualIncome === 0 ? 0 : incomePickup / currentAnnualIncome,
    currentDollarDv01,
    proposedDollarDv01,
    scenarioReturns: scenarioGrid(current, proposed)
  };
}

export function buildSwapAnalysis(
  current: EnrichedBond,
  proposed: EnrichedBond,
  faceValue: number,
  priceCurrent = 100,
  priceProposed = 100
): SwapAnalysis {
  return {
    current,
    proposed,
    faceValue,
    economics: calculateSwapEconomics(current, proposed, faceValue, priceCurrent, priceProposed)
  };
}
