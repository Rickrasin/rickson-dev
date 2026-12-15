"use client";

import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/shared/ui/BrandLogo";
import { useLanguage } from "./useLanguage";
import styles from "./gallery.module.css";

const projects = [
  {
    name: "Silver3",
    href: "/cases/silver3",
    image: "/assets/cases/silver3/silver3-web-queue-light-demo-20261020.png",
    pt: "Sistema de gestão de chamados de TI",
    en: "IT ticket management system"
  },
  {
    name: "Tifuns",
    href: "https://www.tifuns.com",
    image: "/assets/cases/tifuns/tifuns-home.jpg",
    pt: "Portal de games, animes e e-sports",
    en: "Gaming, anime and esports portal"
  },
  {
    name: "Café Aqua",
    href: "https://www.aquaeverest.com.br/",
    image: "/assets/lojas-virtuais/cafe-aqua-desktop-catalog.jpg",
    pt: "Loja virtual de purificadores e acessórios",
    en: "Online store for water purifiers and accessories"
  },
  {
    name: "Lívia Moraes",
    href: "/portfolio/livia-moraes",
    image: "/assets/portfolio/livia/preview.webp",
    pt: "Site de uma designer fictícia",
    en: "Portfolio for a fictional designer",
    demo: true
  }
];

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = next;
  try {
    localStorage.setItem("rickson-portfolio-theme", next);
  } catch {
    // The document still reflects the selected theme.
  }
}

export function Gallery() {
  const { language, toggleLanguage } = useLanguage();
  const en = language === "en";

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link aria-label="Rickson.dev" href="/">
          <BrandLogo preload />
        </Link>
        <button type="button" onClick={toggleTheme} aria-label={en ? "Toggle theme" : "Alternar tema"}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" />
          </svg>
        </button>
        <button type="button" onClick={toggleLanguage} aria-label={en ? "Switch to Portuguese" : "Mudar para inglês"}>
          {en ? "EN" : "PT"}
        </button>
      </header>
      <main className={styles.content}>
        <div className={styles.heading}>
          <h1>{en ? "Portfolio" : "Portfólio"}<span>.</span></h1>
          <Link href="/#projects" className={styles.back}>
            <span aria-hidden="true">←</span> {en ? "Back to home" : "Voltar ao início"}
          </Link>
        </div>
        <div className={styles.grid}>
          {projects.map((project, index) => {
            const external = project.href.startsWith("https://");
            return (
              <a
                className={styles.project}
                key={project.href}
                href={project.href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
              >
                <div className={styles.preview}>
                  <Image alt="" fill sizes="(max-width: 700px) 92vw, (max-width: 1280px) 44vw, 560px" src={project.image} />
                </div>
                <div className={styles.caption}>
                  <span className={styles.number}>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h2>{project.name}</h2>
                    <p>{project[language]}</p>
                  </div>
                  <span className={styles.action}>
                    {project.demo && (en ? "View demo" : "Ver demo")}
                    <span aria-hidden="true">{external ? "↗" : "→"}</span>
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </main>
    </div>
  );
}
