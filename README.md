# Transizione 5.0 Calculator

> Calcolatore open source dell'iperammortamento Transizione 5.0 2026-2028 per investimenti AI e digitali delle PMI italiane. Basato sul decreto attuativo firmato dal Ministro Adolfo Urso il 4 maggio 2026.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Made in Italy](https://img.shields.io/badge/Made%20in-Italy-008C45.svg)](https://lucasammarco.com)

## Cosa fa

Calcola in JavaScript/TypeScript il beneficio fiscale dell'iperammortamento Transizione 5.0 2026-2028 secondo i 3 scaglioni di legge:

- **180%** di maggiorazione del costo fino a 2,5 milioni di euro
- **100%** da 2,5 a 10 milioni di euro
- **50%** da 10 a 20 milioni di euro

Oltre 20 milioni: quota fuori massimale, non agevolabile.

## Installazione

```bash
npm install transizione-5-0-calculator
```

oppure copia direttamente il file `src/index.ts` nel tuo progetto.

## Uso

```typescript
import { calcolaIperammortamento, calcolaBeneficio } from "transizione-5-0-calculator";

// Calcolo base maggiorazione su importo investimento
const result = calcolaIperammortamento(100_000);
console.log(result);
// {
//   in180: 100000, in100: 0, in50: 0, fuoriMassimale: 0,
//   maggiorazioneTotale: 180000, baseDeducibile: 280000
// }

// Calcolo beneficio fiscale completo con aliquota IRES
const beneficio = calcolaBeneficio(100_000, 24);
console.log(beneficio);
// {
//   investimento: 100000, aliquotaIRES: 24,
//   maggiorazioneTotale: 180000, baseDeducibile: 280000,
//   risparmioFiscaleOrdinario: 24000,  // solo investimento × IRES
//   risparmioFiscaleConIperammortamento: 67200,  // base × IRES
//   beneficioIncrementale: 43200  // = 67200 - 24000
// }
```

## Esempi pratici

### Esempio 1 · PMI che investe 100.000 EUR

```typescript
const r = calcolaBeneficio(100_000, 24);
// Rientra interamente nel primo scaglione (≤2,5 M€)
// Maggiorazione 180% → 180.000 €
// Base deducibile totale: 280.000 €
// Risparmio fiscale incrementale: 43.200 € (vs ammortamento ordinario)
```

### Esempio 2 · Azienda media che investe 5 milioni EUR

```typescript
const r = calcolaBeneficio(5_000_000, 24);
// Primo scaglione (180%): 2,5 M€ → maggiorazione 4,5 M€
// Secondo scaglione (100%): 2,5 M€ → maggiorazione 2,5 M€
// Maggiorazione totale: 7 M€
// Base deducibile totale: 12 M€
// Risparmio fiscale incrementale: 1,68 M€
```

### Esempio 3 · Investimento sopra massimale

```typescript
const r = calcolaIperammortamento(25_000_000);
// Primo scaglione (180%): 2,5 M€
// Secondo scaglione (100%): 7,5 M€ (da 2,5 a 10 M€)
// Terzo scaglione (50%): 10 M€ (da 10 a 20 M€)
// Fuori massimale: 5 M€ (NON agevolabile)
// Maggiorazione totale: 17 M€
```

## API Reference

### `calcolaIperammortamento(investimento: number): IperammortamentoBreakdown`

Calcola il breakdown per scaglione dell'investimento.

**Input**: importo investimento in EUR (numero positivo).

**Output**:
- `in180`: quota in scaglione 180% (fino a 2,5 M€)
- `in100`: quota in scaglione 100% (da 2,5 a 10 M€)
- `in50`: quota in scaglione 50% (da 10 a 20 M€)
- `fuoriMassimale`: quota oltre 20 M€ (non agevolabile)
- `maggiorazioneTotale`: somma maggiorazioni
- `baseDeducibile`: investimento ammissibile + maggiorazione

### `calcolaBeneficio(investimento: number, aliquotaIRES: number): BeneficioFiscale`

Calcola il beneficio fiscale completo applicando l'aliquota IRES.

**Input**:
- `investimento`: importo in EUR
- `aliquotaIRES`: aliquota in percentuale (es. `24` per 24%)

**Output**:
- `investimento`, `aliquotaIRES`: echo input
- `maggiorazioneTotale`: somma maggiorazioni
- `baseDeducibile`: investimento + maggiorazione totale
- `risparmioFiscaleOrdinario`: investimento × IRES (deduzione ordinaria)
- `risparmioFiscaleConIperammortamento`: base deducibile × IRES
- `beneficioIncrementale`: vantaggio rispetto a ammortamento ordinario

## Disclaimer

Questo calcolatore è una **stima indicativa** del beneficio fiscale lordo. Non sostituisce il calcolo del commercialista. Il calcolo reale dipende da:

- Regime fiscale specifico dell'impresa
- Aliquota IRES applicabile (può differire dal 24% standard)
- Ammortamenti pregressi
- Perdite fiscali deducibili
- Cumulabilità con altre agevolazioni (ZES, fondi europei, etc.)
- Effettiva ammissibilità del bene/software (vincolo interconnessione, periti tecnici, certificazioni GSE)

## Fonti normative

- [Piano Transizione 5.0 — MIMIT](https://www.mimit.gov.it/it/incentivi/piano-transizione-5-0)
- [Legge di Bilancio 2026 — Allegato V](https://www.reteagevolazioni.it/allegati-iv-e-v-legge-bilancio-2026-beni-strumentali-ammessi-alliperammortamento/)
- Decreto attuativo firmato dal Ministro Adolfo Urso il 4 maggio 2026

## Periodo di validità

L'iperammortamento Transizione 5.0 si applica a investimenti completati dal **1 gennaio 2026 al 30 settembre 2028**.

## Beni ammissibili

- **Beni materiali (Allegato IV)**: macchinari e impianti interconnessi al sistema produttivo, hardware AI dedicato (server, GPU, storage).
- **Beni immateriali (Allegato V)**: software, sistemi, piattaforme, applicazioni, algoritmi e modelli di intelligenza artificiale avanzata, software per sostenibilità ed efficienza energetica, piattaforme low-code/no-code.

## Beni NON ammissibili

- Cloud SaaS in abbonamento (Microsoft 365 Copilot, ChatGPT Team, Claude Enterprise, gestionali in modalità cloud).
- Software senza vincolo di interconnessione al sistema produttivo o gestionale aziendale.

## Le 5 comunicazioni GSE obbligatorie

Per accedere all'agevolazione servono 5 comunicazioni al Gestore dei Servizi Energetici (GSE):

1. Prenotazione preventiva
2. Conferma realizzazione
3. Certificazione tecnica ex ante
4. Certificazione tecnica ex post
5. Rendicontazione finale

Piattaforma telematica GSE prevista operativa entro la prima decade di giugno 2026.

## Guida approfondita

Per una guida completa con esempi pratici, strategie per riprogettare investimenti AI on-premise, cumulabilità con altri incentivi e roadmap operativa: [Transizione 5.0 2026-2028 e AI: cosa cambia davvero](https://lucasammarco.com/blog/transizione-5-0-2026-2028-ai-pmi).

## Autore

Sviluppato da [Luca Sammarco](https://lucasammarco.com), AI Solutions Architect basato a Milano. Specializzato in soluzioni AI custom per PMI italiane.

## License

[MIT](LICENSE)
