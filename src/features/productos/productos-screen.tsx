import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabInset } from '@/constants/theme';
import {
  buscarProductoPorCodigo,
  esStockBajo,
  normalizarCodigoBarras,
  useDatabase,
  type Producto,
} from '@/db';
import { formatearCentavos } from '@/lib/dinero';

import { BarcodeScannerModal } from './barcode-scanner-modal';
import { ProductoFormModal } from './producto-form-modal';
import { RubrosModal } from './rubros-modal';
import { StockModal } from './stock-modal';
import { BotonIcono, Chip, usePaleta, useAccionTrasCerrarModal } from './ui';
import { useCatalogo } from './use-catalogo';

/** `todos`, `stock_bajo` o el id de un rubro. */
type FiltroCatalogo = 'todos' | 'stock_bajo' | number;

interface EstadoFormulario {
  producto: Producto | null;
  codigoInicial: string | null;
}

/** Marcas diacríticas combinables (U+0300–U+036F) que quedan tras normalizar a NFD. */
const DIACRITICOS = new RegExp(`[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`, 'g');

function normalizarTexto(texto: string): string {
  const minusculas = texto.toLowerCase().trim();
  try {
    return minusculas.normalize('NFD').replace(DIACRITICOS, '');
  } catch {
    return minusculas;
  }
}

