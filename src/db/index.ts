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
  RUBROS_INICIALES,
  type DatabaseMigration,
} from './migrations';
export { esPinValido, generarHashPin, PIN_LENGTH, verificarPin } from './pin';
export {
  actualizarProducto,
  archivarProducto,
  buscarProductoPorCodigo,
  crearProducto,
  crearRubro,
  eliminarRubro,
  esStockBajo,
  ETIQUETAS_MOVIMIENTO_STOCK,
  listarMovimientosStock,
  listarProductos,
  listarRubros,
  normalizarCodigoBarras,
  obtenerProducto,
  registrarMovimientoStock,
  renombrarRubro,
  type GuardarProductoInput,
  type MovimientoStock,
  type Producto,
  type RegistrarMovimientoInput,
  type Rubro,
  type TipoMovimientoStock,
} from './productos';
export { DatabaseProvider } from './provider';
