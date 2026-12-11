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

      <section id="fluxo" className={styles.how} aria-labelledby="how-title">
        <header className={styles.howHeader}>
          <p className={styles.howKicker}>Simples</p>
          <h2 id="how-title">Como funciona</h2>
          <p className={styles.howLede}>
            Três passos. Sem surpresa no preço, sem texto pra digitar no WhatsApp.
          </p>
        </header>
        <ol className={styles.howSteps}>
          <li className={styles.howStep}>
            <span className={styles.howIndex} aria-hidden="true">
              1
            </span>
            <div className={styles.howCopy}>
              <h3>Monte o orçamento</h3>
              <p className={styles.howBody}>
                <span className={styles.howLineKeep}>Cômodos, distância e extras.</span>
                <span className={styles.howLineKeep}>O total atualiza ao vivo.</span>
              </p>
            </div>
          </li>
          <li className={styles.howStep}>
            <span className={styles.howIndex} aria-hidden="true">
              2
            </span>
            <div className={styles.howCopy}>
              <h3>Gere o protocolo</h3>
              <p className={styles.howBody}>
                <span className={styles.howLineKeep}>Um número oficial pra acompanhar</span>
                <span className={styles.howLineKeep}>o pedido com clareza.</span>
              </p>
            </div>
          </li>
          <li className={styles.howStep}>
            <span className={styles.howIndex} aria-hidden="true">
              3
            </span>
            <div className={styles.howCopy}>
              <h3>Envie no WhatsApp</h3>
              <p>Mensagem pronta com a composição e o protocolo.</p>
            </div>
          </li>
        </ol>
      </section>

      <Simulator />

      <footer className={styles.footer}>
        Projeto final · Next.js + Supabase · tabela oficial da turma
      </footer>
    </main>
  );
}