export function ProductosScreen() {
  const db = useDatabase();
  const paleta = usePaleta();
  const { productos, rubros, cargando, error, recargar } = useCatalogo();
  const { programar, ejecutarPendiente } = useAccionTrasCerrarModal();

  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<FiltroCatalogo>('todos');
  const [formulario, setFormulario] = useState<EstadoFormulario>({ producto: null, codigoInicial: null });
  const [formVisible, setFormVisible] = useState(false);
  const [productoStock, setProductoStock] = useState<Producto | null>(null);
  const [stockVisible, setStockVisible] = useState(false);
  const [rubrosVisible, setRubrosVisible] = useState(false);
  const [escanerVisible, setEscanerVisible] = useState(false);

  const termino = normalizarTexto(busqueda);
  const terminoCodigo = busqueda.replace(/\s+/g, '');
  const productosFiltrados = productos.filter((producto) => {
    if (filtro === 'stock_bajo' && !esStockBajo(producto)) {
      return false;
    }
    if (typeof filtro === 'number' && producto.rubroId !== filtro) {
      return false;
    }
    if (!termino) {
      return true;
    }
    return (
      normalizarTexto(producto.nombre).includes(termino) ||
      (terminoCodigo.length > 0 && (producto.codigoBarras?.includes(terminoCodigo) ?? false))
    );
  });
  const cantidadStockBajo = productos.filter(esStockBajo).length;

  const abrirFormulario = (producto: Producto | null, codigoInicial: string | null = null) => {
    setFormulario({ producto, codigoInicial });
    setFormVisible(true);
  };

  const abrirStock = (producto: Producto) => {
    setProductoStock(producto);
    setStockVisible(true);
  };

  const abrirPorCodigo = async (codigoLeido: string) => {
    const codigo = normalizarCodigoBarras(codigoLeido);
    if (!codigo) {
      return;
    }
    const existente =
      productos.find((p) => p.codigoBarras === codigo) ?? (await buscarProductoPorCodigo(db, codigo));
    abrirFormulario(existente, existente ? null : codigo);
  };

  const handleGuardado = () => {
    setFormVisible(false);
    void recargar();
  };

  return (
    <View className="flex-1 bg-slate-50 dark:bg-zinc-950">
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <View className="flex-1 items-center px-4 pt-3">
          <View className="w-full max-w-[800px] flex-1 gap-3">
            <View className="flex-row items-center justify-between gap-2">
              <View className="flex-1 gap-0.5">
                <Text className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50">
                  Productos
                </Text>
                <Text className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                  {productos.length} en catálogo
                  {cantidadStockBajo > 0 ? ` · ${cantidadStockBajo} con stock bajo` : ''}
                </Text>
              </View>
              <BotonIcono
                icono={{ ios: 'barcode.viewfinder', android: 'barcode_scanner', web: 'barcode_scanner' }}
                etiqueta="Escanear producto"
                onPress={() => setEscanerVisible(true)}
              />
              <BotonIcono
                icono={{ ios: 'plus', android: 'add', web: 'add' }}
                etiqueta="Agregar producto"
                texto="Nuevo"
                variante="acento"
                onPress={() => abrirFormulario(null)}
              />
            </View>

            <View className="min-h-[44px] flex-row items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 dark:border-zinc-800 dark:bg-zinc-900">
              <SymbolView
                name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
                tintColor={paleta.apagado}
                size={16}
              />
              <TextInput
                value={busqueda}
                onChangeText={setBusqueda}
                placeholder="Buscar por nombre o código"
                placeholderTextColor={paleta.placeholder}
                autoCorrect={false}
                returnKeyType="search"
                className="min-h-[42px] flex-1 text-sm text-slate-900 dark:text-zinc-100"
              />
              {busqueda ? (
                <Pressable
                  onPress={() => setBusqueda('')}
                  accessibilityRole="button"
                  accessibilityLabel="Borrar búsqueda"
                  hitSlop={8}>
                  <SymbolView
                    name={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }}
                    tintColor={paleta.apagado}
                    size={16}
                  />
                </Pressable>
              ) : null}
            </View>

            <View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerClassName="gap-2">
                <Chip texto="Todos" activo={filtro === 'todos'} onPress={() => setFiltro('todos')} />
                <Chip
                  texto={`Stock bajo${cantidadStockBajo > 0 ? ` (${cantidadStockBajo})` : ''}`}
                  tono="alerta"
                  activo={filtro === 'stock_bajo'}
                  onPress={() => setFiltro(filtro === 'stock_bajo' ? 'todos' : 'stock_bajo')}
                />
                {rubros.map((rubro) => (
                  <Chip
                    key={rubro.id}
                    texto={rubro.nombre}
                    activo={filtro === rubro.id}
                    onPress={() => setFiltro(filtro === rubro.id ? 'todos' : rubro.id)}
                  />
                ))}
                <Chip texto="Editar rubros" activo={false} onPress={() => setRubrosVisible(true)} />
              </ScrollView>
            </View>

            {cargando ? (
              <View className="flex-1 items-center justify-center">
                <ActivityIndicator color={paleta.acento} />
              </View>
            ) : (
              <FlatList
                className="flex-1"
                contentContainerClassName="gap-2"
                contentContainerStyle={{ paddingBottom: BottomTabInset + 16 }}
                data={productosFiltrados}
                keyExtractor={(p) => String(p.id)}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                ListEmptyComponent={
                  <EstadoVacio
                    hayProductos={productos.length > 0}
                    error={error}
                    onAgregar={() => abrirFormulario(null)}
                    onEscanear={() => setEscanerVisible(true)}
                  />
                }
                renderItem={({ item }) => (
                  <FilaProducto
                    producto={item}
                    onPress={() => abrirFormulario(item)}
                    onStock={() => abrirStock(item)}
                  />
                )}
              />
            )}
          </View>
        </View>
      </SafeAreaView>

      <ProductoFormModal
        visible={formVisible}
        producto={formulario.producto}
        codigoInicial={formulario.codigoInicial}
        rubros={rubros}
        onCerrar={() => setFormVisible(false)}
        onGuardado={handleGuardado}
        onAjustarStock={(producto) => {
          setFormVisible(false);
          programar(() => abrirStock(producto));
        }}
        onDismiss={ejecutarPendiente}
      />

      <StockModal
        visible={stockVisible}
        producto={productoStock}
        onCerrar={() => setStockVisible(false)}
        onGuardado={() => void recargar()}
      />

      <RubrosModal
        visible={rubrosVisible}
        rubros={rubros}
        onCerrar={() => setRubrosVisible(false)}
        onCambio={recargar}
      />

      <BarcodeScannerModal
        visible={escanerVisible}
        titulo="Buscar o cargar producto"
        onCerrar={() => setEscanerVisible(false)}
        onEscaneado={(codigo) => {
          setEscanerVisible(false);
          programar(() => void abrirPorCodigo(codigo));
        }}
        onDismiss={ejecutarPendiente}
      />
    </View>
  );
}

