import type { EnrichedBond } from "./bond";

// Pesos del motor de recomendación. Todas las dimensiones usan exclusivamente
// campos disponibles en la base de MaximUs (sin spread ni convexidad).
export type ScoringWeights = {
  yield: number;          // pickup de YTW
  coupon: number;         // pickup de cupón (ingreso corriente)
  credit: number;         // cambio de calidad crediticia (rating)
  duration: number;       // ajuste de duration al objetivo
  latam: number;          // visión LATAM ConsultUs (preferir BUY)
  diversification: number;// distinto emisor / sector / país
  liquidity: number;      // monto en circulación + denominación mínima
};

export type RecommendationSettings = {
  weights: ScoringWeights;
  durationTarget: "match" | "extend" | "shorten";
  durationTolerance: number;
  sameCurrency: boolean;
  onlyBuyView: boolean;
  maxPrice: number; // excluir candidatos que coticen por encima de este precio
};

export type ScoreBreakdown = {
  yield: number;
  coupon: number;
  credit: number;
  duration: number;
  latam: number;
  diversification: number;
  liquidity: number;
};

export type SwapRecommendation = {
  candidate: EnrichedBond;
  score: number;
  breakdown: ScoreBreakdown;
  yieldPickupBps: number;
  durationDiff: number;
  ratingChange: number;
};
