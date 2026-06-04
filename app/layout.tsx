import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MaximUs · Swap de Bonos",
  description: "Calculadora de swaps de renta fija sobre el universo de bonos de MaximUs"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
