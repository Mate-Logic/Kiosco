/** Montos máximos admitidos: $ 999.999.999,99 (evita errores de tipeo y overflow). */
const CENTAVOS_MAXIMOS = 99_999_999_999;

const formateadorPesosEnteros = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const formateadorPesosConCentavos = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formatea centavos como pesos: sin decimales si es redondo ("$ 500"), con dos si no ("$ 1.234,50"). */
export function formatearCentavos(centavos: number): string {
  const formateador = centavos % 100 === 0 ? formateadorPesosEnteros : formateadorPesosConCentavos;
  return formateador.format(centavos / 100);
}

/**
 * Interpreta lo que tipea el usuario como pesos y devuelve centavos enteros.
 * Acepta formato argentino ("1.234,50"), decimal con punto ("12.5") y enteros.
 * Devuelve `null` si el texto está vacío o no es un monto válido.
 */
export function parsearPesosACentavos(texto: string): number | null {
  const limpio = texto.replace(/[\s$]/g, '');
  if (!limpio) {
    return null;
  }

  let normalizado: string;
  if (limpio.includes(',')) {
    normalizado = limpio.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(limpio)) {
    // "1.250" o "12.000.000": punto como separador de miles.
    normalizado = limpio.replace(/\./g, '');
  } else {
    normalizado = limpio;
  }

  if (!/^\d+(\.\d{1,2})?$/.test(normalizado)) {
    return null;
  }

  const centavos = Math.round(Number(normalizado) * 100);
  if (!Number.isSafeInteger(centavos) || centavos > CENTAVOS_MAXIMOS) {
    return null;
  }
  return centavos;
}

/** Convierte centavos al texto editable de un input (ej. 123450 → "1234,50", 50000 → "500"). */
export function centavosATextoEditable(centavos: number): string {
  const pesos = Math.trunc(centavos / 100);
  const resto = Math.abs(centavos % 100);
  return resto === 0 ? String(pesos) : `${pesos},${String(resto).padStart(2, '0')}`;
}

/** Margen de ganancia sobre el costo, en porcentaje entero; `null` si no hay costo cargado. */
export function calcularMargenPorcentaje(costoCentavos: number, ventaCentavos: number): number | null {
  if (costoCentavos <= 0) {
    return null;
  }
  return Math.round(((ventaCentavos - costoCentavos) / costoCentavos) * 100);
}

/** Interpreta un entero no negativo; vacío devuelve `valorSiVacio`, inválido devuelve `null`. */
export function parsearEnteroNoNegativo(texto: string, valorSiVacio = 0): number | null {
  const limpio = texto.trim();
  if (!limpio) {
    return valorSiVacio;
  }
  if (!/^\d{1,7}$/.test(limpio)) {
    return null;
  }
  return Number(limpio);
}
