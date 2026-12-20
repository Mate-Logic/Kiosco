import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Categorías sugeridas que se crean al instalar el catálogo; el usuario puede renombrarlas o borrarlas.
 * Se guardan en la tabla `rubros` (nombre histórico de esta migración).
 */
export const CATEGORIAS_INICIALES: readonly string[] = [
  'Golosinas',
  'Bebidas',
  'Cigarrillos',
  'Snacks',
  'Almacén',
  'Lácteos',
  'Limpieza',
  'Librería',
  'Varios',
];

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
  {
    version: 2,
    name: '002_catalogo_productos',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS rubros (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nombre TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK (length(trim(nombre)) > 0),
          orden INTEGER NOT NULL DEFAULT 0,
          creado_en TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS productos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nombre TEXT NOT NULL CHECK (length(trim(nombre)) > 0),
          codigo_barras TEXT,
          rubro_id INTEGER REFERENCES rubros (id) ON DELETE SET NULL,
          precio_costo_centavos INTEGER NOT NULL DEFAULT 0 CHECK (precio_costo_centavos >= 0),
          precio_venta_centavos INTEGER NOT NULL CHECK (precio_venta_centavos >= 0),
          stock_actual INTEGER NOT NULL DEFAULT 0,
          stock_minimo INTEGER NOT NULL DEFAULT 0 CHECK (stock_minimo >= 0),
          activo INTEGER NOT NULL DEFAULT 1 CHECK (activo IN (0, 1)),
          creado_en TEXT NOT NULL,
          actualizado_en TEXT NOT NULL
        );

        CREATE UNIQUE INDEX IF NOT EXISTS idx_productos_codigo_activo
          ON productos (codigo_barras)
          WHERE codigo_barras IS NOT NULL AND activo = 1;
        CREATE INDEX IF NOT EXISTS idx_productos_rubro ON productos (rubro_id);

        CREATE TABLE IF NOT EXISTS stock_movimientos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          producto_id INTEGER NOT NULL REFERENCES productos (id) ON DELETE CASCADE,
          tipo TEXT NOT NULL CHECK (tipo IN ('inicial', 'ingreso', 'merma', 'ajuste', 'venta')),
          cantidad INTEGER NOT NULL CHECK (cantidad <> 0),
          stock_resultante INTEGER NOT NULL,
          nota TEXT,
          creado_en TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_stock_movimientos_producto
          ON stock_movimientos (producto_id, creado_en DESC);
      `);

      const ahora = new Date().toISOString();
      for (const [orden, nombre] of CATEGORIAS_INICIALES.entries()) {
        await db.runAsync(
          'INSERT OR IGNORE INTO rubros (nombre, orden, creado_en) VALUES (?, ?, ?)',
          nombre,
          orden,
          ahora
        );
      }
    },
  },
  {
    version: 3,
    name: '003_ventas',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE ventas (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          total_centavos INTEGER NOT NULL CHECK (total_centavos > 0),
          medio_pago TEXT NOT NULL CHECK (medio_pago IN ('efectivo','debito','credito','transferencia')),
          creado_en TEXT NOT NULL
        );
        CREATE TABLE venta_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          venta_id INTEGER NOT NULL REFERENCES ventas(id) ON DELETE CASCADE,
          producto_id INTEGER NOT NULL REFERENCES productos(id),
          nombre_producto TEXT NOT NULL,
          cantidad INTEGER NOT NULL CHECK (cantidad > 0),
          precio_unitario_centavos INTEGER NOT NULL CHECK (precio_unitario_centavos > 0),
          subtotal_centavos INTEGER NOT NULL CHECK (subtotal_centavos > 0)
        );
        CREATE INDEX idx_ventas_fecha ON ventas(creado_en);
        CREATE INDEX idx_venta_items_venta ON venta_items(venta_id);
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
