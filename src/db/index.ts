export { useSQLiteContext as useDatabase } from 'expo-sqlite';
export { DATABASE_NAME } from './constants';
export {
  CATEGORIAS_MONOTRIBUTO,
  esCuitValido,
  formatearCuit,
  getKioskConfig,
  normalizarCuit,
  saveKioskConfig,
  TERMINOS_VERSION,
  verifyKioskPin,
  type CategoriaMonotributo,
  type GuardarKioskConfigInput,
  type KioskConfig,
  type RegimenFiscalArgentina,
  type RegimenFiscalSoportado,
} from './kiosk-config';
export { KioskConfigProvider, useKioskConfig } from './kiosk-config-context';
export {
  initializeDatabase,
  LATEST_SCHEMA_VERSION,
  MIGRATIONS,
  type DatabaseMigration,
} from './migrations';
export { esPinValido, generarHashPin, PIN_LENGTH, verificarPin } from './pin';
export { DatabaseProvider } from './provider';
