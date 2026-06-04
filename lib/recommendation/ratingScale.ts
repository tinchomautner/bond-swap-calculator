// Escala de rating crediticio. MaximUs deriva el rating por bucket
// (AAA/AA/A/BBB/BB/B/CCC), sin sufijos +/−, más NR (no calificado).
const ratingScore: Record<string, number> = {
  AAA: 7,
  AA: 6,
  A: 5,
  BBB: 4,
  BB: 3,
  B: 2,
  CCC: 1,
  NR: 0
};

export function scoreRating(rating: string): number {
  return ratingScore[(rating ?? "").toUpperCase()] ?? 0;
}

// Positivo = el candidato mejora la calidad crediticia.
export function ratingDelta(current: string, proposed: string): number {
  return scoreRating(proposed) - scoreRating(current);
}

export function isInvestmentGrade(rating: string): boolean {
  return scoreRating(rating) >= 4; // BBB o mejor
}
