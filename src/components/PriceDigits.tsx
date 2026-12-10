"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import styles from "./PriceDigits.module.css";

/** Digits pop in on change — adapted from Bencho `price-flow`. */

function Digit({ d, i, gen }: { d: number | null; i: number; gen: number }) {
  return (
    <span className={styles.place} data-off={d === null || undefined}>
      <span
        key={gen}
        className={styles.digit}
        data-pop={gen > 0 || undefined}
        style={{ ["--i" as string]: i } as CSSProperties}
      >
        {d ?? 0}
      </span>
    </span>
  );
}

function places(v: number, ints: number, decs: number) {
  const s = Math.abs(v).toFixed(decs);
  const [i, f = ""] = s.split(".");
  const intDigits = Array.from({ length: ints }, (_, k) => {
    const ch = i[i.length - ints + k];
    return ch === undefined ? null : Number(ch);
  });
  for (let k = 0; k < ints - 1 && intDigits[k] === 0; k++) intDigits[k] = null;
  return { int: intDigits, dec: f.split("").map(Number) };
}

type Props = {
  value: number;
  className?: string;
};

export default function PriceDigits({ value, className }: Props) {
  const [gen, setGen] = useState(0);
  const prev = useRef(value);

  useEffect(() => {
    if (prev.current !== value) {
      prev.current = value;
      setGen((g) => g + 1);
    }
  }, [value]);

  const p = places(value, 6, 2);
  const label = value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  return (
    <span className={[styles.price, className].filter(Boolean).join(" ")} aria-label={label}>
      <span className={styles.sym} aria-hidden="true">
        R$
      </span>
      {p.int.map((d, k) => (
        <Digit key={`i${k}`} d={d} i={k} gen={gen} />
      ))}
      <span className={styles.dot} aria-hidden="true">
        ,
      </span>
      {p.dec.map((d, k) => (
        <Digit key={`d${k}`} d={d} i={k + 6} gen={gen} />
      ))}
    </span>
  );
}
