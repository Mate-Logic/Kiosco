import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, BotonIcono, Campo, Chip, EncabezadoModal, icono, TextoError } from '@/components/ui';
import { NumerosTabulares } from '@/constants/theme';
import {
  actualizarProducto,
  archivarProducto,
  crearProducto,
  useDatabase,
  type Producto,
  type Categoria,
} from '@/db';
import {
  calcularMargenPorcentaje,
  centavosATextoEditable,
  parsearEnteroNoNegativo,
  parsearPesosACentavos,
} from '@/lib/dinero';

import { BarcodeScannerModal } from './barcode-scanner-modal';

interface ProductoFormModalProps {
  visible: boolean;
  /** `null` para crear un producto nuevo. */
  producto: Producto | null;
  codigoInicial?: string | null;
  categorias: Categoria[];
  onCerrar: () => void;
  onGuardado: (resultado: 'creado' | 'actualizado' | 'eliminado') => void;
  onAjustarStock: (producto: Producto) => void;
  onDismiss?: () => void;
}

export function ProductoFormModal({ visible, onCerrar, onDismiss, ...props }: ProductoFormModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onCerrar}
      onDismiss={onDismiss}>
      <FormularioProducto onCerrar={onCerrar} {...props} />
    </Modal>
  );
}

type FormularioProps = Omit<ProductoFormModalProps, 'visible' | 'onDismiss'>;

