import type { DolarRate } from "@/types";

/**
 * compra = tipo de cambio al que el mercado te compra USD (vos vendés USD → recibís ARS)
 * venta  = tipo de cambio al que el mercado te vende USD (vos comprás USD → pagás ARS)
 */

export function usdToArs(usd: number, rate: DolarRate): number {
  return usd * rate.compra;
}

export function arsToUsd(ars: number, rate: DolarRate): number {
  return ars / rate.venta;
}

/** Suma todos los valores en ARS-equivalente: los USD se convierten al tipo compra */
export function totalEnArs(ars: number, usd: number, rate: DolarRate): number {
  return ars + usdToArs(usd, rate);
}

/** Suma todos los valores en USD-equivalente: los ARS se convierten al tipo venta */
export function totalEnUsd(ars: number, usd: number, rate: DolarRate): number {
  return usd + arsToUsd(ars, rate);
}
