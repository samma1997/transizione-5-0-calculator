/**
 * Test suite per Transizione 5.0 Calculator.
 *
 * Esempi tratti dal decreto attuativo Transizione 5.0 2026-2028
 * firmato dal Ministro Adolfo Urso il 4 maggio 2026.
 */

import { describe, test, expect } from "vitest";
import { calcolaIperammortamento, calcolaBeneficio, SOGLIA_1, SOGLIA_2, SOGLIA_3 } from "./index";

describe("calcolaIperammortamento", () => {
  test("investimento 100K rientra interamente nel primo scaglione 180%", () => {
    const r = calcolaIperammortamento(100_000);
    expect(r.in180).toBe(100_000);
    expect(r.in100).toBe(0);
    expect(r.in50).toBe(0);
    expect(r.fuoriMassimale).toBe(0);
    expect(r.maggiorazioneTotale).toBe(180_000);
    expect(r.baseDeducibile).toBe(280_000);
  });

  test("investimento esattamente sulla soglia 1 (2,5 M€)", () => {
    const r = calcolaIperammortamento(SOGLIA_1);
    expect(r.in180).toBe(SOGLIA_1);
    expect(r.in100).toBe(0);
    expect(r.maggiorazioneTotale).toBe(SOGLIA_1 * 1.8);
  });

  test("investimento 5 M€ split tra scaglione 180% e 100%", () => {
    const r = calcolaIperammortamento(5_000_000);
    expect(r.in180).toBe(2_500_000);
    expect(r.in100).toBe(2_500_000);
    expect(r.in50).toBe(0);
    expect(r.maggiorazioneTotale).toBe(2_500_000 * 1.8 + 2_500_000 * 1.0); // 7M
    expect(r.baseDeducibile).toBe(5_000_000 + 7_000_000);
  });

  test("investimento 15 M€ usa tutti e 3 gli scaglioni", () => {
    const r = calcolaIperammortamento(15_000_000);
    expect(r.in180).toBe(2_500_000);
    expect(r.in100).toBe(7_500_000); // da 2,5 a 10 M€
    expect(r.in50).toBe(5_000_000); // da 10 a 15 M€
    expect(r.fuoriMassimale).toBe(0);
    const expected = 2_500_000 * 1.8 + 7_500_000 * 1.0 + 5_000_000 * 0.5;
    expect(r.maggiorazioneTotale).toBe(expected); // 4,5M + 7,5M + 2,5M = 14,5M
  });

  test("investimento 25 M€ taglia 5 M€ fuori massimale", () => {
    const r = calcolaIperammortamento(25_000_000);
    expect(r.in180).toBe(2_500_000);
    expect(r.in100).toBe(7_500_000);
    expect(r.in50).toBe(10_000_000);
    expect(r.fuoriMassimale).toBe(5_000_000);
    const expected = 2_500_000 * 1.8 + 7_500_000 * 1.0 + 10_000_000 * 0.5;
    expect(r.maggiorazioneTotale).toBe(expected); // 4,5M + 7,5M + 5M = 17M
  });

  test("investimento zero ritorna tutto zero", () => {
    const r = calcolaIperammortamento(0);
    expect(r.maggiorazioneTotale).toBe(0);
    expect(r.baseDeducibile).toBe(0);
  });

  test("investimento negativo lancia errore", () => {
    expect(() => calcolaIperammortamento(-1000)).toThrow();
  });
});

describe("calcolaBeneficio", () => {
  test("PMI con 100K investimento e IRES 24% → beneficio 43,2K", () => {
    const b = calcolaBeneficio(100_000, 24);
    expect(b.risparmioFiscaleOrdinario).toBe(24_000);
    expect(b.risparmioFiscaleConIperammortamento).toBe(67_200);
    expect(b.beneficioIncrementale).toBe(43_200);
  });

  test("Azienda 5M con IRES 24%", () => {
    const b = calcolaBeneficio(5_000_000, 24);
    // base deducibile = 12M, ordinario = 5M
    expect(b.baseDeducibile).toBe(12_000_000);
    expect(b.risparmioFiscaleOrdinario).toBe(1_200_000);
    expect(b.risparmioFiscaleConIperammortamento).toBe(2_880_000);
    expect(b.beneficioIncrementale).toBe(1_680_000);
  });

  test("Aliquota IRES fuori range lancia errore", () => {
    expect(() => calcolaBeneficio(100_000, -5)).toThrow();
    expect(() => calcolaBeneficio(100_000, 150)).toThrow();
  });
});
