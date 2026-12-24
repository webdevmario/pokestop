const FEET_PER_DECIMETER = 0.328084;
const POUNDS_PER_HECTOGRAM = 0.220462;

/** Rounded up to a whole inch before splitting, so it never reads "1 ft. 12 in". */
export function decimetersToFeetAndInches(decimeters: number): string {
  const inches = Math.ceil(decimeters * FEET_PER_DECIMETER * 12);
  return `${Math.floor(inches / 12)} ft. ${inches % 12} in`;
}

export function hectogramsToPounds(hectograms: number): number {
  return Math.ceil(hectograms * POUNDS_PER_HECTOGRAM);
}
