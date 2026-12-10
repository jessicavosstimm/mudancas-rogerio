import type { QuoteBreakdown, QuoteInput } from "./pricing";
import { formatBRL } from "./pricing";

const PLACEHOLDER_WHATSAPP = "5511999999999";

export function getWhatsAppNumber(): string {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
  return raw && raw.length >= 10 ? raw : PLACEHOLDER_WHATSAPP;
}

export function buildWhatsAppMessage(
  input: QuoteInput,
  quote: QuoteBreakdown,
  protocol: string,
): string {
  const extras: string[] = [];
  if (input.desmontagem) extras.push("desmontagem/montagem");
  if (input.embalagem) extras.push("embalagem");
  if (input.heavyItems > 0) extras.push(`${input.heavyItems} item(ns) pesado(s)`);
  if (input.icamento) extras.push("içamento por janela");
  if (input.guardaMoveis) extras.push("guarda-móveis 30 dias");

  const lines = [
    `Olá! Gostaria de solicitar orçamento pela Mudanças Rogério.`,
    `Protocolo: ${protocol}`,
    `Cômodos: ${quote.roomsCharged}`,
    `Distância: ${input.distanceKm} km`,
    `Andares: origem ${input.floorOrigin} / destino ${input.floorDest}`,
    `Extras: ${extras.length ? extras.join(", ") : "nenhum"}`,
    `Fim de semana/feriado: ${input.weekend ? "sim" : "não"}`,
    `Total estimado: ${formatBRL(quote.total)}`,
  ];

  return lines.join("\n");
}

export function buildWhatsAppUrl(message: string, phone = getWhatsAppNumber()): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
