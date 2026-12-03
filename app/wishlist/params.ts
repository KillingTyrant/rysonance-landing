// ?email=a&email=b arriva come array: prendo il primo invece di dare errore.
export function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}
