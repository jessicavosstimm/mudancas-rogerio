import Simulator from "@/components/Simulator";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.brand}>Mudanças Rogério</p>
          <h1 className={styles.headline}>
            Orçamento claro em minutos — protocolo pronto pro WhatsApp.
          </h1>
          <p className={styles.support}>
            Escolha cômodos, distância e extras. Veja a composição ao vivo e mande o pedido
            com número de protocolo.
          </p>
          <div className={styles.ctaGroup}>
            <a className={styles.ctaPrimary} href="#simulador">
              Simular orçamento
            </a>
            <a className={styles.ctaGhost} href="#fluxo">
              Como funciona
            </a>
          </div>
        </div>

        <div className={styles.heroVisual} aria-hidden="true">
          <div className={styles.roadGlow} />
          <div className={styles.truck}>
            <span className={styles.cabin} />
            <span className={styles.box} />
            <span className={styles.wheel} data-pos="front" />
            <span className={styles.wheel} data-pos="rear" />
            <span className={styles.stripe} />
          </div>
          <div className={styles.roadLine} />
        </div>
      </header>

      <p id="fluxo" className={styles.flowStrip}>
        Monte · Gere o protocolo · Envie no WhatsApp
      </p>

      <Simulator />

      <footer className={styles.footer}>
        Projeto final · Next.js + Supabase · tabela oficial da turma
      </footer>
    </main>
  );
}
