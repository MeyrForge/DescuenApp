import { Product } from '../entities/Product';

/**
 * Calcula el precio final aplicando el descuento.
 * Lógica pura, sin dependencias de frameworks.
 */
export function calculateFinalPrice(price: number, discountPercent: number): number {
  if (price < 0) throw new Error('El precio no puede ser negativo');
  if (discountPercent < 0 || discountPercent > 100) throw new Error('El descuento debe estar entre 0 y 100');
  const discount = price * (discountPercent / 100);
  return parseFloat((price - discount).toFixed(2));
}

/**
 * Calcula el precio por unidad (por litro, por kg, etc.)
 * Útil para comparar productos de distinto tamaño.
 */
export function calculatePricePerUnit(finalPrice: number, quantity: number): number {
  if (quantity <= 0) throw new Error('La cantidad debe ser mayor a 0');
  return parseFloat((finalPrice / quantity).toFixed(2));
}

/**
 * Calcula el precio final de un producto completo.
 */
export function calculateProductFinalPrice(product: Product): number {
  return calculateFinalPrice(product.price, product.discountPercent);
}
