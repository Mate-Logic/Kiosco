import { useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Boton,
  BotonFlotante,
  BotonIcono,
  Buscador,
  Chip,
  Esqueleto,
  Icono,
  icono,
  Monto,
  Snackbar,
  useSnackbar,
} from '@/components/ui';
import { BottomTabInset, NumerosTabulares, Paleta } from '@/constants/theme';
import { buscarProductoPorCodigo, esStockBajo, normalizarCodigoBarras, useDatabase, type Producto } from '@/db';
import { useAccionTrasCerrarModal } from '@/hooks/use-accion-tras-cerrar-modal';
import { normalizarTexto } from '@/lib/texto';

import { BarcodeScannerModal } from './barcode-scanner-modal';
import { ProductoFormModal } from './producto-form-modal';
import { CategoriasModal } from './categorias-modal';
import { StockModal } from './stock-modal';
import { useCatalogo } from './use-catalogo';

/** `todos`, `stock_bajo` o el id de un categoria. */
type FiltroCatalogo = 'todos' | 'stock_bajo' | number;

/** Solo define el tamaño de las filas mientras carga el catálogo. */
const PRODUCTO_DE_MUESTRA: Producto = {
  id: 0,
  nombre: 'Alfajor triple',
  codigoBarras: '7790000000000',
  categoriaId: null,
  categoriaNombre: 'Golosinas',
  precioCostoCentavos: 0,
  precioVentaCentavos: 150000,
  stockActual: 10,
  stockMinimo: 0,
  actualizadoEn: '',
};
const FILAS_DE_MUESTRA = [0, 1, 2, 3, 4, 5];

interface EstadoFormulario {
  producto: Producto | null;
  codigoInicial: string | null;
}

