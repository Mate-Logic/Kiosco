import { openDatabaseAsync } from 'expo-sqlite';

import { DATABASE_NAME } from './constants';

const NOMBRE_BLOQUEO = 'kiosco-base-de-datos';
const INTENTOS_APERTURA = 10;
const ESPERA_ENTRE_INTENTOS_MS = 300;

/** Toma el bloqueo entre pestañas y lo retiene hasta que se cierre o recargue la página. */
function tomarBloqueo(): Promise<void> {
  // Fuera de un contexto seguro no hay Web Locks (ni OPFS): el error lo informa SQLiteProvider.
  if (!navigator.locks) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    navigator.locks
      .request(NOMBRE_BLOQUEO, () => {
        resolve();
        return new Promise<never>(() => {});
      })
      .catch(reject);
  });
}

/**
 * Al recargar, el worker anterior puede tardar un instante en soltar los archivos.
 * Una vez abierta la base, el worker de esta página los conserva aunque se cierre la conexión.
 */
async function esperarArchivosLibres(): Promise<void> {
  for (let intento = 1; intento <= INTENTOS_APERTURA; intento++) {
    try {
      const db = await openDatabaseAsync(DATABASE_NAME);
      await db.closeAsync();
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, ESPERA_ENTRE_INTENTOS_MS));
    }
  }
  // Si sigue fallando, SQLiteProvider vuelve a intentar y muestra el error real.
}

let acceso: Promise<void> | null = null;

/**
 * En web, expo-sqlite abre los archivos de la base en modo exclusivo: solo una pestaña puede usarlos.
 * La promesa se resuelve cuando esta pestaña es la dueña.
 */
export function obtenerAccesoExclusivo(): Promise<void> {
  acceso ??= tomarBloqueo().then(esperarArchivosLibres);
  return acceso;
}
