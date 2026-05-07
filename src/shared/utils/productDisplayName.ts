export function productDisplayName(
  name: string,
  quantity?: number,
  unitLabel?: string,
): string {
  const size = quantity != null && quantity > 0 ? `${quantity}` : '';
  const unit = unitLabel?.trim() ?? '';
  const suffix = size || unit ? ` ${size}${unit}` : '';
  return `${name}${suffix}`;
}
