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
  CATEGORIAS_INICIALES,
  type DatabaseMigration,
} from './migrations';
export { esPinValido, generarHashPin, PIN_LENGTH, verificarPin } from './pin';
export {
  actualizarProducto,
  archivarProducto,
  buscarProductoPorCodigo,
  crearProducto,
  crearCategoria,
  eliminarCategoria,
  esStockBajo,
  ETIQUETAS_MOVIMIENTO_STOCK,
  listarMovimientosStock,
  listarProductos,
  listarCategorias,
  normalizarCodigoBarras,
  obtenerProducto,
  registrarMovimientoStock,
  renombrarCategoria,
  type GuardarProductoInput,
  type MovimientoStock,
  type Producto,
  type RegistrarMovimientoInput,
  type Categoria,
  type TipoMovimientoStock,
} from './productos';
export { DatabaseProvider } from './provider';
export { registrarVenta, resumenVentas, resumenVentasHoy, type ItemVenta, type MedioPago, type ResumenVentas, type PeriodoResumen } from './ventas';
