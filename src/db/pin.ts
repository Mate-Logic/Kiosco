import * as Crypto from 'expo-crypto';

export const PIN_LENGTH = 4;
const HASH_ROUNDS = 128;

export function esPinValido(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function derivarHashPin(pin: string, salt: string): Promise<string> {
  let actual = `${salt}:${pin}:kiosco-pin-v1`;
  for (let i = 0; i < HASH_ROUNDS; i++) {
    actual = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      `${salt}:${actual}:${i}`
    );
  }
  return actual;
}

function comparacionTiempoConstante(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function generarHashPin(pin: string): Promise<{ hash: string; salt: string }> {
  if (!esPinValido(pin)) {
    throw new Error('El PIN debe tener exactamente 4 dígitos numéricos.');
  }

  const saltBytes = await Crypto.getRandomBytesAsync(16);
  const salt = bytesToHex(saltBytes);
  const hash = await derivarHashPin(pin, salt);
  return { hash, salt };
}

export async function verificarPin(
  pin: string,
  salt: string,
  hashEsperado: string
): Promise<boolean> {
  if (!esPinValido(pin) || !salt || !hashEsperado) {
    return false;
  }
  const hashCalculado = await derivarHashPin(pin, salt);
  return comparacionTiempoConstante(hashCalculado, hashEsperado);
}
