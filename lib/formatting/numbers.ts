// YTW y duration vienen en sus unidades naturales (% y años) desde MaximUs.

export function ratePct(value: number, digits = 2): string {
  return `${value.toFixed(digits)}%`;
}

export function pctFrac(value: number, digits = 2): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function bps(value: number, digits = 0): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(digits)} bps`;
}

export function money(value: number, currency = "USD"): string {
  try {
    return value.toLocaleString("es-UY", { style: "currency", currency, maximumFractionDigits: 0 });
  } catch {
    return `${currency} ${Math.round(value).toLocaleString("es-UY")}`;
  }
}

export function number(value: number, digits = 2): string {
  return value.toLocaleString("es-UY", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
}

export function compactMoney(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1000) return `${(value / 1000).toFixed(1)} Bn`;
  return `${value.toFixed(0)} M`;
}
