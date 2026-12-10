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
import { playLanded, playNib, playPress } from "@/lib/sounds";
import PriceDigits from "./PriceDigits";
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

const EXTRA_CHIPS: {
  key: keyof Pick<QuoteInput, "desmontagem" | "embalagem" | "icamento" | "guardaMoveis" | "weekend">;
  label: string;
  priceHint: string;
}[] = [
  { key: "desmontagem", label: "Desmontagem", priceHint: formatBRL(EXTRA_PRICES.desmontagem) },
  { key: "embalagem", label: "Embalagem", priceHint: formatBRL(EXTRA_PRICES.embalagem) },
  { key: "icamento", label: "Içamento", priceHint: formatBRL(EXTRA_PRICES.icamento) },
  { key: "guardaMoveis", label: "Guarda-móveis", priceHint: formatBRL(EXTRA_PRICES.guardaMoveis) },
  { key: "weekend", label: "Fim de semana", priceHint: "+15%" },
];

export default function Simulator() {
  const [input, setInput] = useState<QuoteInput>(initial);
  const [protocol, setProtocol] = useState<string | null>(null);
  const [saveMode, setSaveMode] = useState<"supabase" | "local" | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);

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

  function flipChip(key: (typeof EXTRA_CHIPS)[number]["key"]) {
    playNib();
    patch(key, !input[key]);
  }

  async function handleGenerate() {
    if (!quote) {
      setShake((n) => n + 1);
      return;
    }
    playPress();
    setSaving(true);
    setError(null);
    try {
      const saved = await saveOrcamento(input, quote);
      setProtocol(saved.protocol);
      setSaveMode(saved.mode);
      playLanded();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível gerar o protocolo.");
      setShake((n) => n + 1);
    } finally {
      setSaving(false);
    }
  }

  const whatsappUrl =
    quote && protocol
      ? buildWhatsAppUrl(buildWhatsAppMessage(input, quote, protocol))
      : null;

  const stage = saving ? "busy" : protocol ? "done" : "idle";

  return (
    <section id="simulador" className={styles.shell} aria-labelledby="sim-title">
      <div className={styles.formPane}>
        <header className={styles.formHeader}>
          <p className={styles.kicker}>Passo a passo</p>
          <h2 id="sim-title">Monte o orçamento</h2>
          <p className={styles.lede}>
            Cada escolha atualiza o total ao vivo. Gere o protocolo e envie no WhatsApp.
          </p>
        </header>

        <div className={styles.floatField} data-filled={true}>
          <select
            id="rooms"
            className={styles.floatControl}
            value={input.rooms}
            onChange={(e) => patch("rooms", Number(e.target.value))}
            aria-label="Cômodos"
          >
            <option value={1}>1 — kitnet (R$ 450)</option>
            <option value={2}>2 cômodos (R$ 700)</option>
            <option value={3}>3 cômodos (R$ 980)</option>
            <option value={4}>4 cômodos (R$ 1.300)</option>
            <option value={5}>5 ou mais (R$ 1.650)</option>
          </select>
          <label htmlFor="rooms" className={styles.floatLabel}>
            Cômodos
          </label>
        </div>

        <div
          className={styles.floatField}
          data-filled={String(input.distanceKm).length > 0}
        >
          <input
            id="distance"
            className={styles.floatControl}
            type="number"
            min={0}
            step={1}
            value={input.distanceKm}
            onChange={(e) => patch("distanceKm", Number(e.target.value) || 0)}
            placeholder=" "
          />
          <label htmlFor="distance" className={styles.floatLabel}>
            Distância (km)
          </label>
          <p className={styles.hint}>
            0 = mesma cidade · até 100 = vizinha · acima de 100 = outra região
          </p>
        </div>

        <fieldset className={styles.chipFieldset}>
          <legend>Extras e condições</legend>
          <div className={styles.chips} role="group" aria-label="Extras">
            {EXTRA_CHIPS.map((chip) => {
              const on = input[chip.key];
              return (
                <button
                  key={chip.key}
                  type="button"
                  className={styles.chip}
                  aria-pressed={on}
                  data-on={on || undefined}
                  onClick={() => flipChip(chip.key)}
                >
                  <svg className={styles.chipMark} viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
                    <path className={styles.chipA} d="M7 2.5v9" />
                    <path className={styles.chipB} d="M2.5 7h9" />
                  </svg>
                  <span className={styles.chipText}>
                    {chip.label}
                    <small>{chip.priceHint}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className={styles.row}>
          <div className={styles.floatField} data-filled>
            <input
              id="heavy"
              className={styles.floatControl}
              type="number"
              min={0}
              step={1}
              value={input.heavyItems}
              onChange={(e) => patch("heavyItems", Number(e.target.value) || 0)}
              placeholder=" "
            />
            <label htmlFor="heavy" className={styles.floatLabel}>
              Itens pesados
            </label>
            <p className={styles.hint}>{formatBRL(EXTRA_PRICES.heavyItem)} / item</p>
          </div>
        </div>

        <div className={styles.row}>
          <div className={styles.floatField} data-filled>
            <input
              id="floorOrigin"
              className={styles.floatControl}
              type="number"
              min={0}
              step={1}
              value={input.floorOrigin}
              onChange={(e) => patch("floorOrigin", Number(e.target.value) || 0)}
              placeholder=" "
            />
            <label htmlFor="floorOrigin" className={styles.floatLabel}>
              Andar origem
            </label>
          </div>
          <div className={styles.floatField} data-filled>
            <input
              id="floorDest"
              className={styles.floatControl}
              type="number"
              min={0}
              step={1}
              value={input.floorDest}
              onChange={(e) => patch("floorDest", Number(e.target.value) || 0)}
              placeholder=" "
            />
            <label htmlFor="floorDest" className={styles.floatLabel}>
              Andar destino
            </label>
          </div>
        </div>
        <p className={styles.hint}>
          Sem elevador: R$ 90 por andar a partir do 2º (origem + destino).
        </p>
      </div>

      <aside
        className={styles.summary}
        aria-live="polite"
        data-shake={shake === 0 ? undefined : shake % 2 ? "a" : "b"}
      >
        <p className={styles.kicker}>Composição ao vivo</p>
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
              <PriceDigits value={quote.total} className={styles.totalDigits} />
            </div>
          </>
        ) : (
          <p className={styles.error}>Revise os valores numéricos do formulário.</p>
        )}

        <div className={styles.protocolBox} data-stage={stage} data-ready={Boolean(protocol) || undefined}>
          <span>Protocolo</span>
          <strong className={styles.protocolValue}>
            {saving ? "Gerando…" : protocol ?? "Aguardando geração"}
          </strong>
          {saveMode === "local" && (
            <p className={styles.hint}>
              Modo local (sem Supabase). O número fica neste navegador até conectar o banco.
            </p>
          )}
          {saveMode === "supabase" && (
            <p className={styles.hint}>Salvo no Supabase com sequência oficial.</p>
          )}
          {protocol && (
            <p className={styles.successCue} role="status">
              Pronto — envie no WhatsApp com a mensagem montada.
            </p>
          )}
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primary}
            data-line
            onClick={handleGenerate}
            disabled={!quote || saving}
          >
            {saving ? "Gerando…" : protocol ? "Gerar de novo" : "Gerar protocolo"}
          </button>
          {whatsappUrl ? (
            <a
              className={styles.whatsapp}
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playPress(0.5)}
            >
              Enviar no WhatsApp
            </a>
          ) : (
            <button type="button" className={styles.whatsapp} disabled>
              Enviar no WhatsApp
            </button>
          )}
          <p className={styles.flowHint}>
            1. Ajuste o orçamento · 2. Gere o protocolo · 3. Abra o WhatsApp
          </p>
        </div>
      </aside>
    </section>
  );
}
