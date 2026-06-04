# Swap de Bonos — Demo

Calculadora interactiva de **swaps de renta fija** con estética tipo terminal institucional. Elegís un bono en cartera, el motor puntúa todo el universo y te propone los mejores candidatos para rotar, con comparación lado a lado, impacto monetario (cash-neutral y DV01-neutral), escenarios de tasa y export a PDF.

> ⚠️ **Datos de demostración.** El universo de bonos (emisores, precios, ratings y la columna "visión") es **100% ficticio y generado al azar** (emisores tipo Acme/Globex/Stark). No corresponde a ningún dato real de mercado ni a ninguna plataforma o firma. Es solo para mostrar la herramienta.

## Funcionalidad

- Selector de posición actual (buscador por nombre o ISIN) + nominal y precio editables.
- Motor de recomendación con 7 pesos configurables (pickup de YTW, cupón, calidad crediticia, ajuste de duration, visión, diversificación, liquidez) + filtros (misma moneda, precio máximo de compra).
- Ranking de candidatos con score y desglose.
- Comparación actual vs. propuesto e impacto monetario DV01-neutral.
- Escenarios de tasa (−100 a +100 bps) a 1 año y dispersión YTW/Duration.
- Comentarios finales (texto generado de forma programática, sin IA) y export de ticket en PDF.

## Stack

Next.js 14 (App Router, export estático) · React 18 · Recharts · TypeScript.

## Correr localmente

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`.

## Build estático

```bash
npm run build   # genera /out
```

Se publica automáticamente en GitHub Pages vía el workflow `.github/workflows/deploy.yml`.
