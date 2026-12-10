import type { QuoteBreakdown, QuoteInput } from "./pricing";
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

export async function saveOrcamento(
  input: QuoteInput,
  quote: QuoteBreakdown,
): Promise<SavedOrcamento> {
  if (!hasSupabaseEnv()) {
    return { protocol: nextLocalProtocol(), mode: "local" };
  }

  const supabase = createBrowserSupabaseClient();
  if (!supabase) {
    return { protocol: nextLocalProtocol(), mode: "local" };
  }

  const { data, error } = await supabase
    .from("orcamentos")
    .insert({
      comodos: quote.roomsCharged,
      distancia_km: input.distanceKm,
      desmontagem: input.desmontagem,
      embalagem: input.embalagem,
      itens_pesados: Math.max(0, Math.floor(input.heavyItems || 0)),
      icamento: input.icamento,
      guarda_moveis: input.guardaMoveis,
      andar_origem: input.floorOrigin,
      andar_destino: input.floorDest,
      fim_de_semana: input.weekend,
      valor_base: quote.base,
      valor_distancia: quote.distance,
      valor_extras: quote.extras,
      valor_andares: quote.floors,
      desconto_pacote: quote.packageDiscount,
      acrescimo_fds: quote.weekendSurcharge,
      valor_total: quote.total,
    })
    .select("protocolo")
    .single();

  if (error || !data?.protocolo) {
    console.warn("Falha ao gravar no Supabase; usando protocolo local.", error);
    return { protocol: nextLocalProtocol(), mode: "local" };
  }

  return { protocol: String(data.protocolo), mode: "supabase" };
}
