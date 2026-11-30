import type { SQLiteDatabase } from 'expo-sqlite';

export type TipoMovimientoStock = 'inicial' | 'ingreso' | 'merma' | 'ajuste' | 'venta';

export const ETIQUETAS_MOVIMIENTO_STOCK: Record<TipoMovimientoStock, string> = {
  inicial: 'Stock inicial',
  ingreso: 'Ingreso de mercadería',
  merma: 'Merma / baja',
  ajuste: 'Ajuste por conteo',
  venta: 'Venta',
};

/**
 * Categoría de productos. En SQLite se guarda en la tabla `rubros` (columna `productos.rubro_id`),
 * nombre histórico de la migración 2 que se conserva para no migrar datos existentes.
 */
export interface Categoria {
  id: number;
  nombre: string;
  orden: number;
  cantidadProductos: number;
}

export interface Producto {
  id: number;
  nombre: string;
  codigoBarras: string | null;
  categoriaId: number | null;
  categoriaNombre: string | null;
  precioCostoCentavos: number;
  precioVentaCentavos: number;
  stockActual: number;
  stockMinimo: number;
  actualizadoEn: string;
}

export interface MovimientoStock {
  id: number;
  productoId: number;
  tipo: TipoMovimientoStock;
  cantidad: number;
  stockResultante: number;
  nota: string | null;
  creadoEn: string;
}

export interface GuardarProductoInput {
  nombre: string;
  codigoBarras?: string | null;
  categoriaId?: number | null;
  precioCostoCentavos: number;
  precioVentaCentavos: number;
  stockMinimo: number;
  /** Solo se usa al crear el producto; genera un movimiento `inicial`. */
  stockInicial?: number;
}

export interface RegistrarMovimientoInput {
  productoId: number;
  tipo: Exclude<TipoMovimientoStock, 'inicial'>;
  /** Variación con signo: positiva suma stock, negativa resta. */
  cantidad: number;
  nota?: string | null;
}

interface CategoriaRow {
  id: number;
  nombre: string;
  orden: number;
  cantidad_productos: number;
}

interface ProductoRow {
  id: number;
  nombre: string;
  codigo_barras: string | null;
  rubro_id: number | null;
  rubro_nombre: string | null;
  precio_costo_centavos: number;
  precio_venta_centavos: number;
  stock_actual: number;
  stock_minimo: number;
  actualizado_en: string;
}

interface MovimientoRow {
  id: number;
  producto_id: number;
  tipo: TipoMovimientoStock;
  cantidad: number;
  stock_resultante: number;
  nota: string | null;
  creado_en: string;
}

const LARGO_MAXIMO_CODIGO = 48;
const LARGO_MAXIMO_NOMBRE = 80;

const SELECT_PRODUCTO = `
  SELECT
    p.id,
    p.nombre,
    p.codigo_barras,
    p.rubro_id,
    r.nombre AS rubro_nombre,
    p.precio_costo_centavos,
    p.precio_venta_centavos,
    p.stock_actual,
    p.stock_minimo,
    p.actualizado_en
  FROM productos p
  LEFT JOIN rubros r ON r.id = p.rubro_id
`;

function mapProducto(row: ProductoRow): Producto {
  return {
    id: row.id,
    nombre: row.nombre,
    codigoBarras: row.codigo_barras,
    categoriaId: row.rubro_id,
    categoriaNombre: row.rubro_nombre,
    precioCostoCentavos: row.precio_costo_centavos,
    precioVentaCentavos: row.precio_venta_centavos,
    stockActual: row.stock_actual,
    stockMinimo: row.stock_minimo,
    actualizadoEn: row.actualizado_en,
  };
}

function mapMovimiento(row: MovimientoRow): MovimientoStock {
  return {
    id: row.id,
    productoId: row.producto_id,
    tipo: row.tipo,
    cantidad: row.cantidad,
    stockResultante: row.stock_resultante,
    nota: row.nota,
    creadoEn: row.creado_en,
  };
}

