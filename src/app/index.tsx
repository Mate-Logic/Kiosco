import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Boton,
  BotonIcono,
  Buscador,
  EncabezadoModal,
  Esqueleto,
  Icono,
  icono,
  Monto,
  Snackbar,
  Superficie,
  TextoError,
  useSnackbar,
} from '@/components/ui';
import { BottomTabInset, NumerosTabulares, Paleta } from '@/constants/theme';
import {
  buscarProductoPorCodigo,
  listarCategorias,
  listarProductos,
  normalizarCodigoBarras,
  registrarVenta,
  useDatabase,
  type Categoria,
  type ItemVenta,
  type MedioPago,
  type Producto,
} from '@/db';
import { BarcodeScannerModal, ProductoFormModal } from '@/features/productos';
import { useAccionTrasCerrarModal } from '@/hooks/use-accion-tras-cerrar-modal';
import { formatearCentavos } from '@/lib/dinero';
import { normalizarTexto } from '@/lib/texto';

const MEDIOS: { id: MedioPago; titulo: string }[] = [
  { id: 'efectivo', titulo: 'Efectivo' },
  { id: 'debito', titulo: 'Débito' },
  { id: 'credito', titulo: 'Crédito' },
  { id: 'transferencia', titulo: 'Transferencia' },
];

