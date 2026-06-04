import type { EnrichedBond, LatamView } from "@/types/bond";
import type { RecommendationSettings, ScoreBreakdown, SwapRecommendation } from "@/types/recommendation";
import { ratingDelta } from "./ratingScale";

export const defaultRecommendationSettings: RecommendationSettings = {
  weights: {
    yield: 28,
    coupon: 14,
    credit: 16,
    duration: 18,
    latam: 16,
    diversification: 12,
    liquidity: 10
  },
  durationTarget: "match",
  durationTolerance: 0.5,
  sameCurrency: true,
  onlyBuyView: false,
  maxPrice: 1000 // 1000 = sin límite
};

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, value));
}

// Puntaje de la visión LATAM ConsultUs: premia entrar a un BUY y penaliza
// salir hacia un OTROS/NR cuando el actual estaba mejor visto.
const latamScore: Record<LatamView, number> = { BUY: 100, HOLD: 60, OTROS: 45, NR: 35 };

function normalizeWeighted(breakdown: ScoreBreakdown, settings: RecommendationSettings): number {
  const w = settings.weights;
  const total = Object.values(w).reduce((s, v) => s + v, 0) || 1;
  return (
    breakdown.yield * w.yield +
    breakdown.coupon * w.coupon +
    breakdown.credit * w.credit +
    breakdown.duration * w.duration +
    breakdown.latam * w.latam +
    breakdown.diversification * w.diversification +
    breakdown.liquidity * w.liquidity
  ) / total;
}

export function scoreCandidate(
  current: EnrichedBond,
  candidate: EnrichedBond,
  settings = defaultRecommendationSettings
): SwapRecommendation {
  const yieldPickupBps = (candidate.ytw - current.ytw) * 100; // YTW está en %, *100 = bps
  const creditChange = ratingDelta(current.rating, candidate.rating);
  const durationDiff = candidate.modifiedDuration - current.modifiedDuration;
  const absDurationDiff = Math.abs(durationDiff);

  const durationScore =
    settings.durationTarget === "extend"
      ? clamp(50 + durationDiff * 18)
      : settings.durationTarget === "shorten"
        ? clamp(50 - durationDiff * 18)
        : clamp(100 - Math.max(0, absDurationDiff - settings.durationTolerance) * 22);

  // Liquidez: monto en circulación (millones) + bonificación por denominación chica.
  const liqFromSize = clamp(35 + Math.log10(Math.max(candidate.amountOutstanding, 1) + 1) * 22);
  const liqFromPiece = candidate.minPiece <= 2_000 ? 12 : candidate.minPiece <= 10_000 ? 6 : -6;

  const breakdown: ScoreBreakdown = {
    yield: clamp(50 + yieldPickupBps / 8),
    coupon: clamp(50 + (candidate.coupon - current.coupon) * 12),
    credit: clamp(60 + creditChange * 14),
    duration: durationScore,
    latam: latamScore[candidate.latamView],
    diversification:
      candidate.name === current.name ? 15
      : candidate.sector === current.sector && candidate.country === current.country ? 45
      : candidate.sector === current.sector ? 65
      : 92,
    liquidity: clamp(liqFromSize + liqFromPiece)
  };

  return {
    candidate,
    score: Math.round(normalizeWeighted(breakdown, settings)),
    breakdown,
    yieldPickupBps,
    durationDiff,
    ratingChange: creditChange
  };
}

export function rankSwapCandidates(
  current: EnrichedBond,
  universe: EnrichedBond[],
  settings = defaultRecommendationSettings
): SwapRecommendation[] {
  return universe
    .filter((bond) => bond.id !== current.id)
    .filter((bond) => (settings.sameCurrency ? bond.currency === current.currency : true))
    .filter((bond) => (settings.onlyBuyView ? bond.latamView === "BUY" : true))
    .filter((bond) => bond.price <= settings.maxPrice)
    .map((candidate) => scoreCandidate(current, candidate, settings))
    .sort((a, b) => b.score - a.score);
}
