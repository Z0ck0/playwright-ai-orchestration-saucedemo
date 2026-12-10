import type { Product } from './catalog';

/** Rule CHK-5: tax is 8 % of the item total, rounded to cents. */
export const TAX_RATE = 0.08;

const cents = (n: number): number => Math.round(n * 100) / 100;

export interface OrderSummary {
  itemTotal: number;
  tax: number;
  total: number;
}

/** The expected Overview numbers for a basket. Tests assert against this, never against typed-in totals. */
export function expectedSummary(basket: readonly Product[]): OrderSummary {
  const itemTotal = cents(basket.reduce((sum, p) => sum + p.price, 0));
  const tax = cents(itemTotal * TAX_RATE);
  return { itemTotal, tax, total: cents(itemTotal + tax) };
}
