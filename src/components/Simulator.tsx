"use client";

import { useMemo, useState } from "react";
import {
  calculateQuote,
  EXTRA_PRICES,
  formatBRL,
  type QuoteInput,
} from "@/lib/pricing";
import { saveOrcamento } from "@/lib/orcamentos";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import styles from "./Simulator.module.css";

const initial: QuoteInput = {
  rooms: 3,
  distanceKm: 0,
  desmontagem: false,
  embalagem: false,
  heavyItems: 0,
  icamento: false,
  guardaMoveis: false,
  floorOrigin: 0,
  floorDest: 0,
  weekend: false,
};

export default function Simulator() {
  const [input, setInput] = useState<QuoteInput>(initial);
  const [protocol, setProtocol] = useState<string | null>(null);
  const [saveMode, setSaveMode] = useState<"supabase" | "local" | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const quote = useMemo(() => {
    try {
      return calculateQuote(input);
    } catch {
      return null;
    }
  }, [input]);

  function patch<K extends keyof QuoteInput>(key: K, value: QuoteInput[K]) {
    setProtocol(null);
    setSaveMode(null);
    setError(null);
    setInput((prev) => ({ ...prev, [key]: value }));
  }

  async function handleGenerate() {
    if (!quote) return;
    setSaving(true);
    setError(null);
    try {
      const saved = await saveOrcamento(input, quote);
      setProtocol(saved.protocol);
      setSaveMode(saved.mode);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível gerar o protocolo.");
    } finally {
      setSaving(false);
    }
  }

  const whatsappUrl =
    quote && protocol
      ? buildWhatsAppUrl(buildWhatsAppMessage(input, quote, protocol))
      : null;

  return (
    <section className={styles.shell} aria-labelledby="sim-title">
      <div className={styles.formPane}>
        <header className={styles.formHeader}>
          <p className={styles.kicker}>Simulador</p>
          <h2 id="sim-title">Monte o orçamento</h2>
          <p className={styles.lede}>
            Cada escolha atualiza o valor na hora. Gere o protocolo e envie pelo WhatsApp.
          </p>
        </header>

        <div className={styles.field}>
          <label htmlFor="rooms">Cômodos</label>
          <select
            id="rooms"
            value={input.rooms}
            onChange={(e) => patch("rooms", Number(e.target.value))}
          >
            <option value={1}>1 — kitnet (R$ 450)</option>
            <option value={2}>2 cômodos (R$ 700)</option>
            <option value={3}>3 cômodos (R$ 980)</option>
            <option value={4}>4 cômodos (R$ 1.300)</option>
            <option value={5}>5 ou mais (R$ 1.650)</option>
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="distance">Distância (km)</label>
          <input
            id="distance"
            type="number"
            min={0}
            step={1}
            value={input.distanceKm}
            onChange={(e) => patch("distanceKm", Number(e.target.value) || 0)}
          />
          <p className={styles.hint}>
            0 = mesma cidade · até 100 = vizinha · acima de 100 = outra região
          </p>
        </div>

        <fieldset className={styles.fieldset}>
          <legend>Extras</legend>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={input.desmontagem}
              onChange={(e) => patch("desmontagem", e.target.checked)}
            />
            Desmontagem/montagem ({formatBRL(EXTRA_PRICES.desmontagem)})
          </label>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={input.embalagem}
              onChange={(e) => patch("embalagem", e.target.checked)}
            />
            Embalagem ({formatBRL(EXTRA_PRICES.embalagem)})
          </label>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={input.icamento}
              onChange={(e) => patch("icamento", e.target.checked)}
            />
            Içamento por janela ({formatBRL(EXTRA_PRICES.icamento)})
          </label>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={input.guardaMoveis}
              onChange={(e) => patch("guardaMoveis", e.target.checked)}
            />
            Guarda-móveis 30 dias ({formatBRL(EXTRA_PRICES.guardaMoveis)})
          </label>
          <div className={styles.inlineField}>
            <label htmlFor="heavy">Itens pesados</label>
            <input
              id="heavy"
              type="number"
              min={0}
              step={1}
              value={input.heavyItems}
              onChange={(e) => patch("heavyItems", Number(e.target.value) || 0)}
            />
            <span className={styles.hintInline}>
              {formatBRL(EXTRA_PRICES.heavyItem)} / item
            </span>
          </div>
        </fieldset>

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="floorOrigin">Andar origem</label>
            <input
              id="floorOrigin"
              type="number"
              min={0}
              step={1}
              value={input.floorOrigin}
              onChange={(e) => patch("floorOrigin", Number(e.target.value) || 0)}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="floorDest">Andar destino</label>
            <input
              id="floorDest"
              type="number"
              min={0}
              step={1}
              value={input.floorDest}
              onChange={(e) => patch("floorDest", Number(e.target.value) || 0)}
            />
          </div>
        </div>
        <p className={styles.hint}>Sem elevador: R$ 90 por andar a partir do 2º (origem + destino).</p>

        <label className={styles.check}>
          <input
            type="checkbox"
            checked={input.weekend}
            onChange={(e) => patch("weekend", e.target.checked)}
          />
          Fim de semana / feriado (+15% no total)
        </label>
      </div>

      <aside className={styles.summary} aria-live="polite">
        <p className={styles.kicker}>Composição</p>
        <h2>Seu orçamento</h2>

        {quote ? (
          <>
            <ul className={styles.lines}>
              {quote.lines.map((line) => (
                <li key={line.key}>
                  <span>{line.label}</span>
                  <strong className={line.amount < 0 ? styles.discount : undefined}>
                    {formatBRL(line.amount)}
                  </strong>
                </li>
              ))}
            </ul>
            <div className={styles.total}>
              <span>Total estimado</span>
              <strong>{formatBRL(quote.total)}</strong>
            </div>
          </>
        ) : (
          <p className={styles.error}>Revise os valores numéricos do formulário.</p>
        )}

        <div className={styles.protocolBox}>
          <span>Protocolo</span>
          <strong>{protocol ?? "— gere para obter o número"}</strong>
          {saveMode === "local" && (
            <p className={styles.hint}>
              Modo local (sem Supabase). O número fica neste navegador até você conectar o banco.
            </p>
          )}
          {saveMode === "supabase" && (
            <p className={styles.hint}>Salvo no Supabase com sequência oficial.</p>
          )}
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primary}
            onClick={handleGenerate}
            disabled={!quote || saving}
          >
            {saving ? "Gerando…" : "Gerar protocolo"}
          </button>
          {whatsappUrl ? (
            <a
              className={styles.whatsapp}
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Enviar no WhatsApp
            </a>
          ) : (
            <button type="button" className={styles.whatsapp} disabled>
              Enviar no WhatsApp
            </button>
          )}
        </div>
      </aside>
    </section>
  );
}
