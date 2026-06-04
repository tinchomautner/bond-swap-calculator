import type { EnrichedBond } from "./bond";

export type ScenarioMove = -100 | -50 | 0 | 50 | 100;

export type ScenarioPoint = {
  moveBps: ScenarioMove;
  currentReturn: number;
  proposedReturn: number;
};

// Economía del swap. MaximUs no expone precio de mercado, así que el usuario
// puede cargar el precio actual de su posición y el precio de compra del
// candidato (por defecto 100 = par). Con eso se calcula valor de mercado,
// nominal cash-neutral y nominal DV01-neutral.
export type SwapEconomics = {
  priceCurrent: number;
  priceProposed: number;
  currentFace: number;
  currentMarketValue: number;
  proposedCashNeutralFace: number;
  proposedDv01NeutralFace: number;
  purchaseCost: number;
  cashDifference: number;
  currentAnnualIncome: number;
  proposedAnnualIncome: number;
  incomePickup: number;
  incomePickupPct: number;
  currentDollarDv01: number;
  proposedDollarDv01: number;
  scenarioReturns: ScenarioPoint[];
};

export type SwapAnalysis = {
  current: EnrichedBond;
  proposed: EnrichedBond;
  faceValue: number;
  economics: SwapEconomics;
};