export default function VentaScreen() {
  const db = useDatabase();
  const { programar, ejecutarPendiente } = useAccionTrasCerrarModal();
  const { mensaje, avisar } = useSnackbar();

  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargandoCatalogo, setCargandoCatalogo] = useState(true);
  const [buscandoCodigo, setBuscandoCodigo] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [items, setItems] = useState<ItemVenta[]>([]);
  const [escanerVisible, setEscanerVisible] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [codigoPendiente, setCodigoPendiente] = useState<string | null>(null);
  const [cobroVisible, setCobroVisible] = useState(false);
  const [medio, setMedio] = useState<MedioPago>('efectivo');
  const [cobrando, setCobrando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    try {
      const [nuevosProductos, nuevasCategorias] = await Promise.all([
        listarProductos(db),
        listarCategorias(db),
      ]);
      setProductos(nuevosProductos);
      setCategorias(nuevasCategorias);
    } catch {
      avisar('No se pudo actualizar el catálogo.');
    }
  }, [db, avisar]);

  useFocusEffect(
    useCallback(() => {
      let activo = true;
      void Promise.all([listarProductos(db), listarCategorias(db)])
        .then(([nuevosProductos, nuevasCategorias]) => {
          if (activo) {
            setProductos(nuevosProductos);
            setCategorias(nuevasCategorias);
          }
        })
        .catch(() => {
          if (activo) {
            avisar('No se pudo cargar el catálogo.');
          }
        })
        .finally(() => {
          if (activo) {
            setCargandoCatalogo(false);
          }
        });
      return () => {
        activo = false;
      };
    }, [db, avisar])
  );

  const termino = normalizarTexto(busqueda);
  const terminoCodigo = busqueda.replace(/\s+/g, '');
  const filtrados = termino
    ? productos.filter(
        (p) =>
          normalizarTexto(p.nombre).includes(termino) ||
          (terminoCodigo.length > 0 && (p.codigoBarras?.includes(terminoCodigo) ?? false))
      )
    : [];

  const total = items.reduce((suma, item) => suma + item.producto.precioVentaCentavos * item.cantidad, 0);

  const agregarAlCarrito = (producto: Producto) => {
    setItems((prev) => {
      const existente = prev.find((i) => i.producto.id === producto.id);
      if (existente) {
        return prev.map((i) =>
          i.producto.id === producto.id ? { ...i, producto, cantidad: i.cantidad + 1 } : i
        );
      }
      return [...prev, { producto, cantidad: 1 }];
    });
    setBusqueda('');
    setError(null);
  };

  const procesarCodigoEscaneado = async (codigoLeido: string) => {
    const codigo = normalizarCodigoBarras(codigoLeido);
    if (!codigo) {
      setBuscandoCodigo(false);
      return;
    }
    try {
      const existente =
        productos.find((p) => p.codigoBarras === codigo) ?? (await buscarProductoPorCodigo(db, codigo));
      if (existente) {
        agregarAlCarrito(existente);
        avisar(`${existente.nombre} sumado a la venta`);
        return;
      }
      setCodigoPendiente(codigo);
      await cargar();
      setFormVisible(true);
    } catch {
      avisar('No se pudo buscar ese código.');
    } finally {
      setBuscandoCodigo(false);
    }
  };

  const finalizarCobro = async () => {
    if (cobrando) {
      return;
    }
    setError(null);
    setCobrando(true);
    try {
      await registrarVenta(db, items, medio);
      setItems([]);
      setCobroVisible(false);
      avisar('Venta registrada');
      await cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar la venta.');
    } finally {
      setCobrando(false);
    }
  };

  return (
    <View className="flex-1 bg-fondo">
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        <View
          className="w-full max-w-[800px] flex-1 self-center px-4 pt-2"
          style={{ paddingBottom: BottomTabInset + 12 }}>
          <View className="pb-3">
            <Text className="text-[28px] font-bold leading-[34px] tracking-tight text-tinta">Venta</Text>
            <Text className="text-[15px] text-tinta-2">Escaneá o buscá un producto</Text>
          </View>

          <Buscador
            value={busqueda}
            onChangeText={setBusqueda}
            placeholder="Buscar por nombre o código"
            accessibilityLabel="Buscar productos para vender"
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

          {termino ? (
            <Superficie className="mt-2 max-h-52 overflow-hidden">
              <FlatList
                data={filtrados}
                keyExtractor={(p) => String(p.id)}
                keyboardShouldPersistTaps="handled"
                ListEmptyComponent={
                  cargandoCatalogo ? (
                    <View
                      accessible
                      accessibilityRole="progressbar"
                      accessibilityLabel="Cargando productos"
                      className="min-h-[56px] justify-center px-4">
                      <Esqueleto cargando>
                        <Text className="text-base font-medium">Alfajor triple de chocolate</Text>
                      </Esqueleto>
                    </View>
                  ) : (
                    <Text className="px-4 py-4 text-[15px] text-tinta-2">
                      Ningún producto coincide con esa búsqueda.
                    </Text>
                  )
                }
                renderItem={({ item, index }) => (
                  <Pressable
                    onPress={() => agregarAlCarrito(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`Agregar ${item.nombre}`}
                    className={`min-h-[56px] flex-row items-center justify-between gap-3 px-4 active:bg-campo ${
                      index > 0 ? 'border-t border-linea' : ''
                    }`}>
                    <Text numberOfLines={1} className="flex-1 text-base font-medium text-tinta">
                      {item.nombre}
                    </Text>
                    <Monto centavos={item.precioVentaCentavos} />
                  </Pressable>
                )}
              />
            </Superficie>
          ) : null}

          <FlatList
            className="mt-3 flex-1"
            data={items}
            keyExtractor={(i) => String(i.producto.id)}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text className="pt-8 text-center text-base text-tinta-2">
                Todavía no agregaste productos
              </Text>
            }
            renderItem={({ item, index }) => {
              const primera = index === 0;
              const ultima = index === items.length - 1;
              const esquinas = `${primera ? 'rounded-t-2xl' : 'border-t border-linea'} ${
                ultima ? 'rounded-b-2xl' : ''
              }`;
              return (
                <View className={`min-h-[68px] flex-row items-center gap-2 bg-superficie py-2.5 pl-4 pr-2 ${esquinas}`}>
                  <View className="min-w-0 flex-1 gap-0.5">
                    <Text numberOfLines={2} className="text-base font-semibold leading-[21px] text-tinta">
                      {item.producto.nombre}
                    </Text>
                    <Text style={NumerosTabulares} className="text-sm text-tinta-2">
                      {item.cantidad} × {formatearCentavos(item.producto.precioVentaCentavos)}
                    </Text>
                  </View>
                  <View className="shrink-0">
                    <Monto centavos={item.producto.precioVentaCentavos * item.cantidad} />
                  </View>
                  <BotonIcono
                    icono={icono('xmark', 'close')}
                    etiqueta={`Quitar ${item.producto.nombre}`}
                    color={Paleta.tinta2}
                    onPress={() => setItems((actual) => actual.filter((v) => v.producto.id !== item.producto.id))}
                  />
                </View>
              );
            }}
          />

          <View className="gap-3 pt-3">
            <TextoError mensaje={error} />
            <View className="flex-row items-center justify-between">
              <Text className="text-xl font-semibold text-tinta">Total</Text>
              <Monto centavos={total} tamano="lg" />
            </View>
            <Boton
              texto="Cobrar"
              onPress={() => {
                setError(null);
                setCobroVisible(true);
              }}
              deshabilitado={items.length === 0}
            />
          </View>
        </View>

        <Snackbar
          mensaje={buscandoCodigo ? 'Buscando producto…' : mensaje}
          cargando={buscandoCodigo}
          inferior={BottomTabInset + 132}
        />
      </SafeAreaView>

      <BarcodeScannerModal
        visible={escanerVisible}
        titulo="Escanear para vender"
        onCerrar={() => setEscanerVisible(false)}
        onEscaneado={(codigoLeido) => {
          setEscanerVisible(false);
          setBuscandoCodigo(true);
          programar(() => void procesarCodigoEscaneado(codigoLeido));
        }}
        onDismiss={ejecutarPendiente}
      />

      <ProductoFormModal
        visible={formVisible}
        producto={null}
        codigoInicial={codigoPendiente}
        categorias={categorias}
        onCerrar={() => {
          setFormVisible(false);
          setCodigoPendiente(null);
        }}
        onAjustarStock={() => {}}
        onGuardado={(_resultado, productoGuardado) => {
          setFormVisible(false);
          setCodigoPendiente(null);
          if (productoGuardado) {
            agregarAlCarrito(productoGuardado);
            avisar(`${productoGuardado.nombre} agregado a la venta`);
          }
          void cargar();
        }}
      />

      <Modal
        visible={cobroVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setCobroVisible(false)}>
        <View className="flex-1 bg-fondo">
          <SafeAreaView style={{ flex: 1 }}>
            <EncabezadoModal titulo="Cobrar venta" onCerrar={() => setCobroVisible(false)} />
            <View className="w-full max-w-[800px] flex-1 gap-6 self-center px-4 pb-4">
              <Superficie className="items-center gap-1 p-5">
                <Text className="text-sm font-medium text-tinta-2">Total a cobrar</Text>
                <Monto centavos={total} tamano="xl" />
              </Superficie>

              <View className="gap-2">
                <Text className="px-1 text-sm font-medium text-tinta-2">Medio de pago</Text>
                <Superficie className="overflow-hidden">
                  {MEDIOS.map((opcion, index) => {
                    const seleccionado = medio === opcion.id;
                    return (
                      <Pressable
                        key={opcion.id}
                        onPress={() => setMedio(opcion.id)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: seleccionado }}
                        className={`min-h-[56px] flex-row items-center justify-between px-4 ${
                          index > 0 ? 'border-t border-linea' : ''
                        } ${seleccionado ? 'bg-primario-suave' : 'active:bg-campo'}`}>
                        <Text
                          className={`text-base ${
                            seleccionado ? 'font-semibold text-primario-tinta' : 'font-medium text-tinta'
                          }`}>
                          {opcion.titulo}
                        </Text>
                        {seleccionado ? (
                          <Icono nombre={icono('checkmark', 'check')} color={Paleta.primarioTinta} tamano={20} />
                        ) : null}
                      </Pressable>
                    );
                  })}
                </Superficie>
              </View>

              <TextoError mensaje={error} />

              <View className="mt-auto">
                <Boton texto="Registrar cobro" onPress={() => void finalizarCobro()} cargando={cobrando} />
              </View>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </View>
  );
}
