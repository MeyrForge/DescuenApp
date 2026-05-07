import { Product } from '../entities/Product';
import { calculateFinalPrice, calculatePricePerUnit } from './CalculatePrice';

export type BetterProductResult = {
  betterProductId: string | null;
  reason: 'pricePerUnit' | 'totalPrice';
  productAFinalPrice: number;
  productBFinalPrice: number;
  productAPricePerUnit: number | null;
  productBPricePerUnit: number | null;
};

/**
 * Compara dos productos y determina cuál conviene más.
 * Si ambos tienen cantidad (quantity), compara por precio por unidad.
 * Si no, compara por precio final total.
 */
export function compareProducts(
  productA: Product,
  productB: Product,
): BetterProductResult {
  const finalA = calculateFinalPrice(productA.price, productA.discountPercent);
  const finalB = calculateFinalPrice(productB.price, productB.discountPercent);

  const hasUnits =
    productA.quantity != null &&
    productA.quantity > 0 &&
    productB.quantity != null &&
    productB.quantity > 0;

  if (hasUnits) {
    const perUnitA = calculatePricePerUnit(finalA, productA.quantity!);
    const perUnitB = calculatePricePerUnit(finalB, productB.quantity!);
    const isTie = Math.abs(perUnitA - perUnitB) < 0.001;
    return {
      betterProductId: isTie ? null : perUnitA < perUnitB ? productA.id : productB.id,
      reason: 'pricePerUnit',
      productAFinalPrice: finalA,
      productBFinalPrice: finalB,
      productAPricePerUnit: perUnitA,
      productBPricePerUnit: perUnitB,
    };
  }

  const isTie = Math.abs(finalA - finalB) < 0.001;
  return {
    betterProductId: isTie ? null : finalA < finalB ? productA.id : productB.id,
    reason: 'totalPrice',
    productAFinalPrice: finalA,
    productBFinalPrice: finalB,
    productAPricePerUnit: null,
    productBPricePerUnit: null,
  };
}
