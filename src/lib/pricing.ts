/** Regras oficiais da tabela Mudanças Rogério (brief da turma). */

export type DistanceBand = "mesma_cidade" | "vizinha" | "outra_regiao";

export type QuoteInput = {
  rooms: number;
  /** Distância em km. 0 = mesma cidade. */
  distanceKm: number;
  desmontagem: boolean;
  embalagem: boolean;
  heavyItems: number;
  icamento: boolean;
  guardaMoveis: boolean;
  floorOrigin: number;
  floorDest: number;
  weekend: boolean;
};

export type PriceLine = {
  key: string;
  label: string;
  amount: number;
};

export type QuoteBreakdown = {
  roomsCharged: number;
  distanceBand: DistanceBand;
  base: number;
  distance: number;
  extras: number;
  floors: number;
  packageDiscount: number;
  subtotalBeforeWeekend: number;
  weekendSurcharge: number;
  total: number;
  lines: PriceLine[];
};

const BASE_BY_ROOMS: Record<number, number> = {
  1: 450,
  2: 700,
  3: 980,
  4: 1300,
  5: 1650,
};

export const EXTRA_PRICES = {
  desmontagem: 280,
  embalagem: 320,
  heavyItem: 400,
  icamento: 600,
  guardaMoveis: 500,
} as const;

export const FLOOR_FEE = 90;
export const PACKAGE_DISCOUNT_RATE = 0.1;
export const WEEKEND_SURCHARGE_RATE = 0.15;
export const LONG_HAUL_PER_KM = 3.5;
export const NEIGHBOR_MULTIPLIER = 1.4;

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function clampRooms(rooms: number): number {
  if (!Number.isFinite(rooms) || rooms < 1) {
    throw new Error("Informe ao menos 1 cômodo.");
  }
  return Math.min(Math.floor(rooms), 5);
}

export function baseForRooms(rooms: number): number {
  const charged = clampRooms(rooms);
  return BASE_BY_ROOMS[charged];
}

export function distanceBandForKm(distanceKm: number): DistanceBand {
  if (!Number.isFinite(distanceKm) || distanceKm < 0) {
    throw new Error("Distância inválida.");
  }
  if (distanceKm === 0) return "mesma_cidade";
  if (distanceKm <= 100) return "vizinha";
  return "outra_regiao";
}

/** Acréscimo de distância (não inclui o valor-base). */
export function distanceSurcharge(base: number, distanceKm: number): number {
  const band = distanceBandForKm(distanceKm);
  if (band === "mesma_cidade") return 0;
  if (band === "vizinha") return roundMoney(base * (NEIGHBOR_MULTIPLIER - 1));
  return roundMoney((distanceKm - 100) * LONG_HAUL_PER_KM);
}

/** Andares cobrados a partir do 2º (térreo/1º = 0). */
export function billableFloors(floor: number): number {
  if (!Number.isFinite(floor) || floor < 0) {
    throw new Error("Andar inválido.");
  }
  return Math.max(0, Math.floor(floor) - 1);
}

export function floorsCharge(floorOrigin: number, floorDest: number): number {
  return roundMoney(
    (billableFloors(floorOrigin) + billableFloors(floorDest)) * FLOOR_FEE,
  );
}

export function extrasTotal(input: Pick<
  QuoteInput,
  | "desmontagem"
  | "embalagem"
  | "heavyItems"
  | "icamento"
  | "guardaMoveis"
>): number {
  const heavy = Math.max(0, Math.floor(input.heavyItems || 0));
  let total = 0;
  if (input.desmontagem) total += EXTRA_PRICES.desmontagem;
  if (input.embalagem) total += EXTRA_PRICES.embalagem;
  total += heavy * EXTRA_PRICES.heavyItem;
  if (input.icamento) total += EXTRA_PRICES.icamento;
  if (input.guardaMoveis) total += EXTRA_PRICES.guardaMoveis;
  return roundMoney(total);
}

/** 10% só sobre desmontagem + embalagem, se ambos forem escolhidos. */
export function packageDiscount(desmontagem: boolean, embalagem: boolean): number {
  if (!(desmontagem && embalagem)) return 0;
  return roundMoney(
    (EXTRA_PRICES.desmontagem + EXTRA_PRICES.embalagem) * PACKAGE_DISCOUNT_RATE,
  );
}

export function calculateQuote(input: QuoteInput): QuoteBreakdown {
  const roomsCharged = clampRooms(input.rooms);
  const base = baseForRooms(input.rooms);
  const distanceBand = distanceBandForKm(input.distanceKm);
  const distance = distanceSurcharge(base, input.distanceKm);
  const extras = extrasTotal(input);
  const floors = floorsCharge(input.floorOrigin, input.floorDest);
  const discount = packageDiscount(input.desmontagem, input.embalagem);

  const subtotalBeforeWeekend = roundMoney(
    base + distance + extras + floors - discount,
  );
  const weekendSurcharge = input.weekend
    ? roundMoney(subtotalBeforeWeekend * WEEKEND_SURCHARGE_RATE)
    : 0;
  const total = Math.max(0, roundMoney(subtotalBeforeWeekend + weekendSurcharge));

  const lines: PriceLine[] = [
    { key: "base", label: `Valor-base (${roomsCharged} cômodo${roomsCharged > 1 ? "s" : ""})`, amount: base },
    {
      key: "distance",
      label:
        distanceBand === "mesma_cidade"
          ? "Distância (mesma cidade)"
          : distanceBand === "vizinha"
            ? "Distância (cidade vizinha ×1,4)"
            : `Distância (outra região, ${input.distanceKm} km)`,
      amount: distance,
    },
  ];

  if (extras > 0) {
    lines.push({ key: "extras", label: "Extras", amount: extras });
  }
  if (floors > 0) {
    lines.push({
      key: "floors",
      label: "Andares sem elevador",
      amount: floors,
    });
  }
  if (discount > 0) {
    lines.push({
      key: "package",
      label: "Desconto pacote (desmontagem + embalagem)",
      amount: -discount,
    });
  }
  if (weekendSurcharge > 0) {
    lines.push({
      key: "weekend",
      label: "Acréscimo fim de semana / feriado (+15%)",
      amount: weekendSurcharge,
    });
  }

  return {
    roomsCharged,
    distanceBand,
    base,
    distance,
    extras,
    floors,
    packageDiscount: discount,
    subtotalBeforeWeekend,
    weekendSurcharge,
    total,
    lines,
  };
}

export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
