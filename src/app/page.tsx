import Simulator from "@/components/Simulator";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <p className={styles.brand}>Mudanças Rogério</p>
        <h1 className={styles.headline}>Orçamento claro, sem perder a tarde no telefone.</h1>
        <p className={styles.support}>
          Escolha cômodos, distância e extras. Veja a composição do preço ao vivo e mande o
          protocolo pronto no WhatsApp.
        </p>
      </header>

      <Simulator />

      <footer className={styles.footer}>
        Projeto final · Next.js + Supabase · tabela oficial da turma
      </footer>
    </main>
  );
}
