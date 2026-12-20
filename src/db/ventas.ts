import type { SQLiteDatabase } from 'expo-sqlite';
import type { Producto } from './productos';

export type MedioPago = 'efectivo' | 'debito' | 'credito' | 'transferencia';
export interface ItemVenta { producto: Producto; cantidad: number }
export interface ResumenVentas { cantidad: number; totalCentavos: number; efectivo: number; debito: number; credito: number; transferencia: number }

export async function registrarVenta(db: SQLiteDatabase, items: ItemVenta[], medio: MedioPago): Promise<void> {
  if (!items.length) throw new Error('Agregá al menos un producto.');
  const total = items.reduce((s, i) => s + i.producto.precioVentaCentavos * i.cantidad, 0);
  if (!Number.isSafeInteger(total) || total <= 0) throw new Error('El total de la venta no es válido.');
  const ahora = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    for (const i of items) {
      const row = await db.getFirstAsync<{ stock_actual: number; activo: number }>('SELECT stock_actual, activo FROM productos WHERE id = ?', i.producto.id);
      if (!row || !row.activo) throw new Error(`${i.producto.nombre} ya no está disponible.`);
      if (row.stock_actual < i.cantidad) throw new Error(`Stock insuficiente para ${i.producto.nombre}.`);
    }
    const v = await db.runAsync('INSERT INTO ventas(total_centavos, medio_pago, creado_en) VALUES(?,?,?)', total, medio, ahora);
    for (const i of items) {
      const subtotal = i.producto.precioVentaCentavos * i.cantidad;
      await db.runAsync('INSERT INTO venta_items(venta_id, producto_id, nombre_producto, cantidad, precio_unitario_centavos, subtotal_centavos) VALUES(?,?,?,?,?,?)', v.lastInsertRowId, i.producto.id, i.producto.nombre, i.cantidad, i.producto.precioVentaCentavos, subtotal);
      const stock = await db.runAsync('UPDATE productos SET stock_actual = stock_actual - ?, actualizado_en = ? WHERE id = ? AND stock_actual >= ?', i.cantidad, ahora, i.producto.id, i.cantidad);
      if (!stock.changes) throw new Error(`Stock insuficiente para ${i.producto.nombre}.`);
      const remaining = await db.getFirstAsync<{ stock_actual: number }>('SELECT stock_actual FROM productos WHERE id = ?', i.producto.id);
      await db.runAsync("INSERT INTO stock_movimientos(producto_id,tipo,cantidad,stock_resultante,nota,creado_en) VALUES(?,'venta',?,?,?,?)", i.producto.id, -i.cantidad, remaining?.stock_actual ?? 0, `Venta #${v.lastInsertRowId}`, ahora);
    }
  });
}

export type PeriodoResumen = 'dia' | 'mes' | 'anio';
export async function resumenVentas(db: SQLiteDatabase, periodo: PeriodoResumen, ahora = new Date()): Promise<ResumenVentas> {
  const yyyy = String(ahora.getFullYear());
  const mm = String(ahora.getMonth() + 1).padStart(2, '0');
  const dd = String(ahora.getDate()).padStart(2, '0');
  const inicio = periodo === 'anio' ? `${yyyy}-01-01` : periodo === 'mes' ? `${yyyy}-${mm}-01` : `${yyyy}-${mm}-${dd}`;
  const finDate = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  if (periodo === 'anio') finDate.setFullYear(finDate.getFullYear() + 1, 0, 1);
  else if (periodo === 'mes') finDate.setMonth(finDate.getMonth() + 1, 1);
  else finDate.setDate(finDate.getDate() + 1);
  const fin = `${finDate.getFullYear()}-${String(finDate.getMonth() + 1).padStart(2, '0')}-${String(finDate.getDate()).padStart(2, '0')}`;
  const row = await db.getFirstAsync<{ cantidad: number; total: number; efectivo: number; debito: number; credito: number; transferencia: number }>(
    `SELECT COUNT(*) cantidad, COALESCE(SUM(total_centavos),0) total,
    COALESCE(SUM(CASE WHEN medio_pago='efectivo' THEN total_centavos ELSE 0 END),0) efectivo,
    COALESCE(SUM(CASE WHEN medio_pago='debito' THEN total_centavos ELSE 0 END),0) debito,
    COALESCE(SUM(CASE WHEN medio_pago='credito' THEN total_centavos ELSE 0 END),0) credito,
    COALESCE(SUM(CASE WHEN medio_pago='transferencia' THEN total_centavos ELSE 0 END),0) transferencia
    FROM ventas WHERE date(creado_en,'localtime') >= date(?) AND date(creado_en,'localtime') < date(?)`, inicio, fin);
  return { cantidad: row?.cantidad ?? 0, totalCentavos: row?.total ?? 0, efectivo: row?.efectivo ?? 0, debito: row?.debito ?? 0, credito: row?.credito ?? 0, transferencia: row?.transferencia ?? 0 };
}
export const resumenVentasHoy = (db: SQLiteDatabase) => resumenVentas(db, 'dia');
