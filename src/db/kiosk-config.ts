import type { SQLiteDatabase } from 'expo-sqlite';

import { esPinValido, generarHashPin, verificarPin } from './pin';

export type RegimenFiscalSoportado = 'monotributista' | 'informal';

export type RegimenFiscalArgentina =
  | RegimenFiscalSoportado
  | 'responsable_inscripto'
  | 'sociedad';

export type CategoriaMonotributo =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K';

export const CATEGORIAS_MONOTRIBUTO: readonly CategoriaMonotributo[] = [
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
];

export const TERMINOS_VERSION = '1.0.0';

interface KioskConfigRow {
  id: number;
  nombre_kiosco: string;
  regimen_fiscal: RegimenFiscalSoportado;
  monotributo_titular: string | null;
  monotributo_categoria: CategoriaMonotributo | null;
  monotributo_cuit: string | null;
  pin_hash: string;
  pin_salt: string;
  acepto_terminos: number;
  leyo_aviso_regimen: number;
  terminos_version: string;
  acepto_en: string;
  actualizado_en: string;
}

export interface KioskConfig {
  nombreKiosco: string;
  regimenFiscal: RegimenFiscalSoportado;
  monotributoTitular: string | null;
  monotributoCategoria: CategoriaMonotributo | null;
  monotributoCuit: string | null;
  tienePinConfigurado: boolean;
  aceptoTerminos: boolean;
  leyoAvisoRegimen: boolean;
  terminosVersion: string;
  aceptoEn: string;
  actualizadoEn: string;
}

export interface GuardarKioskConfigInput {
  nombreKiosco?: string;
  regimenFiscal: RegimenFiscalSoportado;
  monotributoTitular?: string | null;
  monotributoCategoria?: CategoriaMonotributo | null;
  monotributoCuit?: string | null;
  /** Requerido al crear la configuración por primera vez; opcional al editar. */
  pin?: string;
  aceptoTerminos: boolean;
  leyoAvisoRegimen: boolean;
}

const PESOS_CUIT = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2] as const;

export function normalizarCuit(valor: string): string {
  return valor.replace(/\D/g, '').slice(0, 11);
}

export function formatearCuit(valor: string): string {
  const digitos = normalizarCuit(valor);
  if (digitos.length <= 2) {
    return digitos;
  }
  if (digitos.length <= 10) {
    return `${digitos.slice(0, 2)}-${digitos.slice(2)}`;
  }
  return `${digitos.slice(0, 2)}-${digitos.slice(2, 10)}-${digitos.slice(10)}`;
}

/**
 * Valida longitud de 11 dígitos y dígito verificador módulo 11 (CUIT/CUIL de ARCA).
 */
export function esCuitValido(valor: string): boolean {
  const digitos = normalizarCuit(valor);
  if (digitos.length !== 11) {
    return false;
  }

  let suma = 0;
  for (let i = 0; i < PESOS_CUIT.length; i++) {
    suma += Number(digitos[i]) * PESOS_CUIT[i];
  }

  const resto = suma % 11;
  const verificadorEsperado = resto === 0 ? 0 : resto === 1 ? 9 : 11 - resto;
  return Number(digitos[10]) === verificadorEsperado;
}

function mapRowToConfig(row: KioskConfigRow): KioskConfig {
  return {
    nombreKiosco: row.nombre_kiosco,
    regimenFiscal: row.regimen_fiscal,
    monotributoTitular: row.monotributo_titular,
    monotributoCategoria: row.monotributo_categoria,
    monotributoCuit: row.monotributo_cuit,
    tienePinConfigurado: row.pin_hash.length > 0 && row.pin_salt.length > 0,
    aceptoTerminos: row.acepto_terminos === 1,
    leyoAvisoRegimen: row.leyo_aviso_regimen === 1,
    terminosVersion: row.terminos_version,
    aceptoEn: row.acepto_en,
    actualizadoEn: row.actualizado_en,
  };
}

async function getRawKioskConfig(db: SQLiteDatabase): Promise<KioskConfigRow | null> {
  return db.getFirstAsync<KioskConfigRow>(
    `SELECT
      id,
      nombre_kiosco,
      regimen_fiscal,
      monotributo_titular,
      monotributo_categoria,
      monotributo_cuit,
      pin_hash,
      pin_salt,
      acepto_terminos,
      leyo_aviso_regimen,
      terminos_version,
      acepto_en,
      actualizado_en
    FROM kiosk_config
    WHERE id = 1`
  );
}

