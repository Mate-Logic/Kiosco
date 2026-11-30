import { useEffect, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  esStockBajo,
  ETIQUETAS_MOVIMIENTO_STOCK,
  listarMovimientosStock,
  registrarMovimientoStock,
  useDatabase,
  type MovimientoStock,
  type Producto,
} from '@/db';
import { parsearEnteroNoNegativo } from '@/lib/dinero';

import { BotonPrincipal, Campo, Chip, EncabezadoModal, TextoError, usePaleta } from './ui';

type ModoStock = 'ingreso' | 'merma' | 'ajuste';

const MODOS: { modo: ModoStock; texto: string; etiqueta: string; nota: string }[] = [
  { modo: 'ingreso', texto: 'Ingreso', etiqueta: 'Unidades que entran', nota: 'Ej. Compra al distribuidor' },
  { modo: 'merma', texto: 'Merma', etiqueta: 'Unidades que salen', nota: 'Ej. Vencido, roto, consumo propio' },
  { modo: 'ajuste', texto: 'Conteo', etiqueta: 'Stock real contado', nota: 'Ej. Inventario del mes' },
];

interface StockModalProps {
  visible: boolean;
  producto: Producto | null;
  onCerrar: () => void;
  onGuardado: () => void;
}

export function StockModal({ visible, producto, onCerrar, onGuardado }: StockModalProps) {
  return (
    <Modal
      visible={visible && producto !== null}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onCerrar}>
      {producto ? (
        <AjusteStock producto={producto} onCerrar={onCerrar} onGuardado={onGuardado} />
      ) : null}
    </Modal>
  );
}

interface AjusteStockProps {
  producto: Producto;
  onCerrar: () => void;
  onGuardado: () => void;
}

