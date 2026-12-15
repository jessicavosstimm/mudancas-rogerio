import type { QuoteInput } from "./pricing";
import { createBrowserSupabaseClient, hasSupabaseEnv } from "./supabase/client";

export type SavedOrcamento = {
  protocol: string;
  mode: "supabase" | "local";
};

const LOCAL_PROTOCOL_KEY = "mudancas-rogerio-protocol-seq";

function nextLocalProtocol(): string {
  if (typeof window === "undefined") {
    return `LOCAL-${Date.now()}`;
  }
  const current = Number(window.localStorage.getItem(LOCAL_PROTOCOL_KEY) || "1000");
  const next = Number.isFinite(current) ? current + 1 : 1001;
  window.localStorage.setItem(LOCAL_PROTOCOL_KEY, String(next));
  return `MR-${String(next).padStart(6, "0")}`;
}

/** Valores e protocolo são calculados no banco (RPC criar_orcamento); o front só manda as escolhas. */
export function buildCriarOrcamentoArgs(input: QuoteInput) {
  return {
    p_comodos: input.rooms,
    p_distancia_km: input.distanceKm,
    p_desmontagem: input.desmontagem,
    p_embalagem: input.embalagem,
    p_itens_pesados: input.heavyItems,
    p_icamento: input.icamento,
    p_guarda_moveis: input.guardaMoveis,
    p_andar_origem: input.floorOrigin,
    p_andar_destino: input.floorDest,
    p_fim_de_semana: input.weekend,
  };
}

export async function saveOrcamento(input: QuoteInput): Promise<SavedOrcamento> {
  if (!hasSupabaseEnv()) {
    return { protocol: nextLocalProtocol(), mode: "local" };
  }

  const supabase = createBrowserSupabaseClient();
  if (!supabase) {
    return { protocol: nextLocalProtocol(), mode: "local" };
  }

  try {
    const { data, error } = await supabase.rpc(
      "criar_orcamento",
      buildCriarOrcamentoArgs(input),
    );

    if (error || typeof data !== "string" || !data) {
      console.warn("Falha ao gravar no Supabase; usando protocolo local.", error);
      return { protocol: nextLocalProtocol(), mode: "local" };
    }

    return { protocol: data, mode: "supabase" };
  } catch (err) {
    console.warn("Falha ao gravar no Supabase; usando protocolo local.", err);
    return { protocol: nextLocalProtocol(), mode: "local" };
  }
}