export async function getKioskConfig(db: SQLiteDatabase): Promise<KioskConfig | null> {
  const row = await getRawKioskConfig(db);
  return row ? mapRowToConfig(row) : null;
}

export async function verifyKioskPin(db: SQLiteDatabase, pin: string): Promise<boolean> {
  const row = await getRawKioskConfig(db);
  if (!row) {
    return false;
  }
  return verificarPin(pin, row.pin_salt, row.pin_hash);
}

export async function saveKioskConfig(
  db: SQLiteDatabase,
  input: GuardarKioskConfigInput
): Promise<KioskConfig> {
  if (!input.aceptoTerminos || !input.leyoAvisoRegimen) {
    throw new Error(
      'Debés confirmar que leíste el aviso de régimen y que aceptás los Términos y Condiciones.'
    );
  }

  const existente = await getRawKioskConfig(db);

  let pinHash: string;
  let pinSalt: string;

  if (input.pin !== undefined) {
    if (!esPinValido(input.pin)) {
      throw new Error('El PIN debe tener exactamente 4 dígitos numéricos.');
    }
    const generado = await generarHashPin(input.pin);
    pinHash = generado.hash;
    pinSalt = generado.salt;
  } else if (existente) {
    pinHash = existente.pin_hash;
    pinSalt = existente.pin_salt;
  } else {
    throw new Error('Debés definir un PIN de 4 dígitos para proteger el ingreso a la app.');
  }

  const esMonotributista = input.regimenFiscal === 'monotributista';
  const nombreLimpio = input.nombreKiosco?.trim() || 'Mi Kiosco';
  const titularLimpio =
    esMonotributista && input.monotributoTitular?.trim()
      ? input.monotributoTitular.trim()
      : null;

  const cuitLimpio =
    esMonotributista && input.monotributoCuit ? normalizarCuit(input.monotributoCuit) : null;
  if (cuitLimpio && !esCuitValido(cuitLimpio)) {
    throw new Error('El CUIT/CUIL ingresado no es válido. Verificá los 11 dígitos.');
  }

  const categoria = esMonotributista ? (input.monotributoCategoria ?? null) : null;
  const ahora = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO kiosk_config (
      id,
      nombre_kiosco,
      regimen_fiscal,
      monotributo_titular,
      monotributo_categoria,
      monotributo_cuit,
      pin_hash,
      pin_salt,
      acepto_terminos,
      leyo_aviso_regimen,
      terminos_version,
      acepto_en,
      actualizado_en
    ) VALUES (
      1,
      $nombreKiosco,
      $regimenFiscal,
      $titular,
      $categoria,
      $cuit,
      $pinHash,
      $pinSalt,
      1,
      1,
      $terminosVersion,
      $aceptoEn,
      $actualizadoEn
    )
    ON CONFLICT(id) DO UPDATE SET
      nombre_kiosco = excluded.nombre_kiosco,
      regimen_fiscal = excluded.regimen_fiscal,
      monotributo_titular = excluded.monotributo_titular,
      monotributo_categoria = excluded.monotributo_categoria,
      monotributo_cuit = excluded.monotributo_cuit,
      pin_hash = excluded.pin_hash,
      pin_salt = excluded.pin_salt,
      acepto_terminos = excluded.acepto_terminos,
      leyo_aviso_regimen = excluded.leyo_aviso_regimen,
      terminos_version = excluded.terminos_version,
      actualizado_en = excluded.actualizado_en`,
    {
      $nombreKiosco: nombreLimpio,
      $regimenFiscal: input.regimenFiscal,
      $titular: titularLimpio,
      $categoria: categoria,
      $cuit: cuitLimpio,
      $pinHash: pinHash,
      $pinSalt: pinSalt,
      $terminosVersion: TERMINOS_VERSION,
      $aceptoEn: ahora,
      $actualizadoEn: ahora,
    }
  );

  const saved = await getKioskConfig(db);
  if (!saved) {
    throw new Error('No se pudo leer la configuración recién guardada.');
  }
  return saved;
}
