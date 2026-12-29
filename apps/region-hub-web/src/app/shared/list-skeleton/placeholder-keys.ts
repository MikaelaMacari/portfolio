export function createPlaceholderKeys(count: number): number[] {
  return Array.from({ length: count }, (_, position) => position);
}
