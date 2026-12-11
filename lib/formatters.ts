/**
 * Formats a numeric value as Costa Rican colones.
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formats an integer using the Costa Rican locale.
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("es-CR").format(value);
}