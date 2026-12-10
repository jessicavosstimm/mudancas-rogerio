import Simulator from "@/components/Simulator";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroPlane} aria-hidden="true">
          <div className={styles.heroWash} />
          <div className={styles.ground} />
        </div>

        <div className={styles.truck} aria-hidden="true">
          <span className={styles.cabin} />
          <span className={styles.box} />
          <span className={styles.stripe} />
          <span className={styles.wheel} data-pos="front" />
          <span className={styles.wheel} data-pos="rear" />
        </div>

        <div className={styles.heroCopy}>
          <p className={styles.brand}>Mudanças Rogério</p>
          <h1 className={styles.headline}>
            Orçamento claro em minutos — protocolo pronto pro WhatsApp.
          </h1>
          <p className={styles.support}>
            Escolha cômodos, distância e extras. Veja a composição ao vivo e mande o
            pedido com número de protocolo.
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
