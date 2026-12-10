import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  baseForRooms,
  calculateQuote,
  distanceSurcharge,
  floorsCharge,
  packageDiscount,
  roundMoney,
} from "./pricing";

describe("tabela Mudanças Rogério", () => {
  it("base 3 cômodos = 980; cidade vizinha multiplica por 1,4", () => {
    const base = baseForRooms(3);
    assert.equal(base, 980);
    const distance = distanceSurcharge(base, 50);
    assert.equal(distance, 392);
    const quote = calculateQuote({
      rooms: 3,
      distanceKm: 50,
      desmontagem: false,
      embalagem: false,
      heavyItems: 0,
      icamento: false,
      guardaMoveis: false,
      floorOrigin: 0,
      floorDest: 0,
      weekend: false,
    });
    assert.equal(quote.total, 1372);
  });

  it("180 km outra região: base + 3,50 por km acima de 100", () => {
    const base = baseForRooms(3);
    const distance = distanceSurcharge(base, 180);
    assert.equal(distance, 280);
    const quote = calculateQuote({
      rooms: 3,
      distanceKm: 180,
      desmontagem: false,
      embalagem: false,
      heavyItems: 0,
      icamento: false,
      guardaMoveis: false,
      floorOrigin: 0,
      floorDest: 0,
      weekend: false,
    });
    assert.equal(quote.total, 1260);
  });

  it("andares 3 + 2 sem elevador = R$ 270", () => {
    assert.equal(floorsCharge(3, 2), 270);
  });

  it("desconto pacote 10% só em desmontagem+embalagem; fim de semana por último", () => {
    assert.equal(packageDiscount(true, true), 60);
    assert.equal(packageDiscount(true, false), 0);

    const quote = calculateQuote({
      rooms: 2,
      distanceKm: 0,
      desmontagem: true,
      embalagem: true,
      heavyItems: 0,
      icamento: true,
      guardaMoveis: false,
      floorOrigin: 1,
      floorDest: 0,
      weekend: true,
    });

    // base 700 + extras (280+320+600=1200) - desconto 60 = 1840; +15% = 276 → 2116
    assert.equal(quote.base, 700);
    assert.equal(quote.extras, 1200);
    assert.equal(quote.packageDiscount, 60);
    assert.equal(quote.subtotalBeforeWeekend, 1840);
    assert.equal(quote.weekendSurcharge, 276);
    assert.equal(quote.total, 2116);
    assert.equal(
      roundMoney(
        quote.lines.reduce((sum, line) => sum + line.amount, 0),
      ),
      quote.total,
    );
  });

  it("térreo e 1º andar não cobram", () => {
    assert.equal(floorsCharge(0, 1), 0);
  });
});
