export function roundTo(value: number, decimals = 4): number {
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function computePercentOf(percent: number, base: number): number | null {
  if (!Number.isFinite(percent) || !Number.isFinite(base)) return null;
  return roundTo((percent / 100) * base);
}

export function computeWhatPercentOf(part: number, whole: number): number | null {
  if (!Number.isFinite(part) || !Number.isFinite(whole) || whole === 0) return null;
  return roundTo((part / whole) * 100);
}

export function computePercentChange(
  fromValue: number,
  toValue: number,
): { changePercent: number; difference: number } | null {
  if (!Number.isFinite(fromValue) || !Number.isFinite(toValue) || fromValue === 0) {
    return null;
  }
  const difference = roundTo(toValue - fromValue);
  const changePercent = roundTo(((toValue - fromValue) / Math.abs(fromValue)) * 100);
  return { changePercent, difference };
}

export function computeDiscountAndTax(params: {
  originalPrice: number;
  discountPercent: number;
  taxPercent: number;
}): {
  discountAmount: number;
  discountedPrice: number;
  taxAmount: number;
  finalPrice: number;
} | null {
  const { originalPrice, discountPercent, taxPercent } = params;
  if (
    !Number.isFinite(originalPrice) ||
    !Number.isFinite(discountPercent) ||
    !Number.isFinite(taxPercent) ||
    originalPrice < 0 ||
    discountPercent < 0 ||
    discountPercent > 100 ||
    taxPercent < 0
  ) {
    return null;
  }
  const discountAmount = roundTo((originalPrice * discountPercent) / 100, 2);
  const discountedPrice = roundTo(originalPrice - discountAmount, 2);
  const taxAmount = roundTo((discountedPrice * taxPercent) / 100, 2);
  const finalPrice = roundTo(discountedPrice + taxAmount, 2);
  return { discountAmount, discountedPrice, taxAmount, finalPrice };
}