function AjusteStock({ producto, onCerrar, onGuardado }: AjusteStockProps) {
  const db = useDatabase();
  const paleta = usePaleta();
  const [modo, setModo] = useState<ModoStock>('ingreso');
  const [cantidadTexto, setCantidadTexto] = useState('');
  const [nota, setNota] = useState('');
  const [stockActual, setStockActual] = useState(producto.stockActual);
  const [movimientos, setMovimientos] = useState<MovimientoStock[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let activo = true;
    listarMovimientosStock(db, producto.id)
      .then((lista) => {
        if (activo) {
          setMovimientos(lista);
        }
      })
      .catch(() => {
        if (activo) {
          setError('No se pudo cargar el historial de movimientos.');
        }
      });
    return () => {
      activo = false;
    };
  }, [db, producto.id]);

  const config = MODOS.find((m) => m.modo === modo) ?? MODOS[0];
  const cantidad = parsearEnteroNoNegativo(cantidadTexto, -1);
  const delta =
    cantidad === null || cantidad < 0
      ? null
      : modo === 'ingreso'
        ? cantidad
        : modo === 'merma'
          ? -cantidad
          : cantidad - stockActual;

  const cambiarCantidad = (paso: number) => {
    const base = cantidad !== null && cantidad >= 0 ? cantidad : modo === 'ajuste' ? stockActual : 0;
    setCantidadTexto(String(Math.max(0, base + paso)));
  };

  const handleRegistrar = async () => {
    setError(null);
    if (delta === null) {
      setError('Ingresá una cantidad entera de unidades.');
      return;
    }
    if (delta === 0) {
      setError(modo === 'ajuste' ? 'El conteo coincide con el stock actual.' : 'Ingresá una cantidad mayor a cero.');
      return;
    }
    setGuardando(true);
    try {
      const nuevoStock = await registrarMovimientoStock(db, {
        productoId: producto.id,
        tipo: modo,
        cantidad: delta,
        nota,
      });
      setStockActual(nuevoStock);
      setCantidadTexto('');
      setNota('');
      setMovimientos(await listarMovimientosStock(db, producto.id));
      onGuardado();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar el movimiento.');
    } finally {
      setGuardando(false);
    }
  };

  const stockBajo = esStockBajo({ stockActual, stockMinimo: producto.stockMinimo });

  return (
    <View className="flex-1 bg-slate-50 dark:bg-zinc-950">
      <SafeAreaView style={{ flex: 1 }}>
        <EncabezadoModal titulo="Stock" subtitulo={producto.nombre} onCerrar={onCerrar} />

        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View className="gap-3 p-4">
            <View className="flex-row items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
              <View className="gap-0.5">
                <Text className="text-xs text-slate-500 dark:text-zinc-400">Stock actual</Text>
                <Text
                  className={`text-3xl font-extrabold ${
                    stockBajo ? 'text-amber-700 dark:text-amber-400' : 'text-slate-900 dark:text-zinc-50'
                  }`}>
                  {stockActual} u.
                </Text>
              </View>
              <Text className="text-xs text-slate-500 dark:text-zinc-400">
                {producto.stockMinimo > 0 ? `Aviso con ≤ ${producto.stockMinimo} u.` : 'Sin mínimo'}
              </Text>
            </View>

            <View className="flex-row gap-2">
              {MODOS.map((m) => (
                <View key={m.modo} className="flex-1">
                  <Chip
                    texto={m.texto}
                    activo={modo === m.modo}
                    onPress={() => {
                      setModo(m.modo);
                      setCantidadTexto('');
                      setError(null);
                    }}
                  />
                </View>
              ))}
            </View>

            <View className="gap-1">
              <Text className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                {config.etiqueta}
              </Text>
              <View className="flex-row items-center gap-2">
                <Pressable
                  onPress={() => cambiarCantidad(-1)}
                  accessibilityRole="button"
                  accessibilityLabel="Restar una unidad"
                  className="h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white active:opacity-75 dark:border-zinc-800 dark:bg-zinc-900">
                  <Text className="text-2xl font-bold text-slate-900 dark:text-zinc-100">−</Text>
                </Pressable>
                <TextInput
                  value={cantidadTexto}
                  onChangeText={setCantidadTexto}
                  placeholder="0"
                  placeholderTextColor={paleta.placeholder}
                  keyboardType="number-pad"
                  maxLength={7}
                  textAlign="center"
                  className="min-h-[48px] flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xl font-bold text-slate-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
                <Pressable
                  onPress={() => cambiarCantidad(1)}
                  accessibilityRole="button"
                  accessibilityLabel="Sumar una unidad"
                  className="h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white active:opacity-75 dark:border-zinc-800 dark:bg-zinc-900">
                  <Text className="text-2xl font-bold text-slate-900 dark:text-zinc-100">+</Text>
                </Pressable>
              </View>
              {delta !== null && delta !== 0 ? (
                <Text className="text-xs font-semibold text-slate-600 dark:text-zinc-300">
                  {stockActual} u. → {stockActual + delta} u. ({delta > 0 ? '+' : ''}
                  {delta})
                </Text>
              ) : null}
            </View>

            <Campo
              etiqueta="Nota (opcional)"
              value={nota}
              onChangeText={setNota}
              placeholder={config.nota}
              maxLength={120}
            />

            <TextoError mensaje={error} />

            <BotonPrincipal
              texto={guardando ? 'Registrando…' : 'Registrar movimiento'}
              onPress={() => void handleRegistrar()}
              deshabilitado={guardando}
            />
          </View>

          <Text className="px-4 pb-1.5 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-zinc-400">
            Últimos movimientos
          </Text>
          <FlatList
            className="flex-1"
            contentContainerClassName="gap-1.5 px-4 pb-4"
            data={movimientos}
            keyExtractor={(m) => String(m.id)}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text className="py-3 text-center text-xs text-slate-500 dark:text-zinc-400">
                Todavía no hay movimientos registrados.
              </Text>
            }
            renderItem={({ item }) => <FilaMovimiento movimiento={item} />}
          />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

function FilaMovimiento({ movimiento }: { movimiento: MovimientoStock }) {
  const fecha = new Date(movimiento.creadoEn).toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  const positivo = movimiento.cantidad > 0;
  return (
    <View className="flex-row items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900">
      <View className="flex-1 gap-0.5">
        <Text className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
          {ETIQUETAS_MOVIMIENTO_STOCK[movimiento.tipo]}
        </Text>
        <Text numberOfLines={1} className="text-[11px] text-slate-500 dark:text-zinc-400">
          {fecha}
          {movimiento.nota ? ` · ${movimiento.nota}` : ''}
        </Text>
      </View>
      <View className="items-end">
        <Text
          className={`text-sm font-bold ${
            positivo ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'
          }`}>
          {positivo ? '+' : ''}
          {movimiento.cantidad}
        </Text>
        <Text className="text-[11px] text-slate-500 dark:text-zinc-400">
          queda {movimiento.stockResultante}
        </Text>
      </View>
    </View>
  );
}
