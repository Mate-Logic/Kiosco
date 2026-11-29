import type { SQLiteDatabase } from 'expo-sqlite';

export interface DatabaseMigration {
  version: number;
  name: string;
  up: (db: SQLiteDatabase) => Promise<void>;
}

/**
 * Lista ordenada de migraciones de esquema.
 * Cada nueva migración debe incrementar `version` de forma estricta (1, 2, 3...).
 */
export const MIGRATIONS: readonly DatabaseMigration[] = [
  {
    version: 1,
    name: '001_configuracion_kiosco',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS kiosk_config (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          nombre_kiosco TEXT NOT NULL DEFAULT 'Mi Kiosco',
          regimen_fiscal TEXT NOT NULL CHECK (regimen_fiscal IN ('monotributista', 'informal')),
          monotributo_titular TEXT,
          monotributo_categoria TEXT CHECK (
            monotributo_categoria IS NULL
            OR monotributo_categoria IN ('A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K')
          ),
          monotributo_cuit TEXT,
          pin_hash TEXT NOT NULL,
          pin_salt TEXT NOT NULL,
          acepto_terminos INTEGER NOT NULL CHECK (acepto_terminos = 1),
          leyo_aviso_regimen INTEGER NOT NULL CHECK (leyo_aviso_regimen = 1),
          terminos_version TEXT NOT NULL,
          acepto_en TEXT NOT NULL,
          actualizado_en TEXT NOT NULL
        );
      `);
    },
  },
];

export const LATEST_SCHEMA_VERSION =
  MIGRATIONS.length > 0 ? MIGRATIONS[MIGRATIONS.length - 1].version : 0;

/**
 * Inicializa la conexión SQLite (WAL y foreign keys) y aplica de forma atómica
 * las migraciones pendientes usando `PRAGMA user_version`.
 */
export async function initializeDatabase(db: SQLiteDatabase): Promise<void> {
  // Los PRAGMAs de conexión se aplican fuera de la transacción de migración.
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if (row === null) {
    throw new Error('No se pudo leer la versión del esquema de la base de datos.');
  }

  const currentVersion = row.user_version;

  if (currentVersion > LATEST_SCHEMA_VERSION) {
    throw new Error(
      `El esquema de la base de datos (v${currentVersion}) es más nuevo que el soportado por esta versión de la app (v${LATEST_SCHEMA_VERSION}).`
    );
  }

  const pendingMigrations = MIGRATIONS.filter((migration) => migration.version > currentVersion);
  if (pendingMigrations.length === 0) {
    return;
  }

  await db.withTransactionAsync(async () => {
    for (const migration of pendingMigrations) {
      if (!Number.isInteger(migration.version) || migration.version <= 0) {
        throw new Error(`Versión de migración inválida: ${migration.version}`);
      }
      await migration.up(db);
      await db.execAsync(`PRAGMA user_version = ${migration.version}`);
    }
  });
}
