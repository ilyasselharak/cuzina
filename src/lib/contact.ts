/**
 * The shop ships with placeholder contact numbers (212600000000) until the owner saves the real
 * ones in Admin → Paramètres. A placeholder must never be shown, linked or sent to Google.
 */
export const isRealPhone = (value: string | null | undefined): boolean => {
  const digits = (value ?? "").replace(/\D/g, "").replace(/^(?:212|0)/, "");
  return /^[5-7]\d{8}$/.test(digits) && !/^[5-7]0{8}$/.test(digits);
};
