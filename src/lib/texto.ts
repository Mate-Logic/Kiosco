/** Marcas diacríticas combinables (U+0300–U+036F) que quedan tras normalizar a NFD. */
const DIACRITICOS = new RegExp(`[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`, 'g');

/** Minúsculas, sin acentos ni espacios en los bordes: para comparar textos escritos de cualquier forma. */
export function normalizarTexto(texto: string): string {
  const minusculas = texto.toLowerCase().trim();
  try {
    return minusculas.normalize('NFD').replace(DIACRITICOS, '');
  } catch {
    return minusculas;
  }
}
