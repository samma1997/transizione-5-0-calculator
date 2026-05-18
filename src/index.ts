/**
 * Transizione 5.0 Calculator
 *
 * Calcolatore open source iperammortamento Transizione 5.0 2026-2028
 * per investimenti AI e digitali delle PMI italiane.
 *
 * Basato sul decreto attuativo firmato dal Ministro Adolfo Urso il 4 maggio 2026.
 *
 * Author: Luca Sammarco — https://lucasammarco.com
 * License: MIT
 */

/** Soglia primo scaglione: 2.5 milioni EUR, maggiorazione 180% */
export const SOGLIA_1 = 2_500_000;

/** Soglia secondo scaglione: 10 milioni EUR, maggiorazione 100% */
export const SOGLIA_2 = 10_000_000;

/** Soglia terzo scaglione: 20 milioni EUR (massimale), maggiorazione 50% */
export const SOGLIA_3 = 20_000_000;

/** Aliquote di maggiorazione del costo per scaglione di investimento */
export const ALIQUOTE = {
  scaglione1: 1.8, // 180% fino a 2,5 M€
  scaglione2: 1.0, // 100% da 2,5 a 10 M€
  scaglione3: 0.5, // 50% da 10 a 20 M€
  fuoriMassimale: 0, // oltre 20 M€ non agevolabile
} as const;

export interface IperammortamentoBreakdown {
  /** Quota investimento nel primo scaglione (fino a 2,5 M€) */
  in180: number;
  /** Quota investimento nel secondo scaglione (2,5 - 10 M€) */
  in100: number;
  /** Quota investimento nel terzo scaglione (10 - 20 M€) */
  in50: number;
  /** Quota investimento sopra il massimale (non agevolabile) */
  fuoriMassimale: number;
  /** Somma delle maggiorazioni applicate per scaglione */
  maggiorazioneTotale: number;
  /** Base deducibile totale: investimento ammissibile + maggiorazione */
  baseDeducibile: number;
}

export interface BeneficioFiscale extends IperammortamentoBreakdown {
  investimento: number;
  aliquotaIRES: number;
  /** Risparmio fiscale teorico con sola deduzione ordinaria del costo */
  risparmioFiscaleOrdinario: number;
  /** Risparmio fiscale teorico con iperammortamento applicato */
  risparmioFiscaleConIperammortamento: number;
  /** Differenza vs ammortamento ordinario (vantaggio incrementale) */
  beneficioIncrementale: number;
}

/**
 * Calcola la maggiorazione di costo per scaglione di investimento
 * secondo il decreto Transizione 5.0 2026-2028.
 *
 * @param investimento Importo dell'investimento in EUR (numero positivo)
 * @returns Breakdown per scaglione con maggiorazione e base deducibile
 *
 * @example
 *   calcolaIperammortamento(100_000)
 *   // → { in180: 100000, in100: 0, in50: 0, fuoriMassimale: 0,
 *   //     maggiorazioneTotale: 180000, baseDeducibile: 280000 }
 */
export function calcolaIperammortamento(investimento: number): IperammortamentoBreakdown {
  if (investimento < 0) throw new Error("Investimento deve essere >= 0");

  const in180 = Math.min(investimento, SOGLIA_1);
  const in100 = Math.max(0, Math.min(investimento, SOGLIA_2) - SOGLIA_1);
  const in50 = Math.max(0, Math.min(investimento, SOGLIA_3) - SOGLIA_2);
  const fuoriMassimale = Math.max(0, investimento - SOGLIA_3);

  const maggiorazioneTotale =
    in180 * ALIQUOTE.scaglione1 +
    in100 * ALIQUOTE.scaglione2 +
    in50 * ALIQUOTE.scaglione3;

  const investimentoAmmissibile = Math.min(investimento, SOGLIA_3);
  const baseDeducibile = investimentoAmmissibile + maggiorazioneTotale;

  return { in180, in100, in50, fuoriMassimale, maggiorazioneTotale, baseDeducibile };
}

/**
 * Calcola il beneficio fiscale completo applicando l'aliquota IRES.
 *
 * @param investimento Importo investimento in EUR
 * @param aliquotaIRES Aliquota in percentuale (es. 24 per 24%)
 * @returns Beneficio fiscale lordo con confronto vs ammortamento ordinario
 *
 * @example
 *   calcolaBeneficio(100_000, 24)
 *   // → { ..., beneficioIncrementale: 43200 }
 */
export function calcolaBeneficio(investimento: number, aliquotaIRES: number): BeneficioFiscale {
  if (aliquotaIRES < 0 || aliquotaIRES > 100) {
    throw new Error("Aliquota IRES deve essere tra 0 e 100");
  }

  const breakdown = calcolaIperammortamento(investimento);
  const aliquotaDecimale = aliquotaIRES / 100;
  const investimentoAmmissibile = investimento - breakdown.fuoriMassimale;

  const risparmioFiscaleOrdinario = investimentoAmmissibile * aliquotaDecimale;
  const risparmioFiscaleConIperammortamento = breakdown.baseDeducibile * aliquotaDecimale;
  const beneficioIncrementale = risparmioFiscaleConIperammortamento - risparmioFiscaleOrdinario;

  return {
    ...breakdown,
    investimento,
    aliquotaIRES,
    risparmioFiscaleOrdinario,
    risparmioFiscaleConIperammortamento,
    beneficioIncrementale,
  };
}

/**
 * Formatta un importo in EUR con separatori italiani.
 *
 * @param amount Importo in EUR
 * @returns Stringa formattata (es. "1.234.567 €")
 */
export function formatEUR(amount: number): string {
  return `${amount.toLocaleString("it-IT", { maximumFractionDigits: 0 })} €`;
}
