"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  Bar, BarChart, CartesianGrid, Legend, Line, LineChart,
  ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis
} from "recharts";
import type { EnrichedBond } from "@/types/bond";
import type { RecommendationSettings, SwapRecommendation } from "@/types/recommendation";
import { enrichUniverse } from "@/lib/fixed-income/bondMath";
import { bps, money, number, ratePct, compactMoney } from "@/lib/formatting/numbers";
import { buildAnalystNote } from "@/lib/recommendation/analystNote";
import { defaultRecommendationSettings, rankSwapCandidates } from "@/lib/recommendation/scoring";
import { isInvestmentGrade } from "@/lib/recommendation/ratingScale";
import { buildSwapAnalysis } from "@/lib/recommendation/swapAnalysis";
import { maximusBonds } from "@/lib/sample-data/maximusBonds";

const TODAY = "JUEVES, 4 DE JUNIO DE 2026";
const NAV = [
  ["▣", "Portafolios"], ["▤", "Fondos & ETFs"], ["◧", "Bonos", true],
  ["◑", "Acciones"], ["⛁", "Activos privados"], ["★", "Monitoreo"]
];

const UNIVERSE = enrichUniverse(maximusBonds);

function ratClass(rating: string) {
  if (rating === "NR") return "rat nr";
  return isInvestmentGrade(rating) ? "rat ig" : "rat hy";
}
function viewChip(v: string) {
  const cls = v === "BUY" ? "buy" : v === "HOLD" ? "hold" : v === "NR" ? "nr" : "otros";
  return <span className={`chip ${cls}`}>{v}</span>;
}
function Info({ text }: { text: string }) {
  return <span className="info" title={text}>ⓘ</span>;
}
function Delta({ value, digits = 2, suffix = "" }: { value: number; digits?: number; suffix?: string }) {
  return <span className={value >= 0 ? "positive" : "negative"}>{value >= 0 ? "+" : ""}{number(value, digits)}{suffix}</span>;
}
function ellip(maxWidth: number): CSSProperties {
  return { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth };
}
function ScatterTip({ active, payload }: { active?: boolean; payload?: { payload: EnrichedBond }[] }) {
  if (!active || !payload?.length) return null;
  const b = payload[0].payload;
  return (
    <div className="chart-tip">
      <div className="tip-name">{b.name}</div>
      <div className="tip-sub">{b.sector} · {b.country} · {b.currency} · <span className={ratClass(b.rating)}>{b.rating}</span> {viewChip(b.latamView)}</div>
      <div className="tip-row"><span>YTW</span><b className="gold">{ratePct(b.ytw)}</b></div>
      <div className="tip-row"><span>Duration</span><b>{number(b.modifiedDuration)}</b></div>
      <div className="tip-row"><span>Precio</span><b>{number(b.price)}</b></div>
    </div>
  );
}

const defaultCurrentId =
  (UNIVERSE.find((b) => b.currency === "USD" && b.latamView === "BUY") ??
   UNIVERSE.find((b) => b.currency === "USD") ?? UNIVERSE[0]).id;