function FormularioProducto({
  producto,
  codigoInicial,
  categorias,
  onCerrar,
  onGuardado,
  onAjustarStock,
}: FormularioProps) {
  const db = useDatabase();
  const esNuevo = producto === null;

  const [nombre, setNombre] = useState(producto?.nombre ?? '');
  const [codigo, setCodigo] = useState(producto?.codigoBarras ?? codigoInicial ?? '');
  const [categoriaId, setCategoriaId] = useState<number | null>(producto?.categoriaId ?? null);
  const [costoTexto, setCostoTexto] = useState(
    producto && producto.precioCostoCentavos > 0
      ? centavosATextoEditable(producto.precioCostoCentavos)
      : ''
  );
  const [ventaTexto, setVentaTexto] = useState(
    producto ? centavosATextoEditable(producto.precioVentaCentavos) : ''
  );
  const [stockInicialTexto, setStockInicialTexto] = useState('');
  const [stockMinimoTexto, setStockMinimoTexto] = useState(
    producto && producto.stockMinimo > 0 ? String(producto.stockMinimo) : ''
  );
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [confirmarBaja, setConfirmarBaja] = useState(false);
  const [escaneando, setEscaneando] = useState(false);

  const costo = costoTexto.trim() ? parsearPesosACentavos(costoTexto) : 0;
  const venta = parsearPesosACentavos(ventaTexto);
  const margen = costo !== null && venta !== null ? calcularMargenPorcentaje(costo, venta) : null;

  const handleGuardar = async () => {
    setError(null);
    if (!nombre.trim()) {
      setError('Ingresá el nombre del producto.');
      return;
    }
    if (venta === null || venta <= 0) {
      setError('Ingresá un precio de venta válido (ej. 1500 o 1.500,50).');
      return;
    }
    if (costo === null) {
      setError('El precio de costo no es válido. Dejalo vacío si no lo sabés.');
      return;
    }
    const stockMinimo = parsearEnteroNoNegativo(stockMinimoTexto);
    const stockInicial = parsearEnteroNoNegativo(stockInicialTexto);
    if (stockMinimo === null || stockInicial === null) {
      setError('El stock tiene que ser un número entero (unidades).');
      return;
    }

    const datos = {
      nombre,
      codigoBarras: codigo,
      categoriaId,
      precioCostoCentavos: costo,
      precioVentaCentavos: venta,
      stockMinimo,
    };

    setGuardando(true);
    try {
      if (esNuevo) {
        await crearProducto(db, { ...datos, stockInicial });
        onGuardado('creado');
      } else {
        await actualizarProducto(db, producto.id, datos);
        onGuardado('actualizado');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el producto.');
    } finally {
      setGuardando(false);
    }
  };

  const handleBaja = async () => {
    if (!producto) {
      return;
    }
    if (!confirmarBaja) {
      setConfirmarBaja(true);
      return;
    }
    setGuardando(true);
    try {
      await archivarProducto(db, producto.id);
      onGuardado('eliminado');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar el producto.');
      setGuardando(false);
    }
  };

  return (
    <View className="flex-1 bg-superficie">
      <SafeAreaView style={{ flex: 1 }}>
        <EncabezadoModal titulo={esNuevo ? 'Nuevo producto' : 'Editar producto'} onCerrar={onCerrar} />

        <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {/* Scroll solo como respaldo con el teclado abierto o pantallas chicas. */}
          <ScrollView
            className="flex-1"
            contentContainerClassName="gap-4 px-4 pb-4 pt-1"
            keyboardShouldPersistTaps="handled">
            <Campo
              etiqueta="Nombre"
              value={nombre}
              onChangeText={setNombre}
              placeholder="Ej. Alfajor triple chocolate"
              autoCapitalize="sentences"
              maxLength={80}
              returnKeyType="next"
            />

            <Campo
              etiqueta="Código de barras (opcional)"
              value={codigo}
              onChangeText={setCodigo}
              placeholder="Escaneá o tipeá el código"
              keyboardType="number-pad"
              maxLength={48}
              accesorio={
                <BotonIcono
                  icono={icono('barcode.viewfinder', 'barcode_scanner')}
                  etiqueta="Escanear código de barras"
                  variante="tonal"
                  onPress={() => setEscaneando(true)}
                />
              }
            />

            <View className="gap-1.5">
              <Text className="text-sm font-medium text-tinta-2">Categoría</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                className="-mx-4"
                contentContainerClassName="gap-2 px-4 py-1">
                <Chip texto="Sin categoría" activo={categoriaId === null} onPress={() => setCategoriaId(null)} />
                {categorias.map((categoria) => (
                  <Chip
                    key={categoria.id}
                    texto={categoria.nombre}
                    activo={categoriaId === categoria.id}
                    onPress={() => setCategoriaId(categoria.id)}
                  />
                ))}
              </ScrollView>
            </View>

            <View className="gap-1.5">
              <View className="flex-row gap-3">
                <Campo
                  className="flex-1"
                  etiqueta="Costo"
                  prefijo="$"
                  value={costoTexto}
                  onChangeText={setCostoTexto}
                  placeholder="Opcional"
                  keyboardType="decimal-pad"
                />
                <Campo
                  className="flex-1"
                  etiqueta="Precio de venta"
                  prefijo="$"
                  value={ventaTexto}
                  onChangeText={setVentaTexto}
                  placeholder="1500"
                  keyboardType="decimal-pad"
                />
              </View>
              {margen !== null ? (
                <Text
                  className={`text-sm font-medium ${margen < 0 ? 'text-peligro-tinta' : 'text-tinta-2'}`}>
                  {margen < 0
                    ? `El precio de venta está ${Math.abs(margen)} % por debajo del costo.`
                    : `Margen sobre el costo: ${margen} %`}
                </Text>
              ) : null}
            </View>

            <View className="flex-row items-start gap-3">
              {esNuevo ? (
                <Campo
                  className="flex-1"
                  etiqueta="Stock inicial"
                  value={stockInicialTexto}
                  onChangeText={setStockInicialTexto}
                  placeholder="0"
                  keyboardType="number-pad"
                  maxLength={7}
                />
              ) : (
                <View className="flex-1 gap-1.5">
                  <Text className="text-sm font-medium text-tinta-2">Stock actual</Text>
                  <Pressable
                    onPress={() => onAjustarStock(producto)}
                    accessibilityRole="button"
                    accessibilityLabel={`Stock actual ${producto.stockActual} unidades. Ajustar`}
                    className="min-h-[52px] flex-row items-center justify-between rounded-xl bg-campo px-4 active:bg-campo-presionado">
                    <Text style={NumerosTabulares} className="text-base font-semibold text-tinta">
                      {producto.stockActual} u.
                    </Text>
                    <Text className="text-base font-semibold text-primario">Ajustar</Text>
                  </Pressable>
                </View>
              )}
              <Campo
                className="flex-1"
                etiqueta="Avisar con stock ≤"
                value={stockMinimoTexto}
                onChangeText={setStockMinimoTexto}
                placeholder="0"
                keyboardType="number-pad"
                maxLength={7}
              />
            </View>

            <TextoError mensaje={error} />
          </ScrollView>

          <View className="flex-row gap-3 px-4 pb-3 pt-2">
            {!esNuevo ? (
              <Boton
                variante="peligro"
                texto={confirmarBaja ? '¿Eliminar?' : 'Eliminar'}
                onPress={() => void handleBaja()}
                deshabilitado={guardando}
              />
            ) : null}
            <Boton
              texto={esNuevo ? 'Agregar producto' : 'Guardar cambios'}
              onPress={() => void handleGuardar()}
              cargando={guardando}
              className="flex-1"
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <BarcodeScannerModal
        visible={escaneando}
        onCerrar={() => setEscaneando(false)}
        onEscaneado={(leido) => {
          setCodigo(leido);
          setEscaneando(false);
        }}
      />
    </View>
  );
}
