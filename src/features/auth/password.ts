/**
 * Regras de senha, iguais às do backend. Usadas para a senha provisória e para a definitiva,
 * e mostradas como uma lista que vai marcando enquanto a pessoa digita.
 */
export const passwordRules = [
  { id: "length", label: "pelo menos 8 caracteres", test: (v: string) => v.length >= 8 },
  { id: "letter", label: "uma letra", test: (v: string) => /\p{L}/u.test(v) },
  { id: "number", label: "um número", test: (v: string) => /\d/.test(v) },
] as const;

export const isStrongPassword = (value: string) => passwordRules.every((rule) => rule.test(value));

// Sem letras e números parecidos (0/O, 1/l/I), para ditar ou digitar sem errar.
const LETTERS = "abcdefghjkmnpqrstuvwxyz";
const DIGITS = "23456789";

/**
 * Senha provisória fácil de passar adiante: duas sílabas, quatro números e duas sílabas
 * (ex.: "rovi-4827-tamu"). Usa crypto.getRandomValues, nunca Math.random.
 */
export function generateTemporaryPassword() {
  const random = (max: number) => {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % max;
  };
  const vowels = "aeiou";
  const consonants = LETTERS.replace(/[aeiou]/g, "");
  const syllables = () =>
    Array.from({ length: 2 }, () => consonants[random(consonants.length)] + vowels[random(vowels.length)]).join("");
  const digits = Array.from({ length: 4 }, () => DIGITS[random(DIGITS.length)]).join("");
  return `${syllables()}-${digits}-${syllables()}`;
}