function esErrorDeUnicidad(err: unknown): boolean {
  return err instanceof Error && /UNIQUE constraint failed/i.test(err.message);
}

/** Quita espacios y devuelve `null` si el código queda vacío. */
export function normalizarCodigoBarras(codigo: string | null | undefined): string | null {
  const limpio = (codigo ?? '').replace(/\s+/g, '');
  return limpio.length > 0 ? limpio.slice(0, LARGO_MAXIMO_CODIGO) : null;
}

/** Un producto tiene stock bajo si llegó a su mínimo (o a cero cuando no tiene mínimo definido). */
export function esStockBajo(producto: Pick<Producto, 'stockActual' | 'stockMinimo'>): boolean {
  return producto.stockMinimo > 0
    ? producto.stockActual <= producto.stockMinimo
    : producto.stockActual <= 0;
}

// ---------------------------------------------------------------------------
// Categorias
// ---------------------------------------------------------------------------

export async function listarCategorias(db: SQLiteDatabase): Promise<Categoria[]> {
  const rows = await db.getAllAsync<CategoriaRow>(
    `SELECT r.id, r.nombre, r.orden, COUNT(p.id) AS cantidad_productos
     FROM rubros r
     LEFT JOIN productos p ON p.rubro_id = r.id AND p.activo = 1
     GROUP BY r.id
     ORDER BY r.orden, r.nombre COLLATE NOCASE`
  );
  return rows.map((row) => ({
    id: row.id,
    nombre: row.nombre,
    orden: row.orden,
    cantidadProductos: row.cantidad_productos,
  }));
}

function validarNombreCategoria(nombre: string): string {
  const limpio = nombre.trim().replace(/\s+/g, ' ');
  if (!limpio) {
    throw new Error('El nombre de la categoría no puede quedar vacío.');
  }
  return limpio.slice(0, 40);
}

export async function crearCategoria(db: SQLiteDatabase, nombre: string): Promise<void> {
  const limpio = validarNombreCategoria(nombre);
  try {
    await db.runAsync(
      `INSERT INTO rubros (nombre, orden, creado_en)
       VALUES (?, (SELECT COALESCE(MAX(orden), -1) + 1 FROM rubros), ?)`,
      limpio,
      new Date().toISOString()
    );
  } catch (err) {
    if (esErrorDeUnicidad(err)) {
      throw new Error(`Ya existe una categoría llamada "${limpio}".`);
    }
    throw err;
  }
}

export async function renombrarCategoria(db: SQLiteDatabase, id: number, nombre: string): Promise<void> {
  const limpio = validarNombreCategoria(nombre);
  try {
    await db.runAsync('UPDATE rubros SET nombre = ? WHERE id = ?', limpio, id);
  } catch (err) {
    if (esErrorDeUnicidad(err)) {
      throw new Error(`Ya existe una categoría llamada "${limpio}".`);
    }
    throw err;
  }
}

/** Borra el categoria; sus productos quedan "Sin categoria" (ON DELETE SET NULL). */
export async function eliminarCategoria(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM rubros WHERE id = ?', id);
}

// ---------------------------------------------------------------------------
// Productos
// ---------------------------------------------------------------------------

export async function listarProductos(db: SQLiteDatabase): Promise<Producto[]> {
  const rows = await db.getAllAsync<ProductoRow>(
    `${SELECT_PRODUCTO} WHERE p.activo = 1 ORDER BY p.nombre COLLATE NOCASE`
  );
  return rows.map(mapProducto);
}

export async function obtenerProducto(db: SQLiteDatabase, id: number): Promise<Producto | null> {
  const row = await db.getFirstAsync<ProductoRow>(
    `${SELECT_PRODUCTO} WHERE p.id = ? AND p.activo = 1`,
    id
  );
  return row ? mapProducto(row) : null;
}

