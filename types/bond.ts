// Modelo de bono tal como vive en la base de datos de MaximUs.
// Las analíticas (YTW, duration, años a vencimiento) vienen precalculadas
// desde la plataforma: NO se recalculan a partir de un precio de mercado,
// porque MaximUs no expone precio limpio, Z-spread ni convexidad.

export type LatamView = "BUY" | "HOLD" | "NR" | "OTROS";

export type MaximusBond = {
  id: string;            // = ISIN
  isin: string;
  name: string;          // Nombre del bono (emisor + cupón + vencimiento)
  coupon: number;        // cupón anual %
  couponType: string;    // Fijo | Flotante | Variable
  paymentFrequency: number; // pagos por año (1, 2, 4)
  maturityDate: string | null;  // YYYY-MM-DD
  callDate?: string | null;
  price: number;         // precio de mercado por ISIN (MaximUs), 100 = par
  priceDate?: string | null; // fecha del precio
  ytw: number;           // Yield to Worst % (f_ind_ytw)
  modifiedDuration: number; // Duration modificada (f_ind_moddur)
  yearsToMaturity: number;  // años al vencimiento (f_ind_venc)
  rating: string;        // rating crediticio derivado: AAA..CCC, NR
  category: string;      // Investment Grade | High Yield | Emerging Markets | Treasuries
  subCategory: string;
  sector: string;
  country: string;       // ISO-2
  currency: string;
  paymentRank: string;   // Senior Unsecured, Subordinated, ...
  minPiece: number;      // denominación mínima
  amountOutstanding: number; // monto en circulación (millones) — proxy de liquidez
  latamView: LatamView;  // recomendación LATAM ConsultUs (latam_rating)
};

// Bono con métricas derivadas para el motor de swap.
// dv01 = sensibilidad a 1 bp por cada 100 de nominal, estimada a la par
// (MaximUs no entrega precio de mercado, se asume precio ≈ 100).
export type EnrichedBond = MaximusBond & {
  dv01: number;
};
