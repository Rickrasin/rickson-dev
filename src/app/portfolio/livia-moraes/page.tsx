import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Demo } from "./Demo";

const questrial = localFont({ src: "./questrial-latin.woff2", weight: "400" });
const title = "Lívia Moraes · Site demonstrativo";
const description = "Demonstração de um portfólio de design gráfico. Lívia Moraes é uma personagem fictícia.";
const url = "/portfolio/livia-moraes";
const images = ["/assets/portfolio/livia/preview.webp"];

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: "Rickson de Oliveira Viana" }],
  creator: "Rickson de Oliveira Viana",
  alternates: { canonical: url },
  openGraph: { title, description, url, images },
  twitter: { title, description, images },
  robots: { index: false, follow: true }
};

export const viewport: Viewport = { themeColor: "#ad333b" };

export default function LiviaPage() {
  return (
    <div className={questrial.className}>
      <Demo />
    </div>
  );
}