export async function buscarProductoPorCodigo(
  db: SQLiteDatabase,
  codigo: string
): Promise<Producto | null> {
  const normalizado = normalizarCodigoBarras(codigo);
  if (!normalizado) {
    return null;
  }
  const row = await db.getFirstAsync<ProductoRow>(
    `${SELECT_PRODUCTO} WHERE p.codigo_barras = ? AND p.activo = 1`,
    normalizado
  );
  return row ? mapProducto(row) : null;
}

interface ProductoValidado {
  nombre: string;
  codigoBarras: string | null;
  categoriaId: number | null;
  precioCostoCentavos: number;
  precioVentaCentavos: number;
  stockMinimo: number;
}

function validarProducto(input: GuardarProductoInput): ProductoValidado {
  const nombre = input.nombre.trim().replace(/\s+/g, ' ').slice(0, LARGO_MAXIMO_NOMBRE);
  if (!nombre) {
    throw new Error('Ingresá el nombre del producto.');
  }
  const enteros = [input.precioCostoCentavos, input.precioVentaCentavos, input.stockMinimo];
  if (enteros.some((valor) => !Number.isSafeInteger(valor) || valor < 0)) {
    throw new Error('Los precios y el stock mínimo deben ser números positivos.');
  }
  if (input.precioVentaCentavos <= 0) {
    throw new Error('El precio de venta tiene que ser mayor a cero.');
  }
  return {
    nombre,
    codigoBarras: normalizarCodigoBarras(input.codigoBarras),
    categoriaId: input.categoriaId ?? null,
    precioCostoCentavos: input.precioCostoCentavos,
    precioVentaCentavos: input.precioVentaCentavos,
    stockMinimo: input.stockMinimo,
  };
}

async function asegurarCodigoDisponible(
  db: SQLiteDatabase,
  codigo: string | null,
  idExcluido: number | null
): Promise<void> {
  if (!codigo) {
    return;
  }
  const existente = await db.getFirstAsync<{ nombre: string }>(
    'SELECT nombre FROM productos WHERE codigo_barras = ? AND activo = 1 AND id IS NOT ?',
    codigo,
    idExcluido
  );
  if (existente) {
    throw new Error(`El código ${codigo} ya está asignado a "${existente.nombre}".`);
  }
}

export async function crearProducto(
  db: SQLiteDatabase,
  input: GuardarProductoInput
): Promise<Producto> {
  const datos = validarProducto(input);
  const stockInicial = input.stockInicial ?? 0;
  if (!Number.isSafeInteger(stockInicial) || stockInicial < 0) {
    throw new Error('El stock inicial debe ser un número entero positivo.');
  }
  await asegurarCodigoDisponible(db, datos.codigoBarras, null);

  const ahora = new Date().toISOString();
  let productoId = 0;

  try {
  await db.withTransactionAsync(async () => {
    const resultado = await db.runAsync(
      `INSERT INTO productos (
        nombre, codigo_barras, rubro_id, precio_costo_centavos, precio_venta_centavos,
        stock_actual, stock_minimo, activo, creado_en, actualizado_en
      ) VALUES (
        $nombre, $codigo, $categoriaId, $costo, $venta, $stock, $minimo, 1, $ahora, $ahora
      )`,
      {
        $nombre: datos.nombre,
        $codigo: datos.codigoBarras,
        $categoriaId: datos.categoriaId,
        $costo: datos.precioCostoCentavos,
        $venta: datos.precioVentaCentavos,
        $stock: stockInicial,
        $minimo: datos.stockMinimo,
        $ahora: ahora,
      }
    );
    productoId = resultado.lastInsertRowId;

    if (stockInicial > 0) {
      await db.runAsync(
        `INSERT INTO stock_movimientos (producto_id, tipo, cantidad, stock_resultante, nota, creado_en)
         VALUES (?, 'inicial', ?, ?, NULL, ?)`,
        productoId,
        stockInicial,
        stockInicial,
        ahora
      );
    }
  });
  } catch (err) {
    if (esErrorDeUnicidad(err)) {
      throw new Error(`El código ${datos.codigoBarras} ya está asignado a otro producto.`);
    }
    throw err;
  }

  const creado = await obtenerProducto(db, productoId);
  if (!creado) {
    throw new Error('No se pudo leer el producto recién creado.');
  }
  return creado;
}