export default function Home() {
  const initialCurrent = UNIVERSE.find((b) => b.id === defaultCurrentId) ?? UNIVERSE[0];
  const [currentId, setCurrentId] = useState(defaultCurrentId);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [faceValue, setFaceValue] = useState(1_000_000);
  const [priceCurrent, setPriceCurrent] = useState(initialCurrent.price);
  const [settings, setSettings] = useState<RecommendationSettings>(defaultRecommendationSettings);
  const [holdingQuery, setHoldingQuery] = useState("");

  const current = useMemo(() => UNIVERSE.find((b) => b.id === currentId) ?? UNIVERSE[0], [currentId]);
  const recommendations = useMemo(() => rankSwapCandidates(current, UNIVERSE, settings), [current, settings]);
  const proposed = useMemo(() => {
    if (selectedId) return UNIVERSE.find((b) => b.id === selectedId) ?? recommendations[0]?.candidate;
    return recommendations[0]?.candidate;
  }, [selectedId, recommendations]);

  // Precio de la posición conectado a MaximUs: se carga al cambiar de bono
  // (editable si querés simular otro nivel). El precio del candidato sale
  // directo de su dato en la base.
  useEffect(() => { setPriceCurrent(current.price); }, [current]);
  const selectedRec = recommendations.find((r) => r.candidate.id === proposed?.id);
  const analysis = current && proposed ? buildSwapAnalysis(current, proposed, faceValue, priceCurrent, proposed.price) : undefined;
  const note = analysis ? buildAnalystNote(analysis) : "";

  const holdingResults = useMemo(() => {
    const q = holdingQuery.trim().toLowerCase();
    if (!q) return [];
    return UNIVERSE.filter((b) => b.name.toLowerCase().includes(q) || b.isin.toLowerCase().includes(q)).slice(0, 40);
  }, [holdingQuery]);

  const scatterUniverse = useMemo(
    () => UNIVERSE.filter((b) => b.currency === current.currency).slice(0, 280),
    [current.currency]
  );

  function pickHolding(id: string) {
    setCurrentId(id);
    setSelectedId(null);
    setHoldingQuery("");
    setPriceCurrent(100);
  }

  function setWeight(key: keyof RecommendationSettings["weights"], v: number) {
    setSettings((p) => ({ ...p, weights: { ...p.weights, [key]: v } }));
  }

  function ticketHtml() {
    if (!analysis) return "";
    const c = analysis.current, p = analysis.proposed, e = analysis.economics;
    const row = (k: string, a: string, b: string) => `<tr><td>${k}</td><td>${a}</td><td>${b}</td></tr>`;
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Ticket de Swap — MaximUs</title>
    <style>
      @page { size: A4; margin: 18mm; }
      body{font-family:Segoe UI,Arial;color:#1b2a49}
      h1{color:#9a7b2e;font-size:20px;margin:0 0 2px}
      .sub{color:#777;font-size:12px;margin-bottom:14px}
      .lab{font-size:20px;font-weight:800;margin:6px 0 4px;color:#0a7a4a}
      .gloss{color:#555;font-size:12px;margin-bottom:12px}
      table{border-collapse:collapse;width:100%;margin-top:8px;font-size:12.5px}
      td,th{border:1px solid #ccc;padding:7px 9px;text-align:left}
      th{background:#f3eddc}
      .muted{color:#777;font-size:11px;margin-top:14px}
    </style></head><body>
    <h1>MaximUs · Ticket de Swap de Bonos</h1>
    <div class="sub">${TODAY} · Nominal ${money(e.currentFace, c.currency)}</div>
    <table><tr><th>Métrica</th><th>Posición actual</th><th>Propuesto</th></tr>
    ${row("Bono", c.name, p.name)}
    ${row("ISIN", c.isin, p.isin)}
    ${row("Rating", c.rating, p.rating)}
    ${row("Categoría", c.category, p.category)}
    ${row("Visión LATAM", c.latamView, p.latamView)}
    ${row("Cupón", ratePct(c.coupon), ratePct(p.coupon))}
    ${row("YTW", ratePct(c.ytw), ratePct(p.ytw))}
    ${row("Duration mod.", number(c.modifiedDuration), number(p.modifiedDuration))}
    ${row("Vencimiento", c.maturityDate ?? "—", p.maturityDate ?? "—")}
    ${row("Precio", number(e.priceCurrent), number(e.priceProposed))}
    ${row("Nominal", money(e.currentFace, c.currency), money(e.proposedCashNeutralFace, p.currency))}
    ${row("Valor de mercado", money(e.currentMarketValue, c.currency), money(e.purchaseCost, p.currency))}
    ${row("Ingreso anual", money(e.currentAnnualIncome, c.currency), money(e.proposedAnnualIncome, p.currency))}
    </table>
    <p style="margin-top:14px;font-size:12.5px">${note}</p>
    <script>window.onload=function(){setTimeout(function(){window.print();},250);};</script>
    </body></html>`;
  }

  function exportPdf() {
    const html = ticketHtml();
    if (!html) return;
    const w = window.open("", "_blank", "width=900,height=1000");
    if (!w) return;
    w.document.write(html);
    w.document.close();
  }

  return (
    <div className="app">
      <header className="topnav">
        <div className="logo">Maxim<span>Us</span></div>
        <nav className="topnav-links">
          {NAV.map(([ico, label, active]) => (
            <div key={label as string} className={`nav-item ${active ? "active" : ""}`}>
              <span className="ico">{ico}</span>{label}
            </div>
          ))}
        </nav>
        <div className="topnav-right">
          <div className="navsearch"><input placeholder="Buscar activo..." aria-label="Buscar activo" /></div>
          <div className="flag" title="Idioma">🇪🇸</div>
          <div className="bell" title="Notificaciones">🔔</div>
          <div className="who"><div className="uname">Martin Mautner</div><div className="umail">martinmautner@gmail.com</div></div>
          <div className="avatar">MM</div>
        </div>
      </header>
      <div className="topnav-accent" />

      <div className="content">
        <div className="crumbs-row">Inicio <b>›</b> <b>Swap de Bonos</b><span className="date">{TODAY}</span></div>
          {/* === Posición actual + selector === */}
          <section className="card">
            <div className="card-title"><span>Posición actual</span>
              <span className="count">Vision BUY/HOLD ilustrativa (no es recomendacion)</span>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
              <div style={{ flex: "2 1 240px", minWidth: 0 }}>
                <div className="control" style={{ marginBottom: 4 }}>Bono en cartera</div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>{current.name}</div>
                <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                  {current.isin} · {current.sector} · {current.country} · {viewChip(current.latamView)}
                </div>
              </div>
              <label className="control" style={{ flex: "1 1 130px" }}>Nominal ({current.currency})
                <input type="number" value={faceValue} step={100000} min={0}
                  onChange={(e) => setFaceValue(Number(e.target.value) || 0)} />
              </label>
              <label className="control" style={{ flex: "1 1 110px" }}>Precio actual <Info text="Precio de mercado de tu posición, traído de MaximUs. Editable para simular otro nivel. 100 = par." />
                <input type="number" value={priceCurrent} step={0.25} min={0}
                  onChange={(e) => setPriceCurrent(Number(e.target.value) || 0)} />
              </label>
              <div className="metric" style={{ flex: "1 1 84px" }}><label>YTW</label><strong className="gold">{ratePct(current.ytw)}</strong></div>
              <div className="metric" style={{ flex: "1 1 84px" }}><label>Duration</label><strong>{number(current.modifiedDuration)}</strong></div>
              <div className="metric" style={{ flex: "1 1 84px" }}><label>Rating</label><strong><span className={ratClass(current.rating)}>{current.rating}</span></strong></div>
              <div className="metric" style={{ flex: "1 1 84px" }}><label>Cupón</label><strong>{ratePct(current.coupon)}</strong></div>
            </div>

            <div className="control search" style={{ marginTop: 14 }}>Cambiar posición — buscar tu bono
              <input placeholder="Nombre o ISIN…  (ej. Amazon, AAPL, US023135…)" value={holdingQuery}
                onChange={(e) => setHoldingQuery(e.target.value)} />
            </div>
            {holdingResults.length > 0 && (
              <div className="picker">
                {holdingResults.map((b) => (
                  <div key={b.id} className={`picker-row ${b.id === currentId ? "row-active" : ""}`} onClick={() => pickHolding(b.id)}>
                    <div className="t-name"><div style={ellip(340)}>{b.name}</div>
                      <div className="sub">{b.sector} · {b.country} · {b.currency}</div></div>
                    <div className="num">{number(b.price)}</div>
                    <div className="num gold">{ratePct(b.ytw)}</div>
                    <div className="num">{number(b.modifiedDuration)}</div>
                    <div><span className={ratClass(b.rating)}>{b.rating}</span></div>
                    <div>{viewChip(b.latamView)}</div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* === Motor + candidatos === */}
          <div className="cols-2">
            <section className="card">
              <div className="card-title"><span>Motor de recomendación</span></div>
              <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
                <div className="seg">
                  {(["match", "shorten", "extend"] as const).map((t) => (
                    <button key={t} className={settings.durationTarget === t ? "on" : ""}
                      onClick={() => setSettings((p) => ({ ...p, durationTarget: t }))}>
                      {t === "match" ? "Igualar dur." : t === "shorten" ? "Acortar" : "Extender"}
                    </button>
                  ))}
                </div>
                <div className="seg">
                  <button className={settings.sameCurrency ? "on" : ""}
                    onClick={() => setSettings((p) => ({ ...p, sameCurrency: !p.sameCurrency }))}>Misma moneda</button>
                  <button className={settings.onlyBuyView ? "on" : ""}
                    onClick={() => setSettings((p) => ({ ...p, onlyBuyView: !p.onlyBuyView }))}>Solo BUY</button>
                </div>
                <label className="control" style={{ width: 134 }}>Precio máx. compra <Info text="Excluye candidatos que coticen por encima de este precio. 1000 = sin límite." />
                  <input type="number" value={settings.maxPrice} step={1} min={0}
                    onChange={(e) => setSettings((p) => ({ ...p, maxPrice: Number(e.target.value) || 0 }))} />
                </label>
              </div>
              <div className="weights-grid">
                {Object.entries(settings.weights).map(([k, v]) => {
                  const labels: Record<string, string> = { yield: "Pickup de YTW", coupon: "Cupón", credit: "Calidad crediticia", duration: "Ajuste de duration", latam: "Visión LATAM", diversification: "Diversificación", liquidity: "Liquidez" };
                  return (
                    <div className="range-row" key={k}>
                      <div className="top"><span>{labels[k]}</span><span className="gold">{v}</span></div>
                      <input type="range" min={0} max={40} value={v}
                        onChange={(e) => setWeight(k as keyof RecommendationSettings["weights"], Number(e.target.value))} />
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="card flush">
              <div className="card-title pad"><span>Mejores candidatos a swap</span>
                <span className="count">{recommendations.length} en el universo</span></div>
              <div className="table-wrap" style={{ maxHeight: 430 }}>
                <table className="data-table compact">
                  <thead><tr>
                    <th className="num">Score</th><th>Candidato</th><th className="num">Px</th><th className="num">ΔYTW<br /><span className="th-sub">bps</span></th>
                    <th className="num">ΔDur</th><th>Rat</th><th>LATAM</th>
                  </tr></thead>
                  <tbody>
                    {recommendations.slice(0, 40).map((r) => (
                      <tr key={r.candidate.id} className={r.candidate.id === proposed?.id ? "row-active" : ""}
                        onClick={() => setSelectedId(r.candidate.id)}>
                        <td className="num"><span className="score-cell">{r.score}</span></td>
                        <td className="t-name"><div style={ellip(168)}>{r.candidate.name}</div>
                          <div className="sub">{r.candidate.sector} · {r.candidate.country}</div></td>
                        <td className="num">{number(r.candidate.price)}</td>
                        <td className="num"><Delta value={r.yieldPickupBps} digits={0} /></td>
                        <td className="num"><Delta value={r.durationDiff} /></td>
                        <td><span className={ratClass(r.candidate.rating)}>{r.candidate.rating}</span></td>
                        <td>{viewChip(r.candidate.latamView)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {analysis && proposed && (
            <>
              {/* === Recomendación / comparación (full width) === */}
              <section className="card">
                <div className="card-title">
                  <span>Recomendación del swap</span>
                  <button className="btn green" onClick={exportPdf}>Exportar en PDF</button>
                </div>
                <ComparisonTable current={analysis.current} proposed={proposed}
                  priceCurrent={analysis.economics.priceCurrent} priceProposed={proposed.price} />
              </section>

              {/* === Impacto + escenarios === */}
              <div className="cols-2">
                <section className="card">
                  <div className="card-title"><span>Impacto monetario</span>
                    <Info text="Cash-neutral: vendés tu posición y con la plata comprás el candidato a su precio. DV01-neutral: comprás el nominal que iguala el riesgo de tasa (mismo dólar-DV01)." />
                  </div>
                  <div className="metric-grid">
                    <div className="metric"><label>Valor de mercado actual</label><strong>{money(analysis.economics.currentMarketValue, current.currency)}</strong></div>
                    <div className="metric"><label>Nominal cash-neutral</label><strong className="gold">{money(analysis.economics.proposedCashNeutralFace, proposed.currency)}</strong></div>
                    <div className="metric"><label>Nominal DV01-neutral</label><strong>{money(analysis.economics.proposedDv01NeutralFace, proposed.currency)}</strong></div>
                    <div className="metric"><label>Ingreso actual</label><strong>{money(analysis.economics.currentAnnualIncome, current.currency)}</strong></div>
                    <div className="metric"><label>Ingreso propuesto</label><strong>{money(analysis.economics.proposedAnnualIncome, proposed.currency)}</strong></div>
                    <div className="metric"><label>Δ Ingreso ({number(analysis.economics.incomePickupPct * 100, 0)}%)</label>
                      <strong className={analysis.economics.incomePickup >= 0 ? "positive" : "negative"}>
                        {money(analysis.economics.incomePickup, current.currency)}</strong></div>
                  </div>
                </section>

                <section className="card">
                  <div className="card-title"><span>Escenarios de tasa · retorno 1 año</span>
                    <Info text="Retorno aproximado a 1 año = carry (YTW) menos duration por el movimiento de tasa. Estimación lineal por duration." />
                  </div>
                  <ResponsiveContainer width="100%" height={210}>
                    <LineChart data={analysis.economics.scenarioReturns} margin={{ top: 8, right: 14, bottom: 0, left: -6 }}>
                      <CartesianGrid stroke="#1e2e4c" />
                      <XAxis dataKey="moveBps" stroke="#6b7a99" fontSize={11} tickFormatter={(v) => `${v > 0 ? "+" : ""}${v}bps`} />
                      <YAxis stroke="#6b7a99" fontSize={11} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
                      <Tooltip contentStyle={{ background: "#0c1426", border: "1px solid #243653", borderRadius: 8 }}
                        formatter={(v: number) => `${(v * 100).toFixed(2)}%`} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Line type="monotone" dataKey="currentReturn" stroke="#e26b74" name="Actual" strokeWidth={2} dot={false} isAnimationActive={false} />
                      <Line type="monotone" dataKey="proposedReturn" stroke="#4cc38a" name="Propuesto" strokeWidth={2} dot={false} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </section>
              </div>

              {/* === Desglose | Nota === */}
              <div className="cols-2">
                {selectedRec ? <ScoreBreakdown rec={selectedRec} /> : <div className="card" />}
                <section className="card">
                  <div className="card-title"><span>Comentarios finales</span></div>
                  <p className="note">{note}</p>
                </section>
              </div>

              {/* === Dispersión (full width) === */}
              <section className="card">
                <div className="card-title"><span>Dispersión YTW / Duration</span>
                  <span className="count">universo {current.currency}</span></div>
                <ResponsiveContainer width="100%" height={260}>
                  <ScatterChart margin={{ top: 8, right: 12, bottom: 4, left: -8 }}>
                    <CartesianGrid stroke="#1e2e4c" />
                    <XAxis type="number" dataKey="modifiedDuration" name="Duration" stroke="#6b7a99" fontSize={11}
                      tickFormatter={(v) => v.toFixed(0)} />
                    <YAxis type="number" dataKey="ytw" name="YTW" stroke="#6b7a99" fontSize={11}
                      tickFormatter={(v) => `${v.toFixed(0)}%`} />
                    <ZAxis range={[30, 30]} />
                    <Tooltip cursor={{ strokeDasharray: "3 3" }} content={<ScatterTip />} />
                    <Scatter data={scatterUniverse} fill="#3a5680" isAnimationActive={false} />
                    <Scatter data={recommendations.slice(0, 6).map((r) => r.candidate)} fill="#4cc38a" isAnimationActive={false} />
                    <Scatter data={current ? [current] : []} fill="#e26b74" isAnimationActive={false} />
                    <Scatter data={[proposed]} fill="#c6a560" isAnimationActive={false} />
                  </ScatterChart>
                </ResponsiveContainer>
                <div className="disclaimer" style={{ marginTop: 6 }}>
                  <span style={{ color: "#e26b74" }}>●</span> actual&nbsp;
                  <span style={{ color: "#c6a560" }}>●</span> propuesto&nbsp;
                  <span style={{ color: "#4cc38a" }}>●</span> top candidatos&nbsp;
                  <span style={{ color: "#3a5680" }}>●</span> universo {current.currency}
                </div>
              </section>
            </>
          )}
      </div>
    </div>
  );
}

function ScoreBreakdown({ rec }: { rec: SwapRecommendation }) {
  const labels: Record<string, string> = { yield: "Pickup de YTW", coupon: "Cupón", credit: "Calidad crediticia", duration: "Ajuste de duration", latam: "Visión LATAM", diversification: "Diversificación", liquidity: "Liquidez" };
  return (
    <div className="card">
      <div className="card-title"><span>Desglose del score · {rec.candidate.isin}</span>
        <span className="score-cell">{rec.score}</span></div>
      {Object.entries(rec.breakdown).map(([k, v]) => (
        <div className="bar-row" key={k}>
          <div className="lbl"><span className="muted">{labels[k]}</span><span className="gold">{number(v, 0)}</span></div>
          <div className="bar"><span style={{ width: `${Math.max(0, Math.min(100, v))}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

function ComparisonTable({ current, proposed, priceCurrent, priceProposed }:
  { current: EnrichedBond; proposed: EnrichedBond; priceCurrent: number; priceProposed: number }) {
  const rows: [string, string, string, string][] = [
    ["Bono", current.name, proposed.name, ""],
    ["ISIN", current.isin, proposed.isin, ""],
    ["Categoría", current.category, proposed.category, ""],
    ["Rating", current.rating, proposed.rating, ""],
    ["Visión LATAM", current.latamView, proposed.latamView, ""],
    ["Sector / País", `${current.sector} · ${current.country}`, `${proposed.sector} · ${proposed.country}`, ""],
    ["Precio", number(priceCurrent), number(priceProposed), number(priceProposed - priceCurrent)],
    ["Cupón", ratePct(current.coupon), ratePct(proposed.coupon), ratePct(proposed.coupon - current.coupon)],
    ["Tipo cupón", current.couponType, proposed.couponType, ""],
    ["YTW", ratePct(current.ytw), ratePct(proposed.ytw), bps((proposed.ytw - current.ytw) * 100)],
    ["Duration mod.", number(current.modifiedDuration), number(proposed.modifiedDuration), number(proposed.modifiedDuration - current.modifiedDuration)],
    ["Años a vto.", number(current.yearsToMaturity), number(proposed.yearsToMaturity), number(proposed.yearsToMaturity - current.yearsToMaturity)],
    ["Vencimiento", current.maturityDate ?? "—", proposed.maturityDate ?? "—", ""],
    ["Seniority", current.paymentRank, proposed.paymentRank, ""],
    ["Min. piece", number(current.minPiece, 0), number(proposed.minPiece, 0), ""],
    ["Monto circ. (M)", compactMoney(current.amountOutstanding), compactMoney(proposed.amountOutstanding), ""]
  ];
  return (
    <table className="data-table">
      <thead><tr><th>Métrica</th><th>Actual</th><th>Propuesto</th><th className="num">Δ</th></tr></thead>
      <tbody>
        {rows.map(([k, a, b, d]) => (
          <tr key={k}><td className="muted">{k}</td><td>{a}</td><td>{b}</td><td className="num gold">{d}</td></tr>
        ))}
      </tbody>
    </table>
  );
}
