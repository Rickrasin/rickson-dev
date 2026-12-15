"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "../useLanguage";
import styles from "./demo.module.css";

function Gomo() {
  return (
    <span className={styles.gomo}>
      <svg viewBox="0 0 100 74" fill="currentColor" aria-hidden="true">
        <path d="M51 20Q53 0 81 3Q75 23 51 20M48 20Q22 22 17 2Q43 0 48 20" />
        <path d="M2 25h96a48 48 0 0 1-96 0" />
        <path d="M10 25a40 40 0 0 0 80 0M50 25v40M50 25 22 53M50 25l28 28" stroke="var(--paper)" strokeWidth="4" fill="none" />
      </svg>
      Gomo
    </span>
  );
}

export function Demo() {
  const language = useLanguage();
  const en = language === "en";

  return (
    <div id="top" className={styles.demo}>
      <header className={styles.header}>
        <a href="#top" className={styles.brand}>
          <Image alt="Lívia Moraes" src="/assets/portfolio/livia/marca.svg" width={444} height={100} />
        </a>
        <Link href="/#projects" className={styles.back} aria-label={en ? "Back to projects on Rickson.dev" : "Voltar aos projetos de Rickson.dev"}>
          <span aria-hidden="true">←</span> Rickson.dev
        </Link>
      </header>
      <main>
        <section className={styles.hero}>
          <div className={styles.copy}>
            <h1>Lívia Moraes</h1>
            <p className={styles.role}>{en ? "Graphic designer and advertising creative" : "Designer gráfica e publicitária"}</p>
            <p className={styles.intro}>
              {en ? "I design brands, packaging and print materials for small businesses."
                : "Crio marcas, embalagens e materiais impressos para pequenos negócios."}
            </p>
            <p className={styles.invitation}>
              {en ? "Take a look at my work." : "Confira uma seleção dos meus projetos."}
            </p>
            <div className={styles.links}>
              <a href="#portfolio">{en ? "View portfolio" : "Ver Portfólio"}</a>
              <a href="#sobre">{en ? "About this demo" : "Sobre a demo"}</a>
            </div>
            <p className={styles.note}>{en ? "Demo site · Fictional character" : "Site demonstrativo · Personagem fictícia"}</p>
          </div>
          <div className={styles.portrait}>
            <Image
              src="/assets/portfolio/livia/retrato.webp"
              alt={en ? "Illustrative portrait of Lívia Moraes" : "Retrato ilustrativo de Lívia Moraes"}
              sizes="(max-width: 639px) 240px, (max-width: 900px) 320px, (max-width: 1535px) 420px, 520px"
              width={1024}
              height={1536}
              preload
            />
          </div>
          <a href="#portfolio" className={styles.arrow} aria-label={en ? "See designs" : "Ver trabalhos"}>↓</a>
        </section>
        <section className={styles.work} id="portfolio">
          <h2>{en ? "Selected work" : "Portfólio"}</h2>
          <p>{en ? "A visual identity for Gomo, a fictional brand of handmade preserves."
            : "Identidade visual da Gomo, uma marca fictícia de geleias artesanais."}</p>
          <div className={styles.gallery}>
            <figure>
              <div className={styles.identity} aria-hidden="true"><Gomo /></div>
              <figcaption>{en ? "Visual identity" : "Identidade visual"}</figcaption>
            </figure>
            <figure>
              <div className={styles.package} aria-hidden="true">
                <div className={styles.jar}><Gomo /></div>
              </div>
              <figcaption>{en ? "Orange preserve label" : "Rótulo de geleia de laranja"}</figcaption>
            </figure>
            <figure>
              <div className={styles.print} aria-hidden="true">
                <div className={styles.card}><Gomo /></div>
                <div className={styles.card}>{en ? "Thank you!" : "Obrigada!"}</div>
              </div>
              <figcaption>{en ? "Thank-you card" : "Cartão de agradecimento"}</figcaption>
            </figure>
          </div>
        </section>
      </main>
      <footer className={styles.about} id="sobre">
        <h2>{en ? "About this demo" : "Sobre a demo"}</h2>
        <p>
          {en ? "Rickson de Oliveira Viana created this site to show how a designer can present her work online. Lívia Moraes and the Gomo brand are fictional."
            : "Rickson de Oliveira Viana criou este site para mostrar como uma designer pode apresentar seu trabalho na internet. A personagem Lívia Moraes e a marca Gomo são fictícias."}
        </p>
        <div className={styles.links}>
          <Link href="/#projects">{en ? "Rickson’s projects" : "Projetos do Rickson"}</Link>
          <a href="#top">{en ? "Back to top" : "Voltar ao topo"} ↑</a>
        </div>
      </footer>
    </div>
  );
}