export async function actualizarProducto(
  db: SQLiteDatabase,
  id: number,
  input: GuardarProductoInput
): Promise<Producto> {
  const datos = validarProducto(input);
  await asegurarCodigoDisponible(db, datos.codigoBarras, id);

  try {
  await db.runAsync(
    `UPDATE productos SET
      nombre = $nombre,
      codigo_barras = $codigo,
      rubro_id = $categoriaId,
      precio_costo_centavos = $costo,
      precio_venta_centavos = $venta,
      stock_minimo = $minimo,
      actualizado_en = $ahora
    WHERE id = $id AND activo = 1`,
    {
      $id: id,
      $nombre: datos.nombre,
      $codigo: datos.codigoBarras,
      $categoriaId: datos.categoriaId,
      $costo: datos.precioCostoCentavos,
      $venta: datos.precioVentaCentavos,
      $minimo: datos.stockMinimo,
      $ahora: new Date().toISOString(),
    }
  );
  } catch (err) {
    if (esErrorDeUnicidad(err)) {
      throw new Error(`El código ${datos.codigoBarras} ya está asignado a otro producto.`);
    }
    throw err;
  }

  const actualizado = await obtenerProducto(db, id);
  if (!actualizado) {
    throw new Error('El producto ya no existe.');
  }
  return actualizado;
}

/**
 * Da de baja el producto sin borrar su historial (las ventas futuras lo referencian).
 * El código de barras queda libre para otro producto activo.
 */
export async function archivarProducto(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync(
    'UPDATE productos SET activo = 0, actualizado_en = ? WHERE id = ?',
    new Date().toISOString(),
    id
  );
}

// ---------------------------------------------------------------------------
// Movimientos de stock
// ---------------------------------------------------------------------------

/** Registra un movimiento y actualiza el stock del producto de forma atómica. Devuelve el stock nuevo. */
export async function registrarMovimientoStock(
  db: SQLiteDatabase,
  input: RegistrarMovimientoInput
): Promise<number> {
  if (!Number.isSafeInteger(input.cantidad) || input.cantidad === 0) {
    throw new Error('La cantidad del movimiento tiene que ser distinta de cero.');
  }
  const nota = input.nota?.trim() ? input.nota.trim().slice(0, 120) : null;
  let stockResultante = 0;

  await db.withTransactionAsync(async () => {
    const producto = await db.getFirstAsync<{ stock_actual: number }>(
      'SELECT stock_actual FROM productos WHERE id = ? AND activo = 1',
      input.productoId
    );
    if (!producto) {
      throw new Error('El producto ya no existe.');
    }

    stockResultante = producto.stock_actual + input.cantidad;
    const ahora = new Date().toISOString();

    await db.runAsync(
      'UPDATE productos SET stock_actual = ?, actualizado_en = ? WHERE id = ?',
      stockResultante,
      ahora,
      input.productoId
    );
    await db.runAsync(
      `INSERT INTO stock_movimientos (producto_id, tipo, cantidad, stock_resultante, nota, creado_en)
       VALUES (?, ?, ?, ?, ?, ?)`,
      input.productoId,
      input.tipo,
      input.cantidad,
      stockResultante,
      nota,
      ahora
    );
  });

  return stockResultante;
}

export async function listarMovimientosStock(
  db: SQLiteDatabase,
  productoId: number,
  limite = 30
): Promise<MovimientoStock[]> {
  const rows = await db.getAllAsync<MovimientoRow>(
    `SELECT id, producto_id, tipo, cantidad, stock_resultante, nota, creado_en
     FROM stock_movimientos
     WHERE producto_id = ?
     ORDER BY creado_en DESC, id DESC
     LIMIT ?`,
    productoId,
    limite
  );
  return rows.map(mapMovimiento);
}
