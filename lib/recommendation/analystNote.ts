import type { SwapAnalysis } from "@/types/swap";
import { ratingDelta } from "./ratingScale";

export type SwapLabel = "SWAP FUERTE" | "SWAP" | "MANTENER" | "NO CONVIENE";

export function recommendationLabel(analysis: SwapAnalysis): SwapLabel {
  const pickup = (analysis.proposed.ytw - analysis.current.ytw) * 100; // bps
  const durationGap = Math.abs(analysis.proposed.modifiedDuration - analysis.current.modifiedDuration);
  const creditChange = ratingDelta(analysis.current.rating, analysis.proposed.rating);
  const intoBuy = analysis.proposed.latamView === "BUY";
  const incomePositive = analysis.economics.incomePickup > 0;

  if (pickup > 40 && durationGap < 1.5 && creditChange >= 0 && (intoBuy || incomePositive)) return "SWAP FUERTE";
  if (pickup > 15 && durationGap < 2.5 && creditChange >= -1) return "SWAP";
  if (pickup > -10 && durationGap < 1.5) return "MANTENER";
  return "NO CONVIENE";
}

// Qué significa cada veredicto, en una línea.
export function labelGloss(label: SwapLabel): string {
  switch (label) {
    case "SWAP FUERTE":
      return "El candidato mejora yield y/o calidad crediticia con un riesgo de tasa similar: conviene rotar.";
    case "SWAP":
      return "El candidato aporta un pickup de yield razonable sin estirar demasiado la duration: rotación recomendable.";
    case "MANTENER":
      return "El candidato no mejora lo suficiente respecto de lo que ya tenés: conviene mantener la posición actual.";
    case "NO CONVIENE":
      return "El cambio empeora el perfil (pierde yield, baja calidad o estira mucho la duration): no rotar.";
  }
}

function money(value: number, currency: string): string {
  try {
    return value.toLocaleString("es-UY", { style: "currency", currency, maximumFractionDigits: 0 });
  } catch {
    return `${currency} ${Math.round(value).toLocaleString("es-UY")}`;
  }
}

export function buildAnalystNote(analysis: SwapAnalysis): string {
  const c = analysis.current;
  const p = analysis.proposed;
  const yieldPickup = (p.ytw - c.ytw) * 100;
  const durationDiff = p.modifiedDuration - c.modifiedDuration;
  const creditChange = ratingDelta(c.rating, p.rating);

  const creditTxt = creditChange > 0
    ? `mejora la calidad crediticia (${c.rating} → ${p.rating})`
    : creditChange < 0
      ? `cede calidad crediticia (${c.rating} → ${p.rating})`
      : `mantiene el rating en ${p.rating}`;

  const latamTxt = p.latamView === "BUY"
    ? "El candidato figura como BUY en la visión de LATAM ConsultUs."
    : p.latamView === "HOLD"
      ? "El candidato figura como HOLD en la visión de LATAM ConsultUs."
      : "El candidato no tiene recomendación activa de compra en LATAM ConsultUs.";

  return `Rotar de ${c.name} hacia ${p.name}. ` +
    `El cambio aporta ${yieldPickup >= 0 ? "+" : ""}${yieldPickup.toFixed(0)} bps de YTW ` +
    `con un cambio de duration de ${durationDiff >= 0 ? "+" : ""}${durationDiff.toFixed(2)} años, y ${creditTxt}. ` +
    `Dimensionado DV01-neutral, el ingreso anual cambia ${money(analysis.economics.incomePickup, c.currency)}. ` +
    `${latamTxt} ` +
    `Riesgos principales: ampliación de spread idiosincrático del emisor, liquidez/slippage y el beta de curva por el diferencial de duration.`;
}
