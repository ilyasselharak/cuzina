/** Moroccan mobile & landline numbers: 06/07 mobiles, 05 landlines, with or without +212 / 00212. */
export function normalizeMoroccanPhone(input: string): string | null {
  const digits = input.replace(/[\s.\-()]/g, "");
  const m = digits.match(/^(?:\+212|00212|212|0)([5-7]\d{8})$/);
  return m ? `+212${m[1]}` : null;
}

export const isMoroccanPhone = (input: string) => normalizeMoroccanPhone(input) !== null;
