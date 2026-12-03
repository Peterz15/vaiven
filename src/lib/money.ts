/**
 * Money helpers shared by the landing and the demo.
 * Integers only: every amount is expressed in minor units (céntimos). Never floats.
 */

/**
 * BCV reference rate for the demo, in Bs. céntimos per 1 USD (236_45 → 1 USD = Bs. 236,45).
 * Illustrative value — in production it comes from the latest `BcvRate` (PRD RN-03).
 * Used ONLY to display USD equivalents and derive USD thresholds (RN-02 / RN-04).
 */
export const BCV_RATE = 236_45

export function groupWhole(whole: number): string {
  return whole.toLocaleString('es-VE')
}

export function formatNumber(minor: number, compact = false): string {
  const abs = Math.abs(minor)
  const whole = Math.floor(abs / 100)
  const cents = abs % 100
  const grouped = groupWhole(whole)
  if (compact && cents === 0) return grouped
  return `${grouped},${String(cents).padStart(2, '0')}`
}

/** Bolívares only: "Bs. 1.450,00". */
export function formatMoney(minor: number, compact = false): string {
  return `Bs. ${formatNumber(minor, compact)}`
}

/** USD reference, Venezuelan number format: "$1.234,56". Display-only (RN-02). */
export function formatUsdRef(usdMinor: number, compact = false): string {
  return `$${formatNumber(usdMinor, compact)}`
}

export const BCV_RATE_LABEL = `1 USD = ${formatMoney(BCV_RATE)}`

/** Bs. céntimos → USD cents at the BCV rate. Floor: never overstates the reference. */
export function bsToUsdMinor(bsMinor: number, rateMinor: number = BCV_RATE): number {
  return Math.floor((bsMinor * 100) / rateMinor)
}

/** USD cents → Bs. céntimos at the BCV rate. */
export function usdToBsMinor(usdMinor: number, rateMinor: number = BCV_RATE): number {
  return Math.floor((usdMinor * rateMinor) / 100)
}
