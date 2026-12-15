import type { Metadata } from "next";
import { Gallery } from "./Gallery";

const title = "Portfólio de projetos";
const description = "Conheça os sistemas, sites e lojas virtuais desenvolvidos por Rickson de Oliveira Viana.";

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: "Rickson de Oliveira Viana" }],
  creator: "Rickson de Oliveira Viana",
  alternates: { canonical: "/portfolio" },
  openGraph: { title, description, url: "/portfolio" },
  twitter: { title, description }
};

export default function PortfolioPage() {
  return <Gallery />;
}
