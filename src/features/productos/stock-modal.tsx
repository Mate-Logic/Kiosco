import { useEffect, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Boton,
  BotonIcono,
  Campo,
  EncabezadoModal,
  Esqueleto,
  Icono,
  icono,
  Snackbar,
  TextoError,
  useSnackbar,
} from '@/components/ui';
import { NumerosTabulares, Paleta } from '@/constants/theme';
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

type ModoStock = 'ingreso' | 'merma' | 'ajuste';

const MODOS: { modo: ModoStock; texto: string; etiqueta: string; nota: string }[] = [
  { modo: 'ingreso', texto: 'Ingreso', etiqueta: 'Unidades que entran', nota: 'Ej. Compra al distribuidor' },
  { modo: 'merma', texto: 'Merma', etiqueta: 'Unidades que salen', nota: 'Ej. Vencido, roto, consumo propio' },
  { modo: 'ajuste', texto: 'Conteo', etiqueta: 'Stock real contado', nota: 'Ej. Inventario del mes' },
];

/** Solo define el tamaño de las filas mientras carga el historial. */
const MOVIMIENTO_DE_MUESTRA: MovimientoStock = {
  id: 0,
  productoId: 0,
  tipo: 'ingreso',
  cantidad: 10,
  stockResultante: 10,
  nota: null,
  creadoEn: '2026-01-01T12:00:00.000Z',
};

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
      {visible && producto ? (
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
  const [modo, setModo] = useState<ModoStock>('ingreso');
  const [cantidadTexto, setCantidadTexto] = useState('');
  const [nota, setNota] = useState('');
  const [stockActual, setStockActual] = useState(producto.stockActual);
  const [movimientos, setMovimientos] = useState<MovimientoStock[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const { mensaje, avisar } = useSnackbar();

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
          setMovimientos([]);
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
      avisar(`${config.texto} registrado · quedan ${nuevoStock} u.`);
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
    <View className="flex-1 bg-superficie">
      <SafeAreaView style={{ flex: 1 }}>
        <EncabezadoModal titulo="Stock" subtitulo={producto.nombre} onCerrar={onCerrar} />

        <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View className="gap-4 px-4 pb-2">
            <View className="flex-row items-end justify-between">
              <View>
                <Text className="text-sm font-medium text-tinta-2">Stock actual</Text>
                <Text
                  style={NumerosTabulares}
                  className={`text-[44px] font-bold leading-[52px] ${stockBajo ? 'text-alerta-tinta' : 'text-tinta'}`}>
                  {stockActual}
                  <Text className="text-xl font-medium text-tinta-3"> u.</Text>
                </Text>
              </View>
              <View className="items-end pb-2">
                {stockBajo ? (
                  <View className="rounded-full bg-alerta-suave px-3 py-1">
                    <Text className="text-[13px] font-semibold text-alerta-tinta">Stock bajo</Text>
                  </View>
                ) : null}
                <Text className="mt-1 text-sm text-tinta-2">
                  {producto.stockMinimo > 0 ? `Aviso con ≤ ${producto.stockMinimo} u.` : 'Sin mínimo'}
                </Text>
              </View>
            </View>

            <View accessibilityRole="radiogroup" className="h-12 flex-row overflow-hidden rounded-full border border-linea">
              {MODOS.map((m, i) => {
                const activo = modo === m.modo;
                return (
                  <Pressable
                    key={m.modo}
                    onPress={() => {
                      setModo(m.modo);
                      setCantidadTexto('');
                      setError(null);
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: activo }}
                    className={`flex-1 flex-row items-center justify-center gap-1.5 ${i > 0 ? 'border-l border-linea' : ''} ${
                      activo ? 'bg-primario-suave' : 'active:bg-campo'
                    }`}>
                    {activo ? <Icono nombre={icono('checkmark', 'check')} color={Paleta.primarioTinta} tamano={18} /> : null}
                    <Text className={`text-[15px] ${activo ? 'font-semibold text-primario-tinta' : 'font-medium text-tinta-2'}`}>
                      {m.texto}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View className="gap-1.5">
              <Text className="text-sm font-medium text-tinta-2">{config.etiqueta}</Text>
              <View className="flex-row items-center gap-3">
                <BotonIcono
                  icono={icono('minus', 'remove')}
                  etiqueta="Restar una unidad"
                  variante="tonal"
                  onPress={() => cambiarCantidad(-1)}
                />
                <View className="min-w-0 flex-1">
                  <TextInput
                    value={cantidadTexto}
                    onChangeText={setCantidadTexto}
                    placeholder="0"
                    placeholderTextColor={Paleta.tinta3}
                    selectionColor={Paleta.primario}
                    cursorColor={Paleta.primario}
                    accessibilityLabel={config.etiqueta}
                    keyboardType="number-pad"
                    maxLength={7}
                    textAlign="center"
                    style={[NumerosTabulares, { textAlign: 'center' }]}
                    className="h-14 w-full rounded-xl bg-campo px-3 text-2xl font-bold text-tinta"
                  />
                </View>
                <BotonIcono
                  icono={icono('plus', 'add')}
                  etiqueta="Sumar una unidad"
                  variante="tonal"
                  onPress={() => cambiarCantidad(1)}
                />
              </View>
              <Text style={NumerosTabulares} className="min-h-[20px] text-sm text-tinta-2">
                {delta !== null && delta !== 0
                  ? `Queda en ${stockActual + delta} u. (${delta > 0 ? '+' : ''}${delta})`
                  : ''}
              </Text>
            </View>

            <Campo
              etiqueta="Nota (opcional)"
              value={nota}
              onChangeText={setNota}
              placeholder={config.nota}
              maxLength={120}
            />

            <TextoError mensaje={error} />

            <Boton texto="Registrar movimiento" onPress={() => void handleRegistrar()} cargando={guardando} />
          </View>

          <Text className="px-4 pb-1 pt-3 text-base font-semibold text-tinta">Últimos movimientos</Text>
          <FlatList
            className="flex-1"
            contentContainerClassName="px-4 pb-4"
            data={movimientos ?? []}
            keyExtractor={(m) => String(m.id)}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              movimientos === null ? (
                <View accessible accessibilityRole="progressbar" accessibilityLabel="Cargando movimientos">
                  {[0, 1, 2].map((fila) => (
                    <FilaMovimiento key={fila} cargando movimiento={MOVIMIENTO_DE_MUESTRA} primera={fila === 0} />
                  ))}
                </View>
              ) : (
                <Text className="py-3 text-[15px] text-tinta-2">Todavía no hay movimientos registrados.</Text>
              )
            }
            renderItem={({ item, index }) => <FilaMovimiento movimiento={item} primera={index === 0} />}
          />
        </KeyboardAvoidingView>
        <Snackbar mensaje={mensaje} />
      </SafeAreaView>
    </View>
  );
}

interface FilaMovimientoProps {
  movimiento: MovimientoStock;
  primera: boolean;
  cargando?: boolean;
}

function FilaMovimiento({ movimiento, primera, cargando = false }: FilaMovimientoProps) {
  const fecha = new Date(movimiento.creadoEn).toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  const positivo = movimiento.cantidad > 0;
  return (
    <View className={`min-h-[60px] flex-row items-center gap-3 py-2.5 ${primera ? '' : 'border-t border-linea'}`}>
      <View className="flex-1 gap-0.5">
        <Esqueleto cargando={cargando}>
          <Text className="text-[15px] font-medium text-tinta">{ETIQUETAS_MOVIMIENTO_STOCK[movimiento.tipo]}</Text>
        </Esqueleto>
        <Esqueleto cargando={cargando}>
          <Text numberOfLines={1} className="text-[13px] text-tinta-2">
            {fecha}
            {movimiento.nota ? ` · ${movimiento.nota}` : ''}
          </Text>
        </Esqueleto>
      </View>
      <View>
        <Esqueleto cargando={cargando}>
          <View className="items-end gap-0.5">
            <Text
              style={NumerosTabulares}
              className={`text-base font-semibold ${positivo ? 'text-exito-tinta' : 'text-peligro-tinta'}`}>
              {positivo ? '+' : ''}
              {movimiento.cantidad}
            </Text>
            <Text style={NumerosTabulares} className="text-[13px] text-tinta-2">
              queda {movimiento.stockResultante}
            </Text>
          </View>
        </Esqueleto>
      </View>
    </View>
  );
}
