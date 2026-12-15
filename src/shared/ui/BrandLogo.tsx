import Image from "next/image";
import styles from "./BrandLogo.module.css";

export function BrandLogo({ preload = false }: { preload?: boolean }) {
  return (
    <span aria-hidden="true" className={styles.logo}>
      <Image
        alt="Rickson.dev"
        className={styles.light}
        height={96}
        preload={preload}
        sizes="(max-width: 1000px) 180px, (max-width: 1333px) 18vw, 240px"
        src="/assets/brand/logo-horizontal.svg"
        width={756}
      />
      <Image
        alt="Rickson.dev"
        className={styles.dark}
        height={96}
        preload={preload}
        sizes="(max-width: 1000px) 180px, (max-width: 1333px) 18vw, 240px"
        src="/assets/brand/logo-horizontal-branca.svg"
        width={756}
      />
    </span>
  );
}
