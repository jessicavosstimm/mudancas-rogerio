import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildCriarOrcamentoArgs, saveOrcamento } from "./orcamentos";
import type { QuoteInput } from "./pricing";

const input: QuoteInput = {
  rooms: 3,
  distanceKm: 180,
  desmontagem: true,
  embalagem: true,
  heavyItems: 1,
  icamento: false,
  guardaMoveis: false,
  floorOrigin: 3,
  floorDest: 0,
  weekend: true,
};

describe("buildCriarOrcamentoArgs", () => {
  it("sends only quote inputs, never prices or protocol", () => {
    assert.deepEqual(Object.keys(buildCriarOrcamentoArgs(input)).sort(), [
      "p_andar_destino",
      "p_andar_origem",
      "p_comodos",
      "p_desmontagem",
      "p_distancia_km",
      "p_embalagem",
      "p_fim_de_semana",
      "p_guarda_moveis",
      "p_icamento",
      "p_itens_pesados",
    ]);
  });
});

describe("saveOrcamento", () => {
  it("falls back to a local protocol when the RPC call fails", async () => {
    const prev = {
      url: process.env.NEXT_PUBLIC_SUPABASE_URL,
      key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    };
    process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:9";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";
    const originalWarn = console.warn;
    console.warn = () => {};
    try {
      const saved = await saveOrcamento(input);
      assert.equal(saved.mode, "local");
      assert.match(saved.protocol, /^LOCAL-\d+$/);
    } finally {
      console.warn = originalWarn;
      if (prev.url === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      else process.env.NEXT_PUBLIC_SUPABASE_URL = prev.url;
      if (prev.key === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prev.key;
    }
  });
});