export function ProductosScreen() {
  const db = useDatabase();
  const { productos, categorias, cargando, error, recargar } = useCatalogo();
  const { programar, ejecutarPendiente } = useAccionTrasCerrarModal();

  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<FiltroCatalogo>('todos');
  const [formulario, setFormulario] = useState<EstadoFormulario>({ producto: null, codigoInicial: null });
  const [formVisible, setFormVisible] = useState(false);
  const [productoStock, setProductoStock] = useState<Producto | null>(null);
  const [stockVisible, setStockVisible] = useState(false);
  const [categoriasVisible, setCategoriasVisible] = useState(false);
  const [escanerVisible, setEscanerVisible] = useState(false);
  const [buscandoCodigo, setBuscandoCodigo] = useState(false);
  const { mensaje, avisar } = useSnackbar();

  const termino = normalizarTexto(busqueda);
  const terminoCodigo = busqueda.replace(/\s+/g, '');
  const productosFiltrados = productos.filter((producto) => {
    if (filtro === 'stock_bajo' && !esStockBajo(producto)) {
      return false;
    }
    if (typeof filtro === 'number' && producto.categoriaId !== filtro) {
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
      setBuscandoCodigo(false);
      return;
    }
    try {
      const existente =
        productos.find((p) => p.codigoBarras === codigo) ?? (await buscarProductoPorCodigo(db, codigo));
      abrirFormulario(existente, existente ? null : codigo);
    } catch {
      avisar('No se pudo buscar ese código.');
    } finally {
      setBuscandoCodigo(false);
    }
  };

  const handleGuardado = (resultado: 'creado' | 'actualizado' | 'eliminado') => {
    setFormVisible(false);
    avisar(
      resultado === 'creado' ? 'Producto agregado' : resultado === 'actualizado' ? 'Cambios guardados' : 'Producto eliminado'
    );
    void recargar();
  };

  const resumen =
    productos.length === 1 ? '1 producto' : `${productos.length} productos`;

  return (
    <View className="flex-1 bg-fondo">
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <View className="w-full max-w-[800px] flex-1 self-center">
          <View className="px-4 pb-3 pt-2">
            <Text className="text-[28px] font-bold leading-[34px] tracking-tight text-tinta">Productos</Text>
            <Esqueleto cargando={cargando}>
              <Text className="text-[15px] text-tinta-2">
                {resumen}
                {cantidadStockBajo > 0 ? ` · ${cantidadStockBajo} con stock bajo` : ''}
              </Text>
            </Esqueleto>
          </View>

          <View className="px-4">
            <Buscador
              value={busqueda}
              onChangeText={setBusqueda}
              placeholder="Buscar por nombre o código"
              accessibilityLabel="Buscar productos"
              accesorio={
                <BotonIcono
                  icono={icono('barcode.viewfinder', 'barcode_scanner')}
                  etiqueta="Escanear producto"
                  variante="tonal"
                  cargando={buscandoCodigo}
                  onPress={() => setEscanerVisible(true)}
                />
              }
            />
          </View>

          <View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerClassName="gap-2 px-4 py-3">
              <Chip texto="Todos" activo={filtro === 'todos'} onPress={() => setFiltro('todos')} />
              <Chip
                texto={cantidadStockBajo > 0 ? `Stock bajo · ${cantidadStockBajo}` : 'Stock bajo'}
                tono="alerta"
                activo={filtro === 'stock_bajo'}
                onPress={() => setFiltro(filtro === 'stock_bajo' ? 'todos' : 'stock_bajo')}
              />
              {categorias.map((categoria) => (
                <Chip
                  key={categoria.id}
                  texto={categoria.nombre}
                  activo={filtro === categoria.id}
                  onPress={() => setFiltro(filtro === categoria.id ? 'todos' : categoria.id)}
                />
              ))}
              <Chip
                texto="Categorías"
                icono={icono('slider.horizontal.3', 'tune')}
                activo={false}
                onPress={() => setCategoriasVisible(true)}
              />
            </ScrollView>
          </View>

          {cargando ? (
            <View
              className="flex-1 overflow-hidden px-4"
              accessible
              accessibilityRole="progressbar"
              accessibilityLabel="Cargando productos">
              {FILAS_DE_MUESTRA.map((fila) => (
                <FilaProducto
                  key={fila}
                  cargando
                  producto={PRODUCTO_DE_MUESTRA}
                  primera={fila === 0}
                  ultima={fila === FILAS_DE_MUESTRA.length - 1}
                />
              ))}
            </View>
          ) : (
            <FlatList
              className="flex-1"
              contentContainerClassName="px-4"
              contentContainerStyle={{ paddingBottom: BottomTabInset + 96 }}
              data={productosFiltrados}
              keyExtractor={(p) => String(p.id)}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              ListEmptyComponent={
                <EstadoVacio
                  hayProductos={productos.length > 0}
                  error={error}
                  onEscanear={() => setEscanerVisible(true)}
                />
              }
              renderItem={({ item, index }) => (
                <FilaProducto
                  producto={item}
                  primera={index === 0}
                  ultima={index === productosFiltrados.length - 1}
                  onPress={() => abrirFormulario(item)}
                  onStock={() => abrirStock(item)}
                />
              )}
            />
          )}
        </View>

        <Snackbar
          mensaje={buscandoCodigo ? 'Buscando producto…' : mensaje}
          cargando={buscandoCodigo}
          inferior={BottomTabInset + 88}
        />
        <View className="absolute right-4" style={{ bottom: BottomTabInset + 16 }}>
          <BotonFlotante
            icono={icono('plus', 'add')}
            texto="Nuevo"
            accessibilityLabel="Agregar producto"
            onPress={() => abrirFormulario(null)}
          />
        </View>
      </SafeAreaView>

      <ProductoFormModal
        visible={formVisible}
        producto={formulario.producto}
        codigoInicial={formulario.codigoInicial}
        categorias={categorias}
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

      <CategoriasModal
        visible={categoriasVisible}
        categorias={categorias}
        onCerrar={() => setCategoriasVisible(false)}
        onCambio={recargar}
      />

      <BarcodeScannerModal
        visible={escanerVisible}
        titulo="Buscar o cargar producto"
        onCerrar={() => setEscanerVisible(false)}
        onEscaneado={(codigo) => {
          setEscanerVisible(false);
          setBuscandoCodigo(true);
          programar(() => void abrirPorCodigo(codigo));
        }}
        onDismiss={ejecutarPendiente}
      />
    </View>
  );
}

interface FilaProductoProps {
  producto: Producto;
  primera: boolean;
  ultima: boolean;
  onPress?: () => void;
  onStock?: () => void;
  cargando?: boolean;
}

function FilaProducto({ producto, primera, ultima, onPress, onStock, cargando = false }: FilaProductoProps) {
  const bajo = esStockBajo(producto);
  const detalle = [producto.categoriaNombre ?? 'Sin categoría', producto.codigoBarras].filter(Boolean).join(' · ');
  const esquinas = `${primera ? 'rounded-t-2xl' : 'border-t border-linea'} ${ultima ? 'rounded-b-2xl' : ''}`;
  return (
    <View className={`min-h-[72px] flex-row items-center overflow-hidden bg-superficie ${esquinas}`}>
      <Pressable
        onPress={onPress}
        disabled={cargando}
        accessibilityRole="button"
        accessibilityLabel={`Editar ${producto.nombre}`}
        className="flex-1 flex-row items-center gap-3 self-stretch py-3 pl-4 pr-2 active:bg-campo">
        <View className="flex-1 gap-0.5">
          <Esqueleto cargando={cargando}>
            <Text numberOfLines={2} className="text-base font-semibold leading-[21px] text-tinta">
              {producto.nombre}
            </Text>
          </Esqueleto>
          <Esqueleto cargando={cargando}>
            <Text numberOfLines={1} className="text-sm text-tinta-2">
              {detalle}
            </Text>
          </Esqueleto>
        </View>
        <View>
          <Esqueleto cargando={cargando}>
            <Monto centavos={producto.precioVentaCentavos} />
          </Esqueleto>
        </View>
      </Pressable>
      <Pressable
        onPress={onStock}
        disabled={cargando}
        accessibilityRole="button"
        accessibilityLabel={`Stock de ${producto.nombre}: ${producto.stockActual} unidades. Ajustar`}
        className={`mr-2 h-12 min-w-[64px] items-center justify-center rounded-xl px-2.5 ${
          bajo ? 'bg-alerta-suave active:opacity-80' : 'active:bg-campo'
        }`}>
        <View>
          <Esqueleto cargando={cargando}>
            <Text
              style={NumerosTabulares}
              className={`text-[15px] ${bajo ? 'font-semibold text-alerta-tinta' : 'font-medium text-tinta-2'}`}>
              {producto.stockActual} u.
            </Text>
          </Esqueleto>
        </View>
      </Pressable>
    </View>
  );
}

interface EstadoVacioProps {
  hayProductos: boolean;
  error: string | null;
  onEscanear: () => void;
}

function EstadoVacio({ hayProductos, error, onEscanear }: EstadoVacioProps) {
  if (error) {
    return <Text className="py-8 text-center text-base text-peligro-tinta">{error}</Text>;
  }
  if (hayProductos) {
    return (
      <Text className="py-8 text-center text-base text-tinta-2">
        Ningún producto coincide con la búsqueda o el filtro.
      </Text>
    );
  }
  return (
    <View className="items-center gap-3 px-4 py-12">
      <View className="mb-1 h-16 w-16 items-center justify-center rounded-full bg-primario-suave">
        <Icono nombre={icono('shippingbox', 'inventory_2')} color={Paleta.primarioTinta} tamano={30} />
      </View>
      <Text className="text-center text-xl font-semibold text-tinta">Cargá tu primer producto</Text>
      <Text className="max-w-[300px] text-center text-base leading-6 text-tinta-2">
        Escaneá su código de barras o tocá Nuevo para cargarlo a mano con precio y stock.
      </Text>
      <Boton
        texto="Escanear código"
        variante="tonal"
        icono={icono('barcode.viewfinder', 'barcode_scanner')}
        onPress={onEscanear}
        className="mt-2"
      />
    </View>
  );
}