interface FilaProductoProps {
  producto: Producto;
  onPress: () => void;
  onStock: () => void;
}

function FilaProducto({ producto, onPress, onStock }: FilaProductoProps) {
  const bajo = esStockBajo(producto);
  const detalle = [producto.rubroNombre ?? 'Sin rubro', producto.codigoBarras].filter(Boolean).join(' · ');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Editar ${producto.nombre}`}
      className="min-h-[60px] flex-row items-center gap-3 rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-2.5 active:opacity-80 dark:border-zinc-800 dark:bg-zinc-900">
      <View className="flex-1 gap-0.5">
        <Text numberOfLines={1} className="text-sm font-bold text-slate-900 dark:text-zinc-100">
          {producto.nombre}
        </Text>
        <Text numberOfLines={1} className="text-xs text-slate-500 dark:text-zinc-400">
          {detalle}
        </Text>
      </View>
      <Text className="text-sm font-extrabold text-slate-900 dark:text-zinc-50">
        {formatearCentavos(producto.precioVentaCentavos)}
      </Text>
      <Pressable
        onPress={onStock}
        accessibilityRole="button"
        accessibilityLabel={`Stock de ${producto.nombre}: ${producto.stockActual} unidades. Ajustar`}
        hitSlop={6}
        className={`min-h-[38px] min-w-[58px] items-center justify-center rounded-lg border px-2 active:opacity-75 ${
          bajo
            ? 'border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/60'
            : 'border-slate-200 bg-slate-50 dark:border-zinc-700 dark:bg-zinc-950'
        }`}>
        <Text
          className={`text-sm font-bold ${
            bajo ? 'text-amber-800 dark:text-amber-300' : 'text-slate-800 dark:text-zinc-200'
          }`}>
          {producto.stockActual}
        </Text>
        <Text className="text-[10px] text-slate-500 dark:text-zinc-400">stock</Text>
      </Pressable>
    </Pressable>
  );
}

interface EstadoVacioProps {
  hayProductos: boolean;
  error: string | null;
  onAgregar: () => void;
  onEscanear: () => void;
}

function EstadoVacio({ hayProductos, error, onAgregar, onEscanear }: EstadoVacioProps) {
  const paleta = usePaleta();
  if (error) {
    return <Text className="py-8 text-center text-sm text-red-700 dark:text-red-400">{error}</Text>;
  }
  if (hayProductos) {
    return (
      <Text className="py-8 text-center text-sm text-slate-500 dark:text-zinc-400">
        Ningún producto coincide con la búsqueda o el filtro.
      </Text>
    );
  }
  return (
    <View className="items-center gap-3 px-6 py-10">
      <SymbolView
        name={{ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' }}
        tintColor={paleta.apagado}
        size={40}
      />
      <Text className="text-center text-base font-bold text-slate-900 dark:text-zinc-100">
        Todavía no cargaste productos
      </Text>
      <Text className="text-center text-sm text-slate-500 dark:text-zinc-400">
        Escaneá el código de barras de un producto o cargalo a mano con su precio y stock.
      </Text>
      <View className="flex-row gap-2">
        <BotonIcono
          icono={{ ios: 'barcode.viewfinder', android: 'barcode_scanner', web: 'barcode_scanner' }}
          etiqueta="Escanear producto"
          texto="Escanear"
          onPress={onEscanear}
        />
        <BotonIcono
          icono={{ ios: 'plus', android: 'add', web: 'add' }}
          etiqueta="Agregar producto"
          texto="Cargar a mano"
          variante="acento"
          onPress={onAgregar}
        />
      </View>
    </View>
  );
}
