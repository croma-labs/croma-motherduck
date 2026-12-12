import type { Metadata } from "next";
import { Geist, Victor_Mono } from "next/font/google";

import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const victor = Victor_Mono({ variable: "--font-victor", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://motherduck.usecroma.com"),
  title: "Cuatro fuentes públicas en una sola base · Croma + MotherDuck",
  description:
    "Croma trae sentencias, contratos, trámites y programas oficiales de Colombia. MotherDuck los guarda sin montar servidores y responde preguntas que cruzan las cuatro fuentes.",
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${geist.variable} ${victor.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
