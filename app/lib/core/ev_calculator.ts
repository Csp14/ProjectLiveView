export function calculateEV(probability: number, decimalOdds: number): number {
  return (probability * decimalOdds) - 1;
}
